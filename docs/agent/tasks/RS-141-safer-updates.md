# RS-141 — Safer updates: migrations, PostgreSQL major guard, apt rules, Renovate and Trivy coverage

- **Phase:** R (side task)
- **Status:** todo
- **Tier:** medium (D-542); the commands on `sigrak-1` are production and run by the owner (D-485)
- **Owner:** —
- **Agents and skills:** `devops`, `database` (part A), `qa`; `sigrak-server`, `sigrak-review`
- **Approver:** owner (D-541)
- **Approving PR:** —
- **Depends on:** —
- **Can run in parallel with:** any task outside `deploy/server/`, `renovate.json`, `.github/workflows/`; not with another task that edits `deploy.sh`
- **Context budget:** medium (100–200K)

## Goal

Close four gaps in how SIGRAK keeps running while packages, images and code are updated (found on 2026-12-24).

## Read first

- `docs/agent/decisions/stack.md`: D-085, D-412, D-499, D-676
- `docs/agent/decisions/operations.md`: D-428, D-465, D-483, D-692
- `deploy/server/deploy.sh`, `deploy/server/base/setup.sh` (unattended-upgrades part), `deploy/server/base/check.sh`
- `docs/drafts/postgres-major-upgrade.md`

## Parts

**A. Migrations the previous release can run with.** `deploy.sh` migrates before it replaces the containers, and a rollback runs the old image on the new schema. The rule (add first, remove one release later) stands only in the server guide and in comments of `deploy.sh`.
- Add it to the checklist of `sigrak-review` and to `.claude/agents/database.md`.
- Add an automated check: a test that flags new migrations which drop or rename a column or table, or add a `NOT NULL` column without a default, unless the migration carries a written reason.

**B. PostgreSQL major guard.** `deploy.sh` compares the major in the data folder's `PG_VERSION` with the major of the new image before it recreates `postgres`, and stops with a clear message when they differ. Covered by a script test.

**C. Firm rules for `apt upgrade` on the server.**
- `docs/server/jadwal-perawatan.md` and `docs/server/panduan-sigrak-1.md` give a loose `sudo apt update && sudo apt upgrade`. Split it: Ubuntu security updates run by themselves; Docker, containerd and `cloudflared` only in the maintenance window (D-465), after a look at the release notes, followed by `check-app`. Decide between `apt-mark hold` for the Docker packages and a written step.
- `live-restore` covers patch releases of Docker only; say so in the guide.
- `check.sh` reads the effective values with `apt-config dump` and warns when `Unattended-Upgrade::Automatic-Reboot` is true: a value in another file can undo SIGRAK's "no automatic reboot".

**D. Versions nobody watches.**
- Renovate `customManagers` for `TYPST_VERSION` in the `Dockerfile` (with its SHA-256 arguments) and pgBackRest in `deploy/backup/postgres/Dockerfile`.
- Image pins in test files (`deploy/nginx/test/compose.test.yaml`, `deploy/server/test/check-app.test.sh`) sit under Renovate's ignored `**/test/**` and drift from the real ones: watch them too, or read the pin from the real compose file.
- Trivy in CI also scans the nginx, Redis, PgBouncer and PostgreSQL images that `deploy/compose.yaml` pins, on a schedule, with the same severity rule as the app image.

## Done when

- [ ] A: checklist, agent file and test in place; the test passes on today's migrations
- [ ] B: a different major stops the deploy before `postgres` is touched; script test green
- [ ] C: both guides rewritten; `check.sh` warns on an effective automatic reboot, with a test
- [ ] D: Renovate dashboard lists Typst and pgBackRest; the image scan runs in CI
- [ ] qa review in the PR body; commands for the owner in the handoff note

## Result

Filled in by the agent on finish.
