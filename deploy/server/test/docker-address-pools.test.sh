#!/usr/bin/env bash
# ok() and bad() always succeed, so "check && ok || bad" is a safe if-then-else; the stand-ins
# and the inner shells are written in single quotes on purpose.
# shellcheck disable=SC2015,SC2016
#
# Tests Docker's address pools (D-681). The daemon.json block of deploy/server/base/setup.sh is
# cut out of the script and run against a daemon.json in a temporary folder, with stand-ins for
# systemctl and docker, so nothing on this machine changes: the pool is merged into sigrak-1's
# file with the other keys kept, a second run changes nothing, another app's keys stay, invalid
# JSON is left alone, and Docker restarts while containers run only with RESTART_DOCKER=1. Then
# the Docker section of deploy/server/base/check.sh runs against stand-ins: it shows the pools,
# flags a pool that covers SIGRAK's fixed subnets 172.31.230-253.0/24, and flags networks there
# that are not SIGRAK's own.
#
#   bash deploy/server/test/docker-address-pools.test.sh
set -euo pipefail

repo="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
setup="${repo}/deploy/server/base/setup.sh"
check="${repo}/deploy/server/base/check.sh"
tmp="$(mktemp -d "${TMPDIR:-/tmp}/docker-address-pools.XXXXXX")"
trap 'rm -rf "$tmp"' EXIT
command -v jq >/dev/null || { echo "jq is needed for this test" >&2; exit 1; }

pass=0
fail=0
ok() { printf '  [ok] %s\n' "$*"; pass=$((pass + 1)); }
bad() { printf '  [!!] %s\n' "$*"; fail=$((fail + 1)); }
has() { grep -qF -- "$2" <<<"$1" && ok "$3" || { bad "$3"; printf '%s\n' "$1" | sed 's/^/        /'; }; }
hasnt() { grep -qF -- "$2" <<<"$1" && { bad "$3"; printf '%s\n' "$1" | sed 's/^/        /'; } || ok "$3"; }

POOLS='[{"base":"172.24.0.0/14","size":24}]'
LIVE_OK='[{"Base":"172.24.0.0/14","Size":24}]'
SIGRAK1='{"live-restore":true,"log-driver":"json-file","log-opts":{"max-file":"5","max-size":"10m"}}'

# --- Stand-ins --------------------------------------------------------------------------------
bin="${tmp}/bin"
mkdir -p "$bin"
cat >"${bin}/systemctl" <<'EOF'
#!/usr/bin/env bash
case "$*" in
    *"is-active --quiet docker"*) [[ "${FAKE_DOCKER_ACTIVE:-1}" == 1 ]] ;;
    *is-active*) exit 1 ;;
    *restart*|*reload*) echo "$*" >>"${STATE}/systemctl" ;;
esac
EOF
cat >"${bin}/docker" <<'EOF'
#!/usr/bin/env bash
case "$*" in
    "ps -q") for ((i = 0; i < ${FAKE_RUNNING:-0}; i++)); do echo "c$i"; done ;;
    "info --format {{json .DefaultAddressPools}}")
        # FAKE_LIVE_POOLS unset: a Docker that does not report its pools (the template fails).
        [[ -n "${FAKE_LIVE_POOLS+set}" ]] || { echo "template: can't evaluate field DefaultAddressPools" >&2; exit 1; }
        echo "$FAKE_LIVE_POOLS" ;;
    info) exit 0 ;;
    "version -f {{.Server.Version}}") echo 29.0.0 ;;
    --version) echo "Docker version 29.0.0" ;;
    "compose version"*) echo 2.40.0 ;;
    "buildx version") echo "buildx v0.29.0" ;;
    "ps -a --format"*|"ps --format"*) ;;
    "network ls -q") jq -r '.[].Id' "${STATE}/networks.json" ;;
    "network inspect"*) cat "${STATE}/networks.json" ;;
    *) exit 1 ;;
esac
EOF
printf '#!/usr/bin/env bash\necho "install ok installed"\n' >"${bin}/dpkg-query"
chmod +x "$bin"/*

# --- setup.sh: the daemon.json block ------------------------------------------------------------
sed -n '/^if \[ "\$DOCKER_OK" = 1 \]; then/,/^step "cloudflared (Cloudflare Tunnel)"/p' "$setup" | sed '$d' \
    | sed 's|/etc/docker|${STATE}/etc/docker|g' >"${tmp}/setup-section.sh"
grep -q 'default-address-pools' "${tmp}/setup-section.sh" && ok "daemon.json block found" || bad "daemon.json block not found"

# run_setup <scenario> [VAR=value...]: runs the block in a fresh shell; the scenario folder keeps
# daemon.json and the systemctl calls between runs.
run_setup() {
    local name="$1"
    shift
    export STATE="${tmp}/${name}"
    mkdir -p "${STATE}/etc/docker"
    : >"${STATE}/systemctl"
    set +e
    out="$(env -i PATH="${bin}:/usr/bin:/bin" STATE="$STATE" HOME="$tmp" "$@" bash -c '
        set -Eeuo pipefail
        say() { printf "   %s\n" "$*"; }
        warn() { printf "   WARNING: %s\n" "$*"; NOTES+=("$*"); }
        NOTES=()
        DOCKER_OK=1 APPS_DIR=/opt/apps SERVER_NAME=sigrak-1 DOMAIN="${DOMAIN:-}"
        RESTART_DOCKER="${RESTART_DOCKER:-0}"
        . "'"${tmp}/setup-section.sh"'"
    ' 2>&1)"
    code=$?
    set -e
    calls="$(cat "${STATE}/systemctl")"
}
dj() { cat "${tmp}/$1/etc/docker/daemon.json"; }
backups() { find "${tmp}/$1/etc/docker" -name 'daemon.json.bak-*' | wc -l; }

echo "== sigrak-1's daemon.json, 3 containers run, no RESTART_DOCKER"
mkdir -p "${tmp}/s1/etc/docker"
printf '%s\n' "$SIGRAK1" >"${tmp}/s1/etc/docker/daemon.json"
run_setup s1 FAKE_RUNNING=3 FAKE_LIVE_POOLS=null DOMAIN=example.sch.id
[[ "$code" == 0 ]] && ok "block runs" || bad "exit ${code}: ${out}"
[[ "$(dj s1 | jq -c '."default-address-pools"')" == "$POOLS" ]] && ok "pool 172.24.0.0/14 in /24s added" || bad "pools: $(dj s1)"
[[ "$(dj s1 | jq -c 'del(."default-address-pools")')" == "$(jq -cS . <<<"$SIGRAK1")" ]] && ok "live-restore and log settings kept" || bad "file: $(dj s1)"
[[ "$(backups s1)" == 1 ]] && ok "old file backed up" || bad "backups: $(backups s1)"
[[ "$(cat "${tmp}"/s1/etc/docker/daemon.json.bak-*)" == "$SIGRAK1" ]] && ok "backup holds the old content" || bad "backup differs"
has "$calls" "reload docker" "Docker reloaded (live-restore)"
hasnt "$calls" "restart docker" "Docker not restarted while containers run"
has "$out" "wait for a Docker restart" "says the pools wait for a restart"
has "$out" "sudo RESTART_DOCKER=1 SERVER_NAME=sigrak-1 DOMAIN=example.sch.id bash " "prints the restart command"
has "$out" "sudo systemctl restart docker" "names systemctl restart docker"
has "$out" "/opt/apps/sigrak/check-app" "reminds to run check-app"

echo "== Second run, Docker not restarted yet"
sum="$(md5sum <"${tmp}/s1/etc/docker/daemon.json")"
run_setup s1 FAKE_RUNNING=3 FAKE_LIVE_POOLS=null
[[ "$(md5sum <"${tmp}/s1/etc/docker/daemon.json")" == "$sum" ]] && ok "file unchanged" || bad "file changed: $(dj s1)"
[[ "$(backups s1)" == 1 ]] && ok "no new backup" || bad "backups: $(backups s1)"
[[ -z "$calls" ]] && ok "no reload or restart" || bad "systemctl: ${calls}"
has "$out" "the running Docker does not use them yet" "sees the running Docker without the pools"
has "$out" "RESTART_DOCKER=1" "prints the restart command again"
has "$out" "SERVER_NAME=sigrak-1 DOMAIN=<domain> bash" "a placeholder when DOMAIN is not set"

echo "== RESTART_DOCKER=1 in the maintenance window"
run_setup s1 FAKE_RUNNING=3 FAKE_LIVE_POOLS=null RESTART_DOCKER=1
has "$calls" "restart docker" "Docker restarted with RESTART_DOCKER=1"
has "$out" "Check the apps now: sudo /opt/apps/sigrak/check-app" "asks for check-app afterwards"
[[ "$(md5sum <"${tmp}/s1/etc/docker/daemon.json")" == "$sum" ]] && ok "file still unchanged" || bad "file changed"

echo "== After the restart"
run_setup s1 FAKE_RUNNING=3 FAKE_LIVE_POOLS="$LIVE_OK" RESTART_DOCKER=1
[[ -z "$calls" ]] && ok "no restart once Docker uses the pools" || bad "systemctl: ${calls}"
has "$out" "daemon.json already has live-restore, log limits and the address pools" "says all is in place"
hasnt "$out" "WARNING" "no warning"

echo "== Docker also reports an IPv6 pool: only the IPv4 pools count"
run_setup s1 FAKE_RUNNING=3 FAKE_LIVE_POOLS='[{"Base":"172.24.0.0/14","Size":24},{"Base":"fd00:d0c::/48","Size":64}]' RESTART_DOCKER=1
[[ -z "$calls" ]] && ok "no restart because of an IPv6 pool" || bad "systemctl: ${calls}"
has "$out" "daemon.json already has live-restore, log limits and the address pools" "says all is in place"

echo "== Docker that does not report its pools: a changed file counts, nothing else"
run_setup s1 FAKE_RUNNING=3
[[ -z "$calls" ]] && ok "no reload or restart" || bad "systemctl: ${calls}"
hasnt "$out" "wait for a Docker restart" "no restart hint without a changed file"
run_setup s1 FAKE_RUNNING=3 RESTART_DOCKER=1
[[ -z "$calls" ]] && ok "RESTART_DOCKER=1 does not restart blindly" || bad "systemctl: ${calls}"
has "$out" "this Docker does not report its address pools, so it was not restarted" "says why"

echo "== File changed, containers run, RESTART_DOCKER=1"
mkdir -p "${tmp}/s2/etc/docker"
printf '%s\n' "$SIGRAK1" >"${tmp}/s2/etc/docker/daemon.json"
run_setup s2 FAKE_RUNNING=2 FAKE_LIVE_POOLS=null RESTART_DOCKER=1
has "$calls" "restart docker" "restarted"
hasnt "$calls" "reload docker" "not just reloaded"

echo "== Another app's keys and an old pool, no container running"
mkdir -p "${tmp}/s3/etc/docker"
printf '%s\n' '{"dns":["192.0.2.53"],"log-driver":"journald","default-address-pools":[{"base":"10.10.0.0/16","size":24}]}' \
    >"${tmp}/s3/etc/docker/daemon.json"
run_setup s3 FAKE_RUNNING=0 FAKE_LIVE_POOLS='[{"Base":"10.10.0.0/16","Size":24}]'
[[ "$(dj s3 | jq -c '."default-address-pools"')" == "$POOLS" ]] && ok "old pool replaced" || bad "pools: $(dj s3)"
[[ "$(dj s3 | jq -c '.dns')" == '["192.0.2.53"]' ]] && ok "foreign key kept" || bad "file: $(dj s3)"
[[ "$(dj s3 | jq -r '."log-driver"')" == journald && "$(dj s3 | jq -c '."log-opts"')" == null ]] && ok "other log driver left alone" || bad "file: $(dj s3)"
[[ "$(dj s3 | jq -r '."live-restore"')" == true ]] && ok "live-restore added" || bad "file: $(dj s3)"
has "$calls" "restart docker" "restarted (no container was running)"
has "$out" "Docker restarted (no container was running)" "says so"

echo "== Invalid JSON: left alone"
mkdir -p "${tmp}/s4/etc/docker"
printf '{"live-restore": true,\n' >"${tmp}/s4/etc/docker/daemon.json"
before="$(cat "${tmp}/s4/etc/docker/daemon.json")"
run_setup s4 FAKE_RUNNING=3 FAKE_LIVE_POOLS=null RESTART_DOCKER=1
[[ "$code" == 0 ]] && ok "block runs" || bad "exit ${code}: ${out}"
[[ "$(cat "${tmp}/s4/etc/docker/daemon.json")" == "$before" ]] && ok "file unchanged" || bad "file: $(dj s4)"
[[ "$(backups s4)" == 0 ]] && ok "no backup" || bad "backups: $(backups s4)"
[[ -z "$calls" ]] && ok "no reload or restart" || bad "systemctl: ${calls}"
has "$out" "is not valid JSON; left as it is" "warns"

echo "== Two JSON objects in one file: left alone"
mkdir -p "${tmp}/s5/etc/docker"
printf '{}\n{}\n' >"${tmp}/s5/etc/docker/daemon.json"
run_setup s5 FAKE_RUNNING=0 FAKE_LIVE_POOLS=null
[[ "$(cat "${tmp}/s5/etc/docker/daemon.json")" == $'{}\n{}' ]] && ok "file unchanged" || bad "file: $(dj s5)"
has "$out" "is not valid JSON" "warns"

echo "== Fresh server: no daemon.json, Docker stopped"
run_setup s6 FAKE_DOCKER_ACTIVE=0
[[ "$(dj s6 | jq -c '[."live-restore", ."default-address-pools", ."log-opts"."max-size"]')" == "[true,${POOLS},\"10m\"]" ]] \
    && ok "file written with all settings" || bad "file: $(dj s6)"
[[ "$(backups s6)" == 0 ]] && ok "nothing to back up" || bad "backups: $(backups s6)"
has "$out" "daemon.json written; Docker starts below." "says Docker starts below"
hasnt "$calls" "restart docker" "no restart"

# --- check.sh: the Docker section ---------------------------------------------------------------
{
    sed -n "/^# SIGRAK (D-681): SIGRAK's fixed subnets/,/^http_code() {/p" "$check" | sed '$d'
    sed -n '/^docker_public_ports() {/,/^}/p' "$check"
    sed -n '/^head_ "Docker"/,/^head_ "Server setup/p' "$check" | sed '$d'
} | sed 's|/etc/docker|${STATE}/etc/docker|g' >"${tmp}/check-section.sh"
grep -q 'covers_reserved' "${tmp}/check-section.sh" && ok "check.sh Docker section found" || bad "check.sh section not found"

# run_check <scenario> <daemon.json content> [VAR=value...]
run_check() {
    local name="$1" json="$2"
    shift 2
    export STATE="${tmp}/${name}"
    mkdir -p "${STATE}/etc/docker"
    printf '%s\n' "$json" >"${STATE}/etc/docker/daemon.json"
    [[ -f "${STATE}/networks.json" ]] || echo '[]' >"${STATE}/networks.json"
    set +e
    out="$(env -i PATH="${bin}:/usr/bin:/bin" STATE="$STATE" HOME="$tmp" "$@" bash -c '
        set -uo pipefail
        ok()   { printf "  [ok] %s\n" "$*"; }
        todo() { printf "  [--] %s\n" "$*"; }
        bad()  { printf "  [!!] %s\n" "$*"; }
        info() { printf "       %s\n" "$*"; }
        head_() { printf "\n== %s\n" "$*"; }
        have() { [ "$1" != snap ] && command -v "$1" >/dev/null 2>&1; }
        pkg_installed() { [ "$1" = docker-ce ]; }
        MARKER="$STATE/.server-setup" APPS_ROOT=/opt/apps DOMAIN="${DOMAIN:-}"
        . "'"${tmp}/check-section.sh"'"
    ' 2>&1)"
    code=$?
    set -e
}

echo "== check.sh: ip4_range"
range() { bash -c '. <(sed -n "/^ip4_range() {/,/^}/p" "$1"); ip4_range "$2"' _ "$check" "$1"; }
[[ "$(range 172.31.230.0/24)" == "2887771648 2887771903" ]] && ok "172.31.230.0/24" || bad "172.31.230.0/24: $(range 172.31.230.0/24)"
[[ "$(range 172.24.0.0/14)" == "2887254016 2887516159" ]] && ok "172.24.0.0/14" || bad "172.24.0.0/14: $(range 172.24.0.0/14)"
[[ "$(range 172.31.249.4/29)" == "2887776512 2887776519" ]] && ok "host bits dropped" || bad "172.31.249.4/29: $(range 172.31.249.4/29)"
[[ "$(range 0.0.0.0/0)" == "0 4294967295" ]] && ok "/0" || bad "/0: $(range 0.0.0.0/0)"
range fd00::/64 >/dev/null 2>&1 && bad "IPv6 accepted" || ok "IPv6 skipped"
range 172.31.300.0/24 >/dev/null 2>&1 && bad "bad octet accepted" || ok "bad octet refused"

echo "== check.sh: sigrak-1 after setup.sh and the restart"
mkdir -p "${tmp}/c1"
jq -n '[
  {Id:"n1",Name:"bridge",Labels:{},IPAM:{Config:[{Subnet:"172.17.0.0/16"}]}},
  {Id:"n2",Name:"host",Labels:{},IPAM:{Config:[]}},
  {Id:"n3",Name:"kasir-production_default",Labels:{},IPAM:{Config:[{Subnet:"10.201.0.0/24"}]}},
  {Id:"n4",Name:"sigrak-ops-ingest",Labels:null,IPAM:{Config:[{Subnet:"172.31.252.0/24"}]}},
  {Id:"n5",Name:"sigrak-ops-probe",Labels:{},IPAM:{Config:[{Subnet:"172.31.253.0/24"}]}},
  {Id:"n6",Name:"sigrak-ops_upstream",Labels:{},IPAM:{Config:[{Subnet:"172.31.249.0/29"}]}},
  {Id:"n7",Name:"sigrak-production_edge",Labels:{},IPAM:{Config:[{Subnet:"172.31.250.0/24"}]}},
  {Id:"n8",Name:"sigrak-production_backend",Labels:{},IPAM:{Config:[{Subnet:"172.20.0.0/16"}]}},
  {Id:"n9",Name:"kasir-ops-ingest",Labels:{"org.arumistudios.network":"ops-ingest"},IPAM:{Config:[{Subnet:"172.31.230.0/24"}]}},
  {Id:"n10",Name:"none",Labels:{},IPAM:{Config:null}}
]' >"${tmp}/c1/networks.json"
run_check c1 "$(jq -c '. + {"default-address-pools": [{"base":"172.24.0.0/14","size":24}]}' <<<"$SIGRAK1")" FAKE_LIVE_POOLS="$LIVE_OK"
has "$out" "[ok] daemon.json: address pools 172.24.0.0/14 in /24s (D-681)" "shows the pools"
hasnt "$out" "[!!]" "no [!!] for SIGRAK's own networks"
hasnt "$out" "does not use daemon.json's address pools" "running Docker uses the pools"

echo "== check.sh: file written, Docker not restarted yet"
run_check c1 "$(jq -c '. + {"default-address-pools": [{"base":"172.24.0.0/14","size":24}]}' <<<"$SIGRAK1")" FAKE_LIVE_POOLS=null
has "$out" "[--] The running Docker does not use daemon.json's address pools yet" "asks for the restart"
has "$out" "sudo RESTART_DOCKER=1 SERVER_NAME=<name> DOMAIN=<domain> bash /opt/apps/sigrak/src/deploy/server/base/setup.sh" "placeholders without the setup.sh marker"
printf 'version=2\nserver=sigrak-1\ndomain=example.sch.id\n' >"${tmp}/c1/.server-setup"
run_check c1 "$(jq -c '. + {"default-address-pools": [{"base":"172.24.0.0/14","size":24}]}' <<<"$SIGRAK1")" FAKE_LIVE_POOLS=null
has "$out" "sudo RESTART_DOCKER=1 SERVER_NAME=sigrak-1 DOMAIN=example.sch.id bash /opt/apps/sigrak/src/deploy/server/base/setup.sh" "full command from the setup.sh marker"
rm -f "${tmp}/c1/.server-setup"
run_check c1 "$(jq -c '. + {"default-address-pools": [{"base":"172.24.0.0/14","size":24}]}' <<<"$SIGRAK1")" FAKE_LIVE_POOLS='[{"Base":"172.24.0.0/14","Size":24},{"Base":"fd00:d0c::/48","Size":64}]'
hasnt "$out" "does not use daemon.json's address pools" "an extra IPv6 pool in docker info is ignored"

echo "== check.sh: no pools yet (sigrak-1 today)"
run_check c1 "$SIGRAK1" FAKE_LIVE_POOLS=null
has "$out" "[--] daemon.json: no address pools" "todo when missing"
hasnt "$out" "[!!]" "missing pools are not a blocker"

echo "== check.sh: other pools"
run_check c1 '{"default-address-pools":[{"base":"10.10.0.0/16","size":24}]}' FAKE_LIVE_POOLS='[{"Base":"10.10.0.0/16","Size":24}]'
has "$out" "[--] daemon.json: address pools 10.10.0.0/16 in /24s differ from 172.24.0.0/14 in /24s" "todo when different"
run_check c1 '{"default-address-pools":[{"base":"172.16.0.0/12","size":24},{"base":"10.10.0.0/16","size":24}]}' FAKE_LIVE_POOLS=null
has "$out" "[!!] daemon.json: address pool 172.16.0.0/12 covers SIGRAK's fixed subnets" "bad when a pool covers the range"
hasnt "$out" "address pool 10.10.0.0/16 covers" "only the overlapping pool is flagged"
run_check c1 '{"default-address-pools":[{"base":"172.31.240.0/20","size":24}]}'
has "$out" "[!!] daemon.json: address pool 172.31.240.0/20 covers" "bad for a pool inside the range"

echo "== check.sh: networks that cover SIGRAK's fixed subnets"
mkdir -p "${tmp}/c2"
jq -n '[
  {Id:"n1",Name:"kasir_default",Labels:{},IPAM:{Config:[{Subnet:"172.31.0.0/16"},{Subnet:"fd00:1::/64"}]}},
  {Id:"n2",Name:"lain_net",Labels:{},IPAM:{Config:[{Subnet:"172.31.240.0/24"}]}},
  {Id:"n3",Name:"sigrak-ops_ops",Labels:{},IPAM:{Config:[{Subnet:"172.31.0.0/16"}]}},
  {Id:"n4",Name:"palsu-ops-ingest",Labels:{},IPAM:{Config:[{Subnet:"172.31.231.0/24"}]}},
  {Id:"n8",Name:"jauh-ops-ingest",Labels:{"org.arumistudios.network":"ops-ingest"},IPAM:{Config:[{Subnet:"172.31.245.0/24"}]}},
  {Id:"n5",Name:"sigrak-production_edge",Labels:{},IPAM:{Config:[{Subnet:"172.31.250.0/24"}]}},
  {Id:"n6",Name:"dekat",Labels:{},IPAM:{Config:[{Subnet:"172.31.254.0/24"},{Subnet:"172.31.229.0/24"}]}},
  {Id:"n7",Name:"baru",Labels:{},IPAM:{Config:[{Subnet:"172.24.3.0/24"}]}}
]' >"${tmp}/c2/networks.json"
run_check c2 "$(jq -c '. + {"default-address-pools": [{"base":"172.24.0.0/14","size":24}]}' <<<"$SIGRAK1")" FAKE_LIVE_POOLS="$LIVE_OK"
has "$out" "[!!] Network kasir_default (172.31.0.0/16) covers part of SIGRAK's fixed subnets" "another app's /16 flagged"
has "$out" "docker compose down, then docker compose up -d" "says how to recreate it"
has "$out" "[!!] Network lain_net (172.31.240.0/24)" "another app's /24 inside the range flagged"
has "$out" "[!!] Network sigrak-ops_ops (172.31.0.0/16)" "a SIGRAK network that took a /16 flagged"
has "$out" "[!!] Network palsu-ops-ingest (172.31.231.0/24)" "an -ops-ingest network without networks.sh's label flagged"
has "$out" "[!!] Network jauh-ops-ingest (172.31.245.0/24)" "a labelled -ops-ingest network outside 172.31.230-239 flagged"
hasnt "$out" "sigrak-production_edge" "SIGRAK's edge network not flagged"
hasnt "$out" "Network dekat" "neighbours of the range not flagged"
hasnt "$out" "Network baru" "a network from the new pool not flagged"
hasnt "$out" "fd00:1::/64" "IPv6 subnets skipped"

echo
echo "passed: ${pass}, failed: ${fail}"
[[ "$fail" == 0 ]]
