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
    parts = [shadow(0.8, 2.8, 4.7, 5.7),
             prop("meja-murid", 3.15, 5.5, facing="kanan", size=0.88)]
    parts += box(5.7, 0.8, 0, 0.38, 1, 13, "chalk-white")
    parts += box(5.7, 6.66, 0, 0.38, 1.3, 13, "chalk-white")
    parts.append(prop("pintu", 5.9, 4.2, facing="kanan"))
    parts.extend((
        shadow(6.25, 3.75, 1.4, 1.3),
        shadow(9.05, 4.35, 1.45, 1.3),
        place(PARTS / "murid-2-belakang", 6.8, 4.25, 0),
        prop("tas-sekolah", 7.15, 4.25, 3.8, "kanan", size=0.83, accent=("soft-ink-blue", "")),
        place(PARTS / "murid-1-belakang", 9.65, 4.85, 0),
        prop("tas-sekolah", 10, 4.85, 3.8, "kanan", size=0.83),
    ))
    return parts


def documents():
    return [shadow(3.45, 1.85, 5.1, 8.3), prop("meja-guru", 5.8, 5.8, size=1.2),
            prop("map", 4.7, 5.9, 6, size=1.42, accent=("terracotta", "")),
            prop("pensil", 7.35, 6.5, 6, facing="kanan", size=1.55),
            prop("gelas-teh", 7.75, 4.6, 6, size=0.66)]


def cards():
    return [shadow(2.55, 2.15, 7, 7.9),
            prop("kotak-kartu", 5.8, 5.8, size=3.7, accent=("terracotta", "divider")),
            prop("pensil", 6.6, 5.4, 4.1, facing="kanan", size=3.7)]


def timetable_parts():
    sheet = [polygon((iso(0, 0, 0), iso(0, 2.2, 0),
                      iso(0, 2.2, 2.05), iso(0, 0, 2.05)), "#FBF8F1")]
    for row in range(1, 4):
        sheet += box(0, 0.25, row * 0.4, 0.014, 1.72, 0.055, "paper-cream")
    for col in range(1, 4):
        sheet += box(0, col * 0.43 + 0.23, 0.33, 0.014, 0.055, 0.9, "paper-cream")
    sheet += box(0.06, 0.3, 1.73, 0.27, 0.67, 0.35, "accent")
    write_svg(PARTS / "lembar-jadwal.svg", (-31, -44, 36, 63), sheet)

    # Reuse Bu Siti's standing uniform. The rear view needs only a draped hijab and new arms.
    root = ET.parse(KIT / "cast" / "guru-e-berdiri-kanan.svg").getroot()
    body = []
    before_arms = True
    for node in root:
        for child in node.iter():
            child.tag = child.tag.rsplit("}", 1)[-1]
        if node.get("data-part") == "shirt":
            if len(node) == 3 and all(child.tag == "path" for child in node):
                body.append(ET.tostring(node, encoding="unicode").replace(" />", "/>"))
            before_arms = False
        elif before_arms:
            body.append(ET.tostring(node, encoding="unicode").replace(" />", "/>"))
    body.extend((
        '<path fill="#6F8A69" d="M-16 -130Q-19 -147 -16 -159Q-13 -174 -1 -176'
        'Q13 -177 16 -164Q20 -151 12 -136L17 -126Q4 -119 -16 -130Z"/>',
        '<path fill="#8DA785" d="M-16 -130Q-19 -147 -16 -159Q-13 -173 -2 -175'
        'Q6 -176 9 -169Q13 -162 9 -150L5 -137 11 -128Q1 -124 -16 -130Z"/>',
        '<path fill="#6F8A69" d="M11 -130Q16 -129 16 -123L17 -104Q17 -101 13 -101'
        'L10 -104 8 -123Q7 -128 11 -130Z"/>',
        '<ellipse fill="#80512F" cx="14" cy="-101" rx="3" ry="4"/>',
        '<path fill="#A9C1A0" d="M-13 -130Q-9 -128 -12 -122L-22 -108Q-24 -105 -29 -108'
        'L-35 -120 -30 -123 -25 -115 -18 -129Q-16 -132 -13 -130Z"/>',
        '<ellipse fill="#9C6640" cx="-34" cy="-122" rx="3.5" ry="4.4"/>',
    ))
    write_svg(PARTS / "guru-e-belakang.svg", (-39, -178, 63, 193),
              [Part("".join(body), (-39, -178, 24, 15))])


def schedule():
    parts = list(box(1.35, 1.6, 0, 0.45, 7.6, 10.7, "chalk-white"))
    parts += box(1.8, 1.6, 0, 0.12, 7.6, 1.7, "sage")
    parts.append(prop("papan-gabus", 1.97, 5.4, 5.2, "kanan", size=1.25))
    parts.append(place(PARTS / "lembar-jadwal", 2.24, 4.4, 6))
    parts.append(shadow(2.8, 2.6, 1.55, 1.5))
    parts.append(place(PARTS / "guru-e-belakang", 3.4, 3.2, 0))
    return parts


def search():
    return [shadow(8.05, 2.4, 1.8, 1.8),
            prop("tanaman", 8.7, 3.05, size=1.55),
            shadow(2, 2.45, 5.8, 8.8),
            prop("buku-terbuka", 4.65, 6.5, size=3.25),
            prop("kaca-pembesar", 5.05, 6.2, 1.02, size=2.65,
                 accent=("wood-brown", "handle"))]


def notifications():
    return [shadow(3.4, 1.85, 5.3, 8.2),
            prop("buku", 5.8, 5.8, facing="kiri", size=4.45, accent=("terracotta", "book-spine")),
            prop("buku", 5.8, 5.8, 1.69, size=4.15),
            prop("lonceng", 5.8, 5.8, 3.27, size=3.65)]


def main():
    rear_pupils()
    timetable_parts()
    scenes = (("murid", pupils), ("dokumen", documents), ("bank-soal", cards),
              ("jadwal", schedule), ("pencarian", search), ("notifikasi", notifications))
    floors = {"murid": (0, 0, 10.8, 9), "jadwal": (1, 0.8, 5.6, 9.5)}
    scale = 1.4
    for name, draw in scenes:
        x, y, width, depth = floors.get(name, (0, 0, 11.4, 11.4))
        floor = slab(x, y, 0, width, depth)
        parts = [*floor, *draw()]
        left = min(part.bounds[0] for part in parts)
        top = min(part.bounds[1] for part in parts)
        right = max(part.bounds[2] for part in parts)
        bottom = max(part.bounds[3] for part in parts)
        x, y = 240 - scale * (left + right) / 2, 240 - scale * (top + bottom) / 2
        vignette = Part(f'<g transform="translate({coords((x, y))}) scale({scale})">' +
                        "".join(part.markup for part in parts) + '</g>', (0, 0, 480, 480))
        write_svg(GENERATED / f"install/img/state/kosong-{name}.svg", (0, 0, 480, 480), [vignette])


if __name__ == "__main__":
    main()
