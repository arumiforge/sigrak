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
# Nothing sent to Cloudflare names CrowdSec: Cloudflare allows lists managed by
# a CrowdSec integration one bulk update every 24 hours per account and answers
# the rest with HTTP 429, code 10040 (D-487). After that code the sync waits
# 15 minutes, doubled at each such refusal in a row, or as long as Retry-After
# says when that is longer. Any other 429 (an earlier write still being
# processed, the general API limit) means Retry-After, else 1 minute, never
# doubled, and is no failure of this run. No wait is longer than 25 hours. Runs
# inside the wait send nothing and stay quiet; a success, or a finished wait
# with nothing left to send, clears it. The saved list and the wait belong to
# one list ID, so a new CF_LIST_ID gets a full push at once. Other errors are
# retried every run.
#
# State files in SIGRAK_STATE_DIR:
#   crowdsec-cloudflare-list.json  {"list": <ID>, "items": [...]} as last accepted
#   crowdsec-cloudflare-wait       "<list ID> <until> <10040 refusals in a row> <10040|other>
#                                  <first 429 since the last success>", times as Unix epoch
#                                  (check-app reads it; delete it to try at once)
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
wait_file="${state_dir}/crowdsec-cloudflare-wait"
first_wait=900
busy_wait=60
max_wait=90000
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

# A wait of another list, a damaged one, or one further away than the longest
# wait (clock jump) does not count.
now="$(date +%s)"
refusals=0
since="$now"
if [[ -r "$wait_file" ]]; then
    wait_line="$(head -c 300 "$wait_file" 2>/dev/null | tr -d '\0' | head -n 1 || true)"
    if [[ "$wait_line" =~ ^([^[:space:]]+)\ ([1-9][0-9]{0,11})\ (0|[1-9][0-9]{0,3})\ (10040|other)\ ([1-9][0-9]{0,11})$ \
        && "${BASH_REMATCH[1]}" == "$list_id" ]] && ((BASH_REMATCH[2] <= now + max_wait)); then
        refusals="${BASH_REMATCH[3]}"
        since="${BASH_REMATCH[5]}"
        if ((BASH_REMATCH[2] > now)); then
            exit 0
        fi
    fi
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
    {"ip": str(n.network_address) if n.num_addresses == 1 else str(n), "comment": "sigrak"}
    for n in ordered
]
json.dump(items, sys.stdout, separators=(",", ":"))
PY
)
python3 -I -c "$to_items" "$max_items" <"${work}/decisions.json" >"${work}/items.json"

jq -c --arg list "$list_id" '{list: $list, items: .}' "${work}/items.json" >"${work}/state.json"

if [[ -f "$state_file" ]] && cmp -s "${work}/state.json" "$state_file"; then
    rm -f "$wait_file"
    exit 0
fi

# The token goes to curl on stdin, never on the command line.
answer="$(printf 'header = "Authorization: Bearer %s"\n' "$token" | curl -sS -K - \
    --max-time 30 -X PUT -H 'Content-Type: application/json' \
    --data-binary "@${work}/items.json" -o "${work}/response.json" -w '%{http_code} %header{retry-after}' \
    "${cf_api}/accounts/${account}/rules/lists/${list_id}/items" 2>"${work}/err" || true)"

read -r status retry_after <<<"$answer" || true
errors="$(jq -c '.errors // empty' "${work}/response.json" 2>/dev/null || head -c 300 "${work}/err")"

if [[ "$status" == 429 ]]; then
    # Retry-After is a number of seconds or an HTTP date; 0 when missing, past or unreadable.
    asked=0
    if [[ "$retry_after" =~ ^[0-9]{1,9}$ ]]; then
        asked=$((10#$retry_after))
    elif [[ "$retry_after" == *GMT ]] && retry_at="$(date -d "$retry_after" +%s 2>/dev/null)"; then
        asked=$((retry_at - now))
    fi
    if jq -e 'any(.errors[]?; (.code? | tostring) == "10040")' "${work}/response.json" >/dev/null 2>&1; then
        code=10040
        wait_s="$first_wait"
        for ((i = 0; i < refusals && wait_s < max_wait; i++)); do
            wait_s=$((wait_s * 2))
        done
        ((asked <= wait_s)) || wait_s="$asked"
        ((refusals >= 9999)) || refusals=$((refusals + 1))
        message="error: Cloudflare refuses the update (HTTP 429, code 10040, refusal ${refusals} in a row)"
        result=1
    else
        code=other
        wait_s="$busy_wait"
        ((asked <= 0)) || wait_s="$asked"
        message="notice: Cloudflare cannot take the update yet (HTTP 429)"
        result=0
    fi
    ((wait_s <= max_wait)) || wait_s="$max_wait"
    until_s=$((now + wait_s))
    log "${message} ${errors}; nothing is sent until $(date -d "@${until_s}" '+%Y-%m-%d %H:%M:%S %Z')"
    install -d -m 0700 "$state_dir"
    printf '%s %s %s %s %s\n' "$list_id" "$until_s" "$refusals" "$code" "$since" >"${work}/wait"
    install -m 0600 "${work}/wait" "$wait_file"
    exit "$result"
fi

# 200 in the API reference, 201 in the Lists API guide.
if [[ "$status" != 20[01] ]] || ! jq -e '.success == true' "${work}/response.json" >/dev/null 2>&1; then
    log "error: Cloudflare answered HTTP ${status:-none} ${errors}; will retry next run"
    exit 1
fi

install -d -m 0700 "$state_dir"
install -m 0600 "${work}/state.json" "$state_file"
rm -f "$wait_file"
log "cloudflare list updated: $(jq 'length' "${work}/items.json") address(es) or range(s)"
