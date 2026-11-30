---
name: sigrak-ui
description: Build or review any page or component in SIGRAK as a modern, rich web app (D-501) — shadcn/studio blocks first, Motion everywhere it helps or delights, glass, soft gradients, icon boxes, eyebrows and badges, bento dashboards, animated stats, command palette, optimistic UI, advanced tables, drag and drop — while keeping what is genuinely bad out (vague copy, fake data, weak contrast, colour-only meaning, placeholder-only labels, decoration in the way, ignored reduced motion). Laptop-first for complex work, a complete phone experience, every screen state, Indonesian formats. Use for every UI change.
---

# UI work

> Copied from Fondasi `.claude/skills/fondasi-ui`@`fe88569` (D-490). SIGRAK's own copy: SIGRAK may adapt it.
> SIGRAK changes: SIGRAK paths, skills and decisions; SIGRAK tokens and look (D-495); the full overhaul direction of
> D-501 (this whole skill). SIGRAK's `D-…` decisions win over `F-…` rules where they differ.

## Direction (D-501)

SIGRAK is a modern web app on modern technology. The old restraint is gone: no limits, no exceptions, nothing held
back "for old devices". Use React, Motion and shadcn/studio Pro to the full. Users are on current devices
(supported browsers: `docs/fondasi/web-baseline.md` §6). The D-495 colour tokens stay; how they are used is open.

Read, in this order: `docs/final/design-system.md` (look, motion, glass, gradients, icon boxes, elevation, tokens),
`docs/final/interaction-patterns.md` (command palette, shortcuts, optimistic UI, autosave and undo, data tables,
drag and drop, in-place editing, sheets vs dialogs), `docs/fondasi/ui.md` (rules, with SIGRAK's changes) and
`docs/fondasi/feedback.md` (`sigrak-feedback`).

## Encouraged

- **Studio blocks first.** Start every new screen from a shadcn/studio Pro `radix` block or component when one fits
  (names: `docs/drafts/shadcn-studio-catalog.md`; files in `vendor/shadcnstudio/`). Copy it into `inertia/`, keep its
  motion and structure, swap in SIGRAK tokens, Indonesian copy (`resources/lang/id`) and icons through
  `inertia/components/icon.tsx` (D-494). List it in `THIRD_PARTY_NOTICES.md`. Never edit or import `vendor/`.
- **Motion everywhere it means something, and decoratively too:** page transitions, layout animations (reorder,
  expand, filter), shared elements from list to detail, staggered lists, counting numbers, hover lift, press feedback,
  animated studio components (`motion-tabs`, `motion-highlight`, `border-beam`, `shimmer-button`, …) and animated
  backgrounds. Use the motion tokens and springs from the design system, never ad-hoc durations.
- **Glass and blur** for floating and sticky layers (header, bottom nav, bulk-action bar, command palette, sheets)
  with the glass tokens and their solid fallback.
- **Soft gradients** built from the D-495 colours (gradient tokens): hero and brand surfaces, feature cards, empty
  states, chart areas, spotlight backgrounds.
- **Icons in soft boxes or circles** (icon box styles), **eyebrows and badges** above headings, **bento layouts** for
  dashboards and overviews, **animated stats** (count-up, sparklines, progress rings).
- **Command palette and shortcuts, optimistic UI and autosave with undo, advanced data tables, drag and drop,
  in-place editing**: the standard patterns of `docs/final/interaction-patterns.md`, not one-off inventions.
- **Codex visuals** (`sigrak-visual`): illustrations, patterns, animations and 3D in any amount, never stock filler.

## Fixed choices (D-503)

- **Tooltip / popover / hover card:** a tooltip holds only a short, non-essential hint on hover or focus (icon
  button name, shortcut as `kbd`), never controls or the only copy of anything, since touch never shows it. A popover
  opens on click or tap for forms, filters and details, and becomes a bottom sheet on phones above about 320 px. A
  hover card previews a record on laptops only and opens as a popover or sheet on tap. Rules:
  `docs/final/design-system.md` "Tooltips, popovers and hover cards".
- **Heavy client-only blocks:** 3D (three.js, react-three-fiber, cobe), MapLibre and ECharts sit in the shared
  `ClientOnly` wrapper: fixed-ratio poster on the server and first paint, lazy import near the viewport, WebGL check,
  still frame under reduced motion, error boundary back to the poster, render on demand and pause offscreen, dispose
  on unmount, never in the SSR bundle ("Client-only blocks").
- **Charts:** Recharts through the shadcn Chart component (`--chart-*`) by default; Apache ECharts only for heavy
  charts (calendar heatmaps, sankey, gauges, thousands of points), lazy-loaded on those pages; Typst plotting in PDFs.
  No ApexCharts.
- **Category colours:** 8 fixed category hues, the same hue for a category everywhere; beyond 8, the first 7 keep
  theirs and the rest are neutral as "Lainnya". Every category has its own Hugeicons icon and a label, the main cue;
  colour only reinforces. In dense lists the label becomes a tooltip and screen-reader text.
- **User switches** in Akun > Tampilan: *Animasi* (Ikuti perangkat / Kurangi / Penuh) drives `MotionConfig` and the
  CSS; *Pintasan keyboard* turns single-key shortcuts off (`?` opens the list).

## Still forbidden (genuinely bad, not "old device" limits)

| Pattern | Do instead |
| --- | --- |
| Vague or marketing copy ("Solusi digital terdepan", "Tingkatkan efisiensi", "Seamless", "cerdas", "canggih") | Concrete words about the task ("Buat RPM untuk besok", "Isi kehadiran kelas 4A"); `bahasa-indonesia-plain`, EYD V (D-471) |
| Lorem ipsum, fake numbers, placeholder avatars, studio demo data in production | Real content, or an honest empty state that says what to do next |
| Text or controls below WCAG 2.2 AA contrast, including on glass, gradients, images and animated backgrounds | Measure against the worst spot behind the text; raise opacity, darken the stop, or put text on a solid panel |
| Information by colour alone (status, chart series, validation, drag targets) | Colour plus text, icon or pattern; charts with legends or direct labels |
| Placeholder-only labels; hidden-until-hover controls with no touch or keyboard path | A visible label for every field; affordances shown on focus and on touch |
| Decoration that blocks the task: content waiting for an animation, motion before the page is usable, effects over controls, scroll-jacking, autoplay sound, flashing more than 3 times a second | Content and input first; decoration loads and plays after, never in the way |
| Ignoring `prefers-reduced-motion` (and `prefers-reduced-transparency` for glass) | The reduced-motion fallback of the design system: no movement, short fades, final numbers, still backgrounds |
| Raw palette colours (`green-600`, `text-white`) or `text-muted` as text | Tokens from `inertia/css/tokens.css`; status colours only for a status (D-445) |
| Icon-only buttons without an accessible name; `user-scalable=no` | `aria-label` in Indonesian and a tooltip; zoom always allowed |

## Laptop first for complex work, complete on phones

- **Complex, large-screen work is designed at 1280–1440 px first** (timetables, data tables, document and RPM
  editors, planning, analysis, imports, the console): multi-pane layouts (list with detail sheet, resizable panels),
  dense tables with a density setting, keyboard shortcuts, the command palette, hover previews, side sheets instead
  of leaving the page. It must still work at 1024 px.
- **Phones get a complete experience for what people do on them** (Hari Ini, Di Kelas: kehadiran, jurnal, catatan;
  reading documents, approvals, Kabar, notifications, the chatbot): bottom navigation, Vaul bottom sheets, 44 px
  targets, gestures with a button alternative. Complex editors on a phone open read-only with the simple edits
  available and a plain note that the full editor works best on a laptop, on the same URL; never a dead end or a
  broken layout, never a feature that silently disappears.
- **Every screen handles** loading (skeleton of the final shape, no layout shift), empty, error (plain words and a
  retry), success, no permission, offline where it matters.
- Local formats: `25 November 2026`, `07.30 WIB`, `1.234.567`, `Rp1.250.000`, `0812-3456-7890`. URLs in Indonesian (D-149).

## Review checklist (before a PR with UI)

1. Screenshots at 360 and 1280 px (and 1440 px for complex screens), light and dark.
2. The same screens with reduced motion emulated: nothing moves, nothing is lost, numbers show their final value.
3. Keyboard walk of the main task: focus always visible, shortcuts and the command palette work, no trap.
4. Contrast: `node scripts/design-tokens/contrast.mjs` after token changes; text on glass, gradients and images
   checked over real content.
5. All screen states present; the "Still forbidden" table checked; every new text read aloud once (RASA check).
6. Feedback mapped to tiers (`sigrak-feedback`); optimistic and autosave paths tested with a failing server.
7. Performance on the reference devices (`docs/fondasi/web-baseline.md` §6): no janky animation, INP within target.
8. Studio sources and any new package listed in `THIRD_PARTY_NOTICES.md`.
