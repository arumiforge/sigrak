---
id: NNN
name: <kebab-name>                      # file base name, Indonesian kebab-case; a set lists several, comma separated
kind: isometric                         # 3D isometric vector illustration, SVG (style guide §6, D-516)
area: hero | section | guide | state | share | ikon | langkah
ratio: 4:3                              # viewBox width:height, e.g. 3:2, 4:3, 1:1, 16:7, 40:21 (share)
batch: <batch-slug>                     # pull request group, e.g. pages-login
status: requested                       # requested → generated (Codex) → done (Claude)
---

# NNN — <kebab-name>

## Purpose

<What the viewer should feel or understand.>

## Where it is used

<Route and component; where the HTML text sits; how big it shows at 360 px and at 1280 px.>

## Composition

- <The diorama: room or ground cut-away, which walls, where the subject sits, which area stays empty.>

## Characters (cast in `ai/style-guide.md` §3, drawn as in §7)

- <Cast codes, clothing, pose. "None." for object-only images.>

## Setting and props

- <Objects (style guide §4); screens and papers show only abstract bars and blocks.>

## Colour

<Main palette colours (style guide §5) and which one object is the accent blue (`#0068DB`).>

## Avoid

- <Things specific to this image>
- Everything in the style guide: §2 "Respect rules", §10 "Never" and §11 "Rules for every illustration"

## Drawing notes

```
<base style block, style guide §8, unchanged>

<one self-contained paragraph per file: diorama, composition, characters, props, mood>
```

## Files

| File (`ai/generated/install/img/…`) | viewBox |
| --- | --- |
| `<area>/<name>.svg` | `0 0 <w> <h>` |

## Alt text (Indonesian, used in the view)

<One short plain sentence that says what the picture shows. No "Gambar …" or "Ilustrasi …". Use `alt=""` only when the brief says the image is decorative.>

## Acceptance checks

- [ ] `python3 ai/tools/check_assets.py NNN` passes
- [ ] True isometric grid (30°), three tones per solid, no outlines, no perspective
- [ ] Empty area really empty; no text, letters, Arabic-like marks or emblems anywhere
- [ ] Reads on `#FFFFFF`, `#000000` and `#1C1C1E` (demo page)
- [ ] Respect rules (style guide §2) checked: religion, dress, people, places
- [ ] <brief-specific checks>
