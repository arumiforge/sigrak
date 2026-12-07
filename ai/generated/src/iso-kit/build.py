"""Draw the reusable props, cast and cast sheet for brief 010."""

from contextlib import contextmanager
from dataclasses import dataclass
from html import escape
from math import cos, hypot, pi, sin
from pathlib import Path
import sys
from xml.etree import ElementTree

GENERATED = Path(__file__).resolve().parents[2]
KIT = GENERATED / "kit"
sys.path.insert(0, str(KIT))

from iso import (Part, bounds_of, box, coords, group, iso, number, palette, polygon, tight_view_box,
                 write_sample, write_svg)


WHITE = "chalk-white"
PAPER = "paper-cream"
SAND = "sand"
RED = "terracotta"
GREEN = "sage"
WOOD = "wood-brown"
INK = "soft-ink-blue"
HAIR = palette["hair"]
DETAIL = palette["detail"]


class Drawing:
    """Local coordinates are across, forward, and height above the anchor."""

    def __init__(self, facing):
        self.left = facing == "kiri"
        self.parts = []

    def point(self, s, f, z):
        return iso(s, f, z) if self.left else iso(f, s, z)

    def colour(self, material, surface):
        tones = palette[material] if isinstance(material, str) else material
        if surface == "top":
            return tones[0]
        if (surface == "front") == self.left:
            return tones[1]
        return tones[2]

    def block(self, s, f, z, width, depth, height, material):
        if self.left:
            args = s, f, z, width, depth, height
        else:
            args = f, s, z, depth, width, height
        self.parts.extend(box(*args, material))

    def face(self, points, material, surface="top"):
        self.parts.append(polygon((self.point(*point) for point in points),
                                  self.colour(material, surface)))

    def front(self, s, f, z, width, height, fill):
        points = ((s, f, z), (s + width, f, z), (s + width, f, z + height), (s, f, z + height))
        self.parts.append(polygon((self.point(*point) for point in points), fill))

    def oval(self, center, rx, ry, fill):
        x, y = center
        self.parts.append(Part(f'<ellipse cx="{number(x)}" cy="{number(y)}" rx="{number(rx)}" '
                               f'ry="{number(ry)}" fill="{fill}"/>',
                               (x - rx, y - ry, x + rx, y + ry)))

    def curve(self, center, commands, fill):
        """Draw a small organic form in screen space, facing towards the scene."""
        cx, cy = center
        direction = 1 if self.left else -1
        path, points = [], []
        for command, *offsets in commands:
            vertices = [(cx + direction * x, cy + y) for x, y in offsets]
            path.append(command + " ".join(coords(point) for point in vertices))
            if command == "Q":
                start, control, end = points[-1], *vertices
                for a, b, c in zip(start, control, end):
                    curvature = a - 2 * b + c
                    if curvature:
                        t = (a - b) / curvature
                        if 0 < t < 1:
                            points.append(tuple((1 - t) ** 2 * v + 2 * (1 - t) * t * w + t ** 2 * u
                                                for v, w, u in zip(start, control, end)))
            points.append(vertices[-1])
        self.parts.append(Part(f'<path fill="{fill}" d="{"".join(path)}Z"/>', bounds_of(points)))

    @contextmanager
    def named(self, name):
        start = len(self.parts)
        yield
        self.parts[start:] = [group(self.parts[start:], name)]

    def tube(self, start, end, width, fill, rounded=True):
        """A round-ended limb or fitting between two points on the grid."""
        a, b = self.point(*start), self.point(*end)
        radius = width * 8
        dx, dy = b[0] - a[0], b[1] - a[1]
        length = hypot(dx, dy)
        if length:
            nx, ny = -dy * radius / length, dx * radius / length
            self.parts.append(polygon(((a[0] + nx, a[1] + ny), (b[0] + nx, b[1] + ny),
                                       (b[0] - nx, b[1] - ny), (a[0] - nx, a[1] - ny)), fill))
        if rounded:
            self.oval(a, radius, radius, fill)
            self.oval(b, radius, radius, fill)

    def cylinder(self, s, f, z, radius, height, material, top_radius=None):
        upper_radius = radius if top_radius is None else top_radius
        cx, cy = self.point(s, f, z)
        rx, ry = radius * 16 * (3 / 2) ** 0.5, radius * 16 / 2 ** 0.5
        top_rx = upper_radius * 16 * (3 / 2) ** 0.5
        top_ry = upper_radius * 16 / 2 ** 0.5
        top_y = cy - height * 16
        # Two halves of the visible curved wall meet at the nearest point.
        for angle, surface in ((0, "right"), (pi / 2, "left")):
            section = [angle + step * pi / 24 for step in range(13)]
            points = [(cx + top_rx * cos(a), top_y + top_ry * sin(a)) for a in section]
            points += [(cx + rx * cos(a), cy + ry * sin(a)) for a in reversed(section)]
            tone = palette[material][2 if surface == "right" else 1]
            self.parts.append(polygon(points, tone))
        self.oval((cx, top_y), top_rx, top_ry, palette[material][0])

    def save(self, path):
        write_svg(path, tight_view_box(self.parts), self.parts)


def desk(d, teacher=False):
    width = 7.2 if teacher else 7.8
    depth = 3.5 if teacher else 2.9
    s, f = -width / 2, -depth / 2
    for across, forward in ((s, f), (-s - 0.42, f), (s, -f - 0.42), (-s - 0.42, -f - 0.42)):
        d.block(across + 0.14, forward + 0.12, 0, 0.42, 0.42, 4.63, WOOD)
    d.block(s + 0.1, -f - 0.42, 3.9 if teacher else 4.06, width - 0.2, 0.27,
            0.67 if teacher else 0.43, WOOD)
    if teacher:
        d.block(s + 0.35, f + 0.28, 2.68, 2.25, depth - 0.56, 1.9, SAND)
        for z in (3.01, 3.85):
            d.block(s + 1.11, -f - 0.28, z, 0.56, 0.15, 0.15, WOOD)
    else:
        d.block(s + 0.44, f + 0.25, 3.48, width - 0.88, depth - 0.5, 0.22, SAND)
        for across in (s + 0.44, -0.08, -s - 0.61):
            d.block(across, f + 0.25, 3.7, 0.17, depth - 0.5, 0.86, WOOD)
    d.block(s, f, 4.64, width, depth, 0.36, WOOD)


def chair(d):
    for s, f in ((-0.98, -0.85), (0.68, -0.85), (-0.98, 0.63), (0.68, 0.63)):
        d.block(s, f, 0, 0.3, 0.3, 5.85 if f < 0 else 2.79, WOOD)
    d.block(-1.12, -0.98, 2.76, 2.24, 2.05, 0.24, WOOD)
    d.block(-1.08, -0.9, 4.92, 2.16, 0.26, 0.92, WOOD)
    d.block(-0.98, -0.83, 1.1, 1.96, 0.25, 0.22, WOOD)


def board(d, cork=False):
    w, h = (5.8, 4) if cork else (9, 4.9)
    d.block(-w / 2, -0.2, 0, w, 0.4, h, WOOD if cork else INK)
    d.front(-w / 2 + 0.18, 0.205, 0.19, w - 0.36, h - 0.38,
            palette[SAND if cork else WHITE][0])
    if cork:
        d.front(-1.95, 0.21, 0.86, 1.18, 1.95, palette[PAPER][0])
        d.front(-0.32, 0.21, 1.81, 1.42, 1.25, palette[WHITE][0])
        d.front(1.46, 0.21, 0.53, 0.78, 1.2, palette[GREEN][0])
        for s, z in ((-1.44, 2.63), (0.29, 2.89), (1.77, 1.55)):
            d.oval(d.point(s, 0.23, z), 1.5, 1.5, palette[RED][1])
    else:
        for s, z, w, h in ((-3.48, 3.35, 2.45, 0.32), (-3.48, 2.72, 1.6, 0.18),
                           (-3.48, 2.25, 2, 0.18), (0.11, 1.24, 0.89, 1.47),
                           (1.22, 1.24, 0.89, 2.06), (2.33, 1.24, 0.89, 2.58)):
            d.front(s, 0.21, z, w, h, palette[GREEN][1 if s >= 0 else 2])
        d.block(-3.88, 0.2, 0, 7.76, 0.36, 0.14, INK)
        d.block(2.7, 0.29, 0.14, 0.66, 0.15, 0.11, RED)


def louvers(d):
    d.block(-3.38, -0.23, 0, 6.76, 0.46, 4.78, WOOD)
    for s in (-3.11, 0.13):
        d.front(s, 0.235, 0.25, 2.98, 4.28, palette[INK][2])
        for index in range(6):
            z = 0.43 + index * 0.66
            d.face(((s, 0.24, z + 0.42), (s + 2.98, 0.24, z + 0.42),
                    (s + 2.98, 0.46, z), (s, 0.46, z)), INK)
            d.front(s, 0.46, z - 0.06, 2.98, 0.08, palette[INK][1])
    d.block(-3.53, -0.28, 0, 7.06, 0.79, 0.19, WOOD)


def door(d, closed=False):
    d.block(-2.47, -0.31, 0, 0.39, 0.62, 12.62, WOOD)
    d.block(2.08, -0.31, 0, 0.39, 0.62, 12.62, WOOD)
    d.block(-2.47, -0.31, 12.6, 4.94, 0.62, 0.4, WOOD)
    d.block(-2.18, -0.34, 0, 4.36, 0.77, 0.19, SAND)
    if closed:
        d.block(-2.07, -0.16, 0.19, 4.14, 0.37, 12.3, WOOD)
        for z, height in ((1.35, 3.68), (6.02, 5.22)):
            d.front(-1.65, 0.212, z, 3.3, height, palette[WOOD][0])
        d.block(1.15, 0.21, 5.31, 0.57, 0.21, 0.16, SAND)
    else:
        d.block(-2.07, 0.24, 0.19, 0.31, 4.14, 12.3, WOOD)
        for z, height in ((1.35, 3.68), (6.02, 5.22)):
            d.face(((-1.76, 0.64, z), (-1.76, 3.98, z), (-1.76, 3.98, z + height),
                    (-1.76, 0.64, z + height)), WOOD)
        d.block(-1.76, 3.45, 5.31, 0.24, 0.56, 0.16, SAND)


def shelf(d, shoes=False):
    width, height, depth = (5.8, 3.1, 1.83) if shoes else (5.2, 7.4, 1.8)
    left, back = -width / 2, -depth / 2
    d.block(left, back, 0.15, width, 0.19, height - 0.15, WOOD)
    d.block(left, back, 0, 0.23, depth, height, WOOD)
    count = 2 if shoes else 3
    for index in range(count):
        z = 0.24 + index * (height - 0.24) / count
        d.block(left, back, z, width, depth, 0.2, WOOD)
        if shoes:
            for s, colour in ((-2.1, INK), (-1.54, INK), (0.58, SAND), (1.14, SAND)):
                d.block(s, -0.38, z + 0.2, 0.4, 0.88, 0.19, colour)
                d.block(s, -0.38, z + 0.39, 0.4, 0.46, 0.22, colour)
        else:
            for j, colour in enumerate((RED, GREEN, PAPER, INK)):
                d.block(left + 0.48 + j * 0.47, -0.48, z + 0.2, 0.39, 0.94,
                        (1.4, 1.65, 1.26, 1.53)[(j + index) % 4], colour)
            d.block(0.41, -0.48, z + 0.2, 1.35, 1.05, 0.24, PAPER)
            d.block(0.49, -0.48, z + 0.44, 1.17, 0.95, 0.27, GREEN)
    d.block(width / 2 - 0.23, back, 0, 0.23, depth, height, WOOD)
    d.block(left, back, height - 0.24, width, depth, 0.24, WOOD)


def cabinet(d):
    d.block(-1.73, -0.86, 0, 3.46, 1.72, 6.9, GREEN)
    for z in (0.38, 2.52, 4.66):
        d.block(-1.48, 0.86, z, 2.96, 0.14, 1.85, GREEN)
        d.block(-0.44, 1, z + 1.14, 0.88, 0.21, 0.14, INK)
        d.front(-0.22, 1.01, z + 0.56, 0.44, 0.25, palette[WHITE][0])


def plant(d):
    d.cylinder(0, 0, 0, 0.67, 1.26, RED, 0.88)
    d.oval(d.point(0, 0, 1.27), 13.7, 8.1, palette[WOOD][2])
    for s, f, z, lean in ((-0.38, -0.12, 2.85, -1), (0.47, -0.32, 3.14, 1),
                           (0, 0.21, 3.61, 1), (-0.26, 0.5, 2.48, -1),
                           (0.52, 0.42, 2.43, 1)):
        d.tube((0, 0, 1.27), (s, f, z), 0.08, palette[GREEN][2])
        d.curve(d.point(s, f, z), (
            ("M", (0, 4)), ("Q", (-12 * lean, -1), (-15 * lean, -12)),
            ("Q", (-1 * lean, -12), (5 * lean, -3)), ("Q", (6 * lean, 2), (0, 4))),
            palette[GREEN][0 if f < 0 else 1])


def fan(d):
    d.cylinder(0, 0, 1.25, 0.44, 0.51, INK)
    d.cylinder(0, 0, 0.61, 0.1, 0.68, INK)
    for i in range(3):
        angle = i * 2 * pi / 3
        c, s = cos(angle), sin(angle)
        blade = ((0.4, -0.13), (2.91, -0.34), (3.25, -0.11), (3.07, 0.35), (0.45, 0.16))
        outline = tuple((x * c - y * s, x * s + y * c) for x, y in blade)
        d.face(tuple((x, y, 0.39) for x, y in outline), PAPER, "side")
        d.face(tuple((x, y, 0.47) for x, y in outline), PAPER)
    d.cylinder(0, 0, 0.2, 0.51, 0.35, INK, 0.63)
    d.cylinder(0, 0, 0, 0.32, 0.22, WHITE, 0.42)


def bag(d):
    d.block(-0.61, -0.38, 0.1, 1.22, 0.7, 1.35, INK)
    d.block(-0.79, -0.3, 0, 1.58, 0.91, 1.42, INK)
    d.block(-0.68, -0.24, 1.41, 1.36, 0.78, 0.32, INK)
    d.block(-0.56, 0.61, 0.14, 1.12, 0.26, 0.64, INK)
    d.front(-0.4, 0.88, 0.57, 0.79, 0.08, palette[WHITE][1])
    d.tube((-0.25, 0.04, 1.74), (-0.15, 0.04, 1.96), 0.1, palette[INK][2])
    d.tube((-0.15, 0.04, 1.96), (0.16, 0.04, 1.96), 0.1, palette[INK][2])
    d.tube((0.16, 0.04, 1.96), (0.25, 0.04, 1.74), 0.1, palette[INK][2])


def book(d, s=0, f=0, z=0):
    d.block(s - 1.02, f - 0.66, z, 2.04, 1.32, 0.08, RED)
    d.block(s - 0.98, f - 0.61, z + 0.08, 1.92, 1.23, 0.21, WHITE)
    d.block(s - 1.02, f - 0.66, z + 0.29, 2.04, 1.32, 0.09, RED)
    with d.named("book-spine"):
        d.block(s + 0.84, f - 0.66, z, 0.18, 1.32, 0.38, RED)


def open_book(d):
    d.block(-1.35, -0.88, 0, 2.7, 1.76, 0.1, RED)
    for start, end, low, high in ((-1.29, 0, 0.25, 0.36), (0, 1.29, 0.36, 0.25)):
        d.front(start, 0.82, 0.1, end - start, 0.15, palette[WHITE][1 if d.left else 2])
        d.face(((start, 0.82, 0.25), (end, 0.82, 0.25), (end, 0.82, high),
                (start, 0.82, low)), WHITE, "front")
        d.face(((start, -0.82, low), (end, -0.82, high), (end, 0.82, high),
                (start, 0.82, low)), WHITE)
        for f, width in ((-0.48, 0.79), (-0.18, 0.85), (0.12, 0.62), (0.42, 0.76)):
            a, b = start + 0.19, start + 0.19 + width
            z1 = low + (high - low) * (a - start) / (end - start) + 0.01
            z2 = low + (high - low) * (b - start) / (end - start) + 0.01
            d.face(((a, f, z1), (b, f, z2), (b, f + 0.06, z2), (a, f + 0.06, z1)), PAPER, "side")


def folder(d):
    d.block(-1.42, -0.98, 0, 2.84, 1.96, 0.09, RED)
    d.block(-1.29, -0.93, 0.09, 2.58, 1.91, 0.16, WHITE)
    d.block(-1.42, -0.98, 0.25, 2.84, 1.81, 0.1, RED)
    d.block(-1.24, 0.83, 0.25, 0.78, 0.24, 0.1, RED)


def papers(d):
    for i, offset in enumerate((0, 0.04, -0.03, 0.07, -0.06, -0.02)):
        d.block(-1.32 + offset, -0.93 - offset, i * 0.11, 2.64, 1.86, 0.104, WHITE)
    d.face(((-0.91, -0.44, 0.66), (0.7, -0.44, 0.66), (0.7, -0.34, 0.66),
            (-0.91, -0.34, 0.66)), PAPER, "side")


def phone(d, s=0, f=0, z=0, upright=False):
    if upright:
        d.block(s - 0.39, f - 0.13, z, 0.78, 0.26, 1.49, INK)
        d.front(s - 0.31, f + 0.135, z + 0.15, 0.62, 1.14, palette[WHITE][0])
        d.front(s - 0.22, f + 0.14, z + 0.89, 0.44, 0.21, palette[GREEN][0])
        d.front(s - 0.22, f + 0.14, z + 0.47, 0.44, 0.09, palette[INK][0])
    else:
        d.block(s - 0.4, f - 0.78, z, 0.8, 1.56, 0.19, INK)
        d.block(s - 0.31, f - 0.63, z + 0.19, 0.62, 1.24, 0.025, WHITE)
        d.block(s - 0.2, f - 0.52, z + 0.215, 0.4, 0.22, 0.019, GREEN)


def laptop(d):
    d.block(-1.51, -0.9, 0, 3.02, 1.8, 0.17, INK)
    for f in (-0.54, -0.36, -0.18):
        d.block(-1.18, f, 0.17, 2.36, 0.09, 0.027, WHITE)
    d.block(-0.57, 0.23, 0.17, 1.14, 0.36, 0.026, WHITE)
    d.block(-1.49, -0.94, 0.17, 2.98, 0.19, 1.9, INK)
    d.front(-1.35, -0.745, 0.32, 2.7, 1.61, palette[WHITE][0])
    for s, height in ((-0.91, 0.68), (-0.26, 0.91), (0.39, 1.14)):
        d.front(s, -0.74, 0.55, 0.48, height, palette[GREEN][1])


def tea(d):
    d.tube((0.46, 0, 0.47), (0.83, 0, 0.78), 0.12, palette[SAND][1])
    d.tube((0.83, 0, 0.78), (0.78, 0, 1.15), 0.12, palette[SAND][0])
    d.tube((0.78, 0, 1.15), (0.47, 0, 1.24), 0.12, palette[SAND][0])
    d.cylinder(0, 0, 0, 0.44, 1.42, SAND, 0.53)
    d.oval(d.point(0, 0, 1.43), 8.4, 4.9, palette[WOOD][1])


def thermos(d):
    d.block(-0.8, -0.18, 0.75, 0.23, 0.36, 1.44, GREEN)
    d.block(-0.76, -0.18, 1.92, 0.45, 0.36, 0.26, GREEN)
    d.block(-0.76, -0.18, 0.75, 0.45, 0.36, 0.24, GREEN)
    d.cylinder(0, 0, 0, 0.51, 2.18, GREEN, 0.56)
    d.cylinder(0, 0, 2.18, 0.56, 0.34, WHITE, 0.42)
    d.cylinder(0, 0, 2.52, 0.4, 0.18, GREEN)


def cake_box(d):
    d.block(-1.16, -0.83, 0, 2.32, 1.66, 0.62, PAPER)
    d.block(-1.22, -0.89, 0.61, 2.44, 1.78, 0.21, RED)
    d.block(-0.69, -0.44, 0.82, 1.38, 0.88, 0.028, WHITE)


def pencil(d):
    d.block(-1.1, -0.08, 0.025, 2.05, 0.16, 0.16, SAND)
    d.block(-1.29, -0.08, 0.025, 0.22, 0.16, 0.16, RED)
    d.face(((0.95, -0.08, 0.185), (0.95, 0.08, 0.185), (1.23, 0, 0.103)), PAPER)
    d.face(((0.95, 0.08, 0.185), (0.95, 0.08, 0.025), (1.23, 0, 0.103)), WOOD, "front")
    d.face(((1.14, -0.027, 0.129), (1.14, 0.027, 0.129), (1.27, 0, 0.103)), INK, "side")


def pencil_cup(d):
    d.cylinder(0, 0, 0, 0.49, 1.26, RED, 0.54)
    d.oval(d.point(0, 0, 1.27), 8.6, 4.9, palette[RED][2])
    for start, end, colour in (((-0.15, -0.13, 1.22), (-0.36, -0.2, 2.44), SAND),
                               ((0.1, -0.12, 1.22), (0.19, -0.23, 2.25), INK),
                               ((0.14, 0.08, 1.22), (0.34, 0.19, 2.57), GREEN)):
        d.tube(start, end, 0.13, palette[colour][1])


def magnifier(d):
    with d.named("handle"):
        d.tube((0.27, 0.29, 0.2), (1.19, 0.88, 0.2), 0.29, palette[WOOD][1])
    d.cylinder(-0.35, -0.3, 0, 0.67, 0.17, INK)
    d.oval(d.point(-0.35, -0.3, 0.18), 10.4, 6, palette[WHITE][1])
    d.oval(d.point(-0.49, -0.42, 0.19), 3.9, 1.5, palette[WHITE][0])


def bell(d):
    d.cylinder(0, 0, 0, 0.77, 0.17, SAND)
    d.cylinder(0, 0, 0.17, 0.73, 0.36, SAND, 0.54)
    d.cylinder(0, 0, 0.53, 0.54, 0.44, SAND, 0.36)
    d.cylinder(0, 0, 0.97, 0.13, 0.16, WOOD)
    d.cylinder(0, 0, 1.13, 0.22, 0.16, WOOD)


def card_box(d):
    d.block(-0.93, -1.06, 0, 1.86, 2.12, 0.19, WOOD)
    d.block(-0.93, -1.06, 0.19, 1.86, 0.15, 0.73, WOOD)
    d.block(-0.93, -0.91, 0.19, 0.15, 1.9, 0.73, WOOD)
    for index, colour in enumerate((WHITE, PAPER, RED, WHITE, PAPER, WHITE)):
        z = 1.39 if colour == RED else 1.13
        f = -0.79 + index * 0.29
        if colour == RED:
            with d.named("divider"):
                d.block(-0.73, f, 0.19, 1.46, 0.1, z - 0.19, colour)
                d.block(-0.69, f, z, 0.42, 0.1, 0.22, RED)
        else:
            d.block(-0.73, f, 0.19, 1.46, 0.1, z - 0.19, colour)
    d.block(0.78, -0.91, 0.19, 0.15, 1.9, 0.73, WOOD)
    d.block(-0.93, 0.91, 0.19, 1.86, 0.15, 0.73, WOOD)


def flag(d):
    d.cylinder(0, 0, 0, 0.46, 0.16, SAND)
    d.cylinder(0, 0, 0.16, 0.08, 4.31, WOOD)
    for z, colour in ((3.21, WHITE), (3.81, RED)):
        d.face(((0.1, 0, z), (0.89, 0, z), (1.71, 0.12, z - 0.07),
                (1.71, 0.12, z + 0.53), (0.89, 0, z + 0.6), (0.1, 0, z + 0.6)), colour, "front")
    d.cylinder(0, 0, 4.45, 0.14, 0.14, WOOD)


def taps(d):
    d.block(-3.22, -0.55, 0, 6.44, 1.88, 0.24, WHITE)
    d.block(-3.22, -0.55, 0.24, 6.44, 0.55, 2.6, WHITE)
    for s in (-2.05, 0, 2.05):
        d.tube((s, 0.03, 1.87), (s, 0.42, 1.87), 0.18, palette[INK][1])
        d.tube((s, 0.42, 1.87), (s, 0.57, 1.64), 0.18, palette[INK][1])
        d.block(s - 0.16, 0.23, 1.93, 0.32, 0.16, 0.11, INK)
        d.block(s - 0.69, 0.29, 0.24, 1.38, 0.81, 0.12, GREEN)
    d.block(-3.22, 1.16, 0.24, 6.44, 0.17, 0.17, WHITE)


def prayer_room(d):
    d.block(-3.7, -2.55, 0, 7.4, 5.1, 0.34, SAND)
    d.block(-3.4, -2.3, 0.34, 6.8, 4.6, 4.3, WHITE)
    d.block(-3.44, -2.34, 0.34, 6.88, 4.68, 0.74, GREEN)
    d.front(-1.16, 2.35, 0.72, 2.32, 3.48, palette[WOOD][2])
    d.front(-0.91, 2.36, 0.72, 0.81, 3.22, palette[WOOD][0])
    d.front(0.1, 2.36, 0.72, 0.81, 3.22, palette[WOOD][1])
    for s in (-2.97, 1.74):
        d.front(s, 2.36, 2.09, 1.23, 1.65, palette[INK][2])
        d.front(s + 0.14, 2.37, 2.24, 0.95, 1.37, palette[INK][0])
    for z, width, depth in ((4.58, 7.62, 5.37), (5.01, 6.9, 4.63), (5.48, 5.6, 3.42)):
        d.block(-width / 2, -depth / 2, z, width, depth, 0.42 if z < 5.48 else 0.35, RED)
    d.face(((-2.8, -1.71, 5.82), (2.8, -1.71, 5.82), (1.78, 0, 7.1),
            (-1.78, 0, 7.1)), RED)
    d.face(((-2.8, 1.71, 5.82), (2.8, 1.71, 5.82), (1.78, 0, 7.1),
            (-1.78, 0, 7.1)), RED, "front")
    d.face(((2.8, -1.71, 5.82), (2.8, 1.71, 5.82), (1.78, 0, 7.1)), RED, "side")
    d.block(-1.24, 2.35, 0, 2.48, 0.73, 0.31, PAPER)


def tree(d):
    d.cylinder(0, 0, 0, 0.58, 0.38, WOOD, 0.42)
    d.cylinder(0, 0, 0.38, 0.42, 4.68, WOOD, 0.31)
    for end in ((-1.19, -0.49, 5.45), (1.2, 0.22, 5.97), (-0.42, 1.18, 5.24)):
        d.tube((0, 0, 2.93), end, 0.34, palette[WOOD][1])
    for s, f, z, rx, ry in ((-1.44, -1.08, 5.98, 30, 24), (0.95, -1.33, 6.68, 35, 30),
                            (-0.64, 0.42, 7.91, 36, 30), (1.42, 0.71, 5.97, 34, 25),
                            (-1.25, 0.96, 5.43, 33, 26), (0.21, 0.26, 6.78, 42, 26)):
        center = d.point(s, f, z)
        d.oval(center, rx, ry, d.colour(GREEN, "front"))
        d.oval((center[0] - rx * 0.13, center[1] - ry * 0.22),
               rx * 0.83, ry * 0.72, palette[GREEN][0])


def cap(d, f=0, z=0, scale=0.76):
    """Oval peci with the anchor in the centre of the brim plane."""
    center = d.point(0, f, z)
    rx, ry, height = 11.4 * scale, 5.8 * scale, 8 * scale
    d.curve(center, (
        ("M", (-rx, -height)), ("L", (-rx, 0)), ("Q", (-rx, ry), (0, ry)),
        ("Q", (rx, ry), (rx, 0)), ("L", (rx, -height)),
    ), HAIR)
    d.oval((center[0], center[1] - height), rx, ry, DETAIL)


def wheel(d, s, f, z, radius):
    center = d.point(s, f, z)
    for ratio, fill in ((1, d.colour(INK, "side")), (0.81, palette[INK][0]),
                        (0.66, palette[WHITE][2])):
        # Project four Bézier quarters of the wheel in its forward/vertical plane.
        r = radius * ratio
        k = r * (4 / 3 * (2 ** 0.5 - 1))
        start = d.point(s, f + r, z)
        quarters = (((r, k), (k, r), (0, r)), ((-k, r), (-r, k), (-r, 0)),
                    ((-r, -k), (-k, -r), (0, -r)), ((k, -r), (r, -k), (r, 0)))
        curves = [tuple(d.point(s, f + u, z + v) for u, v in quarter) for quarter in quarters]
        data = "M" + coords(start) + "".join("C" + " ".join(map(coords, curve)) for curve in curves)
        rx, ry = r * 16 * cos(pi / 6), r * hypot(16, 8)
        cx, cy = center
        d.parts.append(Part(f'<path fill="{fill}" d="{data}Z"/>', (cx - rx, cy - ry, cx + rx, cy + ry)))
    if radius > 1:
        for angle in (0, pi / 3, 2 * pi / 3):
            u, v = radius * 0.66 * cos(angle), radius * 0.66 * sin(angle)
            d.tube((s, f - u, z - v), (s, f + u, z + v), 0.045, palette[INK][0], rounded=False)
    d.oval(center, 2.2, 2.2, palette[INK][2])


def wheelchair(d, occupant=None, after_wheels=None):
    wheel(d, -0.97, -0.25, 1.41, 1.41)
    wheel(d, -0.76, 1.03, 0.35, 0.35)
    d.block(-0.81, -0.86, 2.36, 1.62, 0.29, 1.07, INK)
    d.block(-0.8, -0.59, 2.16, 1.6, 1.29, 0.22, INK)
    d.block(-0.68, 0.69, 0.37, 1.36, 0.75, 0.12, INK)
    if occupant:
        occupant()
    for start, end in (((0.84, -0.73, 2.3), (0.84, 0.65, 2.3)),
                       ((0.84, 0.65, 2.3), (0.77, 1.05, 0.38)),
                       ((0.84, -0.76, 2.3), (0.84, -1.06, 3.57))):
        d.tube(start, end, 0.12, palette[INK][0])
    d.block(0.77, -0.57, 2.65, 0.15, 0.99, 0.12, INK)
    wheel(d, 0.97, -0.25, 1.41, 1.41)
    wheel(d, 0.76, 1.03, 0.35, 0.35)
    if after_wheels:
        after_wheels()


PROPS = {
    "meja-murid": desk, "meja-guru": lambda d: desk(d, teacher=True), "kursi": chair,
    "papan-tulis": board, "jendela-nako": louvers, "pintu": door,
    "pintu-tutup": lambda d: door(d, closed=True), "rak-buku": shelf, "lemari-arsip": cabinet,
    "tanaman": plant, "kipas-angin": fan, "papan-gabus": lambda d: board(d, cork=True),
    "rak-sepatu": lambda d: shelf(d, shoes=True), "tas-sekolah": bag, "buku": book,
    "buku-terbuka": open_book, "map": folder, "tumpukan-kertas": papers, "ponsel": phone,
    "laptop": laptop, "gelas-teh": tea, "termos": thermos, "kotak-kue": cake_box,
    "tempat-pensil": pencil_cup, "kaca-pembesar": magnifier, "lonceng": bell,
    "kotak-kartu": card_box, "pensil": pencil, "bendera": flag, "keran-wudu": taps,
    "mushola": prayer_room, "pohon": tree, "peci-murid": cap, "kursi-roda": wheelchair,
}
FACINGS = ("kiri", "kanan")
SYMMETRIC_PROPS = {"lonceng", "peci-murid"}


def build_props():
    for name, draw in PROPS.items():
        for facing in FACINGS[:1] if name in SYMMETRIC_PROPS else FACINGS:
            drawing = Drawing(facing)
            draw(drawing)
            suffix = "" if name in SYMMETRIC_PROPS else f"-{facing}"
            drawing.save(KIT / "props" / f"{name}{suffix}.svg")


@dataclass(frozen=True)
class Person:
    skin: int
    hair: str
    shirt: str
    bottoms: str
    pupil: bool = False
    batik: str = ""
    accessory: str = ""
    skirt: bool = False


CAST = {
    "guru-a": Person(2, "white-hijab", SAND, SAND, accessory="glasses", skirt=True),
    "guru-b": Person(4, "curl", RED, INK, batik=PAPER, accessory="lanyard"),
    "guru-c": Person(2, "bun", WOOD, INK, batik=PAPER, skirt=True),
    "guru-d": Person(1, "peci", GREEN, SAND),
    "guru-e": Person(3, "olive-hijab", GREEN, SAND, skirt=True),
    "kepsek": Person(0, "grey", INK, INK, batik=RED),
    "murid-1": Person(2, "white-hijab", WHITE, RED, pupil=True, skirt=True),
    "murid-2": Person(1, "crop", WHITE, RED, pupil=True),
    "murid-3": Person(4, "ponytail", WHITE, RED, pupil=True, skirt=True),
    "murid-4": Person(3, "curl", WHITE, RED, pupil=True),
    "murid-5": Person(0, "crop", WHITE, RED, pupil=True, accessory="hearing"),
    "murid-6": Person(3, "white-hijab", WHITE, RED, pupil=True),
    "operator": Person(1, "crop", GREEN, INK, accessory="accent-lanyard"),
    "pengawas": Person(2, "peci", SAND, WOOD, batik=RED),
}
POSES = ("berdiri", "duduk", "menunjuk", "ponsel")
CHAIR_POSES = ("kursi-roda", "kursi-roda-jalan", "ponsel")


def head(d, person, z, scale, f=0):
    center = d.point(0, f, z)
    lit, shade = palette["skin"][person.skin]
    side_tone = shade if d.left else lit

    def form(fill, *commands):
        scaled = [(command, *((x * scale, y * scale) for x, y in points))
                  for command, *points in commands]
        d.curve(center, scaled, fill)

    def spot(x, y, rx, ry, fill):
        cx, cy = center
        cx += x * scale * (1 if d.left else -1)
        d.oval((cx, cy + y * scale), rx * scale, ry * scale, fill)

    hijab = person.hair.endswith("hijab")
    hood = WHITE if person.hair == "white-hijab" else GREEN
    if hijab:
        form(d.colour(hood, "side"),
             ("M", (-11, -12)), ("Q", (-18, 1), (-12, 18)),
             ("Q", (-13, 23), (-19, 25)), ("Q", (-6, 32), (15, 19)),
             ("Q", (20, 7), (13, -11)), ("Q", (7, -20), (-3, -17)),
             ("Q", (-8, -16), (-11, -12)))
    else:
        d.tube((0, f, z - scale * 1.27), (0, f, z - scale * 0.66), 0.52 * scale, shade)

    form(lit,
         ("M", (-11, -8)), ("Q", (-14, 0), (-11, 8)), ("Q", (-9, 14), (-4, 15)),
         ("Q", (2, 15), (8, 8)), ("Q", (13, 2), (9, -7)),
         ("Q", (5, -13), (-1, -13)), ("Q", (-8, -13), (-11, -8)))
    if d.left:
        form(shade,
             ("M", (-4, 15)), ("Q", (4, 15), (9, 7)), ("Q", (13, 2), (9, -7)),
             ("Q", (5, -13), (0, -13)), ("Q", (5, -6), (4, 2)),
             ("Q", (3, 9), (-4, 15)))

    if hijab:
        top = palette[hood][0 if hood == WHITE else 1]
        form(top,
             ("M", (-13, -4)), ("Q", (-13, -15), (-4, -18)), ("Q", (8, -21), (14, -9)),
             ("Q", (19, 1), (14, 14)), ("Q", (10, 21), (-4, 23)),
             ("Q", (-10, 23), (-13, 20)), ("Q", (-3, 18), (1, 11)),
             ("Q", (5, 6), (4, -2)), ("Q", (4, -9), (0, -11)),
             ("Q", (-8, -13), (-13, -4)))
    elif person.hair == "peci":
        form(HAIR, ("M", (-10, -8)), ("Q", (-1, -13), (10, -9)),
             ("Q", (14, -5), (10, 4)), ("L", (7, 7)),
             ("Q", (8, 1), (5, -5)), ("Q", (-2, -6), (-10, -8)))
        spot(7.3, 3.6, 2.45, 3, side_tone)
        cap(d, f=f, z=z + 0.56 * scale, scale=scale)
    else:
        colour = palette["grey-hair"] if person.hair == "grey" else HAIR
        if person.hair in {"bun", "ponytail"}:
            spot(11, 7, 5, 5, HAIR)
            if person.hair == "ponytail":
                form(HAIR, ("M", (10, 6)), ("Q", (18, 7), (17, 15)),
                     ("Q", (17, 22), (12, 24)), ("Q", (14, 18), (9, 15)),
                     ("Q", (7, 10), (10, 6)))
        if person.hair in {"curl", "grey"}:
            for x, y, size in ((-9, -9, 4), (-5, -13, 5), (1, -14, 5.2),
                               (7, -12, 5), (11, -8, 3.6)):
                spot(x, y, size, size * 0.86, colour)
        form(colour,
             ("M", (-12, -4)), ("Q", (-16, -12), (-7, -15)), ("Q", (3, -20), (10, -12)),
             ("Q", (15, -8), (12, 1)), ("Q", (10, 6), (7, 7)),
             ("Q", (8, 1), (5, -5)), ("Q", (2, -9), (-2, -9)),
             ("Q", (-6, -6), (-12, -4)))
        spot(7.3, 3.6, 2.45, 3, side_tone)

    spot(-10.2, 0.9, 1, 1.05, DETAIL)
    spot(-4.7, 2.9, 1.2, 1.2, DETAIL)
    if person.accessory == "hearing":
        form(palette[INK][2], ("M", (8, -1)), ("Q", (13, -1), (11, 4)),
             ("Q", (10, 7), (7, 6)), ("L", (7, 4)), ("Q", (10, 4), (8, -1)))
        spot(7.5, 4.4, 1.25, 1.25, palette[WHITE][0])


def shoes(d, position, pupil, colour=INK):
    s, f, z = position
    width, depth = (0.5, 0.83) if pupil else (0.64, 1.08)
    d.block(s - width / 2, f - depth * 0.31, z, width, depth, 0.115, colour)
    d.face(((s - width / 2, f - depth * 0.31, z + 0.115),
            (s + width / 2, f - depth * 0.31, z + 0.115),
            (s + width / 2, f + depth * 0.42, z + 0.115),
            (s + width * 0.32, f + depth * 0.73, z + 0.115),
            (s - width * 0.32, f + depth * 0.73, z + 0.115),
            (s - width / 2, f + depth * 0.42, z + 0.115)), colour)
    d.block(s - width * 0.47, f - depth * 0.32, z + 0.11, width * 0.94, depth * 0.68,
            0.17, colour)


def legs(d, person, hip, seated, uses_wheelchair):
    width = 0.52 if person.pupil else 0.68
    spacing = 0.4 if person.pupil else 0.51
    knee_z = hip - 0.2 if seated else hip * 0.52
    knee_f = (0.99 if person.pupil else 1.17) if seated else 0.04
    shoes_z = 0.49 if uses_wheelchair else 0
    feet = [(s, (knee_f + 0.14 if seated else s * 0.36), shoes_z) for s in (-spacing, spacing)]
    tones = palette[person.bottoms]

    for side, foot in zip((-1, 1), feet):
        s, f, z = foot
        shoes(d, foot, person.pupil)
        with d.named("bottoms"):
            d.tube((s, f, z + 0.36), (s, knee_f, knee_z), width, tones[1 if side < 0 or d.left else 2])
            if seated or not person.skirt:
                d.tube((s, knee_f, knee_z), (s, -0.15, hip), width + 0.13, tones[1 if side > 0 else 2])

    if person.skirt:
        hem_z = knee_z - (0.53 if seated else 1.72)
        hem_f = knee_f + (0.25 if seated else 0.18)
        hem = spacing + 0.29
        waist = spacing + 0.13
        with d.named("bottoms"):
            if seated:
                lower = hem * 0.83
                d.face(((-lower, hem_f + 0.12, 0.47), (lower, hem_f + 0.12, 0.47),
                        (hem, hem_f, knee_z + 0.06), (-hem, hem_f, knee_z + 0.06)),
                       person.bottoms, "front")
                d.face(((lower, hem_f + 0.12, 0.47), (lower, hem_f - 0.45, 0.47),
                        (hem, hem_f - 0.48, knee_z + 0.06), (hem, hem_f, knee_z + 0.06)),
                       person.bottoms, "side")
            d.face(((-hem, hem_f, hem_z), (hem, hem_f, hem_z), (waist, 0.14, hip),
                    (-waist, 0.14, hip)), person.bottoms, "front")
            d.face(((hem, hem_f, hem_z), (hem, -0.36, hem_z), (waist, -0.43, hip),
                    (waist, 0.14, hip)), person.bottoms, "side")
            d.face(((hem * 0.33, hem_f, hem_z + 0.03), (hem * 0.53, hem_f, hem_z + 0.03),
                    (waist * 0.44, 0.14, hip)), person.bottoms,
                   "side" if d.left else "front")


def torso(d, person, hip, shoulder, scale, seated):
    shirt = person.shirt
    width = (0.84 if not person.pupil else 0.79) * scale
    depth = 0.43 * scale
    bottom_z = hip - (0.49 if person.hair == "olive-hijab" else 0.04)
    bottom_f = depth + (0.28 if seated else 0)
    face = ((-width * 0.85, bottom_f, bottom_z), (width * 0.85, bottom_f, bottom_z),
            (width, depth, shoulder - 0.3), (width * 0.7, depth, shoulder),
            (-width * 0.7, depth, shoulder), (-width, depth, shoulder - 0.3))
    side = (face[1], (width * 0.85, -depth, bottom_z), (width, -depth, shoulder - 0.3),
            (width * 0.7, -depth, shoulder), face[3], face[2])
    top = (face[4], face[3], side[3], (-width * 0.7, -depth, shoulder))
    with d.named("shirt"):
        d.face(face, shirt, "front")
        d.face(side, shirt, "side")
        d.face(top, shirt)

    if person.batik:
        material = person.batik
        for row in range(3):
            z = shoulder - (0.64 + row * 0.63) * scale
            f = depth + (bottom_f - depth) * (shoulder - z) / (shoulder - bottom_z) + 0.005
            for s in (-0.4 * scale, 0.36 * scale):
                if shirt == INK:
                    s *= 0.42
                s += row % 2 * 0.12 * scale
                d.face(((s - 0.16 * scale, f, z), (s, f, z + 0.14 * scale),
                        (s + 0.16 * scale, f, z), (s, f, z - 0.14 * scale)), material)
    if shirt == SAND:
        d.front(-0.58 * scale, depth + 0.04, shoulder - 1.06 * scale, 0.32 * scale,
                0.27 * scale, palette[SAND][2])
        d.front(0.25 * scale, depth + 0.04, shoulder - 1.06 * scale, 0.32 * scale,
                0.27 * scale, palette[SAND][2])

    if person.accessory in {"glasses", "lanyard", "accent-lanyard"}:
        material = "accent" if person.accessory == "accent-lanyard" else INK
        end = (0, depth + 0.13, shoulder - 1.36 * scale)
        for s in (-0.35 * scale, 0.35 * scale):
            d.tube((s, depth + 0.03, shoulder - 0.08 * scale), end, 0.065, palette[material][1])
        if person.accessory == "glasses":
            for s in (-0.13, 0.13):
                c = d.point(s, end[1] + 0.01, end[2])
                d.oval(c, 2.3, 2.3, palette[INK][2])
                d.oval(c, 1.35, 1.4, palette[WHITE][0])
        else:
            d.block(-0.18, end[1], end[2] - 0.29, 0.36, 0.095, 0.39, material)
            d.front(-0.12, end[1] + 0.1, end[2] - 0.24, 0.24, 0.18, palette[WHITE][0])


def gesture(pose, shoulder, scale, pupil):
    """Return the elbow and palm positions for the far and near arms."""
    height = shoulder - 1.6 * scale
    if pose in {"duduk", "kursi-roda"}:
        # The hand meets a five-unit desk while the chair sets the sitting height.
        height = 5.14
        return ((-1.01 * scale, 0.64, height - 0.35), (-0.61, 2.02, height)), (
            (1.01 * scale, 0.53, height - 0.33), (0.54, 2.04, height + 0.08))
    if pose == "kursi-roda-jalan":
        return ((-1.14, -0.48, 3.62), (-1.02, 0.21, 2.51)), (
            (1.12, -0.43, 3.68), (1.02, 0.23, 2.50))
    if pose == "ponsel":
        return ((-1.1 * scale, 0.69, height), (-0.19, 1.48, height + 0.72 * scale)), (
            (1.05 * scale, 0.76, height - 0.07), (0.22, 1.56, height + 0.59 * scale))
    if pose == "menunjuk":
        return ((-1.03 * scale, 0.21, height), (-0.95 * scale, 0.46, height - 0.86 * scale)), (
            (0.97 * scale, 1.51, shoulder - 0.81 * scale), (0.73 * scale, 2.98 * scale, height))
    return ((-1.07 * scale, 0.31, height), (-0.67, 0.92, height - 0.4 * scale)), (
        (1.04 * scale, 0.38, height), (0.61, 1.11 if pupil else 1.25, height - 0.21 * scale))


def arm(d, person, shoulder, scale, movement, side):
    elbow, palm = movement
    s, f, z = palm
    # The cuffs remain part of the shirt when the SD uniform is recoloured for MI.
    upper = side * 0.77 * scale, 0.03, shoulder - 0.38 * scale
    cuff = (s + (elbow[0] - s) * 0.23, f + (elbow[1] - f) * 0.23,
            z + (elbow[2] - z) * 0.23)
    surface = "front" if side > 0 else "side"
    with d.named("shirt"):
        d.tube(upper, elbow, scale * 0.52, d.colour(person.shirt, surface))
        d.tube(elbow, cuff, scale * 0.43, d.colour(person.shirt, surface))
    d.tube(cuff, palm, scale * 0.37, palette["skin"][person.skin][0 if side > 0 else 1])


def figure(d, person, pose, uses_wheelchair):
    seated = uses_wheelchair or pose == "duduk"
    scale = 0.76 if person.pupil else 1
    seat = 2.38 if uses_wheelchair else 3
    hip = seat + 0.27 if seated else (3.45 if person.pupil else 4.8)
    shoulder = hip + (2.89 if person.pupil else 3.72)
    head_z = shoulder + 1.28 * scale + 0.03
    tablet = pose == "berdiri" and person.hair == "olive-hijab"
    far, near = gesture("ponsel" if tablet else pose, shoulder, scale, person.pupil)
    pushing = pose == "kursi-roda-jalan"

    def near_arm():
        arm(d, person, shoulder, scale, near, 1)

    def body():
        legs(d, person, hip, seated, uses_wheelchair)
        arm(d, person, shoulder, scale, far, -1)
        torso(d, person, hip, shoulder, scale, seated)
        head(d, person, head_z, scale, f=-0.04)
        if tablet:
            d.block(-0.56, 1.43, near[1][2] - 0.09, 1.12, 0.18, 1.29, INK)
        elif pose == "ponsel":
            with d.named("phone"):
                phone(d, f=1.48, z=near[1][2] - 0.16, upright=True)
        if not pushing:
            near_arm()

    if uses_wheelchair:
        wheelchair(d, body, near_arm if pushing else None)
    else:
        body()


BACKGROUNDS = ("#FFFFFF", "#F2F2F7", "#000000", "#1C1C1E")


def demo_card(name, source, scale):
    width = min(246, max(32, round(scale)))
    panels = "".join(f'<div class="panel panel-{index}"><img src="{source}" width="{width}" alt=""></div>'
                     for index in range(len(BACKGROUNDS)))
    return f'<figure><figcaption>{escape(name)}</figcaption><div class="panels">{panels}</div></figure>'


def demo_section(title, name, paths):
    cards = []
    for path in paths:
        root = ElementTree.parse(path).getroot()
        _, _, width, height = map(float, root.get("viewBox").split())
        scale = width * (0.52 if height > 57 or name == "cast" else 0.86)
        cards.append(demo_card(path.name, f"../kit/{name}/{path.name}", scale))
    return f'<section id="{name}"><h2>{title}</h2><div class="cards">\n' + "\n".join(cards) + "\n</div></section>"


def write_demo(cast_paths):
    colours = "".join(f".panel-{i}{{background:{colour}}}" for i, colour in enumerate(BACKGROUNDS))
    legend = "".join(f'<li><span class="swatch panel-{i}"></span><code>{colour}</code></li>'
                     for i, colour in enumerate(BACKGROUNDS))
    sample = ('<section id="contoh"><h2>Contoh ruang kelas</h2>'
              + demo_card("sample.svg", "../kit/sample.svg", 245) + "</section>")
    props = demo_section("Perlengkapan sekolah", "props", sorted((KIT / "props").glob("*.svg")))
    cast = demo_section("Guru, murid, dan tenaga sekolah", "cast", cast_paths)
    page = f"""<!doctype html>
<html lang="id">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Kit isometrik SIGRAK</title>
<style>
  * {{box-sizing:border-box}}
  html {{color-scheme:light}}
  body {{margin:0;background:#F2F2F7;color:#261F1B;font:1rem/1.5 system-ui,sans-serif}}
  main {{max-width:84rem;margin:auto;padding:clamp(1rem,3vw,2.5rem)}}
  a {{color:#0057B8;text-underline-offset:.19em}}
  h1 {{font-size:clamp(2rem,5vw,3.5rem);line-height:1.05;margin:.8rem 0;letter-spacing:-.04em}}
  h2 {{font-size:1.3rem;margin:0 0 .7rem}}
  nav {{display:flex;gap:.5rem 1rem;flex-wrap:wrap}}
  section {{margin-block:1.6rem 2.3rem}}
  .key {{display:flex;flex-wrap:wrap;gap:.35rem 1rem;padding:0;list-style:none}}
  .key li {{display:flex;align-items:center;gap:.35rem}}
  .swatch {{width:.85rem;height:.85rem;border:1px solid #9A9189;border-radius:.2rem}}
  .cards {{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,22rem),1fr));gap:.6rem}}
  figure {{min-width:0;margin:0;padding:.55rem;background:white;border:1px solid #D9D1BF;border-radius:.55rem}}
  figcaption {{font: .78rem/1.4 ui-monospace,monospace;overflow-wrap:anywhere;margin:0 0 .42rem .1rem}}
  .panels {{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.2rem}}
  .panel {{display:grid;place-items:center;min-height:7.5rem;border:1px solid #D9D1BF55;border-radius:.25rem;padding:.28rem}}
  img {{display:block;max-width:100%;height:auto}}
  #contoh .panel {{min-height:9.5rem}}
  @media (max-width:42rem) {{
    .panels {{grid-template-columns:repeat(2,minmax(0,1fr))}}
  }}
  {colours}
</style>
<main>
  <a href="index.html">Semua pratinjau</a>
  <h1>Kit isometrik SIGRAK</h1>
  <nav aria-label="Bagian pratinjau">
    <a href="#cast">Tokoh</a> <a href="#props">Perlengkapan</a> <a href="#contoh">Contoh ruang kelas</a>
  </nav>
  <ul class="key" aria-label="Urutan warna latar">{legend}</ul>
  {sample}
  {cast}
  {props}
</main>
</html>
"""
    (GENERATED / "demo" / "kit.html").write_text(page, encoding="utf-8")


def build_cast():
    paths = []
    for name, person in CAST.items():
        uses_wheelchair = name == "murid-4"
        for pose in CHAIR_POSES if uses_wheelchair else POSES:
            for facing in FACINGS:
                drawing = Drawing(facing)
                figure(drawing, person, pose, uses_wheelchair)
                path = KIT / "cast" / f"{name}-{pose}-{facing}.svg"
                drawing.save(path)
                paths.append(path)
    return paths


def main():
    build_props()
    paths = build_cast()
    write_sample()
    write_demo(paths)


if __name__ == "__main__":
    main()
