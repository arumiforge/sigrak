# UI overhaul plan (D-501)

- **Status:** draft plan (RS-34, 2026-11-30)
- **Rules it builds on:** `.claude/skills/sigrak-ui/SKILL.md`, [`design-system.md`](../final/design-system.md), [`interaction-patterns.md`](../final/interaction-patterns.md), [`docs/fondasi/feedback.md`](../fondasi/feedback.md), [`docs/fondasi/web-baseline.md`](../fondasi/web-baseline.md) §6
- **Studio names:** [`shadcn-studio-catalog.md`](shadcn-studio-catalog.md); block paths below are under `vendor/shadcnstudio/ss-blocks/src/registry/radix/blocks/` (their parts under `…/ss-blocks/src/registry/radix/components/blocks/`), components under `vendor/shadcnstudio/ss-components/src/registry/radix/` (`components/<name>/`, `ui/<file>.tsx`). Every name below was checked to exist on 2026-11-30.

The overhaul is split into tasks that can run in parallel once the foundation (UX-01, UX-02) is merged. Each task gets its own task file in `docs/agent/tasks/` when claimed (`docs/agent/WORKFLOW.md`).

## Order

```text
UX-01 motion and tokens ─┬─ UX-02 base components ─┬─ UX-03 app shell ──┬─ UX-08 … UX-13 area pages
                         │                         ├─ UX-04 palette     │
                         │                         ├─ UX-05 data table ─┤
                         │                         ├─ UX-06 forms       │
                         │                         └─ UX-07 drag & drop ┘
                         └─ UX-12 public pages (needs only UX-01; React + Inertia SSR, D-503)
```

## Packages to add

Versions are the latest on npm on 2026-11-30; re-check at install, pin exactly, wait one day after a release (D-422), add each to `THIRD_PARTY_NOTICES.md` (all MIT, no owner approval needed).

| Package | Version | Licence | Task | Why |
|---|---|---|---|---|
| `motion` | 14.14.0 | MIT | UX-01 | Animation; used by 500+ studio files (`motion/react`) |
| `cmdk` | 1.1.1 | MIT | UX-04 | Command palette (studio `command`) |
| `@tanstack/react-query` | 5.108.4 | MIT | UX-04 | Palette search results (allowed for search and chatbot, D-390) |
| `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`, `@dnd-kit/modifiers` | 6.3.1, 10.0.0, 3.2.2, 9.0.0 | MIT | UX-05, UX-07 | Drag and drop as in studio `sortable`, `kanban`, `datatable-drag-and-drop`, `event-calendar` |
| `react-day-picker` (with its `date-fns` dependency) | 10.0.2 (date-fns 4.4.0) | MIT | UX-02 | Studio `calendar` and `date-picker`; the app keeps Luxon for its own date logic |
| `recharts` | 3.11.3 | MIT | UX-09 | Studio `charts-component`, `statistics-component`, `bento-grid` charts. Standard charts (D-503); `echarts` added in UX-09 for heavy charts only |

Not added: `xlsx` and `papaparse` from the studio export blocks (exports run on `worker-exports`, D-150), `@xyflow/react` (no workflow builder planned), `embla-carousel-react` unless a public page needs a carousel.

## Tasks

### UX-01 — Motion system, look tokens, page transitions · done

- **Status:** done 2026-11-30 (branch `ux/ux-01-motion-tokens`, [task file](../agent/tasks/UX-01-motion-tokens.md)); scope adjusted by D-503 (three-way *Animasi* switch, 8 category hues). *Pintasan keyboard* is stored; its row and the shortcuts stay with UX-04.

- **Scope:** add `motion`; motion, glass, gradient and elevation tokens from `design-system.md` in `inertia/css/tokens.css` and the Tailwind `@theme` in `inertia/css/app.css`; `inertia/lib/motion.ts` (springs, durations, stagger, shared variants); `MotionConfig reducedMotion="user"` in `inertia/app.tsx`; page transitions refined (slide direction for back and forward, shared elements with `view-transition-name`); reduced motion and `prefers-reduced-transparency` fallbacks; a "Kurangi animasi" switch in Akun > Tampilan stored per user (with the sound settings); `scripts/design-tokens/contrast.mjs` extended with text on `--gradient-brand` stops and on glass over the lightest and darkest content; browserslist target and the unsupported-browser notice (`web-baseline.md` §6); the skeleton shimmer moved back to the studio `ui/shimmer-skeleton.tsx` with Motion.
- **Studio:** `ui/motion-highlight.tsx`, `ui/motion-tabs.tsx`, `ui/shimmer-skeleton.tsx`, `ui/border-beam.tsx`, `ui/shimmer-button.tsx` (as references for the tokens).
- **Packages:** `motion`.
- **Depends on:** nothing. Blocks every other task.

### UX-02 — Base components from studio · done

- **Status:** done 2026-11-30 (branch `ux/ux-02-base-components`, [task file](../agent/tasks/UX-02-base-components.md)). Studio files that need cmdk, Base UI, react-phone-number-input, use-mask-input, react-resizable-panels or @stepperize/react keep their look and are rebuilt on Radix and plain React (no extra packages); components gallery `/komponen` in development.

- **Scope:** replace or add the remaining base components with their studio `radix` versions in `inertia/components/ui/`: badge, tabs (motion), tooltip, popover, sheet, select, combobox, multi-select, autocomplete, checkbox and switch (motion variants), radio group, input, textarea, input mask, phone input, kbd, avatar, accordion, collapsible, context menu, scroll area, resizable, progress and circular progress, stepper, calendar and date picker, breadcrumb, separator, alert; a hover card from the shadcn Radix primitive (studio has none). New patterns in `inertia/components/patterns/`: `IconBox` (sizes and tones), `Eyebrow`, `StatCard` with counting number, `BentoGrid`, `AutosaveStatus`.
- **Studio:** `components/` folders of the same names; `ui/motion-checkbox.tsx`, `ui/motion-switch.tsx`, `ui/motion-radio-group.tsx`, `ui/motion-tooltip.tsx`, `ui/multi-select.tsx`, `ui/autocomplete.tsx`, `ui/phone-input.tsx`, `ui/stepper.tsx`, `ui/circular-progress.tsx`.
- **Packages:** `react-day-picker` (+ `date-fns`).
- **Depends on:** UX-01.

### UX-03 — App shell redesign · done

- **Status:** done 2026-11-30 (PR #58, [task file](../agent/tasks/UX-03-app-shell.md)); owner choices D-505. Palette mount point for UX-04: `inertia/components/shell/palette_slot.tsx`.

- **Scope:** new shell for the school app, portals and console: collapsible sidebar with sections and Rounded Solid active icons, sticky glass header with breadcrumbs and the palette button, notifications and account dropdowns, glass bottom navigation on phones, page header with eyebrow and actions, shared-element page transitions. Rewrites `inertia/layouts/app_layout.tsx`, `console_layout.tsx` and `inertia/components/shell/`.
- **Studio:** `dashboard-and-application/application-shell` (start from -23, -24, -26, -27 or -28, which already hold a command palette), `dashboard-sidebar`, `dashboard-header`, `dashboard-dropdown`, `card-nav`; the assembled examples `vendor/shadcnstudio/ss-blocks/application-shell-06`, `application-shell-30`, `dashboard-shell-07`, `dashboard-sidebar-08`.
- **Packages:** none.
- **Depends on:** UX-01, UX-02.

### UX-04 — Command palette and shortcuts · done

- **Status:** done 2026-11-30 (PR #61, [task file](../agent/tasks/UX-04-command-palette.md)); owner choices D-506. Mounted through UX-03's palette slot.

- **Scope:** palette per `interaction-patterns.md` (groups, permission-scoped server search endpoint, recent items stored per user, Panduan and chatbot hand-off, page commands); `inertia/lib/shortcuts.ts` registry with the `?` sheet and clash check; the "Pintasan keyboard" switch in Akun > Tampilan; Indonesian synonyms for search.
- **Studio:** `components/command` (command-01 … -04), `components/kbd`, `components/blocks/dashboard-dialog-33`, `-36`, `-37` (palette dialogs).
- **Packages:** `cmdk`, `@tanstack/react-query`.
- **Depends on:** UX-02; mounts in the shell from UX-03.

### UX-05 — Advanced data table

- **Scope:** the shared table of `interaction-patterns.md` (filters, chips, multi-sort, multi-select with the glass bulk bar, saved views per user with a `table_views` table and policy, column visibility, order, resize and pinning, density, server export jobs, expansion and grouping, in-place cell editing, phone cards, URL state, virtualisation); replaces `inertia/components/patterns/data_table.tsx` and moves its current users over.
- **Studio:** `datatable/datatable-advanced`, `datatable-filtering`, `datatable-columns`, `datatable-editing`, `datatable-export`, `datatable-expansion`, `datatable-grouping`, `datatable-drag-and-drop`, `datatable-infinite-scroll`; `components/data-table`.
- **Packages:** `@dnd-kit/*` (column order).
- **Depends on:** UX-02. Export needs the export job pipeline (R4 export doc); until then "Ekspor" stays hidden.

### UX-06 — Forms with autosave, drafts and undo

- **Scope:** shared autosave hook (debounce, blur, `Mod+S`, visibility, leave-page flush), local drafts in IndexedDB per user and record (sensitive fields excluded), server draft contract and record versions with the 409 conflict banner, `AutosaveStatus`, editor undo history, Riwayat (versions with compare and restore) as a reusable panel; form layouts and multi-step forms restyled; error summary per `feedback.md`.
- **Studio:** `dashboard-and-application/form-layout`, `multi-step-form`, `file-upload`, `account-settings`.
- **Packages:** none.
- **Depends on:** UX-02.

### UX-07 — Drag and drop: timetable, kanban, reorder

- **Scope:** shared sortable and board components on dnd-kit with Indonesian announcements, keyboard sensor, "Pindahkan ke…" alternatives, touch delay; the timetable editor (`inertia/components/timetable/`, `inertia/pages/timetable/`) with drag between slots and clash feedback; a kanban board for Pusat Tindak Lanjut and help requests when those pages exist; reorder for lists.
- **Studio:** `components/sortable`, `components/kanban`, `ui/sortable.tsx`, `ui/kanban.tsx`, `dashboard-and-application/kanban-app`, `event-calendar`, `gantt-chart`, `marketing-ui/user-schedule`.
- **Packages:** `@dnd-kit/*`.
- **Depends on:** UX-02.

### UX-08 — Hari Ini and portal dashboards

- **Scope:** bento dashboards for Hari Ini (teacher), the principal, operator and pengawas portals: stats with counting numbers and sparklines, today's schedule, follow-up list, Kabar, quick actions with icon boxes, a brand hero for greetings and celebrations ("Semua kelas sudah diisi").
- **Studio:** `bento-grid/bento-grid` (-01, -03, -11, -12, -13, -16, -17 carry charts or counters), `dashboard-and-application/statistics-component`, `widgets-component`, `onboarding-feed`, `empty-state`.
- **Packages:** `recharts` (after owner question 1).
- **Depends on:** UX-03, UX-09 for charts.

### UX-09 — Charts

- **Scope:** shared chart wrappers on the chart tokens and `--gradient-chart-*`, legends and direct labels, accessible data tables behind each chart, draw-in animation with reduced-motion fallback, Indonesian number formats.
- **Studio:** `dashboard-and-application/charts-component`, `statistics-component`.
- **Packages:** `recharts` (standard, D-503); `echarts` with a thin React wrapper for heavy charts only (calendar heatmaps, sankey, gauges, thousands of points), lazy-loaded per page; PDFs plot with Typst. ApexCharts is not used.
- **Category colours (D-503):** 8 fixed category hues, the rest neutral as "Lainnya"; icon + label as the main cue; labels in headings/legends/filters, tooltips in dense lists.
- **Depends on:** UX-01.

### UX-10 — School administration pages

- **Scope:** redesign of staff, accounts and invitations, school year, layers (regional calendars), calendar, announcements (Kabar), curriculum and settings pages on the new shell, table, forms and sheets (`inertia/pages/school/`, `accounts/`, `school_year/`, `announcements/`, `staff` components).
- **Studio:** `account-settings`, `form-layout`, `event-calendar`, `inbox-app`, `multi-view`, `empty-state`, `dashboard-dialog`.
- **Depends on:** UX-03, UX-05, UX-06; can be split per area across sessions.

### UX-11 — Console (`admin.`) pages

- **Scope:** console home as a bento overview, data tables for schools, users, curriculum, problems, system health, integrations, maps; the trial map with studio map styling.
- **Studio:** `dashboard-shell`, `statistics-component`, `datatable-*`, `map-blocks`, `widgets-component`.
- **Depends on:** UX-03, UX-05.

### UX-12 — Public site and sign-in pages · partial

- **Status:** partial 2026-11-30 (branch `ux/ux-12-public-site`, [task file](../agent/tasks/UX-12-public-site.md)): Inertia SSR for public, sign-in and error pages, `ClientOnly`, auth and error pages, navbar, footer, home (cobe globe), Fitur, Harga, legal, Kabar/Acara/Cerita Sekolah and Codex briefs 005–008 are done. Left: role, level, company and trust pages, contact form, interactive demo, price calculator, public command palette and chatbot, share images.
- **Scope:** `sigrak.com` pages (D-435) and the auth pages with studio marketing blocks, animated backgrounds, gradient text, scroll-in motion, real copy and Codex visuals (`sigrak-visual`). Public pages move to React on Inertia with server-side rendering (D-503) with the most interactive techniques (page transitions, scroll motion, 3D hero with react-three-fiber/cobe, interactive demo on sample data, price calculator, command palette); build the navbar, footer, home, feature, pricing, FAQ and legal layouts; sign-in, sign-up, password reset, 2FA and email verification in the app's auth layout; error pages.
- **Studio:** `marketing-ui/navbar-component`, `hero-section` (-39, -42, -43, -47 carry motion), `features-section`, `bento-grid`, `pricing-component`, `faq-component`, `cta-section`, `footer-component`, `testimonials-component` (only with real quotes), `timeline-component`, `contact-us-page`, `blog-component` (Kabar, Cerita Sekolah), `cookies-consent`, `login-page`, `register`, `forgot-password`, `reset-password`, `two-factor-authentication`, `verify-email`, `error-page`, `waitlist-component` (early access).
- **Depends on:** UX-01 (tokens and motion); Inertia SSR set up for the public host.

### UX-13 — Content engine and editors

- **Scope:** template gallery as a bento grid with category icon boxes, RPM/LKPD section editor with autosave, live generation progress, revision compare and restore, Dokumen Saya on the data table; the chatbot panel (studio chat bubble) restyled.
- **Studio:** `bento-grid`, `multi-step-form`, `marketing-ui/ai-chat-bubble-component`, `onboarding-feed`, `empty-state`.
- **Depends on:** UX-05, UX-06; built together with the content-engine tasks when they start.

Not in the overhaul: the exam site (`ujian.`) keeps its distraction-free TKA style ([design-system.md](../final/design-system.md#exam-site-style-tka-practice)); the game runtime keeps its own style.

## Acceptance for every task

1. Screenshots at 360 and 1280 px (and 1440 px for complex screens), light and dark, in `docs/screenshots/<task>/` with a README.
2. A reduced-motion pass (emulated `prefers-reduced-motion: reduce`, and reduced transparency for glass): screenshots or a short note per screen that nothing moves and nothing is lost.
3. A keyboard walk of each main task written in the task Result (focus visible, shortcuts and palette where present, no trap, `Esc` closes layers).
4. Contrast: `node scripts/design-tokens/contrast.mjs` passes; text on glass and gradients checked over real content; no serious axe findings.
5. All screen states (loading, empty, error, success, no permission) shown in the screenshots or the Result.
6. Feedback mapped to tiers; optimistic, autosave and drag paths tested against a refusing server.
7. Performance on the reference devices of `web-baseline.md` §6 (Lighthouse and a trace for heavy interactions).
8. Copy in `resources/lang/id`, EYD V, through the translation tests; studio sources and packages in `THIRD_PARTY_NOTICES.md`.
9. `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, `pnpm test`, `node ace build` pass.

## Owner questions (answered 2026-11-30, D-503)

1. **Charts:** Recharts standard (dashboards and teaching content), ECharts only for heavy charts, Typst plots in PDFs; ApexCharts dropped.
2. **Category colours:** 8 fixed hues, the rest neutral as "Lainnya" (Admin picks which get a hue); icon + label always the main cue; labels in headings, legends and filters, tooltips in dense lists.
3. **Public pages:** React on Inertia with SSR and the most interactive techniques.
4. **User settings:** *Animasi* (Ikuti perangkat / Kurangi / Penuh) and *Pintasan keyboard* switches in Akun → Tampilan.
