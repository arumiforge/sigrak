---
id: 012
name: guru-di-kelas, guru-nilai, kepsek-mengajar, kepsek-data, pengawas-binaan, pengawas-pkks
kind: isometric
area: section
ratio: 16:10
batch: site-role-sections
status: requested
---

# 012 — section scenes of the role pages

## Purpose

The role pages explain one job in a few sections. Each section shows today a soft gradient with a large icon (the CSS
stand-in `IconPanel`); a small scene of the moment the text describes makes the section concrete for a teacher,
principal or pengawas skimming the page.

## Where it is used

The picture side of a `SplitBand` section (`IconPanel` without children, `inertia/components/marketing/sections.tsx`),
in a 16:10 rounded box about 560 px wide from 1024 px; hidden on phones. The box keeps its soft surface background
and border; the scene is centred on it with about 6 % margin. Decorative (`alt=""`, `aria-hidden`): the HTML heading
and text carry the meaning.

| File | Page and section (`id`) | Heading in the page |
| --- | --- | --- |
| `guru-di-kelas` | `/untuk-guru` `#di-kelas` | "Di kelas, cukup satu tangan" |
| `guru-nilai` | `/untuk-guru` `#nilai-rapor` | "Nilai dan rapor tanpa menyalin ulang" |
| `kepsek-mengajar` | `/untuk-kepala-sekolah` `#masih-mengajar` | "Masih mengajar? Tetap pakai menu guru" |
| `kepsek-data` | `/untuk-kepala-sekolah` `#data-sekolah` | "Data sekolah tetap milik sekolah" |
| `pengawas-binaan` | `/untuk-pengawas` `#sekolah-binaan` | "Cara menambah sekolah binaan" |
| `pengawas-pkks` | `/untuk-pengawas` `#pkks` | "PKKS dan laporan kepengawasan" |

## Composition

- Small cut-away dioramas on one slab each, one clear subject in the middle 70 %, at most one wall. All six share one
  slab size, grid scale and light, and match the 009 heroes of the same pages.
- **guru-di-kelas:** a classroom corner: `GURU-A` (`ponsel`, phone in the accent) standing at the front, the other hand
  free, taking the roll; four pupils (`MURID-1`, `MURID-3`, `MURID-5`, `MURID-6`, `duduk`) at two `meja-murid`, one
  seat empty with a `tas-sekolah` missing (the absent pupil).
- **guru-nilai:** `GURU-C` `duduk` at `meja-guru`, holding a phone (accent) flat above a sheet of multiple-choice
  bubbles (abstract dots in rows) as if scanning it; a `tumpukan-kertas` of sheets beside, `pensil`.
- **kepsek-mengajar:** `KEPSEK` (`menunjuk`) at the `papan-tulis` in front of `MURID-2` and `MURID-4` (`duduk`); a `map` in the accent on the teacher's desk.
- **kepsek-data:** a school office corner: a `lemari-arsip` with its drawers closed and a small padlock on it in the
  accent (new part), `KEPSEK` (`berdiri`) beside it holding a `map`; a `tanaman`.
- **pengawas-binaan:** a patch of school ground at the gate: a simple low gate and fence (new part, no sign, no
  letters), a `pohon`, `pengawas` (`berdiri`) with a laptop bag on his shoulder greeting `KEPSEK` (`berdiri`); the
  laptop bag in the accent.
- **pengawas-pkks:** `pengawas` `duduk` at a table with an open binder of checklist rows (abstract ticks and bars,
  new part from `map`) and a `laptop` with abstract bars; one checklist binder tab in the accent; `gelas-teh`.

## Characters (cast in `ai/style-guide.md` §3)

- `GURU-A`, `GURU-C`, `KEPSEK`, `pengawas`, `MURID-1…6` as listed, from the kit (`ai/generated/kit/cast/`), with the
  same clothes as in their 009 heroes.

## Setting and props

- Kit props (`ai/generated/kit/props/`); new parts (padlock, gate and fence, checklist binder) drawn with the kit's
  rules into `ai/generated/src/site-role-sections/parts/`.
- Papers and screens show only abstract dots, bars and ticks; no numbers.

## Colour and light

Warm natural palette, same soft afternoon light as the 009 heroes; one accent object each as listed.

## Avoid

- Readable UI, scores, names or numbers; a pupil alone with an adult in a closed room; a crying or punished pupil
- Everything in the style guide: §2 "Respect rules", §10 "Never" and §11 "Rules for every illustration"

## Drawing notes

```
3D isometric vector illustration (SVG), true isometric projection with axes at 30°, no perspective. Flat fills only, three tones per solid (top lightest, left middle, right darkest, light from the upper left), no outlines, no textures, no noise, no blur, no glow. Warm natural palette from ai/style-guide.md §5 (chalk white, paper cream, sand, terracotta, sage, wood brown, soft ink blue) with exactly one accent object in #0068DB. An Indonesian primary school, everyday and real, built as a calm cut-away diorama on an isometric slab with visible thickness, transparent around it. Small isometric people about six heads tall with simple faces (two dot eyes, no mouth), busy with a task, never facing the viewer. Modest neat clothing. No text, letters, numbers, Arabic or other script, logos, emblems, flags with text or watermarks anywhere; boards, books and screens show only abstract bars and blocks.

Six small matching section scenes, each on one slab with at most one wall: (di kelas) a Javanese teacher in a white hijab and khaki uniform stands at the front of a classroom holding a blue phone in one hand to take the roll, four pupils at paired wooden desks, one seat empty; (nilai) a Balinese teacher at her desk holds a blue phone flat above a multiple-choice sheet of abstract dots as if scanning it, a stack of sheets and a pencil beside her; (kepala sekolah mengajar) a Chinese-Indonesian principal with short grey hair points at a whiteboard of abstract bars in front of two pupils, a blue folder on the desk; (data sekolah) the principal beside a closed filing cabinet with a small blue padlock, a pot plant; (sekolah binaan) an older Minang school supervisor in a black peci with a blue laptop bag greets the principal at a low school gate under a tree, no sign; (PKKS) the supervisor at a table with an open checklist binder of abstract ticks with one blue tab, a laptop with abstract bars and a glass of tea.
```

## Files

| File (`ai/generated/install/img/…`) | viewBox |
| --- | --- |
| `section/guru-di-kelas.svg` | `0 0 800 500` |
| `section/guru-nilai.svg` | `0 0 800 500` |
| `section/kepsek-mengajar.svg` | `0 0 800 500` |
| `section/kepsek-data.svg` | `0 0 800 500` |
| `section/pengawas-binaan.svg` | `0 0 800 500` |
| `section/pengawas-pkks.svg` | `0 0 800 500` |

## Alt text (Indonesian, used in the view)

Decorative: `alt=""` (the section heading and text carry the meaning).

## Acceptance checks

- [ ] `python3 ai/tools/check_assets.py 012` passes (`viewBox` 16:10, ≤ 100 KB each)
- [ ] All six match each other and the 009 heroes in grid, scale, tones, slab and clothes
- [ ] Each scene reads at 560 px wide on `#FFFFFF`, `#F2F2F7`, `#000000` and `#1C1C1E`
- [ ] Respect rules (style guide §2) checked; no numbers or letters on any sheet or screen
