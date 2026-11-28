# PostgreSQL drop-in settings

Mounted read-only at `/etc/postgresql/conf.d` and read by `include_dir` at the end of
`../conf/production.conf` and `../conf/staging.conf`. Only files ending in `.conf` are read,
in name order; a later file wins.

Planned: `archive.conf` from the backup task (R3-05: `archive_mode`, `archive_command` for
pgBackRest, `archive_timeout`). `archive_mode` needs a PostgreSQL restart
(`dc up -d --wait --force-recreate postgres`); the other values need only `SELECT pg_reload_conf();`.
