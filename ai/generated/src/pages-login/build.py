"""Build the login classroom diorama for brief 001."""

from pathlib import Path
import sys

GENERATED = Path(__file__).resolve().parents[2]
KIT = GENERATED / "kit"
sys.dont_write_bytecode = True
sys.path.insert(0, str(KIT))

from iso import Part, box, iso, palette, place, polygon, recolour, slab, write_svg


def classroom():
    parts = list(slab(0, 0, 0, 33, 33))
    # Narrow seams reveal the tile grid without competing with the meeting.
    for tile in range(4, 33, 4):
        for x, y, width, depth in ((tile, 0.5, 0.06, 32.5), (0.5, tile, 32.5, 0.06)):
            parts.append(polygon((iso(x, y, 0), iso(x + width, y, 0),
                                  iso(x + width, y + depth, 0), iso(x, y + depth, 0)),
                                 palette["paper-cream"][1]))
    parts += box(0, 0, 0, 0.5, 33, 13, "chalk-white")
    parts += box(0.5, 0, 0, 32.5, 0.5, 13, "chalk-white")
    parts += box(0.5, 0.5, 0, 0.15, 32.5, 2.2, "sage")
    parts += box(0.65, 0.5, 0, 32.35, 0.15, 2.2, "sage")

    def add(name, x, y, z=0, facing="kiri"):
        parts.append(place(KIT / name, x, y, z, facing))

    add("props/jendela-nako", 0.75, 18, 4, "kanan")
    add("props/papan-tulis", 22, 0.75, 4.1)
    add("props/tanaman", 25, 2.4)

    for x, y, width, depth in ((11, 13, 13, 7), (24, 2, 2.2, 2.2)):
        parts.append(polygon((iso(x, y, 0), iso(x + width, y, 0),
                              iso(x + width, y + depth, 0), iso(x, y + depth, 0)),
                             "#000000", 0.10))

    add("props/kursi", 15.3, 12.2)
    add("cast/guru-c-duduk", 15.3, 12.2)
    add("cast/guru-a-menunjuk", 20.2, 12)
    hasan = place(KIT / "cast/guru-d-ponsel", 11.55, 16.2, 0, "kanan")
    parts.append(recolour(hasan, "soft-ink-blue", "accent", "phone"))
    add("props/meja-murid", 17.2, 15.4)
    add("props/meja-murid", 17.2, 18.3)

    # Set the notebook in front of Bu Made and the worksheets under Bu Ratna's gesture.
    add("props/buku-terbuka", 15.15, 14.8, 5)
    add("props/pensil", 15.85, 14.45, 5.12)
    add("props/tumpukan-kertas", 20.25, 15.5, 5)
    add("props/map", 18.65, 16.55, 5)
    add("props/tempat-pensil", 14.1, 17.2, 5)
    add("props/kotak-kue", 17.05, 18.15, 5)
    add("props/termos", 19.75, 18.2, 5)
    for x, y in ((16.3, 16.58), (14, 19.25), (20.1, 19.15)):
        add("props/gelas-teh", x, y, 5)
    return parts


def main():
    parts = classroom()
    origin = Part('<g transform="translate(600 236)">' +
                  "".join(part.markup for part in parts) + '</g>', (0, 0, 1200, 800))
    write_svg(GENERATED / "install/img/hero/masuk-kkg.svg", (0, 0, 1200, 800), [origin])


if __name__ == "__main__":
    main()
