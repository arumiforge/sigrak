"""Build the site share cards and their JPEG and WebP exports for brief 005."""

from pathlib import Path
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
SLAB_SIZE = 16
ORIGIN = (858, 288)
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
    standing = place(KIT / "cast/guru-a-ponsel", 0, 0, 0)
    standing = recolour(standing, "soft-ink-blue", "accent", "phone")
    phone = ET.fromstring(standing.markup).find(".//g[@data-part='phone']")
    dx, dy = iso(7.8, 7.4, -2.04)
    return Part(f'<g transform="translate({coords((dx, dy))})">' +
                ET.tostring(phone, encoding="unicode").replace(" />", "/>") + '</g>',
                (dx - 45, dy - 160, dx, dy - 95))


def beranda():
    return [
        shadow(3.5, 4.7, 9, 7.5),
        place(KIT / "props/kursi", 7.8, 6.9, 0),
        place(KIT / "cast/guru-a-duduk", 7.8, 6.9, 0),
        place(KIT / "props/meja-guru", 7.8, 9.8, 0),
        sized("tumpukan-kertas", 10, 9.95, 5, 1.16),
        sized("gelas-teh", 5.1, 9.3, 5, 1.15),
        sized("tempat-pensil", 9.9, 11, 5, 0.9),
        seated_phone(),
    ]


def workbook_tabs():
    parts = []
    for index, colour in enumerate(("terracotta", "sage", "sand", "wood-brown", "accent")):
        x = 2.9 + index * 1.85
        parts += box(x, 10.05, 1.38, 1.16, 1.24, 0.23, colour)
    write_svg(PARTS / "pembatas-buku.svg", (-114, 74, 165, 88), parts)


def fitur():
    return [shadow(2, 5.6, 12.4, 6.3),
            sized("buku", 7.8, 7.2, size=4.6),
            place(PARTS / "pembatas-buku", 0, 0, 0)]


def harga():
    x, y, size = 7.7, 7.7, 4.25
    parts = [shadow(2, 4.2, 12.5, 8.0), sized("buku-terbuka", x, y, size=size)]
    # Draw a register on the slope of the right leaf so the ruling follows the paper.
    def paper_point(s, f):
        return iso(x + s * size, y + f * size, (0.36 - 0.11 * s / 1.29) * size + 0.04)

    def rule(s, f, width, depth, fill):
        return polygon((paper_point(s, f), paper_point(s + width, f),
                        paper_point(s + width, f + depth), paper_point(s, f + depth)), fill)

    ink = palette["soft-ink-blue"][0]
    for f in (-0.57, -0.34, -0.11, 0.12, 0.35, 0.58):
        parts.append(rule(0.13, f, 1.02, 0.023, ink))
    for s in (0.13, 0.78, 1.13):
        parts.append(rule(s, -0.57, 0.023, 1.17, ink))
    parts.append(sized("pensil", 7.5, 9.65, 1.35, 3.16, "kanan", "sand"))
    return parts


def write_card(path, parts):
    scene = Part(f'<g transform="translate({coords(ORIGIN)})">' +
                 "".join(part.markup for part in [*slab(0, 0, 0, SLAB_SIZE, SLAB_SIZE), *parts]) +
                 '</g>', (0, 0, 1200, 630))
    background = Part(f'<rect width="1200" height="630" fill="{PAPER}"/>', (0, 0, 1200, 630))
    write_svg(path, VIEW_BOX, (background, scene))


def export_card(path):
    with TemporaryDirectory() as temporary:
        png = Path(temporary) / "share.png"
        subprocess.run(["inkscape", "--export-width=1200", "--export-height=630",
                        f"--export-filename={png}", str(path)], check=True)
        with Image.open(png) as source:
            rgb = source.convert("RGB")
            rgb.save(path.with_suffix(".jpg"), quality=85, optimize=True)
            rgb.save(path.with_suffix(".webp"), lossless=True, method=6)


def main():
    workbook_tabs()
    for slug, draw in (("beranda", beranda), ("fitur", fitur), ("harga", harga)):
        path = GENERATED / f"install/img/share/bagikan-{slug}.svg"
        write_card(path, draw())
        export_card(path)


if __name__ == "__main__":
    main()
