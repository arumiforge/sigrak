# vendor/

Third-party files kept exactly as received. Never edit, format or import them directly.

## shadcnstudio/

shadcn/studio Pro, licensed to the owner of Arumi Studios (D-434, D-494). Kept whole as the provider's agreement allows for the file version; the licence itself stays outside the repository. Not sublicensed by SIGRAK's `LICENSE`.

- Packages: `ss-components` (components), `ss-blocks` (Pro blocks), `shadcn-studio` (free blocks and page examples), `ss-themes` (themes, reference only).
- Use only the `radix` variants (`src/registry/radix/...`), never `base`.
- To use one: copy it into `inertia/components/ui/` (components) or the page or feature folder (blocks), then adapt it: tokens from `inertia/css/tokens.css`, Indonesian copy through `resources/lang/id`, icons through `inertia/components/icon.tsx`, the `sigrak-ui` skill. List it in `THIRD_PARTY_NOTICES.md`.
- Excluded from ESLint, TypeScript, Prettier and Tailwind scanning. The demo data (made-up names, emails and keys) stays as received and never reaches the app.
