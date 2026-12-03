# Pipeline Architecture

## Pipeline Diagram

```mermaid
flowchart TD
    trigger(["`**Trigger**
    PR → main
    Push → main`"])

    trigger --> LF["🔍 lint-frontend\n(ESLint + Prettier)"]
    trigger --> LB["🔍 lint-backend\n(ESLint + Prettier)"]

    LF --> TF["🧪 test-frontend\n(Jest + coverage)"]
    LB --> TB["🧪 test-backend\n(Jest + PostgreSQL\nservice container)"]

    TF --> BUILD["🐳 build\n(Docker images\n→ GHCR)"]
    TB --> BUILD

    BUILD -->|"push to main only"| DEPLOY["🚀 deploy\n(production environment\nmanual approval gate)"]

    style LF fill:#dbeafe,stroke:#3b82f6
    style LB fill:#dbeafe,stroke:#3b82f6
    style TF fill:#dcfce7,stroke:#22c55e
    style TB fill:#dcfce7,stroke:#22c55e
    style BUILD fill:#fef9c3,stroke:#eab308
    style DEPLOY fill:#fce7f3,stroke:#ec4899
    style trigger fill:#f1f5f9,stroke:#94a3b8
```

## Execution stages

| Stage | Jobs | Run in parallel? |
|-------|------|-----------------|
| 1 — Quality gate | `lint-frontend`, `lint-backend` | ✅ Yes |
| 2 — Tests | `test-frontend`, `test-backend` | ✅ Yes |
| 3 — Build | `build` | Single job (waits for both test jobs) |
| 4 — Deploy | `deploy` | Single job (main branch only) |

## Trigger matrix

| Event | Branch | Lint | Test | Build | Deploy |
|-------|--------|------|------|-------|--------|
| `pull_request` | `main` | ✅ | ✅ | ✅ | ❌ |
| `push` | `main` | ✅ | ✅ | ✅ | ✅ |
