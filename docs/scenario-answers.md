# Scenario Answers

---

## 1. Tests now take 15 minutes. How would you reduce pipeline time?

Several approaches can be combined:

**Split tests by type and run them in parallel.**
Separate unit tests, integration tests, and end-to-end tests into distinct jobs that run concurrently. Unit tests (fast, no external deps) run first; integration tests (need Postgres) run alongside but on a separate runner.

**Use Jest's `--shard` flag.**
Jest supports test sharding natively: `--shard=1/3`, `--shard=2/3`, `--shard=3/3` split the suite across three parallel runners. A matrix job (`strategy.matrix`) implements this cleanly:
```yaml
strategy:
  matrix:
    shard: [1, 2, 3]
steps:
  - run: npm test -- --shard=${{ matrix.shard }}/3
```
Three shards running in parallel turns a 15-minute suite into ~5 minutes.

**Run only tests affected by the diff.**
Tools like `jest --changedSince=main` or `nx affected` skip tests for untouched modules. This is very effective on large monorepos but requires a well-structured dependency graph.

**Warm dependency cache.**
If the cache misses often (e.g. `package-lock.json` changes frequently), pinning dependency versions reduces churn. A warm cache can save 1–2 minutes per job.

**Avoid re-running tests on every commit to a feature branch.**
The current trigger design already prevents duplicate runs on feature branch pushes. For long-lived PRs, `paths` filters can skip the backend test job when only frontend files changed, and vice versa.

---

## 2. The team adds a staging environment. How would the deployment flow change?

The pipeline gains a **staged promotion** model:

```
build → deploy-staging → [manual approval] → deploy-production
```

- A `staging` GitHub Environment is added with its own secrets (`STAGING_HOST`, etc.) and no required reviewers (auto-deploy on every merge to `main`).
- A `production` GitHub Environment keeps the required reviewer gate.
- The deploy-staging job runs automatically after build succeeds on `main`.
- The deploy-production job `needs: deploy-staging` and is gated by the `production` environment approval.

If the team wants staging to track a `staging` branch rather than `main`, a second trigger (`push: branches: [staging]`) is added. PRs are opened against `staging` first; a separate PR from `staging` → `main` triggers production deployment after a final review.

---

## 3. A developer pushes several commits quickly. Should all pipeline runs execute?

No. Running all of them wastes runner minutes and creates noise — by the time the first run finishes, the results are already stale.

The `concurrency` block already handles this:
```yaml
concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true
```
When a new push arrives for the same branch/PR, GitHub cancels any in-flight run for that ref and starts a fresh one for the latest commit. Only the most recent commit's pipeline completes.

The one exception is the `deploy` job: cancelling an in-progress deployment mid-way is risky (see scenario 5). If needed, the concurrency group for the deploy job can be scoped differently, or the deploy job can be excluded from cancellation via a separate workflow.

---

## 4. Dependency installation is repeated in several jobs. Is there a better approach?

The current design already mitigates this with `actions/cache`. Because `node_modules` is cached keyed on `package-lock.json`, the `npm ci` call in each job restores from cache on a hit and takes only a few seconds.

For a more aggressive optimisation, a dedicated **`install` job** can run first, upload `node_modules` as an artifact, and all downstream jobs download it instead of running `npm ci`:

```yaml
install:
  steps:
    - run: npm ci
    - uses: actions/upload-artifact@v4
      with:
        name: node-modules
        path: node_modules/
```

The trade-off: artifact upload/download adds ~20–30 seconds of overhead per job. This only pays off if `npm ci` itself takes longer than that — which is true for large dependency trees (hundreds of packages) but not for smaller ones. For this project, the cache-based approach is simpler and sufficient. The dedicated install job becomes worthwhile at scale.

---

## 5. A deployment fails halfway through. How would you reduce the risk of a broken environment?

**Use a blue/green or rolling deployment strategy.**
Instead of updating the running containers in place, a new set of containers is started with the new image. Traffic is only switched over once the new containers pass health checks. If the switch fails, the old containers are still running and no downtime occurs. Docker Swarm's `--update-order start-first` and Kubernetes rolling updates implement this natively.

**Run post-deploy smoke tests before marking success.**
The pipeline already includes a smoke test step. If `curl --fail https://api.booking.example.com/health` returns a non-200, the step exits non-zero, the deploy job fails, and the deployment is flagged as failed in GitHub. The team is notified immediately.

**Tag every image with its commit SHA.**
Every image is tagged `sha-<short-sha>`, so rolling back is explicit and auditable: re-deploy the previous tag. A `workflow_dispatch` workflow with an `image_tag` input makes this a one-click operation.

**Database migrations are the hardest part.**
Migrations that have already run cannot be automatically rolled back. The mitigation is to write backward-compatible migrations (expand/contract pattern): add a new column without removing the old one, deploy the app, then remove the old column in a later migration. This decouples application rollback from database rollback.
