"""Build the six role and level page heroes for brief 009."""

from pathlib import Path
import sys

GENERATED = Path(__file__).resolve().parents[2]
KIT = GENERATED / "kit"
sys.dont_write_bytecode = True
sys.path.insert(0, str(KIT))

from iso import Part, coords, slab, tight_view_box, write_svg

VIEW_BOX = (0, 0, 1100, 825)
SCENE_SCALE = 1.6


def write_hero(path, parts, floor):
    x, y, width, depth = floor
    parts = [*slab(x, y, 0, width, depth), *parts]
    left, top, width, height = tight_view_box(parts, 0)
    dx = VIEW_BOX[2] / 2 - SCENE_SCALE * (left + width / 2)
    dy = VIEW_BOX[3] / 2 - SCENE_SCALE * (top + height / 2)
    scene = Part(f'<g transform="translate({coords((dx, dy))}) scale({SCENE_SCALE})">' +
                 "".join(part.markup for part in parts) + '</g>', (0, 0, *VIEW_BOX[2:]))
    write_svg(path, VIEW_BOX, [scene])


def main():
    from classrooms import mi, sd
    from operator_supervisor import operator, supervisor
    from teacher_principal import principal, teacher

    scenes = (
        ("peran-guru", teacher, (2, 1.8, 20.3, 13.0)),
        ("peran-kepala-sekolah", principal, (2.4, 2.9, 21.4, 10.7)),
        ("peran-operator", operator, (0, 0, 19.5, 14.1)),
        ("peran-pengawas", supervisor, (0, 0, 20.2, 16.6)),
        ("jenjang-sd-hero", sd, (0.8, 0.8, 22.4, 15.8)),
        ("jenjang-mi-hero", mi, (0.8, 3.5, 22.9, 13.6)),
    )
    for slug, draw, floor in scenes:
        write_hero(GENERATED / f"install/img/hero/{slug}.svg", draw(), floor)



if __name__ == "__main__":
    main()
