---
id: 011
name: bagikan-guru, bagikan-kepala-sekolah, bagikan-operator, bagikan-pengawas, bagikan-sd, bagikan-madrasah
kind: isometric
area: share
ratio: 40:21
batch: site-share-roles
status: generated
---

# 011 — bagikan-guru, bagikan-kepala-sekolah, bagikan-operator, bagikan-pengawas, bagikan-sd, bagikan-madrasah

## Purpose

The share pictures of the four role pages and the two level pages, so a link sent in a WhatsApp group of teachers,
principals, operators or pengawas shows the reader's own work at thumbnail size. Same look as the share images of
brief 005, so all nine read as one set.

## Where it is used

`og:image` / `twitter:image` of `/untuk-guru` (bagikan-guru), `/untuk-kepala-sekolah` (bagikan-kepala-sekolah),
`/untuk-operator` (bagikan-operator), `/untuk-pengawas` (bagikan-pengawas), `/sd` (bagikan-sd) and `/madrasah`
(bagikan-madrasah), written by `inertia/components/marketing/public_head.tsx`. Shown at 1200 × 630 and as small as
300 × 157 in chat previews. The left 40 % stays empty paper; the app adds no text to the image.

## Composition

- Exactly the layout of brief 005: one full-size `#F7F2EB` rectangle first, the left 40 % empty paper, the subject on
  a small slab in the right 55 %, readable as a silhouette at 300 px wide.
- Each subject is a **tighter crop of the matching hero scene of brief 009** (same people, clothes, props and accent
  object), rebuilt from the kit at a larger scale so the people are about 1.5 times their size in the hero. Keep only
  the people and the two or three props that tell the story; drop walls where they crowd the frame.
  - **bagikan-guru:** from `peran-guru`: `GURU-A` `duduk` at `meja-guru`, the folder (`map`) in the accent,
    `gelas-teh`.
  - **bagikan-kepala-sekolah:** from `peran-kepala-sekolah`: `KEPSEK` (`ponsel`, the phone in the accent) and
    `GURU-B` at an open `pintu`.
  - **bagikan-operator:** from `peran-operator`: `operator` `duduk` at a `laptop`, blank class name cards, the
    lanyard in the accent.
  - **bagikan-pengawas:** from `peran-pengawas`: `pengawas` and `KEPSEK` `duduk` at a table with a `laptop` (abstract
    bars), the mug in the accent.
  - **bagikan-sd:** from `jenjang-sd-hero`: `GURU-C` with `MURID-1` and `MURID-2` at one shared `meja-murid`, a
    `buku` in the accent.
  - **bagikan-madrasah:** from `jenjang-mi-hero`: `GURU-E` with `MURID-4` and `MURID-6` (MI uniform recolour,
    `peci-murid` on the boy) at a table, a `buku` in the accent.

## Characters (cast in `ai/style-guide.md` §3)

- As listed above; exactly the same recolours and clothes as in the delivered brief 009 files.

## Setting and props

- Kit props only (`ai/generated/kit/props/`). Papers and screens show only abstract bars.

## Colour and light

Warm natural palette on paper cream; one blue accent object per image, the same object as in its 009 hero.

## Avoid

- Laptops or phones with readable UI, money, numbers, school names or logos
- Everything in the style guide: §2 "Respect rules", §10 "Never" and §11 "Rules for every illustration"

## Drawing notes

```
3D isometric vector illustration (SVG), true isometric projection with axes at 30°, no perspective. Flat fills only, three tones per solid (top lightest, left middle, right darkest, light from the upper left), no outlines, no textures, no noise, no blur, no glow. Warm natural palette from ai/style-guide.md §5 (chalk white, paper cream, sand, terracotta, sage, wood brown, soft ink blue) with exactly one accent object in #0068DB. An Indonesian primary school, everyday and real, built as a calm cut-away diorama on an isometric slab with visible thickness, transparent around it. Small isometric people about six heads tall with simple faces (two dot eyes, no mouth), busy with a task, never facing the viewer. Modest neat clothing. No text, letters, numbers, Arabic or other script, logos, emblems, flags with text or watermarks anywhere; boards, books and screens show only abstract bars and blocks.

Wide share card: the SVG starts with one full-size paper-cream rectangle (#F7F2EB) as the background (share images cannot be transparent; this is the one exception to style guide §6), no frame. The left 40 percent of the frame is empty paper. The subject stands on a small isometric slab on the right, a closer crop of the matching role or level hero scene with the same people, clothes and blue accent object.
```

## Files

| File (`ai/generated/install/img/…`) | viewBox |
| --- | --- |
| `share/bagikan-guru.svg`, plus `.jpg` and `.webp` (1200 × 630, ≤ 180 KB each) | `0 0 1200 630` |
| `share/bagikan-kepala-sekolah.svg`, plus `.jpg` and `.webp` | `0 0 1200 630` |
| `share/bagikan-operator.svg`, plus `.jpg` and `.webp` | `0 0 1200 630` |
| `share/bagikan-pengawas.svg`, plus `.jpg` and `.webp` | `0 0 1200 630` |
| `share/bagikan-sd.svg`, plus `.jpg` and `.webp` | `0 0 1200 630` |
| `share/bagikan-madrasah.svg`, plus `.jpg` and `.webp` | `0 0 1200 630` |

## Alt text (Indonesian, used in the view)

Share images carry no alt in the page; chat previews show the page title. For `og:image:alt`:

- bagikan-guru: "Guru kelas di mejanya sepulang sekolah."
- bagikan-kepala-sekolah: "Kepala sekolah menyapa guru di pintu kelas."
- bagikan-operator: "Operator sekolah bekerja di depan laptop."
- bagikan-pengawas: "Pengawas dan kepala sekolah memeriksa laptop bersama."
- bagikan-sd: "Guru SD bersama murid berseragam merah putih."
- bagikan-madrasah: "Guru MI bersama murid madrasah di sekeliling meja."

## Acceptance checks

- [ ] `python3 ai/tools/check_assets.py 011` passes (`viewBox` 40:21, ≤ 150 KB SVG, JPG and WebP 1200 × 630 ≤ 180 KB)
- [ ] Same layout, slab and paper colour as the three images of brief 005
- [ ] Each subject still reads at 300 × 157 on the demo page
- [ ] Same people and clothes as the matching 009 hero; respect rules (style guide §2) checked
