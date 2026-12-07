"""Rebuild the six role-page section scenes for brief 012."""

from pathlib import Path
import sys

GENERATED = Path(__file__).resolve().parents[2]
KIT = GENERATED / "kit"
sys.dont_write_bytecode = True
sys.path.insert(0, str(KIT))

from iso import Part, coords, iso, polygon, slab, write_svg

VIEW_BOX = (0, 0, 800, 500)
SLAB_SIZE = (20, 17)
SCENE_ORIGIN = (373.6, 78)
SCENE_SCALE = 1.27
CONTACT_SHADOW = 0.10


def floor_shadow(x, y, width, depth):
    return polygon((iso(x, y, 0), iso(x + width, y, 0), iso(x + width, y + depth, 0),
                    iso(x, y + depth, 0)), "#000000", CONTACT_SHADOW)


def write_scene(path, parts):
    transform = f"translate({coords(SCENE_ORIGIN)}) scale({SCENE_SCALE:g})"
    scene = Part(f'<g transform="{transform}">' +
                 "".join(part.markup for part in (*slab(0, 0, 0, *SLAB_SIZE), *parts)) +
                 '</g>', (0, 0, *VIEW_BOX[2:]))
    write_svg(path, VIEW_BOX, [scene])


def main():
    from principals import school_data, teaching
    from supervisors import checklist, school_gate
    from teachers import roll_call, scan_scores

    scenes = (
        ("guru-di-kelas", roll_call), ("guru-nilai", scan_scores),
        ("kepsek-mengajar", teaching), ("kepsek-data", school_data),
        ("pengawas-binaan", school_gate), ("pengawas-pkks", checklist),
    )
    for name, draw in scenes:
        write_scene(GENERATED / f"install/img/section/{name}.svg", draw())


if __name__ == "__main__":
    main()
