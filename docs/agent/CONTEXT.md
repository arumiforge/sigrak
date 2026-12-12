# Project Context

Compact reference for agents. The long form (doc map, full stack, infrastructure) is [`context-details.md`](context-details.md); read only the section a task needs. Update both when the stack or a convention changes and record the reason in the decision log (`docs/agent/decisions/`, guide [`DECISIONS.md`](DECISIONS.md)).

## Product

**SIGRAK** (working name): a school working framework (*kerangka kerja sekolah*, D-526) for SD/MI and SMP/MTs teachers and school leaders, built around Alur SIGRAK: Perencanaan · Pembelajaran di Kelas · Asesmen · Refleksi & Tindak Lanjut (D-528); administration comes from teaching, recorded once (D-527, D-535). One web app, one system and database for all levels; SMP/MTs is built in parallel in every R5 slice for one joint launch; SMA/MA/SMK not planned (D-520…D-524).

- AI-assisted content (RPM, Bank Soal, LKPD, Quiz Battle, Paket Soal TKA), one dedicated template per content type, no generic generator; teachers never write prompts. Each teacher brings their own Gemini free-tier keys. No student personal data in prompts (D-347).
- School administration and a TKA practice exam (CBT) on the separate exam site. Students are records, never users; they only use per-session exam cards.
- The app is login-only; the public site `sigrak.com` is server-rendered by the same app (D-435). No programming terms anywhere (D-526).
- The owner's previous app is "the legacy app" / "aplikasi lama"; never use its old brand name (D-360).

Where things are: product `docs/final/product-concept.md` (positioning: `docs/drafts/alur-sigrak.md`), content engine and AI layer `docs/final/content-engine.md`, `ai-provider-engine.md`, data model `data-model.md`, design and copy `design-system.md`, developer handbook `docs/final/developer-handbook.md`, research digest `docs/final/research-digest.md` (check before any research), data `docs/data/`, owner material `docs/sources/` (input only). Full map: [context-details.md § Product docs and data](context-details.md#product-docs-and-data). Do not invent features beyond these documents.

## Stack (phase R, D-388…D-405, versions D-412)

Built fresh at the repository root; nothing is ported from the removed first build (D-407, D-411). Details: [context-details.md § Stack](context-details.md#stack).

- **Backend:** AdonisJS 7, Node 26 LTS, TypeScript strict, modular monolith; one image with process roles `web`, `exam`, `worker-ai`, `worker-exports`, `worker-default`, `scheduler` (D-388); BullMQ on Redis (D-480); SSE through Transmit; tests in Japa.
- **Database:** PostgreSQL 18 with pgvector and row-level security as a second tenancy wall (D-398); PgBouncer in transaction pooling, tenant context with `SET LOCAL` per transaction (D-429).
- **Versions:** latest LTS or stable, pinned exactly; pnpm 12 (D-412, D-422); releases in CalVer `YYYY.M.PATCH` (D-420).
- **Frontend and UI:** React 19 + Inertia, no SSR for the app (D-389); Tailwind 4, shadcn/ui, shadcn/studio Pro in `vendor/shadcnstudio/` (D-494), Motion, Hugeicons Pro (D-402, D-434); modern rich UI (D-501, skill `sigrak-ui`).
- **AI:** content on teachers' Gemini keys (D-023); chatbot on the owner's OpenAI-compatible keys (D-393, D-394).
- **Documents:** PDF with Typst only (D-450, D-478); Indonesian labels in Excel/CSV/Word exports (D-150).

## Infrastructure

Production VPS `sigrak-1` behind Cloudflare Tunnel, Docker for everything, nginx per environment, one `deploy/compose.yaml`; staging on its own VPS with synthetic data; cold standby `sigrak-2` (D-391, D-413…D-417, D-496, D-497). Personal-data files and encrypted backups in Indonesia (D-484); RPO ≤ 5 min, RTO ≤ 1 h (D-405). Secrets never in git (F-005). Server guides in Indonesian in `docs/server/`; cloud sessions: `docs/agent/cloud-environment.md`. Details: [context-details.md § Infrastructure](context-details.md#infrastructure).

## Conventions

- English names for classes, methods, variables, tables (plural snake_case), columns, route names, config keys.
- URL paths people see are Indonesian kebab-case (`/masuk`); route names stay English (`login`) (D-149).
- Exports and generated PDFs use Indonesian labels through translation keys (`export.columns.created_at` → "Tanggal Dibuat"); imports read them back (D-150).
- EYD V for every Indonesian text, checked in the translation tests (D-471).
- Indonesian formats (`d/m/Y`, `1.234.567,89`, `Rp`); timezone `Asia/Jakarta` for storage and display (D-165).
- Maps: MapLibre + PMTiles; pupils at desa level at most, counts under 5 shown as "<5" outside the school's own view (D-437).
- Configuration first: values, texts, limits, switches and templates are settings in the registry with a code default, never hardcoded; only encryption and server secrets stay locked (D-557…D-566).
- Tests in Japa, run by GitHub Actions on every PR (D-084). Migrations are forward-only (D-085).
- No AI attribution anywhere (`CLAUDE.md`). Commits are authored by the owner; only `main` stays (D-148).
