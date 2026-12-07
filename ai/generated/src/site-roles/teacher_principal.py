"""Assemble the teacher and principal hero scenes for brief 009."""

from pathlib import Path
import runpy
import sys

GENERATED = Path(__file__).resolve().parents[2]
KIT = GENERATED / "kit"
PARTS = Path(__file__).resolve().parent / "parts"
sys.path.insert(0, str(KIT))

from iso import Part, box, coords, iso, palette, place, polygon, recolour, tight_view_box, write_svg


def prop(name, x, y, z=0, facing="kiri", scale=1):
    part = place(KIT / "props" / name, x, y, z, facing)
    if scale == 1:
        return part
    anchor, content = part.markup.split(">", 1)
    dx, dy = iso(x, y, z)
    left, top, right, bottom = part.bounds
    return Part(f'{anchor}><g transform="scale({coords((scale,))})">{content[:-4]}</g></g>',
                (dx + scale * (left - dx), dy + scale * (top - dy),
                 dx + scale * (right - dx), dy + scale * (bottom - dy)))


def cast(name, x, y, facing="kiri"):
    return place(KIT / "cast" / name, x, y, 0, facing)


def shadow(x, y, width, depth):
    return polygon((iso(x + 0.3, y, 0), iso(x + width + 0.3, y, 0),
                    iso(x + width + 0.3, y + depth, 0), iso(x + 0.3, y + depth, 0)),
                   "#000000", 0.10)


def wall(x, y, width, height):
    return [*box(x, y, 0, width, 0.48, height, "chalk-white"),
            *box(x, y + 0.48, 0, width, 0.11, 1.75, "sage")]


def make_wall_drawings():
    """Three pupils' abstract studies pinned on the classroom wall."""
    parts = []
    for left, bottom, paper, shape, colour in (
        (-4.5, 0.35, "paper-cream", ((0.25, 0.25), (0.93, 1.38), (1.62, 0.25)), "terracotta"),
        (-1.5, 0.75, "chalk-white", ((0.27, 0.8), (1, 1.52), (1.67, 0.8), (1, 0.16)), "sage"),
        (1.51, 0.24, "paper-cream", ((0.28, 0.38), (1.68, 0.38), (1.68, 1.25), (0.28, 1.25)), "sand"),
    ):
        parts.extend(box(left, -0.035, bottom, 2.05, 0.07, 1.76, paper))
        parts.append(polygon((iso(left + px, 0.036, bottom + pz) for px, pz in shape),
                             palette[colour][1]))
        parts.extend(box(left + 0.94, 0.036, bottom + 1.58, 0.15, 0.085, 0.1, "wood-brown"))
    write_svg(PARTS / "guru-wall-drawings.svg", tight_view_box(parts), parts)


def make_plan():
    """Printed page with a block letterhead and plain paragraph rules."""
    parts = list(box(-0.84, -0.69, 0, 1.68, 1.38, 0.048, "chalk-white"))
    for x, y, width, depth, colour in (
        (-0.61, -0.44, 0.22, 0.16, "terracotta"),
        (-0.27, -0.43, 0.8, 0.095, "sage"),
        (-0.61, -0.06, 1.16, 0.052, "paper-cream"),
        (-0.61, 0.13, 1.02, 0.052, "paper-cream"),
        (-0.61, 0.31, 1.11, 0.052, "paper-cream"),
    ):
        parts.append(polygon((iso(x, y, 0.049), iso(x + width, y, 0.049),
                              iso(x + width, y + depth, 0.049), iso(x, y + depth, 0.049)),
                             palette[colour][2 if colour == "paper-cream" else 0]))
    write_svg(PARTS / "guru-lesson-plan.svg", tight_view_box(parts), parts)


def teacher():
    make_wall_drawings()
    make_plan()
    parts = wall(2.2, 2.0, 19.8, 12)
    parts.extend(box(2.2, 2.48, 0, 0.48, 8.2, 12, "chalk-white"))
    parts.extend(box(2.68, 2.59, 0, 0.11, 8.09, 1.75, "sage"))
    parts.extend((
        prop("jendela-nako", 2.96, 6.86, 4.3, "kanan"),
        place(PARTS / "guru-wall-drawings", 16.9, 2.61, 6.1),
        shadow(17.3, 5.45, 2.6, 2.4),
        prop("tanaman", 18.45, 6.45),
        shadow(8.6, 8.6, 8.9, 6.4),
        prop("kursi", 12.7, 8.95),
        cast("guru-a-duduk", 12.7, 8.95),
        prop("meja-guru", 12.7, 12.15),
        prop("tumpukan-kertas", 13.6, 11.6, 5),
        place(PARTS / "guru-lesson-plan", 13.6, 11.6, 5.67),
        recolour(prop("map", 11.05, 12.92, 5), "terracotta", "accent"),
        prop("gelas-teh", 14.9, 12.65, 5, scale=0.55),
    ))
    return parts


def make_wave():
    """Build the missing wave pose from the same kit figure components."""
    kit = runpy.run_path(str(GENERATED / "src" / "iso-kit" / "build.py"))
    drawing = kit["Drawing"]("kiri")
    teacher = kit["CAST"]["guru-b"]
    hip, shoulder = 4.8, 8.52
    far, _ = kit["gesture"]("berdiri", shoulder, 1, False)
    kit["legs"](drawing, teacher, hip, False)
    kit["arm"](drawing, teacher, shoulder, 1, far, -1)
    kit["torso"](drawing, teacher, hip, shoulder, 1, False)
    kit["head"](drawing, teacher, shoulder + 1.31, 1, f=-0.04)
    kit["arm"](drawing, teacher, shoulder, 1, ((1.52, 2.58, 9.9), (1.34, 3.62, 13.6)), 1)
    drawing.oval(drawing.point(1.34, 3.62, 13.66), 3.55, 4.8, palette["skin"][teacher.skin][0])
    drawing.save(PARTS / "kepala-guru-b-wave.svg")


def principal():
    make_wave()
    parts = []
    for height, colour in ((13.25, palette["chalk-white"][2]), (1.75, palette["sage"][1])):
        parts.append(polygon((iso(15.88, 3.21, 0), iso(21, 3.21, 0),
                              iso(21, 3.21, height), iso(15.88, 3.21, height)), colour))
    grout = palette["paper-cream"][1]
    for x in (5.5, 10, 14.5, 19, 23.5):
        parts.append(polygon((iso(x, 3.5, 0), iso(x + 0.06, 3.5, 0),
                              iso(x + 0.06, 13.5, 0), iso(x, 13.5, 0)), grout))
    for y in (7.0, 11.0, 13.4):
        parts.append(polygon((iso(2.4, y, 0), iso(23.56, y, 0),
                              iso(23.56, y + 0.06, 0), iso(2.4, y + 0.06, 0)), grout))
    parts.extend(wall(2.65, 3.15, 13.4, 12.8))
    parts.extend(wall(20.72, 3.15, 2.74, 12.8))
    parts.extend(box(16.05, 3.15, 12.63, 4.67, 0.49, 0.62, "chalk-white"))
    parts.extend((
        prop("jendela-nako", 9.0, 3.96, 4.15),
        prop("pintu", 18.4, 3.69),
        shadow(4.35, 6.25, 2.6, 2.2),
        prop("tanaman", 5.45, 7.15),
        shadow(17.65, 5.5, 2.42, 2.1),
        place(PARTS / "kepala-guru-b-wave", 18.36, 6.10, 0),
        shadow(9.6, 9.9, 2.4, 2.1),
        recolour(cast("kepsek-ponsel", 10.65, 10.9, "kanan"), "soft-ink-blue", "accent", "phone"),
    ))
    return parts
