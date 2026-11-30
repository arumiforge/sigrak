# RS-39 — Server sizing for the 8-core / 24 GB VPS; staging off sigrak-1

- **Phase:** R (side task, RS-29 follow-up)
- **Status:** in-progress
- **Owner:** rs/rs-39-server-sizing
- **Depends on:** RS-29, D-496, D-497
- **Can run in parallel with:** every other running task

## Goal

Compose limits and PostgreSQL settings still reflect the old 12 vCPU / 32 GB sizing. Re-tune for `sigrak-1` (8 cores EPYC Milan, 24 GB, 300 GB SSD, D-496) with headroom for the ops stack, move the staging targets out of the `sigrak-ops` stack on `sigrak-1`, and make `deploy/test/rehearsal.sh` model one environment per server (D-497).

## Read first

- `docs/agent/tasks/RS-29-server-bench.md` (Follow-ups), `docs/agent/CONTEXT.md` § Infrastructure
- `deploy/compose.yaml`, `deploy/postgres/conf/production.conf`, the ops stack files, `deploy/test/rehearsal.sh`
- Skill `sigrak-server`; `docs/server/` guides that quote memory numbers (Indonesian)

## Output

- New limits and reservations per service with a short budget table (sum ≤ about 21 GB for production + ops, the rest for the OS and page cache), PostgreSQL memory settings (pgtune-style for 24 GB, PgBouncer pool sizes consistent), staging sized for its own VPS; docs and guides updated; CONTEXT line about the old sizing removed.
- Ops stack on `sigrak-1` lists only production targets; staging VPS gets a note (or minimal ops) per D-497.
- `rehearsal.sh` without the staging-beside-production model; run it if Docker works in the session (own Compose project names and ports `18900`–`18999`).

## Done when

- [ ] `docker compose config` validates every changed file; rehearsal run (or the reason it could not run)
- [ ] `pnpm lint`, `pnpm typecheck`, full `node ace test`, `node ace build` pass

## Result

(filled by the agent)
