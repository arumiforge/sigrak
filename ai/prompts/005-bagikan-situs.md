---
id: 005
name: bagikan-beranda, bagikan-fitur, bagikan-harga
kind: isometric
area: share
ratio: 40:21
batch: site-share
status: requested
---

# 005 — bagikan-beranda, bagikan-fitur, bagikan-harga

> Restyled to 3D isometric vector illustration (SVG) on 2026-12-07 (D-516). The first delivery (gouache
> paintings) was closed unmerged; only the style changed, the content of this brief stays.

## Purpose

The picture WhatsApp, Telegram and search results show when someone shares a sigrak.com page. It should say "a tool
for SD and MI teachers" at thumbnail size, calm and real.

## Where it is used

`og:image` / `twitter:image` of `/` (bagikan-beranda), `/fitur` (bagikan-fitur) and `/harga` (bagikan-harga),
written by `inertia/components/marketing/public_head.tsx` (server-rendered, D-503). Shown at 1200 × 630 and as small
as 300 × 157 in chat previews. The left 40 % stays empty paper for the wordmark, which the app does **not** add to the
image; previews show the page title beside the picture.

## Composition

- Subject in the right 55 % of the frame, readable as a silhouette at 300 px wide; left 40 % plain paper cream.
- **bagikan-beranda:** a teacher at a desk after class with a phone in one hand and a printed lesson plan (abstract
  lines) on the desk.
- **bagikan-fitur:** five isometric tabs on a workbook cover, each tab a different warm colour, no letters.
- **bagikan-harga:** an open school receipt book page with a ruled table of abstract marks and a pencil, no numbers.

## Characters (cast in `ai/style-guide.md` §3)

- bagikan-beranda: `GURU-A` (Bu Ratna), seated, looking at her phone, relaxed. bagikan-fitur, bagikan-harga: none.

## Setting and props

- Wooden teacher's desk, a mug, a pencil case; the classroom only hinted at (louvre window light on the paper).

## Colour and light

Warm natural palette on paper cream; the single blue accent (`#0068DB`) is the phone case (beranda), one tab (fitur)
or the pencil (harga).

## Avoid

- Laptops, screens with readable UI, money, coins, price tags, percentage signs
- Everything in the style guide: §2 "Respect rules", §10 "Never" and §11 "Rules for every illustration"

## Drawing notes

```
3D isometric vector illustration (SVG), true isometric projection with axes at 30°, no perspective. Flat fills only, three tones per solid (top lightest, left middle, right darkest, light from the upper left), no outlines, no textures, no noise, no blur, no glow. Warm natural palette from ai/style-guide.md §5 (chalk white, paper cream, sand, terracotta, sage, wood brown, soft ink blue) with exactly one accent object in #0068DB. An Indonesian primary school, everyday and real, built as a calm cut-away diorama on an isometric slab with visible thickness, transparent around it. Small isometric people about six heads tall with simple faces (two dot eyes, no mouth), busy with a task, never facing the viewer. Modest neat clothing. No text, letters, numbers, Arabic or other script, logos, emblems, flags with text or watermarks anywhere; boards, books and screens show only abstract bars and blocks.

Wide share card: the SVG starts with one full-size paper-cream rectangle (#F7F2EB) as the background (share images cannot be transparent; this is the one exception to style guide §6), no frame. The left 40 percent of the frame is empty paper. The subject stands on a small isometric slab or directly on the paper.

(beranda) On the right, an Indonesian SD teacher in a white hijab and khaki uniform with reading glasses on a cord sits at a wooden desk after class, looking at a phone in a clear blue case, a printed lesson plan with abstract lines beside her, soft window light.
(fitur) On the right, a closed school workbook seen from above with five isometric tabs along its edge in terracotta, sage, sand, wood brown and one clear blue, no letters.
(harga) On the right, an open school receipt book page seen from above with a ruled table of abstract pencil marks and a clear blue pencil lying across it, no numbers.
```

## Files

| File (`ai/generated/install/img/…`) | viewBox |
| --- | --- |
| `share/bagikan-beranda.svg`, plus `share/bagikan-beranda.jpg` and `share/bagikan-beranda.webp` (1200 × 630, ≤ 180 KB each) | `0 0 1200 630` |
| `share/bagikan-fitur.svg`, plus `share/bagikan-fitur.jpg` and `share/bagikan-fitur.webp` (1200 × 630, ≤ 180 KB each) | `0 0 1200 630` |
| `share/bagikan-harga.svg`, plus `share/bagikan-harga.jpg` and `share/bagikan-harga.webp` (1200 × 630, ≤ 180 KB each) | `0 0 1200 630` |

## Alt text (Indonesian, used in the view)

- bagikan-beranda: "Guru SD membaca ponsel di meja kelas setelah pelajaran, di samping RPM yang sudah dicetak."
- bagikan-fitur: "Buku kerja guru dengan lima pembatas warna-warni."
- bagikan-harga: "Buku kuitansi sekolah yang terbuka dengan pensil biru."

## Acceptance checks

- [ ] `python3 ai/tools/check_assets.py 005` passes (SVG ≤ 150 KB; JPG and WebP 1200 × 630, ≤ 180 KB each)
- [ ] Left 40 % really empty; no text, letters, numbers or marks that look like prices anywhere
- [ ] Subject still clear at 300 × 157
- [ ] Respect rules (style guide §2) checked
