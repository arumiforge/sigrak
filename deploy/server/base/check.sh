#!/usr/bin/env bash
# Copied from Fondasi server/check.sh@fe88569 (D-490). SIGRAK's own copy: SIGRAK may adapt it; Fondasi is never changed.
# SIGRAK changes: Ubuntu 26.04 is the expected OS (D-413), the paths point to
# SIGRAK's checkout (no Fondasi checkout on the server), doc links point to docs/fondasi/ and
# docs/server/. Updates from Fondasi come in only as reviewed copies (docs/agent/fondasi-check.md).
# SIGRAK: reports whether SSH is open on a public IPv4 or closed and reached only through the tunnel (D-496).
# SIGRAK: shows Docker's address pools and flags a pool or network that covers SIGRAK's fixed subnets
# 172.31.230-253.0/24 (D-681).
# SIGRAK: printed commands that need root start with sudo, since the admin works from an own account (RS-143).
#
# Server check: where is this server on the way to running apps, and what is the next command?
# Read-only: it changes nothing, so it is safe on any server, fresh or busy (Fondasi F-002).
# docs/fondasi/server-playbook.md explains every state and step; docs/server/server-setup-flow.md
# is SIGRAK's flow.
#
#   sudo bash check.sh                       # before setup.sh: upload this file next to it
#   sudo bash /opt/apps/sigrak/src/deploy/server/base/check.sh   # once SIGRAK is cloned (alias: check)
#   sudo DOMAIN=example.sch.id bash check.sh # fills the domain into the printed commands
#
# Apps are read from /opt/apps/PORTS ("<port> <app>-<env> [public hostname]"). An app can add its own
# read-only checks as /opt/apps/<app>/check-app (docs/fondasi/app-contract.md, "App check adapter");
# SIGRAK's is deploy/server/check-app.
#
# Variables (optional): DOMAIN (production domain, for the printed commands),
# APPS_ROOT (default /opt/apps), OFFLINE=1 (skip the network checks: repository, public URLs).
#
# Output: one line per check ([ok] fine, [--] not done yet, [!!] needs attention), then the
# state of the server (S0…S9) and the next command(s). Exit code 0, or 1 when a blocker was found.
set -uo pipefail

APPS_ROOT="${APPS_ROOT:-/opt/apps}"
DOMAIN="${DOMAIN:-}"
OFFLINE="${OFFLINE:-0}"
MARKER="$APPS_ROOT/.server-setup"

ok()   { printf '  [ok] %s\n' "$*"; }
todo() { printf '  [--] %s\n' "$*"; }
bad()  { printf '  [!!] %s\n' "$*"; WARNINGS+=("$*"); }
info() { printf '       %s\n' "$*"; }
head_() { printf '\n== %s\n' "$*"; }
WARNINGS=()
BLOCKER=0

ROOT=1
[ "$(id -u)" -eq 0 ] || ROOT=0

pkg_installed() { dpkg-query -W -f='${Status}' "$1" 2>/dev/null | grep -q 'ok installed'; }
have() { command -v "$1" >/dev/null 2>&1; }

# "<port> <process>" for every TCP listener not bound to loopback, one line per port.
public_listeners() {
    have ss || return 0
    ss -ltnpH 2>/dev/null | awk '{
        addr = $4; port = addr; sub(/.*:/, "", port)
        host = addr; sub(/:[^:]*$/, "", host)
        if (host ~ /^127\./ || host == "[::1]" || host ~ /^\[::ffff:127\./) next
        proc = "?"
        if (match($0, /users:\(\("[^"]+"/)) proc = substr($0, RSTART + 9, RLENGTH - 10)
        print port, proc
    }' | sort -u -k1,1n
}

# Ports sshd listens on (ssh.socket on Ubuntu 24.04 and later, otherwise sshd's own config).
ssh_ports() {
    if systemctl is-active --quiet ssh.socket 2>/dev/null; then
        systemctl show -p Listen --value ssh.socket | grep -oE ':[0-9]+ ' | tr -d ': '
    else
        sshd -T 2>/dev/null | awk '$1 == "port" {print $2}'
    fi | sort -un | tr '\n' ' '
}

# Containers that publish a port on a non-loopback address: "<name> <host:port>".
docker_public_ports() {
    docker ps --format '{{.Names}}|{{.Ports}}' 2>/dev/null | while IFS='|' read -r name ports; do
        tr ',' '\n' <<< "$ports" | sed 's/^ *//' | grep -- '->' | while read -r p; do
            host="${p%%->*}"
            case "$host" in 127.*|'[::1]'*|'::1'*) ;; *) printf '%s %s\n' "$name" "$host" ;; esac
        done
    done | sort -u
}

# SIGRAK (D-681): SIGRAK's fixed subnets lie in 172.31.230.0/24 to 172.31.253.0/24: the edge
# networks (EDGE_SUBNET, 172.31.250/251), sigrak-ops-ingest and -probe (172.31.252/253),
# sigrak-ops_upstream (172.31.249.0/29) and the apps' <app>-ops-ingest (172.31.230-239,
# deploy/ops/networks.sh). Docker's address pools must stay clear of that range.
SIGRAK_POOLS='[{"base":"172.24.0.0/14","size":24}]'
# jq: the IPv4 pools of a list as [{"base","size"}], from daemon.json's or `docker info`'s keys.
IPV4_POOLS='[.[]? | {base: (.base // .Base), size: (.size // .Size)} | select((.base // "") | contains(":") | not)]'
# ip4_range <a.b.c.d/n>: prints "<first> <last>" address as integers; fails for IPv6 or bad input.
ip4_range() {
    local ip="${1%/*}" bits="${1#*/}" a b c d o n size
    [[ "$1" == */* && "$bits" =~ ^[0-9]+$ ]] && [ "$bits" -le 32 ] || return 1
    IFS=. read -r a b c d o <<< "$ip"
    for n in "$a" "$b" "$c" "$d"; do
        [[ "$n" =~ ^[0-9]+$ ]] && [ "$n" -le 255 ] || return 1
    done
    [ -z "$o" ] || return 1
    n=$(( (a << 24) + (b << 16) + (c << 8) + d ))
    size=$(( 1 << (32 - bits) ))
    n=$(( n - n % size ))
    printf '%s %s\n' "$n" "$(( n + size - 1 ))"
}
read -r RESERVED_FIRST _ < <(ip4_range 172.31.230.0/24)
read -r _ RESERVED_LAST < <(ip4_range 172.31.253.0/24)
read -r _ APPS_LAST < <(ip4_range 172.31.239.0/24)
# covers_reserved <cidr>: true when the subnet shares any address with 172.31.230-253.0/24.
covers_reserved() {
    local first last
    read -r first last < <(ip4_range "$1") || return 1
    [ "$first" -le "$RESERVED_LAST" ] && [ "$last" -ge "$RESERVED_FIRST" ]
}
# sigrak_fixed_net <name> <network label> <cidr>: one of SIGRAK's own fixed-subnet networks, i.e.
# named sigrak-* and wholly inside the range, or <app>-ops-ingest with networks.sh's label and
# wholly inside networks.sh's 172.31.230-239.0/24.
sigrak_fixed_net() {
    local first last
    case "$1" in
        sigrak-*) ;;
        *-ops-ingest)
            # An app's network from networks.sh: only in its range 172.31.230-239.0/24.
            [ "$2" = ops-ingest ] || return 1
            read -r first last < <(ip4_range "$3") || return 1
            [ "$first" -ge "$RESERVED_FIRST" ] && [ "$last" -le "$APPS_LAST" ]
            return ;;
        *) return 1 ;;
    esac
    read -r first last < <(ip4_range "$3") || return 1
    [ "$first" -ge "$RESERVED_FIRST" ] && [ "$last" -le "$RESERVED_LAST" ]
}
# Every network as "<name>|<org.arumistudios.network label>|<subnet> <subnet>...".
docker_networks() {
    local ids
    ids="$(docker network ls -q 2>/dev/null)" || return 0
    [ -n "$ids" ] || return 0
    # shellcheck disable=SC2086 # one argument per network ID
    docker network inspect $ids 2>/dev/null | jq -r '.[] | "\(.Name)|\(.Labels["org.arumistudios.network"] // "")|\([.IPAM.Config[]?.Subnet // empty] | join(" "))"' 2>/dev/null
}

http_code() {
    curl -s -o /dev/null -w '%{http_code}' --max-time 10 "$@" 2>/dev/null || true
}

# ------------------------------------------------------------------------------------------
head_ "Host"
# shellcheck disable=SC1091
. /etc/os-release 2>/dev/null || true
# SIGRAK servers run Ubuntu 26.04 LTS (D-413).
SUPPORTED_UBUNTU="26.04"
if [ "${ID:-}" = ubuntu ] && [ "${VERSION_ID:-}" = "$SUPPORTED_UBUNTU" ]; then
    ok "${PRETTY_NAME:-Ubuntu $SUPPORTED_UBUNTU}"
else
    bad "${PRETTY_NAME:-unknown OS}: SIGRAK servers run Ubuntu Server ${SUPPORTED_UBUNTU} (D-413)."
fi
[ "$ROOT" = 1 ] || bad "Not running as root: some checks are limited (run: sudo bash check.sh)."
virt="$(systemd-detect-virt 2>/dev/null || true)"
case "$virt" in
    lxc|lxc-libvirt|openvz) bad "This server is a '$virt' container: Docker, swap and the firewall may not work." ;;
    *) ok "Virtualisation: ${virt:-unknown}" ;;
esac
mem_total="$(awk '/^MemTotal/ {printf "%d", $2 / 1024}' /proc/meminfo)"
mem_avail="$(awk '/^MemAvailable/ {printf "%d", $2 / 1024}' /proc/meminfo)"
swap_total="$(awk '/^SwapTotal/ {printf "%d", $2 / 1024}' /proc/meminfo)"
if [ "${mem_total:-0}" -lt 1800 ]; then
    bad "RAM ${mem_total} MB (${mem_avail} MB free): staging + production need about 2 GB."
else
    ok "RAM ${mem_total} MB (${mem_avail} MB free), swap ${swap_total} MB"
fi
disk_dir="$APPS_ROOT"; [ -d "$disk_dir" ] || disk_dir=/
disk_free_gb="$(df -Pk "$disk_dir" | awk 'NR == 2 {printf "%d", $4 / 1048576}')"
if [ "${disk_free_gb:-0}" -lt 8 ]; then
    bad "Disk: only ${disk_free_gb} GB free on $disk_dir (images, database and backups need room)."
else
    ok "Disk: ${disk_free_gb} GB free on $disk_dir"
fi
[ ! -f /var/run/reboot-required ] || bad "A reboot is pending (/var/run/reboot-required): reboot in a quiet hour."

# ------------------------------------------------------------------------------------------
head_ "Docker"
DOCKER_SRC=none
if have snap && snap list docker >/dev/null 2>&1; then DOCKER_SRC=snap
elif pkg_installed docker-ce; then DOCKER_SRC=docker-ce
elif pkg_installed docker.io; then DOCKER_SRC=docker.io
elif have docker; then DOCKER_SRC=other
fi
DOCKER_UP=0
CONTAINERS=0
PROJECTS=""
case "$DOCKER_SRC" in
    none)
        todo "Docker is not installed (setup.sh installs it)." ;;
    snap)
        bad "Docker comes from snap. the apps need Docker from apt: see docs/fondasi/server-playbook.md, 'Docker from snap'."
        BLOCKER=1 ;;
    *)
        case "$DOCKER_SRC" in
            docker-ce) ok "Docker from Docker's own packages (docker-ce)" ;;
            docker.io) ok "Docker from Ubuntu's packages (docker.io); setup.sh keeps it and adds what is missing" ;;
            other) bad "A 'docker' command exists but not from apt (Podman? a manual install?): check by hand." ;;
        esac
        if docker info >/dev/null 2>&1; then
            DOCKER_UP=1
            ok "Engine $(docker version -f '{{.Server.Version}}' 2>/dev/null) is running"
        else
            bad "The Docker engine does not answer (sudo systemctl status docker)."
        fi
        if docker compose version >/dev/null 2>&1; then
            ok "Compose $(docker compose version --short 2>/dev/null)"
        else
            todo "Compose v2 plugin missing (setup.sh installs it)."
        fi
        if docker buildx version >/dev/null 2>&1; then
            ok "Buildx (BuildKit) available"
        else
            todo "Buildx missing (setup.sh installs it; app deploys build with BuildKit)."
        fi
        if [ -f /etc/docker/daemon.json ] && have jq; then
            if ! jq -e . /etc/docker/daemon.json >/dev/null 2>&1; then
                bad "/etc/docker/daemon.json is not valid JSON; setup.sh will leave it alone."
            elif [ "$(jq -r '."live-restore" // false' /etc/docker/daemon.json)" = true ]; then
                ok "daemon.json: live-restore on (containers survive a Docker restart)"
            else
                todo "daemon.json: live-restore off (setup.sh adds it without restarting running containers)."
            fi
        else
            todo "No /etc/docker/daemon.json yet (setup.sh writes live-restore, log limits and address pools)."
        fi
        # SIGRAK (D-681): the address pools Docker takes networks without a fixed subnet from.
        if [ -f /etc/docker/daemon.json ] && have jq && jq -e . /etc/docker/daemon.json >/dev/null 2>&1; then
            pools="$(jq -c '[."default-address-pools"[]? | {base, size}]' /etc/docker/daemon.json 2>/dev/null)"
            pools_txt="$(jq -r 'map("\(.base) in /\(.size)s") | join(", ")' <<< "${pools:-[]}" 2>/dev/null)"
            if [ "${pools:-[]}" = '[]' ]; then
                todo "daemon.json: no address pools, so Docker's own pools reach 172.31.0.0/16 and can cover SIGRAK's fixed subnets (setup.sh adds 172.24.0.0/14 in /24s, D-681)."
            else
                pools_bad=0
                while read -r base; do
                    covers_reserved "$base" || continue
                    pools_bad=1
                    bad "daemon.json: address pool $base covers SIGRAK's fixed subnets 172.31.230-253.0/24. Run setup.sh (it sets 172.24.0.0/14 in /24s, D-681), then restart Docker in a maintenance window."
                done < <(jq -r '.[].base // empty' <<< "$pools")
                if [ "$pools" = "$(jq -c . <<< "$SIGRAK_POOLS")" ]; then
                    ok "daemon.json: address pools $pools_txt (D-681)"
                elif [ "$pools_bad" = 0 ]; then
                    todo "daemon.json: address pools $pools_txt differ from 172.24.0.0/14 in /24s (D-681); setup.sh sets them."
                fi
            fi
            if [ "$DOCKER_UP" = 1 ]; then
                # The pools the running Docker started with; empty when this Docker does not report them.
                live="$( { docker info --format '{{json .DefaultAddressPools}}' 2>/dev/null || true; } \
                    | jq -c "$IPV4_POOLS" 2>/dev/null)"
                if [ -n "$live" ] && [ "$live" != "$(jq -c "$IPV4_POOLS" <<< "${pools:-[]}" 2>/dev/null)" ]; then
                    # The same command setup.sh prints: an empty DOMAIN would drop Cockpit's origin.
                    rs_server="$(sed -n 's/^server=//p' "$MARKER" 2>/dev/null | tail -n 1)"
                    rs_domain="${DOMAIN:-$(sed -n 's/^domain=//p' "$MARKER" 2>/dev/null | tail -n 1)}"
                    todo "The running Docker does not use daemon.json's address pools yet. In a maintenance window: sudo RESTART_DOCKER=1 SERVER_NAME=${rs_server:-<name>} DOMAIN=${rs_domain:-<domain>} bash $APPS_ROOT/sigrak/src/deploy/server/base/setup.sh (or: sudo systemctl restart docker), then check-app."
                fi
            fi
        fi
        if [ "$DOCKER_UP" = 1 ]; then
            CONTAINERS="$(docker ps -q | wc -l)"
            PROJECTS="$(docker ps -a --format '{{.Label "com.docker.compose.project"}}' | sort -u | grep -v '^$' | tr '\n' ' ')"
            info "Containers running: $CONTAINERS; compose projects: ${PROJECTS:-none}"
            while read -r name hostport; do
                [ -n "$name" ] || continue
                bad "Container $name publishes $hostport on a public address. Docker bypasses ufw, so this port is open to the internet; publish on 127.0.0.1 and use the tunnel instead."
            done < <(docker_public_ports)
            # SIGRAK (D-681): a network that is not SIGRAK's own but covers part of SIGRAK's fixed
            # subnets makes a SIGRAK deploy fail when it recreates one of them.
            if have jq; then
                while IFS='|' read -r net label subnets; do
                    for sn in $subnets; do
                        covers_reserved "$sn" || continue
                        sigrak_fixed_net "$net" "$label" "$sn" && continue
                        bad "Network $net ($sn) covers part of SIGRAK's fixed subnets 172.31.230-253.0/24, so a SIGRAK deploy can fail. Once the address pools apply, its app's owner removes any fixed subnet in that range from its compose file and recreates it: docker compose down, then docker compose up -d (docs/server/aplikasi-lain.md)."
                    done
                done < <(docker_networks)
            fi
        fi ;;
esac

# ------------------------------------------------------------------------------------------
head_ "Server setup (setup.sh), firewall, SSH"
SETUP_DONE=0
if [ -f "$MARKER" ]; then
    SETUP_DONE=1
    ok "setup.sh has run ($(sed -n 's/^last_run=//p' "$MARKER")); server name: $(sed -n 's/^server=//p' "$MARKER" | grep . || hostname -s)"
    [ -n "$DOMAIN" ] || DOMAIN="$(sed -n 's/^domain=//p' "$MARKER")"
elif [ -f /etc/apt/apt.conf.d/52sigrak-base-unattended-upgrades ]; then
    SETUP_DONE=1
    ok "setup.sh has run (an earlier version; running it again adds the marker file)"
else
    todo "setup.sh has not run on this server."
fi
SSH_PORTS="$(ssh_ports)"; SSH_PORTS="${SSH_PORTS% }"
info "sshd listens on: ${SSH_PORTS:-unknown}"

OTHER_PUBLIC=""
while read -r port proc; do
    [ -n "$port" ] || continue
    case " $SSH_PORTS " in *" $port "*) continue ;; esac
    case "$proc" in sshd|systemd) continue ;; docker-proxy) continue ;; esac
    OTHER_PUBLIC="${OTHER_PUBLIC:+$OTHER_PUBLIC }$port"
    info "Also listening publicly: port $port ($proc)"
done < <(public_listeners)

# Global IPv4 addresses that are not private, shared (CGNAT) or link-local: a count only.
public_ipv4_count() {
    ip -4 -o addr show scope global 2>/dev/null | awk '{
        split($4, a, "/"); split(a[1], o, ".")
        if (o[1] == 10 || o[1] == 127 || (o[1] == 172 && o[2] >= 16 && o[2] <= 31) || (o[1] == 192 && o[2] == 168) \
            || (o[1] == 100 && o[2] >= 64 && o[2] <= 127) || (o[1] == 169 && o[2] == 254)) next
        n++
    } END {print n + 0}'
}
TUNNEL_UP=0
systemctl is-active --quiet cloudflared 2>/dev/null && TUNNEL_UP=1
if have ufw && ufw status 2>/dev/null | grep -q '^Status: active'; then
    ok "Firewall (ufw) active"
    # SIGRAK (D-496): with a public IPv4, SSH is closed from outside once the tunnel carries it.
    ssh_open="" ssh_closed=""
    for p in $SSH_PORTS; do
        if ufw status 2>/dev/null | grep -qE "^($p(/tcp)?|OpenSSH)[[:space:]]+ALLOW"; then
            ssh_open="${ssh_open:+$ssh_open }$p"
        else
            ssh_closed="${ssh_closed:+$ssh_closed }$p"
        fi
    done
    pub4="$(public_ipv4_count)"
    if [ -n "$ssh_closed" ]; then
        if [ "$TUNNEL_UP" = 1 ]; then
            ok "SSH port(s) $ssh_closed closed from outside; SSH only through the tunnel (D-496). Emergency way in: the provider's VNC console."
        else
            bad "SSH port(s) $ssh_closed closed from outside and cloudflared is not running: only the provider's VNC console gets in. Keep this session open; reopen with: sudo ufw allow ${ssh_closed%% *}/tcp"
        fi
    fi
    if [ -n "$ssh_open" ]; then
        if [ "${pub4:-0}" -gt 0 ] && [ "$TUNNEL_UP" = 1 ]; then
            todo "SSH port(s) $ssh_open open on a public IPv4. Once SSH through the tunnel works, close it from a tunnel SSH session: sudo CLOSE_SSH=1 bash setup.sh (D-496)."
        elif [ "${pub4:-0}" -gt 0 ]; then
            todo "SSH port(s) $ssh_open open on a public IPv4 (tunnel not connected yet; close it once SSH through the tunnel works, D-496)."
        else
            ok "SSH port(s) $ssh_open allowed in ufw; no public IPv4 on this server's interfaces (behind NAT)."
        fi
    fi
elif [ "$ROOT" = 0 ]; then
    info "Firewall state needs root to read."
else
    todo "Firewall (ufw) not active yet (setup.sh enables it, keeping SSH open)."
fi

if [ "$ROOT" = 1 ] && have sshd; then
    if [ "$(sshd -T 2>/dev/null | awk '$1 == "passwordauthentication" {print $2}')" = no ]; then
        ok "SSH: password login off (key-only)"
    else
        todo "SSH: password login still on (docs/server/first-ssh-access.md: add a key, sign in with it, run setup.sh again)."
    fi
fi

# ------------------------------------------------------------------------------------------
head_ "Admin access (Cloudflare Tunnel, Cockpit)"
TUNNEL=0
if have cloudflared; then
    if systemctl is-active --quiet cloudflared 2>/dev/null; then
        TUNNEL=1
        ok "cloudflared runs as a service (tunnel connected)"
    else
        todo "cloudflared installed, tunnel not connected yet (sudo cloudflared service install <token>)."
    fi
else
    todo "cloudflared not installed (setup.sh installs it)."
fi
if have ss && ss -ltnH 'sport = :9090' 2>/dev/null | grep -q '127.0.0.1:9090'; then
    ok "Cockpit on 127.0.0.1:9090"
elif systemctl is-enabled --quiet cockpit.socket 2>/dev/null; then
    ok "Cockpit socket enabled"
else
    todo "Cockpit not set up (setup.sh)."
fi

# ------------------------------------------------------------------------------------------
APPS_COUNT=0
APPS_BAD=0
head_ "Apps on this server ($APPS_ROOT/PORTS)"
if [ -f "$APPS_ROOT/PORTS" ]; then
    while read -r port name host _; do
        case "$port" in ''|'#'*) continue ;; esac
        APPS_COUNT=$((APPS_COUNT + 1))
        if [ "$(http_code "http://127.0.0.1:$port/")" = 000 ]; then
            bad "$port $name — nothing answers on 127.0.0.1:$port"
            APPS_BAD=$((APPS_BAD + 1))
            continue
        fi
        if [ -z "${host:-}" ]; then
            info "$port $name — answers (no public hostname recorded: add it as a third column)"
        elif [ "$OFFLINE" = 1 ] || [ "$TUNNEL" = 0 ]; then
            info "$port $name — answers ($host)"
        else
            pub="$(http_code "https://$host/")"
            case "$pub" in
                2??|3??|401|403) ok "$port $name — answers, https://$host/ gives $pub" ;;
                *) bad "$port $name answers locally but https://$host/ gives ${pub:-nothing}: check the tunnel route $host -> http://127.0.0.1:$port"
                   APPS_BAD=$((APPS_BAD + 1)) ;;
            esac
        fi
    done < "$APPS_ROOT/PORTS"
else
    todo "No port list yet (setup.sh creates $APPS_ROOT/PORTS)."
fi
# Ports published by containers but missing from the list: the next app could pick the same port.
if [ "$DOCKER_UP" = 1 ]; then
    while IFS='|' read -r project name ports; do
        tr ',' '\n' <<< "$ports" | sed 's/^ *//' | grep -- '->' | while read -r p; do
            hostport="${p%%->*}"; port="${hostport##*:}"
            awk -v p="$port" '$1 == p {found = 1} END {exit !found}' "$APPS_ROOT/PORTS" 2>/dev/null && continue
            printf '%s %s\n' "$port" "${project:-$name}"
        done
    done < <(docker ps --format '{{.Label "com.docker.compose.project"}}|{{.Names}}|{{.Ports}}' 2>/dev/null) \
        | sort -u -k1,1n | while read -r port owner; do
            printf '  [!!] Port %s (%s) is used but not in %s: echo "%s %s" >> %s\n' \
                "$port" "$owner" "$APPS_ROOT/PORTS" "$port" "$owner" "$APPS_ROOT/PORTS"
        done
    unlisted_count="$(docker ps --format '{{.Ports}}' 2>/dev/null | tr ',' '\n' | grep -- '->' | sed 's/->.*//; s/.*://' | sort -u \
        | while read -r port; do awk -v p="$port" '$1 == p {f = 1} END {exit !f}' "$APPS_ROOT/PORTS" 2>/dev/null || echo "$port"; done | wc -l)"
    [ "$unlisted_count" -eq 0 ] || WARNINGS+=("$unlisted_count published port(s) are not in $APPS_ROOT/PORTS (lines above): add them so no two apps take the same port.")
fi

# ------------------------------------------------------------------------------------------
# App adapters (docs/fondasi/app-contract.md, "App check adapter"): /opt/apps/<app>/check-app, provided by the app,
# read-only. Its "[ok]/[--]/[!!]" lines are shown here; "NEXT: …" lines become next steps; exit 0 = fine.
ADAPTER_NEXT=()
ADAPTERS_BAD=""
for adapter in "$APPS_ROOT"/*/check-app; do
    [ -f "$adapter" ] || continue
    app="$(basename "$(dirname "$adapter")")"
    head_ "App: $app"
    out="$(APPS_ROOT="$APPS_ROOT" OFFLINE="$OFFLINE" TUNNEL="$TUNNEL" DOCKER_UP="$DOCKER_UP" \
        timeout 120 bash "$adapter" 2>&1)"
    rc=$?
    while IFS= read -r line; do
        case "$line" in
            'NEXT: '*) ADAPTER_NEXT+=("$app: ${line#NEXT: }") ;;
            *'[!!] '*) printf '%s\n' "$line"; WARNINGS+=("$app: ${line#*\[!!\] }") ;;
            *) printf '%s\n' "$line" ;;
        esac
    done <<< "$out"
    [ "$rc" = 0 ] || ADAPTERS_BAD="${ADAPTERS_BAD:+$ADAPTERS_BAD }$app"
done

# ------------------------------------------------------------------------------------------
# State: the first step that is not done yet decides what comes next.
D="${DOMAIN:-<domain>}"
STATE="" ; NEXT=()
if [ "$DOCKER_SRC" = snap ]; then
    STATE="S0x  Docker from snap (blocker)"
    NEXT=("Move or stop the snap containers, then: sudo snap remove docker   (docs/fondasi/server-playbook.md, 'Docker from snap')"
          "Then run this check again.")
elif [ "$SETUP_DONE" = 0 ]; then
    allow=""; [ -z "$OTHER_PUBLIC" ] || allow=" ALLOW_PORTS=\"$OTHER_PUBLIC\""
    if [ "$DOCKER_SRC" = none ] && [ -z "$OTHER_PUBLIC" ]; then
        STATE="S0   Fresh server"
    else
        STATE="S0b  Server already in use (Docker: $DOCKER_SRC, $CONTAINERS containers, other public ports: ${OTHER_PUBLIC:-none})"
        NEXT+=("setup.sh keeps running containers up (no Docker restart while containers run) and keeps existing Docker packages.")
        [ -z "$OTHER_PUBLIC" ] || NEXT+=("Ports $OTHER_PUBLIC serve something today: ALLOW_PORTS keeps them open; leave a port out to close it.")
    fi
    NEXT+=("sudo DOMAIN=$D ADMIN_USER=<name>$allow bash setup.sh")
elif [ "$TUNNEL" = 0 ]; then
    STATE="S1   Base ready, tunnel not connected"
    NEXT=("Cloudflare Zero Trust → Networks → Tunnels → Create → run: sudo cloudflared service install <token>"
          "Routes and Access: docs/server/cloudflare-access.md (server-setup-flow.md, steps A3-A4)")
elif [ "$APPS_COUNT" = 0 ] && [ -z "$(ls "$APPS_ROOT"/*/check-app 2>/dev/null)" ]; then
    STATE="S2   Server ready for apps"
    NEXT=("SIGRAK: clone the repository to $APPS_ROOT/sigrak/src, then sudo bash $APPS_ROOT/sigrak/src/deploy/server/sigrak-setup.sh"
          "(the staging VPS: SIGRAK_ENV=staging; docs/server/server-setup-flow.md, B). Other apps: docs/fondasi/app-contract.md.")
elif [ "$APPS_BAD" != 0 ] || [ -n "$ADAPTERS_BAD" ]; then
    STATE="S3   Apps need attention (${ADAPTERS_BAD:-ports that do not answer})"
    NEXT=("${ADAPTER_NEXT[@]+"${ADAPTER_NEXT[@]}"}")
    [ "$APPS_BAD" = 0 ] || NEXT+=("Ports in PORTS that do not answer: start the stack or remove its line (see the Apps section).")
else
    STATE="S9   Live: every app answers"
    NEXT=("Everyday work follows each app's own docs.")
    NEXT+=("${ADAPTER_NEXT[@]+"${ADAPTER_NEXT[@]}"}")
fi

head_ "Result"
printf '  State: %s\n' "$STATE"
printf '  Next:\n'
for n in "${NEXT[@]}"; do printf '    %s\n' "$n"; done
if [ "${#WARNINGS[@]}" -gt 0 ]; then
    printf '  Needs attention:\n'
    for w in "${WARNINGS[@]}"; do printf '    - %s\n' "$w"; done
fi
exit "$BLOCKER"
