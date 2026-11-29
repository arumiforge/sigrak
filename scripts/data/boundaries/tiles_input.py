#!/usr/bin/env python3
"""Write tippecanoe input for the map tiles from docs/data/boundaries (RS-14, D-437, F-035).

    python3 -I scripts/data/boundaries/tiles_input.py <boundaries_dir> <wilayah.json.gz> <out_dir>

Writes four newline-delimited GeoJSON files to <out_dir>, one Feature per line, and a bounds index:

- desa.ndjson: every village, properties `code`, `name`, `status` (a list of statuses becomes one string joined
  with ", ", so it never equals "Batas Definitif" and is drawn dashed);
- kecamatan.ndjson: every district, properties `code`, `name`;
- kabupaten.ndjson: every district again, properties `code` and `name` of its regency, ordered by regency, so
  tippecanoe --coalesce dissolves the districts of a regency into one shape per tile (for "which regency is
  here"; its outline may show slivers, so it is not drawn);
- kabupaten_garis.ndjson: the outline of every regency as lines (MultiLineString), properties `code` and `name`,
  made from the district edges that only one district uses; this is the regency line the map draws;
- bounds.json: `{code: [west, south, east, north]}` for every regency, district and village (4 decimals, rounded
  outwards), for the map's region search.

Only these properties are written (an allowlist), so nothing else from the source reaches a tile; the app's test
`tests/unit/maps/tile_properties.spec.ts` checks the same allowlist. Standard library only. Prints the feature
counts as JSON.
"""

import glob
import gzip
import json
import math
import os
import re
import sys

VILLAGE = re.compile(r"^\d{2}\.\d{2}\.\d{2}\.\d{4}$")
DISTRICT = re.compile(r"^\d{2}\.\d{2}\.\d{2}$")
REGENCY = re.compile(r"^\d{2}\.\d{2}$")


def features(path):
    with gzip.open(path, "rt", encoding="utf-8") as handle:
        return sorted(json.load(handle)["features"], key=lambda f: f["properties"]["code"])


def status_text(value):
    if isinstance(value, list):
        return ", ".join(str(part) for part in value)
    return str(value)


def line(geometry, properties):
    feature = {"type": "Feature", "properties": properties, "geometry": geometry}
    return json.dumps(feature, ensure_ascii=False, separators=(",", ":")) + "\n"


def extend(bounds, code, geometry):
    """Grow bounds[code] by the outer rings of a Polygon or MultiPolygon."""
    if geometry["type"] == "MultiPolygon":
        polygons = geometry["coordinates"]
    else:
        polygons = [geometry["coordinates"]]
    box = bounds.get(code, [180.0, 90.0, -180.0, -90.0])
    for polygon in polygons:
        for x, y in polygon[0]:
            box = [min(box[0], x), min(box[1], y), max(box[2], x), max(box[3], y)]
    bounds[code] = box


def rounded(box):
    down = lambda value: math.floor(value * 1e4) / 1e4  # noqa: E731
    up = lambda value: math.ceil(value * 1e4) / 1e4  # noqa: E731
    return [down(box[0]), down(box[1]), up(box[2]), up(box[3])]


def outer_lines(polygons):
    """The outline of a group of polygons that share their borders vertex for vertex (the districts of one
    regency): every edge used once is on the outline, an edge used twice lies between two districts. Returns
    the outline as chains of positions (a MultiLineString). Unlike a tippecanoe --coalesce of the districts,
    this leaves no slivers where rounding in a tile opens small gaps."""
    count = {}
    for polygon in polygons:
        for ring in polygon:
            for a, b in zip(ring, ring[1:]):
                a, b = tuple(a), tuple(b)
                if a == b:
                    continue
                key = (a, b) if a < b else (b, a)
                count[key] = count.get(key, 0) + 1
    neighbours = {}
    for (a, b), used in count.items():
        if used == 1:
            neighbours.setdefault(a, []).append(b)
            neighbours.setdefault(b, []).append(a)
    seen = set()
    chains = []
    # Start at ends and junctions first (vertices not joined to exactly two outline edges), then closed rings.
    starts = [p for p, n in neighbours.items() if len(n) != 2] + list(neighbours)
    for start in starts:
        for first in neighbours[start]:
            edge = (start, first) if start < first else (first, start)
            if edge in seen:
                continue
            chain = [start]
            previous, current = start, first
            seen.add(edge)
            while True:
                chain.append(current)
                if len(neighbours[current]) != 2:
                    break
                following = next(p for p in neighbours[current] if p != previous)
                edge = (current, following) if current < following else (following, current)
                if edge in seen:
                    break
                seen.add(edge)
                previous, current = current, following
            chains.append([list(p) for p in chain])
    return chains


def main(argv):
    if len(argv) != 4:
        sys.stderr.write(__doc__)
        return 64
    boundaries, wilayah_path, out = argv[1], argv[2], argv[3]
    with gzip.open(wilayah_path, "rt", encoding="utf-8") as handle:
        names = dict(json.load(handle))
    os.makedirs(out, exist_ok=True)

    counts = {"desa": 0, "kecamatan": 0, "kabupaten": 0}
    bounds = {}
    with open(os.path.join(out, "desa.ndjson"), "w", encoding="utf-8") as desa:
        for path in sorted(glob.glob(os.path.join(boundaries, "desa", "*.geojson.gz"))):
            for feature in features(path):
                props = feature["properties"]
                if not VILLAGE.match(props["code"]):
                    raise SystemExit(f"bad village code {props['code']!r} in {path}")
                properties = {
                    "code": props["code"],
                    "name": props["name"],
                    "status": status_text(props["status"]),
                }
                desa.write(line(feature["geometry"], properties))
                extend(bounds, props["code"], feature["geometry"])
                counts["desa"] += 1

    regencies = {}
    kecamatan_path = os.path.join(out, "kecamatan.ndjson")
    kabupaten_path = os.path.join(out, "kabupaten.ndjson")
    with open(kecamatan_path, "w", encoding="utf-8") as kecamatan, open(
        kabupaten_path, "w", encoding="utf-8"
    ) as kabupaten:
        for path in sorted(glob.glob(os.path.join(boundaries, "kecamatan", "*.geojson.gz"))):
            for feature in features(path):
                code = feature["properties"]["code"]
                if not DISTRICT.match(code):
                    raise SystemExit(f"bad district code {code!r} in {path}")
                regency = code[:5]
                if not REGENCY.match(regency) or regency not in names:
                    raise SystemExit(f"unknown regency {regency!r} for district {code}")
                geometry = feature["geometry"]
                kecamatan.write(line(geometry, {"code": code, "name": feature["properties"]["name"]}))
                kabupaten.write(line(geometry, {"code": regency, "name": names[regency]}))
                extend(bounds, code, geometry)
                extend(bounds, regency, geometry)
                counts["kecamatan"] += 1
                parts = geometry["coordinates"] if geometry["type"] == "MultiPolygon" else [geometry["coordinates"]]
                regencies.setdefault(regency, []).extend(parts)
    counts["kabupaten"] = len(regencies)
    with open(os.path.join(out, "kabupaten_garis.ndjson"), "w", encoding="utf-8") as lines:
        for regency in sorted(regencies):
            geometry = {"type": "MultiLineString", "coordinates": outer_lines(regencies[regency])}
            lines.write(line(geometry, {"code": regency, "name": names[regency]}))

    with open(os.path.join(out, "bounds.json"), "w", encoding="utf-8") as handle:
        index = {code: rounded(bounds[code]) for code in sorted(bounds)}
        json.dump(index, handle, separators=(",", ":"))
        handle.write("\n")
    print(json.dumps(counts))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
