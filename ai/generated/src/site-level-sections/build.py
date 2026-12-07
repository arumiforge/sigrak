"""Rebuild the ten SD and MI section scenes for brief 013."""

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
    from curriculum_reports import mi_curriculum, mi_report, sd_curriculum, sd_report
    from mi_school_day import mi_kbc, mi_wali_kelas
    from religion_classes import mi_agama, sd_agama
    from sd_staff import sd_guru, sd_muatan_lokal

    scenes = (
        ("sd-kurikulum", sd_curriculum), ("sd-agama", sd_agama), ("sd-guru", sd_guru),
        ("sd-muatan-lokal", sd_muatan_lokal), ("sd-rapor", sd_report),
        ("mi-kurikulum", mi_curriculum), ("mi-agama", mi_agama), ("mi-kbc", mi_kbc),
        ("mi-wali-kelas", mi_wali_kelas), ("mi-rapor", mi_report),
    )
    for name, draw in scenes:
        write_scene(GENERATED / f"install/img/section/{name}.svg", draw())


if __name__ == "__main__":
    main()
