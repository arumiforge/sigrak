#!/usr/bin/env bash
#
# Syncs the console's school IP allowlist (Daftar IP sekolah, D-479,
# D-482) into the CrowdSec whitelist. Installed by sigrak-setup.sh as
# /usr/local/sbin/sigrak-ip-allowlist-sync and run every 5 minutes by
# sigrak-ip-allowlist-sync.timer; safe to run by hand at any time.
#
# 1. Asks the running production `web` container for the active entries
#    (`node ace ip-allowlist:export`, CrowdSec postoverflow YAML).
# 2. Checks the output looks like the whitelist (never installs an
#    empty or broken file when the app is down).
# 3. Writes it only when it changed, then reloads CrowdSec (SIGHUP to the
#    `crowdsec` container of the sigrak-crowdsec project).
#
# The file is written in place (same inode): the CrowdSec container mounts
# this one file, and a replaced file would stay invisible to it.
#
# Settings (environment, all optional):
#   SIGRAK_ENV               production (default) or staging
#   SIGRAK_APPS_DIR          /opt/apps (default)
#   SIGRAK_ALLOWLIST_FILE    <apps>/sigrak/crowdsec/whitelists/sigrak-sekolah.yaml
#   SIGRAK_CROWDSEC_PROJECT  sigrak-crowdsec (default)
#
# Only production feeds CrowdSec: staging has no partner schools.
set -euo pipefail

env_name="${SIGRAK_ENV:-production}"
apps_dir="${SIGRAK_APPS_DIR:-/opt/apps}"
target="${SIGRAK_ALLOWLIST_FILE:-${apps_dir}/sigrak/crowdsec/whitelists/sigrak-sekolah.yaml}"
crowdsec_project="${SIGRAK_CROWDSEC_PROJECT:-sigrak-crowdsec}"
stack_dir="${apps_dir}/sigrak/${env_name}"
compose_file="${apps_dir}/sigrak/src/deploy/compose.yaml"

log() { logger -t sigrak-ip-allowlist -- "$*" 2>/dev/null || true; echo "$*"; }

if [[ ! -f "${stack_dir}/stack.env" ]]; then
    log "error: ${stack_dir}/stack.env not found"
    exit 1
fi

# Not deployed yet (no container of the project at all): nothing to export, not a failure (RS-42).
# Once deployed, a stopped `web` makes the export below fail on purpose.
if [[ -z "$(docker ps -aq --filter "label=com.docker.compose.project=sigrak-${env_name}" 2>/dev/null | head -n 1)" ]]; then
    log "skipped: sigrak-${env_name} is not deployed yet"
    exit 0
fi

tmp="$(mktemp)"
trap 'rm -f "$tmp"' EXIT

if ! docker compose -p "sigrak-${env_name}" -f "$compose_file" \
    --env-file "${stack_dir}/stack.env" \
    exec -T web node ace ip-allowlist:export >"$tmp"; then
    log "error: export failed; the installed whitelist is kept"
    exit 1
fi

# The export always starts with its header and names the whitelist.
if ! grep -qx 'name: sigrak/sekolah-whitelist' "$tmp" || ! grep -qx 'whitelist:' "$tmp"; then
    log "error: export output is not a CrowdSec whitelist; the installed whitelist is kept"
    exit 1
fi

if [[ -f "$target" ]] && cmp -s "$tmp" "$target"; then
    exit 0
fi

if [[ -f "$target" ]]; then
    cat "$tmp" >"$target"
else
    install -D -m 0644 "$tmp" "$target"
fi

cid="$(docker ps -q --filter "label=com.docker.compose.project=${crowdsec_project}" \
    --filter label=com.docker.compose.service=crowdsec --filter status=running | head -n 1)"
if [[ -z "$cid" ]]; then
    log "error: whitelist written but CrowdSec (${crowdsec_project}) is not running; it applies the file when it starts"
    exit 1
fi
docker kill -s HUP "$cid" >/dev/null
entries="$(grep -c '^    - ' "$target" || true)"
log "whitelist updated: ${entries} address(es) or range(s)"
