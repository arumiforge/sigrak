#!/usr/bin/env bash
#
# The Cloudflare side of CrowdSec (D-427): pushes this server's own ban
# decisions to one Cloudflare IP list, which a WAF custom rule answers with a
# Managed Challenge (docs/server/server-setup-flow.md, "CrowdSec"). Installed
# by sigrak-setup.sh as /usr/local/sbin/sigrak-crowdsec-cloudflare-sync and run
# every minute by sigrak-crowdsec-cloudflare-sync.timer; safe to run by hand.
#
# Why not the official bouncers: cs-cloudflare-bouncer still uses the Firewall
# Rules API that Cloudflare has retired, and the Workers bouncer runs a Worker
# on every request, which the Workers free plan (100,000 requests a day) cannot
# carry for the app. An IP list plus one custom rule costs nothing per request.
#
# Only decisions made here count (origins `crowdsec` and `cscli`), only bans,
# no private, shared (CGNAT) or loopback addresses. Cloudflare lists take IPv6 as prefixes up to /64, so a
# single IPv6 address becomes its /64. The list is replaced only when its
# content changed. Without a token, account and list ID in the env file it
# does nothing and stays quiet (check-app reports it).
#
# Settings (environment, all optional):
#   SIGRAK_APPS_DIR          /opt/apps (default)
#   SIGRAK_CROWDSEC_ENV      <apps>/sigrak/crowdsec/stack.env (CF_API_TOKEN,
#                            CF_ACCOUNT_ID, CF_LIST_ID)
#   SIGRAK_CROWDSEC_PROJECT  sigrak-crowdsec (default)
#   SIGRAK_STATE_DIR         /var/lib/sigrak (default)
#   CF_API_BASE              https://api.cloudflare.com/client/v4 (tests only)
#   CF_LIST_MAX_ITEMS        9000 (the free plan allows 10,000 items in all)
set -euo pipefail

apps_dir="${SIGRAK_APPS_DIR:-/opt/apps}"
env_file="${SIGRAK_CROWDSEC_ENV:-${apps_dir}/sigrak/crowdsec/stack.env}"
project="${SIGRAK_CROWDSEC_PROJECT:-sigrak-crowdsec}"
state_dir="${SIGRAK_STATE_DIR:-/var/lib/sigrak}"
state_file="${state_dir}/crowdsec-cloudflare-list.json"
cf_api="${CF_API_BASE:-https://api.cloudflare.com/client/v4}"
max_items="${CF_LIST_MAX_ITEMS:-9000}"

log() { logger -t sigrak-crowdsec-cloudflare -- "$*" 2>/dev/null || true; echo "$*"; }

# Reads KEY=value from the env file without running it as shell code.
env_value() {
    [[ -r "$env_file" ]] || return 0
    sed -n "s/^[[:space:]]*$1[[:space:]]*=[[:space:]]*//p" "$env_file" | tail -n 1 \
        | sed -e 's/[[:space:]]*$//' -e 's/^"\(.*\)"$/\1/' -e "s/^'\(.*\)'$/\1/"
}

token="$(env_value CF_API_TOKEN)"
account="$(env_value CF_ACCOUNT_ID)"
list_id="$(env_value CF_LIST_ID)"
if [[ -z "$token" || -z "$account" || -z "$list_id" ]]; then
    exit 0
fi

cid="$(docker ps -q --filter "label=com.docker.compose.project=${project}" \
    --filter label=com.docker.compose.service=crowdsec --filter status=running | head -n 1)"
if [[ -z "$cid" ]]; then
    log "error: CrowdSec (${project}) is not running; the Cloudflare list is kept"
    exit 1
fi

work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

if ! docker exec "$cid" cscli decisions list -o json --limit 0 >"${work}/decisions.json" 2>"${work}/err"; then
    log "error: cscli decisions list failed: $(head -c 300 "${work}/err")"
    exit 1
fi

# Decisions JSON (alerts with their decisions) -> sorted Cloudflare list items.
to_items=$(
    cat <<'PY'
import ipaddress, json, sys

limit = int(sys.argv[1])
# Networks that never reach Cloudflare as a client address.
LOCAL = [ipaddress.ip_network(n) for n in (
    "10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16", "100.64.0.0/10", "fc00::/7")]
raw = sys.stdin.read().strip()
alerts = json.loads(raw) if raw else None
values = set()
for alert in alerts or []:
    for decision in alert.get("decisions") or []:
        if decision.get("type") != "ban":
            continue
        if decision.get("origin") not in ("crowdsec", "cscli"):
            continue
        if str(decision.get("scope", "")).lower() not in ("ip", "range"):
            continue
        try:
            net = ipaddress.ip_network(decision.get("value", ""), strict=False)
        except ValueError:
            continue
        addr = net.network_address
        if (addr.is_loopback or addr.is_link_local or addr.is_multicast
                or addr.is_unspecified or addr.is_reserved
                or any(addr in block for block in LOCAL if block.version == addr.version)):
            continue
        if net.version == 6 and net.prefixlen > 64:
            net = net.supernet(new_prefix=64)
        if net.version == 4 and net.prefixlen < 8:
            continue
        values.add(net)
ordered = sorted(values, key=lambda n: (n.version, n))[:limit]
items = [
    {"ip": str(n.network_address) if n.num_addresses == 1 else str(n), "comment": "crowdsec"}
    for n in ordered
]
json.dump(items, sys.stdout, separators=(",", ":"))
PY
)
python3 -I -c "$to_items" "$max_items" <"${work}/decisions.json" >"${work}/items.json"

if [[ -f "$state_file" ]] && cmp -s "${work}/items.json" "$state_file"; then
    exit 0
fi

# The token goes to curl on stdin, never on the command line.
status="$(printf 'header = "Authorization: Bearer %s"\n' "$token" | curl -sS -K - \
    --max-time 30 -X PUT -H 'Content-Type: application/json' \
    --data-binary "@${work}/items.json" -o "${work}/response.json" -w '%{http_code}' \
    "${cf_api}/accounts/${account}/rules/lists/${list_id}/items" 2>"${work}/err" || true)"

if [[ "$status" != 200 ]] || ! jq -e '.success == true' "${work}/response.json" >/dev/null 2>&1; then
    errors="$(jq -c '.errors // empty' "${work}/response.json" 2>/dev/null || head -c 300 "${work}/err")"
    log "error: Cloudflare answered HTTP ${status:-none} ${errors}; will retry next run"
    exit 1
fi

install -d -m 0700 "$state_dir"
install -m 0600 "${work}/items.json" "$state_file"
log "cloudflare list updated: $(jq 'length' "${work}/items.json") address(es) or range(s)"
