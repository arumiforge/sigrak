"""Attendance and score-scanning scenes for the teacher role page."""

from pathlib import Path
import runpy
import sys

GENERATED = Path(__file__).resolve().parents[2]
KIT = GENERATED / "kit"
PARTS = Path(__file__).resolve().parent / "parts"
sys.path.insert(0, str(KIT))

from iso import Part, box, iso, number, palette, place, polygon, recolour, tight_view_box, write_svg


def prop(name, x, y, z=0, facing="kiri"):
    return place(KIT / "props" / name, x, y, z, facing)


def shade(x, y, width, depth, z=0):
    return polygon((iso(x + 0.26, y, z), iso(x + width + 0.26, y, z),
                    iso(x + width + 0.26, y + depth, z), iso(x + 0.26, y + depth, z)),
                   "#000000", 0.10)


def classroom_wall(x, y, width, height=7.8):
    return [*box(x, y, 0, width, 0.45, height, "chalk-white"),
            *box(x, y + 0.45, 0, width, 0.11, 1.35, "sage")]


def make_roll_call_pose():
    model = runpy.run_path(str(GENERATED / "src" / "iso-kit" / "build.py"))
    drawing = model["Drawing"]("kiri")
    teacher = model["CAST"]["guru-a"]
    hip, shoulder = 4.8, 8.52
    phone_arm, _ = model["gesture"]("ponsel", shoulder, 1, False)
    _, free_arm = model["gesture"]("berdiri", shoulder, 1, False)
    model["legs"](drawing, teacher, hip, False)
    model["arm"](drawing, teacher, shoulder, 1, phone_arm, -1)
    model["torso"](drawing, teacher, hip, shoulder, 1, False)
    model["head"](drawing, teacher, shoulder + 1.31, 1, f=-0.04)
    with drawing.named("phone"):
        model["phone"](drawing, f=1.48, z=7.35, upright=True)
    drawing.oval(drawing.point(-0.29, 1.47, 7.61), 2.25, 2.4, palette["skin"][teacher.skin][1])
    model["arm"](drawing, teacher, shoulder, 1, free_arm, 1)
    drawing.save(PARTS / "guru-roll-call.svg")


def roll_call():
    make_roll_call_pose()
    parts = classroom_wall(6.7, 3.4, 12.3, height=7.67)
    parts.extend((
        prop("papan-tulis", 14.1, 4.04, 2.29),
        shade(16.25, 5.1, 1.95, 1.6),
        recolour(place(PARTS / "guru-roll-call", 17.05, 5.8, 0),
                 "soft-ink-blue", "accent", "phone"),
    ))
    desks = (
        (8.7, ((7.8, "murid-1"), (11.75, "murid-3"))),
        (14.85, ((6.6, "murid-5"), (9.8, "murid-6"), (12.85, None))),
    )
    for desk_x, seats in desks:
        parts.append(shade(desk_x - 3.15, 5.9, 4.6, 8.05))
        for y, pupil in seats:
            parts.append(prop("kursi", desk_x - 2.6, y, facing="kanan"))
            if pupil:
                parts.append(place(KIT / "cast" / f"{pupil}-duduk", desk_x - 2.6, y, 0, "kanan"))
        parts.append(prop("meja-murid", desk_x, 9.75, facing="kanan"))
        for y, pupil in seats:
            if pupil:
                parts.append(prop("buku", desk_x, y, 5, facing="kanan"))
    return parts


def make_scanning_pose():
    model = runpy.run_path(str(GENERATED / "src" / "iso-kit" / "build.py"))
    drawing = model["Drawing"]("kiri")
    teacher = model["CAST"]["guru-c"]
    hip, shoulder = 3.27, 6.99
    resting_arm, _ = model["gesture"]("duduk", shoulder, 1, False)
    model["legs"](drawing, teacher, hip, True)
    model["arm"](drawing, teacher, shoulder, 1, resting_arm, -1)
    model["torso"](drawing, teacher, hip, shoulder, 1, True)
    model["head"](drawing, teacher, shoulder + 1.31, 1, f=-0.04)
    model["arm"](drawing, teacher, shoulder, 1, ((1.02, 0.66, 5.56), (0.52, 2.38, 6.29)), 1)
    drawing.save(PARTS / "guru-scan-pose.svg")


def make_answer_sheet():
    parts = list(box(-0.96, -1.02, 0, 1.92, 2.06, 0.055, "chalk-white"))
    for row in range(5):
        for column in range(4):
            cx, cy = iso(-0.62 + column * 0.4, -0.68 + row * 0.34, 0.061)
            tone = 2 if column == (row * 3 + 1) % 4 else 0
            fill = palette["soft-ink-blue"][tone]
            parts.append(Part(f'<ellipse cx="{number(cx)}" cy="{number(cy)}" rx="1.7" ry="1" fill="{fill}"/>',
                              (cx - 1.7, cy - 1, cx + 1.7, cy + 1)))
    write_svg(PARTS / "guru-answer-sheet.svg", tight_view_box(parts), parts)


def scan_scores():
    make_scanning_pose()
    make_answer_sheet()
    x, y = 10.63, 8.05
    parts = classroom_wall(5.6, 5.4, 12.25)
    parts.extend((
        prop("jendela-nako", 10.05, 6.14, 2.76),
        shade(15.3, 7.06, 2.4, 2.1),
        prop("tanaman", 16.45, 8.1),
        shade(6.83, 7.63, 8.6, 6.45),
        prop("kursi", x, y),
        place(PARTS / "guru-scan-pose", x, y, 0),
        prop("meja-guru", x, y + 3.42),
        prop("tumpukan-kertas", x - 1.97, y + 3.39, 5),
        place(PARTS / "guru-answer-sheet", x - 0.27, y + 3.03, 5),
        shade(x - 0.62, y + 2.24, 0.74, 1.36, 5.065),
        prop("pensil", x + 1.03, y + 4.45, 5),
        recolour(prop("ponsel", x + 0.1, y + 2.41, 6.27), "soft-ink-blue", "accent"),
    ))
    return parts
