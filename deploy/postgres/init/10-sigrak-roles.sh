#!/usr/bin/env bash
# Database, roles and extensions for one SIGRAK environment (D-398, D-429).
#
# Runs once on an empty data volume (docker-entrypoint-initdb.d, as the
# superuser POSTGRES_USER) and again on every deploy (deploy/server/deploy.sh
# runs it with `docker compose exec postgres`), so it is idempotent: it creates
# what is missing and resets the passwords from stack.env, which is also how a
# password is rotated.
#
# - DB_USER: owns the database and runs the migrations. Not a superuser, so a
#   bug in the app can never touch other databases or roles.
# - sigrak_app / sigrak_staff / sigrak_staff_readonly: the group roles the
#   migrations expect (app/tenancy/database_roles.ts). They are created here
#   because DB_USER may not create roles; the migrations then only grant.
# - DB_APP_USER: the app's login for row-level security: member of sigrak_app
#   (inherits), and of both staff roles without inheritance, so staff access
#   needs SET LOCAL ROLE inside one transaction (same as ensureAppLoginRole).
# - pg_stat_statements for PgHero (D-429); btree_gist is trusted and created by
#   its migration.
set -euo pipefail

: "${DB_USER:?DB_USER is not set}"
: "${DB_PASSWORD:?DB_PASSWORD is not set}"
: "${DB_DATABASE:?DB_DATABASE is not set}"
: "${DB_APP_USER:?DB_APP_USER is not set}"
: "${DB_APP_PASSWORD:?DB_APP_PASSWORD is not set}"

psql_super() {
  psql -v ON_ERROR_STOP=1 -X -q --username "${POSTGRES_USER:-postgres}" "$@"
}

psql_super --dbname postgres \
  -v owner="$DB_USER" -v owner_password="$DB_PASSWORD" \
  -v app_user="$DB_APP_USER" -v app_password="$DB_APP_PASSWORD" \
  -v database="$DB_DATABASE" <<'SQL'
SELECT format('CREATE ROLE %I LOGIN', :'owner')
 WHERE NOT EXISTS (SELECT FROM pg_roles WHERE rolname = :'owner') \gexec
SELECT format('ALTER ROLE %I LOGIN PASSWORD %L NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS',
              :'owner', :'owner_password') \gexec

SELECT format('CREATE DATABASE %I OWNER %I', :'database', :'owner')
 WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = :'database') \gexec

SELECT 'CREATE ROLE sigrak_app NOLOGIN NOSUPERUSER NOBYPASSRLS'
 WHERE NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'sigrak_app') \gexec
SELECT 'CREATE ROLE sigrak_staff NOLOGIN NOSUPERUSER NOBYPASSRLS'
 WHERE NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'sigrak_staff') \gexec
SELECT 'CREATE ROLE sigrak_staff_readonly NOLOGIN NOSUPERUSER NOBYPASSRLS'
 WHERE NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'sigrak_staff_readonly') \gexec
GRANT sigrak_app TO sigrak_staff;

SELECT format('CREATE ROLE %I LOGIN', :'app_user')
 WHERE NOT EXISTS (SELECT FROM pg_roles WHERE rolname = :'app_user') \gexec
SELECT format('ALTER ROLE %I LOGIN PASSWORD %L NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS',
              :'app_user', :'app_password') \gexec
SELECT format('GRANT sigrak_app TO %I WITH INHERIT TRUE', :'app_user') \gexec
SELECT format('GRANT sigrak_staff TO %I WITH INHERIT FALSE, SET TRUE', :'app_user') \gexec
SELECT format('GRANT sigrak_staff_readonly TO %I WITH INHERIT FALSE, SET TRUE', :'app_user') \gexec
SELECT format('GRANT CONNECT ON DATABASE %I TO %I', :'database', :'app_user') \gexec
SQL

psql_super --dbname "$DB_DATABASE" <<'SQL'
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;
SQL

echo "[ok] database ${DB_DATABASE}, owner ${DB_USER}, app login ${DB_APP_USER}"
