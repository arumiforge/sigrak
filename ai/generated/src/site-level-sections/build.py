"""Rebuild the ten SD and MI section scenes for brief 013."""

from pathlib import Path
import sys

GENERATED = Path(__file__).resolve().parents[2]
KIT = GENERATED / "kit"
sys.dont_write_bytecode = True
sys.path.insert(0, str(KIT))

from iso import Part, box, coords, iso, palette, polygon, slab, tight_view_box, write_svg

# The framing constants come from the role-page scenes of brief 012 (J-10), so all section scenes match.
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "site-role-sections"))
from build import CONTACT_SHADOW, SCENE_ORIGIN, SCENE_SCALE, SLAB_SIZE, VIEW_BOX  # noqa: E402
sys.path.pop(0)
sys.modules.pop("build", None)


def floor_shadow(x, y, width, depth):
    return polygon((iso(x, y, 0), iso(x + width, y, 0), iso(x + width, y + depth, 0),
                    iso(x, y + depth, 0)), "#000000", CONTACT_SHADOW)


def cutaway_floor(x, y, width, depth, thickness, corner):
    colours = (palette["paper-cream"][0], *palette["sand"][1:])
    if corner is None:
        return box(x, y, -thickness, width, depth, thickness, colours)

    right, front = x + width, y + depth
    inner_x, inner_y = corner
    outline = ((x, y), (right, y), (right, inner_y), (inner_x, inner_y),
               (inner_x, front), (x, front))
    parts = []
    for start, end, colour in zip(outline[1:], outline[2:], (colours[2], colours[1], colours[2], colours[1])):
        parts.append(polygon((iso(*start, 0), iso(*end, 0),
                              iso(*end, -thickness), iso(*start, -thickness)), colour))
    parts.append(polygon((iso(*point, 0) for point in outline), colours[0]))
    return parts


def write_scene(path, parts, floor_origin=(1.4, 1.2), floor_size=SLAB_SIZE, thickness=1, corner=None):
    floor = (slab(*floor_origin, 0, *floor_size) if thickness == 1 and corner is None
             else cutaway_floor(*floor_origin, *floor_size, thickness, corner))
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
    from curriculum_reports import mi_curriculum, mi_report, sd_curriculum, sd_report
    from mi_school_day import mi_kbc, mi_wali_kelas
    from religion_classes import mi_agama, sd_agama
    from sd_staff import sd_guru, sd_muatan_lokal

    scenes = (
        ("sd-kurikulum", sd_curriculum, (7.35, 4.3), (12.9, 9.9)),
        ("sd-agama", sd_agama, (11.3, 5.4), (7.85, 10.95), 0.45),
        ("sd-guru", sd_guru, (4.35, 7.15), (15.35, 9.1)),
        ("sd-muatan-lokal", sd_muatan_lokal, (4.35, 7.15), (15.35, 6.2)),
        ("sd-rapor", sd_report, (7.35, 4.3), (12.9, 9.1)),
        ("mi-kurikulum", mi_curriculum, (7.35, 4.3), (12.9, 9.9)),
        ("mi-agama", mi_agama, (3.2, 5.1), (15.99, 9.7), 0.55),
        ("mi-kbc", mi_kbc, (5.4, 5.7), (13.7, 8.45)),
        ("mi-wali-kelas", mi_wali_kelas, (5.75, 6.9), (14.1, 6.8), 0.55, (15.35, 9.15)),
        ("mi-rapor", mi_report, (7.35, 4.3), (12.9, 9.1)),
    )
    for name, draw, *floor in scenes:
        write_scene(GENERATED / f"install/img/section/{name}.svg", draw(), *floor)



if __name__ == "__main__":
    main()
