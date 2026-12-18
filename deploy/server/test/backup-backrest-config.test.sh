#!/usr/bin/env bash
# shellcheck disable=SC2015
#
# Checks deploy/server/backup-backrest-config.sh with a stand-in docker (restic prints
# the repository id) under a fake SIGRAK_ROOT:
#   - production only (D-497, D-508): production-local (/repos/production, the one folder
#     compose.backrest.yaml mounts) and production-offsite; a staging folder with its
#     own stack.env from an earlier layout is never read nor added;
#   - the file is valid JSON, mode 0600, with each repository's id from restic;
#   - an existing file is kept, --force writes it again;
#   - no production stack.env, or no BACKUP_RESTIC_PASSWORD: stops, writes nothing.
#
#   bash deploy/server/test/backup-backrest-config.test.sh
set -euo pipefail

repo="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
script="${repo}/deploy/server/backup-backrest-config.sh"
pass=0
fail=0
ok() { printf '  [ok] %s\n' "$*"; pass=$((pass + 1)); }
bad() { printf '  [!!] %s\n' "$*"; fail=$((fail + 1)); }

command -v jq >/dev/null || { echo "jq is needed for this test" >&2; exit 1; }
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

# docker run ... restic ... cat config: prints a restic config with a fixed id, and logs
# every call (one argument per line, calls separated by "--").
mkdir -p "${tmp}/bin"
cat >"${tmp}/bin/docker" <<'EOF'
#!/usr/bin/env bash
{ printf '%s\n' "$@"; echo --; } >>"$STUB_LOG"
[[ -n ${STUB_UNREADABLE:-} ]] && exit 1
echo '{"version": 2, "id": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa", "chunker_polynomial": "1"}'
EOF
chmod +x "${tmp}/bin/docker"
export STUB_LOG="${tmp}/docker.log"

root="${tmp}/sigrak"
stack() { # stack <env> <restic password>
    mkdir -p "${root}/$1/backups/restic"
    cat >"${root}/$1/stack.env" <<EOF
BACKUP_RESTIC_PASSWORD=$2
BACKUP_S3_ENDPOINT=s3.example.test
BACKUP_S3_BUCKET=bucket-$1
BACKUP_S3_REGION=region-1
BACKUP_S3_KEY=key-$1
BACKUP_S3_KEY_SECRET=secret-$1
EOF
}
config="${root}/ops/backrest/config.json"
run() { # run [args]: exit code in $rc, output in $out
    : >"$STUB_LOG"
    set +e
    out="$(PATH="${tmp}/bin:${PATH}" SIGRAK_ROOT="$root" bash "$script" "$@" 2>&1)"
    rc=$?
    set -e
}

echo "== Production only"
stack production 'prod "pass"'
stack staging staging-pass
run
[[ $rc == 0 ]] && ok "exit 0" || bad "exit ${rc}: ${out}"
jq -e . "$config" >/dev/null 2>&1 && ok "config.json is valid JSON" || bad "config.json is not valid JSON"
ids="$(jq -r '[.repos[].id] | join(" ")' "$config" 2>/dev/null || true)"
[[ "$ids" == "production-local production-offsite" ]] && ok "repositories: production-local production-offsite" ||
    bad "repositories: ${ids}"
[[ "$(jq -r '.repos[] | select(.id == "production-local") | .uri' "$config")" == /repos/production ]] &&
    ok "production-local at /repos/production (the folder compose.backrest.yaml mounts)" || bad "production-local uri wrong"
[[ "$(jq -r '.repos[] | select(.id == "production-offsite") | .uri' "$config")" == s3:https://s3.example.test/bucket-production/sigrak-production/restic ]] &&
    ok "production-offsite in the production bucket" || bad "production-offsite uri wrong"
[[ "$(jq -r '[.repos[].password] | unique | join(",")' "$config")" == 'prod "pass"' ]] &&
    ok "restic password with quotes kept" || bad "password not kept"
[[ "$(jq -r '[.repos[].guid] | unique | join(",")' "$config")" == "$(printf 'a%.0s' {1..64})" ]] &&
    ok "each repository has the id restic printed" || bad "guid missing"
! grep -q staging "$config" && ok "nothing from staging in config.json" || bad "staging found in config.json"
! grep -q staging "$STUB_LOG" && ok "staging's repository and keys never read" || bad "docker was given staging values"
grep -q "left out" <<<"$out" && ok "says the staging folder is left out" || bad "no note about the staging folder"
[[ "$(stat -c %a "$config")" == 600 ]] && ok "config.json mode 0600" || bad "config.json mode $(stat -c %a "$config")"

echo "== Kept, --force"
echo '{"kept":true}' >"$config"
run
[[ $rc == 0 && "$(cat "$config")" == '{"kept":true}' ]] && ok "existing file kept without --force" || bad "existing file changed"
run --force
[[ $rc == 0 && "$(jq -r '.repos | length' "$config")" == 2 ]] && ok "--force writes it again" || bad "--force: rc=${rc}"

echo "== Stops"
rm -rf "${root}/ops" "${root}/production"
run
[[ $rc != 0 && ! -e "$config" ]] && ok "no production stack.env: stops, writes nothing" || bad "no production: rc=${rc}"
grep -q 'production servers only' <<<"$out" && ok "says Backrest runs on the production servers only" || bad "message: ${out}"
stack production ''
run
[[ $rc != 0 && ! -e "$config" ]] && ok "no BACKUP_RESTIC_PASSWORD: stops, writes nothing" || bad "empty password: rc=${rc}"
stack production prod-pass
STUB_UNREADABLE=1 run
[[ $rc != 0 && ! -e "$config" ]] && ok "repository not readable yet: stops, writes nothing" || bad "unreadable: rc=${rc}"

echo
echo "passed: ${pass}, failed: ${fail}"
[[ "$fail" == 0 ]]
