"""Office and meeting scenes for the operator and supervisor heroes."""

from pathlib import Path
import sys

GENERATED = Path(__file__).resolve().parents[2]
KIT = GENERATED / "kit"
PARTS = Path(__file__).with_name("parts")
sys.dont_write_bytecode = True
sys.path.insert(0, str(KIT))

from iso import box, iso, palette, place, polygon, recolour, tight_view_box, write_svg
from teacher_principal import prop


def shadow(x, y, width, depth):
    points = ((x, y), (x + width, y), (x + width, y + depth), (x, y + depth))
    return polygon((iso(px, py, 0.01) for px, py in points), "#000000", 0.1)


def back_wall(width, height):
    return [
        *box(0, 0, 0, width, 0.5, height, "chalk-white"),
        *box(0.5, 0.5, 0, width - 0.5, 0.09, 1.0, "sage"),
    ]


def write_part(name, parts):
    target = PARTS / f"{name}.svg"
    write_svg(target, tight_view_box(parts), parts)
    return target


def name_cards():
    parts = []
    for x, y in ((-1.26, -0.48), (-0.51, 0.12), (0.24, 0.72)):
        width, depth, height = 1.12, 0.62, 0.56
        a = iso(x, y, 0)
        b = iso(x + width, y, 0)
        c = iso(x + width, y + depth / 2, height)
        d = iso(x, y + depth / 2, height)
        e = iso(x + width, y + depth, 0)
        f = iso(x, y + depth, 0)
        paper, fold, inside = palette["chalk-white"]
        parts.extend((polygon((a, b, c, d), fold),
                      polygon((b, e, c), inside),
                      polygon((d, c, e, f), paper)))
    return write_part("operator-kartu-kelas", parts)


def meeting_table():
    parts = []
    for x, y in ((-4.43, -1.78), (3.93, -1.78), (-4.43, 1.32), (3.93, 1.32)):
        parts.extend(box(x, y, 0, 0.50, 0.50, 4.77, "wood-brown"))
    parts.extend(box(-4.56, 1.57, 4.10, 9.12, 0.25, 0.55, "wood-brown"))
    parts.extend(box(-4.8, -2.1, 4.65, 9.6, 4.2, 0.35, "wood-brown"))
    return write_part("pengawas-meja-rapat", parts)


def laptop_bag():
    parts = [
        *box(-1.05, -0.34, 0, 2.1, 0.68, 1.48, "soft-ink-blue"),
        *box(-0.98, -0.28, 1.48, 1.96, 0.56, 0.18, "soft-ink-blue"),
        *box(-0.89, 0.33, 0.28, 1.78, 0.12, 0.83, "soft-ink-blue"),
        *box(-0.54, 0.36, 0.96, 1.08, 0.13, 0.11, "sand"),
        *box(-0.42, -0.07, 1.66, 0.17, 0.14, 0.36, "soft-ink-blue"),
        *box(0.25, -0.07, 1.66, 0.17, 0.14, 0.36, "soft-ink-blue"),
        *box(-0.42, -0.07, 2.00, 0.84, 0.14, 0.15, "soft-ink-blue"),
    ]
    return write_part("pengawas-tas-laptop", parts)


def operator():
    return [
        *back_wall(19.3, 11.5),
        *box(0, 0.5, 0, 0.5, 13.8, 11.5, "chalk-white"),
        *box(0.5, 0.5, 0, 0.09, 13.8, 1.0, "sage"),
        place(KIT / "props/jendela-nako", 14.7, 0.63, 4.3),
        place(KIT / "props/papan-gabus", 0.61, 5.15, 5.9, "kanan"),
        shadow(1.6, 6.9, 2.4, 7.5),
        shadow(9.15, 7.3, 7.9, 6.5),
        shadow(17.3, 2.4, 2.0, 1.7),
        place(KIT / "props/lemari-arsip", 1.65, 7.9, 0, "kanan"),
        place(KIT / "props/lemari-arsip", 1.65, 11.55, 0, "kanan"),
        place(KIT / "props/tanaman", 17.6, 2.5, 0),
        place(KIT / "props/kursi", 13.25, 8.0, 0),
        place(KIT / "cast/operator-duduk", 13.25, 8.0, 0),
        place(KIT / "props/meja-guru", 12.8, 11.15, 0),
        place(KIT / "props/laptop", 12.00, 10.2, 5, "kanan"),
        place(name_cards(), 14.9, 11.8, 5),
        place(KIT / "props/map", 9.75, 11.25, 5),
    ]


def supervisor():
    mug = prop("gelas-teh", 16.75, 12.45, 5, scale=0.55)
    return [
        *back_wall(19.3, 11.5),
        *box(0, 0.5, 0, 0.5, 13.8, 11.5, "chalk-white"),
        *box(0.5, 0.5, 0, 0.09, 13.8, 1.0, "sage"),
        place(KIT / "props/jendela-nako", 0.64, 6.4, 4.3, "kanan"),
        place(KIT / "props/papan-gabus", 15.1, 0.63, 4.3),
        shadow(2.4, 2.6, 2.7, 2.4),
        shadow(8.1, 7.2, 11.4, 6.9),
        shadow(6.55, 13.95, 2.5, 2.6),
        place(KIT / "props/tanaman", 2.9, 3.0, 0),
        place(KIT / "props/kursi", 11.1, 8.0, 0),
        place(KIT / "cast/pengawas-duduk", 11.1, 8.0, 0),
        place(KIT / "props/kursi", 15.75, 7.75, 0),
        place(KIT / "cast/kepsek-duduk", 15.75, 7.75, 0),
        place(meeting_table(), 13.5, 11.5, 0),
        place(KIT / "props/laptop", 12.85, 11.1, 5, "kanan"),
        place(KIT / "props/tumpukan-kertas", 16, 10.6, 5),
        recolour(mug, "sand", "accent"),
        place(KIT / "props/kursi", 7.45, 14.65, 0, "kanan"),
        place(laptop_bag(), 7.45, 14.65, 3),
    ]
