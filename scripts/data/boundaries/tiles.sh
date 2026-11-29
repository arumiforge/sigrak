#!/usr/bin/env bash
# Build the map tiles (PMTiles) from docs/data/boundaries (RS-14, D-437, F-035).
#
#   scripts/data/boundaries/tiles.sh [--out <dir>] [--work <dir>] [--basemap <YYYYMMDD>] [--ca <file>]
#
# Writes to <out> (default: storage/public/maps, the local public disk, ignored by git):
#   batas-jateng-<edition>-<hash>.pmtiles       one archive, layers kabupaten (z4-12, polygons, for hit tests),
#                                               kabupaten_garis (z4-12, regency outlines), kecamatan (z7-12),
#                                               desa (z10-12); properties code, name (+ status for desa) only
#   batas-jateng-<edition>-<hash>.bounds.json   [west, south, east, north] per region code, for the search
#   dasar-jateng-<YYYYMMDD>-z10.pmtiles         with --basemap: a Jawa Tengah extract (z0-10) of the Protomaps
#                                               OpenStreetMap build of that day (ODbL, "© OpenStreetMap")
#   index.json                                  which files are current and which provinces they cover, read by
#                                               the app (app/maps/); `node ace maps:publish` uploads the
#                                               folder to the public bucket (R2, peta.sigrak.com), index last
# File names carry the edition and a content hash, so a new build never replaces a cached file; index.json is
# the only file that changes in place. The same input gives the same files (re-running is a no-op).
#
# Needs docker, git, python3, sha256sum, curl and tar. tippecanoe runs in a local image built from felt/tippecanoe
# at a pinned tag and commit (scripts/data/boundaries/tippecanoe/Dockerfile); go-pmtiles (pinned release,
# SHA-256 checked) is downloaded to ~/.cache/sigrak/tools. Behind a TLS-intercepting proxy, pass its CA with
# --ca (or TILES_CA_BUNDLE): it is used for the image build only, as a build secret, never stored in the image.
#
# Exit codes: 0 done, 1 a tool failed, 64 usage error.
set -euo pipefail

TIPPECANOE_TAG=2.79.0
TIPPECANOE_COMMIT=68ab8dcc229f95b8b25877697d5e8d66783af503
TIPPECANOE_IMAGE="sigrak-tippecanoe:$TIPPECANOE_TAG"
PMTILES_VERSION=1.31.2
PMTILES_SHA256=3ed7dbf4ec2e6dfe5e25b6f70d1ffc932729f93c86db353bf514dd71010a312f
# Jawa Tengah with a margin (west, south, east, north).
BBOX=108.5,-8.3,111.75,-5.7
BASEMAP_MAXZOOM=10

here=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
root=$(cd "$here/../../.." && pwd)
boundaries="$root/docs/data/boundaries"
wilayah="$root/docs/data/wilayah/wilayah.json.gz"
out="$root/storage/public/maps"
work=""
basemap=""
ca="${TILES_CA_BUNDLE:-}"

usage() {
  sed -n '2,24p' "${BASH_SOURCE[0]}" | sed 's/^# \{0,1\}//' >&2
  exit 64
}

while [ $# -gt 0 ]; do
  case "$1" in
    --out) [ $# -ge 2 ] || usage; out=$2; shift 2 ;;
    --work) [ $# -ge 2 ] || usage; work=$2; shift 2 ;;
    --basemap) [ $# -ge 2 ] || usage; basemap=$2; shift 2 ;;
    --ca) [ $# -ge 2 ] || usage; ca=$2; shift 2 ;;
    -h | --help) usage ;;
    *) usage ;;
  esac
done
case "$basemap" in '' | [0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9]) ;; *) usage ;; esac
if [ -n "$ca" ] && [ ! -s "$ca" ]; then echo "--ca: $ca is missing or empty" >&2; exit 64; fi

cleanup_work=0
if [ -z "$work" ]; then
  work=$(mktemp -d "${TMPDIR:-/tmp}/tiles.XXXXXX")
  cleanup_work=1
fi
mkdir -p "$work" "$out"
work=$(cd "$work" && pwd)
out=$(cd "$out" && pwd)
case "$work/" in "$root"/*) echo "--work must be outside the repository: $work" >&2; exit 64 ;; esac
trap '[ "$cleanup_work" -eq 0 ] || rm -rf "$work"' EXIT

started=$SECONDS
step() { printf '[%4ss] %s\n' "$((SECONDS - started))" "$*"; }
size() { stat -c %s "$1"; }

# --- tools ------------------------------------------------------------------------------------------------

tools="${XDG_CACHE_HOME:-$HOME/.cache}/sigrak/tools/pmtiles-$PMTILES_VERSION"
pmtiles="$tools/pmtiles"
if [ ! -x "$pmtiles" ]; then
  step "downloading go-pmtiles $PMTILES_VERSION"
  mkdir -p "$tools"
  archive="$work/go-pmtiles.tar.gz"
  curl -fsSL -o "$archive" \
    "https://github.com/protomaps/go-pmtiles/releases/download/v$PMTILES_VERSION/go-pmtiles_${PMTILES_VERSION}_Linux_x86_64.tar.gz"
  echo "$PMTILES_SHA256  $archive" | sha256sum -c --quiet
  tar -xzf "$archive" -C "$tools" pmtiles
  rm -f "$archive"
fi

if ! docker image inspect "$TIPPECANOE_IMAGE" >/dev/null 2>&1; then
  step "building $TIPPECANOE_IMAGE from felt/tippecanoe $TIPPECANOE_TAG"
  src="$work/tippecanoe-src"
  rm -rf "$src"
  git -c advice.detachedHead=false clone --quiet --depth 1 --branch "$TIPPECANOE_TAG" \
    https://github.com/felt/tippecanoe "$src"
  commit=$(git -C "$src" rev-parse HEAD)
  if [ "$commit" != "$TIPPECANOE_COMMIT" ]; then
    echo "tippecanoe $TIPPECANOE_TAG is $commit, expected $TIPPECANOE_COMMIT" >&2
    exit 1
  fi
  rm -rf "$src/.git"
  build=(docker build --quiet --file "$here/tippecanoe/Dockerfile" --tag "$TIPPECANOE_IMAGE")
  if [ -n "$ca" ]; then
    build+=(--network host --secret "id=ca,src=$ca")
    if [ -n "${https_proxy:-${HTTPS_PROXY:-}}" ]; then
      build+=(--build-arg "https_proxy=${https_proxy:-${HTTPS_PROXY:-}}")
    fi
  fi
  "${build[@]}" "$src" >/dev/null
  rm -rf "$src"
fi

tippecanoe() {
  docker run --rm --network none -u "$(id -u):$(id -g)" -v "$work:/work" "$TIPPECANOE_IMAGE" "$@"
}
tile_join() {
  docker run --rm --network none -u "$(id -u):$(id -g)" -v "$work:/work" --entrypoint tile-join \
    "$TIPPECANOE_IMAGE" "$@"
}

# --- boundaries -------------------------------------------------------------------------------------------

edition=$(python3 -I -c 'import json, sys; print(json.load(open(sys.argv[1]))["version"])' \
  "$boundaries/manifest.json")
# Province codes the archive covers (from its regencies), e.g. ["33"]: the console compares them with the
# provinces that have schools and names the ones still without a map file (D-493).
provinces=$(python3 -I -c 'import json, sys
codes = sorted({r["code"].split(".")[0] for r in json.load(open(sys.argv[1]))["regencies"]})
print(json.dumps(codes, separators=(",", ":")))' "$boundaries/manifest.json")
step "preparing input from docs/data/boundaries (edition $edition)"
python3 -I "$here/tiles_input.py" "$boundaries" "$wilayah" "$work/input" >"$work/counts.json"

common=(--force --quiet --no-tile-size-limit --no-feature-limit --simplify-only-low-zooms --maximum-zoom=12)
layer_build_start=$SECONDS
step "tiling desa (z10-12)"
tippecanoe "${common[@]}" --minimum-zoom=10 --detect-shared-borders --layer=desa \
  --output=/work/desa.pmtiles /work/input/desa.ndjson
step "tiling kecamatan (z7-12)"
tippecanoe "${common[@]}" --minimum-zoom=7 --detect-shared-borders --layer=kecamatan \
  --output=/work/kecamatan.pmtiles /work/input/kecamatan.ndjson
# --coalesce with --reorder unions the districts of one regency per tile. --detect-shared-borders is left out
# here: it keeps the districts apart and the regency would not dissolve.
step "tiling kabupaten (z4-12, dissolved from kecamatan)"
tippecanoe "${common[@]}" --minimum-zoom=4 --coalesce --reorder --layer=kabupaten \
  --output=/work/kabupaten.pmtiles /work/input/kabupaten.ndjson
step "tiling kabupaten_garis (z4-12, regency outlines)"
tippecanoe "${common[@]}" --minimum-zoom=4 --layer=kabupaten_garis \
  --output=/work/kabupaten_garis.pmtiles /work/input/kabupaten_garis.ndjson
step "joining the layers"
tile_join --force --quiet --no-tile-size-limit \
  --name="Batas wilayah Jawa Tengah $edition" \
  --description="Desa/kelurahan, kecamatan, kabupaten/kota. Bukan batas hukum." \
  --attribution="Sumber: Badan Informasi Geospasial" \
  --output=/work/batas.pmtiles /work/kabupaten.pmtiles /work/kabupaten_garis.pmtiles \
  /work/kecamatan.pmtiles /work/desa.pmtiles
tile_seconds=$((SECONDS - layer_build_start))

hash=$(sha256sum "$work/batas.pmtiles" | cut -c1-12)
name="batas-jateng-$edition-$hash"
if [ -f "$out/$name.pmtiles" ]; then
  step "$name.pmtiles is already in $out (same content)"
else
  cp "$work/batas.pmtiles" "$out/$name.pmtiles.tmp"
  mv "$out/$name.pmtiles.tmp" "$out/$name.pmtiles"
fi
cp "$work/input/bounds.json" "$out/$name.bounds.json"

# --- basemap (optional) -----------------------------------------------------------------------------------

basemap_json=null
if [ -n "$basemap" ]; then
  base_name="dasar-jateng-$basemap-z$BASEMAP_MAXZOOM"
  if [ -f "$out/$base_name.pmtiles" ]; then
    step "$base_name.pmtiles is already in $out"
  else
    step "extracting the Protomaps basemap $basemap (z0-$BASEMAP_MAXZOOM) for Jawa Tengah"
    "$pmtiles" extract "https://build.protomaps.com/$basemap.pmtiles" "$work/basemap.pmtiles" \
      --bbox="$BBOX" --maxzoom="$BASEMAP_MAXZOOM" --download-threads=4 --quiet
    mv "$work/basemap.pmtiles" "$out/$base_name.pmtiles"
  fi
  basemap_json=$(printf '{"file":"%s.pmtiles","bytes":%s,"build":"%s","maxzoom":%s}' \
    "$base_name" "$(size "$out/$base_name.pmtiles")" "$basemap" "$BASEMAP_MAXZOOM")
fi

# --- index ------------------------------------------------------------------------------------------------

layers=$(printf '{"kabupaten":%s,"kabupaten_garis":%s,"kecamatan":%s,"desa":%s}' \
  "$(size "$work/kabupaten.pmtiles")" "$(size "$work/kabupaten_garis.pmtiles")" \
  "$(size "$work/kecamatan.pmtiles")" "$(size "$work/desa.pmtiles")")
printf '{"version":1,"boundaries":{"file":"%s.pmtiles","bounds":"%s.bounds.json","edition":"%s","provinces":%s,"bytes":%s,"layer_bytes":%s,"features":%s,"tippecanoe":"%s"},"basemap":%s}\n' \
  "$name" "$name" "$edition" "$provinces" "$(size "$out/$name.pmtiles")" "$layers" "$(cat "$work/counts.json")" \
  "$TIPPECANOE_TAG" "$basemap_json" >"$out/index.json.tmp"
mv "$out/index.json.tmp" "$out/index.json"

step "done"
printf 'archive   %s.pmtiles  %s bytes (layers: %s)\n' "$name" "$(size "$out/$name.pmtiles")" "$layers"
printf 'tiling    %ss\n' "$tile_seconds"
printf 'features  %s\n' "$(cat "$work/counts.json")"
"$pmtiles" show "$out/$name.pmtiles" | grep -E '^(min zoom|max zoom|addressed tiles count|tile compression)'
printf 'output    %s\n' "$out"
