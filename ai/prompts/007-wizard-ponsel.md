---
id: 007
name: wizard-ponsel
kind: painting
area: section
generate: portrait 1024x1536
background: transparent
variants: light
batch: site-home
status: generated
---

# 007 — wizard-ponsel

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
- Everything in the style guide: §2 "Respect rules", §10 "Never" and §11 "Rules for every painting"

## Prompt

```
Hand-painted gouache and pencil illustration, warm natural palette (chalk white, paper cream, terracotta, sage, sand, soft ink blue, wood brown) with one small clear blue (#0068DB) accent, cleaner and brighter than the soft ink blue. Indonesian primary school, everyday and real, seen by a teacher who works there. Calm soft daylight, gentle visible brush texture, clear silhouettes, simple flat-ish shading. People are busy with a task, not posing or smiling at the camera. Modest neat clothing. No text, letters, numbers, Arabic or other script, logos, emblems, flags with text or watermarks anywhere; boards, books and screens show only abstract shapes.

Isolated vignette on a fully transparent background, edges fading softly into transparency, no floor shadow box, no frame, no glow, halo or light rim around the figures. Colours must read on both a white page and a black page (#000000) with dark grey cards (#1C1C1E).

A teacher's hand in an olive tunic sleeve holds an upright phone; the paper-white screen shows a four-segment progress bar with the first two segments clear blue, a short dark heading bar, two grey text lines and three rounded choice cards, the middle card outlined and tinted clear blue; everything abstract shapes, no letters; a soft hint of a wooden desk edge at the bottom.
```

## Files

| Variant | Master | Installed (`ai/generated/install/img/…`) |
| --- | --- | --- |
| light | `ai/generated/wizard-ponsel.webp` | `section/wizard-ponsel.webp` |

## Alt text (Indonesian, used in the view)

"Ponsel guru menampilkan pertanyaan dengan tiga pilihan jawaban."

## Acceptance checks

- [ ] `python3 ai/tools/check_assets.py 007` passes (800 px, ≤ 140 KB)
- [ ] No letters or numbers on the screen; exactly one selected card
- [ ] Respect rules (style guide §2) checked
