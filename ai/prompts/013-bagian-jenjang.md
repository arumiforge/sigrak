---
id: 013
name: sd-kurikulum, sd-agama, sd-guru, sd-muatan-lokal, sd-rapor, mi-kurikulum, mi-agama, mi-kbc, mi-wali-kelas, mi-rapor
kind: isometric
area: section
ratio: 16:10
batch: site-level-sections
status: generated
---

# 013 — section scenes of the level pages (`/sd`, `/madrasah`)

## Purpose

The two level pages each have five sections that today show the CSS stand-in `IconPanel` (a gradient with a large
icon). Ten small scenes show that SIGRAK knows how an SD and an MI really work: their curriculum, religion lessons,
teachers, local content and report cards.

## Where it is used

The picture side of a `SplitBand` section (`IconPanel` without children, `inertia/components/marketing/sections.tsx`),
in a 16:10 rounded box about 560 px wide from 1024 px; hidden on phones. The scene is centred on the box's soft
surface with about 6 % margin. Decorative (`alt=""`, `aria-hidden`).

| File | Page and section (`id`) | Heading in the page |
| --- | --- | --- |
| `sd-kurikulum` | `/sd` `#kurikulum` | "Kurikulum SD sudah terpasang" |
| `sd-agama` | `/sd` `#agama` | "Enam mapel Pendidikan Agama" |
| `sd-guru` | `/sd` `#guru` | "Guru kelas dan guru mapel" |
| `sd-muatan-lokal` | `/sd` `#muatan-lokal` | "Muatan lokal dan kalender daerah" |
| `sd-rapor` | `/sd` `#rapor` | "Rapor siap diimpor ke e-Rapor SD" |
| `mi-kurikulum` | `/madrasah` `#kurikulum` | "Struktur kurikulum madrasah" |
| `mi-agama` | `/madrasah` `#agama` | "Mapel agama di MI" |
| `mi-kbc` | `/madrasah` `#kbc` | "Kurikulum Berbasis Cinta di RPM" |
| `mi-wali-kelas` | `/madrasah` `#wali-kelas` | "Wali kelas dan beban kerja" |
| `mi-rapor` | `/madrasah` `#rapor` | "Rapor siap diimpor ke RDM" |

## Composition

- Small dioramas on one slab each, at most one wall, one subject in the middle 70 %. All ten share one slab size,
  grid scale and light with brief 012. SD scenes use the SD uniform (white shirt, red bottoms), MI scenes the MI
  uniform recolour of the kit and `peci-murid` on the boys, as in brief 008.
- **sd-kurikulum:** `GURU-C` (`berdiri`) at a `rak-buku` taking a binder from a neat row of six binders in warm
  colours (abstract spines, no letters), one binder in the accent.
- **sd-agama:** a school corridor with two classroom doors (`pintu`); small mixed groups of pupils (`MURID-1`,
  `MURID-2`, `MURID-3`, `MURID-5`) walking to different doors with a `buku` under the arm, `GURU-B` at one door. No
  religious symbol, building or holy book anywhere; religion shows only in ordinary dress (some girls with hijab, some
  without). One pupil's bag in the accent.
- **sd-guru:** two teachers in the staff room: `GURU-C` (`duduk`, at `meja-guru`) and `GURU-B` (`berdiri`) in a PJOK
  tracksuit recolour (sage), a ball under his arm (new part), pointing at a `papan-gabus` with a blank grid of
  coloured cards; one card in the accent.
- **sd-muatan-lokal:** a corridor wall with a large wall calendar of blank squares (new part; a few squares in warm
  tones, one in the accent), `GURU-A` (`berdiri`) pinning a small card to it, a `tanaman` and a small regional craft on
  a shelf (a woven basket, new part; no regional costume).
- **sd-rapor:** `GURU-A` `duduk` at `meja-guru` with a `laptop` (abstract bars) and a neat stack of closed report
  folders (`map` ×3), the top folder in the accent; `gelas-teh`.
- **mi-kurikulum:** `GURU-D` (`berdiri`) at a `rak-buku` of six binders in warm colours, one in the accent; a folded
  prayer mat on the top shelf (style guide §2, MI everyday detail).
- **mi-agama:** an MI classroom corner: `GURU-D` (`menunjuk`) at the `papan-tulis` with abstract bars, `MURID-2` and
  `MURID-4` (`duduk`) writing; the `mushola` seen through the window. No holy book, no script, not even
  pseudo-script; one pupil's `buku` in the accent.
- **mi-kbc:** a small school garden bed by the classroom wall: `GURU-E` (`berdiri`) and `MURID-4`, `MURID-6` watering
  and tending plants (`tanaman`, a watering can as a new part in the accent), a `pohon`. Calm and caring.
- **mi-wali-kelas:** `GURU-E` `duduk` at `meja-guru` beside the classroom door, `MURID-2` showing her a `buku`, a
  `papan-gabus` with blank class cards; `GURU-E`'s tablet (`ponsel` scaled up) in the accent.
- **mi-rapor:** `GURU-D` `duduk` at `meja-guru` with a `laptop` (abstract bars) and three closed report folders, the
  top one in the accent; `termos` and `gelas-teh`.

## Characters (cast in `ai/style-guide.md` §3)

- SD: `GURU-A`, `GURU-B`, `GURU-C`, `MURID-1`, `MURID-2`, `MURID-3`, `MURID-5`. MI: `GURU-D`, `GURU-E`, `MURID-2`,
  `MURID-4`, `MURID-6`. Same clothes as in briefs 008 and 009 (the PJOK tracksuit of `GURU-B` is the one change).

## Setting and props

- Kit props (`ai/generated/kit/props/`); new parts (ball, wall calendar, woven basket, watering can) drawn with the
  kit's rules into `ai/generated/src/site-level-sections/parts/`.
- Binders, books, calendars and screens show only abstract bars and blocks.

## Colour and light

Warm natural palette, the same light as brief 012; one accent object each as listed.

## Avoid

- Any religious symbol, holy book, place of worship other than the background mushola in `mi-agama`; regional
  costume; numbers or dates on the calendar
- Everything in the style guide: §2 "Respect rules", §10 "Never" and §11 "Rules for every illustration"

## Drawing notes

```
3D isometric vector illustration (SVG), true isometric projection with axes at 30°, no perspective. Flat fills only, three tones per solid (top lightest, left middle, right darkest, light from the upper left), no outlines, no textures, no noise, no blur, no glow. Warm natural palette from ai/style-guide.md §5 (chalk white, paper cream, sand, terracotta, sage, wood brown, soft ink blue) with exactly one accent object in #0068DB. An Indonesian primary school, everyday and real, built as a calm cut-away diorama on an isometric slab with visible thickness, transparent around it. Small isometric people about six heads tall with simple faces (two dot eyes, no mouth), busy with a task, never facing the viewer. Modest neat clothing. No text, letters, numbers, Arabic or other script, logos, emblems, flags with text or watermarks anywhere; boards, books and screens show only abstract bars and blocks.

Ten small matching section scenes, five for a public SD (pupils in white shirts and red bottoms, girls with and without hijab) and five for a madrasah ibtidaiyah (pupils in the madrasah uniform, girls in hijab, boys in peci), each on one slab with at most one wall: binders on a shelf, pupils walking in small mixed groups to two classroom doors, two teachers at a cork board of blank cards, a teacher pinning a card on a blank wall calendar, a teacher at a laptop with report folders; a male MI teacher in a peci at a shelf of binders with a folded prayer mat on top, the same teacher at a whiteboard with pupils and a small mushola through the window, a female MI teacher in an olive hijab and pupils watering a garden bed, the same teacher at her desk with a pupil showing a book, the male teacher at a laptop with report folders. One clear blue object per scene.
```

## Files

| File (`ai/generated/install/img/…`) | viewBox |
| --- | --- |
| `section/sd-kurikulum.svg` | `0 0 800 500` |
| `section/sd-agama.svg` | `0 0 800 500` |
| `section/sd-guru.svg` | `0 0 800 500` |
| `section/sd-muatan-lokal.svg` | `0 0 800 500` |
| `section/sd-rapor.svg` | `0 0 800 500` |
| `section/mi-kurikulum.svg` | `0 0 800 500` |
| `section/mi-agama.svg` | `0 0 800 500` |
| `section/mi-kbc.svg` | `0 0 800 500` |
| `section/mi-wali-kelas.svg` | `0 0 800 500` |
| `section/mi-rapor.svg` | `0 0 800 500` |

## Alt text (Indonesian, used in the view)

Decorative: `alt=""` (the section heading and text carry the meaning).

## Acceptance checks

- [ ] `python3 ai/tools/check_assets.py 013` passes (`viewBox` 16:10, ≤ 100 KB each)
- [ ] All ten match brief 012 in grid, scale, tones and slab; SD and MI uniforms right
- [ ] `sd-agama` and `mi-agama` checked line by line against style guide §2 (no symbols, no holy book, no script)
- [ ] Each scene reads at 560 px wide on `#FFFFFF`, `#F2F2F7`, `#000000` and `#1C1C1E`
