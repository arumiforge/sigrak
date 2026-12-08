"""Place the SD class and MI lesson-plan group for brief 009."""

from pathlib import Path
import sys

KIT = Path(__file__).resolve().parents[2] / "kit"
sys.dont_write_bytecode = True
sys.path.insert(0, str(KIT))

from iso import Part, box, coords, iso, palette, place, polygon, recolour
from teacher_principal import prop


def section_wall(x, y, width, depth, height=11):
    trim_width = width if width > depth else 0.13
    trim_depth = depth if depth > width else 0.13
    return [*box(x, y, 0, width, depth, height, "chalk-white"),
            *box(x + width - trim_width, y + depth - trim_depth, 0,
                 trim_width, trim_depth, 1.7, "sage")]


def person(name, x, y, facing="kiri", *, seated=False, mi=False):
    pose = "duduk" if seated else "berdiri"
    figure = place(KIT / "cast" / f"{name}-{pose}", x, y, 0, facing)
    if mi:
        figure = recolour(figure, "chalk-white", "sage", "shirt")
        figure = recolour(figure, "terracotta", "sage", "bottoms")
    parts = [place(KIT / "props/kursi", x, y, 0, facing)] if seated else []
    parts.append(figure)
    if mi and name in ("murid-2", "murid-4"):
        parts.append(place(KIT / "props/peci-murid", x - 0.04, y, 7.54))
    return parts


def desk(x, y, facing="kiri"):
    return place(KIT / "props/meja-murid", x, y, 0, facing)


def book(x, y, *, accent=False, facing="kiri"):
    part = place(KIT / "props/buku", x, y, 5, facing)
    return recolour(part, "terracotta", "accent") if accent else part


def contact_shadow(x, y, width, depth):
    return polygon((iso(x, y, 0), iso(x + width, y, 0),
                    iso(x + width, y + depth, 0), iso(x, y + depth, 0)), "#000000", 0.10)


def sd():
    parts = section_wall(1, 1, 0.48, 15.3)
    parts += section_wall(1.48, 1, 21.5, 0.48)
    parts.extend((
        place(KIT / "props/jendela-nako", 1.66, 9.35, 3.2, "kanan"),
        place(KIT / "props/papan-tulis", 18.25, 1.68, 3.65),
        contact_shadow(6.6, 7.6, 12.1, 8.6),
        place(KIT / "props/tanaman", 4.1, 5.2, 0),
    ))
    for row, kids in ((9.3, ("murid-1", "murid-2")), (16.45, ("murid-3", "murid-5"))):
        for pupil, y in zip(kids, (9.4, 13.6)):
            parts.extend(person(pupil, row - 2.55, y, "kanan", seated=True))
        parts.append(desk(row, 11.5, "kanan"))
        parts.append(book(row, 9.4, accent=row == 9.3, facing="kanan"))
        parts.append(place(KIT / "props/buku-terbuka", row, 13.45, 5, "kanan"))
    parts.append(contact_shadow(19.8, 4.8, 1.8, 1.65))
    parts.append(place(KIT / "cast/guru-c-menunjuk", 20.5, 5.5, 0, "kiri"))
    return parts


def courtyard_window():
    """Cut an opening in the rear wall and show the courtyard in its frame."""
    left, right, y = 6.65, 16.1, 4.25
    bottom, top = 3.3, 9.75
    glass = polygon((iso(left, y, bottom), iso(right, y, bottom),
                     iso(right, y, top), iso(left, y, top)), palette["paper-cream"][0])
    house = recolour(prop("mushola", 8.65, 1.3, 2.25, scale=0.66), "sage", "chalk-white")
    outside = Part('<defs><clipPath id="halaman-madrasah">' + glass.markup +
                   '</clipPath></defs><g clip-path="url(#halaman-madrasah)">' + glass.markup +
                   house.markup + '</g>', glass.bounds)
    wall = box(1.4, y - 0.45, 0, 22, 0.45, 11.3, "chalk-white")
    outer = (iso(1.4, y, 0), iso(23.4, y, 0), iso(23.4, y, 11.3), iso(1.4, y, 11.3))
    opening = (iso(left, y, bottom), iso(right, y, bottom),
               iso(right, y, top), iso(left, y, top))
    contours = "".join("M" + " ".join(coords(point) for point in points) + "Z"
                       for points in (outer, opening))
    face = Part(f'<path fill="{palette["chalk-white"][1]}" fill-rule="evenodd" d="{contours}"/>',
                wall[0].bounds)
    parts = [outside, face, *wall[1:]]
    parts += box(1.4, y, 0, 22, 0.13, 1.65, "sage")
    for x in (left - 0.17, right):
        parts += box(x, y, bottom, 0.17, 0.23, top - bottom, "wood-brown")
    for z in (bottom - 0.17, top):
        parts += box(left - 0.17, y, z, right - left + 0.34, 0.26, 0.17, "wood-brown")
    return parts


def mi():
    parts = section_wall(1, 3.8, 0.4, 13.2)
    parts.extend(courtyard_window())
    parts.extend((
        contact_shadow(6, 8.1, 12.4, 8.3),
        place(KIT / "props/rak-buku", 20.35, 4.95, 0),
        place(KIT / "props/tanaman", 3.4, 11.6, 0),
    ))
    parts.extend(person("guru-e", 11.25, 8.25, seated=True))
    parts.extend(person("murid-6", 15.25, 8.25, seated=True, mi=True))
    parts.extend(person("murid-2", 7.4, 10.7, "kanan", seated=True, mi=True))
    parts.extend(person("murid-4", 7.4, 14, "kanan", seated=True, mi=True))
    parts.extend((desk(12, 11), desk(12, 13.9)))
    parts.extend((
        place(KIT / "props/tumpukan-kertas", 11, 10.55, 5),
        place(KIT / "props/pensil", 12.8, 10.6, 5),
        book(15, 11.35, accent=True),
        place(KIT / "props/buku-terbuka", 9.8, 13.1, 5, "kanan"),
        prop("gelas-teh", 14.25, 14.6, 5, scale=0.55),
    ))
    return parts
