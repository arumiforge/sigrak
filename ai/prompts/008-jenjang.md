---
id: 008
name: jenjang-sd, jenjang-mi
kind: painting
area: section
generate: landscape 1536x1024
background: transparent
variants: light
batch: site-home
status: requested
---

# 008 — jenjang-sd, jenjang-mi

## Purpose

"Untuk SD dan madrasah": two matching scenes so teachers of both see themselves; equal weight, same style.

## Where it is used

Home page `/`, section `#jenjang` (`inertia/pages/public/home.tsx`). Each card has a 16:7 picture band above its text;
two cards side by side on laptops (about 600 px wide each), stacked on phones (about 328 px). They replace the soft
gradient bands drawn there today.

## Composition

- Wide, low scene, subject in the middle 60 %, cropped safely to 16:7.
- **jenjang-sd:** a public SD class in red-and-white uniform at paired wooden desks, the teacher walking between rows.
- **jenjang-mi:** an MI class in madrasah uniform (girls in white hijab, boys in peci), the teacher at the front.

## Characters (cast in `ai/style-guide.md` §3)

- jenjang-sd: `GURU-B` (Pak Yosef), `MURID-1…3`, `MURID-5` (hearing aid). jenjang-mi: `GURU-D` (Pak Hasan),
  `MURID-2`, `MURID-4` (wheelchair), `MURID-6`.

## Setting and props

- Classrooms of style guide §4; MI with a small wudu tap area hinted through the door. No religious text anywhere.

## Colour and light

Same daylight in both; the one blue accent is a pupil's book cover in each scene.

## Avoid

- Arabic-like script on boards or walls, flags with text, school names or logos
- Everything in the style guide: §2 "Respect rules", §10 "Never" and §11 "Rules for every painting"

## Prompt

```
Hand-painted gouache and pencil illustration, warm natural palette (chalk white, paper cream, terracotta, sage, sand, soft ink blue, wood brown) with one small clear blue (#0068DB) accent, cleaner and brighter than the soft ink blue. Indonesian primary school, everyday and real, seen by a teacher who works there. Calm soft daylight, gentle visible brush texture, clear silhouettes, simple flat-ish shading. People are busy with a task, not posing or smiling at the camera. Modest neat clothing. No text, letters, numbers, Arabic or other script, logos, emblems, flags with text or watermarks anywhere; boards, books and screens show only abstract shapes.

Isolated vignette on a fully transparent background, edges fading softly into transparency, no floor shadow box, no frame, no glow, halo or light rim around the figures. Colours must read on both a white page and a black page (#000000) with dark grey cards (#1C1C1E).

Two matching wide, low classroom scenes in the same style: (SD) a public primary class in red-and-white uniforms at paired wooden desks while a young Papuan teacher in a batik shirt walks between the rows, one pupil with a hearing aid, one book with a clear blue cover; (MI) a madrasah primary class, girls in white hijab and boys in black peci, a Sundanese teacher in a black peci and light green shirt at the front by a board with abstract shapes, one pupil in a wheelchair, one book with a clear blue cover, a small wudu tap area hinted through the open door.
```

## Files

| Variant | Master | Installed (`ai/generated/install/img/…`) |
| --- | --- | --- |
| light | `ai/generated/jenjang-sd.webp` | `section/jenjang-sd.webp` |
| light | `ai/generated/jenjang-mi.webp` | `section/jenjang-mi.webp` |

## Alt text (Indonesian, used in the view)

- jenjang-sd: "Kelas SD dengan murid berseragam merah putih dan guru yang berkeliling di antara meja."
- jenjang-mi: "Kelas madrasah ibtidaiyah dengan guru di depan kelas."

## Acceptance checks

- [ ] `python3 ai/tools/check_assets.py 008` passes (800 px, ≤ 140 KB each)
- [ ] Both crop cleanly to 16:7; equal visual weight
- [ ] No script of any kind on boards or walls; respect rules (style guide §2) checked
