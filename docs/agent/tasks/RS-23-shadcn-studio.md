# RS-23 — shadcn/studio Pro from the start (D-494)

Status: done · Branch: `rs/rs-23-shadcn-studio` · Depends on: R1-12 (UI shell)

## Goal
Keep the owner's shadcn/studio Pro files whole in the repository and use the studio `radix` versions from the start.

## Scope
1. Files whole in `vendor/shadcnstudio/`, excluded from ESLint, TypeScript, Prettier, Tailwind scanning and the Docker build context; narrow gitleaks allowlist for the made-up demo keys; `vendor/README.md`; notices and docs updated.
2. Replace the base shadcn/ui components in `inertia/components/ui/` (button, card, dialog, drawer, dropdown_menu, skeleton, sonner) with their studio `radix` versions, adapted to SIGRAK (tokens, Indonesian copy, Hugeicons Pro, `sigrak-ui`), keeping the existing exports so pages keep working.
3. Record which studio files each component came from in `THIRD_PARTY_NOTICES.md`.

## Result
- Scope 1 (e568625): files whole in `vendor/shadcnstudio/`, excluded from tooling; `vendor/README.md`; notices.
- Studio ships no `ui/` file for button, card, dialog, drawer, dropdown menu, skeleton or sonner: its `radix` variants (`components/<name>/<name>-NN.tsx`) restyle the shadcn radix primitive. So each file in `inertia/components/ui/` is that primitive on the SIGRAK tokens with the studio variants worth keeping; the gradient, shine, glow, glass and tinted-overlay variants stay out (`sigrak-ui` "never" list). Exports and props unchanged; all additions are optional.
  - `button`: variants `destructive-outline`, `destructive-soft`, `success-soft`, `warning-soft`; `shape="pill"`; `loading` (spinner, disabled, `aria-busy`); icon nudge via `data-nudge="start|end"` on an `<Icon>`; invalid state. 44 px touch targets kept.
  - `card`: `size="sm"`, `CardMedia` and edge-to-edge images, footer stacks its buttons on phones.
  - `dialog`: `DialogBody` (scrolling middle, fixed title and footer), `DialogPortal`; content is a flex column.
  - `drawer`: `direction` top/right/left (side panel up to 24rem), handle only on the bottom sheet, `DrawerPortal`, `DrawerOverlay`.
  - `dropdown_menu`: groups, `inset`, checkbox and radio items, sub-menus, shortcuts (laptops only), `data-variant` destructive; Hugeicons check and chevron.
  - `skeleton`: `variant="shimmer"` (studio `ui/shimmer-skeleton.tsx` in CSS, no Motion; `--shimmer` token, `skeleton-shimmer` utility).
  - `sonner`: soft status toasts through `richColors` on the status tints; close button inside the toast on the right.
- Scope 3: `THIRD_PARTY_NOTICES.md` lists the studio files per component. No new npm dependency.
- Screenshots before/after (pixel-compared; only the toast close button and a 3 px taller bottom sheet changed): `docs/screenshots/rs23/`.
- Found: the calendar's flash toast closes at once because its deferred-props reload fires `router.on('start')` in `flash_toasts.tsx` (follow-up task suggested).
