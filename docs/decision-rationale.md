# Decision Rationale

## Assumptions

- The repository is a monorepo with `frontend/` and `backend/` directories, each with its own `package.json`.
- Each directory has an `npm run lint`, `npm run format:check`, `npm run test`, and `npm run build` script.
- The backend has an `npm run db:migrate` script for running migrations before tests.
- Docker images are hosted on GitHub Container Registry (GHCR), which integrates with `GITHUB_TOKEN` without extra credentials.
- The cloud hosting target is a Docker Swarm or similar container host (simulated in YAML). The same deploy step logic applies to ECS, Kubernetes, or Fly.io with minor changes.
- Production deployments require a manual approval step, configured as a GitHub Environment protection rule.

---

## Parallelism

**Why `lint-frontend` and `lint-backend` run in parallel:**
They are entirely independent — they touch different directories and have no shared output. Running them in parallel cuts the wall-clock time for the quality gate roughly in half.

**Why `test-frontend` and `test-backend` run in parallel:**
Same reasoning: different codebases, no shared state. The backend test job spins up its own PostgreSQL service container so the two jobs don't interfere.

**Why `build` is sequential after both test jobs:**
Building a Docker image before tests pass would waste registry storage and runner minutes on an artifact that may never be used. The `needs: [test-frontend, test-backend]` dependency enforces this.

**Why `deploy` is sequential after `build`:**
You can only deploy an image that exists. The deploy job also uses `needs.build.outputs` to reference the exact image tags produced in the build job, which requires the build job to have completed.

---

## Caching

**What is cached:** `node_modules` for both `frontend/` and `backend/`.

**Cache key:** `<prefix>-${{ runner.os }}-${{ hashFiles('**/package-lock.json') }}`

The hash of `package-lock.json` is the cache key. If any dependency changes, the lock file changes, the hash changes, and the cache misses — triggering a fresh `npm ci`. If the lock file is unchanged, `node_modules` is restored from cache and `npm ci` completes in seconds instead of tens of seconds.

**Why `npm ci` even with a cache hit:**
`npm ci` with a warm cache still runs, but it verifies integrity and is fast. This is safer than skipping it, because the cache might contain stale state if the runner OS image was updated.

**Docker layer cache:** The build job uses `cache-from: type=gha` and `cache-to: type=gha,mode=max`. GitHub Actions stores individual Docker layers in its cache store. Unchanged layers (e.g. a base Node image with installed production deps) are reused across runs, so only the layers affected by code changes are rebuilt.

---

## Dependencies between jobs

Each job runs `npm ci` individually rather than sharing a `node_modules` directory across jobs. This is intentional:

- Jobs run on separate (ephemeral) runners with no shared filesystem.
- The `actions/cache` step restores `node_modules` from cache before `npm ci`, making subsequent installs fast.
- Sharing build outputs via artifacts (`actions/upload-artifact` / `actions/download-artifact`) is used only for the coverage reports, which are uploaded for inspection but not consumed by later jobs.
- The build job references image tags via `job outputs` (`needs.build.outputs.frontend-image`), not via artifacts.

---

## Triggers

**Pull requests targeting `main`:** Run lint, test, and build. This gives developers fast feedback before the merge. Deployment is excluded — no code lands in production until the PR is merged.

**Push to `main` (merged PR):** Runs the full pipeline including deployment. This is the only event that reaches the `deploy` job.

**Feature branch pushes are not triggered directly.** Developers get CI feedback through the `pull_request` event when they open or update a PR. This avoids running the pipeline twice (once on push, once on PR) and prevents queuing up runs for every intermediate commit.

**`concurrency` with `cancel-in-progress: true`:** When a developer pushes multiple commits quickly, only the latest run for a given ref executes. Earlier in-flight runs are cancelled automatically, saving runner minutes.

---

## Failure handling

| Failure point | Effect |
|---------------|--------|
| `lint-frontend` fails | `test-frontend` is skipped (blocked by `needs`). Frontend build/deploy are also blocked. Backend jobs continue unaffected. |
| `lint-backend` fails | `test-backend` is skipped. Backend build/deploy blocked. Frontend jobs continue. |
| `test-frontend` or `test-backend` fails | `build` is skipped (needs both). Deploy never runs. |
| `build` fails | `deploy` is skipped. |
| `deploy` fails | GitHub marks the deployment as failed. The previous production release remains running. |

Coverage reports are uploaded with `if: always()`, so they are available even when tests fail — useful for debugging.

No job uses `continue-on-error: true` for production-critical steps. A failure stops forward progress and surfaces immediately in the PR status checks.

---

## Deployment protection

**GitHub Environment (`production`):**
The deploy job is associated with the `production` GitHub Environment. This unlocks:
- **Required reviewers:** A named person or team must approve before the job runs. This is the manual approval gate.
- **Environment secrets:** `DEPLOY_HOST` and `DEPLOY_TOKEN` are stored in the environment, not the repository. They are only available to jobs that target this environment.
- **Deployment history:** GitHub tracks every deployment with a timestamp and the SHA deployed, giving a full audit trail.

**Secrets management:**
Secrets are never printed to logs. The `docker/login-action` uses the built-in `GITHUB_TOKEN` for GHCR (no extra setup). Cloud-specific credentials live exclusively in the environment secrets.

**Rollback strategy (stated assumption):**
Because every image is tagged with the commit SHA (`sha-<short-sha>`), rolling back is a matter of re-deploying the previous SHA tag. A rollback job could be added as a manual `workflow_dispatch` trigger.
