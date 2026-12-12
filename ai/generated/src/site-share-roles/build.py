"""Build the six role and level share cards for brief 011."""

from pathlib import Path
import runpy
from shutil import which
import sys

GENERATED = Path(__file__).resolve().parents[2]
KIT = GENERATED / "kit"
HEROES = GENERATED / "src/site-roles"
sys.dont_write_bytecode = True
sys.path[:0] = [str(KIT), str(HEROES)]

from classrooms import book, desk, person
from iso import place, recolour, slab, tight_view_box
from teacher_principal import cast, prop

share = runpy.run_path(str(GENERATED / "src/site-share/build.py"))
HOME_FLOOR = share["HOME_FLOOR"]
shadow = share["shadow"]
write_card = share["write_card"]
export_card = share["export_card"]

HERO_SCALE = runpy.run_path(str(HEROES / "build.py"))["SCENE_SCALE"]
CARD_CENTRE = (share["HOME_ORIGIN"][0], share["VIEW_BOX"][3] / 2)


def teacher():
    # Same seated pose, desk, folder and tea as the teacher hero.
    folder = recolour(prop("map", 2.75, 6.55, 5), "terracotta", "accent")
    return [
        shadow(3.32, 2.02, 2.42, 2.1),
        shadow(0.76, 4.42, 7.48, 3.72),
        prop("kursi", 4.45, 3.0),
        cast("guru-a-duduk", 4.45, 3.0),
        prop("meja-guru", 4.45, 6.2),
        folder,
        prop("gelas-teh", 6.65, 6.7, 5, scale=0.55),
    ]


def principal():
    phone_pose = recolour(cast("kepsek-ponsel", 2.75, 5.65, "kanan"),
                         "soft-ink-blue", "accent", "phone")
    return [
        shadow(5.05, 0.68, 4.18, 0.6),
        shadow(5.18, 1.27, 0.42, 3.4),
        shadow(6.3, 2.4, 2.25, 1.65),
        shadow(1.9, 5.05, 1.95, 1.7),
        # The open door has its own frame and threshold, so the wall can drop away.
        prop("pintu", 7.1, 0.95, scale=0.8),
        place(HEROES / "parts/kepala-guru-b-wave", 7.25, 3.05, 0),
        phone_pose,
    ]


def operator():
    # The seated kit figure already carries the blue lanyard.
    return [
        shadow(3.77, 2.02, 2.42, 2.1),
        shadow(0.76, 4.42, 7.48, 3.72),
        prop("kursi", 4.9, 3.0),
        cast("operator-duduk", 4.9, 3.0),
        prop("meja-guru", 4.45, 6.2),
        prop("laptop", 3.38, 5.28, 5, "kanan"),
        place(HEROES / "parts/operator-kartu-kelas", 6.34, 6.05, 5),
    ]


def supervisor():
    mug = recolour(prop("gelas-teh", 9.0, 6.15, 5, scale=0.55), "sand", "accent")
    return [
        shadow(2.27, 1.08, 2.42, 2.1),
        shadow(6.9, 0.92, 2.42, 2.1),
        shadow(0.98, 3.44, 9.85, 4.42),
        prop("kursi", 3.4, 2.06),
        cast("pengawas-duduk", 3.4, 2.06),
        prop("kursi", 8.05, 1.81),
        cast("kepsek-duduk", 8.05, 1.81),
        place(HEROES / "parts/pengawas-meja-rapat", 5.8, 5.55, 0),
        prop("laptop", 5.15, 5.15, 5, "kanan"),
        mug,
    ]


def primary_school():
    return [
        shadow(1.05, 4.18, 2.22, 2.44),
        shadow(1.05, 8.38, 2.22, 2.44),
        shadow(3.35, 3.67, 3.1, 8.02),
        shadow(8.22, 2.48, 1.62, 1.64),
        *person("murid-1", 2.15, 5.4, "kanan", seated=True),
        *person("murid-2", 2.15, 9.6, "kanan", seated=True),
        desk(4.7, 7.5, "kanan"),
        book(4.7, 5.4, accent=True, facing="kanan"),
        prop("buku-terbuka", 4.7, 9.45, 5, "kanan"),
        cast("guru-c-menunjuk", 8.9, 3.15),
    ]


def madrasah():
    return [
        shadow(3.36, 1.16, 2.42, 2.1),
        shadow(6.51, 1.16, 2.42, 2.1),
        shadow(0.48, 4.33, 2.22, 2.44),
        shadow(1.95, 4.04, 8.04, 3.09),
        *person("guru-e", 4.5, 2.14, seated=True),
        *person("murid-6", 7.65, 2.14, seated=True, mi=True),
        *person("murid-4", 1.58, 5.55, "kanan", seated=True, mi=True),
        desk(5.75, 5.55),
        book(3.82, 5.58, accent=True),
        prop("tumpukan-kertas", 7.24, 5.6, 5),
    ]


def main():
    inkscape = which("inkscape")
    if inkscape is None:
        raise SystemExit("Inkscape is required to export the JPEG and WebP share cards.")

    scenes = (
        ("guru", teacher, HOME_FLOOR),
        ("kepala-sekolah", principal, (0.7, 0.4, 8.9, 6.6)),
        ("operator", operator, HOME_FLOOR),
        ("pengawas", supervisor, (0.52, 0.55, 10.65, 7.6)),
        ("sd", primary_school, (0.8, 2.25, 9.35, 9.75)),
        ("madrasah", madrasah, (0.3, 0.85, 9.95, 6.55)),
    )
    for slug, draw, floor in scenes:
        parts = draw()
        x, y, width, depth = floor
        left, top, scene_width, scene_height = tight_view_box([*slab(x, y, 0, width, depth), *parts])
        # Keep the hero figures at about 1.5× scale and centre the slab in the right-hand area.
        scale = round(min(1.5 * HERO_SCALE, 636 / scene_width, 564 / scene_height), 2)
        origin = (CARD_CENTRE[0] - scale * (left + scene_width / 2),
                  CARD_CENTRE[1] - scale * (top + scene_height / 2))
        path = GENERATED / f"install/img/share/bagikan-{slug}.svg"
        write_card(path, parts, origin=origin, scale=scale, floor=floor)
        export_card(path, inkscape)


if __name__ == "__main__":
    main()
