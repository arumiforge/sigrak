#!/usr/bin/env bash
# ok() and bad() always succeed, so "check && ok || bad" is a safe if-then-else.
# shellcheck disable=SC2015
#
# Other apps beside SIGRAK (D-671, RS-114):
#   - compose files (docker compose config, no daemon): every production service of
#     deploy/compose.yaml has cpu_shares 5793, staging drops it again; glitchtip-ingest
#     runs the production nginx image on the internal upstream network only, and GlitchTip
#     web has the address the proxy is given; the override template
#     deploy/ops/compose.apps.example.yaml changes nothing but glitchtip-ingest's networks,
#     adds only external <app>-ops-ingest networks, and no SIGRAK service is on any network
#     of another app;
#   - deploy/ops/networks.sh against the local Docker daemon, with test names and
#     subnets: without --apps only SIGRAK's two networks; with --apps one internal,
#     labelled <app>-ops-ingest per app on its own candidate subnet, idempotent; bad and
#     SIGRAK names refused; the list read from the ops stack.env (export prefix, quotes,
#     inline comments); unlisted networks reported, never removed; foreign members of
#     SIGRAK's networks (plain run: reported, exit 0; --apps: exit 1) and of app networks
#     reported;
#   - deploy/server/base/setup.sh, its cloudflared step cut out and run against a stand-in
#     systemctl: drop-in CPUWeight=400, idempotent, applied to a running cloudflared with
#     set-property --runtime, never a restart;
#   - glitchtip-ingest from deploy/ops/compose.yaml, started against a stand-in GlitchTip:
#     only POST /api/<id>/envelope/ and /store/ pass, with Host glitchtip, X-Forwarded-For
#     set to the client's address and the client's forwarding, cookie and auth headers
#     dropped; everything else 404.
#
#   bash deploy/server/test/other-apps.test.sh
#
# Needs docker with the compose plugin and a running daemon, and jq. Docker names
# start with rs114t-; NO_DOCKER=1 runs the compose checks only.
set -euo pipefail

repo="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
networks_sh="${repo}/deploy/ops/networks.sh"
override="${repo}/deploy/ops/compose.apps.example.yaml"

pass=0
fail=0
ok() { printf '  [ok] %s\n' "$*"; pass=$((pass + 1)); }
bad() { printf '  [!!] %s\n' "$*"; fail=$((fail + 1)); }
has() { grep -qF -- "$2" <<<"$1" && ok "$3" || {
    bad "$3"
    printf '%s\n' "$1" | sed 's/^/        /'
}; }
hasnt() { ! grep -qF -- "$2" <<<"$1" && ok "$3" || {
    bad "$3"
    printf '%s\n' "$1" | sed 's/^/        /'
}; }

tmp="$(mktemp -d "${TMPDIR:-/tmp}/rs114-other-apps.XXXXXX")"
cleanup() {
    if [[ "${NO_DOCKER:-0}" != 1 ]]; then
        docker ps -aq --filter name='rs114t' | xargs -r docker rm -f >/dev/null 2>&1 || true
        docker compose -p rs114t-ops down --remove-orphans >/dev/null 2>&1 || true
        docker network ls --format '{{.Name}}' | grep '^rs114t-' | xargs -r docker network rm >/dev/null 2>&1 || true
    fi
    rm -rf "$tmp"
}
trap cleanup EXIT

# Placeholder env files: every variable of the example set, so config resolves.
example_env() { grep -E '^[A-Z0-9_]+=' "$1" | sed -E -e 's/=$/=x/' -e 's/^APP_TAG=x$/APP_TAG=test/'; }
example_env "${repo}/deploy/stack.env.example" >"${tmp}/production.env"
sed 's/^APP_ENV=.*/APP_ENV=staging/' "${tmp}/production.env" >"${tmp}/staging.env"
example_env "${repo}/deploy/ops/stack.env.example" >"${tmp}/ops.env"

echo "== compose files"
docker compose -p rs114t-production -f "${repo}/deploy/compose.yaml" --env-file "${tmp}/production.env" \
    --profile '*' config --format json >"${tmp}/production.json"
docker compose -p rs114t-staging -f "${repo}/deploy/compose.yaml" -f "${repo}/deploy/compose.staging.yaml" \
    --env-file "${tmp}/staging.env" --profile '*' config --format json >"${tmp}/staging.json"
ops=(-p rs114t-ops -f "${repo}/deploy/ops/compose.yaml" --env-file "${tmp}/ops.env" --profile '*')
docker compose "${ops[@]}" config --format json >"${tmp}/ops.json"
docker compose "${ops[@]}" -f "$override" config --format json >"${tmp}/ops-apps.json"

out="$(jq -r '.services | to_entries[] | select(.value.cpu_shares != 5793) | .key' "${tmp}/production.json")"
[[ -z "$out" ]] && ok "production: all $(jq '.services | length' "${tmp}/production.json") services have cpu_shares 5793" ||
    bad "production: without cpu_shares 5793: ${out//$'\n'/ }"
out="$(jq -r '.services | to_entries[] | select(.value.cpu_shares != null) | .key' "${tmp}/staging.json")"
[[ -z "$out" ]] && ok "staging: no service has cpu_shares (Docker's default, as before D-671)" ||
    bad "staging: cpu_shares still set on: ${out//$'\n'/ }"
out="$(jq -r '.services | to_entries[] | select(.value.cpu_shares != null) | .key' "${tmp}/ops.json")"
[[ -z "$out" ]] && ok "sigrak-ops keeps Docker's default CPU weight" || bad "sigrak-ops sets cpu_shares on: ${out//$'\n'/ }"

# glitchtip-ingest in the base file: production nginx image, internal upstream network only,
# no published port, limits; GlitchTip web at the address the proxy is given.
prod_nginx="$(jq -r '.services.nginx.image' "${tmp}/production.json")"
[[ $(jq -r '.services["glitchtip-ingest"].image' "${tmp}/ops.json") == "$prod_nginx" ]] &&
    ok "glitchtip-ingest: production nginx image (${prod_nginx%%@*})" || bad "glitchtip-ingest: image differs from production nginx"
[[ $(jq -c '.services["glitchtip-ingest"].networks | keys' "${tmp}/ops.json") == '["upstream"]' ]] &&
    ok "glitchtip-ingest: on the upstream network only" ||
    bad "glitchtip-ingest networks: $(jq -c '.services["glitchtip-ingest"].networks | keys' "${tmp}/ops.json")"
jq -e '.networks.upstream.internal == true' "${tmp}/ops.json" >/dev/null && ok "upstream network is internal" ||
    bad "upstream network is not internal"
out="$(jq -r '.services | to_entries[] | select(.value.networks // {} | has("upstream")) | .key' "${tmp}/ops.json" | sort | tr '\n' ' ')"
[[ "$out" == "glitchtip-ingest glitchtip-web " ]] && ok "upstream: only glitchtip-ingest and glitchtip-web" ||
    bad "upstream members: ${out}"
jq -e '.services["glitchtip-web"].networks.upstream.ipv4_address == .services["glitchtip-ingest"].environment.GLITCHTIP_UPSTREAM_ADDRESS' \
    "${tmp}/ops.json" >/dev/null && ok "glitchtip-ingest proxies to GlitchTip web's fixed upstream address" ||
    bad "GLITCHTIP_UPSTREAM_ADDRESS differs from glitchtip-web's upstream address"
[[ $(jq -r '.networks.upstream.ipam.config[0].ip_range' "${tmp}/ops.json") == 172.31.249.4/30 &&
    $(jq -r '.services["glitchtip-web"].networks.upstream.ipv4_address' "${tmp}/ops.json") == 172.31.249.2 ]] &&
    ok "upstream: GlitchTip web's 172.31.249.2 lies outside the dynamic range 172.31.249.4/30" ||
    bad "upstream: fixed address and ip_range not as expected"
jq -e '.services["glitchtip-ingest"] | (.ports // []) == [] and .read_only == true and
    (.deploy.resources.limits.memory != null) and (.deploy.resources.limits.cpus != null)' "${tmp}/ops.json" >/dev/null &&
    ok "glitchtip-ingest: no published port, read-only, CPU and memory limits" ||
    bad "glitchtip-ingest: published port, writable root or no limits"

# The override template: glitchtip-ingest's networks are all it changes.
jq -e --slurpfile base "${tmp}/ops.json" \
    '(.services | del(.["glitchtip-ingest"].networks)) == ($base[0].services | del(.["glitchtip-ingest"].networks))' \
    "${tmp}/ops-apps.json" >/dev/null && ok "override: no service but glitchtip-ingest changes, no service added" ||
    bad "override: changes services other than glitchtip-ingest's networks"
jq -e --slurpfile base "${tmp}/ops.json" \
    '.services["glitchtip-ingest"].networks.upstream == $base[0].services["glitchtip-ingest"].networks.upstream' \
    "${tmp}/ops-apps.json" >/dev/null && ok "override: glitchtip-ingest keeps the upstream network" ||
    bad "override: glitchtip-ingest lost the upstream network"
new_nets="$(jq -r --slurpfile base "${tmp}/ops.json" '.networks | keys - ($base[0].networks | keys) | .[]' "${tmp}/ops-apps.json")"
[[ -n "$new_nets" ]] && ok "override: adds networks (${new_nets//$'\n'/ })" || bad "override: adds no network"
for key in $new_nets; do
    jq -e --arg k "$key" '.networks[$k] | .external == true and (.name | test("^[a-z0-9][a-z0-9-]*-ops-ingest$")) and (.name | startswith("sigrak") | not)' \
        "${tmp}/ops-apps.json" >/dev/null && ok "override: ${key} is an external <app>-ops-ingest, not SIGRAK's" ||
        bad "override: ${key} is not an external <app>-ops-ingest network or is SIGRAK's"
    jq -e --arg k "$key" '.services["glitchtip-ingest"].networks[$k].aliases == ["glitchtip"]' "${tmp}/ops-apps.json" >/dev/null &&
        ok "override: glitchtip-ingest is \"glitchtip\" on ${key}" || bad "override: glitchtip-ingest has no alias glitchtip on ${key}"
    out="$(jq -r --arg k "$key" '.services | to_entries[] | select(.value.networks // {} | has($k)) | .key' "${tmp}/ops-apps.json")"
    [[ "$out" == glitchtip-ingest ]] && ok "override: only glitchtip-ingest joins ${key} (not glitchtip-web, PgHero, Backrest or others)" ||
        bad "override: ${key} members: ${out//$'\n'/ }"
done
# SIGRAK's production and staging services join no network of another app.
for f in production staging; do
    out="$(jq -r '.networks | to_entries[] | select(.value.name | test("-ops-ingest$")) | .value.name' "${tmp}/${f}.json")"
    [[ "$out" == sigrak-ops-ingest ]] && ok "${f}: the only ingest network is sigrak-ops-ingest" ||
        bad "${f}: ingest networks: ${out//$'\n'/ }"
done
if grep -Eq '^[[:space:]]*(name:[[:space:]]*)?sigrak-(production|staging)' "$override"; then
    bad "override names a SIGRAK service or project"
else
    ok "override names no SIGRAK service or project"
fi

echo "== setup.sh: cloudflared CPU weight"
# The step is cut out of deploy/server/base/setup.sh and run with its paths moved into the
# test folder and a stand-in systemctl that records its calls, so nothing here changes.
cf="${tmp}/cf"
mkdir -p "${cf}/bin" "${cf}/cgroup/system.slice/cloudflared.service"
sed -n '/^step "cloudflared CPU weight/,/^step "Cockpit/p' "${repo}/deploy/server/base/setup.sh" | sed '$d' |
    sed -e "s|/etc/systemd/system|${cf}/etc|g" -e "s|/sys/fs/cgroup|${cf}/cgroup|g" >"${cf}/section.sh"
grep -q 'CPUWeight=400' "${cf}/section.sh" && ok "setup.sh: cloudflared CPU weight step found" || bad "setup.sh: step not found"
cat >"${cf}/bin/systemctl" <<'EOF'
#!/usr/bin/env bash
echo "$*" >>"${CF}/calls"
case "$1" in
    is-active) [[ -f "${CF}/active" ]] ;;
    show) echo /system.slice/cloudflared.service ;;
    set-property) echo 400 >"${CF}/cgroup/system.slice/cloudflared.service/cpu.weight" ;;
esac
EOF
chmod +x "${cf}/bin/systemctl"
cf_run() { # runs the step; sets out
    : >"${cf}/calls"
    out="$(CF="$cf" PATH="${cf}/bin:${PATH}" bash -c 'set -Eeuo pipefail
        step() { printf "== %s\n" "$*"; }; say() { printf "   %s\n" "$*"; }; warn() { printf "   WARNING: %s\n" "$*"; }
        . "$1"' _ "${cf}/section.sh" 2>&1)" || bad "setup.sh step failed: ${out}"
}
dropin="${cf}/etc/cloudflared.service.d/60-sigrak-base-cpu.conf"
cf_run
grep -qx 'CPUWeight=400' "$dropin" 2>/dev/null && grep -qx '\[Service\]' "$dropin" &&
    ok "setup.sh: drop-in written with [Service] CPUWeight=400" || bad "setup.sh: drop-in missing or wrong"
grep -qx daemon-reload "${cf}/calls" && ok "setup.sh: systemd reloaded after writing it" || bad "setup.sh: no daemon-reload"
! grep -q set-property "${cf}/calls" && ok "setup.sh: stopped cloudflared not touched" || bad "setup.sh: set-property on a stopped cloudflared"
before="$(stat -c %Y.%s "$dropin")"
cf_run
has "$out" "already set" "setup.sh: second run reports the drop-in as already set"
! grep -q daemon-reload "${cf}/calls" && [[ $(stat -c %Y.%s "$dropin") == "$before" ]] &&
    ok "setup.sh: second run writes nothing and reloads nothing (idempotent)" || bad "setup.sh: second run changed something"
touch "${cf}/active"
echo 100 >"${cf}/cgroup/system.slice/cloudflared.service/cpu.weight"
cf_run
grep -qx 'set-property --runtime cloudflared.service CPUWeight=400' "${cf}/calls" &&
    ok "setup.sh: running cloudflared with weight 100 gets set-property --runtime" || bad "setup.sh: weight not applied at runtime"
cf_run
! grep -q set-property "${cf}/calls" && ok "setup.sh: weight 400 already live, nothing applied" ||
    bad "setup.sh: set-property although the weight was 400"
has "$out" "The running cloudflared has cpu.weight 400." "setup.sh: live weight reported"
! grep -Eq '(^| )(restart|stop|reload-or-restart|try-restart) ' "${cf}/calls" && ! grep -Eq 'systemctl (restart|stop)' "${cf}/section.sh" &&
    ok "setup.sh: cloudflared never restarted or stopped" || bad "setup.sh: cloudflared restarted or stopped"

if [[ "${NO_DOCKER:-0}" == 1 ]]; then
    echo
    echo "passed: ${pass}, failed: ${fail} (NO_DOCKER=1: networks.sh not run)"
    [[ "$fail" == 0 ]]
    exit
fi
if ! docker info >/dev/null 2>&1; then
    bad "docker daemon not running (NO_DOCKER=1 runs the compose checks only)"
    echo
    echo "passed: ${pass}, failed: ${fail}"
    exit 1
fi

echo "== networks.sh"
cleanup_nets() { docker network ls --format '{{.Name}}' | grep '^rs114t-' | xargs -r docker network rm >/dev/null 2>&1 || true; }
cleanup_nets
export OPS_INGEST_NETWORK=rs114t-sigrak-ops-ingest OPS_PROBE_NETWORK=rs114t-sigrak-ops-probe
export OPS_INGEST_SUBNET=10.251.252.0/24 OPS_PROBE_SUBNET=10.251.253.0/24
export OPS_APPS_SUBNETS="10.251.230.0/24 10.251.231.0/24 10.251.232.0/24 10.251.233.0/24"
export OPS_STACK_ENV="${tmp}/missing.env" OPS_APPS_OVERRIDE="${tmp}/compose.apps.yaml"
export OPS_UPSTREAM_NETWORK=rs114t-sigrak-ops-upstream
run() { # run [args...]: sets out, code
    set +e
    out="$(bash "$networks_sh" "$@" 2>&1)"
    code=$?
    set -e
}
exists() { docker network inspect "$1" >/dev/null 2>&1; }
info() { docker network inspect -f "$2" "$1"; }

OPS_APPS="rs114t-a" run
[[ $code == 0 ]] && ok "without --apps: exit 0" || bad "without --apps: exit ${code}"
exists rs114t-sigrak-ops-ingest && exists rs114t-sigrak-ops-probe && ok "without --apps: SIGRAK's two networks made" ||
    bad "without --apps: SIGRAK's networks missing"
! exists rs114t-a-ops-ingest && ok "without --apps: no app network, even with OPS_APPS set" || bad "without --apps: app network made"

OPS_APPS="rs114t-a, rs114t-b rs114t-a" run --apps
[[ $code == 0 ]] && ok "--apps: exit 0" || bad "--apps: exit ${code}"
has "$out" "[ok] network rs114t-a-ops-ingest created" "--apps: rs114t-a-ops-ingest created"
has "$out" "[ok] network rs114t-b-ops-ingest created" "--apps: rs114t-b-ops-ingest created (commas and spaces)"
[[ $(grep -c 'rs114t-a-ops-ingest created' <<<"$out") == 1 ]] && ok "--apps: a name listed twice is made once" || bad "--apps: duplicate handled twice"
has "$out" "NEXT: add rs114t-a-ops-ingest to ${tmp}/compose.apps.yaml" "--apps: names the override step while the override lacks the network"
for app in rs114t-a rs114t-b; do
    n="${app}-ops-ingest"
    [[ $(info "$n" '{{.Internal}}') == true ]] && ok "${n} is internal" || bad "${n} is not internal"
    [[ $(info "$n" '{{index .Labels "org.arumistudios.app"}} {{index .Labels "org.arumistudios.network"}}') == "${app} ops-ingest" ]] &&
        ok "${n} carries the app and ops-ingest labels" || bad "${n} labels wrong"
    subnet="$(info "$n" '{{range .IPAM.Config}}{{.Subnet}}{{end}}')"
    [[ " ${OPS_APPS_SUBNETS} " == *" ${subnet} "* ]] && ok "${n} on candidate subnet ${subnet}" || bad "${n} on ${subnet}"
done
[[ $(info rs114t-a-ops-ingest '{{range .IPAM.Config}}{{.Subnet}}{{end}}') != $(info rs114t-b-ops-ingest '{{range .IPAM.Config}}{{.Subnet}}{{end}}') ]] &&
    ok "each app network has its own subnet" || bad "two app networks share a subnet"

printf 'networks:\n    a:\n        name: rs114t-a-ops-ingest\n        external: true\n    b:\n        name: "rs114t-b-ops-ingest"  # quoted\n' \
    >"${tmp}/compose.apps.yaml"
OPS_APPS="rs114t-a rs114t-b" run --apps
[[ $code == 0 ]] && ok "second run: exit 0" || bad "second run: exit ${code}"
hasnt "$out" "created" "second run creates nothing (idempotent)"
has "$out" "[ok] network rs114t-b-ops-ingest exists" "second run: existing network reported"
hasnt "$out" "NEXT:" "second run: no NEXT once the override lists both networks"

for name in Bad_Name -x sigrak sigrak-foo 'a/b' '*' rs114t-sigrak "$(printf 'a%.0s' {1..41})"; do
    OPS_APPS="$name" run --apps
    [[ $code == 1 ]] && has "$out" "refused" "name '${name:0:12}' refused (exit 1)" ||
        bad "name '${name}' not refused (exit ${code})"
done
[[ -z $(docker network ls -q --filter label=org.arumistudios.app=sigrak-foo) ]] && ! exists sigrak-ops-ops-ingest &&
    ok "no network made for a refused name" || bad "a refused name got a network"

OPS_APPS="rs114t-a" run --apps
has "$out" "[--] network rs114t-b-ops-ingest belongs to an app no longer in OPS_APPS" "unlisted app network reported"
exists rs114t-b-ops-ingest && ok "unlisted app network kept" || bad "unlisted app network removed"

unset OPS_APPS
run --apps
[[ $code == 1 ]] && has "$out" "not readable, so no app list" "no OPS_APPS and no stack.env: exit 1 with a NEXT" ||
    bad "missing stack.env not reported (exit ${code})"
printf 'GLITCHTIP_PORT=8197\nOPS_APPS="rs114t-c"\n' >"${tmp}/ops-stack.env"
OPS_STACK_ENV="${tmp}/ops-stack.env" run --apps
[[ $code == 0 ]] && exists rs114t-c-ops-ingest && ok "app list read from the ops stack.env" ||
    bad "app list not read from the ops stack.env (exit ${code})"

# OPS_APPS lines as docker compose reads them: export prefix, quotes, inline comments.
printf 'export OPS_APPS="rs114t-c rs114t-d" # c and d\n' >"${tmp}/ops-stack.env"
OPS_STACK_ENV="${tmp}/ops-stack.env" run --apps
[[ $code == 0 ]] && exists rs114t-d-ops-ingest && ok "stack.env: export prefix and a quoted list with a comment" ||
    bad "stack.env: export line not read (exit ${code})"
hasnt "$out" "refused" "stack.env: the comment is not read as app names"
printf 'OPS_APPS=rs114t-c # old: rs114t-z\n' >"${tmp}/ops-stack.env"
OPS_STACK_ENV="${tmp}/ops-stack.env" run --apps
[[ $code == 0 ]] && ! exists rs114t-z-ops-ingest && ok "stack.env: an inline comment after an unquoted list is dropped" ||
    bad "stack.env: inline comment read as an app (exit ${code})"
docker network rm rs114t-c-ops-ingest rs114t-d-ops-ingest >/dev/null

# Members. start <name> <network>: a stand-in container.
start() { docker run -d --name "$1" --network "$2" busybox:1 sleep 300 >/dev/null; }
if ! start rs114t-a-web-1 rs114t-a-ops-ingest; then
    bad "could not start a busybox container for the membership checks"
else
    start sigrak-ops-glitchtip-ingest-rs114t rs114t-a-ops-ingest
    OPS_APPS="rs114t-a rs114t-b" run --apps
    [[ $code == 0 ]] && hasnt "$out" "[!!]" "app network: the app's own container and glitchtip-ingest are accepted" ||
        bad "app network: own members reported (exit ${code})"
    start sigrak-production-rs114t-1 rs114t-a-ops-ingest
    start rs114t-b-worker-1 rs114t-a-ops-ingest
    OPS_APPS="rs114t-a rs114t-b" run --apps
    [[ $code == 1 ]] && ok "app network: foreign members make --apps exit 1" || bad "app network: foreign members, exit ${code}"
    has "$out" "[!!] container sigrak-production-rs114t-1 is on rs114t-a-ops-ingest, where only rs114t-a-* and sigrak-ops-glitchtip-ingest-* belong" \
        "app network: a SIGRAK container is reported"
    has "$out" "[!!] container rs114t-b-worker-1 is on rs114t-a-ops-ingest" "app network: another app's container is reported"
    has "$out" "NEXT: docker network disconnect rs114t-a-ops-ingest rs114t-b-worker-1" "app network: NEXT names the disconnect"
    docker rm -f sigrak-production-rs114t-1 rs114t-b-worker-1 >/dev/null
    start rs114t-a-two-web-1 rs114t-a-ops-ingest
    OPS_APPS="rs114t-a rs114t-a-two" run --apps
    has "$out" "[!!] container rs114t-a-two-web-1 is on rs114t-a-ops-ingest" "app network: a longer listed name's container is not the app's"
    OPS_APPS="rs114t-a" run --apps
    hasnt "$out" "rs114t-a-two-web-1 is on" "app network: <app>-* accepted when no longer name is listed"
    docker rm -f rs114t-a-two-web-1 >/dev/null
    docker network rm rs114t-a-two-ops-ingest >/dev/null 2>&1 || true

    # SIGRAK's networks: only sigrak-production-*, sigrak-staging-*, sigrak-ops-*.
    start sigrak-staging-rs114t-1 rs114t-sigrak-ops-probe
    docker network create --internal rs114t-sigrak-ops-upstream >/dev/null
    start sigrak-ops-rs114t-1 rs114t-sigrak-ops-upstream
    OPS_APPS="rs114t-a" run
    [[ $code == 0 ]] && hasnt "$out" "[!!]" "SIGRAK's networks: SIGRAK's own members accepted" ||
        bad "SIGRAK's networks: own members reported (exit ${code})"
    docker network connect rs114t-sigrak-ops-ingest rs114t-a-web-1
    docker network connect rs114t-sigrak-ops-upstream rs114t-a-web-1
    run
    [[ $code == 0 ]] && ok "plain run: a foreign member keeps exit 0 (deploy.sh goes on)" || bad "plain run: exit ${code}"
    has "$out" "[!!] container rs114t-a-web-1 is on rs114t-sigrak-ops-ingest, where only SIGRAK's containers (sigrak-production-*, sigrak-staging-*, sigrak-ops-*) belong" \
        "plain run: another app's container on sigrak-ops-ingest reported"
    has "$out" "[!!] container rs114t-a-web-1 is on rs114t-sigrak-ops-upstream" "plain run: another app's container on the upstream network reported"
    OPS_APPS="rs114t-a" run --apps
    [[ $code == 1 ]] && ok "--apps: a foreign member of SIGRAK's networks makes exit 1" || bad "--apps with a foreign member: exit ${code}"
    docker rm -f rs114t-a-web-1 sigrak-ops-glitchtip-ingest-rs114t sigrak-staging-rs114t-1 sigrak-ops-rs114t-1 >/dev/null
fi

echo "== glitchtip-ingest"
# The service from deploy/ops/compose.yaml on test subnets, an app network attached like the
# override does, and a stand-in GlitchTip (nginx echoing what it got) at the upstream address.
export OPS_UPSTREAM_SUBNET=10.251.240.0/29 OPS_UPSTREAM_IP_RANGE=10.251.240.4/30 OPS_GLITCHTIP_UPSTREAM_ADDRESS=10.251.240.2
docker network create --internal --subnet 10.251.241.0/24 rs114t-px-ops-ingest >/dev/null
cat >"${tmp}/apps.yaml" <<'YAML'
services:
    glitchtip-ingest:
        networks:
            px-ingest:
                aliases: [glitchtip]
networks:
    px-ingest:
        name: rs114t-px-ops-ingest
        external: true
YAML
cat >"${tmp}/echo.conf" <<'NGINX'
server {
    listen 8000;
    location / {
        default_type text/plain;
        return 200 "got $request_method $request_uri host=$http_host xff=$http_x_forwarded_for xri=$http_x_real_ip fwd=$http_forwarded cookie=$http_cookie auth=$http_authorization sentry=$http_x_sentry_auth\n";
    }
}
NGINX
if docker compose "${ops[@]}" -f "${tmp}/apps.yaml" up -d --no-deps --wait --wait-timeout 60 glitchtip-ingest >"${tmp}/up.log" 2>&1; then
    ok "glitchtip-ingest starts healthy (read-only, templates rendered)"
    docker run -d --name rs114t-echo --network rs114t-ops_upstream --ip 10.251.240.2 \
        -v "${tmp}/echo.conf:/etc/nginx/conf.d/default.conf:ro" "$prod_nginx" >/dev/null
    start rs114t-px-app-1 rs114t-px-ops-ingest
    for _ in $(seq 20); do docker exec rs114t-echo wget -q -O /dev/null http://127.0.0.1:8000/ 2>/dev/null && break; sleep 0.5; done
    req() { # req <path> [wget args...]: sets out (body or error) from the app container
        local path="$1"
        shift
        out="$(docker exec rs114t-px-app-1 wget -q -O - -T 5 "$@" "http://glitchtip:8000${path}" 2>&1)" || true
    }
    app_ip="$(docker inspect -f '{{(index .NetworkSettings.Networks "rs114t-px-ops-ingest").IPAddress}}' rs114t-px-app-1)"
    req '/api/7/envelope/?sentry_key=k' --post-data '{}' --header 'X-Forwarded-For: 203.0.113.9' --header 'X-Real-IP: 203.0.113.9' \
        --header 'Forwarded: for=203.0.113.9' --header 'Cookie: sessionid=x' --header 'Authorization: Bearer t' \
        --header 'X-Sentry-Auth: Sentry sentry_key=k'
    has "$out" "got POST /api/7/envelope/?sentry_key=k " "POST /api/<id>/envelope/ passes, query kept"
    has "$out" "host=glitchtip " "upstream Host is glitchtip"
    has "$out" "xff=${app_ip} " "X-Forwarded-For is the app's address only (${app_ip}), never appended"
    has "$out" "xri= fwd= cookie= auth= " "X-Real-IP, Forwarded, Cookie and Authorization dropped"
    has "$out" "sentry=Sentry sentry_key=k" "X-Sentry-Auth passed"
    req /api/7/store/ --post-data '{}'
    has "$out" "got POST /api/7/store/ " "POST /api/<id>/store/ passes"
    req /api/7/x/../envelope/ --post-data '{}'
    has "$out" "got POST /api/7/envelope/ " "a path with .. reaches GlitchTip normalised"
    for path in /_health/ /api/0/organizations/ /login/ /admin/ /api/7/envelope /api/x/envelope/ \
        /api/7/minidump/ /api/7/envelope/%2e%2e/%2e%2e/0/users/ /api/7/envelope/extra; do
        req "$path" --post-data '{}'
        has "$out" "404" "POST ${path} answers 404"
    done
    req /api/7/envelope/
    has "$out" "404" "GET /api/<id>/envelope/ answers 404"
    grep -q 'sentry_key' < <(docker logs rs114t-ops-glitchtip-ingest-1 2>&1) &&
        bad "glitchtip-ingest log shows the query string (project key)" || ok "glitchtip-ingest log never shows the query string"
else
    bad "glitchtip-ingest did not start healthy"
    sed 's/^/        /' "${tmp}/up.log"
    docker compose "${ops[@]}" -f "${tmp}/apps.yaml" logs glitchtip-ingest 2>&1 | tail -20 | sed 's/^/        /'
fi
docker rm -f rs114t-echo rs114t-px-app-1 >/dev/null 2>&1 || true
docker compose "${ops[@]}" -f "${tmp}/apps.yaml" down >/dev/null 2>&1 || true

echo
echo "passed: ${pass}, failed: ${fail}"
[[ "$fail" == 0 ]]
