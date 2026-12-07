---
id: 008
name: jenjang-sd, jenjang-mi
kind: isometric
area: section
ratio: 16:7
batch: site-home
status: requested
---

# 008 — jenjang-sd, jenjang-mi

> Restyled to 3D isometric vector illustration (SVG) on 2026-12-07 (D-516). The first delivery (gouache
> paintings) was closed unmerged; only the style changed, the content of this brief stays.

## Purpose

"Untuk SD dan madrasah": two matching scenes so teachers of both see themselves; equal weight, same style.

## Where it is used

Home page `/`, section `#jenjang` (`inertia/pages/public/home.tsx`). Each card has a 16:7 picture band above its text;
two cards side by side on laptops (about 600 px wide each), stacked on phones (about 328 px). They replace the soft
gradient bands drawn there today.

## Composition

- Wide, low isometric cut-away classroom, subject in the middle 60 %, drawn at 16:7.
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
- Everything in the style guide: §2 "Respect rules", §10 "Never" and §11 "Rules for every illustration"

## Drawing notes

```
3D isometric vector illustration (SVG), true isometric projection with axes at 30°, no perspective. Flat fills only, three tones per solid (top lightest, left middle, right darkest, light from the upper left), no outlines, no textures, no noise, no blur, no glow. Warm natural palette from ai/style-guide.md §5 (chalk white, paper cream, sand, terracotta, sage, wood brown, soft ink blue) with exactly one accent object in #0068DB. An Indonesian primary school, everyday and real, built as a calm cut-away diorama on an isometric slab with visible thickness, transparent around it. Small isometric people about six heads tall with simple faces (two dot eyes, no mouth), busy with a task, never facing the viewer. Modest neat clothing. No text, letters, numbers, Arabic or other script, logos, emblems, flags with text or watermarks anywhere; boards, books and screens show only abstract bars and blocks.

Two matching wide, low classroom scenes in the same style: (SD) a public primary class in red-and-white uniforms at paired wooden desks while a young Papuan teacher in a batik shirt walks between the rows, one pupil with a hearing aid, one book with a clear blue cover; (MI) a madrasah primary class, girls in white hijab and boys in black peci, a Sundanese teacher in a black peci and light green shirt at the front by a board with abstract shapes, one pupil in a wheelchair, one book with a clear blue cover, a small wudu tap area hinted through the open door.
```

## Files

| File (`ai/generated/install/img/…`) | viewBox |
| --- | --- |
| `section/jenjang-sd.svg` | `0 0 800 350` |
| `section/jenjang-mi.svg` | `0 0 800 350` |

## Alt text (Indonesian, used in the view)

- jenjang-sd: "Kelas SD dengan murid berseragam merah putih dan guru yang berkeliling di antara meja."
- jenjang-mi: "Kelas madrasah ibtidaiyah dengan guru di depan kelas."

## Acceptance checks

- [ ] `python3 ai/tools/check_assets.py 008` passes (`viewBox` 16:7, ≤ 100 KB each)
- [ ] Both read well at 16:7; equal visual weight
- [ ] No script of any kind on boards or walls; respect rules (style guide §2) checked
