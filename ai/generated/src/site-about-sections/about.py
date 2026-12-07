"""Build the two About page scenes for brief 014."""

from pathlib import Path
import runpy
import sys

GENERATED = Path(__file__).resolve().parents[2]
KIT = GENERATED / "kit"
PARTS = Path(__file__).resolve().parent / "parts"
sys.path.insert(0, str(KIT))

from iso import Part, box, iso, number, palette, place, polygon, recolour, tight_view_box, write_svg


def prop(name, x, y, z=0, facing="kiri"):
    return place(KIT / "props" / name, x, y, z, facing)


def cast(name, x, y, facing="kiri"):
    return place(KIT / "cast" / name, x, y, 0, facing)


def shadow(x, y, width, depth):
    return polygon((iso(x + 0.24, y, 0), iso(x + width + 0.24, y, 0),
                    iso(x + width + 0.24, y + depth, 0), iso(x + 0.24, y + depth, 0)),
                   "#000000", 0.10)


def wall(x, y, width):
    return [*box(x, y, 0, width, 0.48, 7.9, "chalk-white"),
            *box(x, y + 0.48, 0, width, 0.11, 1.45, "sage")]


def save_part(name, parts):
    write_svg(PARTS / f"tentang-{name}.svg", tight_view_box(parts), parts)


def make_tied_stack():
    layers, layer_height = 6, 0.66
    parts = [prop("tumpukan-kertas", 0, 0, index * layer_height) for index in range(layers)]
    top = layers * layer_height
    parts.extend(box(-0.074, -0.985, top, 0.148, 2.007, 0.046, "wood-brown"))
    parts.extend(box(-1.373, -0.074, top, 2.76, 0.148, 0.054, "wood-brown"))
    parts.extend(box(-0.074, 0.98, 0.025, 0.148, 0.046, top + 0.02, "wood-brown"))
    parts.extend(box(1.342, -0.074, 0.025, 0.046, 0.148, top + 0.025, "wood-brown"))

    model = runpy.run_path(str(GENERATED / "src" / "iso-kit" / "build.py"))
    drawing = model["Drawing"]("kiri")
    cord = palette["wood-brown"]
    for start, end, material in (
        ((-0.19, 0, top + 0.09), (0.17, 0, top + 0.12), cord[2]),
        ((-0.07, -0.06, top + 0.08), (-0.41, -0.34, top + 0.16), cord[1]),
        ((-0.41, -0.34, top + 0.16), (-0.66, -0.21, top + 0.12), cord[0]),
        ((0.05, 0.02, top + 0.12), (0.44, 0.26, top + 0.08), cord[1]),
        ((0.44, 0.26, top + 0.08), (0.66, 0.11, top + 0.12), cord[0]),
    ):
        drawing.tube(start, end, 0.13, material)
    save_part("tied-paper-stack", [*parts, *drawing.parts])


def make_form_phone():
    model = runpy.run_path(str(GENERATED / "src" / "iso-kit" / "build.py"))
    drawing = model["Drawing"]("kiri")
    model["phone"](drawing, upright=True)
    save_part("form-phone", drawing.parts)


def mission():
    make_tied_stack()
    make_form_phone()
    x, y = 10.4, 8.63
    parts = wall(5.81, 5.35, 13.51)
    parts.extend((
        prop("jendela-nako", 13.67, 6.13, 2.49),
        shadow(6.66, 7.64, 8.05, 6.45),
        prop("kursi", x, y),
        cast("guru-b-duduk", x, y),
        prop("meja-guru", x, y + 3.48),
        prop("gelas-teh", 12.62, 12.41, 5),
        recolour(place(PARTS / "tentang-form-phone", x + 0.14, y + 2.14, 5.1),
                 "soft-ink-blue", "accent"),
        shadow(14.09, 11.45, 3.22, 2.45),
        place(PARTS / "tentang-tied-paper-stack", 15.64, 12.42, 0),
    ))
    return parts


def make_low_bookcase():
    model = runpy.run_path(str(GENERATED / "src" / "iso-kit" / "build.py"))

    class LowBookcase(model["Drawing"]):
        def block(self, s, f, z, width, depth, height, material):
            if width == 0.39 and z > 4.0 and material == "soft-ink-blue":
                return
            super().block(s, f, z * 0.6, width, depth, height * 0.6, material)

    drawing = LowBookcase("kiri")
    model["shelf"](drawing)
    # Keep two binders upright at the exposed end of the bookcase.
    drawing.block(0.68, 0.0, 7.4, 0.56, 0.75, 1.68, "sand")
    drawing.block(1.33, 0.0, 7.4, 0.59, 0.75, 1.74, "accent")
    save_part("low-bookcase", drawing.parts)


def make_collage():
    parts = list(box(-1.75, -1.5, 0, 3.5, 3.0, 0.048, "chalk-white"))
    shapes = (
        ("terracotta", ((-1.33, -0.92), (-0.54, -1.08), (-0.36, -0.35), (-1.14, -0.12))),
        ("sage", ((0.47, -0.98), (1.36, -0.9), (1.19, -0.23), (0.8, 0.02), (0.28, -0.38))),
        ("sand", ((-0.3, 0.16), (0.62, 0.29), (0.45, 1.18), (-0.52, 1.08))),
    )
    for colour, points in shapes:
        parts.append(polygon((iso(x, y, 0.051) for x, y in points), palette[colour][0]))
    x, y = iso(-1.1, 0.64, 0.051)
    parts.append(Part(f'<ellipse cx="{number(x)}" cy="{number(y)}" rx="7.8" ry="4.5" '
                      f'fill="{palette["paper-cream"][1]}"/>',
                      (x - 7.8, y - 4.5, x + 7.8, y + 4.5)))
    save_part("group-collage", parts)


def policy():
    make_low_bookcase()
    make_collage()
    parts = wall(5.18, 5.62, 14.58)
    parts.extend((
        shadow(14.16, 6.22, 5.42, 2.08),
        place(PARTS / "tentang-low-bookcase", 16.83, 6.91, 0),
        shadow(14.36, 6.32, 2.34, 2.04),
        cast("guru-c-berdiri", 15.03, 7.39),
        shadow(5.33, 8.07, 10.86, 7.87),
        prop("kursi", 9.02, 8.31),
        cast("murid-1-duduk", 9.02, 8.31),
        prop("kursi", 12.66, 8.31),
        cast("murid-3-duduk", 12.66, 8.31),
        prop("kursi", 5.97, 13.02, facing="kanan"),
        cast("murid-5-duduk", 5.97, 13.02, "kanan"),
        prop("meja-murid", 11.17, 11.23),
        prop("meja-murid", 11.17, 14.13),
        place(PARTS / "tentang-group-collage", 10.43, 12.72, 5),
        prop("pensil", 12.53, 14.05, 5),
    ))
    return parts
