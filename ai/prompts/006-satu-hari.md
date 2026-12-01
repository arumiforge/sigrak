---
id: 006
name: hari-pagi, hari-setelah-pelajaran, hari-sore, hari-akhir-semester
kind: painting
area: langkah
generate: square 1024x1024
background: transparent
variants: light
batch: site-home
status: generated
---

# 006 — satu hari mengajar (four scenes)

## Purpose

"Satu hari mengajar dengan SIGRAK" on the home page: four small moments of one teacher's day, in one style, so a
visitor sees their own day before reading a word.

## Where it is used

Home page `/`, section `#satu-hari` (`inertia/pages/public/home.tsx`). Each scene replaces the gradient icon box of
one step of the timeline: a row of four on laptops (each shown at about 220 px), a vertical list on phones (each about
96 px beside its text). The time of day and the sentence are HTML text next to the picture.

## Composition

- One small vignette per scene, subject centred, square, fading into transparency; readable at 96 px.
- **hari-pagi:** morning roll call — the teacher at the classroom door taps a phone while pupils put their bags down.
- **hari-setelah-pelajaran:** after the lesson — the teacher ticks a short list on the phone beside the whiteboard.
- **hari-sore:** afternoon at home — the teacher at a kitchen table with a phone and a cup of tea, planning tomorrow.
- **hari-akhir-semester:** end of semester — a neat stack of printed documents tied with a ribbon on the staff-room desk.

## Characters (cast in `ai/style-guide.md` §3)

- `GURU-C` (Bu Made) in the first three scenes, same clothes; `MURID-1`, `MURID-4` (wheelchair) in hari-pagi.

## Setting and props

- Classroom door with shoes outside, whiteboard with abstract shapes, a simple home kitchen table, a staff-room desk
  with stacked folders (style guide §4).

## Colour and light

Morning cool light, midday neutral, warm late-afternoon light, soft staff-room light; the one blue accent is the
phone case in the first three scenes and the ribbon in the last.

## Avoid

- Laptops; screens with readable UI; clocks with numbers
- Everything in the style guide: §2 "Respect rules", §10 "Never" and §11 "Rules for every painting"

## Prompt

```
Hand-painted gouache and pencil illustration, warm natural palette (chalk white, paper cream, terracotta, sage, sand, soft ink blue, wood brown) with one small clear blue (#0068DB) accent, cleaner and brighter than the soft ink blue. Indonesian primary school, everyday and real, seen by a teacher who works there. Calm soft daylight, gentle visible brush texture, clear silhouettes, simple flat-ish shading. People are busy with a task, not posing or smiling at the camera. Modest neat clothing. No text, letters, numbers, Arabic or other script, logos, emblems, flags with text or watermarks anywhere; boards, books and screens show only abstract shapes.

Isolated vignette on a fully transparent background, edges fading softly into transparency, no floor shadow box, no frame, no glow, halo or light rim around the figures. Colours must read on both a white page and a black page (#000000) with dark grey cards (#1C1C1E).

A set of four small square vignettes in exactly the same style, featuring the same Balinese SD teacher with her hair in a low bun and a batik blouse: (1) morning, at the classroom door with shoes outside, tapping a phone in a clear blue case while pupils, one in a wheelchair, put their bags down; (2) after the lesson, beside a whiteboard with abstract shapes, ticking a short list on the same phone; (3) late afternoon at a simple kitchen table at home with the phone and a cup of tea; (4) a neat stack of printed school documents tied with a clear blue ribbon on a staff-room desk, no person.
```

## Files

| Variant | Master | Installed (`ai/generated/install/img/…`) |
| --- | --- | --- |
| light | `ai/generated/hari-pagi.webp` … | `langkah/hari-pagi.webp`, `langkah/hari-setelah-pelajaran.webp`, `langkah/hari-sore.webp`, `langkah/hari-akhir-semester.webp` |

## Alt text (Indonesian, used in the view)

Decorative: the step text next to each picture says the same, so `alt=""`.

## Acceptance checks

- [ ] `python3 ai/tools/check_assets.py 006` passes (640 px, ≤ 90 KB each)
- [ ] Same teacher, same clothes in scenes 1–3; one blue object per scene
- [ ] Readable at 96 px; reads on white and on black
- [ ] Respect rules (style guide §2) checked
