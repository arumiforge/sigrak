# Project Context

Compact reference for agents. Update when the stack or a convention changes; record the reason in `DECISIONS.md`.

## Product

**SIGRAK** (working name): a school working framework (*kerangka kerja sekolah*, D-526) for SD/MI and SMP/MTs teachers and school leaders, built around Alur SIGRAK: Perencanaan · Pembelajaran di Kelas · Asesmen · Refleksi & Tindak Lanjut (D-528); administration comes from teaching, recorded once (D-527, D-535). It is a web app (SMP/MTs built in parallel in every R5 slice, one joint launch, one system and database; SMA/MA/SMK not planned; D-520…D-524). It does AI-assisted content creation (RPM, Bank Soal, LKPD, Quiz Battle, Paket Soal TKA) through one dedicated template per content type (no generic generator), plus school administration and a TKA practice exam (CBT). Teachers never write prompts. Students are records, never users. They only touch the separate exam site, with per-session exam cards. The app is login-only; the public marketing site on `sigrak.com` is server-rendered by the same app (D-435). Each teacher brings their own Gemini **free-tier** keys (several, rotated, at their own risk). No student personal data in prompts (assessment AI too: names are read on the device, essay text goes without student data, D-347).

- Positioning (2026-12-08, supersedes the brand line in the product docs until RS-50): `docs/drafts/alur-sigrak.md`, D-526…D-535; no programming terms anywhere (D-526)
- Product: `docs/final/product-concept.md`
- Content engine: `docs/final/content-engine.md` · AI layer: `docs/final/ai-provider-engine.md`
- Data model: `docs/final/data-model.md` · Design and UI copy: `docs/final/design-system.md`
- Overhaul (phase R): decisions D-388…D-441 (repository and ops decisions of 2026-11-27: D-423…D-441); SIGRAK's own copies of Fondasi docs `docs/fondasi/` (D-490), Fondasi audit `docs/fondasi-audit.md`, uptake `docs/drafts/fondasi-uptake.md`, update check `docs/agent/fondasi-check.md`. Stack docs (architecture, server setup, coding standards, export and localization, monitoring) are rewritten in R4.
- Religious education (SD six religions, MI Kemenag subjects): `docs/final/religious-education.md` · prepared data: `docs/data/`
- Official rules and guides, SD/MI extract: `docs/data/regulations/` (draft, D-203): 2025 curriculum (structure and JP, deep learning, KKA, kokurikuler, KSP, assessment) and the national standards (SKL 10/2025, Isi 12/2025, Pengelolaan 26/2025, Penilaian 21/2022, Budaya Sekolah Aman 6/2026, CP decree index BSKAP 046/H/KR/2025)
- Master taxonomy (facets A–H) and the regulation registry with relations: `docs/data/taxonomy/` (draft, D-357; Peta Asesmen in P4-19 reuses facet E codes)
- Profil Jenjang per level: `docs/data/profiles/` (read by the policy-profile resolver, D-356, D-378) · calendar data (national holidays, region reference calendars): `docs/data/calendar/` (draft, D-254, D-323)
- Curriculum data: one SIGRAK format, `SIGRAK-SD-2026-R1` / `SIGRAK-MI-2026-R1` in `docs/data/curriculum/sigrak-*.json`; only `curated` subjects are active for teachers; old codes only in the team crosswalk; SD allocation only from Permendikdasmen 13/2025 (D-363…D-366) · SIGRAK catalogs: `docs/data/catalogs/` (D-367)
- Owner's original material: `docs/sources/` (input only; drafts win where they differ)
- Developer handbook (whole process, start here): `docs/final/developer-handbook.md`, PDF `docs/pdf/developer-handbook.pdf` (D-361) · Research digest (check before any research, add after): `docs/final/research-digest.md` (D-362)
- Policy foundation: national policy first, innovation on top; rule strengths, versioned rule sets, Profil Jenjang, master taxonomy (D-352…D-358, `docs/drafts/policy-innovation-layers.md`). Code reads one policy-profile resolver, never config pointers or `if level == mi`; Cek Keselarasan comes with the content core
- The owner's previous app is "the legacy app" / "aplikasi lama"; never use its old brand name (D-360)

Do not invent features beyond these documents.

## Stack (phase R target, D-388…D-405, versions D-412)

Everything is built fresh on this stack at the repository root (R0-05 onwards); nothing is ported from the removed first build (D-407, D-411). Product rules in `docs/final/` and the decision log stay and are reviewed step by step.

- **Backend:** AdonisJS 7, Node 26 LTS, TypeScript strict, modular monolith; one image with process roles `web` (`app.` + `admin.`), `exam` (`ujian.`), `worker-ai`, `worker-exports`, `worker-default`, `scheduler` (D-388). BullMQ on Redis (two containers: `redis` for queues, sessions, limits and Transmit with noeviction + AOF; `redis-cache` for rebuildable caches, D-480); schools share one public IP, so limits are per account and IP limits are loose flood brakes (D-479); SSE through Transmit for AI progress and chatbot streaming. Tests in Japa.
- **Database:** PostgreSQL 18 (latest minor; 19 once 19.x has matured, RS-30) with pgvector, JSONB, row-level security as a second tenancy wall; WAL archiving to R2 for point-in-time recovery (D-398, D-412). PgBouncer in transaction pooling: set the RLS tenant context with `SET LOCAL` inside each transaction, never per session (D-429).
- **Versions:** always the latest LTS or stable, pinned exactly, updated by bot PRs; x.0 only in development (D-412). Package manager pnpm 12, pinned in `package.json`; install scripts only for allowed packages, new versions wait one day (D-422). App releases use CalVer `YYYY.M.PATCH` (D-420).
- **Frontend:** React 19 + Inertia (AdonisJS adapter), React Compiler; no SSR for the app, public pages server-rendered; SPA feel (persistent layouts, prefetch, deferred props + skeletons, optimistic updates with undo, view transitions) (D-389).
- **UI:** Tailwind 4 + shadcn/ui (Radix) + Motion, Sonner, Vaul, cmdk, TanStack Table + Virtual (Query only for chatbot/search). Hugeicons Pro, Rounded Stroke and Rounded Solid only (D-402, D-434); shadcn/studio Pro from the start, files whole in `vendor/shadcnstudio/`, `radix` variants copied into `inertia/` and restyled, no CLI (D-494), no ProUI, no Aceternity (D-434). Rich identity with Codex-made assets in `ai/` (D-390, F-011, F-022). UI open for a full overhaul (D-501): modern first, maximal motion, glass, gradients, icon boxes, command palette, optimistic UI with autosave and undo, advanced tables, drag and drop; laptop first for complex work; last two versions of evergreen browsers. Rules: skill `sigrak-ui`, `docs/final/design-system.md`, `docs/final/interaction-patterns.md`, `docs/fondasi/ui.md` and `feedback.md` (skill `sigrak-feedback`); plan `docs/drafts/ui-overhaul-plan.md`.
- **AI:** content generation on teachers' own Gemini free-tier keys (D-023, `docs/final/ai-provider-engine.md`); chatbot on the owner's OpenAI-compatible keys, two modes: system Q&A and the school chatbot under the school–parent agreement (D-393, D-394).
- **Documents:** PDF with Typst: CLI on `worker-exports`, WASM previews in the browser, pinned fonts, formulas stored as LaTeX; Typst only, no Gotenberg; Arabic in PDFs prints correctly but is not searchable (D-450, D-478); A4 default + F4 (D-399, F-020). Excel/CSV/Word exports keep Indonesian labels (D-150, F-012).
- **Exam site:** `ujian.` with its own guard, low-priority add-on (D-392).
- **Python:** only when needed (data processing), in its own folder with pinned dependencies.

## Infrastructure (D-391, D-403…D-405, D-413…D-418, D-423…D-432, D-436, D-440, D-484)

- Production VPS `sigrak-1`: 8 cores AMD EPYC Milan / 24 GB / SSD 300 GB / 10 Gbps, one public IPv4 (D-496; verified with `deploy/server/bench.sh` before R3-10), Ubuntu 26.04 (D-413), Docker for everything, traffic only through Cloudflare Tunnel (`cloudflared`), SSH and `admin.` behind Cloudflare Access (D-088), SSH port closed from outside once Tunnel SSH works (`setup.sh CLOSE_SSH=1`). Staging runs on its own VPS (`sigrak-staging`, domain `sigrak.web.id`, synthetic data only); `sigrak-setup.sh` prepares one environment per server (D-497). Memory balloon blocked during the trial and host resources sampled every 5 minutes for `check-app` (D-497). Cold standby `sigrak-2` restored from backups (`deploy/server/base/setup.sh`/`check.sh`, SIGRAK's copy of Fondasi's, D-490; one tunnel per VPS). Memory budget on `sigrak-1` (D-508): limits of production ≈ 16.2 GiB (PostgreSQL 6 GB, `production.conf` pgtune for 6 GB / 4 cores) plus `sigrak-ops` and CrowdSec ≈ 4.3 GiB, at most 21 GiB, checked by `deploy/test/rehearsal.sh budget`; `sigrak-ops` watches production only; staging sized for its own 8 vCPU / 8 GB VPS without `sigrak-ops`, errors only in container logs.
- nginx 1.30 in front of the app, one per environment (D-414). One `deploy/compose.yaml` for production and staging; replicas per process role, one Node process per container (D-415). Setup flow, SSH keys, Cloudflare Access and tmux rules: D-416…D-418 and the Indonesian guides in `docs/server/` (D-419).
- Repository: `arumiforge/sigrak` (private, clean history, D-423); image `ghcr.io/arumiforge/sigrak`.
- Domains: `sigrak.com` marketing served by the app (D-435), `app.sigrak.com` one app for all levels, `ujian.`, `admin.`, `status.` (Better Stack), `note.` (private notes on Cloudflare Workers, D-436); ops hostnames one level deep behind one Access application "SIGRAK ops" (D-425); levels SD/MI and SMP/MTs in one app, public pages `/sd`, `/madrasah`, `/smp`, `/mts` (D-396, D-520).
- Ops (R3): Ubuntu Pro (D-424); Portainer CE for view/restart/logs only (D-425); Better Stack outside + heartbeats, Uptime Kuma inside, Netdata, alerts to Telegram and Slack (D-426); CrowdSec, WAF rules, Lynis, auditd (D-427); Renovate, Trivy, gitleaks, SHA-pinned Actions (D-428); PgHero, pgtune (D-429); Backrest, bucket locks, monthly restore drill (D-430); Plane CE as switchable `sigrak-plane` (D-440).
- Files with pupils' personal data and the encrypted backups in IDCloudHost Object Storage in Indonesia; R2 for non-personal files and the monthly encrypted second backup copy; staging on Backblaze B2 (D-484). Local backups keep 7 days (D-404). RPO ≤ 5 min, RTO ≤ 1 h (D-405). Errors in self-hosted GlitchTip (D-403).
- Claude cloud sessions: `.claude/cloud/setup.sh` and `docs/agent/cloud-environment.md` (Node 26, PostgreSQL 18, Redis, Typst, k6).
- Secrets: `stack.env` on the server + password manager, never in git (F-005). Mail: Gmail SMTP, transactional only, provider-neutral code (D-110, D-431). Integrations are set in the admin panel when env is empty (F-005, D-431); core secrets stay in env. No Firebase; Web Push (D-397).

## Conventions

- Naming in English: classes, methods, variables, tables, columns, route names, config keys.
- URL paths people see are Indonesian, plain and kebab-case (`/masuk`, `/dokumen/{document}`); route names stay English (`login`, `documents.show`) (D-149).
- Database: plural snake_case tables and columns in English.
- Exports (Excel/CSV/Word/PDF) and generated PDFs: Indonesian labels. Map English field names to Indonesian through translation keys, e.g. `export.columns.created_at` → "Tanggal Dibuat". Imports read the same Indonesian headings and labels back (D-150).
- Indonesian spelling: EYD V for every Indonesian text (UI, exports, PDFs, public site, server guides); summary `docs/drafts/eyd-rules.md`, checks in the translation tests (D-471).
- Dates/numbers in exports and UI: Indonesian format (`d/m/Y`, `1.234.567,89`, `Rp`). App timezone is `Asia/Jakarta` (WIB) for storage and display (D-165).
- Maps: MapLibre + PMTiles; pupils at desa level at most, counts under 5 shown as "<5" outside the school's own view (D-437).
- Tests: **Japa** (D-388), run by **GitHub Actions** on every PR to `main` (D-084). Code rules come with R4.
- Migrations are forward-only (D-085).
- No AI attribution anywhere (see `CLAUDE.md`). Commits are authored by the owner; only `main` stays as a branch (D-148).
