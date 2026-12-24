#!/usr/bin/env bash
# ok() and bad() always succeed, so "check && ok || bad" is a safe if-then-else.
# shellcheck disable=SC2015
#
# Runs deploy/server/check-app against fake /opt/apps layouts (APPS_ROOT=<dir>
# OFFLINE=1 DOCKER_UP=0, the way Fondasi tests check.sh) and checks its lines,
# NEXT steps, exit code and run time. Then it runs SIGRAK's own copy of the
# server check, deploy/server/base/check.sh (D-490), read-only against an empty
# layout and against the same layout, and checks that the adapter shows up
# under "App: sigrak".
#
#   bash deploy/server/test/check-app.test.sh
set -euo pipefail

repo="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
adapter="${repo}/deploy/server/check-app"
base_check="${repo}/deploy/server/base/check.sh"
mock_port=18691

pass=0
fail=0
ok() { printf '  [ok] %s\n' "$*"; pass=$((pass + 1)); }
bad() { printf '  [!!] %s\n' "$*"; fail=$((fail + 1)); }
has() { grep -qF -- "$2" <<<"$1" && ok "$3" || {
    bad "$3"
    printf '%s\n' "$1" | sed 's/^/        /'
}; }

tmp="$(mktemp -d "${TMPDIR:-/tmp}/r3-06-check-app.XXXXXX")"
mock_pid=""
cleanup() {
    [[ -z "$mock_pid" ]] || kill "$mock_pid" 2>/dev/null || true
    rm -rf "$tmp"
}
trap cleanup EXIT

run() { # run <apps_root>: sets out, code, secs
    local start
    start="$(date +%s)"
    set +e
    out="$(APPS_ROOT="$1" OFFLINE=1 DOCKER_UP=0 SIGRAK_STATE_DIR="${tmp}/state" timeout 130 bash "$adapter" 2>&1)"
    code=$?
    set -e
    secs=$(($(date +%s) - start))
}

echo "== Empty server (no /opt/apps/sigrak)"
install -d "${tmp}/empty"
run "${tmp}/empty"
has "$out" "[--] ${tmp}/empty/sigrak does not exist yet." "says the folder is missing"
has "$out" "NEXT: sudo bash ${tmp}/empty/sigrak/src/deploy/server/sigrak-setup.sh" "NEXT: run sigrak-setup.sh"
[[ "$code" == 1 ]] && ok "exit 1" || bad "exit ${code}"

echo "== Set up, not deployed, one stale backup, old drill"
apps="${tmp}/apps"
r="${apps}/sigrak"
for env in production staging; do
    install -d -m 0700 "${r}/${env}/backups"
    install -d "${r}/${env}/status"
    install -m 0600 /dev/null "${r}/${env}/stack.env"
done
printf 'version=1\nserver=sigrak-1\nrole=main\n' >"${r}/.sigrak-setup"
date -Iseconds -d '-3 hours' >"${r}/production/status/backup.last-success"
touch -d '-30 hours' "${r}/staging/backups/sigrak-staging.dump"
date +%s -d '-40 days' >"${r}/production/status/restore-drill.last-success"
install -d "${r}/crowdsec"
printf 'CF_API_TOKEN=\nCF_ACCOUNT_ID=\nCF_LIST_ID=\n' >"${r}/crowdsec/stack.env"
printf '# ports\n8199 sigrak-production app.sigrak.com\n8198 sigrak-staging app.staging.example\n%s sigrak-glitchtip glitchtip.sigrak.com\n' "$mock_port" >"${apps}/PORTS"
cat >"${tmp}/mock.py" <<'PY'
import http.server, sys
class H(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200 if self.path == "/_health/" else 404)
        self.end_headers()
    def log_message(self, *a):
        pass
http.server.HTTPServer(("127.0.0.1", int(sys.argv[1])), H).serve_forever()
PY
python3 -I "${tmp}/mock.py" "$mock_port" &
mock_pid=$!
sleep 1

run "$apps"
has "$out" "[ok] sigrak-setup.sh has run (server sigrak-1, main)" "setup marker read"
has "$out" "[--] production: Docker does not answer; containers not checked" "no Docker: containers skipped, not failed"
has "$out" "[ok] production: last backup 3 h 0 min ago" "production backup from the status file"
has "$out" "[!!] staging: last backup 30 h 0 min ago (more than 26 h)" "staging backup too old (file time)"
has "$out" "NEXT: Check the staging backup job" "NEXT for the stale backup"
has "$out" "[!!] Restore drill: last one 40 days ago" "old restore drill flagged"
has "$out" "[ok] GlitchTip answers on 127.0.0.1:${mock_port}" "GlitchTip health from the PORTS line"
has "$out" "[--] CrowdSec bans stay local" "Cloudflare push off"
has "$out" "] Disk: " "disk line"
[[ "$code" == 1 ]] && ok "exit 1 while a line says [!!]" || bad "exit ${code}"
((secs < 120)) && ok "finished in ${secs} s (limit 120 s)" || bad "took ${secs} s"
dupes="$(grep '^NEXT: ' <<<"$out" | sort | uniq -d)"
[[ -z "$dupes" ]] && ok "each NEXT once" || bad "repeated NEXT: ${dupes}"

echo "== Healthy layout"
touch -d '-1 hours' "${r}/staging/backups/sigrak-staging.dump"
date -Iseconds -d '-5 days' >"${r}/production/status/restore-drill.last-success"
chmod 0644 "${r}/production/stack.env"
printf 'CF_API_TOKEN=t\nCF_ACCOUNT_ID=a\nCF_LIST_ID=l\n' >"${r}/crowdsec/stack.env"
run "$apps"
has "$out" "[ok] staging: last backup 1 h 0 min ago" "fresh staging backup"
has "$out" "[ok] Restore drill: last one 5 days ago" "recent drill"
has "$out" "[ok] CrowdSec bans reach Cloudflare" "Cloudflare push on"
has "$out" "[!!] production: stack.env has mode 644, not 600" "stack.env mode checked"
chmod 0600 "${r}/production/stack.env"
run "$apps"
if grep -q '\[!!\] Disk' <<<"$out"; then
    ok "disk of this machine is below 25 %: exit ${code} not asserted"
else
    [[ "$code" == 0 ]] && ok "exit 0 when nothing says [!!]" || bad "exit ${code}: ${out}"
fi

echo "== Cloudflare refuses the CrowdSec updates (RS-143)"
cf_wait="${tmp}/state/crowdsec-cloudflare-wait"
install -d "${tmp}/state"
cf_until="$(($(date +%s) + 3600))"
printf 'l %s 3 10040 1700000000\n' "$cf_until" >"$cf_wait"
run "$apps"
has "$out" "[!!] Cloudflare refuses the CrowdSec updates (HTTP 429, code 10040, 3 in a row): new bans stay local, the sync waits until $(date -d "@${cf_until}" '+%Y-%m-%d %H:%M %Z')" "refusal and end of the wait shown"
has "$out" "NEXT: Code 10040: docs/server/server-setup-flow.md" "NEXT for the refusal"
if grep -q 'bans reach Cloudflare' <<<"$out"; then bad "still says bans reach Cloudflare"; else ok "no 'bans reach Cloudflare' while refused"; fi
[[ "$code" == 1 ]] && ok "exit 1 while refused" || bad "exit ${code}"
[[ "$(cat "$cf_wait")" == "l ${cf_until} 3 10040 1700000000" ]] && ok "wait file untouched (read-only)" || bad "wait file changed"
printf 'l %s 3 10040 1700000000\n' "$(($(date +%s) - 60))" >"$cf_wait"
run "$apps"
has "$out" "[--] Cloudflare refused the last CrowdSec update; the wait is over" "wait over, no success yet"
printf 'l %s 2 other %s\n' "$(($(date +%s) + 60))" "$(date +%s)" >"$cf_wait"
run "$apps"
has "$out" "[--] Cloudflare could not take the last CrowdSec update yet (HTTP 429)" "429 with another code: only [--]"
if grep -qE '10040|refuses' <<<"$out"; then bad "another code shown as a refusal"; else ok "no refusal and no 10040 text for another code"; fi
printf 'l %s 0 other %s\n' "$(($(date +%s) + 60))" "$(($(date +%s) - 3600))" >"$cf_wait"
run "$apps"
has "$out" "[!!] Cloudflare has taken no CrowdSec update for 1 h 0 min (HTTP 429)" "another code for an hour flagged"
if grep -q '10040' <<<"$out"; then bad "10040 text for another code"; else ok "still no 10040 text"; fi
for other in "old-list ${cf_until} 3 10040 1700000000" 'garbage' 'l 99999999999 1 10040 1' ''; do
    printf '%s\n' "$other" >"$cf_wait"
    run "$apps"
    has "$out" "[ok] CrowdSec bans reach Cloudflare" "wait of another list or damaged (${other@Q}) ignored"
done
rm -f "$cf_wait"

kill "$mock_pid" 2>/dev/null || true
mock_pid=""
run "$apps"
has "$out" "[!!] GlitchTip does not answer on 127.0.0.1:${mock_port}" "GlitchTip down flagged"
has "$out" "[--] Host resources: no samples yet" "no host samples yet"

echo "== Host resources (D-496, D-497)"
hr="${r}/status/host-resources.tsv"
install -d "${r}/status"
now="$(date +%s)"
# samples <steal> <vcpus> <memtotal_kb> <balloon_mb> <state> [first_mem_kb]: 12 samples over the last hour.
samples() {
    : >"$hr"
    for i in $(seq 11 -1 0); do
        local mem="$3"
        [[ -n "${6:-}" && "$i" -ge 6 ]] && mem="$6"
        printf '%s\t%s\t%s\t%s\t%s\t%s\n' "$((now - i * 300))" "$1" "$2" "$mem" "$4" "$5" >>"$hr"
    done
}
samples 1.20 8 24400000 0 blocked
run "$apps"
has "$out" "[ok] CPU steal 1.2 % on average over the last hour (highest 1.2 %, 12 samples)" "low steal is fine"
has "$out" "[ok] vCPUs: 8 (expected 8)" "vCPU count matches"
has "$out" "[ok] RAM: 23.3 GiB in the OS (expected 24 GB)" "RAM matches"
has "$out" "[ok] Memory balloon: blocked (BLOCK_BALLOON=1, D-497)" "balloon blocked"
samples 7.00 8 24400000 0 none
run "$apps"
has "$out" "[!!] CPU steal averaged 7.0 % over the last hour (above 5 %" "steal above 5 % flagged"
samples 12.50 4 24400000 512 loaded 25000000
run "$apps"
has "$out" "[!!] CPU steal averaged 12.5 % over the last hour (above 10 %" "steal above 10 % flagged"
has "$out" "NEXT: Steal stays high: show the provider" "NEXT for high steal"
has "$out" "[!!] vCPUs: 4, expected 8" "missing vCPUs flagged"
has "$out" "[!!] RAM: MemTotal dropped from 23.8 to 23.3 GiB" "MemTotal drop flagged"
has "$out" "[!!] Memory balloon: the host holds 512 MB" "inflated balloon flagged"
samples 1.00 8 18000000 0 none
run "$apps"
has "$out" "[!!] RAM: 17.2 GiB, below the 24 GB sold" "RAM below the spec flagged"
printf '%s\t1.00\t8\t24400000\t0\tnone\n' "$((now - 7200))" >"$hr"
run "$apps"
has "$out" "[!!] Host resources: last sample 2 h 0 min ago" "stale samples flagged"
has "$out" "[--] CPU steal: no sample in the last hour yet" "no steal in the last hour"
rm -f "$hr"

echo "== Staging server (one environment per server, D-497)"
sapps="${tmp}/sapps"
sr="${sapps}/sigrak"
install -d -m 0700 "${sr}/staging/backups"
install -d "${sr}/staging/status" "${sr}/status"
install -m 0600 /dev/null "${sr}/staging/stack.env"
printf 'version=2\nserver=sigrak-staging\nrole=staging\nenv=staging\n' >"${sr}/.sigrak-setup"
printf '# ports\n8198 sigrak-staging app.sigrak.web.id\n' >"${sapps}/PORTS"
samples_dir="$hr"
hr="${sr}/status/host-resources.tsv"
samples 0.50 8 8100000 0 blocked
hr="$samples_dir"
run "$sapps"
has "$out" "[ok] sigrak-setup.sh has run (server sigrak-staging, staging, staging)" "staging marker read"
has "$out" "[--] staging: no backup yet" "staging environment checked"
if grep -q 'production:' <<<"$out"; then bad "production checked on a staging server"; else ok "no production lines on a staging server"; fi
if grep -qE 'Restore drill|CrowdSec' <<<"$out"; then bad "production-only checks on a staging server"; else ok "no restore drill or CrowdSec lines on staging"; fi
if grep -q 'GlitchTip' <<<"$out"; then bad "GlitchTip asked for on a staging server without sigrak-ops"; else ok "no GlitchTip line on staging (no sigrak-ops there, D-508)"; fi
has "$out" "[ok] CPU steal 0.5 %" "host resources on staging too"
has "$out" "[ok] vCPUs: 8 (expected 8)" "staging VPS has 8 vCPUs (D-508)"
has "$out" "(expected 8 GB)" "staging expects 8 GB RAM (D-508)"

if docker info >/dev/null 2>&1; then
    echo "== With containers (project prefix r3-06-chk)"
    labels=(--label com.docker.compose.project=r3-06-chk-production)
    docker rm -f r3-06-chk-pg r3-06-chk-web >/dev/null 2>&1 || true
    cleanup_docker() { docker rm -f r3-06-chk-pg r3-06-chk-web >/dev/null 2>&1 || true; }
    trap 'cleanup_docker; cleanup' EXIT
    # archive_command fails on purpose: segments wait as .ready files.
    docker run -d --name r3-06-chk-pg "${labels[@]}" --label com.docker.compose.service=postgres \
        -e POSTGRES_PASSWORD=r3-06-test --health-cmd 'pg_isready -U postgres' --health-interval 2s \
        "${POSTGRES_IMAGE:-pgvector/pgvector:1.0.0-pg18-bookworm@sha256:a4ef0e037c156e06c65a59e5633ef42cb70bf7c4008a48b2d36ebad76aa34784}" -c archive_mode=on -c archive_command=/bin/false >/dev/null
    printf '%s\n' "console.log('  database/migrations/1764710000001_x  completed')" \
        "console.log('  database/migrations/1764710000002_y  pending')" >"${tmp}/ace"
    docker run -d --name r3-06-chk-web "${labels[@]}" --label com.docker.compose.service=web \
        -v "${tmp}/ace:/w/ace:ro" -w /w "${NODE_IMAGE:-node:26-alpine}" sleep 600 >/dev/null
    for _ in $(seq 1 60); do
        [[ "$(docker inspect -f '{{.State.Health.Status}}' r3-06-chk-pg)" == healthy ]] && break
        sleep 1
    done
    docker exec r3-06-chk-pg psql -U postgres -qc 'CREATE TABLE t AS SELECT generate_series(1, 1000) AS n' >/dev/null
    docker exec r3-06-chk-pg psql -U postgres -qAtc 'SELECT pg_switch_wal()' >/dev/null
    sleep 2
    set +e
    out="$(APPS_ROOT="$apps" DOCKER_UP=1 SIGRAK_STATE_DIR="${tmp}/state" SIGRAK_PROJECT_PREFIX=r3-06-chk timeout 130 bash "$adapter" 2>&1)"
    set -e
    has "$out" "[ok] production: 2 container(s) running and healthy" "containers counted by Compose labels"
    has "$out" "[ok] production: WAL archiving keeps up (" "WAL waiting segments read from pg_ls_archive_statusdir"
    has "$out" "[!!] production: 1 migration(s) pending" "pending migration from migration:status"
    has "$out" "[--] staging: no containers yet (not deployed)" "staging not deployed"
    has "$out" "[!!] CrowdSec (r3-06-chk-crowdsec) is not running" "CrowdSec missing flagged"
    docker rm -f r3-06-chk-pg >/dev/null
    docker run -d --name r3-06-chk-pg "${labels[@]}" --label com.docker.compose.service=postgres \
        -e POSTGRES_PASSWORD=r3-06-test --health-cmd 'pg_isready -U postgres' --health-interval 2s \
        "${POSTGRES_IMAGE:-pgvector/pgvector:1.0.0-pg18-bookworm@sha256:a4ef0e037c156e06c65a59e5633ef42cb70bf7c4008a48b2d36ebad76aa34784}" >/dev/null
    sleep 2
    for _ in $(seq 1 60); do
        [[ "$(docker inspect -f '{{.State.Health.Status}}' r3-06-chk-pg)" == healthy ]] && break
        sleep 1
    done
    set +e
    out="$(APPS_ROOT="$apps" DOCKER_UP=1 SIGRAK_STATE_DIR="${tmp}/state" SIGRAK_PROJECT_PREFIX=r3-06-chk timeout 130 bash "$adapter" 2>&1)"
    set -e
    has "$out" "[!!] production: WAL archiving is off (archive_mode=off)" "archive_mode off flagged on production"
    cleanup_docker
else
    echo "== Docker not available: container checks skipped"
fi

echo "== base/check.sh on an empty layout (read-only)"
set +e
fout="$(APPS_ROOT="${tmp}/empty" OFFLINE=1 timeout 300 bash "$base_check" 2>&1)"
fcode=$?
set -e
has "$fout" "== Host" "check.sh prints the host section"
has "$fout" "== Result" "check.sh ends with the result block"
has "$fout" "State: S0" "check.sh reports S0 when setup.sh has not run"
has "$fout" "bash setup.sh" "check.sh names setup.sh as the next command"
[[ "$fcode" == 0 || "$fcode" == 1 ]] && ok "check.sh exits 0 or 1 (${fcode})" || bad "check.sh exit ${fcode}"
# shellcheck disable=SC1091
if (. /etc/os-release && [[ "${ID:-}" == ubuntu && "${VERSION_ID:-}" == 26.04 ]]); then
    has "$fout" "  [ok] Ubuntu 26.04" "Ubuntu 26.04 is the expected OS (D-413)"
else
    has "$fout" "SIGRAK servers run Ubuntu Server 26.04 (D-413)." "other OS versions are flagged (D-413)"
fi
old_checkout='/opt/apps/_'
old_checkout+='fondasi'
if grep -qF "$old_checkout" "$base_check" "${repo}/deploy/server/base/setup.sh"; then
    bad "base scripts still name the Fondasi checkout on the server"
else
    ok "base scripts need no Fondasi checkout (D-490)"
fi

echo "== base/check.sh with the adapter (read-only)"
ln -s "$adapter" "${r}/check-app"
printf 'version=2\nserver=sigrak-1\nlast_run=2026-11-29T00:00:00+07:00\ndomain=\n' >"${apps}/.server-setup"
set +e
fout="$(APPS_ROOT="$apps" OFFLINE=1 timeout 300 bash "$base_check" 2>&1)"
set -e
has "$fout" "setup.sh has run (2026-11-29T00:00:00+07:00); server name: sigrak-1" "check.sh reads the setup.sh marker"
has "$fout" "== App: sigrak" "check.sh shows the adapter under 'App: sigrak'"
has "$fout" "- sigrak: GlitchTip does not answer" "check.sh lists the adapter's [!!] under 'Needs attention'"
rm -f "${apps}/.server-setup"

echo
echo "passed: ${pass}, failed: ${fail}"
[[ "$fail" == 0 ]]
