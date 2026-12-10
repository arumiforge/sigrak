"""Place the principal's classroom and school office scenes."""

from pathlib import Path

from build import KIT, floor_shadow
from iso import Part, box, coords, iso, palette, place, polygon, recolour, tight_view_box, write_svg

PARTS = Path(__file__).with_name("parts")


def classroom_wall():
    return [*box(8.55, 4.5, 0, 9.9, 0.48, 7.55, "chalk-white"),
            *box(8.55, 4.98, 0, 9.9, 0.12, 1.65, "sage")]


def teaching():
    parts = classroom_wall()
    parts.extend((
        place(KIT / "props/papan-tulis", 13.45, 5.15, 2.15),
        floor_shadow(7, 8.1, 11.8, 7.5),
        place(KIT / "cast/kepsek-menunjuk", 17.35, 7.4, 0),
    ))
    for pupil, y in ((2, 10.65), (4, 14.8)):
        parts.extend((
            place(KIT / "props/kursi", 7.65, y, 0, "kanan"),
            place(KIT / "cast" / f"murid-{pupil}-duduk", 7.65, y, 0, "kanan"),
        ))
    parts.append(place(KIT / "props/meja-murid", 10.3, 12.73, 0, "kanan"))
    for y in (10.55, 14.9):
        parts.append(place(KIT / "props/buku-terbuka", 10.4, y, 5, "kanan"))
    parts.extend((
        place(KIT / "props/meja-guru", 16.3, 9.75, 0),
        recolour(place(KIT / "props/map", 16.25, 10, 5), "terracotta", "accent"),
    ))
    return parts


def padlock():
    """Fit a small three-tone padlock to the cabinet's drawer seam."""
    def metal(points, tone):
        return polygon((iso(x, y, z) for x, y, z in points), palette["accent"][tone])

    face = ((-0.28, 0.11, 0.61), (-0.28, 0.11, 1.02), (-0.19, 0.11, 1.18),
            (0.02, 0.11, 1.24), (0.22, 0.11, 1.15), (0.28, 0.11, 1),
            (0.28, 0.11, 0.61), (0.15, 0.11, 0.61), (0.15, 0.11, 0.96),
            (0.1, 0.11, 1.05), (0, 0.11, 1.09), (-0.1, 0.11, 1.04),
            (-0.15, 0.11, 0.97), (-0.15, 0.11, 0.61))
    side = tuple((x, y - 0.10, z) for x, y, z in face)
    parts = [metal(side, 2), metal(face, 1)]
    parts += box(-0.46, 0, 0, 0.92, 0.33, 0.69, "accent")
    parts.append(metal(((-0.045, 0.34, 0.22), (0.045, 0.34, 0.22), (0.045, 0.34, 0.4),
                        (-0.045, 0.34, 0.4)), 2))
    path = PARTS / "kepsek-gembok.svg"
    write_svg(path, tight_view_box(parts), parts)
    return path


def carried_folder(x, y, z):
    part = place(KIT / "props/map", 0, 0, 0)
    dx, dy = iso(x, y, z)
    # Swing the kit folder from the desktop plane into the hand's vertical plane.
    transform = f"translate({coords((dx, dy))}) matrix(.36 .62 .62 -.36 0 0)"
    return Part(f'<g transform="{transform}">{part.markup}</g>',
                (dx - 27, dy - 27, dx + 27, dy + 27))


def school_data():
    parts = [*box(5.4, 4.5, 0, 13.6, 0.48, 8.45, "chalk-white"),
             *box(5.4, 4.98, 0, 13.6, 0.12, 1.65, "sage")]
    parts.extend((
        place(KIT / "props/papan-gabus", 14.55, 5.12, 3.1),
        floor_shadow(8.47, 5.3, 3.68, 1.85),
        floor_shadow(8.15, 9.1, 1.6, 1.5),
        floor_shadow(13.75, 7.6, 1.7, 1.6),
        place(KIT / "props/lemari-arsip", 10.2, 5.96, 0),
        place(padlock(), 10.3, 7.12, 3.72),
        place(KIT / "props/tanaman", 8.8, 9.6, 0),
        place(KIT / "cast/kepsek-berdiri", 14.35, 8.4, 0),
        carried_folder(14.8, 9.55, 6.2),
    ))
    return parts
