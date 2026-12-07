"""Lay out the matching SD and MI classroom bands for brief 008."""

from pathlib import Path
import sys

GENERATED = Path(__file__).resolve().parents[2]
KIT = GENERATED / "kit"
sys.dont_write_bytecode = True
sys.path.insert(0, str(KIT))

from iso import Part, box, iso, palette, place, polygon, recolour, slab, write_svg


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
    parts += box(0, 0.8, 0, 6, 0.48, 4.6, "chalk-white")
    parts += box(6, 0.8, 0, 15, 0.48, 7.72, "chalk-white")
    parts += box(0, 1.28, 0, 21, 0.12, 1.65, "sage")
    parts.append(place(KIT / "props/jendela-nako", 9.9, 1.5, 2.28))
    parts.append(place(KIT / "props/papan-tulis", 16.3, 1.5, 2.35))

    parts.extend(desk(10.85, ((1, 3.6), (2, 7.4)), accent=True))
    parts.append(place(KIT / "cast/guru-b-berdiri", 13.25, 9.2, 0, "kiri"))
    parts.extend(desk(17.7, ((3, 3.6), (5, 7.4))))
    return parts


def mi():
    parts = floor()
    parts.append(place(KIT / "props/keran-wudu", 16.2, -1.2, 0))
    parts += box(0, 0.8, 0, 6, 0.48, 4.6, "chalk-white")
    parts += box(6, 0.8, 0, 8.7, 0.48, 7.72, "chalk-white")
    parts += box(19.1, 0.8, 0, 1.9, 0.48, 10.15, "chalk-white")
    for x, width in ((0, 14.7), (19.1, 1.9)):
        parts += box(x, 1.28, 0, width, 0.12, 1.65, "sage")
    parts.append(place(KIT / "props/papan-tulis", 9.55, 1.48, 2.1))
    door = place(KIT / "props/pintu", 0, 0, 0)
    # This classroom has a lower doorway in the cut-away side.
    dx, dy = iso(16.9, 1.1, 0)
    parts.append(Part(f'<g transform="translate({dx:.1f} {dy:.1f}) scale(.89)">' +
                      door.markup + '</g>', (0, 0, 800, 350)))

    parts.extend(desk(10.85, ((2, 3.6), (6, 7.4)), mi=True, accent=True))
    parts.extend(desk(15.95, ((4, 7.35),), mi=True))
    parts.append(place(KIT / "cast/guru-d-menunjuk", 18.25, 6.5, 0, "kiri"))
    return parts


def build():
    for name, draw in (("sd", sd), ("mi", mi)):
        scene = Part('<g transform="translate(329 79)">' +
                     "".join(part.markup for part in draw()) + '</g>', (0, 0, 800, 350))
        write_svg(GENERATED / f"install/img/section/jenjang-{name}.svg",
                  (0, 0, 800, 350), [scene])


if __name__ == "__main__":
    build()
