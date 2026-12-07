---
id: 007
name: wizard-ponsel
kind: isometric
area: section
ratio: 2:3
batch: site-home
status: requested
---

# 007 — wizard-ponsel

> Restyled to 3D isometric vector illustration (SVG) on 2026-12-07 (D-516). The first delivery (gouache
> paintings) was closed unmerged; only the style changed, the content of this brief stays.

## Purpose

"Anda menjawab pertanyaan, bukan menulis perintah": show at a glance that making an RPM means tapping a few choices on
a phone, not typing into an empty box.

## Where it is used

Home page `/`, section "Anda menjawab pertanyaan" (`inertia/pages/public/home.tsx`, `WizardMock`). It replaces the CSS
phone drawn there today. Beside the four numbered steps on laptops (about 320 px wide), below them on phones (about
280 px). The steps are HTML text.

## Composition

- A hand holding a phone, upright, the phone filling the middle 70 % of the frame.
- The screen shows a four-step progress bar (two steps filled), a heading bar, two text lines and three choice cards,
  the middle one selected; all abstract shapes, no letters.

## Characters (cast in `ai/style-guide.md` §3)

- Only `GURU-E`'s hand and olive sleeve (Bu Siti), no face.

## Setting and props

- None behind the phone; a soft hint of a desk edge at the bottom.

## Colour and light

Phone body in warm dark grey; screen paper white; the selected choice card and the filled progress steps in the one
blue accent (`#0068DB`).

## Avoid

- Readable UI, letters, numbers, keyboards, chat bubbles, robot or sparkle symbols for AI
- Everything in the style guide: §2 "Respect rules", §10 "Never" and §11 "Rules for every illustration"

## Drawing notes

```
3D isometric vector illustration (SVG), true isometric projection with axes at 30°, no perspective. Flat fills only, three tones per solid (top lightest, left middle, right darkest, light from the upper left), no outlines, no textures, no noise, no blur, no glow. Warm natural palette from ai/style-guide.md §5 (chalk white, paper cream, sand, terracotta, sage, wood brown, soft ink blue) with exactly one accent object in #0068DB. An Indonesian primary school, everyday and real, built as a calm cut-away diorama on an isometric slab with visible thickness, transparent around it. Small isometric people about six heads tall with simple faces (two dot eyes, no mouth), busy with a task, never facing the viewer. Modest neat clothing. No text, letters, numbers, Arabic or other script, logos, emblems, flags with text or watermarks anywhere; boards, books and screens show only abstract bars and blocks.

A teacher's hand in an olive tunic sleeve holds an upright phone; the paper-white screen shows a four-segment progress bar with the first two segments clear blue, a short dark heading bar, two grey text lines and three rounded choice cards, the middle card outlined and tinted clear blue; everything abstract shapes, no letters; a soft hint of a wooden desk edge at the bottom.
```

## Files

| File (`ai/generated/install/img/…`) | viewBox |
| --- | --- |
| `section/wizard-ponsel.svg` | `0 0 600 900` |

## Alt text (Indonesian, used in the view)

"Ponsel guru menampilkan pertanyaan dengan tiga pilihan jawaban."

## Acceptance checks

- [ ] `python3 ai/tools/check_assets.py 007` passes (`viewBox` 2:3, ≤ 100 KB)
- [ ] No letters or numbers on the screen; exactly one selected card
- [ ] Respect rules (style guide §2) checked
