# RS-140 — December majors: Motion 15, TypeScript 7, pgvector 1, nginx mainline

- **Phase:** R (side task)
- **Status:** in-progress
- **Tier:** medium (D-542): dependency majors in the UI, the build tools and the database image
- **Owner:** pw/gifted-turing-8j38ul
- **Agents and skills:** `qa` (review), `sigrak-session`, `sigrak-review`, `sigrak-server`
- **Approver:** owner (D-541)
- **Approving PR:** —
- **Depends on:** —
- **Can run in parallel with:** any task outside `package.json`, `pnpm-lock.yaml`, `compose.yaml`, `deploy/backup/postgres/`, `.github/workflows/ci.yml`
- **Context budget:** medium (100–200K)

## Goal

Apply the three majors that waited since RS-121 and record nginx mainline as the chosen branch (owner's choice, 2026-12-24).

## Read first

- `docs/agent/decisions/stack.md`: D-412, D-499, D-675
- `docs/agent/decisions/operations.md`: D-414, D-692

## Output

- `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml` (Motion, TypeScript)
- `compose.yaml`, `.github/workflows/ci.yml`, `deploy/backup/postgres/Dockerfile`, `deploy/server/test/check-app.test.sh`, `deploy/nginx/test/compose.test.yaml`, `renovate.json` (images)
- code and tests only where a new version needs it
- the decisions above and the documents that name the versions

## Done when

- [ ] Motion 15, pgvector 1.0.0 and TypeScript 7 (type check) installed, versions pinned
- [ ] Lint, type check, format check, tests and build pass; CI green
- [ ] Pages with Motion checked in a browser at 360 and 1280 px, with and without reduced motion
- [ ] No document names an older version as current
- [ ] qa review in the PR body
- [ ] Deploy commands for the owner in the PR body

## Result

—
