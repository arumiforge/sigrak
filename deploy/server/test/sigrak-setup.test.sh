#!/usr/bin/env bash
#
# Runs sigrak-setup.sh in a fresh ubuntu:26.04 container (no systemd, so
# NO_SYSTEMD applies) and proves it is idempotent:
#   - first run installs and writes everything;
#   - second run reports "changes: 0" and leaves every managed file, mode and
#     owner exactly as it was (checksummed);
#   - a DRY_RUN afterwards also finds nothing to change;
#   - stack.env: mode 600, 64-hex secrets, never printed, never rewritten;
#     with a stack.env.example template, only empty secret keys and
#     "# @generated" keys get a value;
#   - PORTS lines, tmux label, auditd rules for the sudo binary and ~/.ssh;
#   - one environment per server (D-497): sigrak-1 gets production only, a
#     staging label gets staging only (sigrak.web.id, blue tmux bar), an unclear
#     label stops the script;
#   - ~/.zshrc for ADMIN_USER: production gets every short command; staging the same file
#     without the lines from "# production only" to "# end of short commands";
#   - the balloon blacklist (BLOCK_BALLOON, default 1, kept between runs, undone
#     with 0), the GRUB drop-in for a built-in balloon driver, and the
#     host-resources timer and its sampler.
#
#   bash deploy/server/test/sigrak-setup.test.sh
#
# In a Claude cloud session apt goes through the session proxy (host network,
# https sources, the session CA). On a normal machine nothing extra is needed.
set -euo pipefail

repo="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
image="${UBUNTU_IMAGE:-ubuntu:26.04}"
name=r3-06-setup-test

docker_args=(-i --rm --name "$name" -v "${repo}:/src:ro")
proxy="${HTTPS_PROXY:-${https_proxy:-}}"
if [[ -n "$proxy" ]]; then
    docker_args+=(--network host -e "http_proxy=${proxy}" -e "https_proxy=${proxy}"
        -e SESSION_PROXY=1 -v "${SESSION_CA:-/root/.ccr/ca-bundle.crt}:/session-ca.crt:ro")
fi

docker rm -f "$name" >/dev/null 2>&1 || true
docker run "${docker_args[@]}" "$image" bash -s <<'IN_CONTAINER'
set -euo pipefail
pass=0
fail=0
ok() { printf '  [ok] %s\n' "$*"; pass=$((pass + 1)); }
bad() { printf '  [!!] %s\n' "$*"; fail=$((fail + 1)); }
check() { # check <description> <command...>
    local d="$1"
    shift
    if "$@"; then ok "$d"; else bad "$d"; fi
}

if [[ "${SESSION_PROXY:-0}" == 1 ]]; then
    sed -i 's|http://|https://|' /etc/apt/sources.list.d/ubuntu.sources
    echo 'Acquire::https::CaInfo "/session-ca.crt";' >/etc/apt/apt.conf.d/99session-ca
fi

# What base/setup.sh (layer A) leaves behind, plus an admin account with a key.
install -d -m 0755 /opt/apps
printf '# Local ports taken by app stacks on this server: <port> <name>\n8100 other-production other.example\n' >/opt/apps/PORTS
printf 'version=2\nserver=sigrak-1\nlast_run=2026-11-28T00:00:00+07:00\ndomain=\n' >/opt/apps/.server-setup
useradd -m -s /bin/bash -u 1001 arumi
install -d -m 0700 -o arumi -g arumi /home/arumi/.ssh

managed=(/opt/apps /etc/tmux.conf /etc/profile.d/60-sigrak-shell.sh /etc/sysctl.d/70-sigrak.conf
    /etc/systemd/zram-generator.conf /etc/needrestart/conf.d/60-sigrak.conf /etc/logrotate.d/sigrak-nginx /etc/modprobe.d
    /etc/audit/rules.d /etc/systemd/system /usr/local/sbin /home/arumi/.zshrc /home/arumi/.config)
snapshot() {
    find "${managed[@]}" -xdev \( -type f -o -type d -o -type l \) -printf '%p %m %U:%G %l\n' 2>/dev/null | sort
    find "${managed[@]}" -xdev -type f -exec sha256sum {} + 2>/dev/null | sort
}

echo "== First run"
NO_SYSTEMD=1 ADMIN_USER=arumi bash /src/deploy/server/sigrak-setup.sh >/tmp/run1.log 2>&1 || { cat /tmp/run1.log; exit 1; }
grep -E '^ *(Done|Nothing|would)' /tmp/run1.log || true
snapshot >/tmp/snap1

echo "== Second run"
NO_SYSTEMD=1 ADMIN_USER=arumi bash /src/deploy/server/sigrak-setup.sh >/tmp/run2.log 2>&1 || { cat /tmp/run2.log; exit 1; }
snapshot >/tmp/snap2
check "second run reports changes: 0" grep -q 'Nothing changed: this server already matches (changes: 0)' /tmp/run2.log
grep -q 'Nothing changed' /tmp/run2.log || head -n 40 /tmp/run2.log
if diff -u /tmp/snap1 /tmp/snap2 >/tmp/snap.diff; then
    ok "second run left every managed file, mode and owner unchanged ($(wc -l </tmp/snap1) entries)"
else
    bad "second run changed files:"
    head -n 40 /tmp/snap.diff
fi
NO_SYSTEMD=1 DRY_RUN=1 ADMIN_USER=arumi bash /src/deploy/server/sigrak-setup.sh >/tmp/run3.log 2>&1
check "dry run afterwards: 0 changes" grep -q 'Dry run: 0 change(s) would be made' /tmp/run3.log

echo "== Packages"
for p in tmux btop ncdu jq chrony systemd-zram-generator needrestart lynis auditd zsh neovim; do
    dpkg-query -W -f='${Status}' "$p" 2>/dev/null | grep -q 'ok installed' || bad "package $p missing"
done
ok "packages installed"

echo "== Folders, ports, link"
check "sigrak-1 runs production (from the label)" grep -q 'Environment on this server: production (from label sigrak-1' /tmp/run1.log
check "backups/ is 0700" test "$(stat -c %a /opt/apps/sigrak/production/backups)" = 700
check "nginx log folder owned by uid 101" test "$(stat -c %u /opt/apps/sigrak/production/logs/nginx)" = 101
check "no staging folder on a production server" test ! -e /opt/apps/sigrak/staging
check "PORTS: 8199 sigrak-production app.sigrak.com" grep -qx '8199 sigrak-production app.sigrak.com' /opt/apps/PORTS
check "PORTS: no staging line on a production server" bash -c "! grep -q sigrak-staging /opt/apps/PORTS"
check "PORTS: one line" test "$(grep -c '^8199 sigrak-' /opt/apps/PORTS)" = 1
check "check-app link" test "$(readlink /opt/apps/sigrak/check-app)" = /src/deploy/server/check-app
check "marker names the environment" grep -qx 'env=production' /opt/apps/sigrak/.sigrak-setup
check "host status folder" test -d /opt/apps/sigrak/status

echo "== stack.env"
for env in production; do
    f=/opt/apps/sigrak/$env/stack.env
    check "$env stack.env mode 600 root" test "$(stat -c '%a %U' "$f")" = "600 root"
    check "$env APP_KEY is 64 hex" grep -qE '^APP_KEY=[0-9a-f]{64}$' "$f"
    check "$env DB_PASSWORD is 64 hex" grep -qE '^DB_PASSWORD=[0-9a-f]{64}$' "$f"
    for v in $(sed -n 's/^[A-Z_]*=\([0-9a-f]\{64\}\)$/\1/p' "$f"); do
        if grep -rqF "$v" /tmp/run1.log /tmp/run2.log /tmp/run3.log; then bad "a secret of $env was printed"; fi
    done
done
check "production APP_PORT=8199" grep -qx 'APP_PORT=8199' /opt/apps/sigrak/production/stack.env
check "production APP_ENV and domain kept" grep -qx 'APP_DOMAIN=sigrak.com' /opt/apps/sigrak/production/stack.env
check "backup cipher pass generated" grep -qE '^BACKUP_PG_CIPHER_PASS=[0-9a-f]{64}$' /opt/apps/sigrak/production/stack.env
check "crowdsec stack.env mode 600" test "$(stat -c %a /opt/apps/sigrak/crowdsec/stack.env)" = 600
check "first run reminds about the password manager" grep -q 'password manager' /tmp/run1.log
check "secret names listed, values not" grep -q 'not shown here' /tmp/run1.log

echo "== Shell and tools"
check "tmux.conf shows the label" grep -q 'sigrak-1 main' /etc/tmux.conf
check "tmux history-limit 5000" grep -qx 'set -g history-limit 5000' /etc/tmux.conf
check "TMOUT=900 outside tmux" bash -c 'env -u TMUX bash -c ". /etc/profile.d/60-sigrak-shell.sh; test \"\$TMOUT\" = 900"'
check "no TMOUT inside tmux" bash -c 'TMUX=x TMOUT=900 bash -c ". /etc/profile.d/60-sigrak-shell.sh; test -z \"\${TMOUT:-}\""'
check "HISTCONTROL=ignoreboth" bash -c '. /etc/profile.d/60-sigrak-shell.sh; test "$HISTCONTROL" = ignoreboth'
check "vm.overcommit_memory = 1" grep -qx 'vm.overcommit_memory = 1' /etc/sysctl.d/70-sigrak.conf
check "auditd: sudo binary watched" grep -q -- '-k sigrak-sudo' /etc/audit/rules.d/61-sigrak-local.rules
check "auditd: arumi's ~/.ssh watched" grep -qx -- '-w /home/arumi/.ssh/ -p wa -k sigrak-ssh-keys' /etc/audit/rules.d/61-sigrak-local.rules
check "lynis timer installed" test -f /etc/systemd/system/sigrak-lynis.timer
check "allowlist sync installed" test -x /usr/local/sbin/sigrak-ip-allowlist-sync
check "cloudflare sync installed" test -x /usr/local/sbin/sigrak-crowdsec-cloudflare-sync
check "cloudflare sync unit has CPUWeight=400" grep -qx 'CPUWeight=400' /etc/systemd/system/sigrak-crowdsec-cloudflare-sync.service
check "whitelist without schools in place (loopback only)" grep -qx '    - "127.0.0.1"' /opt/apps/sigrak/crowdsec/whitelists/sigrak-sekolah.yaml
check "arumi: zsh login shell" test "$(getent passwd arumi | cut -d: -f7)" = /usr/bin/zsh
check "arumi: .zshrc with the label" grep -q '\[sigrak-1\]' /home/arumi/.zshrc
check "arumi: .zshrc parses (zsh -n)" zsh -n /home/arumi/.zshrc
check "arumi: production short commands (reset-password, reset-2fa, ops)" bash -c \
    "grep -qx 'reset-password() {' /home/arumi/.zshrc && grep -qx 'reset-2fa() {' /home/arumi/.zshrc && grep -qx 'ops() {' /home/arumi/.zshrc"
check "Ubuntu Pro left as a manual step" grep -q 'sudo pro attach' /tmp/run1.log
check "unused protocols and USB storage cannot load (D-514)" grep -qx 'install sctp /bin/false' /etc/modprobe.d/60-sigrak-hardening.conf
check "no sshd in the test container: SSH drop-in skipped" test ! -e /etc/ssh/sshd_config.d/10-sigrak.conf

echo "== Balloon and host resources (D-496, D-497)"
check "balloon blocked by default" grep -qx 'blacklist virtio_balloon' /etc/modprobe.d/60-sigrak-no-balloon.conf
check "marker keeps the balloon choice" grep -qx 'block_balloon=1' /opt/apps/sigrak/.sigrak-setup
check "host-resources sampler installed" test -x /usr/local/sbin/sigrak-host-resources
check "host-resources timer installed" grep -q 'OnUnitActiveSec=5min' /etc/systemd/system/sigrak-host-resources.timer
NO_SYSTEMD=1 BLOCK_BALLOON=0 bash /src/deploy/server/sigrak-setup.sh >/tmp/run5.log 2>&1 || { cat /tmp/run5.log; exit 1; }
check "BLOCK_BALLOON=0 removes the blacklist" test ! -e /etc/modprobe.d/60-sigrak-no-balloon.conf
check "BLOCK_BALLOON=0 is remembered" grep -qx 'block_balloon=0' /opt/apps/sigrak/.sigrak-setup
NO_SYSTEMD=1 bash /src/deploy/server/sigrak-setup.sh >/tmp/run6.log 2>&1 || { cat /tmp/run6.log; exit 1; }
check "a later run keeps ballooning allowed (changes: 0)" grep -q 'changes: 0' /tmp/run6.log
check "still no blacklist" test ! -e /etc/modprobe.d/60-sigrak-no-balloon.conf
NO_SYSTEMD=1 BLOCK_BALLOON=1 bash /src/deploy/server/sigrak-setup.sh >/tmp/run7.log 2>&1 || { cat /tmp/run7.log; exit 1; }
check "BLOCK_BALLOON=1 blocks again" test -f /etc/modprobe.d/60-sigrak-no-balloon.conf
check "BLOCK_BALLOON=2 is refused" bash -c '! NO_SYSTEMD=1 BLOCK_BALLOON=2 bash /src/deploy/server/sigrak-setup.sh >/dev/null 2>&1'
check "no GRUB drop-in when the balloon driver is a module" test ! -e /etc/default/grub.d/90-sigrak-no-balloon.cfg
# Ubuntu 26.04 builds virtio_balloon into the kernel (RS-42): modprobe.d cannot stop it,
# so the kernel command line does, from the next reboot.
printf 'kernel/drivers/virtio/virtio_balloon.ko\n' >/tmp/modules.builtin
SIGRAK_MODULES_BUILTIN=/tmp/modules.builtin NO_SYSTEMD=1 bash /src/deploy/server/sigrak-setup.sh >/tmp/run8.log 2>&1 || { cat /tmp/run8.log; exit 1; }
check "built-in balloon: GRUB drop-in with initcall_blacklist" grep -q 'initcall_blacklist=virtio_balloon_driver_init' /etc/default/grub.d/90-sigrak-no-balloon.cfg
check "built-in balloon: drop-in keeps the existing command line" grep -q '^GRUB_CMDLINE_LINUX_DEFAULT="\$GRUB_CMDLINE_LINUX_DEFAULT ' /etc/default/grub.d/90-sigrak-no-balloon.cfg
check "built-in balloon: says it applies from the next reboot" grep -q 'stays active until the next reboot' /tmp/run8.log
SIGRAK_MODULES_BUILTIN=/tmp/modules.builtin NO_SYSTEMD=1 bash /src/deploy/server/sigrak-setup.sh >/tmp/run9.log 2>&1 || { cat /tmp/run9.log; exit 1; }
check "built-in balloon: second run changes nothing" grep -q 'changes: 0' /tmp/run9.log
SIGRAK_MODULES_BUILTIN=/tmp/modules.builtin NO_SYSTEMD=1 BLOCK_BALLOON=0 bash /src/deploy/server/sigrak-setup.sh >/tmp/run10.log 2>&1 || { cat /tmp/run10.log; exit 1; }
check "built-in balloon: BLOCK_BALLOON=0 removes the GRUB drop-in" test ! -e /etc/default/grub.d/90-sigrak-no-balloon.cfg
SIGRAK_MODULES_BUILTIN=/tmp/modules.builtin NO_SYSTEMD=1 BLOCK_BALLOON=1 bash /src/deploy/server/sigrak-setup.sh >/tmp/run11.log 2>&1 || { cat /tmp/run11.log; exit 1; }
check "built-in balloon: blocked again" test -f /etc/default/grub.d/90-sigrak-no-balloon.cfg
SIGRAK_STATUS_DIR=/tmp/hr bash /usr/local/sbin/sigrak-host-resources
SIGRAK_STATUS_DIR=/tmp/hr bash /usr/local/sbin/sigrak-host-resources
check "sampler: first line has no steal yet" bash -c "head -n 1 /tmp/hr/host-resources.tsv | awk -F'\t' '\$2 == \"-\"' | grep -q ."
check "sampler: second line has steal, vCPUs, MemTotal, balloon" bash -c "tail -n 1 /tmp/hr/host-resources.tsv | awk -F'\t' 'NF == 6 && \$2 ~ /^[0-9.]+\$/ && \$3 > 0 && \$4 > 0' | grep -q ."
seq 1 200 | awk '{printf "%s\t-\t1\t1\t0\tnone\n", $1}' >>/tmp/hr/host-resources.tsv
SIGRAK_STATUS_DIR=/tmp/hr SIGRAK_HOST_SAMPLES=3 bash /usr/local/sbin/sigrak-host-resources
check "sampler: file is trimmed to the last samples" test "$(wc -l </tmp/hr/host-resources.tsv)" = 3

echo "== With a stack.env.example template"
cp -a /src /tmp/src2
cat >/tmp/src2/deploy/stack.env.example <<'EOF'
# example
APP_DOMAIN=sigrak.com
APP_KEY=
DB_PASSWORD=
REDIS_PASSWORD=already-set
# @generated
GLITCHTIP_SECRET_KEY=
SMTP_PASSWORD=
EOF
cat >>/tmp/src2/deploy/stack.env.example <<'EOF'
APP_ENV=production
EDGE_SUBNET=172.31.250.0/24
BACKUP_S3_PREFIX=sigrak-production
EOF
install -d /tmp/apps2
printf '# ports\n' >/tmp/apps2/PORTS
useradd -m -s /bin/bash -u 1002 tamu
APPS_DIR=/tmp/apps2 SIGRAK_SRC=/tmp/src2 NO_SYSTEMD=1 SERVER_LABEL=sigrak-staging ADMIN_USER=tamu \
    bash /tmp/src2/deploy/server/sigrak-setup.sh >/tmp/run4.log 2>&1 || { cat /tmp/run4.log; exit 1; }
f=/tmp/apps2/sigrak/staging/stack.env
check "staging label: staging only" test ! -e /tmp/apps2/sigrak/production
check "staging: environment from the label" grep -q 'Environment on this server: staging (from label sigrak-staging' /tmp/run4.log
check "template: APP_KEY generated" grep -qE '^APP_KEY=[0-9a-f]{64}$' "$f"
check "template: @generated key generated" grep -qE '^GLITCHTIP_SECRET_KEY=[0-9a-f]{64}$' "$f"
check "template: a set value is kept" grep -qx 'REDIS_PASSWORD=already-set' "$f"
check "template: human keys stay empty" grep -qx 'SMTP_PASSWORD=' "$f"
check "template: keys not in it are not added" bash -c "! grep -q '^DB_APP_PASSWORD=' $f"
check "staging APP_ENV=staging" grep -qx 'APP_ENV=staging' "$f"
check "staging APP_DOMAIN=sigrak.web.id (D-497)" grep -qx 'APP_DOMAIN=sigrak.web.id' "$f"
check "staging edge subnet 172.31.251.0/24" grep -qx 'EDGE_SUBNET=172.31.251.0/24' "$f"
check "staging backup prefix" grep -qx 'BACKUP_S3_PREFIX=sigrak-staging' "$f"
check "staging APP_PORT=8198" grep -qx 'APP_PORT=8198' "$f"
check "PORTS: 8198 sigrak-staging app.sigrak.web.id" grep -qx '8198 sigrak-staging app.sigrak.web.id' /tmp/apps2/PORTS
check "PORTS: no production line on staging" bash -c "! grep -q sigrak-production /tmp/apps2/PORTS"
check "staging: no CrowdSec folder" test ! -e /tmp/apps2/sigrak/crowdsec
check "staging: CrowdSec skipped" grep -q 'CrowdSec: not on staging' /tmp/run4.log
check "staging label and blue bar in tmux" bash -c "grep -q 'sigrak-staging staging' /etc/tmux.conf && grep -q 'bg=blue' /etc/tmux.conf"
check "staging .zshrc: label, deploy, latest-tag, end marker" bash -c "grep -q '\[sigrak-staging\]' /home/tamu/.zshrc &&
    grep -q '^alias deploy=' /home/tamu/.zshrc && grep -qx 'latest-tag() {' /home/tamu/.zshrc && grep -qx '# end of short commands' /home/tamu/.zshrc"
check "staging .zshrc: no production-only lines (reset-password, reset-2fa, ops)" bash -c \
    "! grep -qE '^(# production only|reset-password\\(\\)|reset-2fa\\(\\)|ops\\(\\))' /home/tamu/.zshrc"
check "staging .zshrc parses (zsh -n)" zsh -n /home/tamu/.zshrc

echo "== Taken port, standby, unclear label"
install -d /tmp/apps3
printf '# ports\n8199 other-app other.example\n' >/tmp/apps3/PORTS
APPS_DIR=/tmp/apps3 SIGRAK_SRC=/tmp/src2 NO_SYSTEMD=1 SERVER_LABEL=sigrak-2 \
    bash /tmp/src2/deploy/server/sigrak-setup.sh >/tmp/run8.log 2>&1 || { cat /tmp/run8.log; exit 1; }
check "taken port 8199: production gets 8198" grep -qx '8198 sigrak-production app.sigrak.com' /tmp/apps3/PORTS
check "taken port: APP_PORT follows" grep -qx 'APP_PORT=8198' /tmp/apps3/sigrak/production/stack.env
check "standby label in tmux" grep -q 'sigrak-2 standby' /etc/tmux.conf
install -d /tmp/apps4
printf '# ports\n' >/tmp/apps4/PORTS
if APPS_DIR=/tmp/apps4 NO_SYSTEMD=1 SERVER_LABEL=web01 bash /src/deploy/server/sigrak-setup.sh >/tmp/run9.log 2>&1; then
    bad "an unclear label must stop the script"
else
    check "unclear label: asks for SIGRAK_ENV" grep -q 'Run again with SIGRAK_ENV=production' /tmp/run9.log
    check "unclear label: nothing created" test ! -e /tmp/apps4/sigrak
fi
APPS_DIR=/tmp/apps4 NO_SYSTEMD=1 SERVER_LABEL=web01 SIGRAK_ENV=staging bash /src/deploy/server/sigrak-setup.sh >/tmp/run10.log 2>&1 \
    || { cat /tmp/run10.log; exit 1; }
check "SIGRAK_ENV=staging with any label" test -d /tmp/apps4/sigrak/staging

echo
echo "passed: ${pass}, failed: ${fail}"
[[ "$fail" == 0 ]]
IN_CONTAINER
