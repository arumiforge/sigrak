#!/usr/bin/env bash
# Rebuild docs/data/boundaries from BIG and compare it with the committed set (RS-20, F-035, D-490).
#
#   scripts/data/boundaries/rebuild.sh [--work <dir>] [--jobs <n>] [--keep-raw | --raw <dir>]
#
# Reads the regency list from docs/data/boundaries/manifest.json, fetches every regency from BIG at full
# precision (convert.py fetch, <n> in parallel, default 4), builds the simplified set (convert.py build
# --tolerance=11), writes SHA256SUMS, and compares every GeoJSON file and manifest.json byte for byte with
# docs/data/boundaries. Used by .github/workflows/boundaries.yml and by people locally. Needs python3 (standard
# library only), xargs, sha256sum and cmp.
#
# Output in <work> (default: a new temporary folder): batas-wilayah/ (the rebuilt set) and summary.md. The raw
# full-precision download goes to <work>/raw/ and is deleted at the end unless --keep-raw is given: it never
# belongs in the repository (F-035, 65 MB for Jawa Tengah). --raw <dir> skips the fetch and builds from an
# earlier download kept with --keep-raw (it is left in place).
#
# Exit codes: 0 same as the committed set, 1 different, 2 BIG unreachable (fetch failed), 3 build failed,
# 64 usage error.
set -euo pipefail

here=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
root=$(cd "$here/../../.." && pwd)
committed="$root/docs/data/boundaries"
wilayah="$root/docs/data/wilayah/wilayah.json.gz"
work=""
jobs=4
keep_raw=0
raw=""

usage() {
  sed -n '2,18p' "${BASH_SOURCE[0]}" | sed 's/^# \{0,1\}//' >&2
  exit 64
}

while [ $# -gt 0 ]; do
  case "$1" in
    --work) [ $# -ge 2 ] || usage; work=$2; shift 2 ;;
    --jobs) [ $# -ge 2 ] || usage; jobs=$2; shift 2 ;;
    --keep-raw) keep_raw=1; shift ;;
    --raw) [ $# -ge 2 ] || usage; raw=$(cd "$2" && pwd); keep_raw=1; shift 2 ;;
    -h | --help) usage ;;
    *) usage ;;
  esac
done
case "$jobs" in '' | *[!0-9]*) usage ;; esac

if [ -z "$work" ]; then
  work=$(mktemp -d "${TMPDIR:-/tmp}/boundaries.XXXXXX")
fi
mkdir -p "$work"
work=$(cd "$work" && pwd)
case "$work/" in "$root"/*) echo "--work must be outside the repository: $work" >&2; exit 64 ;; esac
fetch=1
if [ -n "$raw" ]; then fetch=0; else raw="$work/raw"; rm -rf "$raw"; mkdir -p "$raw"; fi
out="$work/batas-wilayah"
summary="$work/summary.md"
rm -rf "$out"

finish() {
  local code=$1
  if [ "$keep_raw" -eq 0 ]; then rm -rf "$raw"; fi
  if [ -n "${GITHUB_STEP_SUMMARY:-}" ]; then cat "$summary" >>"$GITHUB_STEP_SUMMARY"; fi
  cat "$summary"
  echo "work folder: $work"
  exit "$code"
}

regencies=$(python3 -I -c '
import json, re, sys
codes = [r["code"] for r in json.load(open(sys.argv[1], encoding="utf-8"))["regencies"]]
assert codes and all(re.fullmatch(r"\d{2}\.\d{2}", c) for c in codes), "bad regency list"
print("\n".join(codes))
' "$committed/manifest.json")
count=$(printf '%s\n' "$regencies" | wc -l)
start=$SECONDS
if [ "$fetch" -eq 0 ]; then
  echo "building $count regencies from the earlier download in $raw"
  for code in $regencies; do
    [ -f "$raw/$code.json.gz" ] || { echo "$raw/$code.json.gz is missing" >&2; exit 64; }
  done
elif echo "fetching $count regencies from BIG ($jobs in parallel) into $raw" &&
  ! printf '%s\n' "$regencies" | xargs -P "$jobs" -n 1 python3 -I "$here/convert.py" fetch "$raw"; then
  {
    echo "## Boundaries rebuild: BIG unreachable"
    echo
    echo "BIG unreachable from the runner: fetching from geoservices.big.go.id failed (see the log). Nothing was compared."
  } >"$summary"
  finish 2
fi
[ "$fetch" -eq 0 ] || echo "fetched in $((SECONDS - start)) s"

start=$SECONDS
if ! python3 -I "$here/convert.py" build "$raw" "$wilayah" "$out" --tolerance=11 >"$work/build.log" 2>&1; then
  tail -n 20 "$work/build.log" >&2
  {
    echo "## Boundaries rebuild: build failed"
    echo
    echo "convert.py build stopped; last lines of the log:"
    echo
    echo '```'
    tail -n 20 "$work/build.log"
    echo '```'
  } >"$summary"
  finish 3
fi
echo "built in $((SECONDS - start)) s"

# SHA256SUMS is written here, not by the build: every file but itself, sorted by path.
(cd "$out" && find desa kecamatan manifest.json -type f | LC_ALL=C sort | xargs sha256sum >"$work/SHA256SUMS")
mv "$work/SHA256SUMS" "$out/SHA256SUMS"

# Compare every GeoJSON file and manifest.json, both ways.
changed=()
list_files() { (cd "$1" && find desa kecamatan -type f -name '*.geojson.gz' 2>/dev/null; echo manifest.json) | LC_ALL=C sort; }
while IFS= read -r file; do
  if [ ! -f "$committed/$file" ]; then
    changed+=("$file (new)")
  elif [ ! -f "$out/$file" ]; then
    changed+=("$file (missing in the rebuild)")
  elif ! cmp -s "$committed/$file" "$out/$file"; then
    changed+=("$file")
  fi
done < <(LC_ALL=C sort -u <(list_files "$committed") <(list_files "$out"))

if [ "${#changed[@]}" -eq 0 ]; then
  {
    echo "## Boundaries rebuild: same"
    echo
    echo "All $count regencies rebuilt from BIG match docs/data/boundaries byte for byte."
  } >"$summary"
  finish 0
fi

regencies_changed=$(printf '%s\n' "${changed[@]}" | grep -o '[0-9][0-9]\.[0-9][0-9]\.geojson' | cut -c1-5 | LC_ALL=C sort -u | paste -sd ' ' - || true)
{
  echo "## Boundaries rebuild: different"
  echo
  echo "BIG now serves data that builds a different set. Changed regencies: ${regencies_changed:-none (manifest only)}."
  echo
  echo "Changed files (${#changed[@]}):"
  echo
  printf -- '- %s\n' "${changed[@]}"
  echo
  echo "Review the rebuilt set (workflow artifact or $out), then refresh docs/data/boundaries in a PR."
} >"$summary"
finish 1
