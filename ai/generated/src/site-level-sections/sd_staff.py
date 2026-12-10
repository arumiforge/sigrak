"""SD staff-room and local-content scenes for brief 013."""

from pathlib import Path
import runpy
import sys
from xml.etree import ElementTree as ET

GENERATED = Path(__file__).resolve().parents[2]
KIT = GENERATED / "kit"
PARTS = Path(__file__).resolve().parent / "parts"
sys.path.insert(0, str(KIT))

from iso import Part, box, iso, palette, place, polygon, recolour, tight_view_box, write_svg


def prop(name, x, y, z=0, facing="kiri"):
    part = place(KIT / "props" / name, x, y, z, facing)
    if name != "gelas-teh":
        return part
    anchor, contents = part.markup.split(">", 1)
    return Part(f'{anchor}><g transform="scale(.55)">{contents[:-4]}</g></g>', part.bounds)


def cast(name, x, y, facing="kiri"):
    return place(KIT / "cast" / name, x, y, 0, facing)


def shadow(x, y, width, depth):
    return polygon((iso(x + 0.24, y, 0), iso(x + width + 0.24, y, 0),
                    iso(x + width + 0.24, y + depth, 0), iso(x + 0.24, y + depth, 0)),
                   "#000000", 0.10)


def corridor_wall(height=8.45):
    return [*box(4.6, 7.4, 0, 14.9, 0.48, height, "chalk-white"),
            *box(4.6, 7.88, 0, 14.9, 0.11, 1.3, "sage")]


def make_ball():
    top, left, right = palette["terracotta"]
    parts = [
        Part(f'<circle cx="0" cy="-10.7" r="10.7" fill="{left}"/>', (-10.7, -21.4, 10.7, 0)),
        Part(f'<path fill="{right}" d="M4.7-20.3C14.4-15.1 11.9-3.2 3.5-.6'
             'C-1.7.9-6.1-1.2-8.7-4.5C-1.3-3.9 5.5-9.4 4.7-20.3Z"/>',
             (-8.7, -20.3, 10.7, 0)),
        Part(f'<path fill="{top}" d="M-8.9-16.5C-4.2-21.6 2.2-21.1 5.3-19.4'
             'C2.4-19.7-.2-18.6-1.9-16.7C-4.1-14.9-7.5-13.4-9.8-13.7Z"/>',
             (-9.8, -21.4, 5.3, -13.4)),
        Part(f'<path fill="{right}" d="M-9.2-16C-5.6-12.7 2.4-12.4 8.9-5.4L8-4.2'
             'C2.1-10.6-5.8-11.1-9.9-14.6Z"/>', (-9.9, -16, 8.9, -4.2)),
    ]
    write_svg(PARTS / "sd-guru-ball.svg", tight_view_box(parts), parts)


def make_staff_cards():
    parts = []
    colours = (
        ("paper-cream", "sage", "chalk-white"),
        ("terracotta", "paper-cream", "sage"),
        ("accent", "chalk-white", "sand"),
    )
    for row, cards in enumerate(colours):
        for column, colour in enumerate(cards):
            parts.extend(box(-2.15 + column * 1.47, 0.211, 0.61 + row * 1.01,
                             1.31, 0.065, 0.88, colour))
    write_svg(PARTS / "sd-guru-blank-cards.svg", tight_view_box(parts), parts)


def blank_corkboard(x, y, z):
    board = prop("papan-gabus", x, y, z)
    root = ET.fromstring(board.markup)
    # Retain the kit frame and cork face. Replace its pinned notes with the staff grid.
    for note in list(root)[4:]:
        root.remove(note)
    return Part(ET.tostring(root, encoding="unicode").replace(" />", "/>"), board.bounds)


def tracksuit_teacher(x, y):
    teacher = cast("guru-b-menunjuk", x, y, "kanan")
    teacher = recolour(teacher, "terracotta", "sage", "shirt")
    teacher = recolour(teacher, "soft-ink-blue", "sage", "bottoms")
    # The kit's batik details use paper cream. Shift them within the sage palette.
    # The name badge is chalk white and the rest of the kit figure is untouched.
    return recolour(teacher, "paper-cream", "sage")


def sd_guru():
    make_ball()
    make_staff_cards()
    board_x, board_y, board_z = 14.7, 8.04, 3.28
    parts = corridor_wall(7.4)
    parts.extend((
        blank_corkboard(board_x, board_y, board_z),
        place(PARTS / "sd-guru-blank-cards", board_x, board_y, board_z),
        shadow(12.6, 7.95, 1.7, 1.6),
        tracksuit_teacher(13.1, 8.35),
        place(PARTS / "sd-guru-ball", 14.96, 8.48, 6),
        shadow(7.41, 9.65, 5.64, 6.45),
        prop("kursi", 8.19, 12.56, facing="kanan"),
        cast("guru-c-duduk", 8.19, 12.56, "kanan"),
        prop("meja-guru", 11.43, 12.56, facing="kanan"),
        prop("map", 11.15, 13.94, 5, "kanan"),
        prop("gelas-teh", 11.65, 10.45, 5, "kanan"),
    ))
    return parts


def make_calendar():
    parts = list(box(-3.17, -0.19, 0, 6.34, 0.38, 5.0, "wood-brown"))
    parts.extend(box(-2.97, 0.191, 0.18, 5.94, 0.09, 4.62, "chalk-white"))
    parts.extend(box(-2.97, 0.281, 4.12, 5.94, 0.045, 0.68, "paper-cream"))
    marked = {(3, 1): "terracotta", (1, 2): "sage", (0, 4): "sand", (2, 5): "accent"}
    for row in range(4):
        for column in range(7):
            colour = marked.get((row, column), "paper-cream")
            parts.extend(box(-2.71 + column * 0.779, 0.283, 0.51 + row * 0.86,
                             0.68, 0.042, 0.7, colour))
    for x in (-1.79, 1.61):
        parts.extend(box(x, -0.18, 4.78, 0.18, 0.48, 0.34, "soft-ink-blue"))
    write_svg(PARTS / "sd-lokal-calendar.svg", tight_view_box(parts), parts)


def make_pinning_card():
    parts = list(box(-0.32, 0, -0.3, 0.64, 0.045, 0.61, "chalk-white"))
    parts.extend(box(-0.047, 0.045, 0.15, 0.105, 0.105, 0.09, "terracotta"))
    write_svg(PARTS / "sd-lokal-pinning-card.svg", tight_view_box(parts), parts)


def make_basket():
    model = runpy.run_path(str(GENERATED / "src" / "iso-kit" / "build.py"))
    drawing = model["Drawing"]("kiri")
    # Raised wicker bands alternate with the clay-coloured body and a sand lip.
    for z, radius, upper, height, material in (
        (0, 0.61, 0.66, 0.22, "wood-brown"),
        (0.22, 0.66, 0.7, 0.07, "sand"),
        (0.29, 0.7, 0.8, 0.3, "wood-brown"),
        (0.59, 0.8, 0.84, 0.08, "sand"),
        (0.67, 0.84, 0.9, 0.19, "wood-brown"),
        (0.86, 0.9, 0.95, 0.12, "sand"),
    ):
        drawing.cylinder(0, 0, z, radius, height, material, upper)
    drawing.oval(drawing.point(0, 0, 0.995), 14.37, 8.29, palette["wood-brown"][2])
    drawing.oval(drawing.point(0, 0, 0.93), 9.8, 5.15, palette["wood-brown"][0])
    for x, f in ((-0.62, 0.36), (-0.35, 0.63), (-0.01, 0.76), (0.37, 0.63), (0.65, 0.39)):
        drawing.tube((x * 0.79, f * 0.79, 0.36), (x * 0.91, f * 0.91, 0.54), 0.04, palette["sand"][0])
    drawing.save(PARTS / "sd-lokal-woven-basket.svg")


def sd_muatan_lokal():
    make_calendar()
    make_pinning_card()
    make_basket()
    parts = corridor_wall()
    parts.extend(box(6.65, 7.88, 3.51, 0.22, 0.93, 0.52, "wood-brown"))
    parts.extend(box(9.8, 7.88, 3.51, 0.22, 0.93, 0.52, "wood-brown"))
    parts.extend(box(6.35, 7.92, 4.02, 3.92, 1.53, 0.19, "wood-brown"))
    parts.extend((
        place(PARTS / "sd-lokal-woven-basket", 8.26, 8.66, 4.21),
        place(PARTS / "sd-lokal-calendar", 15.05, 8.09, 2.5),
        shadow(15.9, 10.15, 2.3, 2.06),
        prop("tanaman", 16.95, 11.12),
        shadow(10.55, 7.31, 2.3, 2.05),
        cast("guru-a-menunjuk", 10.7, 8.2, "kanan"),
        place(PARTS / "sd-lokal-pinning-card", 13.2, 8.43, 6.51),
    ))
    return parts
