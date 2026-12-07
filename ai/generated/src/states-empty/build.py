"""Build the six matching empty-state vignettes for brief 002."""

from pathlib import Path
import sys
from xml.etree import ElementTree as ET

GENERATED = Path(__file__).resolve().parents[2]
KIT = GENERATED / "kit"
PARTS = Path(__file__).with_name("parts")
sys.dont_write_bytecode = True
sys.path.insert(0, str(KIT))

from iso import Part, box, coords, iso, palette, place, polygon, recolour, slab, write_svg


def prop(name, x, y, z=0, facing="kiri", *, size=1, accent=None):
    source = KIT / "props" / name
    result = place(source, 0, 0, 0, facing)
    if accent:
        colour, group_name = accent
        result = recolour(result, colour, "accent", group_name)
        if name == "kaca-pembesar":
            # The kit's rounded handle has only a midtone. Light its upper face.
            markup = result.markup.replace('data-part="handle"><path fill="#0057B8"',
                                           'data-part="handle"><path fill="#0068DB"')
            result = Part(markup, result.bounds)
    dx, dy = iso(x, y, z)
    left, top, right, bottom = result.bounds
    transform = f"translate({coords((dx, dy))}) scale({coords((size,))})"
    return Part(f'<g transform="{transform}">{result.markup}</g>',
                (dx + size * left, dy + size * top, dx + size * right, dy + size * bottom))


def rear_pupils():
    """Keep the kit uniforms and limbs, and draw the backs of the heads."""
    namespace = "{http://www.w3.org/2000/svg}"
    head_details = {
        "murid-1": (
            '<path fill="#ECE6D8" d="M-12 -106Q-16 -118 -10 -128Q-3 -136 5 -131'
            'Q13 -127 12 -116L14 -102Q8 -94 -3 -98L-12 -106Z"/>'
            '<path fill="#FBF8F1" d="M-12 -106Q-15 -117 -9 -127Q-3 -133 4 -131'
            'Q9 -126 8 -118L8 -107Q3 -99 -3 -98L-12 -106Z"/>'
        ),
        "murid-2": (
            '<path fill="#C9956B" d="M-9 -120Q-12 -115 -8 -109L-3 -106'
            'L-3 -101 4 -102 4 -106Q9 -109 10 -116L6 -123Z"/>'
            '<path fill="#2E2824" d="M-9 -114Q-13 -120 -8 -126Q-3 -132 6 -129'
            'Q13 -125 12 -119Q12 -110 5 -108L-1 -111Q-3 -115 -7 -114Z"/>'
            '<ellipse cx="-7" cy="-114" rx="2" ry="2.4" fill="#E0B088"/>'
        ),
    }
    for pupil, head in head_details.items():
        root = ET.parse(KIT / "cast" / f"{pupil}-berdiri-kanan.svg").getroot()
        pieces = []
        for node in root:
            for child in node.iter():
                child.tag = child.tag.removeprefix(namespace)
            if node.get("fill") != palette["detail"]:
                pieces.append(ET.tostring(node, encoding="unicode").replace(" />", "/>"))
        view_box = tuple(map(float, root.get("viewBox").split()))
        x, y, width, height = view_box
        part = Part("".join(pieces) + head, (x, y, x + width, y + height))
        write_svg(PARTS / f"{pupil}-belakang.svg", view_box, [part])


def shadow(x, y, width, depth):
    return polygon((iso(x, y, 0), iso(x + width, y, 0),
                    iso(x + width, y + depth, 0), iso(x, y + depth, 0)),
                   "#000000", 0.10)


def pupils():
    parts = [shadow(2, 2.4, 7.4, 6), prop("meja-murid", 3.15, 5.5, facing="kanan", size=0.88)]
    parts += box(5.7, 0.2, 0, 0.38, 1.6, 13, "chalk-white")
    parts += box(5.7, 6.7, 0, 0.38, 2.7, 13, "chalk-white")
    parts.append(prop("pintu", 5.9, 4.2, facing="kanan"))
    parts.extend((
        place(PARTS / "murid-1-belakang", 8.1, 3.2, 0),
        prop("tas-sekolah", 8.45, 3.2, 3.8, "kanan", size=0.83),
        place(PARTS / "murid-2-belakang", 9.1, 5.3, 0),
        prop("tas-sekolah", 9.45, 5.3, 3.8, "kanan", size=0.83, accent=("soft-ink-blue", "")),
    ))
    return parts


def documents():
    return [shadow(2, 3.4, 8.7, 5.5), prop("meja-guru", 5.8, 5.8, size=1.2),
            prop("map", 4.7, 5.9, 6, size=1.42, accent=("terracotta", "")),
            prop("pensil", 7.35, 6.5, 6, facing="kanan", size=1.55),
            prop("gelas-teh", 8.6, 5.5, 6, size=1.2)]


def cards():
    return [shadow(2.7, 2.8, 7.1, 7.2),
            prop("kotak-kartu", 5.8, 5.8, size=3.4, accent=("terracotta", "divider")),
            prop("pensil", 5.7, 7.35, 4.0, size=2.1)]


def timetable_sheet():
    parts = [polygon((iso(0, 0, 0), iso(0, 2.2, 0),
                      iso(0, 2.2, 2.05), iso(0, 0, 2.05)), "#FBF8F1")]
    for row in range(1, 4):
        parts += box(0, 0.25, row * 0.4, 0.014, 1.72, 0.055, "paper-cream")
    for col in range(1, 4):
        parts += box(0, col * 0.43 + 0.23, 0.33, 0.014, 0.055, 0.9, "paper-cream")
    parts += box(0.06, 0.47, 1.83, 0.23, 0.27, 0.25, "accent")
    write_svg(PARTS / "lembar-jadwal.svg", (-31, -44, 36, 63), parts)


def schedule():
    parts = list(box(1.35, 1.1, 0, 0.45, 10.1, 10, "chalk-white"))
    parts += box(1.8, 1.1, 0, 0.12, 10.1, 1.7, "sage")
    parts.append(prop("papan-gabus", 1.97, 5.2, 3.25, "kanan", size=1.35))
    parts.append(place(PARTS / "lembar-jadwal", 2.27, 4.25, 3.35))
    parts.append(shadow(3.35, 3.4, 1.7, 1.7))
    parts.append(place(KIT / "cast/guru-e-menunjuk", 3.6, 3.3, 0, "kiri"))
    return parts


def search():
    return [shadow(1.8, 2.4, 7.5, 6.4),
            prop("tanaman", 8.7, 3.25, size=1.55),
            prop("buku-terbuka", 4.65, 6.5, size=2.76),
            prop("kaca-pembesar", 5.25, 6.5, 0.86, size=2.25,
                 accent=("wood-brown", "handle"))]


def notifications():
    return [shadow(2.8, 3.6, 7.3, 5.5),
            prop("buku", 5.8, 5.8, facing="kanan", size=3.34, accent=("terracotta", "book-spine")),
            prop("buku", 5.8, 5.8, 1.27, size=2.96),
            prop("lonceng", 5.8, 5.8, 2.4, size=2.8)]


def main():
    rear_pupils()
    timetable_sheet()
    scenes = (("murid", pupils, 210), ("dokumen", documents, 185),
              ("bank-soal", cards, 179), ("jadwal", schedule, 203),
              ("pencarian", search, 184), ("notifikasi", notifications, 182))
    for name, draw, y in scenes:
        parts = [*slab(0, 0, 0, 12, 12), *draw()]
        vignette = Part(f'<g transform="translate(240 {y})">' +
                        "".join(part.markup for part in parts) + '</g>', (0, 0, 480, 480))
        write_svg(GENERATED / f"install/img/state/kosong-{name}.svg", (0, 0, 480, 480), [vignette])


if __name__ == "__main__":
    main()
