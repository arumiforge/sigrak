"""Build the matched curriculum and report-card scenes for the two levels."""

from pathlib import Path
from xml.etree import ElementTree as ET

from build import KIT, floor_shadow
from iso import Part, box, coords, iso, palette, place, recolour, tight_view_box, write_svg

PARTS = Path(__file__).with_name("parts")


def prop(name, x, y, z=0, facing="kiri", scale=1):
    part = place(KIT / "props" / name, 0, 0, 0, facing)
    dx, dy = iso(x, y, z)
    left, top, right, bottom = part.bounds
    return Part(f'<g transform="translate({coords((dx, dy))}) scale({scale})">{part.markup}</g>',
                (dx + left * scale, dy + top * scale, dx + right * scale, dy + bottom * scale))


def figure(name, x, y, facing="kiri"):
    return place(KIT / "cast" / name, x, y, 0, facing)


def back_wall():
    return [*box(7.65, 4.55, 0, 12.25, 0.48, 8.3, "chalk-white"),
            *box(7.65, 5.03, 0, 12.25, 0.12, 1.55, "sage")]


def curriculum_shelf(prayer_mat):
    """Reuse the shelf carcass and fill it with records for this scene."""
    kit_shelf = place(KIT / "props/rak-buku", 0, 0, 0, "kanan")
    root = ET.fromstring(kit_shelf.markup)
    wood_fills = set(palette["wood-brown"])
    carcass = [element for element in root if element.get("fill") in wood_fills]
    root[:] = carcass
    parts = [Part(ET.tostring(root, encoding="unicode").replace(" />", "/>"), kit_shelf.bounds)]

    colours = ("terracotta", "sage", "sand", "accent", "paper-cream", "soft-ink-blue")
    for index, colour in enumerate(colours):
        y = -2.19 + index * 0.72
        x = 0.12 if colour != "accent" else 0.76
        parts += box(x - 0.4, y, 5.22, 1.04, 0.59, 1.72, colour)
        parts += box(x + 0.64, y + 0.13, 6.4, 0.015, 0.32, 0.14, "chalk-white")
    for x, y, colour in ((0.03, -1.29, "sage"), (0.05, 0.76, "paper-cream")):
        parts += box(x - 0.52, y - 0.72, 2.83, 1.1, 1.45, 0.24, colour)
        parts += box(x - 0.49, y - 0.61, 3.07, 1.02, 1.28, 0.28, "sand")
    if prayer_mat:
        parts += box(-0.52, -1.29, 7.4, 1.15, 2.5, 0.22, "sage")
        parts += box(-0.46, -1.21, 7.62, 1.07, 2.33, 0.19, "sage")
        for y in (-1.01, -0.88):
            parts += box(-0.45, y, 7.81, 1.04, 0.045, 0.012, "paper-cream")
    name = "rak-binder-mi.svg" if prayer_mat else "rak-binder-sd.svg"
    path = PARTS / name
    write_svg(path, tight_view_box(parts), parts)
    return path


def curriculum(teacher, prayer_mat=False):
    x, y = 11.45, 9.3
    parts = back_wall()
    parts.extend((
        floor_shadow(10, 7.1, 6.7, 5.8),
        place(curriculum_shelf(prayer_mat), x, y, 0),
        prop("tanaman", 10.45, 12.7),
        figure(teacher, 13.45, 7.53),
    ))
    return parts


def sd_curriculum():
    return curriculum("guru-c-menunjuk")


def mi_curriculum():
    return curriculum("guru-d-menunjuk", prayer_mat=True)


def report(teacher, mi=False):
    parts = back_wall()
    if mi:
        parts.append(prop("papan-gabus", 12.5, 5.19, 2.6))
    else:
        parts.append(prop("jendela-nako", 12.55, 5.19, 2.2))
    x, y = 12.75, 8.2
    parts.extend((
        floor_shadow(x - 3.9, y - 0.3, 8.4, 5.8),
        prop("kursi", x, y),
        figure(teacher, x, y),
        prop("meja-guru", x, y + 2.87),
        prop("laptop", x - 1.12, y + 2.84, 5),
    ))
    for index in range(3):
        folder = prop("map", x + 1.7 + index * 0.06, y + 3.02 - index * 0.05, 5 + index * 0.33)
        if index == 2:
            folder = recolour(folder, "terracotta", "accent")
        parts.append(folder)
    parts.append(prop("gelas-teh", x - 2.62, y + 3.9, 5, scale=0.55))
    if mi:
        parts.append(prop("termos", x + 2.95, y + 1.87, 5))
    return parts


def sd_report():
    return report("guru-a-duduk")


def mi_report():
    return report("guru-d-duduk", mi=True)
