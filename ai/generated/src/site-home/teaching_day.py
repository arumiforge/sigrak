"""Build four teaching-day dioramas for brief 006."""

from pathlib import Path
import sys

GENERATED = Path(__file__).resolve().parents[2]
KIT = GENERATED / "kit"
PARTS = Path(__file__).resolve().parent / "parts"
OUTPUT = GENERATED / "install" / "img" / "langkah"
sys.path.insert(0, str(KIT))

from iso import Part, box, coords, iso, palette, place, polygon, recolour, slab, tight_view_box, write_svg


SCENE_SCALE = 1.69
CANVAS = 640
WALL = 0.45
PAPER_HEIGHT = 0.66


def prop(name, x, y, z=0, facing="kiri", scale=1):
    part = place(KIT / "props" / name, 0, 0, 0, facing)
    px, py = iso(x, y, z)
    left, top, right, bottom = part.bounds
    return Part(f'<g transform="translate({coords((px, py))}) scale({scale})">{part.markup}</g>',
                (px + scale * left, py + scale * top, px + scale * right, py + scale * bottom))


def cast(name, x, y, facing="kiri"):
    return place(KIT / "cast" / name, x, y, 0, facing)


def teacher_with_phone(x, y, facing):
    teacher = cast("guru-c-ponsel", x, y, facing)
    return recolour(teacher, "soft-ink-blue", "accent", "phone")


def floor_shadow(x, y, w, d):
    """Offset a compact floor shadow towards the lower right."""
    x += 0.25
    return polygon((iso(x, y, 0), iso(x + w, y, 0), iso(x + w, y + d, 0), iso(x, y + d, 0)),
                   "#000000", 0.10)


def morning():
    door_x, wall_y = -3.2, -3.6
    parts = list(box(-6.8, wall_y, 0, 1.3, WALL, 10.8, "chalk-white"))
    parts += box(-0.9, wall_y, 0, 7.2, WALL, 11.7, "chalk-white")
    parts += box(-0.9, wall_y + WALL, 0, 7.2, 0.1, 1.25, "sage")
    parts.append(prop("pintu", door_x, wall_y + WALL, scale=0.90))
    parts += [
        floor_shadow(1.85, -3.9, 4.7, 1.65),
        prop("rak-sepatu", 3.9, -2.9),
        floor_shadow(-0.9, -0.25, 2.4, 2.0),
        teacher_with_phone(1.1, 0.3, "kiri"),
        floor_shadow(-3.8, 2.5, 1.9, 1.65),
        cast("murid-1-berdiri", -3, 2.3),
        prop("tas-sekolah", -2.35, 3.65),
        floor_shadow(4.85, 2.7, 2, 1.75),
        cast("murid-2-berdiri", 5.25, 2.65),
        # The handle of the second bag is level with the pupil's lowered hand.
        prop("tas-sekolah", 5.86, 3.72, 2.96),
    ]
    return parts


def after_class():
    wall_y = -4.7
    parts = list(box(-6.3, wall_y, 0, 12.6, WALL, 10.6, "chalk-white"))
    parts += box(-6.3, wall_y + WALL, 0, 12.6, 0.1, 1.25, "sage")
    parts += [
        prop("papan-tulis", -0.65, wall_y + WALL + 0.28, 4.05, scale=1.12),
        floor_shadow(-4.7, -2.8, 1.9, 1.75),
        prop("tanaman", -4.7, -2.8),
        floor_shadow(0.7, 0.7, 2.45, 1.9),
        teacher_with_phone(0.9, 0.9, "kanan"),
    ]
    return parts


def make_kitchen_table():
    parts = []
    width, depth = 6.7, 3.7
    for x in (-3.05, 2.63):
        for y in (-1.55, 1.13):
            parts += box(x, y, 0, 0.42, 0.42, 4.63, "wood-brown")
    parts += box(-3.12, 1.28, 4.03, 6.24, 0.28, 0.6, "wood-brown")
    parts += box(2.75, -1.55, 4.03, 0.31, 2.92, 0.6, "wood-brown")
    parts += box(-width / 2, -depth / 2, 4.63, width, depth, 0.37, "wood-brown")
    write_svg(PARTS / "day-kitchen-table.svg", tight_view_box(parts), parts)


def afternoon():
    wall_y = -4.7
    parts = list(box(-6.3, wall_y, 0, 12.6, WALL, 8.5, "paper-cream"))
    parts += box(-6.3, wall_y + WALL, 0, 12.6, 0.13, 0.46, "wood-brown")
    parts.extend((floor_shadow(-3.5, -2.5, 7.1, 6.8),
                  prop("kursi", 0.1, -2.1),
                  cast("guru-c-duduk", 0.1, -2.1),
                  place(PARTS / "day-kitchen-table", 0.1, 1.47, 0),
                  prop("buku-terbuka", -1.45, 1.58, 5),
                  prop("gelas-teh", 2.23, 1.98, 5, scale=0.55),
                  recolour(prop("ponsel", 0.34, 0.81, 5), "soft-ink-blue", "accent")))
    return parts


def make_ribbon():
    width, front, top = 0.5, 0.96, PAPER_HEIGHT * 3
    parts = list(box(-width / 2, -0.98, top, width, front + 0.98, 0.07, "accent"))
    parts += box(-width / 2, front, 0.03, width, 0.08, top + 0.04, "accent")
    tones = palette["accent"]

    def face(points, tone):
        parts.append(polygon((iso(*point) for point in points), tones[tone]))

    face(((0, 0, top + 0.13), (-0.93, -0.25, top + 0.13),
          (-0.87, -0.57, top + 0.19), (-0.33, -0.46, top + 0.31)), 0)
    face(((0, 0, top + 0.13), (-0.93, -0.25, top + 0.13),
          (-0.85, -0.22, top + 0.01), (-0.12, 0.06, top + 0.04)), 1)
    face(((0, 0, top + 0.13), (0.95, 0.03, top + 0.12),
          (0.97, 0.41, top + 0.13), (0.39, 0.32, top + 0.3)), 0)
    face(((0.08, 0.06, top + 0.12), (0.97, 0.41, top + 0.13),
          (0.87, 0.44, top + 0.02), (0.09, 0.19, top + 0.06)), 2)
    parts += box(-0.14, -0.09, top + 0.08, 0.31, 0.23, 0.17, "accent")
    write_svg(PARTS / "day-paper-ribbon.svg", tight_view_box(parts), parts)


def end_of_semester():
    wall_y = -4.7
    parts = list(box(-6.3, wall_y, 0, 12.6, WALL, 7.8, "chalk-white"))
    parts += box(-6.3, wall_y + WALL, 0, 12.6, 0.11, 1.15, "paper-cream")
    parts += [floor_shadow(-4.15, -1.9, 8.35, 5.25),
              prop("meja-guru", 0, 0.3),
              prop("map", -1.8, 0.45, 5),
              prop("tumpukan-kertas", 0.95, 0.35, 5)]
    for level in (1, 2):
        parts.append(prop("tumpukan-kertas", 0.95, 0.35, 5 + PAPER_HEIGHT * level))
    parts.append(place(PARTS / "day-paper-ribbon", 0.95, 0.35, 5))
    return parts


def write_scene(name, parts):
    depth = 9.4 if name == "pagi" else 9
    scene = [*slab(-7, -4.9, 0, 15.1, depth), *parts]
    left, top, width, height = tight_view_box(scene, 0)
    dx = CANVAS / 2 - SCENE_SCALE * (left + width / 2)
    dy = CANVAS / 2 - SCENE_SCALE * (top + height / 2)
    art = "".join(part.markup for part in scene)
    group = Part(f'<g transform="translate({coords((dx, dy))}) scale({SCENE_SCALE})">{art}</g>',
                 (left * SCENE_SCALE + dx, top * SCENE_SCALE + dy,
                  (left + width) * SCENE_SCALE + dx, (top + height) * SCENE_SCALE + dy))
    write_svg(OUTPUT / f"hari-{name}.svg", (0, 0, CANVAS, CANVAS), (group,))


def build():
    make_kitchen_table()
    make_ribbon()
    for name, draw in (("pagi", morning), ("setelah-pelajaran", after_class),
                       ("sore", afternoon), ("akhir-semester", end_of_semester)):
        write_scene(name, draw())


if __name__ == "__main__":
    build()
