---
id: 003
name: memuat
kind: svg
batch: loaders
files: img/memuat/memuat-kecil.svg, img/memuat/memuat-halaman.svg, css/memuat.css
status: generated
---

# 003 — memuat (loaders)

> Restyled to the 3D isometric look on 2026-12-07 (D-516). The first delivery (line-drawn book and arrow ring,
> PR #80) was closed unmerged.

## Purpose

SIGRAK's own loading indicators instead of a generic spinner: a small one for buttons and inline waits, a page loader
for AI generation and long exports, and a skeleton shimmer for deferred props (D-389: skeletons instead of blank areas,
no layout shift). They carry the school motif quietly and follow the brand colour.

## Where it is used

- `memuat-kecil.svg`: inside buttons while a form is sent ("Menyimpan…") and next to inline text; 16–20 px. Inlined
  in the React component inside `<span class="loader-sm">`, faces in `currentColor`, so it takes the button's text
  colour.
- `memuat-halaman.svg`: centre of a panel while the AI writes a document or an export is prepared; 64–96 px. Inlined
  in the React component (not `<img>`), so `css/memuat.css` can animate its parts; faces in `currentColor`, the
  wrapper sets `color: var(--primary)`.
- Skeleton classes in `css/memuat.css`: grey blocks in the shape of the coming content (lines, cards, table rows).

## Design

Both loaders are small isometric solids on the grid of style guide §6, drawn as in §9: one colour (`currentColor`),
the three faces told apart by opacity (top 1, left 0.72, right 0.48). Filled shapes, no strokes thinner than 1.5 px
at the shown size.

- `memuat-kecil`: an isometric cube at a 20×20 `viewBox` (hexagon outline about 16 px across), its three faces as
  separate paths with classes `.loader-sm__top`, `.loader-sm__left`, `.loader-sm__right`. CSS passes the full opacity
  from face to face (top → right → left) in a 0.9 s loop, so the cube seems to turn; the SVG itself does not rotate.
- `memuat-halaman`: an isometric open book lying on a low slab, at a 96×96 `viewBox`; a pencil draws a bar across the
  right page, then the right page turns over to the left. Parts with classes for CSS: `.loader-page__book`,
  `.loader-page__line`, `.loader-page__pencil`, `.loader-page__leaf`. Loop of about 2.4 s, calm easing, no bounce;
  the page turn stays on the isometric axes (scale along the book's spine axis, not a flat `scaleX`). The paper (both
  pages and the turning leaf) may use one lighter tone than 1 so the bar and the pencil, drawn at full tone, stand out
  (one colour cannot show a mark on a face of the same tone); the book block, spine, slab and pencil keep 1 / 0.72 /
  0.48. The leaf reads as a solid sheet while it stands up, and the loop is seamless (last frame = first frame). The
  bar and the pencil stay readable at 64 px.
- Skeleton: `--border`-coloured blocks on `--card` or `--background` with a soft left-to-right shimmer, radius 6 px
  (flat, not isometric: it stands for the coming content).
- Avoid: dots that bounce, rainbow or gradient faces, glow, perspective, text or letters in the SVG.

## Files

| File (`ai/generated/install/…`) | What |
| --- | --- |
| `img/memuat/memuat-kecil.svg` | Small loader, isometric cube, `currentColor` faces with part classes, ≤ 4 KB |
| `img/memuat/memuat-halaman.svg` | Page loader, isometric book, `currentColor` faces, part classes, ≤ 4 KB |
| `css/memuat.css` | `.loader-sm`, `.loader-page`, `.skeleton`, `.skeleton--line`, `.skeleton--block`, in `@layer components` |

## CSS contract

- `.loader-sm`: wrapper of the inline SVG, `display:inline-block; width:1.25em; height:1.25em; color:currentColor;`
  animates the opacity of the three face classes in a 0.9 s loop.
- `.loader-page`: wrapper of the inline SVG; `color: var(--primary)`; animates the four part classes.
- `.skeleton`: `background: var(--border)` with a soft shimmer towards `var(--card)`; `--border`, `--card` and
  `--background` come from the app's tokens (`docs/final/design-system.md`), so light and dark both work without extra rules. `.skeleton--line` 0.75em high,
  full width; `.skeleton--block` takes its size from the parent.
- `@media (prefers-reduced-motion: reduce)`: no rotation, no drawing or page turn, no shimmer; `.loader-sm` shows the
  static cube with its three tones, `.loader-page` shows the open book with the full line, skeletons stay plain grey.
- No hard-coded brand colours, no `@apply`, no external URLs.

## Alt text / accessibility

SVGs are decorative (`aria-hidden="true"`). The wrapper has `role="status"` and a visually hidden Indonesian text
from the translation files ("Memuat…", or the specific task such as "Menyusun RPM…"). Skeleton areas set
`aria-busy="true"` on their container.

## Acceptance checks

- [ ] `python3 ai/tools/check_assets.py 003` passes
- [ ] Demo page shows it in light and dark at 360 and 1280 px without overflow
- [ ] `.loader-sm` inside a primary and a secondary button takes the button text colour
- [ ] With reduced motion turned on, nothing moves and every state still reads as "loading"
- [ ] No layout shift when the skeleton is replaced by content of the same shape
