"""Lay out the matching SD and MI classroom bands for brief 008."""

from pathlib import Path
import sys

GENERATED = Path(__file__).resolve().parents[2]
KIT = GENERATED / "kit"
sys.dont_write_bytecode = True
sys.path.insert(0, str(KIT))

from iso import Part, box, coords, iso, palette, place, polygon, recolour, slab, tight_view_box, write_svg


def floor():
    parts = list(slab(0, -2, 0, 21, 12.3))
    for position in range(3, 21, 3):
        parts.append(polygon((iso(position, 1.5, 0), iso(position + 0.06, 1.5, 0),
                              iso(position + 0.06, 10.3, 0), iso(position, 10.3, 0)),
                             palette["paper-cream"][1]))
    return parts


def learner(number, x, y, mi):
    figure = place(KIT / "cast" / f"murid-{number}-duduk", x, y, 0, "kanan")
    if mi:
        figure = recolour(figure, "chalk-white", "sage", "shirt")
        figure = recolour(figure, "terracotta", "sage", "bottoms")
    parts = [place(KIT / "props/kursi", x, y, 0, "kanan"), figure]
    if mi and number in (2, 4):
        parts.append(place(KIT / "props/peci-murid", x - 0.05, y, 7.54))
    return parts


def desk(x, pupils, mi=False, accent=False):
    parts = []
    for number, y in pupils:
        parts.extend(learner(number, x - 2.55, y, mi))
    parts.append(place(KIT / "props/meja-murid", x, 5.9, 0, "kanan"))
    for index, (_, y) in enumerate(pupils):
        book = place(KIT / "props/buku", x, y + 0.1, 5, "kanan")
        if accent and index == 0:
            book = recolour(book, "terracotta", "accent")
        parts.append(book)
    return parts


def sd():
    parts = floor()
    parts += box(0, 0.8, 0, 21, 0.48, 8.25, "chalk-white")
    parts += box(0, 1.28, 0, 21, 0.12, 1.65, "sage")
    parts.append(place(KIT / "props/jendela-nako", 5.05, 1.49, 2.49))
    parts.append(place(KIT / "props/papan-tulis", 15.4, 1.49, 2.55))

    parts.extend(desk(10.85, ((1, 3.6), (2, 7.4)), accent=True))
    parts.append(place(KIT / "cast/guru-b-berdiri", 13.25, 9.2, 0, "kiri"))
    parts.extend(desk(17.7, ((3, 3.6), (5, 7.4))))
    return parts


def mi():
    parts = floor()
    centre, scale = 5.7, 0.85
    opening = 2.47 * scale
    parts += box(2.8, -1.7, 0, 5, 0.3, 8.5, "chalk-white")
    parts.append(place(KIT / "props/keran-wudu", 3.2, -1.05, 0))

    parts += box(0, 0.8, 0, centre - opening, 0.48, 11.65, "chalk-white")
    parts += box(centre - opening, 0.8, 11.05, opening * 2, 0.48, 0.6, "chalk-white")
    parts += box(centre + opening, 0.8, 0, 21 - centre - opening, 0.48, 11.65, "chalk-white")
    for x, width in ((0, centre - opening), (centre + opening, 21 - centre - opening)):
        parts += box(x, 1.28, 0, width, 0.12, 1.65, "sage")
    parts.append(place(KIT / "props/papan-tulis", 15.45, 1.49, 3.1))
    door = place(KIT / "props/pintu", 0, 0, 0)
    dx, dy = iso(centre, 1.08, 0)
    left, top, right, bottom = door.bounds
    parts.append(Part(f'<g transform="translate({coords((dx, dy))}) scale({scale})">' +
                      door.markup + '</g>', (dx + scale * left, dy + scale * top,
                                           dx + scale * right, dy + scale * bottom)))
    parts.append(place(KIT / "cast/guru-d-menunjuk", 17.85, 2.65, 0, "kiri"))

    parts.extend(desk(12.25, ((2, 3.6), (6, 7.4)), mi=True, accent=True))
    parts.extend(desk(15.95, ((4, 7.35),), mi=True))
    return parts


def build():
    for name, draw in (("sd", sd), ("mi", mi)):
        parts = draw()
        scale = 0.70
        left, top, width, height = tight_view_box(parts, 0)
        x = 400 - scale * (left + width / 2)
        y = 175 - scale * (top + height / 2)
        scene = Part(f'<g transform="translate({coords((x, y))}) scale({scale})">' +
                     "".join(part.markup for part in parts) + '</g>', (0, 0, 800, 350))
        write_svg(GENERATED / f"install/img/section/jenjang-{name}.svg",
                  (0, 0, 800, 350), [scene])


if __name__ == "__main__":
    build()
