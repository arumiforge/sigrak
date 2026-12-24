# RS-140 — December majors: Motion 15, TypeScript 7, pgvector 1, nginx mainline

- **Phase:** R (side task)
- **Status:** done
- **Tier:** medium (D-542): dependency majors in the UI, the build tools and the database image
- **Owner:** pw/gifted-turing-8j38ul
- **Agents and skills:** `qa` (review), `sigrak-session`, `sigrak-review`, `sigrak-server`
- **Approver:** owner (D-541)
- **Approving PR:** #235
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
- `RS-141-safer-updates.md` and the RS-141 and RS-142 rows in `BACKLOG.md` (follow-up tasks)
- the decisions above and the documents that name the versions

## Done when

- [x] Motion 15, pgvector 1.0.0 and TypeScript 7 (type check) installed, versions pinned
- [x] Lint, type check, format check, tests and build pass; CI green
- [x] Pages with Motion checked in a browser at 360 and 1280 px, with and without reduced motion
- [x] No document names an older version as current
- [x] qa review in the PR body
- [x] Deploy commands for the owner in the PR body

## Result

- **Motion** 14.14.0 → 15.0.3, no code change. Versions 14 and 15 were compared side by side in a browser at 360 and 1280 px, with and without reduced motion: checkbox tick, progress rings, tabs, sheet, price calculator highlight, scroll reveals, console errors. Results match, and the four pairs of screenshots compared are identical. Motion 15 loads its layout code as a separate file on first use (about 12 kB gzipped). The production build was checked on the home, Fitur and price calculator pages.
- **TypeScript package layout:** `@typescript/native` is an alias of `typescript@7.1.2` and provides `tsc`; `typescript` is an alias of `@typescript/typescript6@6.0.2`, which typescript-eslint and AdonisJS's assembler load as a library (its command is `tsc6`). `pnpm typecheck` and `node ace build` both run `tsc` 7. Type check time: 27.5 s → 3.1 s. When both tools accept 7, `typescript` goes back to the plain package and the alias is dropped.
- **pgvector** 1.0.0 image: same PostgreSQL 18.7, Debian 12 and glibc 2.36 as before, so no reindex; no database has the extension yet. Extension creation and the `deploy/backup/postgres` image build were tested.
- **nginx** 1.31.11 was already in `deploy/compose.yaml`; the test compose file and the documents now match it.
