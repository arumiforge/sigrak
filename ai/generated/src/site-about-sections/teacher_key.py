"""Place the teacher's laptop and key ring for the AI policy page."""

from math import cos, pi, sin
from pathlib import Path

from build import KIT, floor_shadow
from iso import Part, box, bounds_of, coords, iso, palette, place, tight_view_box, write_svg

PARTS = Path(__file__).with_name("parts")


def ring(x, y, z, radius, inner_radius, fill):
    contours = []
    projected = []
    for extent in (radius, inner_radius):
        points = [iso(x + extent * cos(turn * pi / 16),
                      y + extent * sin(turn * pi / 16), z) for turn in range(32)]
        contours.append("M" + " ".join(coords(point) for point in points) + "Z")
        projected.extend(points)
    return Part(f'<path fill="{fill}" fill-rule="evenodd" d="{"".join(contours)}"/>',
                bounds_of(projected))


def make_key():
    light, middle, dark = palette["accent"]
    parts = [
        ring(-0.79, 0.14, 0.02, 0.47, 0.36, dark),
        ring(-0.79, 0.14, 0.07, 0.47, 0.36, middle),
        *box(0.04, -0.15, 0, 1.16, 0.26, 0.09, "accent"),
        *box(0.63, 0.1, 0, 0.18, 0.18, 0.09, "accent"),
        *box(1.01, 0.1, 0, 0.19, 0.15, 0.09, "accent"),
        ring(-0.17, -0.02, 0.015, 0.39, 0.17, dark),
        ring(-0.17, -0.02, 0.10, 0.39, 0.17, light),
    ]
    path = PARTS / "ai-kunci-gantungan.svg"
    write_svg(path, tight_view_box(parts), parts)
    return path


def teacher_key():
    x, y = 12.8, 8.45
    return [
        *box(7.2, 4.85, 0, 12.4, 0.46, 8.1, "chalk-white"),
        *box(7.2, 5.31, 0, 12.4, 0.12, 1.65, "sage"),
        place(KIT / "props/jendela-nako", 11.9, 5.49, 2.15),
        floor_shadow(x - 4.1, y - 0.32, 8.6, 5.8),
        place(KIT / "props/kursi", x, y, 0),
        place(KIT / "cast/guru-e-duduk", x, y, 0),
        place(KIT / "props/meja-guru", x, y + 2.8, 0),
        place(KIT / "props/laptop", x - 0.13, y + 2.76, 5, "kanan"),
        place(KIT / "props/tempat-pensil", x - 2.65, y + 3.05, 5),
        place(make_key(), x + 1.8, y + 3.65, 5),
    ]
