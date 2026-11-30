---
id: 009
name: peran-guru, peran-kepala-sekolah, peran-operator, peran-pengawas, jenjang-sd-hero, jenjang-mi-hero
kind: painting
area: hero
generate: landscape 1536x1024
background: transparent
variants: light
batch: site-roles
status: requested
---

# 009 — peran-guru, peran-kepala-sekolah, peran-operator, peran-pengawas, jenjang-sd-hero, jenjang-mi-hero

## Purpose

Each role and level page of `sigrak.com` opens with the reader's own working day, so a teacher, principal, operator
or pengawas recognises their job before reading a word (docs/drafts/marketing-site/pages/*.md, "Visual" lines).

## Where it is used

The hero of `/untuk-guru`, `/untuk-kepala-sekolah`, `/untuk-operator`, `/untuk-pengawas`, `/sd` and `/madrasah`
(`StoryHero` in `inertia/components/marketing/sections.tsx`). The picture sits beside the heading from 1024 px, in a
4:3 box about 450 px wide; on phones it is hidden, the text comes first. It replaces the CSS placeholder drawn there
today (`HeroScene`: a soft gradient with the page's icon).

## Composition

- Landscape, subject in the middle 70 %, safe to crop to 4:3; the six scenes share one eye level and light.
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
- Everything in the style guide: §2 "Respect rules", §10 "Never" and §11 "Rules for every painting"

## Prompt

```
Hand-painted gouache and pencil illustration, warm natural palette (chalk white, paper cream, terracotta, sage, sand, soft ink blue, wood brown) with one small clear blue (#0068DB) accent, cleaner and brighter than the soft ink blue. Indonesian primary school, everyday and real, seen by a teacher who works there. Calm soft daylight, gentle visible brush texture, clear silhouettes, simple flat-ish shading. People are busy with a task, not posing or smiling at the camera. Modest neat clothing. No text, letters, numbers, Arabic or other script, logos, emblems, flags with text or watermarks anywhere; boards, books and screens show only abstract shapes.

Isolated vignette on a fully transparent background, edges fading softly into transparency, no floor shadow box, no frame, no glow, halo or light rim around the figures. Colours must read on both a white page and a black page (#000000) with dark grey cards (#1C1C1E).

Six matching landscape scenes in the same style and light: (guru) a Javanese teacher in a white hijab and batik at her desk after school with a printed lesson plan and a cup of tea, pupils' drawings of abstract shapes on the wall, a blue folder; (kepala sekolah) a Chinese-Indonesian principal with short grey hair in a dark blazer over batik walking a school corridor with a phone, waving to a young Papuan teacher at a classroom door; (operator) a young school operator with a blue lanyard at a laptop in the school office, blank class name cards on the desk; (pengawas) an older Minang school supervisor in a black peci and batik with the principal at a table, both looking at a laptop with abstract bar shapes, a laptop bag on a chair; (SD) a Balinese teacher in a public primary classroom in a small town, pupils in red-and-white uniforms with and without hijab at shared wooden desks, one pupil with a hearing aid; (MI) a Bugis teacher in an olive hijab reading a printed lesson plan with madrasah pupils gathered around a table, one pupil in a wheelchair, a small mushola seen through the window.
```

## Files

| Variant | Master | Installed (`ai/generated/install/img/…`) |
| --- | --- | --- |
| light | `ai/generated/peran-guru.webp` | `hero/peran-guru.webp` |
| light | `ai/generated/peran-kepala-sekolah.webp` | `hero/peran-kepala-sekolah.webp` |
| light | `ai/generated/peran-operator.webp` | `hero/peran-operator.webp` |
| light | `ai/generated/peran-pengawas.webp` | `hero/peran-pengawas.webp` |
| light | `ai/generated/jenjang-sd-hero.webp` | `hero/jenjang-sd-hero.webp` |
| light | `ai/generated/jenjang-mi-hero.webp` | `hero/jenjang-mi-hero.webp` |

## Alt text (Indonesian, used in the view)

- peran-guru: "Guru kelas di mejanya sepulang sekolah, dengan RPM tercetak dan secangkir teh."
- peran-kepala-sekolah: "Kepala sekolah berjalan di lorong sekolah sambil menyapa guru di pintu kelas."
- peran-operator: "Operator sekolah menyiapkan awal tahun ajaran di depan laptop."
- peran-pengawas: "Pengawas dan kepala sekolah memeriksa laptop bersama."
- jenjang-sd-hero: "Guru SD di kelas bersama murid berseragam merah putih."
- jenjang-mi-hero: "Guru MI membaca RPM bersama murid madrasah di sekeliling meja."

## Acceptance checks

- [ ] `python3 ai/tools/check_assets.py 009` passes (1100 px, ≤ 220 KB each)
- [ ] All six crop cleanly to 4:3 and match in light, scale and style
- [ ] No script of any kind; respect rules (style guide §2) checked
