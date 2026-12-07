---
id: 006
name: hari-pagi, hari-setelah-pelajaran, hari-sore, hari-akhir-semester
kind: isometric
area: langkah
ratio: 1:1
batch: site-home
status: requested
---

# 006 — satu hari mengajar (four scenes)

> Restyled to 3D isometric vector illustration (SVG) on 2026-12-07 (D-516). The first delivery (gouache
> paintings) was closed unmerged; only the style changed, the content of this brief stays.

## Purpose

"Satu hari mengajar dengan SIGRAK" on the home page: four small moments of one teacher's day, in one style, so a
visitor sees their own day before reading a word.

## Where it is used

Home page `/`, section `#satu-hari` (`inertia/pages/public/home.tsx`). Each scene replaces the gradient icon box of
one step of the timeline: a row of four on laptops (each shown at about 220 px), a vertical list on phones (each about
96 px beside its text). The time of day and the sentence are HTML text next to the picture.

## Composition

- One small isometric diorama per scene on its own slab, subject centred, square, transparent around it; readable at 96 px.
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
- Everything in the style guide: §2 "Respect rules", §10 "Never" and §11 "Rules for every illustration"

## Drawing notes

```
3D isometric vector illustration (SVG), true isometric projection with axes at 30°, no perspective. Flat fills only, three tones per solid (top lightest, left middle, right darkest, light from the upper left), no outlines, no textures, no noise, no blur, no glow. Warm natural palette from ai/style-guide.md §5 (chalk white, paper cream, sand, terracotta, sage, wood brown, soft ink blue) with exactly one accent object in #0068DB. An Indonesian primary school, everyday and real, built as a calm cut-away diorama on an isometric slab with visible thickness, transparent around it. Small isometric people about six heads tall with simple faces (two dot eyes, no mouth), busy with a task, never facing the viewer. Modest neat clothing. No text, letters, numbers, Arabic or other script, logos, emblems, flags with text or watermarks anywhere; boards, books and screens show only abstract bars and blocks.

A set of four small square isometric dioramas in exactly the same style, featuring the same Balinese SD teacher with her hair in a low bun and a batik blouse: (1) morning, at the classroom door with shoes outside, tapping a phone in a clear blue case while pupils, one in a wheelchair, put their bags down; (2) after the lesson, beside a whiteboard with abstract shapes, ticking a short list on the same phone; (3) late afternoon at a simple kitchen table at home with the phone and a cup of tea; (4) a neat stack of printed school documents tied with a clear blue ribbon on a staff-room desk, no person.
```

## Files

| File (`ai/generated/install/img/…`) | viewBox |
| --- | --- |
| `langkah/hari-pagi.svg` | `0 0 640 640` |
| `langkah/hari-setelah-pelajaran.svg` | `0 0 640 640` |
| `langkah/hari-sore.svg` | `0 0 640 640` |
| `langkah/hari-akhir-semester.svg` | `0 0 640 640` |

## Alt text (Indonesian, used in the view)

Decorative: the step text next to each picture says the same, so `alt=""`.

## Acceptance checks

- [ ] `python3 ai/tools/check_assets.py 006` passes (`viewBox` 1:1, ≤ 60 KB each)
- [ ] Same teacher, same clothes in scenes 1–3; one blue object per scene
- [ ] Readable at 96 px; reads on white and on black
- [ ] Respect rules (style guide §2) checked
