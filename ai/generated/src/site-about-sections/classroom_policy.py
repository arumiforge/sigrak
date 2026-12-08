"""Build the pupil access and teacher review scenes for brief 014."""

from pathlib import Path
import sys
from xml.etree import ElementTree as ET

GENERATED = Path(__file__).resolve().parents[2]
KIT = GENERATED / "kit"
PARTS = Path(__file__).with_name("parts")
sys.dont_write_bytecode = True
sys.path.insert(0, str(KIT))

from about import prop
from iso import Part, box, iso, palette, place, polygon, recolour, tight_view_box, write_svg


def shadow(x, y, width, depth):
    points = ((x, y), (x + width, y), (x + width, y + depth), (x, y + depth))
    return polygon((iso(px, py, 0.01) for px, py in points), "#000000", 0.10)


def write_part(name, parts):
    target = PARTS / f"{name}.svg"
    write_svg(target, tight_view_box(parts), parts)
    return target


def wall(x, y, width, height):
    return [
        *box(x, y, 0, width, 0.45, height, "chalk-white"),
        *box(x, y + 0.45, 0, width, 0.09, 1.15, "sage"),
    ]


def computer_table():
    parts = []
    for x, y in ((-5.36, -1.66), (4.86, -1.66), (-5.36, 1.26), (4.86, 1.26)):
        parts.extend(box(x, y, 0, 0.5, 0.47, 4.74, "wood-brown"))
    parts.extend(box(-5.36, 1.50, 4.02, 10.72, 0.28, 0.63, "wood-brown"))
    parts.extend(box(-5.63, -1.95, 4.64, 11.26, 3.91, 0.36, "wood-brown"))
    return write_part("ai-murid-meja-komputer", parts)


def login_card():
    parts = list(box(-0.67, -0.45, 0, 1.34, 0.90, 0.10, "chalk-white"))
    return write_part("ai-murid-kartu-masuk", parts)


def pupils():
    card = login_card()
    accent = place(card, 10.3, 13.35, 5)
    return [
        *wall(6.8, 3.65, 12.8, 7.32),
        place(KIT / "props/jendela-nako", 14.9, 4.13, 1.82),
        shadow(7.8, 8.1, 11.3, 6.6),
        shadow(13.40, 6.36, 1.54, 1.3),
        place(KIT / "cast/guru-b-berdiri", 14.00, 6.94, 0, "kiri"),
        place(KIT / "props/kursi", 11.45, 9.35, 0),
        place(KIT / "cast/murid-3-duduk", 11.45, 9.35, 0),
        place(KIT / "props/kursi", 16.45, 9.02, 0),
        place(KIT / "cast/murid-5-duduk", 16.45, 9.02, 0),
        place(computer_table(), 13.9, 12.05, 0),
        place(KIT / "props/laptop", 10.43, 11.29, 5, "kanan"),
        place(KIT / "props/laptop", 15.5, 11.29, 5, "kanan"),
        recolour(accent, "chalk-white", "accent"),
        place(card, 15.38, 13.35, 5),
    ]


def printed_draft():
    parts = [
        *box(-1.32, -1.02, 0, 2.64, 2.04, 0.08, "chalk-white"),
        *box(-1.27, -0.99, 0.08, 2.60, 2.02, 0.07, "chalk-white"),
    ]
    muted = palette["soft-ink-blue"]
    parts.extend(box(-1.03, -0.71, 0.15, 1.13, 0.11, 0.012, muted))
    for y, width in ((-0.40, 1.91), (-0.17, 1.72), (0.06, 1.87), (0.36, 1.43), (0.61, 1.61)):
        parts.extend(box(-1.03, y, 0.15, width, 0.056, 0.01, "paper-cream"))
    return write_part("ai-guru-draf", parts)


def closed_laptop():
    # The same footprint and case tones as the open kit laptop.
    parts = [
        *box(-1.51, -0.90, 0, 3.02, 1.80, 0.17, "soft-ink-blue"),
        *box(-1.47, -0.87, 0.17, 2.94, 1.75, 0.15, "soft-ink-blue"),
    ]
    return write_part("ai-guru-laptop-tertutup", parts)


def split_writing_pose(teacher):
    # The near sleeve, cuff and hand are painted after the writing surface.
    figure = ET.fromstring(teacher.markup)
    body, arm = list(figure)[:-4], list(figure)[-4:]

    def pack(parts):
        markup = "".join(ET.tostring(part, encoding="unicode").replace(" />", "/>") for part in parts)
        return Part(f'<g transform="{figure.get("transform")}">{markup}</g>', teacher.bounds)

    return pack(body), pack(arm)


def teacher_review():
    teacher, arm = split_writing_pose(place(KIT / "cast/guru-a-duduk", 11.86, 8.48, 0))
    pencil = place(KIT / "props/pensil", 12.42, 11.33, 5.16, "kanan")
    return [
        *wall(7.75, 4.0, 11.9, 7.92),
        place(KIT / "props/papan-gabus", 15.53, 4.51, 2.18),
        shadow(7.95, 7.5, 9.12, 6.4),
        shadow(17.34, 5.24, 1.87, 1.42),
        place(KIT / "props/tanaman", 17.72, 5.73, 0),
        place(KIT / "props/kursi", 11.86, 8.48, 0),
        teacher,
        place(KIT / "props/meja-guru", 12.4, 11.65, 0),
        place(printed_draft(), 11.64, 11.53, 5),
        recolour(pencil, "sand", "accent"),
        arm,
        place(closed_laptop(), 14.63, 12.24, 5),
        prop("gelas-teh", 9.39, 11.46, 5, scale=0.55),
    ]
