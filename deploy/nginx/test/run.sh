#!/usr/bin/env bash
# Local test of the nginx config (R3-04): renders the templates in the pinned
# image, runs nginx -t, and checks real IP, header spoofing, XFF, host
# routing, SSE, maintenance flag, limits, static cache, gzip and body size
# against fake upstreams. Needs Docker with Compose and curl on the host.
#
#   bash deploy/nginx/test/run.sh
#
# Settings (environment): TEST_PROJECT (r3-04-nginx-test), TEST_PORT (18480),
# TEST_EDGE_SUBNET / TEST_EDGE_GATEWAY / TEST_NGINX_ADDRESS (staging contract
# values; change them when that subnet is taken on this Docker host),
# KEEP=1 leaves the stack running.
set -euo pipefail

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
deploy_dir="$(cd "$here/../.." && pwd)"

project="${TEST_PROJECT:-r3-04-nginx-test}"
export APP_DOMAIN=sigrak.test
export APP_PORT="${TEST_PORT:-18480}"
export EDGE_SUBNET="${TEST_EDGE_SUBNET:-172.31.251.0/24}"
export EDGE_GATEWAY="${TEST_EDGE_GATEWAY:-172.31.251.1}"
export NGINX_ADDRESS="${TEST_NGINX_ADDRESS:-172.31.251.10}"
# Some sandboxes cap open files below the production value (65536).
hard_nofile="$(ulimit -Hn)"
if [ "$hard_nofile" != unlimited ] && [ "$hard_nofile" -lt 65536 ]; then
    export NGINX_NOFILE="$hard_nofile"
fi
NGINX_FLAGS_DIR="$(mktemp -d)"
# nginx workers (user nginx) must be able to look inside, as on the server.
chmod 0755 "$NGINX_FLAGS_DIR"
export NGINX_FLAGS_DIR
NGINX_LOG_DIR="$(mktemp -d)"
chmod 0777 "$NGINX_LOG_DIR"
export NGINX_LOG_DIR

# Documentation addresses (RFC 5737), never real clients.
client_ip=203.0.113.7
spoof_ip=198.51.100.9

base="http://127.0.0.1:$APP_PORT"
failures=0

dc() {
    docker compose -p "$project" --project-directory "$deploy_dir" \
        -f "$deploy_dir/nginx/compose.snippet.yaml" \
        -f "$deploy_dir/nginx/test/compose.test.yaml" "$@"
}

cleanup() {
    if [ "${KEEP:-0}" != 1 ]; then
        dc down -v --remove-orphans >/dev/null 2>&1 || true
        rm -rf "$NGINX_FLAGS_DIR" "$NGINX_LOG_DIR"
    else
        echo "NEXT: stack kept; stop it with: docker compose -p $project down -v"
    fi
}
trap cleanup EXIT

ok() { echo "[ok] $*"; }
bad() {
    echo "[!!] $*"
    failures=$((failures + 1))
}
check() { # check <description> <expected> <actual>
    if [ "$2" = "$3" ]; then ok "$1"; else bad "$1 (expected '$2', got '$3')"; fi
}

# curl through the published port, as cloudflared does. Prints the body.
get() { # get <host> <path> [curl args...]
    local host="$1" path="$2"
    shift 2
    curl -s --max-time 10 -H "Host: $host" "$@" "$base$path"
}
code() { # code <host> <path> [curl args...]
    local host="$1" path="$2"
    shift 2
    curl -s -o /dev/null -w '%{http_code}' --max-time 10 -H "Host: $host" "$@" "$base$path" || true
}
field() { # field <json> <name>
    node -e 'const o = JSON.parse(process.argv[1]); const v = o[process.argv[2]]; console.log(v === null || v === undefined ? "null" : v)' "$1" "$2" 2>/dev/null ||
        echo "unparsable"
}

for tool in docker curl node; do
    command -v "$tool" >/dev/null || {
        echo "[!!] $tool is missing"
        exit 1
    }
done

if docker network ls --format '{{.Name}}' | xargs -r docker network inspect \
    --format '{{range .IPAM.Config}}{{.Subnet}} {{end}}' 2>/dev/null | tr ' ' '\n' | grep -qx "$EDGE_SUBNET"; then
    echo "[!!] subnet $EDGE_SUBNET is already used by a Docker network on this host"
    echo "NEXT: set TEST_EDGE_SUBNET, TEST_EDGE_GATEWAY and TEST_NGINX_ADDRESS to a free range"
    exit 1
fi

echo "== starting $project (port $APP_PORT, edge $EDGE_SUBNET)"
dc down -v --remove-orphans >/dev/null 2>&1 || true
dc up -d --wait --quiet-pull
# Upstream names resolve asynchronously after start; wait for the first answer.
for _ in $(seq 1 30); do
    [ "$(code app.sigrak.test /healthz)" = 200 ] && break
    sleep 0.5
done

# 1. Config renders and passes nginx -t in the pinned image.
if dc exec -T nginx nginx -t >/dev/null 2>&1; then ok "nginx -t passes with rendered templates"; else
    bad "nginx -t"
    dc exec -T nginx nginx -t || true
fi
if dc exec -T nginx grep -q 'set_real_ip_from  '"$EDGE_GATEWAY"';' /etc/nginx/conf.d/00-http.conf; then
    ok "set_real_ip_from rendered as the edge gateway"
else bad "set_real_ip_from not rendered"; fi

# 2. Real IP from CF-Connecting-IP through the gateway; XFF replaced.
body="$(get app.sigrak.test /akun -H "CF-Connecting-IP: $client_ip" -H "X-Forwarded-For: $spoof_ip")"
check "real IP from CF-Connecting-IP (gateway)" "$client_ip" "$(field "$body" xff)"
check "X-Forwarded-Proto is https" "https" "$(field "$body" xfp)"
check "X-Forwarded-Host removed" "null" "$(field "$body" xfh)"
check "X-Real-IP removed" "null" "$(field "$body" xRealIp)"
body="$(get app.sigrak.test /akun -H "X-Forwarded-For: $spoof_ip")"
check "XFF from the gateway without CF header is replaced by the socket address" "$EDGE_GATEWAY" "$(field "$body" xff)"

# 3. Spoofing from a neighbour on the edge network is ignored.
prober_ip="$(dc exec -T prober sh -c "ip -4 -o addr show eth0 | awk '{print \$4}' | cut -d/ -f1")"
body="$(dc exec -T prober curl -s --max-time 10 -H 'Host: app.sigrak.test' \
    -H "CF-Connecting-IP: $client_ip" -H "X-Forwarded-For: $spoof_ip" "http://$NGINX_ADDRESS/akun")"
check "CF-Connecting-IP from a non-gateway address ignored" "$prober_ip" "$(field "$body" xff)"

# 4. Access log is JSON with the real client IP.
get app.sigrak.test /log-check -H "CF-Connecting-IP: $client_ip" >/dev/null
sleep 1
line="$(dc logs --no-log-prefix nginx 2>/dev/null | grep '"uri":"/log-check"' | tail -n 1)"
check "JSON access log remote_addr is the real IP" "$client_ip" "$(field "$line" remote_addr)"
fline="$(grep '"uri":"/log-check"' "$NGINX_LOG_DIR/access.json.log" | tail -n 1)"
check "CrowdSec log file has the real IP" "$client_ip" "$(field "$fline" remote_addr)"
check "CrowdSec log status is a string" '"200"' "$(printf '%s' "$fline" | node -e 'let d="";process.stdin.on("data",c=>d+=c).on("end",()=>console.log(JSON.stringify(JSON.parse(d).status)))')"

# Pupil search words (D-694): no query of /murid in uri or referer; other paths unchanged.
access_line() { # access_line <request_id>
    grep -F "\"request_id\":\"$1\"" "$NGINX_LOG_DIR/access.json.log" | tail -n 1
}
secret=BudiRahasia
for path in /murid /murid/ekspor //murid/ /%6Durid /MURID; do
    id="$(field "$(get app.sigrak.test "$path?cari=$secret" -e "https://app.sigrak.test$path?cari=$secret")" requestId)"
    sleep 0.2
    line="$(access_line "$id")"
    check "$path logged without its query" "$path https://app.sigrak.test$path" "$(field "$line" uri) $(field "$line" referer)"
done
id="$(field "$(get app.sigrak.test '/muridx?cari=tes' -e 'https://app.sigrak.test/muridx?cari=tes')" requestId)"
sleep 0.2
line="$(access_line "$id")"
check "/muridx keeps its query" "/muridx?cari=tes https://app.sigrak.test/muridx?cari=tes" "$(field "$line" uri) $(field "$line" referer)"

# 5. Host routing.
check "app. -> web" "web" "$(field "$(get app.sigrak.test /)" role)"
check "admin. -> web" "web" "$(field "$(get admin.sigrak.test /)" role)"
check "apex -> web (public site)" "web" "$(field "$(get sigrak.test /)" role)"
check "ujian. -> exam" "exam" "$(field "$(get ujian.sigrak.test /)" role)"
check "unknown host refused (444, no answer)" "000" "$(code evil.example /)"
check "unknown host still answers /healthz" "200" "$(code evil.example /healthz)"
check "loopback host answers (base/check.sh)" "404" "$(code 127.0.0.1 /)"
check "loopback host /healthz" "200" "$(code 127.0.0.1 /healthz)"
replicas="$(for _ in $(seq 1 12); do field "$(get app.sigrak.test /)" replica; done | sort -u | wc -l)"
if [ "$replicas" -ge 2 ]; then ok "requests spread over both web replicas"; else bad "only $replicas web replica answered"; fi

# 6. SSE is not buffered: the first event arrives long before the stream ends (2 s).
events="$(get app.sigrak.test /__transmit/events -N --max-time 1 -H 'Accept-Encoding: gzip' | grep -c '^data:' || true)"
if [ "$events" -ge 2 ]; then ok "SSE unbuffered ($events events within 1 s)"; else bad "SSE buffered ($events events within 1 s)"; fi
headers="$(get app.sigrak.test /__transmit/events --max-time 3 -H 'Accept-Encoding: gzip' -D - -o /dev/null)"
if grep -qi '^content-encoding' <<<"$headers"; then bad "SSE compressed (gzip holds events back)"; else ok "SSE not compressed"; fi

# 7. Maintenance flag.
touch "$NGINX_FLAGS_DIR/maintenance"
check "maintenance flag -> 503" "503" "$(code app.sigrak.test /)"
check "maintenance flag on ujian. -> 503" "503" "$(code ujian.sigrak.test /masuk -X POST)"
if get app.sigrak.test / | grep -q 'SIGRAK sedang diperbaiki'; then ok "maintenance page is the Indonesian page"; else bad "maintenance page body"; fi
if get app.sigrak.test / -D - -o /dev/null | grep -qi '^retry-after: 300'; then ok "maintenance sends Retry-After"; else bad "Retry-After missing"; fi
check "maintenance keeps /healthz" "200" "$(code app.sigrak.test /healthz)"
rm -f "$NGINX_FLAGS_DIR/maintenance"
check "flag removed -> normal again" "200" "$(code app.sigrak.test /)"

# 8. limit_req on POST /masuk: burst 300 at once, then 429.
cfg="$(mktemp)"
for i in $(seq 1 400); do
    [ "$i" -gt 1 ] && echo next
    printf 'url = "%s/masuk"\n-X POST\n-H "Host: app.sigrak.test"\n-H "CF-Connecting-IP: 203.0.113.20"\n-o /dev/null\n-w "%%{http_code}\\n"\n' "$base"
done >"$cfg"
codes="$(curl -s --parallel --parallel-immediate --parallel-max 100 -K "$cfg" || true)"
rm -f "$cfg"
passed="$(grep -c '^200$' <<<"$codes" || true)"
limited="$(grep -c '^429$' <<<"$codes" || true)"
if [ "$passed" -ge 301 ] && [ "$limited" -ge 50 ]; then
    ok "POST /masuk: $passed passed (burst 300), $limited got 429"
else bad "POST /masuk limit: $passed passed, $limited got 429"; fi
check "another IP is not affected" "200" "$(code app.sigrak.test /masuk -X POST -H 'CF-Connecting-IP: 203.0.113.21')"
check "GET /masuk is not counted in the sign-in zone" "200" "$(code app.sigrak.test /masuk -H 'CF-Connecting-IP: 203.0.113.20')"
page=""
for _ in $(seq 1 20); do
    page="$(get app.sigrak.test /masuk -X POST -H 'CF-Connecting-IP: 203.0.113.20')"
    grep -q 'Terlalu banyak permintaan' <<<"$page" && break
done
if grep -q 'Terlalu banyak permintaan' <<<"$page"; then ok "429 shows the Indonesian page"; else bad "429 page body"; fi

# 9. Hashed static assets.
asset=/assets/assets/app-AbCd1234.js
headers="$(get app.sigrak.test "$asset" -D - -o /dev/null)"
if grep -qi '^cache-control: public, max-age=31536000, immutable' <<<"$headers"; then ok "hashed asset immutable for a year"; else bad "asset Cache-Control"; fi
if grep -qi '^set-cookie' <<<"$headers"; then bad "asset leaks Set-Cookie"; else ok "asset without Set-Cookie"; fi
headers="$(get ujian.sigrak.test "$asset" -D - -o /dev/null)"
if grep -qi '^x-cache-status: HIT' <<<"$headers"; then ok "asset served from nginx cache on the second request"; else bad "asset cache miss"; fi
headers="$(get app.sigrak.test /assets/assets/missing-ZyXw9876.js -D - -o /dev/null)"
if grep -qi '^cache-control: no-store' <<<"$headers"; then ok "missing asset not cached (no-store)"; else bad "missing asset Cache-Control"; fi

# 10. gzip for text responses.
headers="$(get app.sigrak.test /big -H 'Accept-Encoding: gzip' -D - -o /dev/null)"
if grep -qi '^content-encoding: gzip' <<<"$headers"; then ok "gzip on HTML"; else bad "gzip missing"; fi

# 11. Body size: 20 MB uploads pass, above 25 MB refused by nginx.
upload="$(mktemp)"
head -c $((21 * 1024 * 1024)) /dev/zero >"$upload"
check "21 MB upload reaches the app" "200" "$(code app.sigrak.test /unggah -X POST --data-binary "@$upload" -H 'Content-Type: application/octet-stream')"
head -c $((26 * 1024 * 1024)) /dev/zero >"$upload"
check "26 MB upload refused (413)" "413" "$(code app.sigrak.test /unggah -X POST --data-binary "@$upload" -H 'Content-Type: application/octet-stream')"
check "26 MB upload to /murid refused (413)" "413" "$(code app.sigrak.test "/murid?cari=$secret" -X POST --data-binary "@$upload" -H 'Content-Type: application/octet-stream')"
rm -f "$upload"

# 12. stub_status only inside the Docker networks.
if dc exec -T prober curl -s --max-time 5 "http://$NGINX_ADDRESS:8081/nginx_status" | grep -q 'Active connections'; then
    ok "stub_status answers on the internal network"
else bad "stub_status"; fi

# 13. No exam replica: nginx still starts and ujian. answers 502 with the friendly page.
dc up -d --scale exam=0 exam >/dev/null 2>&1
dc restart nginx >/dev/null 2>&1
sleep 2
check "nginx starts without an exam replica" "running" "$(dc ps --format '{{.State}}' nginx)"
check "ujian. without exam -> 502" "502" "$(code ujian.sigrak.test /)"
if get ujian.sigrak.test / | grep -q 'SIGRAK belum bisa dihubungi'; then ok "502 shows the Indonesian page"; else bad "502 page body"; fi
check "app. unaffected" "200" "$(code app.sigrak.test /)"
check "ujian. /murid without exam -> 502" "502" "$(code ujian.sigrak.test "/murid/ekspor?cari=$secret")"
sleep 1
# docker logs hold the access log and the error log: the 413 and 502 above
# must leave a trace for other paths and no search words for /murid.
logs="$(dc logs --no-log-prefix nginx 2>&1)"
if grep -q 'too large body.*POST /unggah' <<<"$logs" && grep -q 'request: "GET / HTTP.*host: "ujian' <<<"$logs"; then
    ok "error log still reports 413 and 502 on other paths"
else bad "error log lost messages of other paths"; fi
if grep -q "$secret" <<<"$logs" || grep -q "$secret" "$NGINX_LOG_DIR/access.json.log"; then
    bad "pupil search words from /murid are in nginx's logs"
else ok "no pupil search words in nginx's logs"; fi
dc up -d --scale exam=1 exam >/dev/null 2>&1
sleep 7
check "exam replica picked up again without reload" "exam" "$(field "$(get ujian.sigrak.test /)" role)"

echo
if [ "$failures" -eq 0 ]; then
    echo "[ok] all nginx checks passed"
else
    echo "[!!] $failures check(s) failed"
    echo "NEXT: dc logs nginx (KEEP=1 bash deploy/nginx/test/run.sh keeps the stack)"
    exit 1
fi
