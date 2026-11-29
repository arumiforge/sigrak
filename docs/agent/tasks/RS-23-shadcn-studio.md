# RS-23 — shadcn/studio Pro from the start (D-494)

Status: in-progress · Branch: `rs/rs-23-shadcn-studio` · Depends on: R1-12 (UI shell)

## Goal
Keep the owner's shadcn/studio Pro files whole in the repository and use the studio `radix` versions from the start.

## Scope
1. Files whole in `vendor/shadcnstudio/`, excluded from ESLint, TypeScript, Prettier, Tailwind scanning and the Docker build context; narrow gitleaks allowlist for the made-up demo keys; `vendor/README.md`; notices and docs updated.
2. Replace the base shadcn/ui components in `inertia/components/ui/` (button, card, dialog, drawer, dropdown_menu, skeleton, sonner) with their studio `radix` versions, adapted to SIGRAK (tokens, Indonesian copy, Hugeicons Pro, `sigrak-ui`), keeping the existing exports so pages keep working.
3. Record which studio files each component came from in `THIRD_PARTY_NOTICES.md`.

## Result
(fill in)
