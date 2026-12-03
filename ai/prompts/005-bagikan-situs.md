---
id: 005
name: bagikan-beranda, bagikan-fitur, bagikan-harga
kind: painting
area: share
generate: landscape 1536x1024
background: opaque                      # share images cannot be transparent; paper cream F7F2EB
variants: light
batch: site-share
status: generated
---

# 005 — bagikan-beranda, bagikan-fitur, bagikan-harga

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
- **bagikan-fitur:** five hand-drawn chalk tabs on a workbook cover, each tab a different warm colour, no letters.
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
- Everything in the style guide: §2 "Respect rules", §10 "Never" and §11 "Rules for every painting"

## Prompt

```
Hand-painted gouache and pencil illustration, warm natural palette (chalk white, paper cream, terracotta, sage, sand, soft ink blue, wood brown) with one small clear blue (#0068DB) accent, cleaner and brighter than the soft ink blue. Indonesian primary school, everyday and real, seen by a teacher who works there. Calm soft daylight, gentle visible brush texture, clear silhouettes, simple flat-ish shading. People are busy with a task, not posing or smiling at the camera. Modest neat clothing. No text, letters, numbers, Arabic or other script, logos, emblems, flags with text or watermarks anywhere; boards, books and screens show only abstract shapes.

Wide share card on a plain paper-cream background (#F7F2EB), no frame, no glow. The left 40 percent of the frame is empty paper.

(beranda) On the right, an Indonesian SD teacher in a white hijab and khaki uniform with reading glasses on a cord sits at a wooden desk after class, looking at a phone in a clear blue case, a printed lesson plan with abstract lines beside her, soft window light.
(fitur) On the right, a closed school workbook seen from above with five hand-drawn chalk-texture tabs along its edge in terracotta, sage, sand, wood brown and one clear blue, no letters.
(harga) On the right, an open school receipt book page seen from above with a ruled table of abstract pencil marks and a clear blue pencil lying across it, no numbers.
```

## Files

| Variant | Master | Installed (`ai/generated/install/img/…`) |
| --- | --- | --- |
| light | `ai/generated/bagikan-beranda.webp` | `share/bagikan-beranda.webp` (1200 × 630) |
| light | `ai/generated/bagikan-fitur.webp` | `share/bagikan-fitur.webp` (1200 × 630) |
| light | `ai/generated/bagikan-harga.webp` | `share/bagikan-harga.webp` (1200 × 630) |

## Alt text (Indonesian, used in the view)

- bagikan-beranda: "Guru SD membaca ponsel di meja kelas setelah pelajaran, di samping RPM yang sudah dicetak."
- bagikan-fitur: "Buku kerja guru dengan lima pembatas warna-warni."
- bagikan-harga: "Buku kuitansi sekolah yang terbuka dengan pensil biru."

## Acceptance checks

- [ ] `python3 ai/tools/check_assets.py 005` passes (1200 × 630, ≤ 180 KB each)
- [ ] Left 40 % really empty; no text, letters, numbers or marks that look like prices anywhere
- [ ] Subject still clear at 300 × 157
- [ ] Respect rules (style guide §2) checked
