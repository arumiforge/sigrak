---
id: 001
name: masuk-kkg
kind: isometric
area: hero
ratio: 3:2
batch: pages-login
status: requested
---

# 001 — masuk-kkg

> Restyled to 3D isometric vector illustration (SVG) on 2026-12-07 (D-516). The first delivery (gouache
> paintings) was closed unmerged; only the style changed, the content of this brief stays.

## Purpose

The first thing every SD and MI teacher, principal and supervisor sees. It should say "this is made for us": real
Indonesian teachers working together on lesson plans, calm and capable, no hype.

## Where it is used

Login page `/masuk` (server-rendered public page; also `/lupa-kata-sandi`). At 1024 px and wider the form sits in the
left column and the illustration fills the right column, shown at about 560 px wide (up to 1100 px on large screens). At
360 px it shows as a band above the form, about 328 px wide, cropped to the centre; the three faces must stay inside
the middle 60 % of the width.

## Composition

- A KKG (teachers' working group) meeting after school in a public SD classroom: three teachers around two desks
  pushed together, seen from slightly above eye level, three-quarter view.
- Figures in the middle; the top quarter (wall, window light) stays quiet and plain so the band crop at 360 px works.
- A cut-away classroom corner on an isometric slab (two walls, open towards the viewer), transparent around the slab;
  no background rectangle.

## Characters (cast in `ai/style-guide.md` §3)

- `GURU-A` Bu Ratna (SD, white hijab, khaki ASN uniform, glasses on a cord) points at a printed worksheet.
- `GURU-D` Pak Hasan (MI, black peci, light green shirt) holds a phone, showing her something on the screen.
- `GURU-C` Bu Made (SD, no hijab, low bun, batik blouse) writes in a notebook, listening, half smiling.
- All three are busy with the work; nobody looks at the viewer.

## Setting and props

- Wooden desks with folders, a stack of printed worksheets (abstract lines only), a thermos and three glasses of tea,
  a plastic snack box, a pencil case.
- On the two walls behind them, simple and low in detail: louvre window with afternoon light, a whiteboard with abstract shapes, a pot plant.

## Colour and light

Light from the upper left (the window side). Cream paper, khaki, batik browns, sage wall. The single blue
accent (the app's primary, `#0068DB`) is Pak Hasan's phone case; it sits well against the warm khaki and sage.

## Avoid

- Laptops, office cubicles, a projector screen, a "business meeting" look.
- Readable writing on the worksheets, board or phone; school names or logos; Garuda or portraits on the wall.
- Everything in the style guide: §2 "Respect rules", §10 "Never" and §11 "Rules for every illustration"

## Drawing notes

```
3D isometric vector illustration (SVG), true isometric projection with axes at 30°, no perspective. Flat fills only, three tones per solid (top lightest, left middle, right darkest, light from the upper left), no outlines, no textures, no noise, no blur, no glow. Warm natural palette from ai/style-guide.md §5 (chalk white, paper cream, sand, terracotta, sage, wood brown, soft ink blue) with exactly one accent object in #0068DB. An Indonesian primary school, everyday and real, built as a calm cut-away diorama on an isometric slab with visible thickness, transparent around it. Small isometric people about six heads tall with simple faces (two dot eyes, no mouth), busy with a task, never facing the viewer. Modest neat clothing. No text, letters, numbers, Arabic or other script, logos, emblems, flags with text or watermarks anywhere; boards, books and screens show only abstract bars and blocks.

Landscape scene: an after-school teachers' working group meeting in an Indonesian public primary school classroom. Three teachers sit around two wooden desks pushed together, on an isometric slab with two walls, figures in the centre. A Javanese woman of about 40 in a khaki civil-servant uniform and white hijab, reading glasses on a cord, points at a printed worksheet. A Sundanese man of about 45 in a black peci and light green shirt holds a phone with a blue case and shows her the screen. A Balinese woman of about 35 without hijab, hair in a low bun, batik blouse, writes in a notebook and listens. On the desks: folders, a stack of worksheets with only abstract lines, a thermos, three glasses of tea, a snack box, a pencil case. On the two walls behind them, kept simple: a louvre window on the left wall, a whiteboard with abstract shapes, a pot plant. The top quarter of the frame (wall tops) stays plain and quiet. Focused, friendly, unhurried.
```

## Files

| File (`ai/generated/install/img/…`) | viewBox |
| --- | --- |
| `hero/masuk-kkg.svg` | `0 0 1200 800` |

## Alt text (Indonesian, used in the view)

Tiga guru SD dan MI berdiskusi menyusun lembar kerja di meja kelas.

## Acceptance checks

- [ ] `python3 ai/tools/check_assets.py 001` passes
- [ ] Empty area really empty; no text, letters, Arabic-like marks or emblems anywhere
- [ ] Reads on `#FFFFFF`, `#000000` and `#1C1C1E` (demo page)
- [ ] True isometric grid (30°), three tones per solid, no outlines, no perspective
- [ ] Respect rules (style guide §2) checked: hijab fully covers hair, peci correct, modest clothes
- [ ] Centre crop at 328 px wide keeps all three figures
- [ ] Silhouettes and colours become the reference for `GURU-A`, `GURU-C`, `GURU-D` in later briefs
