"""Build the isometric phone and the abstract wizard from brief 007."""

from pathlib import Path
import sys
from xml.etree import ElementTree as ET

GENERATED = Path(__file__).resolve().parents[2]
KIT = GENERATED / "kit"
PARTS = Path(__file__).with_name("parts")
sys.dont_write_bytecode = True
sys.path.insert(0, str(KIT))

from iso import COS_30, Part, box, coords, iso, palette, place, polygon, tight_view_box, write_svg

VIEW_BOX = (0, 0, 600, 900)
FRONT_FOOT = (-8.6, 0.65, 0)
PHONE_POSITION = (6.2, 5.85, 0)
SCENE_ORIGIN = (300, 627)


def phone_faces():
    # The kit already supplies an upright phone in Bu Siti's ponsel pose.
    pose = ET.parse(KIT / "cast/guru-e-ponsel-kiri.svg")
    phone = pose.find(".//{*}g[@data-part='phone']")
    faces = []
    for element in list(phone)[:3]:
        xy = map(float, element.attrib["d"].removeprefix("M").removesuffix("Z").split())
        faces.append(tuple(zip(xy, xy)))
    front, side, top = faces

    # Keep the projected screen plane, tapering the kit's depth for a full-size phone.
    origin_x, origin_y = front[3]
    foot_x, foot_y = iso(*FRONT_FOOT)
    depth_x = side[3][0] - side[2][0]
    depth_y = side[3][1] - side[2][1]
    rear_corners = ((), (0, 3), (0, 1))
    colours = ("#77736B", "#615D55", palette["grey-hair"])

    def resize(point, is_rear):
        x, y = point
        compression = 0.75 if is_rear else 0
        return (foot_x + 22.5 * (x - origin_x - compression * depth_x),
                foot_y + 22.5 * (y - origin_y - compression * depth_y))

    parts = [polygon((resize(point, index in rear) for index, point in enumerate(face)), fill)
             for face, rear, fill in zip(faces, rear_corners, colours)]
    return parts, resize(front[0], False)


def wizard_screen(origin):
    def rounded(x, y, width, height, radius, colour):
        return (f'<rect x="{x}" y="{y}" width="{width}" height="{height}" '
                f'rx="{radius}" fill="{colour}"/>')

    paper, soft, grey = palette["chalk-white"]
    blue = palette["accent"][0]
    heading = palette["soft-ink-blue"][2]
    lines = palette["soft-ink-blue"][1]
    screen = [rounded(15, 18, 250, 499, 16, paper),
              rounded(114, 7, 52, 5, 2, "#615D55")]
    for step in range(4):
        screen.append(rounded(36 + 54 * step, 51, 45, 11, 5, blue if step < 2 else grey))
    screen.extend((rounded(36, 102, 138, 17, 6, heading),
                   rounded(36, 138, 178, 9, 4, lines),
                   rounded(36, 158, 122, 9, 4, lines),
                   rounded(36, 205, 208, 67, 11, soft),
                   rounded(36, 293, 208, 67, 11, blue),
                   rounded(40, 297, 200, 59, 8, "#E1EDFA"),
                   rounded(36, 381, 208, 67, 11, soft)))
    paint = f'<g transform="translate({coords(origin)}) matrix({COS_30:.6g} 0.5 0 1 0 0)">'
    markup = paint + "".join(screen) + "</g>"
    x, y = origin
    return Part(markup, (x, y, x + 280 * COS_30, y + 657))


def build_parts():
    faces, top_left = phone_faces()
    phone = [*faces, wizard_screen(top_left)]
    write_svg(PARTS / "wizard-ponsel.svg", tight_view_box(phone), phone)

    # The wrist rests over the desk edge. Only the near part of the grip wraps the bezel.
    light, sleeve, sleeve_shadow = palette["sage"]
    skin, skin_shadow = palette["skin"][3]
    arm = [
        (f'<path fill="{sleeve_shadow}" d="M-259 291 -139 311 -29 -30Q-20 -68-33 -104'
         'L-137-140Q-153-111-161-64Z"/>'),
        (f'<path fill="{sleeve}" d="M-280 290 -184 303 -64-49Q-52-84-69-111'
         'L-137-140Q-153-114-163-60Z"/>'),
        (f'<path fill="{light}" d="M-145-126Q-127-112-99-99L-36-75-29-92'
         'Q-36-113-66-126L-129-151Z"/>'),
        (f'<path fill="{skin_shadow}" d="M-139-137Q-142-168-124-195L-92-235'
         'Q-71-263-46-268L-5-273Q19-275 29-256L34-209'
         'Q23-157-8-122L-34-98Q-91-105-139-137Z"/>'),
        (f'<path fill="{skin}" d="M-137-144Q-137-168-117-196L-84-235'
         'Q-61-260-33-264L-1-270Q13-270 16-260L4-227'
         'Q-26-181-29-155L-50-105Q-94-109-137-144Z"/>'),
    ]
    thumb = [
        (f'<path fill="{skin_shadow}" d="M-83-168Q-53-189-32-217L-10-250'
         'Q-2-261 7-257Q14-253 13-240L10-191Q-1-171-19-159L-57-134Z"/>'),
        (f'<path fill="{skin}" d="M-79-173Q-48-195-26-224L-8-250'
         'Q0-258 7-254Q11-252 9-241L7-199Q-1-180-23-164L-56-141Z"/>'),
    ]
    write_svg(PARTS / "wizard-tangan.svg", (-281, -276, 316, 588),
              [Part("".join(arm), (-281, -276, 35, 312))])
    write_svg(PARTS / "wizard-genggaman.svg", (-84, -262, 99, 129),
              [Part("".join(thumb), (-84, -262, 15, -133))])

def build():
    build_parts()
    desk = box(-6.6, 3.1, -0.7, 30.1, 6.2, 0.7,
               (palette["paper-cream"][0], *palette["wood-brown"][1:]))
    contact = polygon((iso(-2.2, 4.85, 0), iso(15.2, 4.85, 0),
                       iso(15.7, 7.4, 0), iso(-1.6, 7.4, 0)), "#000000", 0.12)
    grip_position = tuple(a + b for a, b in zip(PHONE_POSITION, FRONT_FOOT))
    parts = [*desk, contact, place(PARTS / "wizard-tangan", *grip_position),
             place(PARTS / "wizard-ponsel", *PHONE_POSITION),
             place(PARTS / "wizard-genggaman", *grip_position)]
    body = "".join(part.markup for part in parts)
    scene = Part(f'<g transform="translate({coords(SCENE_ORIGIN)})">{body}</g>', VIEW_BOX)
    write_svg(GENERATED / "install/img/section/wizard-ponsel.svg", VIEW_BOX, [scene])


if __name__ == "__main__":
    build()
