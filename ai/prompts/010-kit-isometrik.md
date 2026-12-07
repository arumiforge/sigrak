---
id: 010
name: kit-isometrik
kind: kit                               # checked by check_assets.py (kit rules below)
batch: iso-kit
status: requested
---

# 010 — kit-isometrik (shared isometric kit: grid helper, palette, cast, props)

## Purpose

Every illustration of SIGRAK (D-516) is drawn from **one shared kit**, so the people, furniture, grid and colours are
the same in every image. Briefs 001, 002, 005–009 are built from this kit and start only after it is merged.

## Where it is used

Not shown in the app. Codex uses it as the source for every later illustration (`ai/generated/src/<batch>/build.py`
imports `ai/generated/kit/iso.py` and places the kit's SVG parts). Claude and the owner review it as a cast sheet.

## Grid and units

- One grid unit = 16 SVG units. Axes (style guide §6): `x` runs to the lower right at 30° below the horizontal,
  `y` to the lower left at 30° below the horizontal, `z` straight up. Screen position of `(x, y, z)`:
  `sx = (x - y) * cos(30°) * 16`, `sy = (x + y) * sin(30°) * 16 - z * 16`.
- Light from the upper left: faces pointing up (`+z`) take the **top** tone, faces pointing along `+y` (towards the
  lower left) take the **left** tone, faces pointing along `+x` (towards the lower right) take the **right** tone.
- Scale: a door is 13 units high, a desk 5, a chair seat 3, an adult standing about 11, a pupil standing about 8.

## Files

| File (`ai/generated/kit/…`) | What |
| --- | --- |
| `iso.py` | Python 3.9+ helper, standard library only: `iso(x, y, z)`, `box(x, y, z, w, d, h, colour)` returning the three visible faces with the right tones, `slab(...)` (the diorama base: paper-cream top, sand sides, 1 unit thick), `place(svg_part, x, y, z, facing)`, `write_svg(path, view_box, parts)` (one decimal, no `<style>`), and `palette` loaded from `palette.json` |
| `palette.json` | The colours of style guide §5 exactly: `{"chalk-white": ["#FBF8F1", "#ECE6D8", "#D9D1BF"], …, "accent": ["#0068DB", "#0057B8", "#004A9C"], "skin": [[lit, shaded], …], "hair": …, "detail": …}` |
| `cast/<code>-<pose>-<facing>.svg` | Every person of style guide §3 plus the two extras of brief 009, in every pose below, both facings |
| `props/<name>-<facing>.svg` | The props below, both facings where the prop is not symmetric |
| `README.md` | One page in English: units, axes, file names, how a build script uses `iso.py` and the parts |

Every SVG part is drawn with its **anchor at (0, 0)**: the point on the floor under the middle of the figure or prop,
so `place()` only translates it. `viewBox` tight around the part.

### Cast (`<code>`, lower case)

`guru-a`, `guru-b`, `guru-c`, `guru-d`, `guru-e`, `kepsek`, `murid-1` … `murid-6`, `operator` (brief 009 extra:
about 25, Javanese features, short hair, plain shirt, blue lanyard in the accent), `pengawas` (brief 009 extra: about
55, Minang features, black peci, batik shirt).

Poses (`<pose>`): `berdiri` (standing, hands at a task height), `duduk` (sitting on a chair, hands on a desk),
`menunjuk` (standing, one arm pointing forward and down), `ponsel` (standing, holding a phone at chest height; the
phone in the soft ink blue; the build script recolours it to the accent when the brief says so). `murid-4` has
`kursi-roda` (in the wheelchair, hands on the desk) and `kursi-roda-jalan` (pushing the wheels) instead of `berdiri`,
`duduk`, `menunjuk`.

Facings (`<facing>`): `kiri` (looking towards the lower left, along `+y`) and `kanan` (towards the lower right, along
`+x`). Draw both: mirroring would swap the light.

Look (style guide §3, §7): about six heads tall, simple rounded shapes, two dot eyes in `#3A3631` only on faces that
turn towards the viewer, no mouth, hands as rounded shapes. Each person keeps one skin tone from §5 and the clothes of
§3: `guru-a` khaki ASN uniform (sand) and white hijab, reading glasses on a cord; `guru-b` batik shirt (terracotta
two-tone), short curly hair, lanyard in soft ink blue; `guru-c` batik blouse, low bun, no hijab, no flower in the
hair; `guru-d` black peci, light green shirt (sage); `guru-e` olive hijab (sage, darker), long tunic; `kepsek` short
grey hair, dark blazer (soft ink blue right tone) over batik; pupils in the SD uniform (chalk white shirt, terracotta
shorts, trousers or long skirt) — `murid-1` white hijab and long skirt, `murid-2` boy with short hair, `murid-3` girl
with a ponytail, `murid-4` boy in a wheelchair, `murid-5` boy with a hearing aid, `murid-6` girl with a white hijab.
For MI scenes the build script recolours pupil uniforms to the MI uniform (sage long sleeves; boys get a black peci
part `props/peci-murid.svg`); keep uniform colours as separate paths so a recolour is a colour swap.

### Props (`<name>`)

`meja-murid` (pair desk), `meja-guru`, `kursi`, `papan-tulis` (whiteboard with abstract blocks), `jendela-nako`
(louvre window, for a wall), `pintu` (wooden door, open and `-tutup` closed), `rak-buku`, `lemari-arsip`, `tanaman`
(pot plant), `kipas-angin` (ceiling fan), `papan-gabus` (cork board), `rak-sepatu`, `tas-sekolah`, `buku`,
`buku-terbuka`, `map` (folder), `tumpukan-kertas`, `ponsel`, `laptop`, `gelas-teh`, `termos`, `kotak-kue`,
`tempat-pensil`, `kaca-pembesar`, `lonceng`, `kotak-kartu` (index-card box), `pensil`, `bendera` (red and white,
small, correct way up, on a short pole), `keran-wudu` (a row of wudu taps on a low wall), `mushola` (a small simple
building, no dome ornament, no script), `pohon` (a mango tree), `peci-murid`, `kursi-roda` (empty).

Walls and floors are not parts: `iso.py` draws them with `box()` and `slab()`.

## Demo

`ai/generated/demo/kit.html` (linked from `ai/generated/demo/index.html`): every cast file in a grid labelled with
its file name, every prop, and one sample diorama (a small classroom corner with `guru-a` at `meja-guru` and two
pupils at a `meja-murid`) built with `iso.py`, each shown on `#FFFFFF`, `#F2F2F7`, `#000000` and `#1C1C1E`.

## Rules

- SVG rules of style guide §6 (allowed elements only, no `<style>`, filters, masks, text or external references).
- Each part ≤ 12 KB; colours only from `palette.json`; no accent blue in any part except `operator`'s lanyard (the
  build scripts recolour one object per image to the accent).
- Respect rules of style guide §2: hijab covers hair and neck, peci straight and black, clothes modest; disabilities
  shown plainly as part of daily life.

## Alt text

None: the kit is not shown in the app.

## Acceptance checks

- [ ] `python3 ai/tools/check_assets.py 010` passes (all cast and prop files present, SVG rules, budgets, palette)
- [ ] `python3 ai/generated/kit/iso.py` runs without error and writes the sample diorama used on the demo page
- [ ] The cast sheet shows every person recognisably the same across poses and facings
- [ ] Light and tones are right in both facings (top lightest, `+y` faces middle, `+x` faces darkest)
- [ ] Respect rules (style guide §2) checked on every figure
