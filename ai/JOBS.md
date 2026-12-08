# Codex jobs

The work list for **Codex**. Every run works through the jobs of this file in order, each exactly as written, with
**one branch and one pull request per job**, until no job is left to do (D-519). Claude writes and orders the jobs,
reviews each pull request and updates the statuses; the owner only starts Codex with the prompt in
[`README.md`](README.md).

## How to run a job (read every time)

1. **Read the rules:** [`../AGENTS.md`](../AGENTS.md), [`CODEX.md`](CODEX.md) and the whole
   [`style-guide.md`](style-guide.md). They win over anything a job or brief says.
2. **Pick the job:** the first job below with `Status: fix`; if there is none, the first with `Status: ready`. Never
   take a job that is `waiting`, `delivered` or `done`, and never take a job you already delivered or fixed in this
   run (on `main` its status still reads `fix` or `ready` until Claude reviews it). A `waiting` job stays waiting
   until its **Needs** are merged into `main`; a job you delivered in this run does not count as merged. If no job is
   left, go to step 10.
3. **Branch:** always start from the latest `main` (`git checkout main && git pull`), never from the branch of the job
   before.
   - `ready`: a new branch `art/codex-<YYYYMMDD>-<batch>` from the latest `main` (`<batch>` from the job).
   - `fix`: check out the branch named in the job's **Pull request** line, merge the latest `main` into it, and work
     there; push to the same branch so the same pull request updates. Do only what the job's **Fixes** list asks.
4. **Make it:** follow the job's steps in order. Read the brief(s) it names in full first. Put every script you write
   in `ai/generated/src/<batch>/` (the job says which), so the files can be rebuilt by running it.
5. **Check:** run every command under the job's **Checks** and fix every failure. Then look at the demo page in a
   headless browser (Chromium/Playwright if you have it) on all four backgrounds and fix anything that does not read.
6. **Status lines** (only these lines outside `ai/generated/`):
   - the job's `Status:` line here → `delivered`, and its `Pull request:` line → the branch name;
   - `status:` in the front matter of each brief the job names → `generated`;
   - the Status column of those briefs in the queue of [`README.md`](README.md) → `generated`.
7. **Commit** as `Arumi Studios <arumiforge@gmail.com>` with the message the job gives (Conventional Commits, no AI
   attribution anywhere).
8. **Pull request** into `main` with the title the job gives and this body (English, no attribution, no links to any
   AI tool):

   ```
   Job J-NN · batch <batch> · brief(s) NNN

   ## Files
   - <path> — <size> — <one line: what it is>

   ## Checks
   <the output of every check command, last lines>

   ## Not done or different from the brief
   <each point with the reason, or "Nothing.">
   ```

9. **Next job.** Go back to step 2 and take the next job. Each job keeps its own branch and pull request; never put
   two jobs in one pull request. Never merge.
10. **End of the run.** When no job is left (or there was none at the start), change nothing more and answer with
    the list of pull requests you opened or updated in this run, one line each (job, branch, pull request). With no
    job at all, answer "No Codex job is ready in ai/JOBS.md."

Several pull requests of one run are open at the same time and all touch `ai/JOBS.md`, `ai/README.md` and
`ai/generated/demo/index.html`. When you merge `main` into a branch later and one of these files conflicts, take
`main`'s version, then apply only your own lines again (your job's status lines, your briefs' queue rows, your demo
link).

Statuses: `waiting` (needs the job named in **Needs** merged first) · `ready` · `delivered` (pull request open,
Claude reviewing) · `fix` (Claude listed fixes; do them on the same branch) · `done` (merged and installed).

## Shared rules for the illustration jobs (J-04 to J-12)

- Build every image from the merged kit (`ai/generated/kit/`, brief 010) with a script
  `ai/generated/src/<batch>/build.py` that imports `ai/generated/kit/iso.py`, places kit parts and writes the files.
  Draw new parts only when the kit has none; put them in `ai/generated/src/<batch>/parts/` with the kit's rules.
- One scale per image; a standing adult stays 11 grid units (one `scale()` on the scene group is allowed). **Size the
  slab to the subject (D-525):** the subject (people and the objects of the story, without slab and shadows) fills at
  least 55 % of the `viewBox` width or height, the drawing is centred, and the front floor is no deeper than the scene
  needs; keep the empty area the brief asks for.
- Contact shadows fit each object's footprint and fall down-right (+x/+y) only, never across a wall.
- The kit's `gelas-teh` is about twice a real tea glass: place it at about 0.55 at its bottom anchor until the kit is
  fixed.
- The **accent blue** goes on exactly the one object the brief names: recolour that part's tones to the `accent`
  tones of `palette.json`. Nothing else is blue except soft ink blue.
- Every image gets a matching entry on `ai/generated/demo/index.html` (or a page linked from it) on `#FFFFFF`,
  `#F2F2F7`, `#000000` and `#1C1C1E`, at its real size at 360 px and at 1280 px.
- Optimise each SVG (coordinates at one decimal, no editor metadata, no unused `defs`); stay within the brief's
  budget.

---

## J-01 — Logo, final set (direction C, lower case)

- **Status:** done
- **Pull request:** `art/codex-20261207-brand-logo` (#93)
- **Batch:** `brand-logo` · **Brief:** [`prompts/004-logo.md`](prompts/004-logo.md) (round 2) · **Needs:** —
- **Script:** `ai/generated/src/brand-logo/build.py`

Steps:

1. Read brief 004 from the top: the **Round 2** section wins over the rest. Open the six reference files in
   `ai/prompts/ref/004-arah-c/`.
2. In `build.py`, read the mark paths from `ref/004-arah-c/sigrak-tanda.svg` and the wordmark paths from
   `ref/004-arah-c/sigrak-tulisan-kecil.svg`. Do not redraw them: the front face and the wordmark are these paths.
3. Build the 3D mark (brief 004, Round 2 table):
   - Flatten each stroke outline to a polygon (at least 8 points per curve segment; `svgpathtools` and `shapely`
     are fine, or write the Bézier flattening yourself).
   - Depth vector `v = d · (cos 30°, −sin 30°)` in SVG coordinates (up and to the right), with `d` = 20 % of the short
     stroke's width.
   - For every outline edge `p0→p1`, the side face is the quad `p0, p1, p1+v, p0+v`. Keep only the quads on the
     visible side (the edge's outward normal points away from the front face's interior in the direction of `v`).
     Give a quad the "up or left" tone when its outward normal points up or left, else the "down or right" tone.
   - Union the quads per tone, subtract the front face, simplify to 0.5 units and write: side faces first (back),
     front face last (front). Grow the `viewBox` by the extrusion.
4. Lockups: take `ref/004-arah-c/sigrak-logo-kecil.svg` and `sigrak-logo-tumpuk-kecil.svg`, keep the wordmark and
   spacing exactly, put the 3D mark where the flat mark was (same front-face size and position).
5. Write the 20 SVGs: the 4 layouts (`sigrak-tanda`, `sigrak-logo-kecil`, `sigrak-logo-tumpuk-kecil`,
   `sigrak-tulisan-kecil`) × the 5 colourways (`""`, `-gelap`, `-hitam`, `-putih`, `-app`) to
   `ai/generated/install/img/logo/`. Colours exactly as the Round 2 table; `-app` with `currentColor`, the mark in
   `<g class="logo__mark">`, the word in `<g class="logo__word">`. No strokes, no `<text>`, ≤ 8 KB each.
6. `favicon.svg`: start from `ref/004-arah-c/sigrak-favicon.svg` (flat, white on the `#0068DB` tile), keep it flat,
   snap to the 16-unit grid, ≤ 2 KB. `favicon.ico` with 16, 32 and 48 px from it (Pillow:
   `img.save("favicon.ico", sizes=[(16,16),(32,32),(48,48)])`), into `ai/generated/install/`.
7. App icons from the 3D mark in the `-putih` tones on `#0068DB`: `apple-touch-icon.png` 180×180 full-bleed opaque;
   `ikon-192.png`, `ikon-512.png` on a rounded square (radius 20 %), transparent outside; `ikon-maskable-192.png`,
   `ikon-maskable-512.png` full-bleed opaque, the mark inside a centred box of about 65 % of the side.
8. PNG exports into `ai/generated/install/img/logo/png/` at the widths of brief 004 ("Files (round 2)") for the
   colourways `""`, `-gelap`, `-hitam`, `-putih`, transparent background, exact widths in the file names. Render SVG
   to PNG with `cairosvg`, `rsvg-convert` or headless Chromium; optimise losslessly (≤ 60 KB up to 640 px wide).
9. `ai/generated/logo/final/lembar.png` (2400×1600, the sheet of brief 004 for this one logo) and the usage page
   `ai/generated/demo/logo.html` (clear space, minimum sizes, the five colourways on their backgrounds, the 3D mark
   next to the flat favicon at 16, 24 and 32 px, what not to do), linked from `ai/generated/demo/index.html`.
10. Do the Codex hand checks of brief 004.

Checks: `python3 ai/tools/check_assets.py 004` · `python3 ai/generated/src/brand-logo/build.py` runs again without
error and changes no file.

Commit and pull request title: `feat(ai): deliver the final logo set, direction C (004)`

Fixes (review of #93, 2026-12-07). The wordmark, the front faces, the colours, file names, sizes, icons, CI and the
usage page are right; keep them. Fix only these:

1. **The back of the solid must be as smooth as the front.** In `sigrak-tanda.svg` and everything built from it, the
   back outline of the side faces is a coarse polygon: at the rounded ends of both strokes (top of the long stroke,
   right end of the short stroke) it shows straight facets, clearly visible at 1024 px and in the 2560 px lockups.
   Build the side faces so that their back outline is the **front path translated by `v`, with the same Bézier
   curves** (not a flattened polygon): per stroke, side face = (front path moved by `v`) plus the two connecting
   quads at the silhouette tangent points, minus the front face. If you keep the polygon method, flatten with at
   least 64 points per curve segment and simplify to at most 0.05 units, and stay within 8 KB per SVG.
2. **No notches or slivers where faces meet.** At the lower-left end of each stroke a thin sliver of side face pokes
   out under the front face, and the line between the light and the dark side tone has a small jog near the top of
   the long stroke and the right end of the short stroke. Split the two side tones exactly at the tangent points
   where the outline's normal turns from up/left to down/right, so each tone is one clean shape, and drop every
   side-face piece on the hidden side (lower left).
3. **Usage page wording.** `logo.html` says "Tanda 16 piksel di layar", while its icon table says the isometric
   mark is not used below 24 px. Make it: the isometric mark from 24 px on screen (5 mm in print); below 24 px use
   the flat favicon.
4. Rebuild every file that comes from the mark (SVGs, PNGs, icons, `favicon.ico` stays flat, `lembar.png`, demo
   pages) with `build.py`, and run the Checks again. Look at `png/sigrak-tanda-1024.png` and
   `png/sigrak-logo-kecil-2560.png` zoomed in before pushing.

When you merge `main` into the branch, `ai/JOBS.md` may conflict: take `main`'s version of the file, then set this
job's `Status:` to `delivered`. Commit message: `fix(ai): smooth the logo mark's side faces (004)`.

---

## J-02 — Isometric kit (grid helper, palette, cast, props)

- **Status:** done
- **Pull request:** `art/codex-20261207-iso-kit` (#97)
- **Batch:** `iso-kit` · **Brief:** [`prompts/010-kit-isometrik.md`](prompts/010-kit-isometrik.md) · **Needs:** —
- **Script:** `ai/generated/kit/iso.py` (the kit's own helper) and `ai/generated/src/iso-kit/build.py` (draws the parts)

Steps:

1. Read brief 010 and style guide §3, §5–§7 again; the kit fixes how every later image looks.
2. Write `ai/generated/kit/palette.json` from style guide §5 exactly, then `ai/generated/kit/iso.py` with the
   functions of brief 010 (standard library only). `python3 ai/generated/kit/iso.py` without arguments writes the
   sample diorama `ai/generated/kit/sample.svg`.
3. In `src/iso-kit/build.py`, draw every prop of brief 010 from `box()` and simple paths, both facings where the prop
   is not symmetric, anchor at the floor point under its middle, into `ai/generated/kit/props/`.
4. Draw the people: start with one adult (`guru-a`) and one pupil (`murid-2`) in all poses and both facings, check
   them on the demo page, then make the others from the same body templates (change head covering, hair, skin tone,
   clothes only), into `ai/generated/kit/cast/`. Uniform and clothing colours as separate paths.
5. Write `ai/generated/kit/README.md` (units, axes, names, how a build script places parts and recolours the accent).
6. Demo page `ai/generated/demo/kit.html`, linked from `ai/generated/demo/index.html` (brief 010, "Demo").

Checks: `python3 ai/tools/check_assets.py 010` · `python3 ai/generated/kit/iso.py`

Commit and pull request title: `feat(ai): add the shared isometric kit (010)`

Fixes (review of #97, 2026-12-07). Everything is present (110 cast files, 34 props), the checks pass, `build.py`
rebuilds without changes, and the props, palette, sample and demo page are good; keep them. Fix only these:

1. **Same skin tone in both facings.** In every `-kanan` file the whole face is the shaded skin tone, so a person
   looks darker-skinned than in `-kiri` (clearest on `guru-a`, `guru-e`, `murid-1`, `murid-3`, `murid-6`). Draw the
   front of the face in the **lit** tone in both facings; use the shaded tone only for the side of the head turned
   away from the light, the neck and the hands' shaded side. Each person must read as the same skin tone in every
   pose and facing (style guide §3 and §5, "No lightened skin").
2. **Peci.** On `guru-d`, `pengawas` and `props/peci-murid.svg` the peci is a large black cube, wider than the head
   and sitting on top of the hair. Draw a real peci: an oval cap that sits **on** the head with its brim at the
   hairline, as wide as the head (not wider), about a third of the head's height, flat top, straight and black (top
   tone lighter, `#2E2824` family); only a little hair shows below it at the sides and back. `peci-murid` is the same
   shape at the pupils' head size, so a build script can put it on a pupil.
3. **No disabilities or assistive devices in the kit (owner's rule, D-518).** Delete
   `cast/murid-4-kursi-roda-*.svg`, `cast/murid-4-kursi-roda-jalan-*.svg` and `props/kursi-roda-*.svg`. Draw
   `murid-4` as a boy with short wavy hair in all four poses (`berdiri`, `duduk`, `menunjuk`, `ponsel`, both
   facings), from the same pupil body template. Remove the hearing aid from every `murid-5` file. Brief 010 and
   `check_assets.py` on `main` already expect this; drop the wheelchair code from `build.py` and the demo page.
4. **Sample diorama** (`sample.svg`): the two pupils face the same way as the teacher, with their backs to her. Lay
   it out so the pupils look towards the teacher: `meja-guru` with `guru-a` nearer the viewer on the side the pupils
   face, the pupils' desk behind it, the whiteboard on the wall behind the teacher if it fits.
5. Rebuild every changed part with `build.py` and `iso.py`, run the Checks again, and look at the demo page at
   1280 px before pushing.

When you merge `main` into the branch, `ai/JOBS.md` may conflict: take `main`'s version of the file, then set this
job's `Status:` to `delivered`. Commit message: `fix(ai): skin tones, peci and murid-4 in the kit (010)`.

---

## J-03 — Loaders

- **Status:** delivered (review passed and merged 2026-12-07; Claude installs it, then `done`)
- **Pull request:** `art/codex-20261207-loaders` (#101)
- **Batch:** `loaders` · **Brief:** [`prompts/003-memuat.md`](prompts/003-memuat.md) · **Needs:** —
- **Script:** `ai/generated/src/loaders/build.py` (optional; the SVGs are small enough to write by hand)

Steps:

1. Read brief 003 (Design, Files, CSS contract) and style guide §9.
2. `memuat-kecil.svg`: an isometric cube in a 20×20 `viewBox`, three face paths with the classes of the brief,
   `fill="currentColor"` with `fill-opacity` 1 / 0.72 / 0.48.
3. `memuat-halaman.svg`: the isometric open book on a low slab in a 96×96 `viewBox`, faces in `currentColor` with the
   same opacities, the four part classes of the brief.
4. `css/memuat.css` exactly to the CSS contract, including the reduced-motion block; no hard-coded colours.
5. Demo page `ai/generated/demo/memuat.html`, linked from `ai/generated/demo/index.html`: inside a primary and a
   secondary button, inline next to text, the page loader in a card, the skeleton; light and dark; a switch that
   simulates reduced motion.

Checks: `python3 ai/tools/check_assets.py 003`

Commit and pull request title: `feat(ai): deliver the isometric loaders (003)`

Fixes (review of #101, 2026-12-07). The cube, the skeleton, the CSS contract, the reduced-motion rules, the demo page
and the page-turn geometry about the projected spine are right; keep them. Fix only these in `memuat-halaman.svg`,
`css/memuat.css` and the demo page:

1. **Report the page tones.** The pages (0.62 and 0.42) and the leaf (0.32) do not use the 1 / 0.72 / 0.48 tones the
   job asked for, and the PR body said "Nothing." under "Not done or different". Brief 003 on `main` now allows one
   lighter paper tone for the pages and the leaf, so the line and pencil can stand out; keep the book block, spine,
   slab and pencil on 1 / 0.72 / 0.48 (the slab may keep one group opacity over those ratios). Name the paper tones
   you use, and why, under "Not done or different" in the PR body.
2. **The leaf must read as a solid sheet, not glass.** Halfway through the turn (about 0.6 s–1.4 s after it lifts) the
   leaf is a faint see-through plane and the page under it shows through. While it stands up, give the leaf a
   side-face tone (0.72 on its way up, 0.48 on its way down, or the reverse if that matches the light from the upper
   left better) so it reads as a lit sheet of paper, then back to the paper tone when it lies flat on the left page.
3. **No jump when the loop starts again.** At the end the leaf fades out on the left page, and at 0 % it is back on the
   right page at full opacity in one frame, so the right page jumps from light to dark every 2.4 s. Make the loop
   seamless: the first and the last frame look the same. For example, fade the leaf in on the right page over at least
   0.2 s at the start of the loop (with the pencil's fade-in), or end the loop with the leaf already back in its
   starting tone. Check by pausing the animations at 0 s and at 2.39 s in the demo: both screenshots must match.
4. **Line and pencil readable at 64 px.** The drawn bar (10 × 3 units) and the pencil (about 5 units wide) almost
   vanish at 64 px. Make the bar span about 70 % of the page width and 4 units thick, and the pencil about 1.3 times
   its size (still on the isometric axes, tip on the start of the bar); the pencil follows the longer bar.
5. **No bounce.** Remove the 0.7 px dip of `.loader-page__book` (`memuat-book`) when the leaf lands; the book stays
   still (brief 003: calm easing, no bounce).
6. **Demo at 64 px.** Show the page loader at 64 px as well as 96 px on each of the four backgrounds, so its
   smallest size can be checked.

When you merge `main` into the branch, `ai/JOBS.md`, `ai/README.md` or `ai/generated/demo/index.html` may conflict:
take `main`'s version of the file, then set this job's `Status:` to `delivered` (and put back your queue row and demo
link). Commit message: `fix(ai): solid leaf, seamless loop and larger strokes in the page loader (003)`.

---

## J-04 — Login page illustration

- **Status:** delivered
- **Pull request:** `art/codex-20261207-pages-login` (#103)
- **Batch:** `pages-login` · **Brief:** [`prompts/001-masuk-kkg.md`](prompts/001-masuk-kkg.md) · **Needs:** J-02
- **Script:** `ai/generated/src/pages-login/build.py`

Steps:

1. Read brief 001 and the shared rules above.
2. A classroom corner on a slab (two walls: louvre window on the left wall, whiteboard on the right wall), two
   `meja-murid` pushed together in the middle, `guru-a` (`menunjuk`), `guru-d` (`ponsel`, the phone recoloured to the
   accent) and `guru-c` (`duduk`, writing) around them, the props of the brief on the desks.
3. Keep the top quarter of the `viewBox` calm (wall tops only) and the three figures inside the middle 60 % of the
   width (the 328 px crop of the brief).
4. Write `ai/generated/install/img/hero/masuk-kkg.svg` and add it to the demo page.

Checks: `python3 ai/tools/check_assets.py 001`

Commit and pull request title: `feat(ai): deliver the isometric login illustration (001)`

Fixes (review of #103, 2026-12-07). The room, the three teachers facing the table, the props, the dress and respect rules and the one accent phone are
right; keep them. Fix only these in `build.py` and `masuk-kkg.svg`:

1. **Subject larger (D-525, shared rule).** The 33×33 room leaves the meeting group at about 20 % of the width and the front half of the
   floor empty; at the 560 px column faces are about 8 px. Size the slab to the subject instead: the subject (people and the
   objects of the story, without slab and shadows) fills at least 55 % of the `viewBox` width or height, the drawing
   is centred (margins on opposite sides within one grid unit of each other) and the front floor is no deeper than
   the scene needs. Check: render with the slab and shadow paths removed and measure the alpha bounding box.
2. **Folder and worksheet stack overlap.** `props/map` at (18.65, 16.55) and `props/tumpukan-kertas` at (20.25, 15.5)
   share about 1.1 × 0.9 units of the desk. Move the folder to about (17.9, 16.9) or the stack to about (20.3, 14.9)
   so the footprints keep at least 0.2 units apart, all on the desktop and clear of the thermos, snack box and glasses.
   Check: at 6× zoom on the desk no edge of one prop is drawn inside another.
3. **Plant shadow falls towards the light.** Move the plant's contact shadow to the lower right of the pot (for example
   (24.6, 1.6, 2.2, 2.2)), like the table's (style guide §6).
4. **Tea glasses to real size.** The kit's `gelas-teh` reads as a head-sized mug: place the glasses at about 0.55 of
   their kit size at their bottom-centre anchor, still standing on the desk.
5. Keep the middle 60 % crop of the 360 px band showing all three teachers; check `demo/masuk-kkg.html` at 360 and 1280 px.

When you merge `main` into the branch, `ai/JOBS.md`, `ai/README.md` or `ai/generated/demo/index.html` may conflict:
take `main`'s version of the file, then set this job's `Status:` to `delivered` (and put back your queue row and demo
link). Under "Not done or different" in the PR body, name every point below you could not do as written, with the
reason; "Nothing." only when that is true.
Commit message: `fix(ai): larger group, prop spacing and plant shadow in the login illustration (001)`.

---

## J-05 — Empty-state illustrations

- **Status:** fix
- **Pull request:** `art/codex-20261207-states-empty` (#104)
- **Batch:** `states-empty` · **Brief:** [`prompts/002-kosong.md`](prompts/002-kosong.md) · **Needs:** J-02
- **Script:** `ai/generated/src/states-empty/build.py`

Steps:

1. Read brief 002 and the shared rules above.
2. Six images on one small square slab each, same slab size and scale in all six, the subject filling about 70 % of
   the square: `kosong-murid` (`murid-1` and `murid-2` `berdiri` seen from behind at an open `pintu`, empty
   `meja-murid` inside; `murid-2`'s `tas-sekolah` in the accent), `kosong-dokumen` (`meja-guru`, `map` in the accent,
   `pensil`, `gelas-teh`), `kosong-bank-soal` (`kotak-kartu` with one divider card in the accent, `pensil`),
   `kosong-jadwal` (`guru-e` pinning a blank sheet on `papan-gabus`, the pin in the accent), `kosong-pencarian`
   (`kaca-pembesar` with the handle in the accent on `buku-terbuka`, `tanaman`), `kosong-notifikasi` (`lonceng` on two
   `buku`, one spine in the accent).
3. Write the six files to `ai/generated/install/img/state/` and show them side by side at 160 px on the demo page.

Checks: `python3 ai/tools/check_assets.py 002`

Commit and pull request title: `feat(ai): deliver the isometric empty-state illustrations (002)`

Fixes (review of #104, 2026-12-07). The set reads as one family, the accents sit on the named objects, the rear-view pupils
(`parts/murid-1-belakang.svg`, `parts/murid-2-belakang.svg`) and the build are right; keep them. Fix only these:

1. **Subject larger (D-525, shared rule).** The subject spans only 32–45 % of the width and the vignettes sit low (for example
   `kosong-dokumen` content y 130–393 of 480). Size the slab to the subject instead: the subject (people and the
   objects of the story, without slab and shadows) fills at least 55 % of the `viewBox` width or height, the drawing
   is centred (margins on opposite sides within one grid unit of each other) and the front floor is no deeper than
   the scene needs. Check: render with the slab and shadow paths removed and measure the alpha bounding box.
2. **The pencil in `kosong-bank-soal` is buried.** It is drawn at scale 2.1 inside a box at 3.4, so only its terracotta
   end shows as a floating cube. Draw it at the box's scale and lay it across the tops of the cards, fully visible from
   tip to end. Check: at 160 px it reads as a pencil.
3. **Bu Siti pins the sheet (`kosong-jadwal`).** She faces the viewer with the board behind her shoulder. Draw a rear or
   side view of GURU-E facing the board as `parts/guru-e-belakang.svg` (the way you drew the rear pupils: olive hijab
   covering hair and neck, long tunic, same skin), her hand on the blue pin, about 1 grid unit from the board. Make the
   pin at least 12 SVG units across. Check: no eyes visible, her hand touches the pin, the pin is at least 4 px at 160 px.
4. **Pupils in the doorway (`kosong-murid`).** They stand inside the swing of the open leaf. Move both in front of the
   opening between the frame posts, clear of the leaf; the boy in front, the girl a step behind, the empty desk seen
   through the opening. Check: in plan no pupil's footprint touches the leaf.
5. **Contact shadows fitted to their objects.** `shadow()` draws one fixed rectangle per image (it sticks out up-right in
   `kosong-pencarian` and runs under the wall in `kosong-murid`). Fit each shadow to its object's footprint, offset only
   down-right (+x/+y), never across a wall. Check at 960 px.

When you merge `main` into the branch, `ai/JOBS.md`, `ai/README.md` or `ai/generated/demo/index.html` may conflict:
take `main`'s version of the file, then set this job's `Status:` to `delivered` (and put back your queue row and demo
link). Under "Not done or different" in the PR body, name every point below you could not do as written, with the
reason; "Nothing." only when that is true.
Commit message: `fix(ai): larger subjects, pencil, pinning pose, doorway and shadows in the empty states (002)`.

---

## J-06 — Share images

- **Status:** fix
- **Pull request:** `art/codex-20261207-site-share` (#105)
- **Batch:** `site-share` · **Brief:** [`prompts/005-bagikan-situs.md`](prompts/005-bagikan-situs.md) · **Needs:** J-02
- **Script:** `ai/generated/src/site-share/build.py`

Steps:

1. Read brief 005 and the shared rules above.
2. Each SVG starts with one full-size `#F7F2EB` rectangle (the one exception to transparency); the left 40 % stays
   empty paper; the subject on a small slab in the right part: `bagikan-beranda` (`guru-a` `duduk` at `meja-guru`
   with the phone in the accent and `tumpukan-kertas`), `bagikan-fitur` (a closed workbook from `buku` with five tabs
   in terracotta, sage, sand, wood brown and the accent), `bagikan-harga` (an open receipt book from `buku-terbuka`
   with ruled abstract lines and `pensil` in the accent).
3. Write the SVGs to `ai/generated/install/img/share/`, then render each to 1200×630 and save
   `<name>.jpg` (quality about 85) and `<name>.webp` next to it, each ≤ 180 KB. Check that the subject still reads at
   300×157 on the demo page.

Checks: `python3 ai/tools/check_assets.py 005`

Commit and pull request title: `feat(ai): deliver the isometric share images (005)`

Fixes (review of #105, 2026-12-07). The paper-cream background, the empty left 40 %, one accent per card, no text, Bu Ratna's dress, the receipt book idea
and the small faithful exports are right; keep them. Fix only these:

1. **Subject larger (D-525, shared rule).** The subject spans 12–22 % of the width and 24–35 % of the height, and sits low (y 254–560 of
   630); at 300×157 Bu Ratna is about 12 px wide. Size the slab to the subject instead: the subject (people and the
   objects of the story, without slab and shadows) fills at least 55 % of the `viewBox` width or height, the drawing
   is centred (margins on opposite sides within one grid unit of each other) and the front floor is no deeper than
   the scene needs. Check: render with the slab and shadow paths removed and measure the alpha bounding box.
   For these cards: the scene fills about x 560–1150 (nothing left of x 500), the subject is at least 350 px high, and
   its centre is at y 315 ± 30. Check at 300×157: the teacher, phone and papers, the five tab colours, the pencil and
   the table can all be told apart.
2. **The phone floats (`bagikan-beranda`).** Draw a seated GURU-A holding the phone as `parts/guru-a-duduk-ponsel.svg`:
   forearm raised at chest height, the hand round the lower half of the phone, the accent case towards the viewer, head
   bent slightly to it; kit skin, hijab, uniform and cord. Check at 400 %: no gap between hand and phone.
3. **Tea glass to real size (`bagikan-beranda`).** Place `gelas-teh` at about 0.55 at its bottom anchor; its rim well
   below her shoulders (under half her seated torso height).
4. **Tabs read as tabs (`bagikan-fitur`).** Let all five tabs stick out of the page edge past the cover by at least 1 grid
   unit, evenly spaced on one edge, each a three-tone solid with a gap; the terracotta tab stands against the pages or
   slab, not the cover (change the cover colour if it still merges). Check at 300×157: five separate tab colours, no
   stray flap at the cover corner.
5. **No bars through the table (`bagikan-harga`).** Remove or cover the kit's sand bars on the right page; put at most one
   short abstract mark inside each cell, none crossing a line; table lines in soft ink blue or graphite.
6. **Name the Inkscape dependency.** `export_card()` calls `inkscape`: name it (version) and Pillow in the script's
   docstring, and print a clear message and skip the exports when Inkscape is missing. Name the WebP setting (lossless)
   in the PR body.

When you merge `main` into the branch, `ai/JOBS.md`, `ai/README.md` or `ai/generated/demo/index.html` may conflict:
take `main`'s version of the file, then set this job's `Status:` to `delivered` (and put back your queue row and demo
link). Under "Not done or different" in the PR body, name every point below you could not do as written, with the
reason; "Nothing." only when that is true.
Commit message: `fix(ai): larger scenes, held phone, tabs and table in the share images (005)`.

---

## J-07 — Home page illustrations

- **Status:** delivered
- **Pull request:** `art/codex-20261207-site-home` (#106)
- **Batch:** `site-home` · **Briefs:** [`prompts/006-satu-hari.md`](prompts/006-satu-hari.md),
  [`prompts/007-wizard-ponsel.md`](prompts/007-wizard-ponsel.md), [`prompts/008-jenjang.md`](prompts/008-jenjang.md)
  · **Needs:** J-02
- **Script:** `ai/generated/src/site-home/build.py`

Steps:

1. Read briefs 006, 007, 008 and the shared rules above.
2. 006, four square slabs, `guru-c` in the same clothes in the first three: `hari-pagi` (at an open `pintu` with
   `rak-sepatu`, `ponsel` pose, phone in the accent; `murid-1` and `murid-2` putting bags down), `hari-setelah-pelajaran`
   (beside `papan-tulis`, `ponsel` pose, phone in the accent), `hari-sore` (at a simple home kitchen table, `duduk`,
   phone in the accent, `gelas-teh`; plain walls, no temple gate or other religious building),
   `hari-akhir-semester` (`tumpukan-kertas` tied with a ribbon in the accent on `meja-guru`, no person). Readable at
   96 px.
3. 007, `wizard-ponsel`: one large `ponsel` standing upright on a desk-edge slab, `guru-e`'s hand and olive sleeve
   holding it; the screen exactly as brief 007 (four-step bar with two steps in the accent, heading bar, two lines,
   three cards with the middle one in the accent), all abstract blocks.
4. 008, two wide cut-away classrooms at 16:7: `jenjang-sd` (`guru-b` `berdiri` between rows of `meja-murid`, SD
   pupils `murid-1`, `murid-2`, `murid-3`, `murid-5`, one `buku` in the accent) and `jenjang-mi` (`guru-d` at
   `papan-tulis`, pupils `murid-2`, `murid-4` and `murid-6` in the MI uniform recolour, `peci-murid` on
   the boys,
   `keran-wudu` seen through the open `pintu`, one `buku` in the accent).
5. Write the files to `ai/generated/install/img/langkah/` and `ai/generated/install/img/section/` and add them to the
   demo page.

Checks: `python3 ai/tools/check_assets.py 006 007 008`

Commit and pull request title: `feat(ai): deliver the isometric home-page illustrations (006–008)`

Fixes (review of #106, 2026-12-07). The build from the kit, Guru-C's same clothes in the three day scenes, one accent per image, the respect rules, the
wizard screen and the demo page `beranda.html` are right; keep them. Fix only these:

1. **The wizard hand holds the phone at phone scale.** Redraw `parts/wizard-tangan.svg` and `wizard-genggaman.svg` at the
   phone's scale: palm about half to two-thirds of the phone's width (about 130–170 units), wrapped round the lower-left
   side; the thumb on the bezel, covering no step or card; the sleeve no wider than the hand and running out past the
   bottom-left edge of the `viewBox`. Keep Guru-E's sage tunic and skin. Check at 280 px: a hand holding a phone, no
   sleeve end inside the frame, left and right margins within 20 units.
2. **Pak Hasan at the board (`jenjang-mi`).** Step 4 and brief 008 put `guru-d` at `papan-tulis`; he stands by the door
   about 9 units from it. Rearrange so his feet are within about 1.5 units of the board's wall, inside its width, facing
   the pupils (for example board on the right part of the back wall, door with `keran-wudu` on the left part, taps still
   visible). Check at 600 px: "teacher at the front" reads at once and no pupil hides the board.
3. **Wall-mounted parts on a wall, no overlap.** In `jenjang-mi` the board's left 1.2 units overhang the low wall; in
   `jenjang-sd` the board covers the right quarter of the louvre window. Every wall part sits fully on one wall segment
   at least as tall as the part, with at least 0.4 units between window and board (scale the board to about 0.8 if both
   do not fit). Check at 1600 px.
4. **Subject larger (D-525, shared rule).** The four day scenes use only 65 % of the 640 width, the front half of each slab is empty
   floor, and at 96 px the people are about 10 px tall and the ribbon a 1–2 px dot. Size the slab to the subject instead: the subject (people and the
   objects of the story, without slab and shadows) fills at least 55 % of the `viewBox` width or height, the drawing
   is centred (margins on opposite sides within one grid unit of each other) and the front floor is no deeper than
   the scene needs. Check: render with the slab and shadow paths removed and measure the alpha bounding box.
   For 006 aim higher: the tight bounding box spans at least 88 % of the canvas in its larger dimension; keep the four
   at one scale. Check at 96 px: the phone, board, table and ribbon are recognisable.
5. **Balance the jenjang framing.** Both 16:7 images use 96 % of the height and are off-centre (margins 186 and 152).
   Keep at least 16 units free at top and bottom and centre the drawing (side margins within 16 units).
6. **Tea glass to real size (`hari-sore`).** Scale `gelas-teh` to about 0.55 at its bottom anchor, clear of the phone,
   clearly shorter than the phone's length.
7. Under "Not done or different", name the wizard phone's close-up scale (22.5× the kit phone).

When you merge `main` into the branch, `ai/JOBS.md`, `ai/README.md` or `ai/generated/demo/index.html` may conflict:
take `main`'s version of the file, then set this job's `Status:` to `delivered` (and put back your queue row and demo
link). Under "Not done or different" in the PR body, name every point below you could not do as written, with the
reason; "Nothing." only when that is true.
Commit message: `fix(ai): hand scale, teacher at the board and fuller framing in the home-page illustrations (006–008)`.

---

## J-08 — Role and level page heroes

- **Status:** delivered
- **Pull request:** `art/codex-20261207-site-roles` (#107)
- **Batch:** `site-roles` · **Brief:** [`prompts/009-peran-jenjang.md`](prompts/009-peran-jenjang.md) · **Needs:** J-02
- **Script:** `ai/generated/src/site-roles/build.py`

Steps:

1. Read brief 009 and the shared rules above.
2. Six 4:3 dioramas with the same slab size, grid scale and light: `peran-guru` (`guru-a` `duduk` at `meja-guru`,
   `map` in the accent, `gelas-teh`, abstract pupils' drawings on the wall), `peran-kepala-sekolah` (a corridor slab,
   `kepsek` `ponsel` pose with the phone in the accent, `guru-b` at a classroom `pintu` waving), `peran-operator`
   (`operator` `duduk` at `laptop` in an office with `lemari-arsip`, blank name cards; the lanyard is the accent),
   `peran-pengawas` (`pengawas` and `kepsek` `duduk` at a table with a `laptop` showing abstract bars, a mug in the
   accent, a laptop bag on a chair), `jenjang-sd-hero` (`guru-c` with `murid-1`, `murid-2`, `murid-3`, `murid-5` at
   shared desks, a `buku` in the accent), `jenjang-mi-hero` (`guru-e` reading a printed lesson plan with MI pupils
   `murid-2`, `murid-4`, `murid-6` (MI uniform recolour, `peci-murid` on the boys) round a table, `mushola` seen through the window, a `buku` in the accent).
3. Write the six files to `ai/generated/install/img/hero/` and add them to the demo page.

Checks: `python3 ai/tools/check_assets.py 009`

Commit and pull request title: `feat(ai): deliver the isometric role and level heroes (009)`

Fixes (review of #107, 2026-12-07). The six scenes as one set, one accent each, the cast and dress (Bu Ratna, Bu Lina, Pak Yosef, the pengawas, the SD and
MI uniforms), the distinct SD and MI rooms and the new wave pose built from kit functions are right; keep them. Fix
only these:

1. **Fill the open doorway (`peran-kepala-sekolah`).** The opening shows the page colour. In `principal()` paint the room
   behind the frame first: a back plane in chalk-white right tone `#D9D1BF` with a sage dado (optionally a desk edge).
   Check at 1100 px on `#000000`: no page-colour pixel inside the frame.
2. **The wave reads (`parts/kepala-guru-b-wave.svg`).** Raise the near forearm so the hand is above the top of his hair
   (about z 12.3) and out to the side of his head, upper arm angled away. Check at 450 px: wall visible between hand and
   face.
3. **Bu Made in front of the class (`jenjang-sd-hero`).** Place `guru-c-menunjuk` at about (20.5, 5.5) facing kiri,
   move the whiteboard along the back wall beside her (about x 19–22), move the plant out of her way, add her contact
   shadow. Check: her x is greater than every desk's, no desk covers her, all four pupils face her.
4. **No seam above the MI window (`jenjang-mi-hero`).** Paint the left segment, the under-sill box, the lintel box, then the
   right segment (or one wall solid with the opening cut out). Check: 8× zoom of (660, 250)–(750, 330) shows one wall face.
5. **Let the mushola show (`jenjang-mi-hero`).** Move `rak-buku` off the window (onto the left wall facing kanan, or far
   enough right to clear the frame). Check: the mushola's roof, white wall and door are all visible in the window.
6. **Subject larger (D-525, shared rule).** On the 25×23 slab the front half is empty floor and people are about 30–75 px tall at the
   450 px hero size; the operator's lanyard is a few pixels. Size the slab to the subject instead: the subject (people and the
   objects of the story, without slab and shadows) fills at least 55 % of the `viewBox` width or height, the drawing
   is centred (margins on opposite sides within one grid unit of each other) and the front floor is no deeper than
   the scene needs. Check: render with the slab and shadow paths removed and measure the alpha bounding box.

When you merge `main` into the branch, `ai/JOBS.md`, `ai/README.md` or `ai/generated/demo/index.html` may conflict:
take `main`'s version of the file, then set this job's `Status:` to `delivered` (and put back your queue row and demo
link). Under "Not done or different" in the PR body, name every point below you could not do as written, with the
reason; "Nothing." only when that is true.
Commit message: `fix(ai): doorway, wave, teacher placement, MI window and larger scenes in the role and level heroes (009)`.

---

## J-09 — Share images of the role and level pages

- **Status:** waiting
- **Pull request:** —
- **Batch:** `site-share-roles` · **Brief:** [`prompts/011-bagikan-peran.md`](prompts/011-bagikan-peran.md) ·
  **Needs:** J-06, J-08
- **Script:** `ai/generated/src/site-share-roles/build.py`

Steps:

1. Read brief 011, brief 005 (the layout to copy) and the shared rules above. Open the merged
   `ai/generated/src/site-share/build.py` and `ai/generated/src/site-roles/build.py`.
2. Reuse the share card of `site-share` (the `#F7F2EB` rectangle, the empty left 40 %, the slab size and position) and
   the scene layouts of `site-roles`: import their functions or copy the placement data, do not redraw the people.
3. For each of the six images, place the people and props the brief lists on the share slab, about 1.5 times their
   size in the 009 hero, with the same accent object.
4. Write the SVGs to `ai/generated/install/img/share/`, render each to 1200×630 and save `<name>.jpg` (quality about
   85) and `<name>.webp`, each ≤ 180 KB. Add them to the demo page at 1200 px and at 300×157, next to the three images
   of brief 005.

Checks: `python3 ai/tools/check_assets.py 011` · `python3 ai/generated/src/site-share-roles/build.py` runs again without
error and changes no file.

Commit and pull request title: `feat(ai): deliver the share images of the role and level pages (011)`

Fixes: —

---

## J-10 — Section scenes of the role pages

- **Status:** fix
- **Pull request:** `art/codex-20261207-site-role-sections` (#108)
- **Batch:** `site-role-sections` · **Brief:** [`prompts/012-bagian-peran.md`](prompts/012-bagian-peran.md) ·
  **Needs:** J-02
- **Script:** `ai/generated/src/site-role-sections/build.py`

Steps:

1. Read brief 012 and the shared rules above.
2. Choose one slab size and one scale for all six scenes so the diorama, with its wall and people, fills the
   800×500 `viewBox` with about 6 % margin (the kit's units: a standing adult is 11 grid units of 16 SVG units; one
   `scale()` on the scene group is allowed so the people stay readable at 560 px). Briefs 013 and 014 use the same
   slab, scale and light: put them, and the helper that places a scene, at the top of `build.py` so J-11 and J-12
   can import them.
3. Draw the new parts of the brief (padlock, low gate with fence, checklist binder) from `box()` and simple paths into
   `ai/generated/src/site-role-sections/parts/`, with the kit's rules (three tones, anchor at the floor point).
4. Build the six scenes exactly as the brief's Composition, each with its one accent object.
5. Write the six files to `ai/generated/install/img/section/` and show them on the demo page at 560 px wide inside a
   16:10 rounded box with a soft surface background, on all four backgrounds.

Checks: `python3 ai/tools/check_assets.py 012` · `python3 ai/generated/src/site-role-sections/build.py` runs again
without error and changes no file.

Commit and pull request title: `feat(ai): deliver the isometric section scenes of the role pages (012)`

Fixes (review of #108, 2026-12-07). The shared constants and `write_scene()` at the top of `build.py`, the axes and tones, the cast, one accent each, the
`pengawas-binaan` and `guru-nilai` scenes and the padlock and checklist-binder parts are right; keep them. Fix only
these:

1. **Subject larger (D-525, shared rule).** In every scene the subject sits in the back half of the 20×17 slab with a large empty floor in
   front; at 560 px a standing adult is about 75 px tall. Size the slab to the subject instead: the subject (people and the
   objects of the story, without slab and shadows) fills at least 55 % of the `viewBox` width or height, the drawing
   is centred (margins on opposite sides within one grid unit of each other) and the front floor is no deeper than
   the scene needs. Check: render with the slab and shadow paths removed and measure the alpha bounding box.
   Do it once in the shared constants (`SLAB_SIZE`, `SCENE_ORIGIN`, `SCENE_SCALE`) so J-11 and J-12 take the same values.
2. **Pupils face the teacher (`guru-di-kelas`).** The class has its back to `GURU-A` and the board. Lay the room out as the
   kit's `write_sample()` and your `kepsek-mengajar`: pupils, chairs and the two `meja-murid` `kanan` (facing +x),
   `GURU-A` on the +x side beside the board; four pupils and one empty chair at a pair desk. Check: every pupil faces her.
3. **Desks apart (`kepsek-mengajar`).** Move `meja-guru` (with `KEPSEK` and the folder) about +1.5 in x, or paint the
   pupils' desk first. Check at 4×: no leg drawn over the other desk's drawers.
4. **`pengawas-pkks`.** Move the plant to free floor (or remove it); keep at least 0.3 units between binder and laptop; make
   the accent tab about 0.9 × 0.6 units standing up from the page edge. Check at 560 px: the blue tab is clearly visible.
5. **Fill and centre `kepsek-data`.** Move the cabinet, plant and `KEPSEK` about 3 units towards the centre, lengthen the
   wall to end at least 1 unit past the cabinet, add one wall item (`jendela-nako` or `papan-gabus`) or a second closed
   cabinet; the padlock stays the only accent.
6. **Window on the wall (`guru-nilai`).** Move `jendela-nako` at least 0.6 units to +x, or start the wall 1 unit earlier.
7. Under "Not done or different", name that the kit's poses face the viewer, so `KEPSEK` cannot point at the board.

When you merge `main` into the branch, `ai/JOBS.md`, `ai/README.md` or `ai/generated/demo/index.html` may conflict:
take `main`'s version of the file, then set this job's `Status:` to `delivered` (and put back your queue row and demo
link). Under "Not done or different" in the PR body, name every point below you could not do as written, with the
reason; "Nothing." only when that is true.
Commit message: `fix(ai): larger scenes, classroom facing, desk spacing and office corner in the role section scenes (012)`.

---

## J-11 — Section scenes of the level pages

- **Status:** fix
- **Pull request:** `art/codex-20261207-site-level-sections` (#109)
- **Batch:** `site-level-sections` · **Brief:** [`prompts/013-bagian-jenjang.md`](prompts/013-bagian-jenjang.md) ·
  **Needs:** J-02
- **Script:** `ai/generated/src/site-level-sections/build.py`

Steps:

1. Read brief 013 and the shared rules above, and briefs 008 and 009 for the uniforms and clothes.
2. Use the slab size, scale and light of J-10 (brief 012): import them from
   `ai/generated/src/site-role-sections/build.py` when J-10 is merged; if it is not, copy the same constants from your
   own J-10 branch of this run into the top of this `build.py` (Claude aligns them after the merge).
3. Draw the new parts of the brief (ball, wall calendar of blank squares, woven basket, watering can) into
   `ai/generated/src/site-level-sections/parts/` with the kit's rules. `GURU-B`'s PJOK tracksuit is a recolour of his
   clothes paths to the sage tones, nothing else changes.
4. Build the ten scenes exactly as the brief's Composition. Check `sd-agama` and `mi-agama` against style guide §2
   line by line before writing them.
5. Write the ten files to `ai/generated/install/img/section/` and show them on the demo page at 560 px wide inside a
   16:10 rounded box with a soft surface background, SD and MI in two rows, on all four backgrounds.

Checks: `python3 ai/tools/check_assets.py 013` · `python3 ai/generated/src/site-level-sections/build.py` runs again
without error and changes no file.

Commit and pull request title: `feat(ai): deliver the isometric section scenes of the level pages (013)`

Fixes (review of #109, 2026-12-07). The scope, the build, one accent per scene, the cast and respect rules (no religious symbol, book or script; abstract
boards), the new parts and the demo page are right; keep them. Do J-10's fixes first, then fix only these:

1. **Same constants as J-10.** Copy `SLAB_SIZE`, `SCENE_ORIGIN`, `SCENE_SCALE` from J-10's fixed `build.py` (branch
   `art/codex-20261207-site-role-sections`); import them from there once J-10 is merged. Rebuild and check every scene
   still fits the `viewBox` with the subject at least 55 % of the width or height (D-525).
2. **`sd-agama`: walls above the doors.** In `religion_classes.py` build one continuous corridor wall at least 0.8 unit
   taller than the door frame, at least 1.5 units of wall on each side of each door, a lintel over each, the sage dado
   along the whole wall. Also carry the accent `tas-sekolah` by its handle in MURID-3's free hand (or on her back with
   straps). Check at 1600 px: no door frame above the wall, no gap between bag and pupil.
3. **`mi-wali-kelas`: door inside the wall.** One wall height from x 6.7 to 19.62, at least 0.8 unit above the door frame,
   the door set in with a lintel; the cork board stays.
4. **`sd-kurikulum` and `mi-kurikulum`: the teacher takes a binder.** Place the teacher at the open side of the shelf in
   the `menunjuk` pose with one binder half out into the hand; change the `wood-brown` binder to a colour that stands
   out from the shelf; in `mi-kurikulum` lay the prayer mat on top of the binders (z 6.94) or on the shelf top.
5. **`sd-muatan-lokal`: the card shows.** Put the card on the calendar face at her raised hand, painted after the figure.
6. **`sd-guru`: ball under his arm.** Tuck it against GURU-B's side at hip height, off the board; the pointing hand free.
7. **`mi-agama`.** Face GURU-D `kanan` with his pointing hand over the board; move the `pensil` fully onto the desk.
8. **`mi-kbc`.** Put the can's handle in MURID-4's hand at his depth, spout over the bed; move him in front of the trunk
   or paint the tree after him.

When you merge `main` into the branch, `ai/JOBS.md`, `ai/README.md` or `ai/generated/demo/index.html` may conflict:
take `main`'s version of the file, then set this job's `Status:` to `delivered` (and put back your queue row and demo
link). Under "Not done or different" in the PR body, name every point below you could not do as written, with the
reason; "Nothing." only when that is true.
Commit message: `fix(ai): walls, props in hand, pointing poses and larger scenes in the level section scenes (013)`.

---

## J-12 — Section scenes of the About and AI policy pages

- **Status:** delivered
- **Pull request:** `art/codex-20261207-site-about-sections` (#110)
- **Batch:** `site-about-sections` · **Brief:** [`prompts/014-bagian-tentang.md`](prompts/014-bagian-tentang.md) ·
  **Needs:** J-02
- **Script:** `ai/generated/src/site-about-sections/build.py`

Steps:

1. Read brief 014 and the shared rules above.
2. Use the slab size, scale and light of J-10 (brief 012), as J-11 step 2 says.
3. Draw the new parts of the brief (a plain key on a ring, a blank login card, a string around `tumpukan-kertas` if
   the kit has none) into `ai/generated/src/site-about-sections/parts/` with the kit's rules.
4. Build the five scenes exactly as the brief's Composition. No AI cliché anywhere: no robot, sparkle, glow or chat
   bubble.
5. Write the five files to `ai/generated/install/img/section/` and show them on the demo page at 560 px wide inside a
   16:10 rounded box with a soft surface background, on all four backgrounds.

Checks: `python3 ai/tools/check_assets.py 014` · `python3 ai/generated/src/site-about-sections/build.py` runs again
without error and changes no file.

Commit and pull request title: `feat(ai): deliver the isometric section scenes of the About and AI policy pages (014)`

Fixes (review of #110, 2026-12-07). The match with J-10's grid and light, no AI cliché, the tied paper stack, `ai-murid`, the plain key in `ai-kunci` and
the ideas of `ai-guru` and `tentang-kebijakan` are right; keep them. Do J-10's fixes first, then fix only these:

1. **Same constants as J-10.** Copy `SLAB_SIZE`, `SCENE_ORIGIN`, `SCENE_SCALE` from J-10's fixed `build.py` (branch
   `art/codex-20261207-site-role-sections`); import them once J-10 is merged. Rebuild and check every scene still fits
   with the subject at least 55 % of the width or height (D-525).
2. **`tentang-misi`: the phone is in use.** Build a seated phone pose (as J-10's `guru-scan-pose`) so GURU-B holds it at
   chest height, or lay it flat in front of him with the abstract form on its top face and his hand on it.
3. **`tentang-kebijakan`.** Move `GURU-C` at least 0.8 units in front of the bookcase (outside its footprint); fill the
   shelves with upright binders in neat rows (sand, terracotta, sage spines), one binder in the accent. Check at 560 px:
   at least 80 % of the bookcase front visible.
4. **`ai-kunci`.** Place the laptop `kanan` (side-on, as in `ai-murid`); move the pencil cup to the left end of the desk,
   clear of her torso.
5. **`ai-guru`.** Repaint the whole near arm (sleeve, forearm, hand) after the draft and pencil; shift the closed laptop
   0.2 units in +x off the draft. Check at 4×: the arm is continuous from shoulder to pencil.

When you merge `main` into the branch, `ai/JOBS.md`, `ai/README.md` or `ai/generated/demo/index.html` may conflict:
take `main`'s version of the file, then set this job's `Status:` to `delivered` (and put back your queue row and demo
link). Under "Not done or different" in the PR body, name every point below you could not do as written, with the
reason; "Nothing." only when that is true.
Commit message: `fix(ai): larger scenes, phone in use, bookcase and desk props in the About and AI policy scenes (014)`.
