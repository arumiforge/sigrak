"""Rebuild the five About and AI policy section scenes for brief 014."""

from pathlib import Path
import sys

GENERATED = Path(__file__).resolve().parents[2]
KIT = GENERATED / "kit"
sys.dont_write_bytecode = True
sys.path.insert(0, str(KIT))

from iso import Part, coords, iso, polygon, slab, tight_view_box, write_svg

# The framing constants come from the role-page scenes of brief 012 (J-10), so all section scenes match.
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "site-role-sections"))
from build import CONTACT_SHADOW, SCENE_ORIGIN, SCENE_SCALE, SLAB_SIZE, VIEW_BOX  # noqa: E402
sys.path.pop(0)
sys.modules.pop("build", None)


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
    from about import mission, policy
    from classroom_policy import pupils, teacher_review
    from teacher_key import teacher_key

    scenes = (
        ("tentang-misi", mission, (5.55, 5.1), (14, 9.5)),
        ("tentang-kebijakan", policy, (4.95, 5.4), (15.1, 10.7)),
        ("ai-kunci", teacher_key, (7, 4.6), (12.9, 9.85)),
        ("ai-murid", pupils, (6.55, 3.4), (13.45, 11.55)),
        ("ai-guru", teacher_review, (7.5, 3.75), (12.4, 10.5)),
    )
    for name, draw, floor_origin, floor_size in scenes:
        write_scene(GENERATED / f"install/img/section/{name}.svg", draw(), floor_origin, floor_size)



if __name__ == "__main__":
    main()
