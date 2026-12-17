# RS-114 — Other apps beside SIGRAK: CPU priority and separation in sigrak-ops

- **Phase:** R (side task)
- **Status:** todo
- **Tier:** medium for the repository changes (D-542), with a `security` review of the network separation; applying them on `sigrak-1` is production work the owner runs (D-485)
- **Owner:** —
- **Agents and skills:** `devops` (compose files, scripts, tests), `technical-writer` (Indonesian server guide); skills `sigrak-server`, `sigrak-interview` for the open points; reviewers `qa` and `security` via `sigrak-review`
- **Approver:** owner (D-541)
- **Approving PR:** —
- **Depends on:** R3-10 (sigrak-ops live on `sigrak-1`)
- **Can run in parallel with:** RS-115 (different files)
- **Context budget:** medium (100–200K)

## Goal

Make `sigrak-1` and `sigrak-ops` ready for other apps (D-671): SIGRAK wins CPU under contention, each other app reaches GlitchTip through its own internal network, and the ops panels keep apps apart, with an Indonesian guide for the owner.

## Read first

- `docs/agent/decisions/operations.md`: D-671, D-508, D-403, D-425, D-426, D-487
- `docs/fondasi/app-contract.md`
- `deploy/compose.yaml` (the `deploy:` blocks only), `deploy/ops/compose.yaml` (GlitchTip, Uptime Kuma, Netdata, PgHero, Backrest), `deploy/ops/networks.sh`, `deploy/ops/app-compose.snippet.yaml`
- `docs/server/compose-and-processes.md` ("Memori"), `docs/server/pemantauan.md`, `docs/server/cloudflare-access.md` §3
- `deploy/test/rehearsal.sh` (the `budget` check)

## Open points (interview the owner first, `sigrak-interview`)

1. CPU weight values: recommended `cpu_shares: 2048` on every SIGRAK production service (Docker default 1024), `sigrak-ops` left at 1024 or lowered to 512.
2. How a new app's ingest network is made: recommended a parameter of `deploy/ops/networks.sh` (`OPS_APPS="rapor ..."` makes `<app>-ops-ingest`, internal, fixed subnets) plus an override file `deploy/ops/compose.apps.yaml` on the server that adds those networks to GlitchTip's `web` with the alias `glitchtip`, so adding an app needs no SIGRAK release.
3. PgHero and Backrest for other apps: recommended not now (each app keeps its own backups; PgHero only SIGRAK).
4. Access bypass for a remote app's GlitchTip ingest (`glitchtip.sigrak.com/api/<project id>/envelope/` and `/store/`): add it to `deploy/cloudflare/access-applications.yaml` as a pattern now, or only when the first remote app exists.

## Output

- `deploy/compose.yaml`: `cpu_shares` on SIGRAK's services (production defaults; staging keeps its own file's values unless the owner chooses otherwise), comment citing D-671.
- `deploy/ops/networks.sh` and `deploy/ops/compose.yaml` (or a `compose.apps.yaml` override): per-app internal ingest networks that only GlitchTip and that app join; never `sigrak-ops-ingest` or `sigrak-ops-probe`.
- Tests: `deploy/server/test/` or `deploy/test/` checks that SIGRAK services carry the weight, that another app's network is internal and holds no SIGRAK container; `rehearsal.sh budget` unchanged for SIGRAK.
- `docs/server/aplikasi-lain.md` (Indonesian, D-419): running another app on `sigrak-1` or on its own VPS, its port and tunnel route, GlitchTip projects and alert rules per app, Uptime Kuma group, Netdata view, the Access bypass for a remote app, signs that it is time to move the app off `sigrak-1`, and the move steps; linked from `docs/server/README.md` and `pemantauan.md`.
- `docs/agent/decisions/operations.md`: D-671 refined with the interview answers.

## Done when

- [ ] Interview answers recorded in D-671 and below, committed before the rest
- [ ] SIGRAK services carry the chosen CPU weight; `docker compose config` passes for production and staging
- [ ] A new app's ingest network can be added without editing SIGRAK's compose files, and is internal
- [ ] Tests and `shellcheck -x` pass; CI green
- [ ] Indonesian guide written and linked
- [ ] `qa` and `security` reports in the PR body; owner applies it on `sigrak-1`

## Result

—
