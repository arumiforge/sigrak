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
        (f'<path fill="{sleeve_shadow}" d="M-136-37Q-128-61-106-84L-48-148Q-37-158-24-154L-5-134'
         'Q-4-121-16-110L-74-39Q-90-19-109-17Q-125-16-136-37Z"/>'),
        (f'<path fill="{sleeve}" d="M-136-37Q-129-61-107-84L-50-149Q-38-161-26-155'
         'L-18-147Q-26-136-36-126L-91-59Q-110-37-136-37Z"/>'),
        (f'<path fill="{light}" d="M-57-141Q-47-152-40-155Q-25-162-14-145L-5-134'
         'Q-8-124-19-117Q-19-131-31-142Q-42-147-57-141Z"/>'),
        (f'<path fill="{skin_shadow}" d="M-39-148Q-22-160-17-173Q-15-188-4-193'
         'Q8-196 17-184L17-157Q8-144-12-135Q-22-133-39-148Z"/>'),
        (f'<path fill="{skin}" d="M-37-150Q-23-158-19-173Q-18-189-6-193Q5-194 10-185'
         'Q-1-181-2-168Q-6-151-18-144Q-26-143-37-150Z"/>'),
    ]
    thumb = [
        (f'<path fill="{skin_shadow}" d="M-8-162Q-7-176 1-184Q11-191 20-187Q28-182 25-174'
         'Q22-165 11-163L-1-152Z"/>'),
        (f'<path fill="{skin}" d="M-7-164Q-6-177 2-184Q10-190 19-187Q25-184 23-178'
         'Q19-170 9-170L-4-157Z"/>'),
    ]
    write_svg(PARTS / "wizard-tangan.svg", (-137, -197, 154, 182),
              [Part("".join(arm), (-137, -197, 17, -15))])
    write_svg(PARTS / "wizard-genggaman.svg", (-9, -193, 39, 43),
              [Part("".join(thumb), (-9, -193, 30, -150))])


def build():
    build_parts()
    desk = box(-6.6, 3.1, -0.7, 24.3, 6.2, 0.7,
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
