#!/usr/bin/env bash
# SIGRAK server benchmark (D-496, RS-29). Checks a VPS against the spec it was sold with and measures how
# strong it is: CPU, host overcommit (steal, balloon), RAM, disk and network. English output; the guide is
# docs/server/uji-kekuatan-server.md.
#
#   sudo bash bench.sh                  # full run, about 20-30 minutes (run it inside tmux)
#   sudo QUICK=1 bash bench.sh          # short run (about 5 minutes), rougher numbers
#   sudo SKIP_NET=1 bash bench.sh       # no network tests
#   sudo BENCH_DIR=/opt bash bench.sh   # disk test on another filesystem (default: /)
#
# Runs before or after setup.sh: upload it with SFTP like check.sh, or run it from the checkout at
# /opt/apps/sigrak/src/deploy/server/bench.sh. It loads the whole machine, so it refuses to run while
# SIGRAK containers run, unless FORCE=1.
#
# What it touches: tools it installs from apt (fio, sysbench, stress-ng, iperf3, ...) are recorded and
# purged at the end, also after Ctrl-C; packages that were already there stay. Test files live in one
# temporary folder under BENCH_DIR and are deleted. No sysctl, service, firewall or network change.
# The only file left is the report: /root/sigrak-bench-<date>.txt (mode 600), with hostname, IP and MAC
# addresses, serial numbers and UUIDs removed. The REPORT block at the end is what goes into the chat.
#
# Variables (optional): QUICK=1, SKIP_NET=1, FORCE=1, BENCH_DIR (default /), BENCH_FILE_GB (default 8,
# QUICK 2), FIO_RUNTIME (seconds per disk test, default 60, QUICK 10), IPERF_SERVERS_EXTRA
# ("host:5201-5210 host2:5201", tried after the built-in list).
set -uo pipefail

QUICK="${QUICK:-0}"
SKIP_NET="${SKIP_NET:-0}"
FORCE="${FORCE:-0}"
BENCH_DIR="${BENCH_DIR:-/}"
IPERF_SERVERS_EXTRA="${IPERF_SERVERS_EXTRA:-}"
BENCH_VERSION=1

# The spec as sold (D-496).
EXPECT_VCPU=8
EXPECT_RAM_GB=24
EXPECT_DISK_GB=300
EXPECT_NIC_MBPS=10000

if [ "$QUICK" = 1 ]; then
    FILE_GB="${BENCH_FILE_GB:-2}" RUNTIME="${FIO_RUNTIME:-10}" RAMP=2 CPU_T=10 WINDOWS=3 WINDOW_T=5
    VM_T=15 IDLE_T=10 OSSL_T=2 JITTER_N=1500 NET_MB=50 IPERF_T=5 MODE=quick
else
    FILE_GB="${BENCH_FILE_GB:-8}" RUNTIME="${FIO_RUNTIME:-60}" RAMP=5 CPU_T=30 WINDOWS=12 WINDOW_T=10
    VM_T=60 IDLE_T=30 OSSL_T=5 JITTER_N=5000 NET_MB=200 IPERF_T=10 MODE=full
fi

# Public iperf3 servers (from the public lists at github.com/R0GGER/public-iperf3-servers and iperf.fr,
# checked 2026-11-30). "<region>|<label>|<host>|<first port>-<last port>". They are often busy; each is
# tried on a few random ports and skipped when it does not answer.
IPERF_SERVERS=(
    "ID|Indonesia, Tangerang (MyRepublic)|speedtest.tangerang2.myrepublic.net.id|9205-9240"
    "SG|Singapore (OVH)|sgp.proof.ovh.net|5201-5210"
    "SG|Singapore (Leaseweb)|speedtest.sin1.sg.leaseweb.net|5201-5210"
)
for extra in $IPERF_SERVERS_EXTRA; do
    IPERF_SERVERS+=("XX|extra|${extra%%:*}|${extra#*:}")
done

TOOL_PACKAGES="fio sysbench stress-ng iperf3 dmidecode ethtool nvme-cli smartmontools pciutils curl python3"

ok()    { printf '  [ok] %s\n' "$*"; }
todo()  { printf '  [--] %s\n' "$*"; }
bad()   { printf '  [!!] %s\n' "$*"; }
info()  { printf '       %s\n' "$*"; }
head_() { printf '\n== %s\n' "$*"; }
have()  { command -v "$1" >/dev/null 2>&1; }
# fmt <number> [decimals]: prints n/a for an empty value.
fmt() { [ -n "${1:-}" ] && awk -v v="$1" -v d="${2:-0}" 'BEGIN {printf "%.*f", d, v}' || printf 'n/a'; }
# ge <a> <b>: a >= b (decimals allowed); false when a is empty.
ge() { [ -n "${1:-}" ] && awk -v a="$1" -v b="$2" 'BEGIN {exit !(a >= b)}'; }

[ "$(id -u)" -eq 0 ] || { echo "Run as root (sudo bash bench.sh)." >&2; exit 1; }
if [ ! -d "$BENCH_DIR" ]; then echo "BENCH_DIR=$BENCH_DIR is not a folder." >&2; exit 1; fi

# The benchmark loads the machine: never next to running SIGRAK stacks unless asked.
if have docker && docker info >/dev/null 2>&1; then
    running="$(docker ps --format '{{.Names}} {{.Label "com.docker.compose.project"}}' 2>/dev/null | awk '$1 ~ /^sigrak/ || $2 ~ /^sigrak/' | wc -l)"
    if [ "$running" -gt 0 ] && [ "$FORCE" != 1 ]; then
        echo "$running SIGRAK container(s) are running. The benchmark loads CPU, RAM and disk for 20-30 minutes" >&2
        echo "and would slow them down. Run it on a quiet server, or with FORCE=1 if you accept that." >&2
        exit 1
    fi
fi

free_gb="$(df -Pk "$BENCH_DIR" | awk 'NR == 2 {printf "%d", $4 / 1048576}')"
need_gb=$((FILE_GB + 4))
if [ "${free_gb:-0}" -lt "$need_gb" ]; then
    echo "Only ${free_gb} GB free on $BENCH_DIR; the disk test needs ${need_gb} GB (BENCH_FILE_GB=${FILE_GB} + 4)." >&2
    echo "Free some space, use BENCH_DIR=<other filesystem>, or a smaller BENCH_FILE_GB." >&2
    exit 1
fi

WORK="$(mktemp -d "${BENCH_DIR%/}/.sigrak-bench.XXXXXX")" || { echo "Cannot create a folder in $BENCH_DIR." >&2; exit 1; }
chmod 700 "$WORK"
STAMP="$(date +%Y%m%d-%H%M)"
OUT="/root/sigrak-bench-${STAMP}.txt"
RAW="$WORK/raw.log"
HELPER="$WORK/helper.py"
TESTFILE="$WORK/fio.dat"
START_TS="$(date +%s)"
PKGS_BEFORE="$WORK/pkgs.before"
APT_TOUCHED=0
CLEANED=0
BG_PIDS=()
REPORT=()
VERDICT=()

# Screen and raw log at the same time. tee runs in its own session, so Ctrl-C (sent to the terminal's
# process group) does not stop it and the cleanup output is still logged.
exec 3>&1 4>&2
exec > >(exec setsid tee -a "$RAW") 2>&1
TEE_PID=$!

# ------------------------------------------------------------------------------------------
# Python helper: fio/iperf3 JSON, address classes, timing jitter, redaction. Python 3 ships with Ubuntu.
cat > "$HELPER" <<'PY'
import ipaddress, json, os, re, socket, sys, time

def fio(path):
    raw = open(path, encoding="utf-8", errors="replace").read()
    j = json.loads(raw[raw.index("{"):])
    job = j["jobs"][0]
    out = []
    for side in ("read", "write"):
        s = job.get(side, {})
        lat = s.get("lat_ns", {}) or s.get("clat_ns", {})
        pct = lat.get("percentile", {}) or s.get("clat_ns", {}).get("percentile", {})
        out += ["%.1f" % (s.get("bw_bytes", 0) / 1e6), "%.0f" % s.get("iops", 0),
                "%.1f" % (lat.get("mean", 0) / 1e3), "%.1f" % (pct.get("99.000000", 0) / 1e3)]
    sync = job.get("sync", {}).get("lat_ns", {})
    out += ["%.1f" % (sync.get("mean", 0) / 1e3), "%.1f" % (sync.get("percentile", {}).get("99.000000", 0) / 1e3)]
    print(" ".join(out))

def iperf(path):
    try:
        raw = open(path, encoding="utf-8", errors="replace").read()
        j = json.loads(raw[raw.index("{"):])
    except Exception:
        print("error no-answer"); return
    if j.get("error"):
        msg = re.sub(r"[^a-zA-Z ,:-]", "", j["error"])[:60].strip().replace(" ", "_")
        print("error " + (msg or "unknown")); return
    end = j.get("end", {})
    rcv = end.get("sum_received", {}).get("bits_per_second", 0)
    print("ok %.0f" % (rcv / 1e6))

def addrs():
    # "ip -o addr show scope global" on stdin; prints counts only, never an address.
    c = {"v4pub": 0, "v4priv": 0, "v6pub": 0, "v6priv": 0}
    for line in sys.stdin:
        f = line.split()
        if len(f) < 4 or f[2] not in ("inet", "inet6"):
            continue
        try:
            a = ipaddress.ip_interface(f[3]).ip
        except ValueError:
            continue
        fam = "v4" if a.version == 4 else "v6"
        c[fam + ("pub" if a.is_global else "priv")] += 1
    print(c["v4pub"], c["v4priv"], c["v6pub"], c["v6priv"])

def jitter(cpu, n):
    try:
        os.sched_setaffinity(0, {int(cpu)})
    except Exception:
        pass
    def work():
        x = 0
        for i in range(20000):
            x += i * i
        return x
    for _ in range(50):
        work()
    s = []
    for _ in range(int(n)):
        t = time.perf_counter(); work(); s.append(time.perf_counter() - t)
    s.sort()
    med = s[len(s) // 2]
    print("%s %.1f %.3f %.3f" % (cpu, med * 1e6, s[int(len(s) * 0.99) - 1] / med, s[-1] / med))

KEEP = {"1.1.1.1", "1.0.0.1", "127.0.0.1", "0.0.0.0", "8.8.8.8"}
def redact(src, dst):
    names = {socket.gethostname(), socket.getfqdn()}
    common = {"localhost", "localhost.localdomain", "ubuntu", "server", "vm", "debian", "host"}
    names = sorted({n for n in names if n and len(n) >= 3 and n.lower() not in common}, key=len, reverse=True)
    text = open(src, encoding="utf-8", errors="replace").read()
    text = re.sub(r"(?im)^(.*serial[^:=]*[:=]\s*).*$", r"\1<removed>", text)
    text = re.sub(r"\b[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}\b", "<uuid>", text)
    text = re.sub(r"\b(?:[0-9a-fA-F]{2}[:-]){5}[0-9a-fA-F]{2}\b", "<mac>", text)
    text = re.sub(r"\b(?:\d{1,3}\.){3}\d{1,3}\b", lambda m: m.group(0) if m.group(0) in KEEP else "<ip>", text)
    def v6(m):
        s = m.group(0)
        try:
            ipaddress.IPv6Address(s.split("/")[0])
        except ValueError:
            return s
        return "<ip>" if ("::" in s or s.count(":") >= 5) else s
    text = re.sub(r"(?<![\w:])[0-9a-fA-F:]*:[0-9a-fA-F:]+(?:/\d+)?(?![\w:])", v6, text)
    for n in names:
        text = re.sub(r"(?<![\w.-])" + re.escape(n) + r"(?![\w-])", "<host>", text)
    fd = os.open(dst, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, "w", encoding="utf-8") as f:
        f.write(text)

cmd = sys.argv[1]
if cmd == "fio": fio(sys.argv[2])
elif cmd == "iperf": iperf(sys.argv[2])
elif cmd == "addrs": addrs()
elif cmd == "jitter": jitter(sys.argv[2], sys.argv[3])
elif cmd == "redact": redact(sys.argv[2], sys.argv[3])
PY

# ------------------------------------------------------------------------------------------
cleanup() {
    local rc=$?
    [ "$CLEANED" = 1 ] && return
    CLEANED=1
    trap '' INT TERM
    local p
    for p in "${BG_PIDS[@]+"${BG_PIDS[@]}"}"; do kill "$p" 2>/dev/null; done
    pkill -P $$ -x fio 2>/dev/null; pkill -P $$ -x stress-ng 2>/dev/null; pkill -P $$ -x sysbench 2>/dev/null
    head_ "Cleanup"
    rm -f "$TESTFILE" "$WORK"/*.json "$WORK"/*.yaml "$WORK"/*.err 2>/dev/null
    info "Test files removed."
    if [ "$APT_TOUCHED" = 1 ] && [ -f "$PKGS_BEFORE" ]; then
        local added
        added="$(dpkg-query -W -f='${Package}\n' 2>/dev/null | sort | comm -13 "$PKGS_BEFORE" - | tr '\n' ' ')"
        if [ -n "${added// /}" ]; then
            info "Removing the packages this run installed: $added"
            # shellcheck disable=SC2086
            if DEBIAN_FRONTEND=noninteractive apt-get -o DPkg::Lock::Timeout=300 purge -y -q $added >/dev/null 2>&1; then
                ok "Packages removed; the server has the same packages as before."
            else
                bad "Could not remove all of them; run: sudo apt-get purge $added"
            fi
        fi
    fi
    exec 1>&3 2>&4
    # tee ends at EOF; give it up to 10 s (a stray child could still hold the pipe).
    for _ in $(seq 1 50); do kill -0 "$TEE_PID" 2>/dev/null || break; sleep 0.2; done
    if python3 -I "$HELPER" redact "$RAW" "$OUT" 2>/dev/null; then
        chmod 600 "$OUT"
        printf '\nFull output (hostname, addresses, serials and UUIDs removed): %s\n' "$OUT"
    else
        printf '\nCould not write %s.\n' "$OUT"
    fi
    rm -rf "$WORK"
    exit "$rc"
}
trap cleanup EXIT
trap 'printf "\nInterrupted: cleaning up...\n"; exit 130' INT TERM

# ------------------------------------------------------------------------------------------
printf 'SIGRAK server benchmark v%s (%s run, started %s)\n' "$BENCH_VERSION" "$MODE" "$(date '+%Y-%m-%d %H:%M %Z')"
if [ "$MODE" = full ]; then
    info "Takes about 20-30 minutes. Keep this session open (tmux is safest); Ctrl-C stops and cleans up."
else
    info "Quick run: about 5 minutes; numbers are rougher than a full run."
fi
# shellcheck disable=SC1091
. /etc/os-release 2>/dev/null || true
info "OS: ${PRETTY_NAME:-unknown}, kernel $(uname -r)"

head_ "Tools (installed for this run, removed at the end)"
missing=""
for p in $TOOL_PACKAGES; do
    dpkg-query -W -f='${Status}' "$p" 2>/dev/null | grep -q 'ok installed' || missing="$missing $p"
done
if [ -z "$missing" ]; then
    ok "All tools already present; nothing to install or remove."
elif ! have apt-get; then
    bad "apt-get not found: tests whose tool is missing are skipped."
else
    dpkg-query -W -f='${Package}\n' 2>/dev/null | sort > "$PKGS_BEFORE"
    APT_TOUCHED=1
    waited=0
    while pgrep -f 'bin/unattended-upgrade( |$)' >/dev/null || pgrep -x apt-get >/dev/null || pgrep -x dpkg >/dev/null; do
        [ "$waited" -eq 0 ] && info "Another package job is running (automatic updates?); waiting..."
        waited=$((waited + 10)); [ "$waited" -ge 900 ] && break
        sleep 10
    done
    info "Installing:$missing"
    # dpkg must never be cut off half way: the install ignores Ctrl-C.
    # shellcheck disable=SC2086
    if (trap '' INT; export DEBIAN_FRONTEND=noninteractive
        apt-get -o DPkg::Lock::Timeout=600 update -q >/dev/null 2>&1
        apt-get -o DPkg::Lock::Timeout=600 install -y -q --no-install-recommends $missing >/dev/null 2>&1); then
        ok "Installed:$missing (with their dependencies; all are purged at the end)"
    else
        bad "apt-get could not install every tool (offline?); tests whose tool is missing are skipped."
    fi
fi
have python3 || { bad "python3 is missing: results cannot be parsed."; exit 1; }

# ------------------------------------------------------------------------------------------
# /proc/stat helpers: "user nice system idle iowait irq softirq steal".
cpu_snap() { awk '/^cpu / {print $2, $3, $4, $5, $6, $7, $8, $9; exit}' /proc/stat; }
# cpu_delta <before> <after>: "<steal %> <busy %>"
cpu_delta() {
    awk -v a="$1" -v b="$2" 'BEGIN {
        split(a, x, " "); split(b, y, " "); t = 0
        for (i = 1; i <= 8; i++) { d[i] = y[i] - x[i]; t += d[i] }
        if (t <= 0) { print "0 0"; exit }
        printf "%.2f %.1f\n", d[8] * 100 / t, (t - d[4] - d[5]) * 100 / t }'
}
avg_mhz() { awk -F: '/^cpu MHz/ {s += $2; n++} END {if (n) printf "%.0f", s / n}' /proc/cpuinfo; }
lscpu_val() { lscpu 2>/dev/null | awk -F: -v k="$1" '$1 == k {sub(/^[ \t]+/, "", $2); print $2; exit}'; }
spec_row() { printf '  %-20s %-22s %-38s %s\n' "$1" "$2" "$3" "$4"; }

# ------------------------------------------------------------------------------------------
head_ "Spec (sold: ${EXPECT_VCPU} cores AMD EPYC 3rd gen 'Milan', ${EXPECT_RAM_GB} GB RAM, ${EXPECT_DISK_GB} GB SSD, 10 Gbps, D-496)"
NCPU="$(nproc --all)"
cpu_model="$(lscpu_val 'Model name')"
cpu_vendor="$(lscpu_val 'Vendor ID')"
family="$(awk -F: '/^cpu family/ {gsub(/ /, "", $2); print $2; exit}' /proc/cpuinfo)"
model="$(awk -F: '/^model[ \t]*:/ {gsub(/ /, "", $2); print $2; exit}' /proc/cpuinfo)"
microcode="$(awk -F: '/^microcode/ {gsub(/ /, "", $2); print $2; exit}' /proc/cpuinfo)"
sockets="$(lscpu_val 'Socket(s)')"; cores_ps="$(lscpu_val 'Core(s) per socket')"; tpc="$(lscpu_val 'Thread(s) per core')"
hv_vendor="$(lscpu_val 'Hypervisor vendor')"
virt="$(systemd-detect-virt 2>/dev/null || echo unknown)"
flags=" $(awk -F: '/^flags/ {print $2; exit}' /proc/cpuinfo) "
has_flag() { [[ "$flags" == *" $1 "* ]]; }

gen="unknown"
if [ "$cpu_vendor" = AuthenticAMD ]; then
    case "$family" in
        23) gen="Zen 1/2 (EPYC 1st/2nd gen, Naples/Rome): older than sold" ;;
        25) if [ "${model:-0}" -lt 16 ]; then gen="Zen 3 (EPYC 3rd gen, Milan)"
            elif [ "${model:-0}" -lt 32 ] || [ "${model:-0}" -ge 160 ]; then gen="Zen 4 (EPYC 4th gen, Genoa/Bergamo): newer than sold"
            else gen="Zen 3/4 family 25 model $model"; fi ;;
        26) gen="Zen 5 (EPYC 5th gen, Turin): newer than sold" ;;
    esac
    [[ "$cpu_model" == *Milan* ]] && gen="Zen 3 (EPYC 3rd gen, Milan)"
elif [ "$cpu_vendor" = GenuineIntel ]; then
    gen="Intel, not AMD EPYC"
fi
case "$gen" in
    *Milan*|*newer*) cpu_v="[ok]" ;;
    unknown) cpu_v="[--]" ;;
    *) cpu_v="[!!]" ;;
esac
[ "$NCPU" -ge "$EXPECT_VCPU" ] && vcpu_v="[ok]" || vcpu_v="[!!]"

mem_kb="$(awk '/^MemTotal/ {print $2}' /proc/meminfo)"
avail_kb="$(awk '/^MemAvailable/ {print $2}' /proc/meminfo)"
swap_kb="$(awk '/^SwapTotal/ {print $2}' /proc/meminfo)"
mem_gib="$(awk -v k="$mem_kb" 'BEGIN {printf "%.1f", k / 1048576}')"
# MemTotal is a little under the RAM given (the kernel keeps some), and 24 GB may be sold as 24 x 10^9 bytes.
ge "$(awk -v k="$mem_kb" 'BEGIN {print k / 1048576}')" "$(awk -v g="$EXPECT_RAM_GB" 'BEGIN {print g * 0.88}')" && ram_v="[ok]" || ram_v="[!!]"
dmi_ram_gb=""
if have dmidecode; then
    dmi_ram_gb="$(dmidecode -t 17 2>/dev/null | awk '/^\tSize: [0-9]+ (MB|GB)/ {s += ($3 == "GB" ? $2 * 1024 : $2)} END {if (s) printf "%.1f", s / 1024}')"
fi

disk_src="$(findmnt -no SOURCE --target "$BENCH_DIR" 2>/dev/null | head -n 1)"
disk_fs="$(findmnt -no FSTYPE --target "$BENCH_DIR" 2>/dev/null | head -n 1)"
disk_name=""
[ -b "$disk_src" ] && disk_name="$(lsblk -slno NAME,TYPE "$disk_src" 2>/dev/null | awk '$2 == "disk" {print $1; exit}')"
disk_bytes="" disk_rota="" disk_model="" disk_kind="unknown" disk_sched="" disk_discard=""
if [ -n "$disk_name" ]; then
    disk_bytes="$(lsblk -dbno SIZE "/dev/$disk_name" 2>/dev/null)"
    disk_rota="$(lsblk -dno ROTA "/dev/$disk_name" 2>/dev/null | tr -d ' ')"
    disk_model="$(lsblk -dno MODEL "/dev/$disk_name" 2>/dev/null | sed 's/ *$//')"
    disk_tran="$(lsblk -dno TRAN "/dev/$disk_name" 2>/dev/null | tr -d ' ')"
    disk_sched="$(sed -n 's/.*\[\(.*\)\].*/\1/p' "/sys/block/$disk_name/queue/scheduler" 2>/dev/null)"
    disk_discard="$(lsblk -dno DISC-GRAN "/dev/$disk_name" 2>/dev/null | tr -d ' ')"
    case "$disk_name" in
        nvme*) disk_kind="NVMe" ;;
        vd*) disk_kind="virtio-blk" ;;
        xvd*) disk_kind="Xen block" ;;
        sd*) [ "${disk_tran:-}" = sata ] && disk_kind="SATA" || disk_kind="SCSI (virtio-scsi or SAS)" ;;
    esac
fi
disk_gb="$(awk -v b="${disk_bytes:-0}" 'BEGIN {printf "%.0f", b / 1e9}')"
disk_v="[--]"
if [ -n "$disk_bytes" ]; then
    ge "$disk_gb" "$(awk -v g="$EXPECT_DISK_GB" 'BEGIN {print g * 0.95}')" && disk_v="[ok]" || disk_v="[!!]"
    [ "$disk_rota" = 1 ] && disk_v="[!!]"
fi

iface="$(ip route show default 2>/dev/null | awk '{for (i = 1; i < NF; i++) if ($i == "dev") {print $(i + 1); exit}}')"
nic_speed="" nic_driver="" nic_mtu="" nic_queues=""
if [ -n "$iface" ]; then
    nic_speed="$(cat "/sys/class/net/$iface/speed" 2>/dev/null)"
    nic_driver="$(basename "$(readlink -f "/sys/class/net/$iface/device/driver" 2>/dev/null)" 2>/dev/null)"
    [ -z "$nic_driver" ] || [ "$nic_driver" = driver ] && have ethtool && nic_driver="$(ethtool -i "$iface" 2>/dev/null | awk '/^driver:/ {print $2}')"
    nic_mtu="$(cat "/sys/class/net/$iface/mtu" 2>/dev/null)"
    nic_queues="$(find "/sys/class/net/$iface/queues" -maxdepth 1 -name 'rx-*' 2>/dev/null | wc -l)"
fi
case "${nic_speed:-}" in
    ''|-1|0) nic_shown="not reported (${nic_driver:-?})"; nic_v="[--]" ;;
    *) nic_shown="${nic_speed} Mb/s (${nic_driver:-?})"; [ "$nic_speed" -ge "$EXPECT_NIC_MBPS" ] && nic_v="[ok]" || nic_v="[!!]" ;;
esac
read -r v4pub v4priv v6pub _ < <(ip -o addr show scope global 2>/dev/null | python3 -I "$HELPER" addrs)
[ "${v4pub:-0}" -ge 1 ] && ip_v="[ok]" || ip_v="[!!]"

spec_row "Item" "Sold" "Measured" ""
spec_row "CPU generation" "EPYC 3rd gen (Milan)" "$gen" "$cpu_v"
spec_row "vCPUs" "$EXPECT_VCPU" "$NCPU (${sockets:-?} socket x ${cores_ps:-?} cores x ${tpc:-?} threads)" "$vcpu_v"
spec_row "RAM" "${EXPECT_RAM_GB} GB" "${mem_gib} GiB in the OS${dmi_ram_gb:+, ${dmi_ram_gb} GiB in firmware}" "$ram_v"
case "$disk_rota" in 0) rota_txt=ssd ;; 1) rota_txt=SPINNING ;; *) rota_txt="?" ;; esac
spec_row "Disk" "${EXPECT_DISK_GB} GB SSD" "${disk_gb} GB, ${disk_kind}, ${rota_txt}" "$disk_v"
spec_row "Network port" "10 Gbps" "$nic_shown" "$nic_v"
spec_row "Public IPv4" "1" "${v4pub:-0} public, ${v4priv:-0} private; IPv6 ${v6pub:-0} global" "$ip_v"
echo
info "CPU: ${cpu_model:-unknown} (${cpu_vendor:-?}, family ${family:-?}, model ${model:-?}, microcode ${microcode:-?})"
info "     $(lscpu_val 'CPU MHz' | grep . || avg_mhz) MHz now, max $(lscpu_val 'CPU max MHz' | grep . || echo 'not shown'); virtualisation: ${virt}${hv_vendor:+ (hypervisor ${hv_vendor})}"
fl=""
for f in avx2 aes vaes sha_ni pclmulqdq vpclmulqdq avx512f; do has_flag "$f" && fl="$fl $f" || fl="$fl -$f"; done
info "     flags:$fl"
if has_flag avx512f; then
    info "     avx512f is present: Milan has no AVX-512, so this is Zen 4 or newer (or not AMD)."
else
    info "     no avx512f: as expected on Milan."
fi
if [ "${tpc:-1}" -ge 2 ]; then
    info "     \"${EXPECT_VCPU} cores\" here means ${NCPU} threads on $((NCPU / tpc)) physical cores (SMT is shown to the VM)."
else
    info "     Each vCPU is shown as its own core; the host may still place them on SMT threads (steal and jitter below tell more)."
fi
info "RAM: ${mem_gib} GiB total, $(awk -v k="$avail_kb" 'BEGIN {printf "%.1f", k / 1048576}') GiB available, swap $(awk -v k="$swap_kb" 'BEGIN {printf "%.1f", k / 1048576}') GiB"
info "Disk for $BENCH_DIR: ${disk_name:-?} ${disk_model:+($disk_model) }fs ${disk_fs:-?}, scheduler ${disk_sched:-?}, discard ${disk_discard:-?}"
info "Network: ${iface:-no default route}, MTU ${nic_mtu:-?}, ${nic_queues:-?} receive queue(s). A 10 Gbps port is usually shared (fair use)."
REPORT+=("SPEC  cpu ${cpu_model:-?} | ${gen} ${cpu_v} | ${NCPU} vCPU (${sockets:-?}s x ${cores_ps:-?}c x ${tpc:-?}t) ${vcpu_v} | flags${fl}")
REPORT+=("      ram ${mem_gib} GiB${dmi_ram_gb:+ (fw ${dmi_ram_gb})} ${ram_v} swap $(awk -v k="$swap_kb" 'BEGIN {printf "%.1f", k / 1048576}') | disk ${disk_gb} GB ${disk_kind} rota=${disk_rota:-?} ${disk_fs:-?} ${disk_v} | nic ${nic_shown} mtu ${nic_mtu:-?} ${nic_v} | ipv4 pub ${v4pub:-0} priv ${v4priv:-0}, ipv6 ${v6pub:-0} ${ip_v}")

# ------------------------------------------------------------------------------------------
head_ "Host overcommit: can the host take CPU or RAM from this VM?"
hv_dmesg="$(dmesg 2>/dev/null | grep -o 'Hypervisor detected: .*' | head -n 1 || true)"
info "Hypervisor: ${virt}${hv_vendor:+, lscpu says ${hv_vendor}}; ${hv_dmesg:-no hypervisor line in dmesg}"
balloon_dev="" balloon_drv="" balloon_feat=""
for d in /sys/bus/virtio/devices/*; do
    [ "$(cat "$d/device" 2>/dev/null)" = 0x0005 ] || continue
    balloon_dev="$(basename "$d")"
    balloon_drv="$(basename "$(readlink -f "$d/driver" 2>/dev/null)" 2>/dev/null)"
    feats="$(cat "$d/features" 2>/dev/null)"
    names=(must-tell-host stats deflate-on-oom free-page-hint page-poison free-page-reporting)
    for i in 0 1 2 3 4 5; do [ "${feats:$i:1}" = 1 ] && balloon_feat="$balloon_feat ${names[$i]}"; done
done
balloon_pages="$(awk '/^nr_balloon_pages/ {print $2}' /proc/vmstat)"
balloon_inflate="$(awk '/^balloon_inflate/ {print $2}' /proc/vmstat)"
balloon_blocked=0
grep -qsE '^(blacklist|install) +virtio_balloon' /etc/modprobe.d/*.conf && balloon_blocked=1
if [ -z "$balloon_dev" ]; then
    ok "No memory balloon device: the host cannot reclaim RAM through a balloon."
    balloon_short="no device"
elif [ -n "$balloon_drv" ] && [ "$balloon_drv" != "$balloon_dev" ]; then
    bad "Balloon device present and driver ${balloon_drv} loaded: the host can inflate it and take RAM back."
    info "Features:${balloon_feat:- none}. Currently in the balloon: $(( ${balloon_pages:-0} * 4 / 1024 )) MB; pages inflated since boot: ${balloon_inflate:-0}."
    balloon_short="driver loaded, now $(( ${balloon_pages:-0} * 4 / 1024 )) MB, inflated since boot ${balloon_inflate:-0} pages${balloon_feat:+,$balloon_feat}"
else
    ok "Balloon device present but no driver bound$([ "$balloon_blocked" = 1 ] && echo ' (blocked in modprobe.d)'): the host cannot inflate it."
    balloon_short="device, no driver"
fi
if [ -n "$dmi_ram_gb" ]; then
    gap="$(awk -v f="$dmi_ram_gb" -v k="$mem_kb" 'BEGIN {printf "%.1f", (f * 1048576 - k) * 100 / (f * 1048576)}')"
    if ge "$gap" 6; then
        bad "The OS sees ${gap} % less RAM than the firmware reports (${mem_gib} of ${dmi_ram_gb} GiB): a balloon or a hidden reservation."
    else
        ok "The OS sees ${mem_gib} of ${dmi_ram_gb} GiB the firmware reports (${gap} % kept by the kernel: normal)."
    fi
fi
info "Host-side swapping and KSM (page sharing between VMs) happen on the host and cannot be seen from inside;"
info "they show up as slow memory or steal below. KSM inside this VM: $( [ "$(cat /sys/kernel/mm/ksm/run 2>/dev/null)" = 1 ] && echo on || echo off)."

s1="$(cpu_snap)"; sleep "$IDLE_T"; s2="$(cpu_snap)"
read -r steal_idle busy_idle <<< "$(cpu_delta "$s1" "$s2")"
info "CPU steal while idle (${IDLE_T} s): ${steal_idle} % (busy ${busy_idle} %)."

# Timing jitter: the same small piece of work on every vCPU at once. On dedicated cores the times stay
# steady; on shared cores other VMs push some runs much longer.
pids=()
for ((c = 0; c < NCPU; c++)); do
    python3 -I "$HELPER" jitter "$c" "$JITTER_N" > "$WORK/jitter.$c" 2>/dev/null &
    pids+=($!)
done
sj1="$(cpu_snap)"
BG_PIDS=("${pids[@]}"); wait "${pids[@]}" 2>/dev/null; BG_PIDS=()
sj2="$(cpu_snap)"
read -r steal_jit _ <<< "$(cpu_delta "$sj1" "$sj2")"
jit_p99="$(cat "$WORK"/jitter.* 2>/dev/null | sort -k3 -n | awk '{a[NR] = $3} END {if (NR) print a[int((NR + 1) / 2)]}')"
jit_max="$(cat "$WORK"/jitter.* 2>/dev/null | sort -k4 -n | tail -n 1 | awk '{print $4}')"
info "Timing jitter on all ${NCPU} vCPUs at once: p99/median $(fmt "$jit_p99" 2) (typical vCPU), worst max/median $(fmt "$jit_max" 1); steal during it ${steal_jit} %."
STEAL_IDLE="$steal_idle" STEAL_JIT="$steal_jit"

# ------------------------------------------------------------------------------------------
head_ "CPU"
sb_eps() { sysbench cpu --cpu-max-prime=20000 --threads="$1" --time="$2" run 2>/dev/null | awk '/events per second/ {print $4}'; }
cpu1="" cpuN="" scale="" sustain_drop="" steal_load="" mtx="" crypt="" aes1="" aesN="" sha1="" shaN=""
if have sysbench; then
    cpu1="$(sb_eps 1 "$CPU_T")"
    s1="$(cpu_snap)"; cpuN="$(sb_eps "$NCPU" "$CPU_T")"; s2="$(cpu_snap)"
    read -r steal_n _ <<< "$(cpu_delta "$s1" "$s2")"
    scale="$(awk -v a="$cpuN" -v b="$cpu1" 'BEGIN {if (b > 0) printf "%.2f", a / b}')"
    info "sysbench cpu (primes to 20000): 1 thread $(fmt "$cpu1" 0) events/s, ${NCPU} threads $(fmt "$cpuN" 0) events/s"
    info "Scaling ${scale} x of ${NCPU} (close to ${NCPU} = every vCPU does full work; much lower = shared or SMT siblings)."
    info "Steal during the all-thread run: ${steal_n} %"

    info "Sustained all-core load, ${WINDOWS} x ${WINDOW_T} s (throttling or a host taking time back shows as a drop):"
    printf '       %-7s %-12s %-9s %s\n' window events/s steal% MHz
    eps_list=()
    s_all1="$(cpu_snap)"
    for ((w = 1; w <= WINDOWS; w++)); do
        a="$(cpu_snap)"; e="$(sb_eps "$NCPU" "$WINDOW_T")"; m="$(avg_mhz)"; b="$(cpu_snap)"
        read -r st _ <<< "$(cpu_delta "$a" "$b")"
        printf '       %-7s %-12s %-9s %s\n' "$w" "$(fmt "$e" 0)" "$st" "${m:-?}"
        eps_list+=("${e:-0}")
    done
    s_all2="$(cpu_snap)"
    read -r steal_load _ <<< "$(cpu_delta "$s_all1" "$s_all2")"
    sustain_drop="$(printf '%s\n' "${eps_list[@]}" | awk 'NR == 1 {f = $1} {l = $1; if (min == "" || $1 < min) min = $1} END {if (f > 0) printf "%.1f", (f - min) * 100 / f}')"
    info "Lowest window is ${sustain_drop} % below the first; steal under sustained load ${steal_load} %."
else
    todo "sysbench missing: CPU speed not measured."
fi
STEAL_LOAD="${steal_load:-${steal_n:-}}"
if have stress-ng; then
    ng() { stress-ng "--$1" "$NCPU" -t "$CPU_T" --metrics-brief --yaml "$WORK/$1.yaml" >/dev/null 2>&1
           awk '/bogo-ops-per-second-real-time/ {print $2; exit}' "$WORK/$1.yaml" 2>/dev/null; }
    mtx="$(ng matrix)"; crypt="$(ng crypt)"
    info "stress-ng, ${NCPU} workers, ${CPU_T} s: matrix $(fmt "$mtx" 0) bogo-ops/s, crypt $(fmt "$crypt" 0) bogo-ops/s"
else
    todo "stress-ng missing: matrix and crypt not measured."
fi
if have openssl; then
    ossl() { # ossl <evp> [multi]: MB/s on 16 KB blocks
        local extra=()
        [ -z "${2:-}" ] || extra=(-multi "$2")
        openssl speed -seconds "$OSSL_T" -bytes 16384 "${extra[@]}" -evp "$1" 2>/dev/null \
            | awk -v a="$1" 'tolower($1) == tolower(a) {v = $NF; sub(/k$/, "", v); printf "%.0f", v / 1000}'
    }
    aes1="$(ossl aes-256-gcm)"; aesN="$(ossl aes-256-gcm "$NCPU")"
    sha1="$(ossl sha256)"; shaN="$(ossl sha256 "$NCPU")"
    info "openssl (16 KB blocks): aes-256-gcm $(fmt "$aes1") MB/s on 1 core, $(fmt "$aesN") MB/s on all; sha256 $(fmt "$sha1") / $(fmt "$shaN") MB/s"
fi
REPORT+=("CPU   sysbench 1t $(fmt "$cpu1") ev/s, ${NCPU}t $(fmt "$cpuN") ev/s (x${scale:-n/a}) | sustained drop ${sustain_drop:-n/a} % | stress-ng matrix $(fmt "$mtx") crypt $(fmt "$crypt") | aes-gcm $(fmt "$aes1")/$(fmt "$aesN") MB/s sha256 $(fmt "$sha1")/$(fmt "$shaN") MB/s")

# Host verdict (needs the steal under load from the CPU section).
host_kind="unclear"
# Steal is the hard evidence; jitter alone (it also catches the VM's own noise) needs to be large.
if ge "${STEAL_LOAD:-0}" 5 || ge "${jit_p99:-0}" 2.5; then
    host_kind="shared/oversubscribed"
elif ge "${STEAL_LOAD:-0}" 1 || ge "${jit_p99:-0}" 1.3; then
    host_kind="shared, mild contention"
elif [ -n "${STEAL_LOAD:-}" ]; then
    host_kind="dedicated-like"
fi
REPORT+=("HOST  ${virt}${hv_vendor:+/$hv_vendor} | balloon: ${balloon_short:-?} | steal idle ${STEAL_IDLE} %, jitter-run ${STEAL_JIT} %, load ${STEAL_LOAD:-n/a} % | jitter p99/med $(fmt "$jit_p99" 2) max/med $(fmt "$jit_max" 1) | ${host_kind}")

# ------------------------------------------------------------------------------------------
head_ "RAM"
mr1="" mrN="" mw1="" mwN="" mrnd="" vm_result="not run"
if have sysbench; then
    sb_mem() { # sb_mem <read|write> <threads> [rnd]: MiB/s
        sysbench memory --memory-block-size="${4:-1M}" --memory-total-size=100T --memory-oper="$1" \
            --memory-access-mode="${3:-seq}" --threads="$2" --time="$CPU_T" run 2>/dev/null \
            | sed -n 's/.*(\([0-9.]*\) MiB\/sec).*/\1/p'
    }
    mr1="$(sb_mem read 1)"; mrN="$(sb_mem read "$NCPU")"; mw1="$(sb_mem write 1)"; mwN="$(sb_mem write "$NCPU")"
    mrnd="$(sb_mem read 1 rnd 1G)"
    info "sysbench memory, 1 MB blocks: read $(fmt "$mr1") MiB/s (1 thread), $(fmt "$mrN") MiB/s (${NCPU}); write $(fmt "$mw1") / $(fmt "$mwN") MiB/s"
    info "Random reads across 1 GiB (1 thread): $(fmt "$mrnd") MiB/s, about $(awk -v m="${mrnd:-0}" 'BEGIN {if (m > 0) printf "%.1f", 8e9 / (m * 1048576); else printf "n/a"}') ns per 8-byte read"
else
    todo "sysbench missing: memory speed not measured."
fi
if have stress-ng; then
    workers=$(( NCPU < 4 ? NCPU : 4 ))
    avail_mb="$(awk '/^MemAvailable/ {printf "%d", $2 / 1024}' /proc/meminfo)"
    per_mb=$(( avail_mb * 70 / 100 / workers ))
    mce_before="$(dmesg 2>/dev/null | grep -ciE 'hardware error|machine check|edac')"
    info "Memory stability: ${workers} workers x ${per_mb} MB (70 % of available), every write verified, ${VM_T} s..."
    if stress-ng --vm "$workers" --vm-bytes "${per_mb}M" --vm-keep --verify --vm-method all -t "$VM_T" > "$WORK/vm.err" 2>&1; then
        vm_result="pass"
    else
        vm_result="FAIL"
    fi
    mce_after="$(dmesg 2>/dev/null | grep -ciE 'hardware error|machine check|edac')"
    [ "${mce_after:-0}" -gt "${mce_before:-0}" ] && vm_result="$vm_result, new hardware errors in dmesg"
    if [ "$vm_result" = pass ]; then ok "No memory errors (${workers} x ${per_mb} MB verified)."
    else bad "Memory test: $vm_result"; grep -iE 'fail|error' "$WORK/vm.err" | head -n 5 | sed 's/^/       /'; fi
fi
REPORT+=("RAM   read $(fmt "$mr1")/$(fmt "$mrN") MiB/s write $(fmt "$mw1")/$(fmt "$mwN") MiB/s (1t/${NCPU}t) | random 1 GiB $(fmt "$mrnd") MiB/s | stress-ng vm verify ${vm_result}")

# ------------------------------------------------------------------------------------------
head_ "Disk ($BENCH_DIR, ${FILE_GB} GB test file, ${RUNTIME} s per test)"
declare -A D=()
if ! have fio; then
    todo "fio missing: disk not measured."
else
    ENGINE=libaio DIRECT=1
    info "Writing the ${FILE_GB} GB test file..."
    t0="$(date +%s.%N)"
    fio --name=prefill --filename="$TESTFILE" --size="${FILE_GB}G" --rw=write --bs=1M --iodepth=32 \
        --ioengine=libaio --direct=1 --end_fsync=1 --output-format=json --output="$WORK/prefill.json" >/dev/null 2>"$WORK/prefill.err" \
        || { DIRECT=0; fio --name=prefill --filename="$TESTFILE" --size="${FILE_GB}G" --rw=write --bs=1M \
             --ioengine=psync --end_fsync=1 --output-format=json --output="$WORK/prefill.json" >/dev/null 2>&1; }
    t1="$(date +%s.%N)"
    info "Done in $(awk -v a="$t0" -v b="$t1" 'BEGIN {printf "%.0f", b - a}') s ($(awk -v a="$t0" -v b="$t1" -v g="$FILE_GB" 'BEGIN {printf "%.0f", g * 1073.7 / (b - a)}') MB/s including the final flush)."
    [ "$DIRECT" = 1 ] || bad "Direct I/O does not work on this filesystem: results include the page cache."
    if fio --enghelp=io_uring >/dev/null 2>&1 && [ "$(cat /proc/sys/kernel/io_uring_disabled 2>/dev/null || echo 0)" = 0 ] \
        && fio --name=probe --filename="$TESTFILE" --size=16M --rw=read --bs=4k --ioengine=io_uring --direct="$DIRECT" \
            --runtime=1 --time_based --output-format=terse >/dev/null 2>&1; then
        ENGINE=io_uring
    elif [ "$DIRECT" = 0 ]; then
        ENGINE=psync
    fi
    info "Engine ${ENGINE}, direct=${DIRECT}. Each test: ${RAMP} s warm-up, then ${RUNTIME} s."
    printf '       %-26s %10s %9s %10s %10s\n' test MB/s IOPS "avg us" "p99 us"
    fio_job() { # fio_job <key> <label> <rw> <bs> <iodepth> <numjobs> [extra fio options]
        local key="$1" label="$2" rw="$3" bs="$4" qd="$5" nj="$6"; shift 6
        timeout $((RUNTIME + RAMP + 180)) fio --name="$key" --filename="$TESTFILE" --size="${FILE_GB}G" --rw="$rw" --bs="$bs" \
            --iodepth="$qd" --numjobs="$nj" --ioengine="$ENGINE" --direct="$DIRECT" --time_based --runtime="$RUNTIME" \
            --ramp_time="$RAMP" --group_reporting --norandommap --randrepeat=0 --lat_percentiles=1 \
            --output-format=json --output="$WORK/$key.json" "$@" >/dev/null 2>"$WORK/$key.err"
        local r
        r="$(python3 -I "$HELPER" fio "$WORK/$key.json" 2>/dev/null)" || { printf '       %-26s %s\n' "$label" "failed: $(head -c 120 "$WORK/$key.err")"; return; }
        D[$key]="$r"
        # shellcheck disable=SC2086
        set -- $r
        [ "$rw" = write ] || [ "$rw" = randwrite ] || printf '       %-26s %10s %9s %10s %10s\n' "$label read" "$1" "$2" "$3" "$4"
        [ "$rw" = read ] || [ "$rw" = randread ] || printf '       %-26s %10s %9s %10s %10s\n' "$label write" "$5" "$6" "$7" "$8"
        [ "${9:-0}" = 0.0 ] || printf '       %-26s %10s %9s %10s %10s\n' "  fdatasync" "" "" "$9" "${10}"
    }
    fio_job seqr  "seq 1M QD32"            read      1M 32 1
    fio_job seqw  "seq 1M QD32"            write     1M 32 1
    fio_job r4q1  "rand 4k QD1"            randread  4k 1  1
    fio_job w4q1  "rand 4k QD1"            randwrite 4k 1  1
    fio_job r4q32 "rand 4k QD32 x4"        randread  4k 32 4
    fio_job w4q32 "rand 4k QD32 x4"        randwrite 4k 32 4
    fio_job r8q32 "rand 8k QD32 x4"        randread  8k 32 4
    fio_job w8q32 "rand 8k QD32 x4"        randwrite 8k 32 4
    fio_job r64   "rand 64k QD16 x4"       randread  64k 16 4
    fio_job w64   "rand 64k QD16 x4"       randwrite 64k 16 4
    fio_job mix   "mixed 70/30 4k QD16 x4" randrw    4k 16 4 --rwmixread=70
    # PostgreSQL WAL: small writes, each followed by fdatasync (like pg_test_fsync).
    ENGINE_SAVE="$ENGINE"; ENGINE=sync
    fio_job wal   "WAL 8k + fdatasync QD1" write     8k 1  1 --fdatasync=1 --direct=0 --size=1G
    ENGINE="$ENGINE_SAVE"
    rm -f "$TESTFILE"
fi
# dget <key> <field 1-10>
dget() { [ -n "${D[$1]:-}" ] && awk -v f="$2" '{print $f}' <<< "${D[$1]}"; }
w4q1_iops="$(dget w4q1 6)"; r4q1_iops="$(dget r4q1 2)"; r4q1_lat="$(dget r4q1 3)"; r4q32_iops="$(dget r4q32 2)"
wal_iops="$(dget wal 6)"; wal_p99="$(dget wal 10)"; seqr_mb="$(dget seqr 1)"; seqw_mb="$(dget seqw 5)"
REPORT+=("DISK  ${disk_kind} ${disk_fs:-?} ${ENGINE:-}: seq R $(fmt "$seqr_mb") W $(fmt "$seqw_mb") MB/s | 4k QD1 R $(fmt "$r4q1_iops") IOPS ($(fmt "$r4q1_lat") us) W $(fmt "$w4q1_iops") IOPS | 4k QD32x4 R $(fmt "$r4q32_iops") W $(fmt "$(dget w4q32 6)") IOPS")
REPORT+=("      8k QD32x4 R $(fmt "$(dget r8q32 2)") W $(fmt "$(dget w8q32 6)") IOPS | 64k R $(fmt "$(dget r64 1)") W $(fmt "$(dget w64 5)") MB/s | 70/30 R $(fmt "$(dget mix 2)") W $(fmt "$(dget mix 6)") IOPS (p99 R $(fmt "$(dget mix 4)") us) | WAL fdatasync $(fmt "$wal_iops")/s p99 $(fmt "$wal_p99") us")

# ------------------------------------------------------------------------------------------
NET_CF_DOWN="" NET_CF_DOWN4="" NET_CF_UP="" NET_RTT="" NET_GHCR="" NET_COLO=""
declare -A IP_DOWN=() IP_UP=()
if [ "$SKIP_NET" = 1 ]; then
    head_ "Network: skipped (SKIP_NET=1)"
    REPORT+=("NET   skipped")
elif ! have curl; then
    head_ "Network"
    todo "curl missing: network not measured."
else
    head_ "Network (this server's own address is never printed)"
    trace="$(curl -s --max-time 10 https://speed.cloudflare.com/cdn-cgi/trace 2>/dev/null)"
    NET_COLO="$(sed -n 's/^colo=//p' <<< "$trace")"
    info "Cloudflare answers from data centre ${NET_COLO:-?} ($(sed -n 's/^loc=//p' <<< "$trace" | grep . || echo '?'); CGK = Jakarta, SIN = Singapore)."
    bytes=$((NET_MB * 1000000))
    r="$(curl -s -o /dev/null --max-time 90 -w '%{speed_download} %{http_code}' "https://speed.cloudflare.com/__down?bytes=${bytes}" 2>/dev/null)"
    [ "${r##* }" = 200 ] && NET_CF_DOWN="$(awk -v s="${r%% *}" 'BEGIN {printf "%.0f", s * 8 / 1e6}')"
    for i in 1 2 3 4; do
        curl -s -o /dev/null --max-time 90 -w '%{size_download} %{time_total}\n' \
            "https://speed.cloudflare.com/__down?bytes=${bytes}" > "$WORK/dl.$i" 2>/dev/null &
        BG_PIDS+=($!)
    done
    wait "${BG_PIDS[@]}" 2>/dev/null; BG_PIDS=()
    NET_CF_DOWN4="$(cat "$WORK"/dl.* 2>/dev/null | awk '$1 > 0 {s += $1; if ($2 > t) t = $2} END {if (t > 0) printf "%.0f", s * 8 / t / 1e6}')"
    r="$(head -c $((bytes / 2)) /dev/zero | curl -s -o /dev/null --max-time 90 -w '%{speed_upload} %{http_code}' \
        --data-binary @- https://speed.cloudflare.com/__up 2>/dev/null)"
    [ "${r##* }" = 200 ] && NET_CF_UP="$(awk -v s="${r%% *}" 'BEGIN {printf "%.0f", s * 8 / 1e6}')"
    info "Cloudflare download: $(fmt "$NET_CF_DOWN") Mbps (1 stream, ${NET_MB} MB), $(fmt "$NET_CF_DOWN4") Mbps (4 streams); upload $(fmt "$NET_CF_UP") Mbps"
    rtts=""
    for i in 1 2 3 4 5; do
        rtts="$rtts $(curl -s -o /dev/null --max-time 5 -w '%{time_connect}' https://1.1.1.1/cdn-cgi/trace 2>/dev/null)"
    done
    NET_RTT="$(tr ' ' '\n' <<< "$rtts" | awk '$1 > 0 {v = $1 * 1000; if (m == "" || v < m) m = v} END {if (m != "") printf "%.1f", m}')"
    ping_line=""
    have ping && ping_line="$(ping -n -q -c 10 -i 0.2 -W 2 1.1.1.1 2>/dev/null | awk -F'[/ ]' '/^rtt|^round-trip/ {print "ping min/avg/max " $7 "/" $8 "/" $9 " ms"}')"
    info "Latency to 1.1.1.1: TCP connect $(fmt "$NET_RTT" 1) ms (best of 5)${ping_line:+; $ping_line}"
    g="$(curl -s -o /dev/null --max-time 15 -w '%{http_code} %{time_connect} %{time_appconnect}' https://ghcr.io/v2/ 2>/dev/null)"
    read -r g_code g_conn g_tls <<< "$g"
    if [ "${g_code:-000}" = 401 ] || [ "${g_code:-000}" = 200 ]; then
        NET_GHCR="$(awk -v c="$g_conn" -v t="$g_tls" 'BEGIN {printf "%.0f/%.0f ms", c * 1000, t * 1000}')"
        ok "GitHub Container Registry reachable (HTTP ${g_code}; TCP/TLS ${NET_GHCR})."
    else
        bad "GitHub Container Registry not reachable (HTTP ${g_code:-none}): image pulls will fail."
        NET_GHCR="unreachable"
    fi

    if have iperf3; then
        info "iperf3 to public servers (4 streams, ${IPERF_T} s each way; busy servers are skipped):"
        for entry in "${IPERF_SERVERS[@]}"; do
            IFS='|' read -r region label host range <<< "$entry"
            first="${range%-*}"; last="${range#*-}"; [ -n "$last" ] || last="$first"
            got=""
            for _ in 1 2 3 4; do
                port=$(( first + RANDOM % (last - first + 1) ))
                timeout $((IPERF_T + 15)) iperf3 -c "$host" -p "$port" -t "$IPERF_T" -P 4 -J --connect-timeout 3000 -R > "$WORK/ip.json" 2>/dev/null
                read -r st down <<< "$(python3 -I "$HELPER" iperf "$WORK/ip.json")"
                [ "$st" = ok ] || { got="$down"; continue; }
                timeout $((IPERF_T + 15)) iperf3 -c "$host" -p "$port" -t "$IPERF_T" -P 4 -J --connect-timeout 3000 > "$WORK/ip.json" 2>/dev/null
                read -r st2 up <<< "$(python3 -I "$HELPER" iperf "$WORK/ip.json")"
                [ "$st2" = ok ] || up=""
                info "  ${label}: download ${down} Mbps, upload $(fmt "$up") Mbps"
                if [ -z "${IP_DOWN[$region]:-}" ] || [ "$down" -gt "${IP_DOWN[$region]}" ]; then IP_DOWN[$region]="$down"; IP_UP[$region]="${up:-}"; fi
                got=ok
                break
            done
            [ "$got" = ok ] || info "  ${label}: no result (${got:-no answer})"
        done
        rm -f "$WORK/ip.json"
    else
        todo "iperf3 missing: no iperf3 tests."
    fi
    info "A 10 Gbps port is usually shared: single-stream results of 1-5 Gbps inside the region are normal."
    REPORT+=("NET   CF ${NET_COLO:-?} down $(fmt "$NET_CF_DOWN") (x4 $(fmt "$NET_CF_DOWN4")) up $(fmt "$NET_CF_UP") Mbps | 1.1.1.1 $(fmt "$NET_RTT" 1) ms | ghcr.io ${NET_GHCR} | iperf ID down $(fmt "${IP_DOWN[ID]:-}") up $(fmt "${IP_UP[ID]:-}") | SG down $(fmt "${IP_DOWN[SG]:-}") up $(fmt "${IP_UP[SG]:-}") Mbps")
fi

# ------------------------------------------------------------------------------------------
head_ "Summary"
# Rough guidance for SIGRAK's load (PostgreSQL, Node processes, PDF exports); see docs/server/uji-kekuatan-server.md.
verdict() { printf '  %-8s %-7s %s\n' "$1" "$2" "$3"; VERDICT+=("$1 $2"); }
if [ "$cpu_v" = "[!!]" ] || [ "$vcpu_v" = "[!!]" ] || [ "$ram_v" = "[!!]" ] || [ "$disk_v" = "[!!]" ]; then
    verdict SPEC check "Something differs from what was sold (lines marked [!!] above): ask the provider."
else
    verdict SPEC ok "CPU, vCPUs, RAM and disk match what was sold (or the value is not visible)."
fi
case "$host_kind" in
    dedicated-like) verdict HOST good "Little or no steal and steady timings: behaves like dedicated vCPUs." ;;
    "shared, mild contention") verdict HOST ok "Some steal or jitter: shared vCPUs with light neighbours. Watch the periodic check." ;;
    shared/oversubscribed) verdict HOST weak "Steal ${STEAL_LOAD:-?} % / jitter $(fmt "$jit_p99" 2): the host is busy. Ask the provider, or a dedicated-CPU plan." ;;
    *) verdict HOST n/a "Not enough data." ;;
esac
if [ -n "$cpuN" ]; then
    if ge "$scale" "$(awk -v n="$NCPU" 'BEGIN {print n * 0.8}')" && ! ge "${sustain_drop:-0}" 10; then
        verdict CPU good "All ${NCPU} vCPUs give full work (x${scale}) and hold it under sustained load."
    elif ge "$scale" "$(awk -v n="$NCPU" 'BEGIN {print n * 0.55}')"; then
        verdict CPU ok "Scaling x${scale} of ${NCPU}, sustained drop ${sustain_drop:-?} %: SMT or some sharing."
    else
        verdict CPU weak "Scaling only x${scale} of ${NCPU}: vCPUs are heavily shared."
    fi
fi
if [ "$vm_result" = pass ]; then
    verdict RAM good "${mem_gib} GiB, verified without errors."
elif [ "$vm_result" != "not run" ]; then
    verdict RAM bad "Memory errors (${vm_result}): ask the provider to move the VM."
fi
if [ -n "${wal_iops:-}" ] || [ -n "${r4q1_iops:-}" ]; then
    # PostgreSQL commits wait for the WAL fdatasync; 4k QD1 is a single query's random read.
    if ge "${wal_iops:-0}" 2000 && ge "${r4q1_iops:-0}" 5000; then
        verdict DISK good "WAL fdatasync $(fmt "$wal_iops")/s, 4k QD1 read $(fmt "$r4q1_iops") IOPS: good for PostgreSQL."
    elif ge "${wal_iops:-0}" 500 && ge "${r4q1_iops:-0}" 1500; then
        verdict DISK ok "WAL fdatasync $(fmt "$wal_iops")/s, 4k QD1 read $(fmt "$r4q1_iops") IOPS: fine for SIGRAK's start; watch commit latency."
    else
        verdict DISK weak "WAL fdatasync $(fmt "$wal_iops")/s, 4k QD1 read $(fmt "$r4q1_iops") IOPS: slow for a database (network storage?)."
    fi
fi
if [ "$SKIP_NET" != 1 ] && [ -n "$NET_CF_DOWN4$NET_CF_DOWN" ]; then
    best="$(printf '%s\n' "${NET_CF_DOWN4:-0}" "${NET_CF_DOWN:-0}" "${IP_DOWN[ID]:-0}" "${IP_DOWN[SG]:-0}" | sort -n | tail -n 1)"
    if [ "$NET_GHCR" = unreachable ]; then verdict NET bad "GitHub Container Registry not reachable."
    elif ge "$best" 1000; then verdict NET good "Best download $(fmt "$best") Mbps; Cloudflare at ${NET_COLO:-?}."
    elif ge "$best" 300; then verdict NET ok "Best download $(fmt "$best") Mbps: enough for SIGRAK, below the port's 10 Gbps."
    else verdict NET weak "Best download only $(fmt "$best") Mbps."; fi
fi

ELAPSED=$(( ($(date +%s) - START_TS + 30) / 60 ))
head_ "REPORT (paste everything between the lines into the chat)"
echo '------------------------------------------------------------------------------'
printf 'sigrak-bench v%s | %s | %s run, %s min | %s, kernel %s\n' "$BENCH_VERSION" "$(date +%Y-%m-%d)" "$MODE" "$ELAPSED" "${PRETTY_NAME:-?}" "$(uname -r)"
for line in "${REPORT[@]}"; do printf '%s\n' "$line"; done
printf 'VERDICT %s\n' "$(printf '%s | ' "${VERDICT[@]+"${VERDICT[@]}"}" | sed 's/ | $//')"
echo '------------------------------------------------------------------------------'
