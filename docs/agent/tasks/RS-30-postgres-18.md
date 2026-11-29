# RS-30 — PostgreSQL 18 for production now

Status: done (switch prepared on the branch; merge only after the owner confirms) · Branch: `rs/rs-30-postgres-18`

## Goal
The owner asked whether SIGRAK can move to the newest PostgreSQL 18 minor now, because 19.1 is far away and the early-access beta with real users starts soon (D-488 kept real users off 19.0). Measure it, prepare the switch, and describe the later 18 → 19 upgrade. A later major upgrade is acceptable to the owner.

## Verdict
Feasible with **no application code change**: no migration, model, query, SQL function, trigger or policy uses anything newer than PostgreSQL 18. The switch is configuration and docs only (27 existing files, 55 lines changed: version strings, image pins and data paths) plus a draft runbook and this task file. Migrations, all seeders, the full test suite, the pgBackRest test and the failover rehearsal pass on 18.7.

## What was checked for features newer than 18
- **Grep** of `database/` (70 migrations, seeders, `schema.ts`), `app/`, `commands/`, `config/`, `start/`, `tests/`, `scripts/`, `deploy/`, `docker/` for 19-only SQL: `GROUP BY ALL`, `IGNORE/RESPECT NULLS`, property graphs (`CREATE PROPERTY GRAPH`, `GRAPH_TABLE`), `ON CONFLICT DO SELECT`, `REPACK`, `FOR PORTION OF`, `SPLIT/MERGE PARTITION`, `WAIT FOR LSN`, `COPY … FORMAT json`, `pg_get_*_ddl`, `pg_stat_lock`/`pg_stat_recovery`; and 18-level features for completeness (`uuidv7()`, `casefold`, virtual generated columns, `RETURNING OLD/NEW`, `NOT ENFORCED`, `io_method`). No hit: UUIDv7 comes from the `uuid` npm package, generated columns are `STORED` (PG 12), role grants use `WITH INHERIT/SET` (PG 16).
- **Raw SQL**: about 360 raw calls, 17 plpgsql functions, 17 triggers and 98 RLS policies, all created by the migrations; all ran on 18 (strongest check).
- **Extensions**: `btree_gist` (migration), `pg_stat_statements` (`deploy/postgres/init/10-sigrak-roles.sh`, PgHero), `vector` (in the image; no column uses it yet), `plpgsql`. All present for 18: apt `postgresql-18` 18.7 and `postgresql-18-pgvector` 0.8.7; image `pgvector/pgvector:0.8.7-pg18-bookworm` has `vector`, `btree_gist`, `pg_stat_statements`.
- **Server settings**: all 70 settings in `deploy/postgres/conf/production.conf` and `staging.conf` exist in 18 (`postgres --describe-config`, 348 names; `timezone` and `include_dir` are a case variant and a directive).

## Result on PostgreSQL 18.7 (separate cluster, port 5438)
| Check | Result |
|---|---|
| Migrations from scratch (`migration:run --connection=owner`) | 70/70; schema classes regenerated identical (no diff in `database/schema.ts`) |
| `db:app-login`, seeders (demo, reference, region) | ok; 91,599 regions (38 provinces, 514 regencies, 7,285 districts, 83,762 villages), database 44 MB; whole run 8.3 s |
| Full test suite (`node ace db:app-login`, `pnpm test`) | **633 passed / 633**, 0 failed, 1 min 34 s |
| Image `deploy/backup/postgres` on pg18 | builds; PostgreSQL 18.7 (Debian 18.7-1.pgdg12+2), pgBackRest 2.60.1 (same package pin `2.60.1-1.pgdg12+1`) |
| `deploy/backup/test/local-test.sh` | passes (exit 0): full backup both repos 2.7 s; WAL lag 8.5 / 50.5 / 39.0 / 31.7 / 25.2 s (archive_timeout 60 s); restore drill ok (restore 2 s); restic restore identical (local and S3); expire and prune on the Object Lock bucket ok; PITR exact (201,225 rows, restore + replay 3.1 s); crash RPO 38.3 s (restore + replay 3.2 s). A first run stopped once at startup ("not yet accepting connections") right after the entrypoint's temporary server; the rerun passed unchanged |
| `deploy/test/rehearsal.sh up seed k6 ops check failover drill down` | see below |

Rehearsal (pg18, local Docker): first deploy 48.3 s; backup-setup + full backup 13.9 s; seed 47.6 s (302 schools, 323 users); k6 pages 1,766 requests, 0 failed, p95 60 ms; shared IP 1,800 requests, 0 failed, p95 44 ms; CrowdSec 0 bans; restore drill 7.0 s (70 migrations, row counts equal); **failover RPO 52.4 s** (target ≤ 300 s), **RTO technical part 51.4 s** (`restore-from-backup.sh` 42.3 s), timeline 2 backup 8.1 s; k6 on server B 657 + 1,800 requests, 0 failed, p95 57/48 ms; restore drill on B 7.3 s; `--drill` on server C 43.5 s. 42 checks passed, 1 failed: on server A one k6 threshold, p99 of `GET /kalender?kelas entries` 954 ms against 800 ms (p95 166 ms, 0 failed requests, all checks 100 %), in the first run right after seeding while another session's containers shared the 4 cores; the same page passed on server B (p99 776 ms). Not a PostgreSQL difference as far as can be seen; worth a look when R3-09's numbers are compared.

The first `up` attempts stopped for reasons outside PostgreSQL: deploy takes its config with `git archive` of the commit (the switch had to be committed first), and CrowdSec once missed its 240 s health wait while it downloaded its hub through the session proxy (healthy a minute later; the remaining steps then ran on the same stack).

Branch checks: `eslint .`, both `tsc` runs and `prettier --check .` clean; the full suite against the default cluster on port 5432 (still 19.0 in this container) 633/633.

## Changed (this branch)
- CI service and `compose.yaml`: `pgvector/pgvector:0.8.7-pg18-bookworm@sha256:38681dc6eaf55308e2a4c6de392d131652dcfac70e1263e35cd9b5ea3fe39782` (pinned like the Redis images; digest from `docker pull` + `inspect`, the same as the floating `pg18` tag on 2026-11-29).
- `deploy/backup/postgres/Dockerfile`: `BASE_IMAGE` on that digest; the sources `sed` now takes any major, so the next major only changes `BASE_IMAGE`.
- Image name `sigrak-postgres:18-pgbackrest` (`deploy/compose.yaml`, `deploy.sh`, `backup-setup.sh`, `restore-from-backup.sh`, tests `r3-05-`/`r3-09-postgres:18-pgbackrest`); data path `/var/lib/postgresql/18/docker` (`pgbackrest.conf`, `restore-drill.sh`, `restore-from-backup.sh`, `local-test.sh`); `check-app.test.sh` default image pinned to the digest above.
- `.claude/cloud/setup.sh` default `PG_MAJOR=18`; `docs/agent/cloud-environment.md` (the pasted setup line now says `SIGRAK_PG_MAJOR=18`).
- Version lines: `CLAUDE.md`, `docs/agent/CONTEXT.md`, `README.md`, `config/database.ts`, `deploy/postgres/conf/*.conf`, `spikes/k6/README.md`, `docs/final/developer-handbook.md`, `docs/pdf/src/developer-handbook.md`, `docs/handbook/index.html`, `docs/server/backup-dan-pemulihan.md`, `docs/server/compose-and-processes.md`. Historical records stay (decisions, task files, PROGRESS, `docs/drafts/r0-gate.md`, the 28 November test record in `backup-dan-pemulihan.md`, `rekomendasi-tambahan.md`). `docs/pdf/developer-handbook.pdf` is not rebuilt here.
- `renovate.json`: description only. The pgvector rule already treats `pg18-bookworm` as the compatibility part, so Renovate proposes pgvector releases and digest refreshes (which carry new 18.x minors) but never 19.
- New `docs/drafts/postgres-major-upgrade.md` (runbook draft).

## After merge (owner)
- Each Claude account's environment form: change the setup line to `SIGRAK_PG_MAJOR=18` (the form passes the major explicitly, so it overrides the script default). A session then installs 18 on port 5432 and sets the 19 cluster to manual start.
- Local Docker users: the `compose.yaml` volume made by the 19 image is not read by 18 (it looks in `/var/lib/postgresql/18/docker` and starts an empty cluster); run `docker compose down -v` once and migrate again.
- No server has data yet (R3-10 is still todo), so nothing needs converting. Had the trial started on 19, the database would need a dump/restore into 18 (pg_upgrade cannot go down) and a new pgBackRest stanza.

## Draft decision (for DECISIONS.md; number given when recorded)
### D-499 (recorded) — PostgreSQL 18 for production now; 19 after 19.x matures
Accepted · 2026-11-30 · RS-30 · owner's question; supersedes D-488 and the PostgreSQL part of D-412
Production starts on the newest PostgreSQL 18 minor (18.7 on 2026-11-30, image `pgvector/pgvector:0.8.7-pg18-bookworm` pinned by digest), not on 19: 19.1 will not be out before the early-access beta with real users, and D-412 keeps x.0 releases out of production. RS-30 measured that nothing in SIGRAK needs 19: all 70 migrations, the seeders and the 633 tests pass on 18, as do the pgBackRest test and the failover rehearsal. Renovate brings 18.x minors through digest PRs and never proposes 19. The move to 19 is a planned task once 19.x has matured (at least 19.2, pgvector and pgBackRest packages for it) and before 18 leaves support (November 2030): `pg_upgrade --link` inside one upgrade container with both majors (about 2–5 minutes of downtime for SIGRAK's few GB; planner statistics carry over), then `pgbackrest stanza-upgrade` and a new full backup; dump/restore (5–30 minutes) is the fallback, logical replication only if the database grows too large for the window. Runbook: `docs/drafts/postgres-major-upgrade.md`; rehearsed locally and on staging first.
Reason: real users get a mature release now; the one extra major upgrade is short at SIGRAK's size and is planned, not forced.

## Follow-ups (not done here)
- `deploy/server/deploy.sh`: refuse to start when the postgres volume holds a `PG_VERSION` of another major (an image of another major silently starts an empty cluster next to it).
- Rebuild `docs/pdf/developer-handbook.pdf` from the updated source with the next docs PDF run.
