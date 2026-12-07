"""Build the six role and level page heroes for brief 009."""

from pathlib import Path
import sys

GENERATED = Path(__file__).resolve().parents[2]
KIT = GENERATED / "kit"
sys.dont_write_bytecode = True
sys.path.insert(0, str(KIT))

from iso import Part, coords, slab, write_svg

VIEW_BOX = (0, 0, 1100, 825)
SLAB_SIZE = (25, 23)
ORIGIN = (536, 300)


def write_hero(path, parts):
    scene = Part(f'<g transform="translate({coords(ORIGIN)})">' +
                 "".join(part.markup for part in (*slab(0, 0, 0, *SLAB_SIZE), *parts)) +
                 '</g>', (0, 0, *VIEW_BOX[2:]))
    write_svg(path, VIEW_BOX, [scene])


def main():
    from classrooms import mi, sd
    from operator_supervisor import operator, supervisor
    from teacher_principal import principal, teacher

    scenes = (
        ("peran-guru", teacher), ("peran-kepala-sekolah", principal),
        ("peran-operator", operator), ("peran-pengawas", supervisor),
        ("jenjang-sd-hero", sd), ("jenjang-mi-hero", mi),
    )
    for slug, draw in scenes:
        write_hero(GENERATED / f"install/img/hero/{slug}.svg", draw())


if __name__ == "__main__":
    main()
