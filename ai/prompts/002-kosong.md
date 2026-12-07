---
id: 002
name: kosong-murid, kosong-dokumen, kosong-bank-soal, kosong-jadwal, kosong-pencarian, kosong-notifikasi
kind: isometric
area: state
ratio: 1:1
batch: states-empty
status: requested
---

# 002 — kosong (empty-state set)

> Restyled to 3D isometric vector illustration (SVG) on 2026-12-07 (D-516). The first delivery (gouache
> paintings) was closed unmerged; only the style changed, the content of this brief stays.

## Purpose

Six small isometric illustrations for honest empty states (`docs/fondasi/ui.md`: "what it means + the next step"). They make an empty
list feel like the start of work, not an error, and show the app's people and places in small, quiet moments.

## Where it is used

The shared Empty state component (`docs/final/design-system.md`, Feedback): illustration above a sentence-case title, one
line of explanation and the next-step button, all in HTML. Shown at about 160 px at 360 px wide and about 240 px at
1280 px, centred above the text in a card or table area. Decorative: the HTML text carries the meaning.

| File | Shown when |
| --- | --- |
| `kosong-murid` | Class has no pupils yet ("Belum ada murid. Tambahkan satu per satu atau impor dari Excel.") |
| `kosong-dokumen` | No RPM, LKPD or other documents yet |
| `kosong-bank-soal` | Question bank is empty |
| `kosong-jadwal` | No timetable or no lessons today |
| `kosong-pencarian` | A search or filter finds nothing |
| `kosong-notifikasi` | No notifications |

## Composition

- Each one a small, centred isometric object group (or a tiny cut-away for the two with people) with one subject, readable at 160 px: simple silhouette, little detail, generous
  transparent space around it.
- Same grid, scale, tone set and slab look across all six so they look like one set; the subject fills about 70 % of the
  square.

## Characters (cast in `ai/style-guide.md` §3)

- `kosong-murid`: `MURID-4` (wheelchair) and `MURID-1` (white hijab) arriving at an empty classroom doorway, bags on
  their backs; seen from behind and the side.
- `kosong-jadwal`: `GURU-E` Bu Siti (MI, olive hijab) pinning a blank timetable sheet on a cork board, seen from the side.
- The other four: no people.

## Setting and props

- `kosong-dokumen`: an empty wooden teacher's desk with a neat empty folder, a pen and a glass of tea.
- `kosong-bank-soal`: an open wooden box of blank index cards, a pencil resting on top.
- `kosong-pencarian`: a magnifying glass lying on an open notebook with blank pages, a small pot plant beside it.
- `kosong-notifikasi`: a school bell (hand bell) resting quietly on a stack of closed books.
- Every paper, card, sheet and page is blank or shows abstract lines only.

## Colour and light

Light from the upper left in all six (style guide §6). Cream, sand, wood brown, sage. One small blue accent (`#0068DB`) per image:
a bag (`kosong-murid`), the folder (`kosong-dokumen`), a card divider (`kosong-bank-soal`), a push pin (`kosong-jadwal`),
the magnifying-glass handle (`kosong-pencarian`), a book spine (`kosong-notifikasi`).

## Avoid

- Sad, lonely or "error" moods; cobwebs, dust, tumbleweed, empty-box clichés, question marks.
- Cartoon mascots, emoji faces on objects, flat vector icon style.
- Everything in the style guide: §2 "Respect rules", §10 "Never" and §11 "Rules for every illustration"

## Drawing notes

Use the same blocks for every file; only the last paragraph changes.

```
3D isometric vector illustration (SVG), true isometric projection with axes at 30°, no perspective. Flat fills only, three tones per solid (top lightest, left middle, right darkest, light from the upper left), no outlines, no textures, no noise, no blur, no glow. Warm natural palette from ai/style-guide.md §5 (chalk white, paper cream, sand, terracotta, sage, wood brown, soft ink blue) with exactly one accent object in #0068DB. An Indonesian primary school, everyday and real, built as a calm cut-away diorama on an isometric slab with visible thickness, transparent around it. Small isometric people about six heads tall with simple faces (two dot eyes, no mouth), busy with a task, never facing the viewer. Modest neat clothing. No text, letters, numbers, Arabic or other script, logos, emblems, flags with text or watermarks anywhere; boards, books and screens show only abstract bars and blocks.

<paragraph for the file, below>
```

- `kosong-murid`: Small centred isometric scene: two Indonesian primary-school pupils seen from behind and the side, arriving at the open wooden doorway of an empty classroom. One girl in a white hijab and the red-and-white school uniform with a long skirt; one boy in a wheelchair in the same uniform with a blue school bag on the back of his chair. Inside the door, empty paired wooden desks. Simple, hopeful, a fresh start.
- `kosong-dokumen`: Small centred isometric scene: an empty wooden teacher's desk seen from the front at a slight angle, with one neat closed blue folder, a pen and a glass of tea. Simple, calm, ready to begin.
- `kosong-bank-soal`: Small centred isometric scene: an open wooden box of blank white index cards with one blue card divider, a pencil resting on top. Simple, tidy, ready to fill.
- `kosong-jadwal`: Small centred isometric scene: an Indonesian woman teacher of about 28 in an olive hijab and long tunic, seen from the side, pinning a blank timetable sheet with an empty grid onto a cork board with a blue push pin. Simple, organised.
- `kosong-pencarian`: Small centred isometric scene: a magnifying glass with a blue handle lying on an open notebook with blank pages, a small pot plant beside it. Simple, quiet, nothing found yet.
- `kosong-notifikasi`: Small centred isometric scene: a brass hand-held school bell resting quietly on a small stack of closed books, one book with a blue spine. Simple, peaceful, nothing new.

## Files

| File (`ai/generated/install/img/…`) | viewBox |
| --- | --- |
| `state/kosong-murid.svg` | `0 0 480 480` |
| `state/kosong-dokumen.svg` | `0 0 480 480` |
| `state/kosong-bank-soal.svg` | `0 0 480 480` |
| `state/kosong-jadwal.svg` | `0 0 480 480` |
| `state/kosong-pencarian.svg` | `0 0 480 480` |
| `state/kosong-notifikasi.svg` | `0 0 480 480` |

## Alt text (Indonesian, used in the view)

Decorative: `alt=""` and `aria-hidden="true"`; the empty-state title and text in HTML say what is missing.

## Acceptance checks

- [ ] `python3 ai/tools/check_assets.py 002` passes (all six files, `viewBox` 1:1, ≤ 40 KB each)
- [ ] No text, letters, numbers or marks on any paper, card, board or book
- [ ] Reads on `#FFFFFF`, `#000000` and `#1C1C1E` (demo page)
- [ ] The six look like one set (grid, scale, tones) when shown side by side at 160 px
- [ ] Respect rules (style guide §2): hijab covers hair, wheelchair shown as an ordinary part of the scene
