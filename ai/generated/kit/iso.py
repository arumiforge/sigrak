"""Projection and SVG assembly for the SIGRAK isometric kit."""

from dataclasses import dataclass
import json
from math import ceil, cos, floor, pi
from pathlib import Path
from typing import Iterable, Sequence, Tuple, Union
from xml.etree import ElementTree as ET

KIT = Path(__file__).resolve().parent
UNIT = 16
COS_30 = cos(pi / 6)
palette = json.loads((KIT / "palette.json").read_text(encoding="utf-8"))
Point = Tuple[float, float]
Bounds = Tuple[float, float, float, float]
SVG_NS = "http://www.w3.org/2000/svg"


@dataclass(frozen=True)
class Part:
    markup: str
    bounds: Bounds


def iso(x: float, y: float, z: float) -> Point:
    return (x - y) * COS_30 * UNIT, (x + y) * UNIT / 2 - z * UNIT


def number(value: float) -> str:
    rounded = round(value, 1)
    return f"{rounded + 0:.1f}".removesuffix(".0")


def coords(values: Iterable[float]) -> str:
    return " ".join(map(number, values))


def bounds_of(points: Iterable[Point]) -> Bounds:
    xs, ys = zip(*points)
    return min(xs), min(ys), max(xs), max(ys)


def polygon(points: Iterable[Point], fill: str, opacity: float = 1) -> Part:
    points = tuple(points)
    path = "M" + " ".join(coords(point) for point in points) + "Z"
    transparency = f' fill-opacity="{opacity:g}"' if opacity != 1 else ""
    return Part(f'<path fill="{fill}"{transparency} d="{path}"/>', bounds_of(points))


def box(x: float, y: float, z: float, w: float, d: float, h: float,
        colour: Union[str, Sequence[str]]) -> Tuple[Part, Part, Part]:
    """Draw the +y, +x and top faces, in paint order."""
    top, left, right = palette[colour] if isinstance(colour, str) else colour
    corners = ((x, y), (x + w, y), (x + w, y + d), (x, y + d))
    a, b, c, e = (iso(px, py, z + h) for px, py in corners)
    _, low_b, low_c, low_e = (iso(px, py, z) for px, py in corners)
    return (polygon((e, c, low_c, low_e), left),
            polygon((b, c, low_c, low_b), right),
            polygon((a, b, c, e), top))


def slab(x: float, y: float, z: float, w: float, d: float) -> Tuple[Part, Part, Part]:
    """Draw a one-unit slab with its walkable surface at z."""
    colours = (palette["paper-cream"][0], *palette["sand"][1:])
    return box(x, y, z - 1, w, d, 1, colours)


def tight_view_box(parts: Iterable[Part], padding: float = 0.2) -> Bounds:
    left, top, right, bottom = zip(*(part.bounds for part in parts))
    x, y = floor((min(left) - padding) * 10) / 10, floor((min(top) - padding) * 10) / 10
    x_max = ceil((max(right) + padding) * 10) / 10
    y_max = ceil((max(bottom) + padding) * 10) / 10
    return x, y, x_max - x, y_max - y


def group(parts: Iterable[Part], name: str) -> Part:
    """Name the pieces of one object so its colours can be changed together."""
    parts = tuple(parts)
    left, top, right, bottom = zip(*(part.bounds for part in parts))
    body = "".join(part.markup for part in parts)
    return Part(f'<g data-part="{name}">{body}</g>',
                (min(left), min(top), max(right), max(bottom)))


def recolour(part: Part, source: str, target: str, name: str = "") -> Part:
    """Swap the three tones on a whole part or just its named groups."""
    mapping = dict(zip(palette[source], palette[target]))
    root = ET.fromstring(part.markup)
    groups = (node for node in root.iter("g") if node.get("data-part") == name) if name else (root,)
    for node in groups:
        for element in node.iter():
            fill = element.get("fill")
            if fill in mapping:
                element.set("fill", mapping[fill])
    return Part(ET.tostring(root, encoding="unicode").replace(" />", "/>"), part.bounds)


def place(svg_part: Union[str, Path], x: float, y: float, z: float, facing: str = "kiri") -> Part:
    """Translate a kit SVG at its floor anchor, selecting a drawn facing."""
    if facing not in ("kiri", "kanan"):
        raise ValueError(f"Unknown facing: {facing}")
    path = Path(svg_part)
    stem = path.stem.removesuffix("-kiri").removesuffix("-kanan")
    oriented = path.with_name(f"{stem}-{facing}.svg")
    # Symmetric pieces have one file. An authored facing must never fall back to its opposite.
    source = oriented if oriented.is_file() else path.with_name(f"{stem}.svg")
    root = ET.fromstring(source.read_text(encoding="utf-8"))
    left, top, width, height = map(float, root.attrib["viewBox"].split())
    sx, sy = (round(value, 1) for value in iso(x, y, z))
    # Kit elements inherit the surrounding SVG namespace when embedded.
    for element in root.iter():
        element.tag = element.tag.removeprefix(f"{{{SVG_NS}}}")
    content = "".join(ET.tostring(child, encoding="unicode").strip().replace(" />", "/>")
                      for child in root)
    return Part(f'<g transform="translate({coords((sx, sy))})">{content}</g>',
                (left + sx, top + sy, left + width + sx, top + height + sy))


def write_svg(path: Union[str, Path], view_box: Sequence[float], parts: Iterable[Part]) -> None:
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    body = "\n".join(part.markup for part in parts)
    path.write_text(f'<svg xmlns="{SVG_NS}" viewBox="{coords(view_box)}">\n{body}\n</svg>\n',
                    encoding="utf-8")


def write_sample() -> Path:
    parts = list(slab(-1, -1, 0, 21, 16))
    parts += box(-1, -1, 0, 0.5, 16, 10, "chalk-white")
    parts += box(-0.5, -1, 0, 20.5, 0.5, 10, "chalk-white")
    # Dado, window and board sit on the inside faces of the two walls.
    parts += box(-0.49, -0.49, 0, 0.18, 15.49, 2.3, "sage")
    parts += box(-0.31, -0.49, 0, 20.31, 0.18, 2.3, "sage")

    def add(name: str, x: float, y: float, z: float = 0, facing: str = "kiri") -> None:
        parts.append(place(KIT / name, x, y, z, facing))

    add("props/jendela-nako", -0.01, 6.4, 3.6, "kanan")
    add("props/papan-tulis", 14, -0.04, 3.6)
    for x, y, w, d in ((3.6, 4.2, 4.8, 8.9), (10.9, 5.3, 7.5, 5.3),
                       (1, 11.5, 1.6, 1.6)):
        parts.append(polygon((iso(x, y, 0), iso(x + w, y, 0), iso(x + w, y + d, 0),
                              iso(x, y + d, 0)), "#000000", 0.10))
    add("props/tanaman", 1.5, 12.1)
    # The pupils face the teacher's desk on the viewer's side of the room.
    add("props/kursi", 4, 5.9, facing="kanan")
    add("cast/murid-1-duduk", 4, 5.9, facing="kanan")
    add("props/kursi", 4, 10.1, facing="kanan")
    add("cast/murid-2-duduk", 4, 10.1, facing="kanan")
    add("props/meja-murid", 6.9, 8, facing="kanan")
    add("props/buku-terbuka", 6.8, 6, 5, "kanan")
    book = place(KIT / "props/buku", 6.8, 10, 5, "kanan")
    parts.append(recolour(book, "terracotta", "accent", "book-spine"))
    add("props/kursi", 14.1, 5.2)
    add("cast/guru-a-duduk", 14.1, 5.2)
    add("props/meja-guru", 14.1, 8.5)
    add("props/map", 13.6, 8.2, 5)
    add("props/gelas-teh", 16, 8.8, 5)
    path = KIT / "sample.svg"
    write_svg(path, tight_view_box(parts, 5), parts)
    return path


if __name__ == "__main__":
    sample = write_sample()
    print(f"Wrote {sample.relative_to(KIT.parents[2])}")
