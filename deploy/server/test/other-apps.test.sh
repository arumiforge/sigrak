#!/usr/bin/env bash
# ok() and bad() always succeed, so "check && ok || bad" is a safe if-then-else.
# shellcheck disable=SC2015
#
# Other apps beside SIGRAK (D-671, RS-114):
#   - compose files (docker compose config, no daemon): every production service of
#     deploy/compose.yaml has cpu_shares 5793, staging drops it again; the override
#     template deploy/ops/compose.apps.example.yaml changes nothing but GlitchTip web's
#     networks, adds only external <app>-ops-ingest networks, and no SIGRAK service is on
#     any network of another app;
#   - deploy/ops/networks.sh against the local Docker daemon, with test names and
#     subnets: without --apps only SIGRAK's two networks; with --apps one internal,
#     labelled <app>-ops-ingest per app on its own candidate subnet, idempotent; bad and
#     SIGRAK names refused; the list read from the ops stack.env; unlisted networks
#     reported, never removed; a SIGRAK container on an app network reported.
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
        docker rm -f sigrak-production-rs114t-1 >/dev/null 2>&1 || true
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

# The override template: GlitchTip web's networks are all it changes.
jq -e --slurpfile base "${tmp}/ops.json" \
    '(.services | del(.["glitchtip-web"].networks)) == ($base[0].services | del(.["glitchtip-web"].networks))' \
    "${tmp}/ops-apps.json" >/dev/null && ok "override: no service but glitchtip-web changes, no service added" ||
    bad "override: changes services other than glitchtip-web's networks"
new_nets="$(jq -r --slurpfile base "${tmp}/ops.json" '.networks | keys - ($base[0].networks | keys) | .[]' "${tmp}/ops-apps.json")"
[[ -n "$new_nets" ]] && ok "override: adds networks (${new_nets//$'\n'/ })" || bad "override: adds no network"
for key in $new_nets; do
    jq -e --arg k "$key" '.networks[$k] | .external == true and (.name | test("^[a-z0-9][a-z0-9-]*-ops-ingest$")) and (.name | startswith("sigrak") | not)' \
        "${tmp}/ops-apps.json" >/dev/null && ok "override: ${key} is an external <app>-ops-ingest, not SIGRAK's" ||
        bad "override: ${key} is not an external <app>-ops-ingest network or is SIGRAK's"
    jq -e --arg k "$key" '.services["glitchtip-web"].networks[$k].aliases == ["glitchtip"]' "${tmp}/ops-apps.json" >/dev/null &&
        ok "override: glitchtip-web is \"glitchtip\" on ${key}" || bad "override: glitchtip-web has no alias glitchtip on ${key}"
    out="$(jq -r --arg k "$key" '.services | to_entries[] | select(.value.networks // {} | has($k)) | .key' "${tmp}/ops-apps.json")"
    [[ "$out" == glitchtip-web ]] && ok "override: only glitchtip-web joins ${key} (not PgHero, Backrest or others)" ||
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

if docker run -d --name sigrak-production-rs114t-1 --network rs114t-a-ops-ingest busybox:1 sleep 120 >/dev/null 2>&1; then
    OPS_APPS="rs114t-a" run --apps
    [[ $code == 1 ]] && has "$out" "[!!] SIGRAK container sigrak-production-rs114t-1 is on rs114t-a-ops-ingest" \
        "a SIGRAK container on an app network is reported (exit 1)" || bad "SIGRAK container on an app network not reported (exit ${code})"
    docker rm -f sigrak-production-rs114t-1 >/dev/null
else
    bad "could not start a busybox container for the membership check"
fi

echo
echo "passed: ${pass}, failed: ${fail}"
[[ "$fail" == 0 ]]
