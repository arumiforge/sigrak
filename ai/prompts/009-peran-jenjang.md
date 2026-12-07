---
id: 009
name: peran-guru, peran-kepala-sekolah, peran-operator, peran-pengawas, jenjang-sd-hero, jenjang-mi-hero
kind: isometric
area: hero
ratio: 4:3
batch: site-roles
status: requested
---

# 009 — peran-guru, peran-kepala-sekolah, peran-operator, peran-pengawas, jenjang-sd-hero, jenjang-mi-hero

> Restyled to 3D isometric vector illustration (SVG) on 2026-12-07 (D-516). The first delivery (gouache
> paintings) was closed unmerged; only the style changed, the content of this brief stays.

## Purpose

Each role and level page of `sigrak.com` opens with the reader's own working day, so a teacher, principal, operator
or pengawas recognises their job before reading a word (docs/drafts/marketing-site/pages/*.md, "Visual" lines).

## Where it is used

The hero of `/untuk-guru`, `/untuk-kepala-sekolah`, `/untuk-operator`, `/untuk-pengawas`, `/sd` and `/madrasah`
(`StoryHero` in `inertia/components/marketing/sections.tsx`). The picture sits beside the heading from 1024 px, in a
4:3 box about 450 px wide; on phones it is hidden, the text comes first. It replaces the CSS placeholder drawn there
today (`HeroScene`: a soft gradient with the page's icon).

## Composition

- Landscape isometric dioramas at 4:3, subject in the middle 70 %; the six scenes share one grid, scale and light.
- **peran-guru:** a guru kelas at her desk after school, a printed lesson plan with a letterhead beside a cup of tea,
  pupils' drawings (abstract shapes) on the wall.
- **peran-kepala-sekolah:** the principal walking along a school corridor with a phone in her hand, waving to a
  teacher at a classroom door.
- **peran-operator:** the school operator in the school office at the start of the school year, new class name cards
  (blank) on the desk, a laptop open.
- **peran-pengawas:** a pengawas at a table with the principal, both looking at a laptop that shows abstract bar
  shapes; a laptop bag on the chair.
- **jenjang-sd-hero:** a guru kelas in a public SD classroom in a small town, pupils with and without hijab at shared
  desks, red-and-white uniforms.
- **jenjang-mi-hero:** a female MI teacher with hijab reading a printed lesson plan, pupils gathered around a table, a
  small mushola visible through the window.

## Characters (cast in `ai/style-guide.md` §3)

- peran-guru: `GURU-A` (Bu Ratna). peran-kepala-sekolah: `KEPSEK` (Bu Lina), `GURU-B` (Pak Yosef) at the door.
- peran-operator: an extra, not in the cast: a school operator about 25, Javanese features, short hair, plain shirt
  with a lanyard (the blue accent).
- peran-pengawas: an extra, not in the cast: a pengawas about 55, Minang features, black peci, batik shirt; with
  `KEPSEK`.
- jenjang-sd-hero: `GURU-C` (Bu Made), `MURID-1…3`, `MURID-5`. jenjang-mi-hero: `GURU-E` (Bu Siti), `MURID-2`,
  `MURID-4`, `MURID-6`.

## Setting and props

- Classrooms, staff room and office of style guide §4. Papers, boards and screens show only abstract shapes.
- MI: everyday and quiet; no legible Arabic or pseudo-Arabic script, no holy book as a prop (style guide §2).

## Colour and light

Same soft afternoon daylight in all six; one small blue accent each (a folder, a lanyard, a book cover, a mug).

## Avoid

- Readable text, numbers, school names, logos, charts with values; posed smiles at the viewer
- Everything in the style guide: §2 "Respect rules", §10 "Never" and §11 "Rules for every illustration"

## Drawing notes

```
3D isometric vector illustration (SVG), true isometric projection with axes at 30°, no perspective. Flat fills only, three tones per solid (top lightest, left middle, right darkest, light from the upper left), no outlines, no textures, no noise, no blur, no glow. Warm natural palette from ai/style-guide.md §5 (chalk white, paper cream, sand, terracotta, sage, wood brown, soft ink blue) with exactly one accent object in #0068DB. An Indonesian primary school, everyday and real, built as a calm cut-away diorama on an isometric slab with visible thickness, transparent around it. Small isometric people about six heads tall with simple faces (two dot eyes, no mouth), busy with a task, never facing the viewer. Modest neat clothing. No text, letters, numbers, Arabic or other script, logos, emblems, flags with text or watermarks anywhere; boards, books and screens show only abstract bars and blocks.

Six matching landscape scenes in the same style and light: (guru) a Javanese teacher in a white hijab and batik at her desk after school with a printed lesson plan and a cup of tea, pupils' drawings of abstract shapes on the wall, a blue folder; (kepala sekolah) a Chinese-Indonesian principal with short grey hair in a dark blazer over batik walking a school corridor with a phone, waving to a young Papuan teacher at a classroom door; (operator) a young school operator with a blue lanyard at a laptop in the school office, blank class name cards on the desk; (pengawas) an older Minang school supervisor in a black peci and batik with the principal at a table, both looking at a laptop with abstract bar shapes, a laptop bag on a chair; (SD) a Balinese teacher in a public primary classroom in a small town, pupils in red-and-white uniforms with and without hijab at shared wooden desks, one pupil with a hearing aid; (MI) a Bugis teacher in an olive hijab reading a printed lesson plan with madrasah pupils gathered around a table, one pupil in a wheelchair, a small mushola seen through the window.
```

## Files

| File (`ai/generated/install/img/…`) | viewBox |
| --- | --- |
| `hero/peran-guru.svg` | `0 0 1100 825` |
| `hero/peran-kepala-sekolah.svg` | `0 0 1100 825` |
| `hero/peran-operator.svg` | `0 0 1100 825` |
| `hero/peran-pengawas.svg` | `0 0 1100 825` |
| `hero/jenjang-sd-hero.svg` | `0 0 1100 825` |
| `hero/jenjang-mi-hero.svg` | `0 0 1100 825` |

## Alt text (Indonesian, used in the view)

- peran-guru: "Guru kelas di mejanya sepulang sekolah, dengan RPM tercetak dan secangkir teh."
- peran-kepala-sekolah: "Kepala sekolah berjalan di lorong sekolah sambil menyapa guru di pintu kelas."
- peran-operator: "Operator sekolah menyiapkan awal tahun ajaran di depan laptop."
- peran-pengawas: "Pengawas dan kepala sekolah memeriksa laptop bersama."
- jenjang-sd-hero: "Guru SD di kelas bersama murid berseragam merah putih."
- jenjang-mi-hero: "Guru MI membaca RPM bersama murid madrasah di sekeliling meja."

## Acceptance checks

- [ ] `python3 ai/tools/check_assets.py 009` passes (`viewBox` 4:3, ≤ 150 KB each)
- [ ] All six match in grid, scale, tones and slab look
- [ ] No script of any kind; respect rules (style guide §2) checked
