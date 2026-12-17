# RS-121 — Dependency updates from the Renovate dashboard (December 2026)

- **Phase:** R (side task)
- **Status:** in-progress
- **Tier:** medium (D-542): the app image (node), Redis, PgBouncer and CrowdSec change; majors only after the owner's interview
- **Owner:** claude/rs-121-dependency-updates
- **Agents and skills:** `devops` (bumps, checks), `qa` (review), `sigrak-interview`, `sigrak-review`, `sigrak-server`
- **Approver:** owner (D-541)
- **Approving PR:** this task's PR
- **Depends on:** —
- **Can run in parallel with:** any task outside `package.json`, `pnpm-lock.yaml`, `Dockerfile`, `compose.yaml`, `deploy/`, `.github/workflows/`, `renovate.json`; RS-119 changes the `Dockerfile` base and must not run at the same time
- **Context budget:** medium (100–200K); bumps and checks go to sub-agents

## Goal

Bring SIGRAK's dependencies up to date from the Renovate Dependency Dashboard (issue #19) on one branch, digests pinned as `renovate.json` expects, and stop Renovate watching what SIGRAK does not use.

## Read first

- Issue #19 (`gh api repos/arumiforge/sigrak/issues/19 --jq .body`)
- `renovate.json`
- `docs/agent/decisions/` : D-412, D-422, D-428, D-485, D-499

## Scope (dashboard on 2026-12-18)

- **App npm (low risk):** dev dependencies non-major, production patch, aws-sdk 3.1191.0, @tanstack/react-virtual 3.15.2, cobe 2.2.1, maplibre-gl 6.22.0, piscina 5.4.0, sentry 11.27.0, lock file maintenance; playwright 1.66.0 in `scripts/docs-pdf/`.
- **App runtime:** node 26.15.0 (`Dockerfile`, version bump only, base stays Alpine until RS-119), pnpm 12.29.0, actions/setup-node 7.2.0.
- **Server images (`sigrak-1`):** nginx 1.31.11, redis 8.12.2, edoburu/pgbouncer 1.26.2, crowdsec 1.8.3, digests (redis, docker-socket-proxy, mysql template).
- **Ops images:** uptime-kuma 2.5.13, portainer-ce 2.45.5, backrest 1.15.1.
- **Majors (interview first):** motion 15, typescript 7 (PR #21 closed), pgvector 1, mysql 26, phpunit 13.

## Interview

| Round | Question | Answer | Decision |
|---|---|---|---|
| 1 | Motion 15 (15.0.3, no upgrade notes yet) | Wait for 15.1 or later | D-675 |
| 1 | TypeScript 7 (no compiler API for AdonisJS and ESLint) | Stay on 6.0 until supported | D-675 |
| 1 | pgvector 1.0.0 (database extension) | Wait for 1.1, then a planned task | D-675 |
| 1 | phpunit (owner material only) and mysql (template only) | No longer watched for majors | D-676 |

Plan: non-major bumps on this branch; `renovate.json` ignores `docs/sources/**` and turns off `mysql` majors; no follow-up task until 15.1 / 1.1 are out (Renovate shows them on the dashboard).

## Done when

- [ ] Non-major bumps in, digests pinned; `pnpm install`, lint, typecheck, test and build pass; CI green
- [ ] Majors handled as the owner decided
- [ ] Unused dependencies no longer watched by Renovate
- [ ] qa review in the PR body
- [ ] Server commands for the owner (Indonesian) in the PR and the handoff note

## Result

Filled in on finish.
