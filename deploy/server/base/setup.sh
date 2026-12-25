#!/usr/bin/env bash
# Copied from Fondasi server/setup.sh@fe88569 (D-490). SIGRAK's own copy: SIGRAK may adapt it; Fondasi is never changed.
# SIGRAK changes: Ubuntu 26.04 is the target (D-413), the next steps point to
# SIGRAK's own flow (no Fondasi checkout on the server), doc links point to docs/fondasi/ and
# docs/server/. Updates from Fondasi come in only as reviewed copies (docs/agent/fondasi-check.md).
# SIGRAK: CLOSE_SSH=1 closes the SSH port from outside once SSH through the tunnel is proven (D-496);
# on SIGRAK servers this is required: the public IPv4 takes no inbound traffic (D-512).
# SIGRAK: Cockpit's default hostname is konsol-$SERVER_NAME.$DOMAIN (D-425, D-512).
# SIGRAK: cloudflared gets CPUWeight=400 through a systemd drop-in, SIGRAK's CPU weight (D-671).
# SIGRAK: Docker's default-address-pools 172.24.0.0/14 in /24s, clear of SIGRAK's fixed subnets
# 172.31.230-253.0/24; Docker restarts while containers run only with RESTART_DOCKER=1 (D-681).
# SIGRAK: printed commands that need root start with sudo, since the admin works from an own account (RS-143).
#
# Preparation of an Ubuntu Server 26.04 for Docker app stacks (server layer A, Fondasi F-002, F-015).
# Config files written here are named "*sigrak-base*" (D-511), apart from layer B's "*-sigrak*" files.
# Run as root. Safe to run again (idempotent). docs/fondasi/server-playbook.md,
# docs/server/server-setup-flow.md (step A2).
#
#   sudo SERVER_NAME=sigrak-1 DOMAIN=example.sch.id ADMIN_USER=arumi bash setup.sh
#
# Variables (all optional):
#   SERVER_NAME          short label of this VPS (docs/fondasi/servers.md; default: the hostname), e.g. sigrak-1
#   DOMAIN               main domain; used for the Cockpit origin and the printed next steps
#   CONSOLE_HOST         Cockpit hostname (default konsol-$SERVER_NAME.$DOMAIN; SIGRAK: one level deep, D-425)
#   ADMIN_USER           sudo account to create for Cockpit (Cockpit refuses root); asks for
#                        its password when run in a terminal
#   SWAP_SIZE            swap file size when the server has no swap (default 2G; 0 = none)
#   KEEP_SSH_OPEN        auto (default) | 0 — see "Lock-out guards" (0 = do not add the SSH rule)
#   SSH_PASSWORD_LOGIN   auto (default) | keep — "keep" never touches sshd's password setting
#   ALLOW_PORTS          extra inbound TCP ports to keep open, e.g. "80 443" on a server that
#                        already serves something directly (check.sh prints the list)
#   FIREWALL             auto (default) | on | off — auto does not switch ufw on while other
#                        services listen publicly and are not in ALLOW_PORTS; on closes them
#   CLOSE_SSH            auto (default: keep what the last run chose) | 1 | 0 — SIGRAK (D-496):
#                        1 removes the public SSH allow rule, so SSH works only through
#                        Cloudflare Tunnel; 0 opens it again. See "Lock-out guards".
#   I_HAVE_TUNNEL_SSH    1 confirms SSH through the tunnel works when CLOSE_SSH=1 runs where no
#                        tunnel SSH session can be seen (Cockpit terminal); not needed in a tunnel
#                        SSH session, with sudo, or inside tmux while a tunnel SSH session is open
#   RESTART_DOCKER       0 (default) | 1 — SIGRAK (D-681): 1 restarts Docker while containers run
#                        when its settings wait for a restart (daemon.json changed, or the running
#                        Docker does not use the address pools yet). live-restore keeps containers
#                        running, but connections may drop for a few seconds: run it in a
#                        maintenance window, then check the apps (check-app). Without it, such a
#                        run only reloads Docker (live-restore) and prints the restart command.
#
# Fresh server or one already in use (F-002): run `bash check.sh` first. On a server that already
# has Docker, this script keeps Docker's packages (docker-ce or Ubuntu's docker.io; only snap is
# refused), merges its settings into an existing daemon.json, and never restarts Docker while
# containers run unless RESTART_DOCKER=1. Other public services are not cut off unless FIREWALL=on.
#
# What it does: base packages, unattended security updates (no automatic reboot), swap,
# journald and Docker log limits, Docker Engine + compose plugin (Docker's apt repository,
# live-restore; SIGRAK: address pools 172.24.0.0/14 in /24s merged into daemon.json, old file
# backed up, D-681), cloudflared (Cloudflare's apt repository; the tunnel token is added later;
# SIGRAK: CPUWeight=400 drop-in, D-671), Cockpit on 127.0.0.1:9090 only, firewall (deny
# incoming), /opt/apps with the port list.
#
# Lock-out guards (carried over from Fondasi's first servers) — the server has no provider console, so losing SSH means
# losing the server:
# - Every port sshd listens on (22 or the provider's custom port) stays open in the firewall for
#   good: with no provider console, direct SSH with a key is the last way in when the
#   tunnel is down. The port of the SSH session running this script is always kept open too.
# - SIGRAK (D-496): the production VPS has one public IPv4 and a provider VNC console, so the SSH
#   port may be closed from outside with CLOSE_SSH=1. It is closed only while cloudflared runs and
#   only from an SSH session that came through the tunnel (client 127.0.0.1), or with
#   I_HAVE_TUNNEL_SSH=1 from a non-SSH terminal (Cockpit). A direct SSH session is refused. After
#   closing, a timer opens the port again after 15 minutes unless the owner stops it from a new
#   tunnel session (sigrak-ssh-reopen.timer). Later runs keep the choice (marker ssh_public=);
#   CLOSE_SSH=0 opens it again. Emergency way in: the provider's VNC console, `ufw allow 22/tcp`.
# - Password login is switched off only when root or a sudo user has an SSH key and the SSH
#   session running this script signed in with a key (checked in sshd's log), and only through
#   a drop-in that sshd validates first (`sshd -t`); otherwise it is left on.
# - Nothing here restarts sshd or changes the network configuration; NetworkManager is not
#   installed (Cockpit is installed without recommends).
set -Eeuo pipefail

DOMAIN="${DOMAIN:-}"
SERVER_NAME="${SERVER_NAME:-$(hostname -s)}"
CONSOLE_HOST="${CONSOLE_HOST:-${DOMAIN:+konsol-$SERVER_NAME.$DOMAIN}}"
ADMIN_USER="${ADMIN_USER:-}"
SWAP_SIZE="${SWAP_SIZE:-2G}"
KEEP_SSH_OPEN="${KEEP_SSH_OPEN:-auto}"
SSH_PASSWORD_LOGIN="${SSH_PASSWORD_LOGIN:-auto}"
ALLOW_PORTS="${ALLOW_PORTS:-}"
FIREWALL="${FIREWALL:-auto}"
CLOSE_SSH="${CLOSE_SSH:-auto}"
I_HAVE_TUNNEL_SSH="${I_HAVE_TUNNEL_SSH:-0}"
RESTART_DOCKER="${RESTART_DOCKER:-0}"
APPS_DIR=/opt/apps
SETUP_VERSION=2

step() { printf '\n== %s\n' "$*"; }
say()  { printf '   %s\n' "$*"; }
warn() { printf '   WARNING: %s\n' "$*" >&2; NOTES+=("$*"); }
NOTES=()

[ "$(id -u)" -eq 0 ] || { echo "Run as root (sudo bash setup.sh)." >&2; exit 1; }
# shellcheck disable=SC1091
. /etc/os-release
# SIGRAK servers run Ubuntu 26.04 LTS (D-413). 24.04 still works (the steps are the same), so it is
# accepted with a note; anything else gets a warning and the script continues.
SUPPORTED_UBUNTU="26.04"
if [ "${ID:-}" = ubuntu ] && [ "${VERSION_ID:-}" = 24.04 ]; then
    warn "Ubuntu 24.04: works, but SIGRAK servers run Ubuntu ${SUPPORTED_UBUNTU} (D-413). Continuing."
elif [ "${ID:-}" != ubuntu ] || [ "${VERSION_ID:-}" != "$SUPPORTED_UBUNTU" ]; then
    warn "Written for Ubuntu ${SUPPORTED_UBUNTU}; this is ${PRETTY_NAME:-unknown}. Continuing."
fi
CODENAME="${UBUNTU_CODENAME:-${VERSION_CODENAME:-resolute}}"
ARCH="$(dpkg --print-architecture)"
export DEBIAN_FRONTEND=noninteractive

virt="$(systemd-detect-virt 2>/dev/null || true)"
case "$virt" in
    lxc|lxc-libvirt|openvz)
        warn "This server is a '$virt' container: Docker, swap and the firewall may not work here." ;;
esac

# A fresh server runs unattended-upgrades soon after boot and holds the dpkg lock; wait for it
# instead of failing (never kill it: an interrupted dpkg leaves packages half-installed).
wait_for_apt() {
    local waited=0
    # Match the worker (/usr/bin/unattended-upgrade), not the always-running
    # unattended-upgrade-shutdown service, whose process name is also "unattended-upgr".
    while pgrep -f 'bin/unattended-upgrade( |$)' >/dev/null || pgrep -x apt-get >/dev/null \
        || pgrep -x apt >/dev/null || pgrep -x dpkg >/dev/null; do
        [ "$waited" -eq 0 ] && say "Another package job is running (automatic updates?); waiting for it to finish..."
        waited=$((waited + 10))
        [ "$waited" -ge 1800 ] && { echo "Package manager still busy after 30 minutes; try again later." >&2; exit 1; }
        sleep 10
    done
}
apt_get() { wait_for_apt; apt-get -o DPkg::Lock::Timeout=600 "$@"; }

# ---------------------------------------------------------------------------------------
step "Base packages"
apt_get update -q
apt_get install -y -q --no-install-recommends \
    ca-certificates curl gnupg git openssl ufw unattended-upgrades apt-transport-https \
    rsync less nano htop jq cron restic
timedatectl set-timezone Asia/Jakarta 2>/dev/null || true

step "Security updates (automatic, no automatic reboot)"
cat > /etc/apt/apt.conf.d/20auto-upgrades <<'APT'
APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Unattended-Upgrade "1";
APT::Periodic::AutocleanInterval "7";
APT
cat > /etc/apt/apt.conf.d/52sigrak-base-unattended-upgrades <<'APT'
// Security updates only (the Ubuntu default origins); reboots are done by hand.
Unattended-Upgrade::Automatic-Reboot "false";
Unattended-Upgrade::Remove-Unused-Dependencies "true";
APT
systemctl enable --now unattended-upgrades >/dev/null 2>&1 || true
say "On; check /var/run/reboot-required now and then and reboot in a quiet hour."

step "Swap"
if [ -n "$(swapon --show --noheadings 2>/dev/null)" ]; then
    say "Swap already present: $(swapon --show --noheadings | awk '{print $1 " " $3}' | tr '\n' ' ')"
elif [ "$SWAP_SIZE" = 0 ]; then
    say "Skipped (SWAP_SIZE=0)."
else
    if { fallocate -l "$SWAP_SIZE" /swapfile 2>/dev/null || dd if=/dev/zero of=/swapfile bs=1M count=2048 status=none; } \
        && chmod 600 /swapfile && mkswap /swapfile >/dev/null && swapon /swapfile; then
        grep -q '^/swapfile ' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
        say "Swap file /swapfile ($SWAP_SIZE) on."
    else
        swapoff /swapfile 2>/dev/null || true
        rm -f /swapfile
        warn "Could not create swap (not supported on this virtualisation?)."
    fi
fi
printf 'vm.swappiness = 10\n' > /etc/sysctl.d/60-sigrak-base.conf
sysctl -q -p /etc/sysctl.d/60-sigrak-base.conf 2>/dev/null || true

step "Log limits"
mkdir -p /etc/systemd/journald.conf.d
printf '[Journal]\nSystemMaxUse=500M\n' > /etc/systemd/journald.conf.d/60-sigrak-base.conf
systemctl restart systemd-journald || true
say "journald: 500 MB; Docker: 10 MB × 5 files per container (below)."

# ---------------------------------------------------------------------------------------
step "Docker Engine"
pkg_installed() { dpkg-query -W -f='${Status}' "$1" 2>/dev/null | grep -q 'ok installed'; }
DOCKER_OK=1
if command -v snap >/dev/null && snap list docker >/dev/null 2>&1; then
    # Two Docker engines on one host fight over the socket and iptables; moving containers is a
    # decision for the developer (docs/fondasi/server-playbook.md, "Docker from snap").
    DOCKER_OK=0
    warn "Docker from snap is installed: Docker steps skipped. Move its containers, 'sudo snap remove docker', then run this again."
elif pkg_installed docker-ce; then
    say "Docker's own packages (docker-ce) are installed; adding any missing plugin."
    pkg_installed docker-compose-plugin || apt_get install -y -q docker-compose-plugin
    pkg_installed docker-buildx-plugin || apt_get install -y -q docker-buildx-plugin
elif pkg_installed docker.io; then
    # Keep Ubuntu's engine (replacing it would stop every running container); add Compose v2 and
    # Buildx from Ubuntu too, so `docker compose` and BuildKit builds work.
    say "Ubuntu's docker.io is installed; keeping it."
    docker compose version >/dev/null 2>&1 || apt_get install -y -q docker-compose-v2
    docker buildx version >/dev/null 2>&1 || apt_get install -y -q docker-buildx
elif command -v docker >/dev/null; then
    DOCKER_OK=0
    warn "A 'docker' command exists that apt did not install ($(command -v docker)): Docker steps skipped. Check it by hand."
else
    install -m 0755 -d /etc/apt/keyrings
    curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
    chmod a+r /etc/apt/keyrings/docker.asc
    echo "deb [arch=$ARCH signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $CODENAME stable" \
        > /etc/apt/sources.list.d/docker.list
    apt_get update -q
    apt_get install -y -q docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
fi

if [ "$DOCKER_OK" = 1 ]; then
    # Merge our settings into daemon.json instead of replacing it: keys set by others stay.
    # live-restore keeps containers running while Docker itself restarts; log limits apply to the
    # default json-file driver only (another log driver chosen on purpose is left alone).
    # SIGRAK (D-681): default-address-pools gives every network created without a fixed subnet
    # (SIGRAK's and other apps') a /24 from 172.24.0.0/14, so none can take a range that covers
    # SIGRAK's fixed subnets 172.31.230-253.0/24 (Docker's own pools reach 172.31.0.0/16). An
    # existing value is replaced. Networks that exist keep their range until they are recreated;
    # check.sh flags the ones that overlap.
    mkdir -p /etc/docker
    DJ=/etc/docker/daemon.json
    POOLS='[{"base":"172.24.0.0/14","size":24}]'
    current='{}'
    [ ! -s "$DJ" ] || current="$(cat "$DJ")"
    [ -n "${current//[[:space:]]/}" ] || current='{}'
    DJ_VALID=1
    DJ_CHANGED=0
    if ! wanted="$(jq -S -s --argjson pools "$POOLS" '
            if length == 1 and (.[0] | type) == "object" then .[0] else error("not one JSON object") end
            | ."live-restore" = true
            | ."default-address-pools" = $pools
            | if (."log-driver" // "json-file") == "json-file" then
                ."log-driver" = "json-file"
                | ."log-opts" = ({"max-size": "10m", "max-file": "5"} + (."log-opts" // {}))
              else . end' <<< "$current" 2>/dev/null)"; then
        DJ_VALID=0
        warn "$DJ is not valid JSON; left as it is. Fix it, then run this again."
    elif [ "$(jq -S . <<< "$current")" != "$wanted" ]; then
        what="daemon.json written"
        if [ -f "$DJ" ]; then
            cp -p "$DJ" "$DJ.bak-$(date +%Y%m%d%H%M%S)"
            what="daemon.json updated (old file kept as $DJ.bak-<date>)"
        fi
        printf '%s\n' "$wanted" > "$DJ"
        DJ_CHANGED=1
    fi

    # Do Docker's settings wait for a restart? Yes when the file changed; also when it did not
    # change but the running Docker reports other address pools (`docker info` shows the pools
    # the daemon started with; a reload does not change them). Empty LIVE_POOLS = cannot tell
    # (a client without the field): then only a changed file counts. Only the IPv4 pools are
    # compared, so an IPv6 pool Docker may report as well does not ask for a restart every run.
    DOCKER_ACTIVE=0
    LIVE_POOLS=""
    if systemctl is-active --quiet docker 2>/dev/null; then
        DOCKER_ACTIVE=1
        LIVE_POOLS="$( { docker info --format '{{json .DefaultAddressPools}}' 2>/dev/null || true; } \
            | jq -c '[.[]? | {base: .Base, size: .Size} | select((.base // "") | contains(":") | not)]' 2>/dev/null || true)"
    fi
    PENDING=0
    if [ "$DJ_CHANGED" = 1 ]; then
        PENDING=1
    elif [ "$DJ_VALID" = 1 ] && [ -n "$LIVE_POOLS" ] && [ "$LIVE_POOLS" != "$(jq -c . <<< "$POOLS")" ]; then
        PENDING=1
        what="daemon.json has the address pools, but the running Docker does not use them yet"
    elif [ "$DJ_VALID" = 1 ]; then
        say "daemon.json already has live-restore, log limits and the address pools (D-681)."
        if [ "$DOCKER_ACTIVE" = 1 ] && [ -z "$LIVE_POOLS" ] && [ "$RESTART_DOCKER" = 1 ]; then
            warn "RESTART_DOCKER=1: this Docker does not report its address pools, so it was not restarted. If it has not been restarted since daemon.json changed: sudo systemctl restart docker"
        fi
    fi
    if [ "$PENDING" = 1 ]; then
        running="$( { docker ps -q 2>/dev/null || true; } | wc -l)"
        rerun="sudo RESTART_DOCKER=1 SERVER_NAME=$SERVER_NAME DOMAIN=${DOMAIN:-<domain>} bash $(readlink -f "${BASH_SOURCE[0]}")"
        if [ "$DOCKER_ACTIVE" = 0 ]; then
            say "$what; Docker starts below."
        elif [ "$running" -eq 0 ]; then
            systemctl restart docker 2>/dev/null || warn "Docker did not restart; check: sudo journalctl -u docker"
            say "$what; Docker restarted (no container was running)."
        elif [ "$RESTART_DOCKER" = 1 ]; then
            say "$what; RESTART_DOCKER=1, so Docker restarts now ($running containers keep running through live-restore)."
            if systemctl restart docker 2>/dev/null; then
                say "Docker restarted; the address pools and log limits apply now."
                say "Connections may have dropped for a few seconds. Check the apps now: sudo $APPS_DIR/sigrak/check-app"
            else
                warn "Docker did not restart; check: sudo journalctl -u docker"
            fi
        else
            # SIGHUP applies live-restore without touching containers; the address pools and the
            # log settings wait for the next Docker restart (D-681: only with RESTART_DOCKER=1).
            [ "$DJ_CHANGED" = 0 ] || systemctl reload docker 2>/dev/null || true
            say "$what; $running containers run, so Docker was not restarted."
            warn "Docker's address pools (D-681) and log limits wait for a Docker restart. In a maintenance window run: $rerun   (or: sudo systemctl restart docker), then: sudo $APPS_DIR/sigrak/check-app. live-restore keeps containers running, but connections may drop for a few seconds."
        fi
    fi
    systemctl enable --now docker >/dev/null 2>&1 || true
    say "$(docker --version 2>/dev/null || echo 'docker not available'); $(docker compose version 2>/dev/null || true)"
fi

step "cloudflared (Cloudflare Tunnel)"
if ! command -v cloudflared >/dev/null; then
    install -d -m 0755 /usr/share/keyrings
    curl -fsSL https://pkg.cloudflare.com/cloudflare-public-v2.gpg -o /usr/share/keyrings/cloudflare-public-v2.gpg
    echo "deb [signed-by=/usr/share/keyrings/cloudflare-public-v2.gpg] https://pkg.cloudflare.com/cloudflared any main" \
        > /etc/apt/sources.list.d/cloudflared.list
    apt_get update -q
    apt_get install -y -q cloudflared
fi
if systemctl is-active --quiet cloudflared 2>/dev/null; then
    say "cloudflared is running."
else
    say "Installed; the tunnel is connected later with 'sudo cloudflared service install <token>'."
fi

step "cloudflared CPU weight (SIGRAK first, D-671)"
# cloudflared carries every request to SIGRAK, so under CPU contention it gets the weight of
# SIGRAK's containers (cpu.weight 400; units and containers without a setting have 100). No cap:
# idle cores stay free for everyone. A drop-in, so it also holds for the unit that
# 'cloudflared service install' writes later. A running cloudflared gets it at once through
# set-property --runtime, never through a restart (SSH may be running through the tunnel).
cf_dropin_dir=/etc/systemd/system/cloudflared.service.d
cf_dropin="$cf_dropin_dir/60-sigrak-base-cpu.conf"
cf_want=$'# SIGRAK (D-671), written by deploy/server/base/setup.sh.\n[Service]\nCPUWeight=400\n'
if printf '%s' "$cf_want" | cmp -s - "$cf_dropin" 2>/dev/null; then
    say "CPUWeight=400 already set ($cf_dropin)."
else
    mkdir -p "$cf_dropin_dir"
    printf '%s' "$cf_want" > "$cf_dropin"
    systemctl daemon-reload
    say "CPUWeight=400 set ($cf_dropin)."
fi
if systemctl is-active --quiet cloudflared 2>/dev/null; then
    cf_cgroup="$(systemctl show -p ControlGroup --value cloudflared 2>/dev/null || true)"
    if [ -n "$cf_cgroup" ] && [ "$(cat "/sys/fs/cgroup${cf_cgroup}/cpu.weight" 2>/dev/null)" = 400 ]; then
        say "The running cloudflared has cpu.weight 400."
    elif systemctl set-property --runtime cloudflared.service CPUWeight=400; then
        say "cpu.weight 400 applied to the running cloudflared (no restart)."
    else
        warn "cloudflared's CPU weight was not applied now; it takes effect at its next start."
    fi
fi

step "Cockpit (browser console on 127.0.0.1:9090, reached through the tunnel)"
apt_get install -y -q --no-install-recommends cockpit-ws cockpit-system cockpit-bridge
mkdir -p /etc/systemd/system/cockpit.socket.d /etc/cockpit
cat > /etc/systemd/system/cockpit.socket.d/listen.conf <<'UNIT'
[Socket]
ListenStream=
ListenStream=127.0.0.1:9090
FreeBind=yes
UNIT
{
    echo '[WebService]'
    if [ -n "$CONSOLE_HOST" ]; then echo "Origins = https://$CONSOLE_HOST wss://$CONSOLE_HOST"; fi
    echo 'ProtocolHeader = X-Forwarded-Proto'
    echo 'AllowUnencrypted = true'
    echo
    echo '[Session]'
    echo 'IdleTimeout = 30'
} > /etc/cockpit/cockpit.conf
systemctl daemon-reload
systemctl enable cockpit.socket >/dev/null 2>&1 || true
systemctl restart cockpit.socket
say "Listening on 127.0.0.1:9090${CONSOLE_HOST:+ (origin https://$CONSOLE_HOST)}. Root cannot sign in to Cockpit."

if [ -n "$ADMIN_USER" ]; then
    step "Admin account '$ADMIN_USER' (sudo; for Cockpit and SSH)"
    if ! id "$ADMIN_USER" >/dev/null 2>&1; then
        adduser --disabled-password --gecos "" "$ADMIN_USER" >/dev/null
        say "Created."
    fi
    usermod -aG sudo "$ADMIN_USER"
    usermod -aG docker "$ADMIN_USER" 2>/dev/null || true
    admin_home="$(getent passwd "$ADMIN_USER" | cut -d: -f6)"
    if [ -s /root/.ssh/authorized_keys ] && [ ! -s "$admin_home/.ssh/authorized_keys" ]; then
        install -d -m 700 -o "$ADMIN_USER" -g "$ADMIN_USER" "$admin_home/.ssh"
        install -m 600 -o "$ADMIN_USER" -g "$ADMIN_USER" /root/.ssh/authorized_keys "$admin_home/.ssh/authorized_keys"
        say "Copied root's SSH keys."
    fi
    if passwd -S "$ADMIN_USER" | awk '{exit !($2 == "L" || $2 == "NP")}'; then
        if [ -t 0 ]; then
            say "Choose a password for $ADMIN_USER (Cockpit and sudo):"
            passwd "$ADMIN_USER" || warn "Password not set; run: passwd $ADMIN_USER"
        else
            warn "$ADMIN_USER has no password yet; run: passwd $ADMIN_USER"
        fi
    fi
fi

# ---------------------------------------------------------------------------------------
step "Firewall: deny incoming (traffic arrives through Cloudflare Tunnel)"
# Port(s) sshd listens on: ssh.socket (socket activation, Ubuntu 24.04 and later) or sshd's own config.
ssh_ports() {
    if systemctl is-active --quiet ssh.socket 2>/dev/null; then
        systemctl show -p Listen --value ssh.socket | grep -oE ':[0-9]+ ' | tr -d ': '
    else
        sshd -T 2>/dev/null | awk '$1 == "port" {print $2}'
    fi | sort -un
}
SSH_PORTS="$(ssh_ports | tr '\n' ' ' || true)"
SSH_PORTS="${SSH_PORTS% }"
SSH_PORTS="${SSH_PORTS:-22}"

# The SSH session running this script: "client_ip client_port server_ip server_port".
# SIGRAK (RS-42): sudo drops SSH_CONNECTION, so it is read from the first parent process that
# still has it. Inside tmux every shell inherits the value of whoever started tmux, which may be
# another session, so there the session is treated as unknown (IN_TMUX=1) rather than guessed.
parent_of() { sed 's/^.*) //' "/proc/$1/stat" 2>/dev/null | cut -d' ' -f2; }
IN_TMUX=0
p=$$
while [ -n "$p" ] && [ "$p" -gt 1 ] 2>/dev/null; do
    case "$(cat "/proc/$p/comm" 2>/dev/null || true)" in tmux*) IN_TMUX=1; break ;; esac
    p="$(parent_of "$p" || true)"
done
CALLER_SSH=""
if [ "$IN_TMUX" = 0 ]; then
    CALLER_SSH="${SSH_CONNECTION:-}"
    p=$$
    while [ -z "$CALLER_SSH" ] && [ -n "$p" ] && [ "$p" -gt 1 ] 2>/dev/null; do
        CALLER_SSH="$(tr '\0' '\n' < "/proc/$p/environ" 2>/dev/null | sed -n 's/^SSH_CONNECTION=//p' | head -n 1 || true)"
        p="$(parent_of "$p" || true)"
    done
fi
CURRENT_PORT=""
if [ -n "$CALLER_SSH" ]; then
    read -r client_ip _ _ server_port <<< "$CALLER_SSH"
    case "$client_ip" in
        127.0.0.1|::1) ;;  # came through the tunnel (cloudflared on this host)
        *) CURRENT_PORT="$server_port" ;;
    esac
fi

# SIGRAK (D-496, D-512): close the SSH port from outside only when SSH through the tunnel is proven:
# this run comes through the tunnel, or (when sudo or tmux hide the session) an SSH session
# through the tunnel is open right now (sshd has a connection from cloudflared on 127.0.0.1).
VIA_TUNNEL=0
if [ -n "$CALLER_SSH" ]; then
    case "${CALLER_SSH%% *}" in 127.0.0.1|::1) VIA_TUNNEL=1 ;; esac
fi
TUNNEL_SSH_OPEN=0
for port in $SSH_PORTS; do
    if ss -Htn state established "( sport = :$port )" 2>/dev/null | awk '{print $NF}' | grep -qE '^(127\.0\.0\.1|\[::1\]|\[::ffff:127\.0\.0\.1\]):'; then
        TUNNEL_SSH_OPEN=1
    fi
done
TUNNEL_UP=0
systemctl is-active --quiet cloudflared 2>/dev/null && TUNNEL_UP=1
prev_ssh_public="$(sed -n 's/^ssh_public=//p' "$APPS_DIR/.server-setup" 2>/dev/null | tail -n 1 || true)"
CLOSE_NOW=0
case "$CLOSE_SSH" in
    1)
        if [ "$TUNNEL_UP" = 0 ]; then
            warn "CLOSE_SSH=1 refused: cloudflared is not running, so the tunnel cannot be the way in. SSH port left open."
        elif [ "$VIA_TUNNEL" = 1 ]; then
            CLOSE_NOW=1
        elif [ -n "$CALLER_SSH" ]; then
            warn "CLOSE_SSH=1 refused: this is a direct SSH session, so SSH through the tunnel is not proven. Sign in through ssh-<label>. (Cloudflare Access) and run this again from there."
        elif [ "$TUNNEL_SSH_OPEN" = 1 ]; then
            say "An SSH session through the tunnel is open right now$([ "$IN_TMUX" = 1 ] && echo ' (this run is inside tmux)'): SSH through the tunnel is proven."
            CLOSE_NOW=1
        elif [ "$I_HAVE_TUNNEL_SSH" = 1 ]; then
            CLOSE_NOW=1
        else
            warn "CLOSE_SSH=1 refused: no SSH session through the tunnel is open$([ "$IN_TMUX" = 1 ] && echo ' (this run is inside tmux)' || echo ' (Cockpit?)'). Sign in through ssh-<label>. first; or, if SSH through the tunnel already works, confirm with I_HAVE_TUNNEL_SSH=1."
        fi ;;
    0) ;;
    *)
        if [ "$prev_ssh_public" = closed ] && [ -n "$CALLER_SSH" ] && [ "$VIA_TUNNEL" = 0 ]; then
            warn "SSH was closed from outside earlier, but this session came in directly: the port stays open now. Close it again from a tunnel session: sudo CLOSE_SSH=1 bash setup.sh"
        elif [ "$prev_ssh_public" = closed ]; then
            CLOSE_NOW=1
            [ "$TUNNEL_UP" = 1 ] || warn "The SSH port stays closed from outside (chosen earlier) but cloudflared is not running: the provider's VNC console is the way in. CLOSE_SSH=0 opens it again."
        fi ;;
esac

OPEN_PORTS=""
if [ "$KEEP_SSH_OPEN" != 0 ] && [ "$CLOSE_NOW" = 0 ]; then
    OPEN_PORTS="$SSH_PORTS"
fi
if [ -n "$CURRENT_PORT" ] && [[ " $OPEN_PORTS " != *" $CURRENT_PORT "* ]]; then
    OPEN_PORTS="${OPEN_PORTS:+$OPEN_PORTS }$CURRENT_PORT"
fi

# Services that already listen on a public address (a server in use, F-002). Docker's published
# ports (docker-proxy) are left out: Docker's iptables rules bypass ufw, so ufw cannot close them.
public_ports() {
    ss -ltnpH 2>/dev/null | awk '{
        addr = $4; port = addr; sub(/.*:/, "", port)
        host = addr; sub(/:[^:]*$/, "", host)
        if (host ~ /^127\./ || host == "[::1]" || host ~ /^\[::ffff:127\./) next
        proc = "?"
        if (match($0, /users:\(\("[^"]+"/)) proc = substr($0, RSTART + 9, RLENGTH - 10)
        if (proc == "docker-proxy" || proc == "sshd" || proc == "systemd") next
        print port " " proc
    }' | sort -u -k1,1n
}
UNLISTED=""
while read -r port proc; do
    [ -n "$port" ] || continue
    [[ " $OPEN_PORTS $ALLOW_PORTS " == *" $port "* ]] && continue
    UNLISTED="${UNLISTED:+$UNLISTED }$port"
    say "Port $port ($proc) listens publicly and is not in ALLOW_PORTS."
done < <(public_ports)

ufw_active=0
ufw status 2>/dev/null | grep -q '^Status: active' && ufw_active=1
for port in $OPEN_PORTS; do
    ufw allow "$port/tcp" comment 'SSH (key-only), last way in when the tunnel is down' >/dev/null
done
for port in $ALLOW_PORTS; do
    ufw allow "$port/tcp" comment 'kept open on purpose (ALLOW_PORTS)' >/dev/null
done
if [ "$FIREWALL" = off ]; then
    say "Left as it is (FIREWALL=off); rules for SSH${ALLOW_PORTS:+ and $ALLOW_PORTS} are in place."
elif [ "$ufw_active" = 0 ] && [ -n "$UNLISTED" ] && [ "$FIREWALL" != on ]; then
    warn "ufw NOT switched on: port(s) $UNLISTED serve something today and would be cut off. Run again with ALLOW_PORTS=\"$UNLISTED\" to keep them, or FIREWALL=on to close them."
else
    ufw default deny incoming >/dev/null
    ufw default allow outgoing >/dev/null
    if ufw --force enable >/dev/null; then
        say "Open: SSH ${OPEN_PORTS:-none}${ALLOW_PORTS:+; also $ALLOW_PORTS}."
        [ -z "$UNLISTED" ] || say "Closed from outside: $UNLISTED."
    else
        warn "ufw could not be enabled (virtualisation?); the server has no host firewall."
    fi
fi
SSH_PUBLIC=open
if [ "$CLOSE_NOW" = 1 ]; then
    removed=""
    for port in $SSH_PORTS; do
        [[ " $ALLOW_PORTS " == *" $port "* ]] && continue
        for spec in "$port/tcp" "$port"; do
            ufw delete allow "$spec" >/dev/null 2>&1 && removed="${removed:+$removed }$spec"
        done
    done
    ufw status 2>/dev/null | grep -qE '^OpenSSH[[:space:]]+ALLOW' && ufw delete allow OpenSSH >/dev/null 2>&1 && removed="${removed:+$removed }OpenSSH"
    SSH_PUBLIC=closed
    if ! ufw status 2>/dev/null | grep -q '^Status: active'; then
        warn "The SSH allow rule is gone, but ufw is not active, so port(s) $SSH_PORTS still answer from outside."
    elif [ -n "$removed" ]; then
        say "SSH closed from outside (removed: $removed). Sessions already open stay open; SSH now works only through the tunnel."
        if [ "$CLOSE_SSH" = 1 ] && command -v systemd-run >/dev/null; then
            systemctl stop sigrak-ssh-reopen.timer >/dev/null 2>&1 || true
            reopen="$(for p in $SSH_PORTS; do printf 'ufw allow %s/tcp; ' "$p"; done)"
            if systemd-run --quiet --collect --on-active=15min --unit=sigrak-ssh-reopen /bin/sh -c "$reopen" 2>/dev/null; then
                say "Safety: the port opens again in 15 minutes. Open a NEW SSH session through the tunnel now;"
                say "when it works, keep the port closed with: sudo systemctl stop sigrak-ssh-reopen.timer"
            fi
        fi
    else
        say "SSH is closed from outside (no public SSH rule); SSH works only through the tunnel."
    fi
    say "Emergency way in: the provider's VNC console, then: sudo ufw allow ${SSH_PORTS%% *}/tcp   (or sudo CLOSE_SSH=0 bash setup.sh)"
fi
say "Docker stacks publish on 127.0.0.1 only, so Docker's own iptables rules open nothing publicly."
if command -v docker >/dev/null; then
    pub="$(docker ps --format '{{.Names}} {{.Ports}}' 2>/dev/null | grep -E '(0\.0\.0\.0|\[?::\]?):[0-9]+->' | awk '{print $1}' | tr '\n' ' ' || true)"
    [ -z "$pub" ] || warn "Container(s) $pub publish a port on all addresses: Docker bypasses ufw, so those ports are open to the internet. Publish them on 127.0.0.1 and route them through the tunnel."
fi

step "SSH password login"
# A key line starts with its type; lines with options (a provider's command="..." stub) do not count.
has_admin_key() {
    local user home
    for user in root $(getent group sudo | cut -d: -f4 | tr ',' ' '); do
        home="$(getent passwd "$user" | cut -d: -f6)"
        [ -n "$home" ] && grep -qsE '^(ssh-|ecdsa-|sk-)' "$home/.ssh/authorized_keys" && return 0
    done
    return 1
}
# 0 = the SSH session running this script signed in with a key, 1 = with a password,
# 2 = unknown (not an SSH session, or sshd's log is not readable).
session_used_key() {
    local cip cport
    [ -n "$CALLER_SSH" ] || return 2
    read -r cip cport _ <<< "$CALLER_SSH"
    local pattern="Accepted [a-z-]+ for [^ ]+ from $cip port $cport "
    local log
    log="$( { journalctl -u ssh -u ssh.service --since '-3 days' --no-pager -o cat 2>/dev/null; cat /var/log/auth.log 2>/dev/null; } \
        | grep -E "$pattern" | tail -n 1 || true)"
    [ -n "$log" ] || return 2
    case "$log" in *"Accepted publickey"*) return 0 ;; *) return 1 ;; esac
}
# Drop-in named 00-* so it wins over 50-cloud-init.conf (sshd keeps the first value it reads).
SSHD_DROPIN=/etc/ssh/sshd_config.d/00-sigrak-base.conf
if [ "$SSH_PASSWORD_LOGIN" = keep ]; then
    say "Left as it is (SSH_PASSWORD_LOGIN=keep)."
elif has_admin_key && { session_used_key; rc=$?; [ "$rc" != 1 ]; }; then
    printf 'PasswordAuthentication no\nKbdInteractiveAuthentication no\n' > "$SSHD_DROPIN"
    if sshd -t 2>/dev/null; then
        systemctl reload ssh 2>/dev/null || true
        say "Off ($SSHD_DROPIN). Sessions already open stay open."
    else
        rm -f "$SSHD_DROPIN"
        warn "sshd rejected $SSHD_DROPIN; removed it, SSH settings unchanged."
    fi
elif has_admin_key; then
    warn "This SSH session signed in with a password, so the key is not proven yet: password login left ON. Sign in once with your key, then run this again."
else
    warn "Neither root nor a sudo user has an SSH key: password login left ON. Add a key, then run this again."
fi

step "App folder $APPS_DIR"
install -d -m 0755 "$APPS_DIR"
if [ ! -f "$APPS_DIR/PORTS" ]; then
    printf '# Local ports taken by app stacks on this server: <port> <name>\n' > "$APPS_DIR/PORTS"
    chmod 0644 "$APPS_DIR/PORTS"
fi
say "Each app lives in $APPS_DIR/<app>/ and takes a port from $APPS_DIR/PORTS (127.0.0.1 only)."
# Marker read by check.sh: this server has been prepared (and with which domain).
cat > "$APPS_DIR/.server-setup" <<MARK
# Written by deploy/server/base/setup.sh; read by check.sh (F-002).
version=$SETUP_VERSION
server=$SERVER_NAME
last_run=$(date -Iseconds)
domain=$DOMAIN
allow_ports=$ALLOW_PORTS
ssh_public=$SSH_PUBLIC
MARK

# ---------------------------------------------------------------------------------------
D="${DOMAIN:-<domain>}"
SSH_HOST="ssh-$SERVER_NAME.$D"
KONSOL_HOST="${CONSOLE_HOST:-konsol-$SERVER_NAME.$D}"
SSH_PORT_FIRST="${SSH_PORTS%% *}"
cat <<NEXT

Done. Next steps (docs/server/server-setup-flow.md, steps A3-A5 and B):

 1. Cloudflare Zero Trust → Networks → Tunnels → Create a tunnel (cloudflared), then run the
    shown command here:  sudo cloudflared service install <token>
 2. Public hostnames of the tunnel (use 127.0.0.1, not localhost):
      $SSH_HOST  → ssh://127.0.0.1:$SSH_PORT_FIRST
      $KONSOL_HOST  → http://127.0.0.1:9090
    and each app's hostnames → http://127.0.0.1:<port from $APPS_DIR/PORTS>.
    Put $SSH_HOST and $KONSOL_HOST behind the Cloudflare Access application "Server sigrak".
 3. From your PC, test SSH through the tunnel (Bitvise: cloudflared access tcp --hostname $SSH_HOST
    --url 127.0.0.1:2222, then connect Bitvise to 127.0.0.1:2222) and Cockpit at https://$KONSOL_HOST.
NEXT
if [ -n "$OPEN_PORTS" ]; then
    echo "    The direct SSH port(s) $OPEN_PORTS stay open for now: the last way in if the tunnel is down."
    echo "    Make them key-only: add your public key to ~/.ssh/authorized_keys (root and ${ADMIN_USER:-your sudo user}), sign in"
    echo "    once with the key, then run this script again from that session to switch password login off."
    echo "    SIGRAK (D-496, D-512): the public IPv4 takes no inbound traffic, like a server behind NAT. Once SSH"
    echo "    through the tunnel works, close the port from outside. From an SSH session"
    echo "    through the tunnel: sudo CLOSE_SSH=1 bash setup.sh   (emergency way in: the provider's VNC console)."
elif [ "$SSH_PUBLIC" = closed ]; then
    echo "    The SSH port is closed from outside (D-496): SSH works only through the tunnel. Emergency way in:"
    echo "    the provider's VNC console, then: sudo ufw allow $SSH_PORT_FIRST/tcp   (or sudo CLOSE_SSH=0 bash setup.sh)."
fi
cat <<NEXT
 4. SIGRAK: clone the repository (read-only deploy key, alias github-sigrak) to $APPS_DIR/sigrak/src,
    then: sudo bash $APPS_DIR/sigrak/src/deploy/server/sigrak-setup.sh   (staging VPS: SIGRAK_ENV=staging; server-setup-flow.md, B).
    Other apps follow docs/fondasi/app-contract.md (folder $APPS_DIR/<app>, a line in $APPS_DIR/PORTS,
    127.0.0.1 only, a tunnel route in the Cloudflare dashboard).
 Lost? Run 'sudo bash $APPS_DIR/sigrak/src/deploy/server/base/check.sh' (before the clone: the uploaded
 check.sh): it shows where this server is and the next command.
NEXT
if [ "${#NOTES[@]}" -gt 0 ]; then
    echo
    echo "Warnings:"
    for n in "${NOTES[@]}"; do echo " - $n"; done
fi
