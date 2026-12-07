#!/usr/bin/env python3
"""Rebuild the Direction C logo set from ai/prompts/ref/004-arah-c.

Requires CairoSVG 2.8.2, Pillow 13.0.0, Shapely 2.1.2 and svgpathtools 1.8.0.
Run with python3 ai/generated/src/brand-logo/build.py.
"""

import math
from io import BytesIO
from pathlib import Path
from string import Template
import xml.etree.ElementTree as ET

from cairosvg import svg2png
from numpy import roots
from PIL import Image, ImageDraw, ImageFilter, ImageOps, PngImagePlugin
from shapely.geometry import Polygon
from svgpathtools import Line, parse_path

SOURCE = Path(__file__).resolve().parent
GENERATED = SOURCE.parents[1]
REFERENCE = GENERATED.parent / "prompts" / "ref" / "004-arah-c"
INSTALL = GENERATED / "install"
LOGO = INSTALL / "img" / "logo"
MASTER = GENERATED / "logo" / "final"
DEMO = GENERATED / "demo"

SVG_NS = "http://www.w3.org/2000/svg"
NS = {"s": SVG_NS}
BLUE = "#0068DB"
MARK = "sigrak-tanda"
HORIZONTAL = "sigrak-logo-kecil"
STACKED = "sigrak-logo-tumpuk-kecil"
WORD = "sigrak-tulisan-kecil"
LAYOUTS = {
    MARK: ("Tanda", (64, 256, 1024)),
    HORIZONTAL: ("Logo mendatar", (320, 640, 1280, 2560)),
    STACKED: ("Logo bertumpuk", (256, 512, 1024)),
    WORD: ("Tulisan", (320, 1280)),
}
# Front, upper/left side, lower/right side, wordmark, side opacities.
COLOURS = {
    "": (BLUE, "#0057B8", "#004A9C", "#1C1C1E", (1, 1)),
    "-gelap": ("#409CFF", "#2F86E8", "#1F6CC4", "#F2F2F7", (1, 1)),
    "-hitam": ("#000000", "#000000", "#000000", "#000000", (0.72, 0.48)),
    "-putih": ("#FFFFFF", "#FFFFFF", "#FFFFFF", "#FFFFFF", (0.82, 0.64)),
    "-app": ("currentColor", "currentColor", "currentColor", "currentColor", (0.72, 0.48)),
}
COLOUR_NAMES = {
    "": "Warna terang",
    "-gelap": "Warna gelap",
    "-hitam": "Hitam",
    "-putih": "Putih",
    "-app": "Warna aplikasi",
}
# Every intended surface, including both inherited app palettes.
SURFACES = (
    ("#FFFFFF", "", "-hitam", "-app"),
    ("#F2F2F7", "", "-app"),
    ("#000000", "-gelap", "-putih", "-app"),
    ("#1C1C1E", "-gelap", "-putih", "-app"),
    (BLUE, "-putih"),
)
ICON_SIZES = {
    "apple-touch-icon": (180, False),
    "ikon-192": (192, True),
    "ikon-512": (512, True),
    "ikon-maskable-192": (192, False),
    "ikon-maskable-512": (512, False),
}


def number(value):
    return f"{value:.1f}".removesuffix(".0") if abs(value) >= 0.05 else "0"


def svg(box, content):
    return (
        f'<svg xmlns="{SVG_NS}" viewBox="{box}" aria-hidden="true">\n'
        f"{content}\n</svg>\n"
    )


def load_reference(name):
    return ET.parse(REFERENCE / f"{name}.svg").getroot()


def group(root, name):
    return root.find(f"s:g[@class='logo__{name}']", NS)


def outlines(element):
    return tuple(path.attrib["d"] for path in element.findall("s:path", NS))


def outlined_group(name, transform, fill, paths):
    return (
        f'<g class="logo__{name}" transform="{transform}" fill="{fill}">'
        + "".join(f'<path d="{path}"/>' for path in paths)
        + "</g>"
    )


def normal_crossings(segment, axis):
    # These outlines have positive winding, so -i turns the derivative into
    # the outward normal. The real part of the product is its dot with axis.
    normal = -1j * segment.poly().deriv().coeffs
    return [
        float(t.real) for t in roots((normal * axis.conjugate()).real)
        if abs(t.imag) < 1e-9 and 0 < t.real < 1
    ]


def visible_arcs(curve, depth):
    upper_left_axis = 1 + 1j
    tones = ([], [])
    for segment in curve:
        boundaries = sorted({0, 1, *normal_crossings(segment, depth),
                             *normal_crossings(segment, upper_left_axis)})
        for start, end in zip(boundaries, boundaries[1:]):
            normal = -1j * segment.derivative((start + end) / 2)
            if (normal * depth.conjugate()).real > 0:
                tone = 0 if (normal * upper_left_axis.conjugate()).real < 0 else 1
                tones[tone].append(segment.cropped(start, end))
    return tones


def side_path(arc, depth):
    def point(p):
        return " ".join(f"{value:.4f}".rstrip("0").rstrip(".") for value in (p.real, p.imag))

    def draw(segment):
        if isinstance(segment, Line):
            return f"L{point(segment.end)}"
        return f"C{point(segment.control1)} {point(segment.control2)} {point(segment.end)}"

    # Trace the translated Béziers between the two exact normal crossings.
    # The closing chord lies inside the front stroke, which is painted last.
    # This avoids a hairline between antialiased fills at the front edge.
    back = [segment.translated(depth) for segment in arc]
    return (
        f"M{point(arc[0].start)}L{point(back[0].start)}"
        + "".join(map(draw, back)) + f"L{point(arc[-1].end)}Z"
    )


def extrusion(front_paths):
    curves = [parse_path(path) for path in front_paths]
    # Sampling only measures the short stroke. The extrusion uses its curves.
    points = [segment.point(i / 32) for segment in curves[0] for i in range(32)]
    short_stroke = Polygon([(point.real, point.imag) for point in points])
    corners = list(short_stroke.minimum_rotated_rectangle.exterior.coords)
    short_width = min(math.dist(a, b) for a, b in zip(corners, corners[1:]))
    distance = short_width * 0.20
    depth = distance * complex(math.cos(math.pi / 6), -math.sin(math.pi / 6))

    stroke_tones = [visible_arcs(curve, depth) for curve in curves]
    base = "".join(side_path(upper + lower, depth) for upper, lower in stroke_tones)
    highlight = "".join(side_path(upper, depth) for upper, _ in stroke_tones)
    return (base, highlight), (depth.real, depth.imag), curves


def draw_mark(transform, front_paths, sides, suffix):
    front, upper, lower, _, (upper_alpha, lower_alpha) = COLOURS[suffix]
    base, highlight = sides
    base_alpha = highlight_alpha = ""
    if lower_alpha < 1:
        # Both tones share a base, so the exact split never exposes a seam.
        # Source-over alpha for the upper tone is base + (1 - base) * overlay.
        overlay = (upper_alpha - lower_alpha) / (1 - lower_alpha)
        base_alpha = f' fill-opacity="{lower_alpha}"'
        highlight_alpha = f' fill-opacity="{upper_alpha}" opacity="{overlay / upper_alpha:.8f}"'
    faces = [
        f'<path fill="{lower}"{base_alpha} d="{base}"/>',
        f'<path fill="{upper}"{highlight_alpha} d="{highlight}"/>',
    ]
    faces.extend(f'<path d="{path}"/>' for path in front_paths)
    return f'<g class="logo__mark" transform="{transform}" fill="{front}">{"".join(faces)}</g>'


def grow_viewbox(box, depth, square):
    x, y, width, height = map(float, box.split())
    dx, dy = depth
    # The reference viewBoxes were rounded very tightly. Pad by a fraction
    # of a unit so their original front and wordmark curves retain their edges.
    left = math.floor((x - 0.15) * 10) / 10
    top = math.floor((y + dy - 0.15) * 10) / 10
    right = math.ceil((x + width + dx + 0.3) * 10) / 10
    bottom = math.ceil((y + height + 0.15) * 10) / 10
    new_width, new_height = right - left, bottom - top
    if square:
        side = max(new_width, new_height)
        left -= (side - new_width) / 2
        top -= (side - new_height) / 2
        new_width = new_height = side
    return " ".join(number(value) for value in (left, top, new_width, new_height))


def draw_layout(root, name, suffix, front_paths, word_paths, sides, depth):
    layers = []
    mark = group(root, "mark")
    word = group(root, "word")
    box = grow_viewbox(root.attrib["viewBox"], depth if mark is not None else (0, 0), name == MARK)
    if mark is not None:
        layers.append(draw_mark(mark.attrib["transform"], front_paths, sides, suffix))
    if word is not None:
        layers.append(outlined_group("word", word.attrib["transform"], COLOURS[suffix][3], word_paths))
    return svg(box, "\n".join(layers))


def draw_icon(front_paths, sides, depth, curves, rounded):
    bounds = [curve.bbox() for curve in curves]
    left = min(box[0] for box in bounds)
    right = max(box[1] for box in bounds) + depth[0]
    top = min(box[2] for box in bounds) + depth[1]
    bottom = max(box[3] for box in bounds)
    # Leave room for the antialiased edge inside the 40% maskable circle.
    scale = 512 * 0.63 / max(right - left, bottom - top)
    x = 256 - scale * (left + right) / 2
    y = 256 - scale * (top + bottom) / 2
    radius = ' rx="102.4"' if rounded else ""
    tile = f'<rect width="512" height="512"{radius} fill="{BLUE}"/>'
    mark = draw_mark(f"translate({x:.3f} {y:.3f}) scale({scale:.6f})", front_paths, sides, "-putih")
    return svg("0 0 512 512", f"{tile}\n{mark}")


def render(source, *, width=None, height=None):
    data = svg2png(bytestring=source.encode(), output_width=width, output_height=height)
    with Image.open(BytesIO(data)) as png:
        return png.convert("RGBA")


def write_png(image, path, *, dpi=None):
    colour_space = PngImagePlugin.PngInfo()
    colour_space.add(b"sRGB", b"\x00")
    image.save(path, optimize=True, pnginfo=colour_space, dpi=dpi)


def write_install(art, icons, favicon):
    for name, (_, widths) in LAYOUTS.items():
        for suffix in COLOURS:
            source = art[name, suffix]
            (LOGO / f"{name}{suffix}.svg").write_text(source, encoding="utf-8")
            if suffix == "-app":
                continue
            for width in widths:
                png = render(source, width=width)
                dpi = (300, 300) if width == 2560 else None
                write_png(png, LOGO / "png" / f"{name}{suffix}-{width}.png", dpi=dpi)

    (LOGO / "favicon.svg").write_text(favicon, encoding="utf-8")
    icon_sizes = (16, 32, 48)
    icon_frames = [render(favicon, width=size) for size in icon_sizes]
    icon_frames[-1].save(
        INSTALL / "favicon.ico",
        sizes=[(size, size) for size in icon_sizes],
        append_images=icon_frames[:-1],
    )

    for name, (size, rounded) in ICON_SIZES.items():
        icon = render(icons[rounded], width=size)
        write_png(icon if rounded else icon.convert("RGB"), LOGO / f"{name}.png")


def centre(sheet, image, x, y):
    sheet.alpha_composite(image, (x - image.width // 2, y - image.height // 2))


def squircle(step):
    # A squircle is a superellipse with exponent four.
    for point in range(0, 360, step):
        angle = math.radians(point)
        x, y = math.cos(angle), math.sin(angle)
        yield tuple((1 + math.copysign(abs(v) ** 0.5, v)) / 2 for v in (x, y))


def mask_icon(icon, shape):
    size = icon.width
    mask = Image.new("L", (size * 4, size * 4))
    draw = ImageDraw.Draw(mask)
    edge = mask.width - 1
    bounds = (0, 0, edge, edge)
    if shape == "circle":
        draw.ellipse(bounds, fill=255)
    elif shape == "squircle":
        contour = [(x * edge, y * edge) for x, y in squircle(1)]
        draw.polygon(contour, fill=255)
    else:
        draw.rounded_rectangle(bounds, radius=round(edge * 0.20), fill=255)
    result = icon.copy()
    result.putalpha(mask.resize(icon.size, Image.Resampling.LANCZOS))
    return result


def draw_footer(art, suffix):
    # A4 footer at 96 px/in. The mark is 5 mm and the lockup is 25 mm.
    footer = Image.new("RGBA", (794, 68), "#FFFFFF")
    ImageDraw.Draw(footer).line((72, 13, 722, 13), fill="#D1D1D6")
    for name, mm, x in ((MARK, 5, 84), (HORIZONTAL, 25, 674)):
        centre(footer, render(art[name, suffix], width=round(mm * 96 / 25.4)), x, 41)
    return footer


def draw_sheet(art, icon, favicon):
    sheet = Image.new("RGBA", (2400, 1600), "#F2F2F7")
    draw = ImageDraw.Draw(sheet)
    rows = (
        ("#FFFFFF", ""), ("#F2F2F7", ""), ("#000000", "-gelap"),
        ("#1C1C1E", "-gelap"), ("#FFFFFF", "-hitam"), (BLUE, "-putih"),
        ("#1C1C1E", "-putih"), ("#F2F2F7", "-app"),
    )
    for row, (background, suffix) in enumerate(rows):
        y = 42 + row * 106
        draw.rectangle((56, y, 2344, y + 100), fill=background)
        for name, x, height in zip(LAYOUTS, (340, 914, 1486, 2060), (60, 62, 78, 48)):
            source = art[name, suffix]
            if suffix == "-app":
                mark, separator, word = source.partition('<g class="logo__word"')
                mark = mark.replace('fill="currentColor"', f'fill="{BLUE}"')
                word = word.replace('fill="currentColor"', 'fill="#1C1C1E"')
                source = mark + separator + word
            centre(sheet, render(source, height=height), x, y + 50)

    for box in ((56, 914, 570, 1234), (586, 914, 1250, 1234), (1266, 914, 2344, 1234),
                (56, 1250, 1250, 1558), (1266, 1250, 2344, 1558)):
        draw.rectangle(box, fill="#FFFFFF")

    for x, size in zip((164, 312, 460), (16, 32, 48)):
        flat = render(favicon, width=size)
        centre(sheet, flat, x, 943)
        if size < 48:
            enlarged = flat.resize((size * 8, size * 8), Image.Resampling.NEAREST)
            # Keep the full 32 px close-up clear of the neighbouring samples.
            centre(sheet, enlarged, 158 if size == 16 else 394, 1101)

    app = render(icon, width=160)
    for x, shape in zip((698, 918, 1138), ("circle", "squircle", "rounded")):
        centre(sheet, mask_icon(app, shape), x, 1059)

    for x, size in zip((1516, 2044), (16, 24)):
        word = render(art[WORD, ""], height=size)
        centre(sheet, word, x, 950)
        centre(sheet, word.resize((word.width * 8, size * 8), Image.Resampling.NEAREST), x, 1060)

    draw.rounded_rectangle((473, 1345, 832, 1433), radius=12, fill="#F2F2F7")
    draw.rounded_rectangle((473, 1345, 832, 1397), radius=12, fill="#FFFFFF", outline="#D1D1D6")
    centre(sheet, render(art[HORIZONTAL, ""], height=30), 551, 1371)
    for y in (1365, 1371, 1377):
        draw.rounded_rectangle((798, y, 811, y + 1), radius=1, fill="#1C1C1E")

    original = draw_footer(art, "-hitam")
    copy = ImageOps.grayscale(original).filter(ImageFilter.GaussianBlur(0.55))
    copy = copy.point(lambda value: 255 if value >= 155 else 0).convert("RGBA")
    grey = ImageOps.grayscale(draw_footer(art, "")).convert("RGBA")
    for y, sample in zip((1297, 1390, 1483), (original, copy, grey)):
        draw.rectangle((1407, y - 35, 2202, y + 34), outline="#D1D1D6")
        centre(sheet, sample, 1805, y)

    write_png(sheet.convert("RGB"), MASTER / "lembar.png")


def demo_image(filename, label, *, style=""):
    return f'<img src="../install/img/logo/{filename}" alt="{label}"{style}>'


def write_demo(art, roots):
    swatches = []
    exports = []
    for background, *suffixes in SURFACES:
        dark = background in {"#000000", "#1C1C1E", BLUE}
        for suffix in suffixes:
            samples = []
            for name, (label, _) in LAYOUTS.items():
                if suffix == "-app":
                    content = art[name, suffix]
                else:
                    content = demo_image(f"{name}{suffix}.svg", f"SIGRAK, {label.lower()}")
                samples.append(f'<figure class="{name}">{content}<figcaption>{label}</figcaption></figure>')
            swatches.append(
                f'<section class="swatch{" dark" if dark else ""}" style="--surface:{background}">'
                f'<h3>{COLOUR_NAMES[suffix]} <span>{background}</span></h3>'
                f'<div class="layouts">{"".join(samples)}</div></section>'
            )

    for name, (label, widths) in LAYOUTS.items():
        for suffix in COLOURS:
            if suffix == "-app":
                continue
            dark = suffix in {"-gelap", "-putih"}
            for width in widths:
                file = f"{name}{suffix}-{width}.png"
                exports.append(
                    f'<figure class="export{" dark" if dark else ""}">'
                    f'<a href="../install/img/logo/png/{file}">'
                    f'{demo_image(f"png/{file}", f"SIGRAK, {label.lower()}")}<span>{file}</span></a></figure>'
                )

    icon_samples = "".join(
        f'<figure>{demo_image(f"{name}.png", "Ikon SIGRAK")}<figcaption>{name}.png</figcaption></figure>'
        for name in ICON_SIZES
    )
    s = parse_path(outlines(group(roots[WORD], "word"))[0]).bbox()
    s_height = s[3] - s[2]
    clearance = {}
    for name in (HORIZONTAL, STACKED):
        transform = group(roots[name], "word").attrib["transform"]
        scale = float(transform.split("scale(")[1].removesuffix(")"))
        width = float(ET.fromstring(art[name, ""]).attrib["viewBox"].split()[2])
        clearance[name] = f"{s_height * scale / width:.6f}"

    template = Template((SOURCE / "logo.html").read_text(encoding="utf-8"))
    (DEMO / "logo.html").write_text(template.substitute(
        swatches="\n".join(swatches),
        exports="\n".join(exports),
        icons=icon_samples,
        horizontal_space=clearance[HORIZONTAL],
        stacked_space=clearance[STACKED],
        squircle=",".join(f"{x:.2%} {y:.2%}" for x, y in squircle(5)),
    ), encoding="utf-8")
    # Other batches can add their own links without this builder resetting them.
    index = DEMO / "index.html"
    link = '  <li><a href="logo.html">Logo SIGRAK</a></li>'
    page = index.read_text(encoding="utf-8") if index.exists() else """<!doctype html>
<html lang="id">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Pratinjau aset SIGRAK</title>
<h1>Pratinjau aset SIGRAK</h1>
<ul>
</ul>
</html>
"""
    if 'href="logo.html"' not in page:
        index.write_text(page.replace("</ul>", f"{link}\n</ul>", 1), encoding="utf-8")


def main():
    for folder in (LOGO / "png", MASTER, DEMO):
        folder.mkdir(parents=True, exist_ok=True)

    roots = {name: load_reference(name) for name in LAYOUTS}
    front_paths = outlines(group(roots[MARK], "mark"))
    word_paths = outlines(group(roots[WORD], "word"))
    sides, depth, curves = extrusion(front_paths)
    art = {
        (name, suffix): draw_layout(root, name, suffix, front_paths, word_paths, sides, depth)
        for name, root in roots.items()
        for suffix in COLOURS
    }
    icons = {rounded: draw_icon(front_paths, sides, depth, curves, rounded) for rounded in (True, False)}

    # The reference is already drawn on a 16-unit grid: its rounded strokes
    # have end centres at (3, 7), (7, 9), (10, 12) and (13, 3).
    favicon = (REFERENCE / "sigrak-favicon.svg").read_text(encoding="utf-8")
    write_install(art, icons, favicon)
    for name in LAYOUTS:
        (MASTER / f"{name}.svg").write_text(art[name, ""], encoding="utf-8")
    (MASTER / "ikon.svg").write_text(icons[True], encoding="utf-8")
    (MASTER / "ikon-maskable.svg").write_text(icons[False], encoding="utf-8")
    draw_sheet(art, icons[False], favicon)
    write_demo(art, roots)
    print("Built the Direction C SVG masters, install files, presentation sheet and demo.")


if __name__ == "__main__":
    main()
