"""Build the garden and homeroom scenes for the MI level page."""

from pathlib import Path
import runpy
import sys
from xml.etree import ElementTree as ET

GENERATED = Path(__file__).resolve().parents[2]
KIT = GENERATED / "kit"
PARTS = Path(__file__).resolve().parent / "parts"
sys.dont_write_bytecode = True
sys.path.insert(0, str(KIT))

from iso import Part, box, coords, iso, palette, place, polygon, recolour, tight_view_box, write_svg
from religion_classes import door_at


def pupil(name, pose, x, y, facing, *, boy=False):
    figure = place(KIT / "cast" / f"murid-{name}-{pose}", x, y, 0, facing)
    figure = recolour(figure, "chalk-white", "sage", "shirt")
    figure = recolour(figure, "terracotta", "sage", "bottoms")
    if boy:
        # For the standing kit figure the peci brim sits just above the forehead.
        brim_x = x - 0.04 if facing == "kanan" else x
        brim_y = y - 0.04 if facing == "kiri" else y
        return [figure, place(KIT / "props/peci-murid", brim_x, brim_y, 7.8)]
    return [figure]


def floor_patch(x, y, width, depth, fill, opacity=1):
    corners = ((x, y), (x + width, y), (x + width, y + depth), (x, y + depth))
    return polygon((iso(px, py, 0) for px, py in corners), fill, opacity)


def bed_foliage():
    """Keep the potted plant's kit leaves and remove the pot and potting soil."""
    source = ET.parse(KIT / "props/tanaman-kiri.svg").getroot()
    nodes = list(source)
    for piece in nodes[4:]:
        piece.tag = piece.tag.removeprefix("{http://www.w3.org/2000/svg}")
    markup = "".join(ET.tostring(piece, encoding="unicode").strip().replace(" />", "/>")
                     for piece in nodes[4:])
    # The original kit stems begin at z=1.27, so lower their anchor to the soil.
    leaves = Part(f'<g transform="translate(0 20.3)">{markup}</g>', (-18.2, -48, 17.5, 0.6))
    path = PARTS / "mi-kbc-tanaman-bed.svg"
    write_svg(path, tight_view_box([leaves]), [leaves])
    return path


def watering_can():
    """Build an open-top watering can with a curved handle and round rose."""
    drawing = runpy.run_path(str(GENERATED / "src/iso-kit/build.py"))["Drawing"]("kiri")
    light, middle, dark = palette["accent"]
    handle = ((0.58, 0, 0.35), (1.17, 0, 0.55), (1.38, 0, 1.14), (1.13, 0, 1.62), (0.55, 0, 1.71))
    for start, end in zip(handle, handle[1:]):
        drawing.tube(start, end, 0.22, dark)

    drawing.cylinder(0, 0, 0, 0.76, 1.32, "accent", top_radius=0.71)
    drawing.oval(drawing.point(0, 0, 1.33), 10.1, 5.3, dark)
    drawing.oval(drawing.point(-0.01, 0, 1.26), 7.4, 3.75, middle)

    # The spout projects over the bed along the negative x axis.
    drawing.face(((-0.41, 0.48, 0.42), (-1.85, 0.48, 0.93),
                  (-1.85, 0.28, 1.15), (-0.41, 0.19, 0.67)), "accent", "front")
    drawing.face(((-0.41, 0.19, 0.67), (-1.85, 0.28, 1.15),
                  (-1.85, 0.05, 1.08), (-0.41, -0.06, 0.6)), "accent")
    drawing.cylinder(-1.91, 0.23, 0.9, 0.29, 0.17, "accent")
    drawing.oval(drawing.point(-1.91, 0.23, 1.08), 4.3, 2.15, light)

    path = PARTS / "mi-kbc-gembor.svg"
    drawing.save(path)
    return path


def water_drops():
    drops = []
    muted_water = palette["soft-ink-blue"][0]
    for x, y, z in ((12.9, 12.10, 4.72), (12.65, 12.25, 4.13),
                    (12.41, 11.97, 3.64), (12.25, 12.14, 3.2),
                    (12.29, 12.43, 3.07), (12.15, 12.28, 2.65),
                    (12.1, 12.02, 2.34), (12.05, 12.45, 2.08), (11.9, 12.25, 1.66)):
        points = ((x, y, z + 0.11), (x + 0.05, y, z), (x, y, z - 0.065), (x - 0.05, y, z))
        drops.append(polygon((iso(*point) for point in points), muted_water, 0.72))
    return drops


def mi_kbc():
    leaves = bed_foliage()
    can = watering_can()
    parts = [
        *box(6.55, 5.95, 0, 10.9, 0.48, 7.85, "chalk-white"),
        *box(6.55, 6.43, 0, 10.9, 0.13, 1.41, "sage"),
        place(KIT / "props/jendela-nako", 10.7, 6.66, 2.8),
        floor_patch(15.7, 7.65, 3.07, 3.45, palette["sage"][0], 0.52),
        floor_patch(16.27, 8.3, 1.42, 1.35, "#000000", 0.10),
        place(KIT / "props/pohon", 17.1, 8.42, 0),
        floor_patch(7.15, 10.28, 7.69, 3.52, "#000000", 0.10),
        floor_patch(9.42, 8.76, 1.68, 1.16, "#000000", 0.10),
        place(KIT / "cast/guru-e-berdiri", 10, 8.68, 0),
        *box(7.26, 10.15, 0, 7.16, 3.4, 0.49, "wood-brown"),
        *box(7.54, 10.4, 0.49, 6.6, 2.9, 0.055, "sand"),
    ]
    for x, y, z in ((8.29, 10.95, 0.55), (10.27, 10.98, 0.55), (13.12, 10.95, 0.55),
                    (8.95, 12.4, 0.55), (11.72, 12.44, 0.55), (13.1, 12.66, 0.55)):
        parts.append(place(leaves, x, y, z))
    parts.extend((
        floor_patch(5.69, 12.64, 1.54, 1.22, "#000000", 0.10),
        *pupil(6, "menunjuk", 6.22, 12.4, "kanan"),
        floor_patch(15.15, 9.55, 1.4, 1.31, "#000000", 0.10),
        *pupil(4, "menunjuk", 15.7, 9.6, "kiri", boy=True),
        *water_drops(),
        place(can, 14.87, 11.86, 3.98),
    ))
    wrist_x, wrist_y = iso(16.25, 11.86, 5.12)
    skin = palette["skin"][3][0]
    parts.append(Part(f'<ellipse cx="{coords((wrist_x,))}" cy="{coords((wrist_y,))}" '
                      f'rx="2.2" ry="2.2" fill="{skin}"/>',
                      (wrist_x - 2.2, wrist_y - 2.2, wrist_x + 2.2, wrist_y + 2.2)))
    return parts


def tablet(x, y, z):
    """Scale the kit phone into Bu Siti's desk tablet."""
    part = place(KIT / "props/ponsel", 0, 0, 0)
    part = recolour(part, "soft-ink-blue", "accent")
    dx, dy = iso(x, y, z)
    scale = 1.72
    left, top, right, bottom = part.bounds
    return Part(f'<g transform="translate({coords((dx, dy))}) scale({scale:g})">{part.markup}</g>',
                (left * scale + dx, top * scale + dy, right * scale + dx, bottom * scale + dy))


def mi_wali_kelas():
    parts = [
        *box(6.7, 7.15, 0, 7.69, 0.53, 12.2, "chalk-white"),
        *box(6.7, 7.68, 0, 7.69, 0.11, 1.42, "sage"),
        *box(14.39, 7.15, 11.31, 4.3, 0.53, 0.89, "chalk-white"),
        *box(18.69, 7.15, 0, 0.93, 0.53, 12.2, "chalk-white"),
        *box(18.69, 7.68, 0, 0.93, 0.11, 1.42, "sage"),
        door_at(16.54, 7.46, 0.87),
        place(KIT / "props/papan-gabus", 9.74, 7.94, 3.63),
        floor_patch(6.05, 8.75, 9.2, 4.8, "#000000", 0.10),
        place(KIT / "props/kursi", 11.6, 8.74, 0),
        place(KIT / "cast/guru-e-duduk", 11.6, 8.74, 0),
        *pupil(2, "berdiri", 6.53, 11.76, "kanan", boy=True),
        place(KIT / "props/buku", 7.72, 12.3, 4.83, "kanan"),
        place(KIT / "props/meja-guru", 11.6, 11.78, 0),
        tablet(11.65, 11.29, 5),
        place(KIT / "props/pensil", 12.47, 12.85, 5),
    ]
    return parts
