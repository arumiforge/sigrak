"""Build the school arrival and PKKS checklist scenes for brief 012."""

from pathlib import Path
import sys

GENERATED = Path(__file__).resolve().parents[2]
KIT = GENERATED / "kit"
PARTS = Path(__file__).with_name("parts")
sys.dont_write_bytecode = True
sys.path.insert(0, str(KIT))

from iso import Part, box, coords, iso, palette, place, polygon, tight_view_box, write_svg


def floor_panel(x, y, width, depth, fill, opacity=1):
    points = ((x, y), (x + width, y), (x + width, y + depth), (x, y + depth))
    return polygon((iso(px, py, 0.01) for px, py in points), fill, opacity)


def write_part(name, parts):
    target = PARTS / f"pengawas-{name}.svg"
    write_svg(target, tight_view_box(parts), parts)
    return target


def gate_part():
    parts = []
    for x in (-8.1, -3.0, 2.65, 7.4):
        parts.extend(box(x, -0.4, 0, 0.65, 0.82, 2.95, "chalk-white"))
        parts.extend(box(x - 0.10, -0.5, 2.95, 0.85, 1.02, 0.23, "terracotta"))

    for start, end in ((-7.45, -3.0), (3.30, 7.4)):
        parts.extend(box(start, -0.30, 0, end - start, 0.64, 0.95, "chalk-white"))
        for z in (1.09, 2.48):
            parts.extend(box(start, -0.11, z, end - start, 0.22, 0.14, "sage"))
        for position in (0.52, 1.38, 2.24, 3.10, 3.96):
            parts.extend(box(start + position, -0.09, 1.23, 0.13, 0.18, 1.28, "sage"))

    # Both leaves stand open on their hinges, keeping the central walk clear.
    for x in (-2.65, 2.86):
        for z in (0.30, 2.39):
            parts.extend(box(x, -2.30, z, 0.21, 2.55, 0.16, "sage"))
        for y in (-2.30, -1.81, -1.32, -0.83, -0.34, 0.11):
            parts.extend(box(x + 0.03, y, 0.46, 0.15, 0.13, 1.93, "sage"))
    return write_part("gerbang-pagar", parts)


def shoulder_bag():
    _, medium, dark = palette["accent"]
    strap = [
        polygon(((-12, -130), (-8, -132), (8, -108), (20, -95),
                 (17, -91), (4, -105)), dark),
        polygon(((-12, -130), (-10, -131), (5, -106), (17, -92), (15, -92)), medium),
    ]
    parts = [
        *strap,
        *box(0.08, -1.49, 4.27, 1.64, 0.54, 1.60, "accent"),
        *box(0.14, -1.48, 5.87, 1.53, 0.53, 0.16, "accent"),
        *box(0.21, -0.93, 4.43, 1.38, 0.12, 0.82, "accent"),
        *box(0.39, -0.85, 5.16, 1.00, 0.09, 0.10, "accent"),
    ]
    return write_part("tas-bahu", parts)


def checklist_binder():
    paper, edge, spine = palette["chalk-white"]
    muted = palette["soft-ink-blue"][1]
    parts = [
        place(KIT / "props/map", -1.13, 0, 0),
        place(KIT / "props/map", 1.13, 0, 0),
        *box(-2.45, -0.91, 0.36, 2.32, 1.83, 0.11, (paper, edge, spine)),
        *box(0.13, -0.91, 0.36, 2.32, 1.83, 0.11, (paper, edge, spine)),
        *box(-0.08, -0.94, 0.32, 0.16, 1.88, 0.17, "terracotta"),
        *box(1.61, 0.83, 0.47, 0.90, 0.18, 0.60, "accent"),
    ]
    for page_x in (-2.0, 0.55):
        for index, y in enumerate((-0.62, -0.26, 0.10, 0.46)):
            tick = ((0, 0.08), (0.11, 0.17), (0.30, 0), (0.35, 0.055),
                    (0.11, 0.27), (-0.05, 0.13))
            parts.append(polygon((iso(page_x + x, y + dy, 0.48) for x, dy in tick), muted))
            shade = palette["soft-ink-blue"][0]
            length = (1.20, 1.05, 1.27, 0.89)[index]
            parts.extend(box(page_x + 0.53, y + 0.078, 0.47, length, 0.09, 0.015,
                             (shade, shade, shade)))
    return write_part("binder-pkks", parts)


def school_gate():
    path, joint, _ = palette["paper-cream"]
    grass = palette["sage"][0]
    return [
        floor_panel(7.1, 1.75, 5.6, 13.8, joint),
        floor_panel(7.3, 1.75, 5.2, 13.8, path),
        *(floor_panel(7.3, y, 5.2, 0.06, joint) for y in (3.8, 7.75, 10.85, 13.65)),
        floor_panel(1.65, 8.9, 4.55, 6.55, grass, 0.42),
        floor_panel(13.2, 2.2, 4.75, 2.95, grass, 0.42),
        floor_panel(1.45, 5.2, 16.9, 1.23, "#000000", 0.09),
        place(gate_part(), 9.7, 5.45, 0),
        floor_panel(3.45, 11.75, 2.35, 1.60, "#000000", 0.11),
        place(KIT / "props/pohon", 3.8, 12.3, 0),
        floor_panel(10.83, 10.72, 1.69, 1.56, "#000000", 0.10),
        floor_panel(15.69, 10.41, 1.69, 1.38, "#000000", 0.10),
        place(KIT / "cast/pengawas-berdiri", 11.45, 11.11, 0, "kanan"),
        place(shoulder_bag(), 11.45, 11.11, 0),
        place(KIT / "cast/kepsek-berdiri", 16.39, 10.95, 0),
    ]


def checklist():
    glass = place(KIT / "props/gelas-teh", 0, 0, 0)
    dx, dy = iso(15.08, 12.18, 5)
    left, top, right, bottom = glass.bounds
    glass = Part(f'<g transform="translate({coords((dx, dy))}) scale(.55)">{glass.markup}</g>',
                 (dx + .55 * left, dy + .55 * top, dx + .55 * right, dy + .55 * bottom))
    return [
        *box(8.9, 1.8, 0, 10.9, 0.45, 7.35, "chalk-white"),
        *box(8.9, 2.25, 0, 10.9, 0.07, 0.92, "sage"),
        place(KIT / "props/jendela-nako", 14.55, 2.32, 1.45),
        floor_panel(7.45, 7.25, 9.25, 6.32, "#000000", 0.11),
        place(KIT / "props/kursi", 11.92, 8.05, 0),
        place(KIT / "cast/pengawas-duduk", 11.92, 8.05, 0),
        place(KIT / "props/meja-guru", 12.45, 11.03, 0),
        place(KIT / "props/laptop", 15.10, 10.20, 5, "kanan"),
        place(checklist_binder(), 11.15, 11.4, 5),
        glass,
    ]
