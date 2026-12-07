"""Build the login classroom diorama for brief 001."""

from pathlib import Path
import sys

GENERATED = Path(__file__).resolve().parents[2]
KIT = GENERATED / "kit"
sys.dont_write_bytecode = True
sys.path.insert(0, str(KIT))

from iso import Part, box, iso, palette, place, polygon, recolour, slab, write_svg


def classroom():
    width, depth, wall_height = 17.5, 14.5, 12
    parts = list(slab(0, 0, 0, width, depth))
    # Narrow seams reveal the tile grid without competing with the meeting.
    for x, y, w, d in (
        *((tile, 0.5, 0.06, depth - 0.5) for tile in range(4, 17, 4)),
        *((0.5, tile, width - 0.5, 0.06) for tile in range(4, 14, 4)),
    ):
        parts.append(polygon((iso(x, y, 0), iso(x + w, y, 0),
                              iso(x + w, y + d, 0), iso(x, y + d, 0)),
                             palette["paper-cream"][1]))
    parts += box(0, 0, 0, 0.5, depth, wall_height, "chalk-white")
    parts += box(0.5, 0, 0, width - 0.5, 0.5, wall_height, "chalk-white")
    parts += box(0.5, 0.5, 0, 0.15, depth - 0.5, 2.2, "sage")
    parts += box(0.65, 0.5, 0, width - 0.65, 0.15, 2.2, "sage")

    def add(name, x, y, z=0, facing="kiri", scale=1):
        part = place(KIT / name, x, y, z, facing)
        if scale != 1:
            anchor, body = part.markup.split(">", 1)
            part = Part(f'{anchor}><g transform="scale({scale})">{body[:-4]}</g></g>',
                        part.bounds)
        parts.append(part)

    add("props/jendela-nako", 0.75, 7.5, 3, "kanan")
    add("props/papan-tulis", 11.5, 0.75, 3.2)
    for x, y, w, d in ((4.4, 5.5, 10.1, 6.6), (14.6, 2.7, 2.2, 2.2)):
        parts.append(polygon((iso(x, y, 0), iso(x + w, y, 0),
                              iso(x + w, y + d, 0), iso(x, y + d, 0)),
                             "#000000", 0.10))
    add("props/tanaman", 15.5, 3.6)

    add("props/kursi", 7.30, 4.20)
    add("cast/guru-c-duduk", 7.30, 4.20)
    add("cast/guru-a-menunjuk", 12.20, 4.00)
    hasan = place(KIT / "cast/guru-d-ponsel", 3.55, 8.20, 0, "kanan")
    parts.append(recolour(hasan, "soft-ink-blue", "accent", "phone"))
    add("props/meja-murid", 9.20, 7.40)
    add("props/meja-murid", 9.20, 10.30)

    # Set the notebook in front of Bu Made and the worksheets under Bu Ratna's gesture.
    add("props/buku-terbuka", 7.15, 6.80, 5)
    add("props/pensil", 7.85, 6.45, 5.12)
    add("props/tumpukan-kertas", 12.25, 7.50, 5)
    add("props/map", 9.90, 8.90, 5)
    add("props/tempat-pensil", 6.10, 9.20, 5)
    add("props/kotak-kue", 9.05, 10.15, 5)
    add("props/termos", 11.75, 10.20, 5)
    for x, y in ((8.30, 8.58), (6.00, 11.25), (12.10, 11.15)):
        add("props/gelas-teh", x, y, 5, scale=0.55)
    return parts


def main():
    parts = classroom()
    origin = Part('<g transform="translate(566 335) scale(1.55)">' +
                  "".join(part.markup for part in parts) + '</g>', (0, 0, 1200, 800))
    write_svg(GENERATED / "install/img/hero/masuk-kkg.svg", (0, 0, 1200, 800), [origin])


if __name__ == "__main__":
    main()
