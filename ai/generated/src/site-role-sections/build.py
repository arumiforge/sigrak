"""Rebuild the six role-page section scenes for brief 012."""

from pathlib import Path
import sys

GENERATED = Path(__file__).resolve().parents[2]
KIT = GENERATED / "kit"
sys.dont_write_bytecode = True
sys.path.insert(0, str(KIT))

from iso import Part, coords, iso, polygon, slab, tight_view_box, write_svg

VIEW_BOX = (0, 0, 800, 500)
SLAB_SIZE = (17.8, 14.4)
SCENE_ORIGIN = (400, 250)
SCENE_SCALE = 1.38
CONTACT_SHADOW = 0.10


def floor_shadow(x, y, width, depth):
    return polygon((iso(x, y, 0), iso(x + width, y, 0), iso(x + width, y + depth, 0),
                    iso(x, y + depth, 0)), "#000000", CONTACT_SHADOW)


def write_scene(path, parts, floor_origin=(1.4, 1.2), floor_size=SLAB_SIZE):
    floor = slab(*floor_origin, 0, *floor_size)
    scene_parts = [*floor, *parts]
    left, top, width, height = tight_view_box(scene_parts, 0)
    centre_x, centre_y = SCENE_ORIGIN
    dx = centre_x - SCENE_SCALE * (left + width / 2)
    dy = centre_y - SCENE_SCALE * (top + height / 2)
    transform = f"translate({coords((dx, dy))}) scale({SCENE_SCALE:g})"
    scene = Part(f'<g transform="{transform}">' +
                 "".join(part.markup for part in scene_parts) + '</g>',
                 (0, 0, *VIEW_BOX[2:]))
    write_svg(path, VIEW_BOX, [scene])


def main():
    from principals import school_data, teaching
    from supervisors import checklist, school_gate
    from teachers import roll_call, scan_scores

    scenes = (
        ("guru-di-kelas", roll_call, (2.7, 3.15), (16.4, 11.1)),
        ("guru-nilai", scan_scores, (5.35, 5.15), (12.9, 9.1)),
        ("kepsek-mengajar", teaching, (5.5, 4.3), (14.9, 11.75)),
        ("kepsek-data", school_data, (5.2, 4.2), (13.9, 8.25)),
        ("pengawas-binaan", school_gate, (1.15, 1.5), SLAB_SIZE),
        ("pengawas-pkks", checklist, (7.5, 1.55), (12.65, 12.3)),
    )
    for name, draw, floor_origin, floor_size in scenes:
        write_scene(GENERATED / f"install/img/section/{name}.svg", draw(), floor_origin, floor_size)



if __name__ == "__main__":
    main()
