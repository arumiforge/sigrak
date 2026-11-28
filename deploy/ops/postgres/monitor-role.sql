-- Read-only monitoring role for Netdata and PgHero (D-429), one per app database.
-- Snippet for R3-03 (deploy/postgres): run as the database owner after the database exists,
-- with the password from stack.env passed as a psql variable, never typed on screen:
--
--   docker compose ... exec -T postgres psql -U "$DB_USER" -d sigrak \
--     -v monitor_password="$MONITOR_DB_PASSWORD" -f - < deploy/ops/postgres/monitor-role.sql
--
-- Requires shared_preload_libraries = 'pg_stat_statements' in postgresql.conf (R3-03), plus
-- pg_stat_statements.track = all and track_io_timing = on for useful PgHero numbers.
-- Idempotent: safe to run again (it also rotates the password).

CREATE EXTENSION IF NOT EXISTS pg_stat_statements;

SELECT format(
  'CREATE ROLE sigrak_monitor LOGIN PASSWORD %L CONNECTION LIMIT 5 IN ROLE pg_monitor',
  :'monitor_password'
)
WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'sigrak_monitor')
\gexec

SELECT format('ALTER ROLE sigrak_monitor LOGIN PASSWORD %L', :'monitor_password')
\gexec

-- Reads statistics only: no table data, no writes.
ALTER ROLE sigrak_monitor SET default_transaction_read_only = on;
ALTER ROLE sigrak_monitor SET statement_timeout = '15s';
GRANT pg_monitor TO sigrak_monitor;
