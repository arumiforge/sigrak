"""Build the share cards for brief 005.

Raster exports use Inkscape 1.4 and Pillow (JPEG quality 85, lossless WebP).
Without Inkscape the SVGs are rebuilt and raster exports are skipped.
"""

from pathlib import Path
from shutil import which
import subprocess
import sys
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET

from PIL import Image

GENERATED = Path(__file__).resolve().parents[2]
KIT = GENERATED / "kit"
PARTS = Path(__file__).with_name("parts")
sys.dont_write_bytecode = True
sys.path.insert(0, str(KIT))

from iso import Part, box, coords, iso, palette, place, polygon, recolour, slab, write_svg

VIEW_BOX = (0, 0, 1200, 630)
HOME_FLOOR = (0.35, 1.65, 8.3, 6.9)
HOME_ORIGIN = (852, 250)
PAPER = "#F7F2EB"


def sized(name, x, y, z=0, size=1, facing="kiri", accent=None):
    part = place(KIT / "props" / name, 0, 0, 0, facing)
    if accent:
        part = recolour(part, accent, "accent")
    dx, dy = iso(x, y, z)
    return Part(f'<g transform="translate({coords((dx, dy))}) scale({size:g})">{part.markup}</g>',
                tuple(value * size + (dx if i % 2 == 0 else dy)
                      for i, value in enumerate(part.bounds)))


def shadow(x, y, width, depth):
    return polygon((iso(x, y, 0), iso(x + width, y, 0),
                    iso(x + width, y + depth, 0), iso(x, y + depth, 0)),
                   "#000000", 0.10)


def seated_phone():
    seated = place(KIT / "cast/guru-a-duduk", 0, 0, 0)
    body = list(ET.fromstring(seated.markup))
    standing = recolour(place(KIT / "cast/guru-a-ponsel", 0, 0, 0),
                        "soft-ink-blue", "accent", "phone")
    phone = ET.fromstring(standing.markup).find(".//g[@data-part='phone']")
    # Show the back of the case. The wrist is painted in front of its lower edge.
    for screen in list(phone)[3:]:
        phone.remove(screen)
    pieces = body[:-9]
    head = ET.Element("g", transform="rotate(-8 0 -128)")
    head.extend(body[-9:-4])
    pieces.append(head)
    sleeve = ET.fromstring(
        '<g data-part="shirt"><path fill="#CDAF7C" d="M6.3 -101 0 -75 8.2 -73 14.3 -98Z"/>'
        '<path fill="#B39363" d="M4 -73 -22 -79 -20.1 -86 5.7 -80Z"/>'
        '<ellipse cx="4.2" cy="-76.6" rx="4.2" ry="4.2" fill="#CDAF7C"/></g>')
    pieces.append(sleeve)
    case = ET.Element("g", transform="translate(-10 21)")
    case.append(phone)
    pieces.append(case)
    pieces.append(ET.fromstring(
        '<g><path fill="#C68B5E" d="M-21 -79 -29 -81 -29.5 -86.4 -20.7 -85Z"/>'
        '<ellipse cx="-29.4" cy="-84.5" rx="3.4" ry="4" fill="#C68B5E"/></g>'))
    markup = "".join(ET.tostring(piece, encoding="unicode").replace(" />", "/>")
                     for piece in pieces)
    write_svg(PARTS / "guru-a-duduk-ponsel.svg", (-39, -154, 58, 167),
              [Part(markup, (-39, -154, 19, 13))])


def beranda():
    return [
        shadow(0.85, 4.45, 7.3, 3.6),
        shadow(3.4, 2.35, 2.3, 2.2),
        place(KIT / "props/kursi", 4.35, 3.15, 0),
        place(PARTS / "guru-a-duduk-ponsel", 4.35, 3.15, 0),
        place(KIT / "props/meja-guru", 4.35, 6.05, 0),
        sized("tumpukan-kertas", 6.05, 6.35, 5, 0.98),
        sized("gelas-teh", 2.1, 5.55, 5, 0.55),
        sized("tempat-pensil", 6.65, 5.1, 5, 0.9),
    ]


def workbook_tabs():
    parts = []
    for index, colour in enumerate(("terracotta", "sage", "sand", "wood-brown", "accent")):
        parts += box(-6.45 + index * 2.48, 4.6, 1.21, 1.55, 1.67, 0.35, colour)
    write_svg(PARTS / "pembatas-buku.svg", (-179, -35, 192, 124), parts)


def fitur():
    book = recolour(sized("buku", 0, 0, size=7.4), "terracotta", "soft-ink-blue")
    return [shadow(-7.18, -4.55, 15.1, 9.7), book, place(PARTS / "pembatas-buku", 0, 0, 0)]


def harga():
    size = 6
    book = sized("buku-terbuka", 0, 0, size=size)
    root = ET.fromstring(book.markup)
    leaf = root[0]
    # The four sand bars on the right leaf are the final four kit paths.
    for line in list(leaf)[-4:]:
        leaf.remove(line)
    book = Part(ET.tostring(root, encoding="unicode").replace(" />", "/>"), book.bounds)
    parts = [shadow(-7.8, -5.1, 16.2, 10.56), book]

    def paper_point(s, f):
        return iso(s * size, f * size, (0.36 - 0.11 * s / 1.29) * size + 0.04)

    def rule(s, f, width, depth, fill):
        return polygon((paper_point(s, f), paper_point(s + width, f),
                        paper_point(s + width, f + depth), paper_point(s, f + depth)), fill)

    ink = palette["soft-ink-blue"][1]
    for f in (-0.57, -0.34, -0.11, 0.12, 0.35, 0.58):
        parts.append(rule(0.13, f, 1.02, 0.023, ink))
    for s in (0.13, 0.78, 1.13):
        parts.append(rule(s, -0.57, 0.023, 1.17, ink))
    for s, f, width in ((0.23, -0.46, 0.28), (0.87, -0.23, 0.13),
                        (0.22, 0, 0.35), (0.88, 0.23, 0.12)):
        parts.append(rule(s, f, width, 0.023, ink))
    parts.append(sized("pensil", -4.2, 0.48, 1.73, 5.05, "kanan", "sand"))
    return parts


def write_card(path, parts, origin=HOME_ORIGIN, scale=2.12, floor=HOME_FLOOR):
    x, y, w, d = floor
    scene = Part(f'<g transform="translate({coords(origin)}) scale({scale})">' +
                 "".join(part.markup for part in [*slab(x, y, 0, w, d), *parts]) +
                 '</g>', (0, 0, 1200, 630))
    background = Part(f'<rect width="1200" height="630" fill="{PAPER}"/>', (0, 0, 1200, 630))
    write_svg(path, VIEW_BOX, (background, scene))


def export_card(path, inkscape):
    with TemporaryDirectory() as temporary:
        png = Path(temporary) / "share.png"
        subprocess.run([inkscape, "--export-width=1200", "--export-height=630",
                        f"--export-filename={png}", str(path)], check=True)
        with Image.open(png) as source:
            rgb = source.convert("RGB")
            rgb.save(path.with_suffix(".jpg"), quality=85, optimize=True)
            rgb.save(path.with_suffix(".webp"), lossless=True, method=6)


def main():
    seated_phone()
    workbook_tabs()
    inkscape = which("inkscape")
    if inkscape is None:
        print("Inkscape is unavailable. JPEG and WebP exports skipped; SVGs rebuilt.", file=sys.stderr)
    cards = (
        ("beranda", beranda, HOME_ORIGIN, 2.12, HOME_FLOOR),
        ("fitur", fitur, (854, 320), 1.52, (-8.1, -5.25, 16.2, 12.2)),
        ("harga", harga, (850, 328), 1.52, (-8.5, -5.8, 17, 11.6)),
    )
    for slug, draw, origin, scale, floor in cards:
        path = GENERATED / f"install/img/share/bagikan-{slug}.svg"
        write_card(path, draw(), origin, scale, floor)
        if inkscape is not None:
            export_card(path, inkscape)


if __name__ == "__main__":
    main()
