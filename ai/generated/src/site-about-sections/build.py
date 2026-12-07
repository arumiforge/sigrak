"""Rebuild the five About and AI policy section scenes for brief 014."""

from pathlib import Path
import sys

GENERATED = Path(__file__).resolve().parents[2]
KIT = GENERATED / "kit"
sys.dont_write_bytecode = True
sys.path.insert(0, str(KIT))

from iso import Part, coords, iso, polygon, slab, write_svg

# Placement matches the role-page section scenes in brief 012.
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
    from about import mission, policy
    from classroom_policy import pupils, teacher_review
    from teacher_key import teacher_key

    scenes = (
        ("tentang-misi", mission), ("tentang-kebijakan", policy), ("ai-kunci", teacher_key),
        ("ai-murid", pupils), ("ai-guru", teacher_review),
    )
    for name, draw in scenes:
        write_scene(GENERATED / f"install/img/section/{name}.svg", draw())


if __name__ == "__main__":
    main()
