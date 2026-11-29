#!/usr/bin/env bash
# ok() and bad() always succeed, so "check && ok || bad" is a safe if-then-else; the stand-ins
# and the inner shell are written in single quotes on purpose.
# shellcheck disable=SC2015,SC2016
#
# Tests the SSH lock-out guards of deploy/server/base/setup.sh (D-496, CLOSE_SSH): the firewall
# section is cut out of the script and run against stand-ins for ufw, systemctl, sshd, ss and
# systemd-run, so nothing on this machine changes. Checks that the SSH port is closed only from a
# tunnel session (or with I_HAVE_TUNNEL_SSH=1 outside SSH) while cloudflared runs, that a direct
# session or a stopped tunnel is refused, that later runs keep the choice, that CLOSE_SSH=0 opens
# it again, and that the reopen safety timer is scheduled.
#
#   bash deploy/server/test/setup-ssh-close.test.sh
set -euo pipefail

repo="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
setup="${repo}/deploy/server/base/setup.sh"
tmp="$(mktemp -d "${TMPDIR:-/tmp}/setup-ssh-close.XXXXXX")"
trap 'rm -rf "$tmp"' EXIT

pass=0
fail=0
ok() { printf '  [ok] %s\n' "$*"; pass=$((pass + 1)); }
bad() { printf '  [!!] %s\n' "$*"; fail=$((fail + 1)); }

# The section under test: from the firewall step up to the SSH password step.
sed -n '/^step "Firewall: deny incoming/,/^step "SSH password login"/p' "$setup" | sed '$d' >"${tmp}/section.sh"
grep -q 'CLOSE_NOW' "${tmp}/section.sh" && ok "firewall section found" || bad "firewall section not found"

bin="${tmp}/bin"
mkdir -p "$bin"
cat >"${bin}/ufw" <<'EOF'
#!/usr/bin/env bash
rules="${STATE}/rules"
touch "$rules"
case "$1" in
    status)
        [[ -f "${STATE}/active" ]] && echo "Status: active" || echo "Status: inactive"
        echo; echo "To                         Action      From"
        while read -r r; do printf '%-26s ALLOW       Anywhere\n' "$r"; done <"$rules" ;;
    allow) grep -qx "$2" "$rules" || echo "$2" >>"$rules" ;;
    delete)
        grep -qx "$3" "$rules" || { echo "Could not delete non-existent rule"; exit 1; }
        grep -vx "$3" "$rules" >"${rules}.new" || true; mv "${rules}.new" "$rules" ;;
    default) ;;
    --force) touch "${STATE}/active" ;;
esac
EOF
cat >"${bin}/systemctl" <<'EOF'
#!/usr/bin/env bash
case "$*" in
    *"is-active --quiet cloudflared"*) [[ "${CF_ACTIVE:-0}" == 1 ]] ;;
    *is-active*) exit 1 ;;
    *) exit 0 ;;
esac
EOF
printf '#!/usr/bin/env bash\necho "port 22"\n' >"${bin}/sshd"
printf '#!/usr/bin/env bash\nexit 0\n' >"${bin}/ss"
printf '#!/usr/bin/env bash\necho "$*" >>"${STATE}/systemd-run"\n' >"${bin}/systemd-run"
chmod +x "$bin"/*

# run <name> [VAR=value...]: runs the section in a fresh shell; state persists per scenario folder.
run() {
    local name="$1"
    shift
    export STATE="${tmp}/${name}"
    mkdir -p "$STATE"
    set +e
    out="$(env -i PATH="${bin}:/usr/bin:/bin" STATE="$STATE" HOME="$tmp" "$@" bash -c '
        set -Eeuo pipefail
        step() { printf "\n== %s\n" "$*"; }
        say() { printf "   %s\n" "$*"; }
        warn() { printf "   WARNING: %s\n" "$*"; NOTES+=("$*"); }
        NOTES=()
        KEEP_SSH_OPEN=auto ALLOW_PORTS="" FIREWALL=auto APPS_DIR="$STATE"
        CLOSE_SSH="${CLOSE_SSH:-auto}" I_HAVE_TUNNEL_SSH="${I_HAVE_TUNNEL_SSH:-0}"
        . "'"${tmp}/section.sh"'"
        echo "SSH_PUBLIC=$SSH_PUBLIC"
        printf "ssh_public=%s\n" "$SSH_PUBLIC" >"$APPS_DIR/.server-setup"
    ' 2>&1)"
    code=$?
    set -e
}
has() { grep -qF -- "$2" <<<"$1" && ok "$3" || { bad "$3"; printf '%s\n' "$1" | sed 's/^/        /'; }; }
rules() { cat "${tmp}/$1/rules" 2>/dev/null; }

echo "== Fresh server: SSH stays open"
run a CF_ACTIVE=0 SSH_CONNECTION="198.51.100.7 50000 192.0.2.10 22"
[[ "$code" == 0 ]] && ok "section runs" || bad "exit ${code}: ${out}"
has "$(rules a)" "22/tcp" "22/tcp allowed"
has "$out" "SSH_PUBLIC=open" "marker: open"

echo "== CLOSE_SSH=1 while cloudflared is stopped: refused"
run a CF_ACTIVE=0 CLOSE_SSH=1 SSH_CONNECTION="127.0.0.1 50000 127.0.0.1 22"
has "$out" "CLOSE_SSH=1 refused: cloudflared is not running" "refused without the tunnel"
has "$(rules a)" "22/tcp" "22/tcp still allowed"

echo "== CLOSE_SSH=1 from a direct SSH session: refused"
run a CF_ACTIVE=1 CLOSE_SSH=1 SSH_CONNECTION="198.51.100.7 50000 192.0.2.10 22"
has "$out" "CLOSE_SSH=1 refused: this is a direct SSH session" "refused from a direct session"
has "$(rules a)" "22/tcp" "22/tcp still allowed"

echo "== CLOSE_SSH=1 outside SSH without the confirmation: refused"
run a CF_ACTIVE=1 CLOSE_SSH=1
has "$out" "confirm with I_HAVE_TUNNEL_SSH=1" "asks for I_HAVE_TUNNEL_SSH=1"
has "$(rules a)" "22/tcp" "22/tcp still allowed"

echo "== CLOSE_SSH=1 from a tunnel SSH session: closed"
run a CF_ACTIVE=1 CLOSE_SSH=1 SSH_CONNECTION="127.0.0.1 50000 127.0.0.1 22"
[[ "$code" == 0 ]] && ok "section runs" || bad "exit ${code}: ${out}"
[[ -z "$(rules a)" ]] && ok "no SSH allow rule left" || bad "rules left: $(rules a)"
has "$out" "SSH closed from outside (removed: 22/tcp)" "says what it removed"
has "$out" "provider's VNC console" "names the emergency way in"
has "$out" "SSH_PUBLIC=closed" "marker: closed"
has "$(cat "${tmp}/a/systemd-run" 2>/dev/null)" "--on-active=15min --unit=sigrak-ssh-reopen /bin/sh -c ufw allow 22/tcp;" "reopen safety timer scheduled"

echo "== Later run without CLOSE_SSH: stays closed"
run a CF_ACTIVE=1 SSH_CONNECTION="127.0.0.1 50001 127.0.0.1 22"
[[ -z "$(rules a)" ]] && ok "still no SSH allow rule" || bad "rules: $(rules a)"
has "$out" "SSH_PUBLIC=closed" "marker stays closed"

echo "== Later run from a direct session (port reopened by hand): stays open"
run a CF_ACTIVE=1 SSH_CONNECTION="198.51.100.7 50002 192.0.2.10 22"
has "$out" "this session came in directly: the port stays open now" "does not close the port of the running session"
has "$(rules a)" "22/tcp" "22/tcp allowed for this session"

echo "== CLOSE_SSH=1 from Cockpit with I_HAVE_TUNNEL_SSH=1: closed"
run a CF_ACTIVE=1 CLOSE_SSH=1 I_HAVE_TUNNEL_SSH=1
[[ -z "$(rules a)" ]] && ok "closed with the confirmation" || bad "rules: $(rules a)"

echo "== CLOSE_SSH=0: open again"
run a CF_ACTIVE=1 CLOSE_SSH=0
has "$(rules a)" "22/tcp" "22/tcp allowed again"
has "$out" "SSH_PUBLIC=open" "marker: open"

echo
echo "passed: ${pass}, failed: ${fail}"
[[ "$fail" == 0 ]]
