# PostgreSQL major upgrade runbook (draft)

Status: draft (RS-30). For the planned move from PostgreSQL 18 to 19 once 19.x has matured; the same steps fit any later major. Not run on a server yet: rehearse it locally (`deploy/test/rehearsal.sh`) and on staging before production.

## When

- The new major has had at least two minor releases (19.2 or later), pgvector and pgBackRest packages exist for it, and the Docker image `pgvector/pgvector:<x>-pg19-bookworm` is published.
- Outside school hours and outside exam weeks; announce the maintenance window on `status.` a few days ahead.
- Renovate never proposes a major (`renovate.json`, pgvector rule): a developer starts it as a task.

## Choose a method

SIGRAK's database is small: about 44 MB after the reference seeders (regions down to villages), and probably a few GB in the first school years. Downtime figures below are estimates for 1–10 GB on the production VPS (NVMe SSD, 4 cores for PostgreSQL).

| Method | Downtime (1–10 GB) | Notes |
|---|---|---|
| `pg_upgrade --link` (recommended) | about 2–5 min | Needs the old and the new binaries in one container. Hard links need both data folders on one filesystem: the PostgreSQL 18+ images keep data in `/var/lib/postgresql/<major>/docker` on the same volume, so this holds. Planner statistics are carried over (PostgreSQL 18+), so `vacuumdb --analyze-in-stages --missing-stats-only` is short. Rollback after the new server has started means restoring the backup. |
| `pg_dump` / `pg_restore` | about 5–30 min | Simplest and fully independent of the old files; the time grows with the data and the indexes. Good for staging, for a fresh standby, or when the database is still tiny. |
| Logical replication (new server or new container as a subscriber) | under 1 min (switchover) | Least downtime, most work: sequences and DDL are not replicated, every table needs a primary key or replica identity, roles and RLS policies are created by hand first. Worth it only when the database is large enough that the methods above miss the window. |

pgBackRest is not an upgrade method: it backs up one major and restores the same major. After the upgrade it needs `stanza-upgrade` and a new full backup.

## Steps with `pg_upgrade --link`

1. **Prepare (a day before).** Build the new image: `BASE_IMAGE` in `deploy/backup/postgres/Dockerfile` to the new pinned digest (the `sed` there takes any major), image name `sigrak-postgres:19-pgbackrest`, `/var/lib/postgresql/19/docker` in `deploy/backup/pgbackrest/pgbackrest.conf` and the restore scripts, CI and `compose.yaml` images. Build an upgrade image that has both majors (postgresql-18 and postgresql-19, plus postgresql-18-pgvector and postgresql-19-pgvector) on the same Debian base. Run the whole upgrade in staging and in the rehearsal; note the minutes.
2. **Check.** Fresh full backup in both repositories (`deploy/server/backup-db.sh production full`), restore drill green, enough free disk (hard links need little; keep at least the size of the WAL folder free).
3. **Stop writers.** nginx maintenance page on, stop `web`, `exam`, the workers and `scheduler`, then PgBouncer. Note the last row of a busy table (for the RPO check after).
4. **Stop PostgreSQL cleanly.** `docker compose stop postgres` (fast shutdown, checkpoint). Check `pg_controldata` reports "shut down".
5. **Upgrade.** In the upgrade container with the data volume mounted at `/var/lib/postgresql`, as `postgres`: `initdb` the new cluster in `/var/lib/postgresql/19/docker` with the same locale, encoding and data checksums (on by default in 18 and 19); `pg_upgrade --check` first, then `pg_upgrade --link -b /usr/lib/postgresql/18/bin -B /usr/lib/postgresql/19/bin -d /var/lib/postgresql/18/docker -D /var/lib/postgresql/19/docker`.
6. **Start the new major.** Deploy with the new `sigrak-postgres:19-pgbackrest` image; same `postgresql.conf` files (check removed or renamed settings in the release notes first). `ALTER EXTENSION vector UPDATE; ALTER EXTENSION pg_stat_statements UPDATE;` in each database, then `vacuumdb --all --analyze-in-stages --missing-stats-only`.
7. **Backups.** `pgbackrest --stanza=sigrak stanza-upgrade`, then a full backup to both repositories. Old backups stay readable for the old major until retention removes them.
8. **Open.** PgBouncer, app roles, smoke check (`deploy/server/check-app`), maintenance page off. Watch errors and slow queries (GlitchTip, PgHero) for a day.
9. **Clean up (after a week).** Run the `delete_old_cluster.sh` that `pg_upgrade` wrote (removes `/var/lib/postgresql/18/docker`).

Rollback: before step 6 the old cluster is untouched (start the old image again). After the new server has written, rollback is a restore of the backup from step 2 on the old image (RTO ≤ 1 h, D-405).

## Standby VPS

The cold standby is rebuilt from backups (D-405), so it needs no upgrade of its own: after step 7 its restore uses the new image and the new stanza. Update the restore drill to the new image in the same PR.

## Pitfall: a data volume of the other major

The image looks only at `/var/lib/postgresql/<its major>/docker`. An image of another major started on an existing volume finds that folder empty and creates a new, empty cluster next to the old data, without an error. Never switch the image without one of the methods above; `deploy/server/deploy.sh` should refuse to start when a `PG_VERSION` of another major exists in the volume (follow-up).
