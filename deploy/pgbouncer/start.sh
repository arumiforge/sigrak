#!/bin/sh
# Starts PgBouncer with the two app logins from stack.env (D-429).
# The auth file lives on a tmpfs (/tmp) inside the container, mode 600, and is
# written again at every start, so a password change in stack.env needs only
# `dc up -d --wait pgbouncer` (after ALTER ROLE, which deploy.sh does).
# Passwords are hex strings (sigrak-setup.sh makes them with `openssl rand -hex`);
# a double quote would break the file, so it is refused.
set -eu

: "${DB_USER:?DB_USER is not set}"
: "${DB_PASSWORD:?DB_PASSWORD is not set}"
: "${DB_APP_USER:?DB_APP_USER is not set}"
: "${DB_APP_PASSWORD:?DB_APP_PASSWORD is not set}"

for value in "$DB_USER" "$DB_PASSWORD" "$DB_APP_USER" "$DB_APP_PASSWORD"; do
  case "$value" in
    *'"'*)
      echo '[!!] a database user or password contains a double quote; use hex passwords' >&2
      exit 1
      ;;
  esac
done

umask 077
mkdir -p /tmp/pgbouncer
printf '"%s" "%s"\n"%s" "%s"\n' \
  "$DB_USER" "$DB_PASSWORD" "$DB_APP_USER" "$DB_APP_PASSWORD" >/tmp/pgbouncer/userlist.txt
# The database owner may read the admin console's SHOW commands (pools, clients;
# docs/server/runbook-insiden.md), never change anything.
printf 'stats_users = %s\n' "$DB_USER" >/tmp/pgbouncer/stats.ini

exec pgbouncer /etc/pgbouncer/pgbouncer.ini
