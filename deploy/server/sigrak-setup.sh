#!/usr/bin/env bash
#
# SIGRAK server layer B (D-416, docs/server/server-setup-flow.md B2). Runs
# after base/setup.sh (layer A, copied from Fondasi), on the main VPS (sigrak-1) and the standby
# (sigrak-2). Idempotent: a second run changes nothing and says so.
#
#   sudo bash /opt/apps/sigrak/src/deploy/server/sigrak-setup.sh
#   sudo DRY_RUN=1 bash .../sigrak-setup.sh        # only print what would change
#   sudo ADMIN_USER=arumi bash .../sigrak-setup.sh # also zsh + Neovim for that account
#
# What it does:
#   - /opt/apps/sigrak/{production,staging} with backups/ (0700), empty
#     pgBackRest and restic config folders, status/ and logs/nginx/, the
#     sigrak-ops project folder and the check-app link;
#   - PORTS lines: 8199 sigrak-production, 8198 sigrak-staging (free ports are
#     taken from the top, as docs/fondasi/app-contract.md says);
#   - stack.env per environment only when missing: mode 600, random secrets
#     from `openssl rand -hex 32`, never printed;
#   - tmux with /etc/tmux.conf (server label in the status bar), TMOUT and
#     HISTCONTROL for every login shell (D-418);
#   - btop, ncdu, jq, chrony, zram, needrestart (list only), Lynis with a
#     quarterly timer, auditd with focused rules (D-427), vm.overcommit_memory=1;
#   - CrowdSec as Compose project sigrak-crowdsec, the school IP allowlist
#     sync and the Cloudflare list sync as systemd timers (D-427, D-482);
#   - Ubuntu Pro stays a manual step: it prints the command (D-424).
#
# Settings (environment, all optional):
#   SERVER_LABEL     label in tmux and prompts (default: SERVER_NAME from base/setup.sh, else the hostname)
#   SERVER_ROLE      main | standby (default: standby when the label ends in -2)
#   PRODUCTION_HOST  app.sigrak.com     (third column of the PORTS line)
#   STAGING_DOMAIN   staging's own domain (D-487); fills APP_DOMAIN in staging's new
#                    stack.env and the PORTS line (default: empty, filled in by hand)
#   STAGING_HOST     app.<STAGING_DOMAIN> (empty: the PORTS line has no hostname)
#   ADMIN_USER       personal sudo account: zsh, Neovim, ~/.zshrc and init.lua when missing
#   CROWDSEC         auto (default: start it when Docker answers) | 0 (files and timers only)
#   DRY_RUN=1        change nothing, print what would change
#   NO_SYSTEMD=1     skip systemctl, sysctl, auditd loading and Docker (containers, tests);
#                    set automatically when systemd is not running
#   APPS_DIR         /opt/apps (tests only)
#   SIGRAK_SRC       the repository checkout (default: two folders above this script)
set -Eeuo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SRC="${SIGRAK_SRC:-$(cd "${SCRIPT_DIR}/../.." && pwd)}"
FILES="${SRC}/deploy/server/files"
APPS_DIR="${APPS_DIR:-/opt/apps}"
ROOT="${APPS_DIR}/sigrak"
PORTS_FILE="${APPS_DIR}/PORTS"
DRY_RUN="${DRY_RUN:-0}"
NO_SYSTEMD="${NO_SYSTEMD:-0}"
CROWDSEC="${CROWDSEC:-auto}"
PRODUCTION_HOST="${PRODUCTION_HOST:-app.sigrak.com}"
STAGING_DOMAIN="${STAGING_DOMAIN:-}"
STAGING_HOST="${STAGING_HOST:-${STAGING_DOMAIN:+app.${STAGING_DOMAIN}}}"
ADMIN_USER="${ADMIN_USER:-}"
SETUP_VERSION=1
# Secrets generated into a new stack.env (when the key is present and empty),
# plus every key whose line is preceded by a "# @generated" comment.
SECRET_KEYS="APP_KEY DB_PASSWORD DB_APP_PASSWORD POSTGRES_PASSWORD REDIS_PASSWORD REDIS_CACHE_PASSWORD"
PACKAGES="tmux btop ncdu jq chrony systemd-zram-generator needrestart lynis auditd openssl python3 curl logrotate"
NGINX_UID=101 # the nginx user in the official nginx images

CHANGES=0
NOTES=()
SECRETS_MADE=()
UNITS_CHANGED=0

step() { printf '\n== %s\n' "$*"; }
say() { printf '   %s\n' "$*"; }
warn() {
    printf '   WARNING: %s\n' "$*" >&2
    NOTES+=("$*")
}
changed() {
    CHANGES=$((CHANGES + 1))
    if [[ "$DRY_RUN" == 1 ]]; then say "would: $*"; else say "$*"; fi
}
dry() { [[ "$DRY_RUN" == 1 ]]; }
systemd_on() { [[ "$NO_SYSTEMD" != 1 ]]; }

[[ "$(id -u)" -eq 0 ]] || {
    echo "Run as root (sudo bash sigrak-setup.sh)." >&2
    exit 1
}
if [[ "$NO_SYSTEMD" != 1 && ! -d /run/systemd/system ]]; then
    NO_SYSTEMD=1
    NOTES+=("systemd is not running here: services, timers, sysctl, auditd and Docker were skipped (NO_SYSTEMD=1).")
fi
[[ -d "$FILES" ]] || {
    echo "Missing ${FILES}: run this from the SIGRAK checkout (SIGRAK_SRC)." >&2
    exit 1
}
if [[ ! -f "$PORTS_FILE" ]]; then
    echo "${PORTS_FILE} not found: run deploy/server/base/setup.sh first (docs/server/server-setup-flow.md, step A2)." >&2
    exit 1
fi
# shellcheck disable=SC1091
. /etc/os-release
if [[ "${ID:-}" != ubuntu || "${VERSION_ID:-}" != 26.04 ]]; then
    warn "Written for Ubuntu 26.04; this is ${PRETTY_NAME:-unknown}. Continuing."
fi
export DEBIAN_FRONTEND=noninteractive

SERVER_LABEL="${SERVER_LABEL:-$(sed -n 's/^server=//p' "${APPS_DIR}/.server-setup" 2>/dev/null | tail -n 1)}"
SERVER_LABEL="${SERVER_LABEL:-$(hostname -s)}"
case "$SERVER_LABEL" in *-2) default_role=standby ;; *) default_role=main ;; esac
SERVER_ROLE="${SERVER_ROLE:-$default_role}"
case "$SERVER_ROLE" in
    main) tmux_style="bg=red,fg=white" ;;
    standby) tmux_style="bg=yellow,fg=black" ;;
    *)
        echo "SERVER_ROLE must be main or standby." >&2
        exit 1
        ;;
esac

# ------------------------------------------------------------------ helpers

# mode_owner <path> <owner:group>: "mode owner:group" of <path>, with numeric
# IDs when <owner:group> is numeric (an ID without a name shows as UNKNOWN).
mode_owner() {
    if [[ "$2" =~ ^[0-9]+:[0-9]+$ ]]; then stat -c '%a %u:%g' "$1"; else stat -c '%a %U:%G' "$1"; fi
}

# put_file <source> <destination> <mode> [owner:group]: installs only when the
# content, mode or owner differs. Returns 0 when it changed something.
put_file() {
    local src="$1" dest="$2" mode="$3" owner="${4:-root:root}"
    if [[ -f "$dest" ]] && cmp -s "$src" "$dest" \
        && [[ "$(mode_owner "$dest" "$owner")" == "${mode#0} ${owner}" ]]; then
        return 1
    fi
    if ! dry; then
        install -D -m "$mode" -o "${owner%:*}" -g "${owner#*:}" "$src" "$dest"
    fi
    changed "wrote ${dest}"
    return 0
}

# put_text <destination> <mode> [owner:group] < content
put_text() {
    local tmp rc=0
    tmp="$(mktemp)"
    cat >"$tmp"
    put_file "$tmp" "$@" || rc=$?
    rm -f "$tmp"
    return "$rc"
}

# ensure_dir <path> <mode> [owner:group]
ensure_dir() {
    local dir="$1" mode="$2" owner="${3:-root:root}"
    if [[ -d "$dir" && "$(mode_owner "$dir" "$owner")" == "${mode#0} ${owner}" ]]; then
        return 0
    fi
    if ! dry; then
        install -d -m "$mode" -o "${owner%:*}" -g "${owner#*:}" "$dir"
    fi
    changed "folder ${dir} (${mode#0}, ${owner})"
}

# ensure_link <target> <link>
ensure_link() {
    if [[ -L "$2" && "$(readlink "$2")" == "$1" ]]; then
        return 0
    fi
    if [[ -e "$2" && ! -L "$2" ]]; then
        warn "$2 exists and is not a link; left alone."
        return 0
    fi
    dry || ln -sfn "$1" "$2"
    changed "link $2 -> $1"
}

wait_for_apt() {
    local waited=0
    while pgrep -f 'bin/unattended-upgrade( |$)' >/dev/null || pgrep -x apt-get >/dev/null \
        || pgrep -x apt >/dev/null || pgrep -x dpkg >/dev/null; do
        [[ "$waited" -eq 0 ]] && say "Another package job is running; waiting for it to finish..."
        waited=$((waited + 10))
        if [[ "$waited" -ge 1800 ]]; then
            echo "Package manager still busy after 30 minutes; try again later." >&2
            exit 1
        fi
        sleep 10
    done
}

pkg_installed() { dpkg-query -W -f='${Status}' "$1" 2>/dev/null | grep -q 'ok installed'; }

# ensure_packages <pkg>...: installs the missing ones, without recommends.
ensure_packages() {
    local missing=() present=() p
    for p in "$@"; do
        if pkg_installed "$p"; then present+=("$p"); else missing+=("$p"); fi
    done
    [[ "${#present[@]}" -eq 0 ]] || say "Already installed: ${present[*]}"
    [[ "${#missing[@]}" -gt 0 ]] || return 0
    if ! dry; then
        wait_for_apt
        apt-get -o DPkg::Lock::Timeout=600 update -q >/dev/null
        apt-get -o DPkg::Lock::Timeout=600 install -y -q --no-install-recommends "${missing[@]}" >/dev/null
    fi
    changed "installed ${missing[*]}"
}

# enable_unit <unit>: enable and start a service or timer when it is not yet.
enable_unit() {
    systemd_on || return 0
    if systemctl is-enabled --quiet "$1" 2>/dev/null && systemctl is-active --quiet "$1" 2>/dev/null; then
        return 0
    fi
    dry || systemctl enable --now "$1" >/dev/null 2>&1 || warn "Could not enable $1 (systemctl status $1)."
    changed "enabled and started $1"
}

reload_units() {
    if [[ "$UNITS_CHANGED" == 1 ]] && systemd_on && ! dry; then
        systemctl daemon-reload
    fi
    UNITS_CHANGED=0
}

# install_unit <file> -> /etc/systemd/system/<name>
install_unit() {
    if put_file "$1" "/etc/systemd/system/$(basename "$1")" 0644; then UNITS_CHANGED=1; fi
}

# port_for <name> <preferred>: the port already listed for <name>, else the
# first free one from <preferred> down to 8100.
port_for() {
    local name="$1" p="$2" listed
    listed="$(awk -v n="$name" '$2 == n {print $1; exit}' "$PORTS_FILE")"
    if [[ -n "$listed" ]]; then
        echo "$listed"
        return 0
    fi
    while [[ "$p" -ge 8100 ]]; do
        if ! awk -v p="$p" '$1 == p {f = 1} END {exit !f}' "$PORTS_FILE" \
            && ! { command -v ss >/dev/null && ss -ltnH "sport = :$p" 2>/dev/null | grep -q .; }; then
            echo "$p"
            return 0
        fi
        p=$((p - 1))
    done
    return 1
}

# fill_secrets <file>: random hex secrets for SECRET_KEYS and "# @generated"
# keys that are present with an empty value; in a file made without the
# template the SECRET_KEYS are appended. Values never reach the screen or
# the command line of another process.
fill_secrets() {
    local file="$1" from_template="$2" key keys value
    # shellcheck disable=SC2086
    keys="$(printf '%s\n' $SECRET_KEYS | cat - <(awk '/^#[[:space:]]*@generated/ {getline; sub(/=.*/, ""); print}' "$file") \
        | awk 'NF && !seen[$0]++')"
    for key in $keys; do
        if grep -q "^${key}=" "$file"; then
            grep -q "^${key}=$" "$file" || continue
        elif [[ "$from_template" == 1 ]]; then
            continue
        else
            printf '%s=\n' "$key" >>"$file"
        fi
        value="$(openssl rand -hex 32)"
        SECRET_VALUE="$value" awk -v k="$key" \
            'index($0, k "=") == 1 && length($0) == length(k) + 1 {print k "=" ENVIRON["SECRET_VALUE"]; next} {print}' \
            "$file" >"${file}.new"
        cat "${file}.new" >"$file"
        rm -f "${file}.new"
        SECRETS_MADE+=("$key")
    done
}

# set_value <file> <key> <value>: sets an empty or missing key (never
# overwrites a value).
set_value() {
    if grep -q "^$2=" "$1"; then
        grep -q "^$2=$" "$1" || return 0
        sed -i "s|^$2=\$|$2=$3|" "$1"
    else
        printf '%s=%s\n' "$2" "$3" >>"$1"
    fi
}

# force_value <file> <key> <value>: sets the key, replacing a template value
# (only for a file being made, never for an existing stack.env).
force_value() {
    if grep -q "^$2=" "$1"; then
        KEY="$2" VALUE="$3" awk 'index($0, ENVIRON["KEY"] "=") == 1 {print ENVIRON["KEY"] "=" ENVIRON["VALUE"]; next} {print}' \
            "$1" >"$1.new"
        cat "$1.new" >"$1"
        rm -f "$1.new"
    else
        printf '%s=%s\n' "$2" "$3" >>"$1"
    fi
}

# for_env <file> <env>: turns the template's production values into this
# environment's: APP_ENV, folders under ${ROOT}/<env>, the edge subnet
# contract (172.31.250.0/24 production, 172.31.251.0/24 staging), the backup
# prefix, and for staging its own domain (D-487) and no host-config backup.
for_env() {
    local file="$1" env="$2" net=250
    [[ "$env" == staging ]] && net=251
    sed -i -e "s|/opt/apps/sigrak/production|${ROOT}/${env}|g" \
        -e "s|172\.31\.250\.|172.31.${net}.|g" \
        -e "s|^\(BACKUP_S3_PREFIX\)=sigrak-production\$|\1=sigrak-${env}|" \
        -e "s|^\(BACKUP_COPY_S3_PREFIX\)=sigrak-production\$|\1=sigrak-${env}|" "$file"
    force_value "$file" APP_ENV "$env"
    if [[ "$env" == staging ]]; then
        grep -q '^APP_DOMAIN=' "$file" && force_value "$file" APP_DOMAIN "$STAGING_DOMAIN"
        grep -q '^BACKUP_RESTIC_HOST_PATHS=' "$file" && force_value "$file" BACKUP_RESTIC_HOST_PATHS 0
    fi
    return 0
}

# make_stack_env <env> <port>
make_stack_env() {
    local env="$1" port="$2" dest="${ROOT}/$1/stack.env" template="${SRC}/deploy/stack.env.example"
    local tmp from_template=0 before
    if [[ -e "$dest" ]]; then
        if [[ "$(stat -c '%a %U' "$dest")" != "600 root" ]]; then
            dry || {
                chmod 600 "$dest"
                chown root:root "$dest"
            }
            changed "mode 600 root on ${dest}"
        else
            say "${dest}: kept (an existing stack.env is never overwritten)"
        fi
        return 0
    fi
    tmp="$(umask 077 && mktemp)"
    if [[ -f "$template" ]]; then
        cat "$template" >"$tmp"
        from_template=1
        for_env "$tmp" "$env"
        force_value "$tmp" APP_PORT "$port"
    else
        cat >"$tmp" <<EOF
# SIGRAK ${env} — created by sigrak-setup.sh. Never in git, never in a chat.
# deploy/stack.env.example was not found in the checkout, so only the generated
# secrets and the port are here: add the other keys from that file.
EOF
    fi
    set_value "$tmp" APP_PORT "$port"
    before="${#SECRETS_MADE[@]}"
    fill_secrets "$tmp" "$from_template"
    if ! dry; then
        install -m 0600 -o root -g root "$tmp" "$dest"
    fi
    rm -f "$tmp"
    changed "created ${dest} (mode 600; random: ${SECRETS_MADE[*]:$before})"
}

# ------------------------------------------------------------------ steps

mode_text=""
if dry; then mode_text=", dry run"; fi
step "SIGRAK server layer B on ${SERVER_LABEL} (${SERVER_ROLE})${mode_text}"
say "Checkout: ${SRC}"

step "Packages"
admin_packages=()
[[ -z "$ADMIN_USER" ]] || admin_packages=(zsh zsh-autosuggestions zsh-syntax-highlighting neovim)
# shellcheck disable=SC2086
ensure_packages $PACKAGES "${admin_packages[@]}"
say "Ubuntu 26.04 server ships chrony (time sync, with NTS) and needrestart by default; tmux comes with ubuntu-server."

step "Folders under ${ROOT}"
ensure_dir "$ROOT" 0755
for env in production staging; do
    ensure_dir "${ROOT}/${env}" 0750
    ensure_dir "${ROOT}/${env}/backups" 0700
    ensure_dir "${ROOT}/${env}/pgbackrest" 0700
    ensure_dir "${ROOT}/${env}/restic" 0700
    ensure_dir "${ROOT}/${env}/status" 0750
    ensure_dir "${ROOT}/${env}/logs" 0750
    ensure_dir "${ROOT}/${env}/logs/nginx" 0750 "${NGINX_UID}:${NGINX_UID}"
done
ensure_dir "${ROOT}/ops" 0750
ensure_dir "${ROOT}/crowdsec" 0750
ensure_dir "${ROOT}/crowdsec/whitelists" 0755
if [[ ! -f "${ROOT}/crowdsec/whitelists/sigrak-sekolah.yaml" ]]; then
    # No school yet until the first sync, which overwrites it in place. Loopback
    # keeps the node valid: CrowdSec refuses a whitelist without any entry.
    put_text "${ROOT}/crowdsec/whitelists/sigrak-sekolah.yaml" 0644 <<'YAML' || true
# Generated by `node ace ip-allowlist:export` from the console (D-482). Do not edit by hand.
name: sigrak/sekolah-whitelist
description: "Public IPs of partner schools: never banned (D-479, D-482)"
whitelist:
  reason: "school NAT, many pupils behind one IP"
  ip:
    - "127.0.0.1"
  cidr: []
YAML
fi
if [[ -f "${SRC}/deploy/server/check-app" ]]; then
    ensure_link "${SRC}/deploy/server/check-app" "${ROOT}/check-app"
fi

step "Ports (${PORTS_FILE})"
declare -A PORT_OF=()
for pair in "production:8199:${PRODUCTION_HOST}" "staging:8198:${STAGING_HOST}"; do
    IFS=: read -r env preferred host <<<"$pair"
    name="sigrak-${env}"
    port="$(port_for "$name" "$preferred")" || {
        echo "No free port between 8100 and ${preferred} in ${PORTS_FILE}." >&2
        exit 1
    }
    PORT_OF[$env]="$port"
    if awk -v n="$name" '$2 == n {f = 1} END {exit !f}' "$PORTS_FILE"; then
        say "${port} ${name}: listed"
        continue
    fi
    [[ "$port" == "$preferred" ]] || warn "Port ${preferred} is taken; ${name} gets ${port} (APP_PORT in its stack.env)."
    dry || printf '%s %s%s\n' "$port" "$name" "${host:+ $host}" >>"$PORTS_FILE"
    changed "added '${port} ${name}${host:+ $host}'"
done

step "Settings and secrets (stack.env)"
for env in production staging; do
    make_stack_env "$env" "${PORT_OF[$env]}"
done
if [[ ! -e "${ROOT}/crowdsec/stack.env" ]]; then
    put_file "${SRC}/deploy/crowdsec/stack.env.example" "${ROOT}/crowdsec/stack.env" 0600 || true
fi

step "Terminal safety (D-418)"
put_text /etc/tmux.conf 0644 < <(sed -e "s|@LABEL@|${SERVER_LABEL}|g" -e "s|@ROLE@|${SERVER_ROLE}|g" \
    -e "s|@STYLE@|${tmux_style}|g" "${FILES}/etc/tmux.conf") || true
put_file "${FILES}/etc/profile.d/60-sigrak-shell.sh" /etc/profile.d/60-sigrak-shell.sh 0644 || true
say "tmux status bar: ${SERVER_LABEL} ${SERVER_ROLE}; TMOUT=900 outside tmux; HISTCONTROL=ignoreboth."

if [[ -n "$ADMIN_USER" ]]; then
    step "Shell for ${ADMIN_USER} (zsh, Neovim)"
    if ! home="$(getent passwd "$ADMIN_USER" | cut -d: -f6)" || [[ -z "$home" || ! -d "$home" ]]; then
        warn "Account ${ADMIN_USER} not found (base/setup.sh with ADMIN_USER creates it); skipped."
    else
        group="$(id -gn "$ADMIN_USER")"
        if [[ ! -e "${home}/.zshrc" ]]; then
            put_text "${home}/.zshrc" 0644 "${ADMIN_USER}:${group}" \
                < <(sed "s|@LABEL@|${SERVER_LABEL}|g" "${FILES}/home/zshrc") || true
        fi
        if [[ ! -e "${home}/.config/nvim/init.lua" ]]; then
            [[ -d "${home}/.config" ]] || ensure_dir "${home}/.config" 0755 "${ADMIN_USER}:${group}"
            [[ -d "${home}/.config/nvim" ]] || ensure_dir "${home}/.config/nvim" 0755 "${ADMIN_USER}:${group}"
            put_file "${FILES}/home/init.lua" "${home}/.config/nvim/init.lua" 0644 "${ADMIN_USER}:${group}" || true
        fi
        if [[ "$(getent passwd "$ADMIN_USER" | cut -d: -f7)" != /usr/bin/zsh ]]; then
            dry || chsh -s /usr/bin/zsh "$ADMIN_USER"
            changed "login shell of ${ADMIN_USER}: /usr/bin/zsh (root stays bash)"
        fi
    fi
fi

step "Memory: overcommit for Redis, zram"
if put_file "${FILES}/etc/sysctl.d/70-sigrak.conf" /etc/sysctl.d/70-sigrak.conf 0644; then
    if systemd_on && ! dry; then sysctl -q -p /etc/sysctl.d/70-sigrak.conf || warn "sysctl could not apply vm.overcommit_memory (applies after a reboot)."; fi
fi
if put_file "${FILES}/etc/systemd/zram-generator.conf" /etc/systemd/zram-generator.conf 0644; then
    UNITS_CHANGED=1
fi
reload_units
if systemd_on && ! grep -q '^/dev/zram0 ' /proc/swaps 2>/dev/null; then
    if dry; then
        changed "start zram swap (systemd-zram-setup@zram0)"
    elif systemctl start systemd-zram-setup@zram0.service 2>/dev/null && grep -q '^/dev/zram0 ' /proc/swaps; then
        changed "zram swap on ($(awk '$1 == "/dev/zram0" {printf "%d MB", $3 / 1024}' /proc/swaps))"
    else
        warn "zram swap did not start (no zram module in this kernel?); the swap file keeps working."
    fi
fi

step "Updates: needrestart lists, never restarts; logrotate for nginx logs"
put_file "${FILES}/etc/needrestart/conf.d/60-sigrak.conf" /etc/needrestart/conf.d/60-sigrak.conf 0644 || true
put_file "${FILES}/etc/logrotate.d/sigrak-nginx" /etc/logrotate.d/sigrak-nginx 0644 || true
if systemd_on; then
    if systemctl is-active --quiet chrony 2>/dev/null; then
        say "chrony: running"
    else
        enable_unit chrony.service
    fi
fi

step "auditd (D-427)"
audit_changed=0
put_file "${FILES}/etc/audit/rules.d/60-sigrak.rules" /etc/audit/rules.d/60-sigrak.rules 0640 && audit_changed=1
audit_local_rules() {
    echo "## Generated by sigrak-setup.sh: the sudo binary (sudo-rs on Ubuntu 26.04) and"
    echo "## the ~/.ssh folder of every account that has one. Run the setup again after adding an account."
    for bin in sudo su; do
        path="$(command -v "$bin" 2>/dev/null || true)"
        [[ -n "$path" ]] || continue
        echo "-w $(readlink -f "$path") -p x -k sigrak-sudo"
    done | sort -u
    getent passwd | awk -F: '$3 >= 1000 && $3 < 60000 {print $6}' | sort -u | while read -r home; do
        if [[ -d "${home}/.ssh" ]]; then echo "-w ${home}/.ssh/ -p wa -k sigrak-ssh-keys"; fi
    done
}
put_text /etc/audit/rules.d/61-sigrak-local.rules 0640 < <(audit_local_rules) && audit_changed=1
if systemd_on; then
    enable_unit auditd.service
    if [[ "$audit_changed" == 1 ]] && ! dry; then
        augenrules --load >/dev/null 2>&1 || warn "augenrules --load failed: check 'auditctl -l' and /etc/audit/rules.d/."
    fi
fi

step "Lynis, every quarter (D-427)"
put_file "${FILES}/usr/local/sbin/sigrak-lynis-audit" /usr/local/sbin/sigrak-lynis-audit 0755 || true
install_unit "${FILES}/etc/systemd/system/sigrak-lynis.service"
install_unit "${FILES}/etc/systemd/system/sigrak-lynis.timer"
reload_units
enable_unit sigrak-lynis.timer
say "Results: /var/log/sigrak/lynis/<date>/summary.txt (journalctl -t sigrak-lynis)."

step "CrowdSec, school allowlist, Cloudflare list (D-427, D-482)"
put_file "${SRC}/deploy/server/sigrak-ip-allowlist-sync.sh" /usr/local/sbin/sigrak-ip-allowlist-sync 0755 || true
put_file "${SRC}/deploy/crowdsec/sigrak-crowdsec-cloudflare-sync.sh" /usr/local/sbin/sigrak-crowdsec-cloudflare-sync 0755 || true
install_unit "${SRC}/deploy/server/sigrak-ip-allowlist-sync.service"
install_unit "${SRC}/deploy/server/sigrak-ip-allowlist-sync.timer"
install_unit "${SRC}/deploy/crowdsec/sigrak-crowdsec-cloudflare-sync.service"
install_unit "${SRC}/deploy/crowdsec/sigrak-crowdsec-cloudflare-sync.timer"
reload_units
enable_unit sigrak-ip-allowlist-sync.timer
enable_unit sigrak-crowdsec-cloudflare-sync.timer

crowdsec_dir="${SRC}/deploy/crowdsec"
if [[ "$CROWDSEC" == 0 ]] || ! systemd_on; then
    say "CrowdSec container not started (CROWDSEC=0 or NO_SYSTEMD=1)."
elif ! docker info >/dev/null 2>&1; then
    warn "Docker does not answer: CrowdSec not started (run this again when Docker is up)."
else
    config_hash="$(cat "${crowdsec_dir}/compose.yaml" "${crowdsec_dir}/profiles.yaml" \
        "${crowdsec_dir}/acquis.d/"*.yaml "${crowdsec_dir}/parsers/s01-parse/"*.yaml | sha256sum | cut -c1-16)"
    cid="$(docker ps -q --filter label=com.docker.compose.project=sigrak-crowdsec \
        --filter label=com.docker.compose.service=crowdsec --filter status=running | head -n 1)"
    running_hash=""
    [[ -z "$cid" ]] || running_hash="$(docker inspect -f '{{range .Config.Env}}{{println .}}{{end}}' "$cid" \
        | sed -n 's/^SIGRAK_CONFIG_HASH=//p')"
    if [[ -n "$cid" && "$running_hash" == "$config_hash" ]]; then
        say "sigrak-crowdsec: running, config unchanged"
    else
        if ! dry; then
            CROWDSEC_CONFIG_HASH="$config_hash" SIGRAK_APPS_DIR="$APPS_DIR" docker compose -p sigrak-crowdsec \
                -f "${crowdsec_dir}/compose.yaml" --env-file "${ROOT}/crowdsec/stack.env" \
                up -d --wait --wait-timeout 300 >/dev/null \
                || warn "CrowdSec did not become healthy: docker compose -p sigrak-crowdsec logs crowdsec"
        fi
        changed "started sigrak-crowdsec (config ${config_hash})"
    fi
fi

step "Ubuntu Pro (D-424): manual"
if command -v pro >/dev/null 2>&1 && pro status --format json 2>/dev/null \
    | python3 -I -c 'import json, sys; sys.exit(0 if json.load(sys.stdin).get("attached") else 1)' 2>/dev/null; then
    say "Attached."
else
    say "Not attached. With the token from the password manager (never in git or stack.env):"
    say "  sudo pro attach        # paste the token when asked"
    say "  sudo pro enable livepatch && pro status"
fi

# ------------------------------------------------------------------ summary
if [[ "$CHANGES" -gt 0 || ! -f "${ROOT}/.sigrak-setup" ]] && ! dry; then
    printf '# Written by deploy/server/sigrak-setup.sh; read by check-app.\nversion=%s\nserver=%s\nrole=%s\nlast_change=%s\n' \
        "$SETUP_VERSION" "$SERVER_LABEL" "$SERVER_ROLE" "$(date -Iseconds)" >"${ROOT}/.sigrak-setup"
fi

step "Result"
if dry; then
    say "Dry run: ${CHANGES} change(s) would be made; nothing was changed."
elif [[ "$CHANGES" -eq 0 ]]; then
    say "Nothing changed: this server already matches (changes: 0)."
else
    say "Done (changes: ${CHANGES})."
fi
if [[ "${#SECRETS_MADE[@]}" -gt 0 ]] && ! dry; then
    say ""
    say "New random secrets were written to stack.env (not shown here): $(printf '%s\n' "${SECRETS_MADE[@]}" | sort -u | tr '\n' ' ')"
    say "Copy them into the password manager now, from a private screen:"
    say "  sudo nano ${ROOT}/production/stack.env    (and staging)"
    say "APP_KEY and the database passwords cannot be recovered if this disk is lost."
fi
cat <<NEXT

Next (docs/server/server-setup-flow.md):
 1. Fill the human part of ${ROOT}/{production,staging}/stack.env: R2 keys, SMTP, chatbot AI keys.
 2. Cloudflare: IP list "sigrak_crowdsec", a WAF custom rule (Managed Challenge) and the token in
    ${ROOT}/crowdsec/stack.env, so CrowdSec bans reach Cloudflare.
 3. Log in to GHCR, deploy staging, then production (docs/server/compose-and-processes.md).
 4. sudo ${ROOT}/check-app, then sudo bash ${SRC}/deploy/server/base/check.sh (alias: check) until it says S9.
NEXT
if [[ "${#NOTES[@]}" -gt 0 ]]; then
    echo
    echo "Notes:"
    for n in "${NOTES[@]}"; do echo " - $n"; done
fi
