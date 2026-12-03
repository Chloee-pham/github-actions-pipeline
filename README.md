# GitHub Actions Pipeline — Online Booking Platform

CI/CD pipeline design for a React + TypeScript frontend, Node.js + TypeScript backend, and PostgreSQL database, deployed via Docker.

## Deliverables

| Deliverable | File |
|-------------|------|
| Pipeline architecture diagram | [`docs/architecture.md`](docs/architecture.md) |
| GitHub Actions YAML | [`.github/workflows/ci-cd.yml`](.github/workflows/ci-cd.yml) |
| Decision rationale | [`docs/decision-rationale.md`](docs/decision-rationale.md) |
| Scenario answers | [`docs/scenario-answers.md`](docs/scenario-answers.md) |

## Pipeline overview

```
Trigger (PR → main  or  push → main)
        │
        ├─── lint-frontend ──► test-frontend ──┐
        │                                       ├──► build ──► deploy (main only)
        └─── lint-backend  ──► test-backend  ──┘
```

- **Lint jobs** run in parallel. A lint failure blocks its test job immediately.
- **Test jobs** run in parallel. Both must pass before the build runs.
- **Build** produces Docker images pushed to GHCR, tagged by commit SHA.
- **Deploy** runs only on `push` to `main`, is gated by the `production` GitHub Environment (manual approval + scoped secrets), and runs post-deploy smoke tests.

## Assumed repository structure

```
/
├── frontend/
│   ├── Dockerfile
│   ├── package.json
│   └── package-lock.json
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   └── package-lock.json
└── .github/
    └── workflows/
        └── ci-cd.yml
```

## Required secrets

Configure these in the GitHub `production` Environment settings:

| Secret | Purpose |
|--------|---------|
| `DEPLOY_HOST` | Hostname of the production server |
| `DEPLOY_TOKEN` | SSH key or API token for the deployment target |

`GITHUB_TOKEN` is used automatically by `docker/login-action` for GHCR — no manual setup needed.
