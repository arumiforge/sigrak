---
id: 014
name: tentang-misi, tentang-kebijakan, ai-kunci, ai-murid, ai-guru
kind: isometric
area: section
ratio: 16:10
batch: site-about-sections
status: generated
---

# 014 — section scenes of `/tentang` and `/kebijakan-ai`

## Purpose

The About page and the AI policy page explain what SIGRAK does and how it uses AI. Their sections show today the CSS
stand-in `IconPanel`. Five small scenes make the promises concrete: less paperwork, rules first with room to try new
things, the teacher's own AI key, pupils without AI, and the teacher deciding.

## Where it is used

The picture side of a `SplitBand` section (`IconPanel` without children, `inertia/components/marketing/sections.tsx`),
in a 16:10 rounded box about 560 px wide from 1024 px; hidden on phones. Decorative (`alt=""`, `aria-hidden`).

| File | Page and section (`id`) | Heading in the page |
| --- | --- | --- |
| `tentang-misi` | `/tentang` `#yang-kami-kerjakan` | "Yang kami kerjakan" |
| `tentang-kebijakan` | `/tentang` `#kebijakan` | "Berpijak pada kebijakan, leluasa berinovasi" |
| `ai-kunci` | `/kebijakan-ai` `#kunci-ai` | "Kunci AI milik guru" |
| `ai-murid` | `/kebijakan-ai` `#murid` | "Murid tidak memakai AI" |
| `ai-guru` | `/kebijakan-ai` `#guru` | "Guru yang memutuskan" |

## Composition

- Small dioramas on one slab each, at most one wall, one subject in the middle 70 %; same slab size, grid scale and
  light as briefs 012 and 013.
- **tentang-misi:** `GURU-B` `duduk` at `meja-guru`, relaxed, filling a short form on his phone (accent); on the floor
  beside the desk a tall `tumpukan-kertas` tied with string and set aside (the old paperwork), a `gelas-teh` on the desk.
- **tentang-kebijakan:** a classroom corner: along the wall a low, solid `rak-buku` of neat binders (the rules), in
  front of it `GURU-C` (`berdiri`) guiding `MURID-1`, `MURID-3` and `MURID-5` working together at two `meja-murid`
  pushed into one group table with a large sheet of abstract shapes; one binder in the accent.
- **ai-kunci:** `GURU-E` `duduk` at `meja-guru` with an open `laptop` (abstract bars), a small key on a ring lying
  beside the laptop in the accent (new part, a plain key without any brand shape); `tempat-pensil`.
- **ai-murid:** a computer corner of a classroom: a long table with two laptops (abstract blocks on the screens),
  `MURID-3` and `MURID-5` `duduk` at them, each with a small blank login card on the table (new part), one card in the
  accent; `GURU-B` (`berdiri`) watching from behind. The room is open (no closed door).
- **ai-guru:** `GURU-A` `duduk` at `meja-guru` marking a printed draft (abstract lines) with a `pensil` in the accent,
  a closed `laptop` pushed aside, `gelas-teh`.

## Characters (cast in `ai/style-guide.md` §3)

- `GURU-A`, `GURU-B`, `GURU-C`, `GURU-E`, `MURID-1`, `MURID-3`, `MURID-5`, from the kit, in the clothes of briefs 008
  and 009.

## Setting and props

- Kit props (`ai/generated/kit/props/`); new parts (key on a ring, login card, tied paper stack if the kit's
  `tumpukan-kertas` has no string) drawn with the kit's rules into `ai/generated/src/site-about-sections/parts/`.
- Screens and papers show only abstract bars and blocks: no AI wording, chat bubbles, robots, sparkles or brain
  icons.

## Colour and light

Warm natural palette, the same light as briefs 012 and 013; one accent object each as listed.

## Avoid

- Robots, glowing screens, magic sparkles or any "AI" cliché; readable text; brand logos on laptops
- Everything in the style guide: §2 "Respect rules", §10 "Never" and §11 "Rules for every illustration"

## Drawing notes

```
3D isometric vector illustration (SVG), true isometric projection with axes at 30°, no perspective. Flat fills only, three tones per solid (top lightest, left middle, right darkest, light from the upper left), no outlines, no textures, no noise, no blur, no glow. Warm natural palette from ai/style-guide.md §5 (chalk white, paper cream, sand, terracotta, sage, wood brown, soft ink blue) with exactly one accent object in #0068DB. An Indonesian primary school, everyday and real, built as a calm cut-away diorama on an isometric slab with visible thickness, transparent around it. Small isometric people about six heads tall with simple faces (two dot eyes, no mouth), busy with a task, never facing the viewer. Modest neat clothing. No text, letters, numbers, Arabic or other script, logos, emblems, flags with text or watermarks anywhere; boards, books and screens show only abstract bars and blocks.

Five small matching section scenes, each on one slab with at most one wall: (misi) a young Papuan teacher relaxed at his desk filling a short form on a blue phone, a tall tied stack of old paperwork set aside on the floor; (kebijakan) a Balinese teacher guiding three pupils at a group table in front of a low shelf of neat binders, one binder blue; (kunci AI) a Bugis teacher in an olive hijab at a laptop with abstract bars, a small blue key on a ring beside it; (murid) two pupils at laptops at a long table with small blank login cards, one card blue, a teacher watching from behind in an open classroom; (guru) a Javanese teacher in a white hijab marking a printed draft with a blue pencil, a closed laptop pushed aside.
```

## Files

| File (`ai/generated/install/img/…`) | viewBox |
| --- | --- |
| `section/tentang-misi.svg` | `0 0 800 500` |
| `section/tentang-kebijakan.svg` | `0 0 800 500` |
| `section/ai-kunci.svg` | `0 0 800 500` |
| `section/ai-murid.svg` | `0 0 800 500` |
| `section/ai-guru.svg` | `0 0 800 500` |

## Alt text (Indonesian, used in the view)

Decorative: `alt=""` (the section heading and text carry the meaning).

## Acceptance checks

- [ ] `python3 ai/tools/check_assets.py 014` passes (`viewBox` 16:10, ≤ 100 KB each)
- [ ] All five match briefs 012 and 013 in grid, scale, tones and slab
- [ ] No AI cliché (robot, sparkle, glow, chat bubble) anywhere
- [ ] Each scene reads at 560 px wide on `#FFFFFF`, `#F2F2F7`, `#000000` and `#1C1C1E`
