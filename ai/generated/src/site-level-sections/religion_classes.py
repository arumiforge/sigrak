"""Build the SD corridor and MI classroom scenes for brief 013."""

from pathlib import Path
import sys
from xml.etree import ElementTree as ET

GENERATED = Path(__file__).resolve().parents[2]
KIT = GENERATED / "kit"
PARTS = Path(__file__).with_name("parts")
sys.dont_write_bytecode = True
sys.path.insert(0, str(KIT))

from iso import Part, box, coords, iso, palette, place, polygon, recolour, tight_view_box, write_svg


def floor_panel(x, y, width, depth, fill, opacity=1):
    points = ((x, y), (x + width, y), (x + width, y + depth), (x, y + depth))
    return polygon((iso(px, py, 0.01) for px, py in points), fill, opacity)


def sized_part(part, scale):
    return Part(f'<g transform="scale({scale:g})">{part.markup}</g>',
                tuple(component * scale for component in part.bounds))


def write_part(name, parts):
    target = PARTS / f"{name}.svg"
    write_svg(target, tight_view_box(parts), parts)
    return target


def corridor_door(y):
    # Fit the cut-away wall using a slightly shorter copy of the kit doorway.
    door = sized_part(place(KIT / "props/pintu", 0, 0, 0, "kanan"), 0.87)
    x_shift, y_shift = iso(13.46, y, 0)
    offsets = (x_shift, y_shift) * 2
    part = Part(f'<g transform="translate({coords((x_shift, y_shift))})">{door.markup}</g>',
                tuple(value + offset for value, offset in zip(door.bounds, offsets)))
    return part


def carried_book():
    # The kit's closed workbook, upright for carrying, with a blank cover.
    return write_part("sd-agama-buku-bawa", [
        *box(-0.53, -0.11, 0, 1.06, 0.22, 1.48, "chalk-white"),
        *box(-0.58, -0.15, -0.03, 1.16, 0.07, 1.56, "wood-brown"),
        *box(-0.58, 0.10, -0.03, 1.16, 0.07, 1.56, "wood-brown"),
        *box(-0.58, -0.08, -0.03, 0.12, 0.18, 1.56, "wood-brown"),
    ])



def walking_pupil(name, step):
    """Swing the two standing legs at the hip while retaining the kit upper body."""
    figure = place(KIT / "cast" / f"{name}-berdiri", 0, 0, 0)
    root = ET.fromstring(figure.markup)
    children = list(root)
    parts = []
    start = 0
    hips = [index for index, child in enumerate(children) if child.get("data-part") == "bottoms"]
    for end, stride in zip(hips, (step, -step)):
        dx, dy = iso(0, stride, 0)
        transform = f"matrix(1 0 {dx / 58:.4f} {1 + dy / 58:.4f} {coords((dx, dy))})"
        leg = "".join(ET.tostring(child, encoding="unicode").replace(" />", "/>")
                      for child in children[start:end + 1])
        parts.append(f'<g transform="{transform}">{leg}</g>')
        start = end + 1
    parts.extend(ET.tostring(child, encoding="unicode").replace(" />", "/>")
                 for child in children[start:])
    x, y, right, bottom = figure.bounds
    bounds = (x - 12, y, right + 12, bottom + 12)
    return write_part(f"sd-agama-{name}-jalan", [Part("".join(parts), bounds)])


def sd_agama():
    parts = []
    wall_x, wall_height = 13.24, 12.2
    near, far = 8.2, 14.05
    half_door, frame_top = 2.15, 11.31
    spans = ((4.5, near - half_door), (near + half_door, far - half_door),
             (far + half_door, 17.75))
    for start, end in reversed(spans):
        parts.extend(box(wall_x, start, 0, 0.45, end - start, wall_height, "chalk-white"))
        parts.extend(box(wall_x + 0.45, start, 0, 0.06, end - start, 1.42, "sage"))

    for y in (far, near):
        parts.extend(box(wall_x, y - half_door, frame_top, 0.45,
                         2 * half_door, wall_height - frame_top, "chalk-white"))
        parts.append(floor_panel(13.3, y - 1.97, 4.6, 3.94, palette["paper-cream"][1], 0.44))
        parts.append(corridor_door(y))

    parts.append(place(KIT / "props/tanaman", 11.8, 12.8, 0, "kanan"))
    parts.append(floor_panel(15.02, 6.65, 1.35, 1.50, "#000000", 0.10))
    parts.append(place(KIT / "cast/guru-b-berdiri", 15.6, 7.03, 0))
    book = carried_book()
    pupils = (("murid-1", 17.25, 9.0, "kiri"), ("murid-2", 18.2, 7.6, "kiri"),
              ("murid-5", 15.0, 14.55, "kiri"), ("murid-3", 17.3, 13.35, "kiri"))
    walking = {"murid-2": walking_pupil("murid-2", 0.67),
               "murid-5": walking_pupil("murid-5", -0.64)}
    for name, x, y, facing in pupils:
        parts.append(floor_panel(x - 0.46, y - 0.27, 1.02, 0.72, "#000000", 0.10))
        source = walking.get(name, KIT / "cast" / f"{name}-berdiri")
        parts.append(place(source, x, y, 0, facing))
        parts.append(place(book, x - 0.67, y + 0.48, 3.58))
        if name == "murid-3":
            bag = place(KIT / "props/tas-sekolah", x + 0.61, y + 1.08, 2.99)
            parts.append(recolour(bag, "soft-ink-blue", "accent"))
    return parts


def mushola_window():
    opening = (iso(-2.6, 0.04, 0.26), iso(2.6, 0.04, 0.26),
               iso(2.6, 0.04, 4.1), iso(-2.6, 0.04, 4.1))
    sky = polygon(opening, palette["chalk-white"][0])
    ground = polygon((iso(-2.65, 0.05, 0.23), iso(2.65, 0.05, 0.23),
                      iso(2.65, 0.05, 1.01), iso(-2.65, 0.05, 1.01)), palette["sage"][0])
    landscape = sized_part(place(KIT / "props/mushola", 0.28, -0.57, 0), 0.46)
    clip = f'<defs><clipPath id="mi-agama-window">{sky.markup}</clipPath></defs>'
    sightline = Part(f'{clip}{sky.markup}<g clip-path="url(#mi-agama-window)">'
                     f'{ground.markup}{landscape.markup}</g>', sky.bounds)
    parts = [
        sightline,
        *box(-2.76, -0.16, 0.02, 0.20, 0.37, 4.32, "wood-brown"),
        *box(2.56, -0.16, 0.02, 0.20, 0.37, 4.32, "wood-brown"),
        *box(-2.76, -0.16, 4.10, 5.52, 0.37, 0.24, "wood-brown"),
        *box(-2.90, -0.17, 0.01, 5.80, 0.53, 0.26, "wood-brown"),
    ]
    return write_part("mi-agama-jendela", parts)


def madrasah_pupil(name, x, y):
    pupil = place(KIT / "cast" / f"{name}-duduk", x, y, 0)
    pupil = recolour(pupil, "chalk-white", "sage", "shirt")
    pupil = recolour(pupil, "terracotta", "sage", "bottoms")
    return [
        place(KIT / "props/kursi", x, y, 0),
        pupil,
        place(KIT / "props/peci-murid", x - 0.04, y, 7.54),
    ]


def mi_agama():
    book = place(KIT / "props/buku", 11.02, 13.25, 5)
    return [
        *box(3.45, 5.32, 0, 16.2, 0.48, 7.45, "chalk-white"),
        *box(3.45, 5.80, 0, 16.2, 0.08, 1.17, "sage"),
        place(KIT / "props/papan-tulis", 8.05, 5.99, 1.77),
        place(mushola_window(), 16.06, 5.92, 1.66),
        floor_panel(5.65, 6.95, 1.72, 1.51, "#000000", 0.10),
        place(KIT / "cast/guru-d-menunjuk", 6.33, 7.32, 0, "kanan"),
        floor_panel(9.55, 9.98, 8.30, 5.47, "#000000", 0.10),
        *madrasah_pupil("murid-2", 12.15, 10.41),
        *madrasah_pupil("murid-4", 15.39, 10.41),
        place(KIT / "props/meja-murid", 13.63, 13.22, 0),
        place(KIT / "props/buku-terbuka", 12.25, 12.83, 5),
        place(KIT / "props/buku-terbuka", 15.42, 12.85, 5),
        recolour(book, "terracotta", "accent"),
        place(KIT / "props/pensil", 16.03, 13.2, 5, "kanan"),
    ]
