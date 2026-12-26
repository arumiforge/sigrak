# Decisions — Stack

How the software is built: frameworks, libraries and versions, code architecture, hostnames and guards, database, tenancy and migrations, queues and Redis, the AI engine internals, PDF and exports, formats, translations, tests and CI.

Part of the decision log; [`DECISIONS.md`](../DECISIONS.md) is the guide to the area files and keeps *Removed IDs*. Entries in ID order, newest at the bottom; only what applies now, no history notes (D-433).

Format: `D-NNN — Title` · Status (accepted / open) · Date · Decision · Reason.

---

### D-013 — Template storage: code + DB registry
Accepted · 2026-10-30
Template definitions, schemas, renderers, and game runtimes live in the repo. The DB holds the registry (active flag, versions) and optional prompt-instruction overrides, which create a new immutable version.
Reason: testable, versioned code with prompt tuning that needs no deploy.

### D-033 — Rendering libraries; no presentation feature
Accepted · 2026-10-30
Added where templates need them: three.js (figures), KaTeX (math), an Arabic font. All pinned and bundled, no CDN. No slide/presentation feature and no presentation library.
Reason: owner allowed powerful libraries when needed, and declined the "Bahan Tayang" feature.

### D-048 — One codebase, three hostnames, three guards
Accepted · 2026-10-31 · P2-04
The school app, exam site, and staff console are domain-routed groups in one app (`app.`, `ujian.`, `admin.`). Each has its own guard and a host-only session cookie.
Reason: one deploy and one data model on one VPS, while keeping D-010 and D-027 isolation.

### D-051 — Offline sync uses the web session
Accepted · 2026-10-31 · P2-04
Di Kelas offline sync uses the web session + CSRF, not an API token. Queued rows survive an expired session until the next login. Cached student data is cleared on logout and excludes religion (D-036).
Reason: no second auth system for one small endpoint.

### D-053 — Separate Redis databases
Accepted · 2026-10-31 · P2-04
Cache, sessions, queues, and AI state each use their own Redis database (or a prefixed connection).
Reason: `cache:clear` must not wipe sessions, jobs, or key cooldowns.

### D-054 — Exam-site rate limits by session and username
Accepted · 2026-10-31 · P2-04
Login throttling on the exam site is keyed by exam session and username, not by IP alone.
Reason: a whole class shares one school IP.

### D-080 — Frontend translations via a shared prop
Accepted · 2026-10-31 · P2-06
Frontend text comes from `lang/id` through a shared Inertia prop and one `t()` helper. There are no separate JS translation files.
Reason: one source of UI text.

### D-083 — Exact pins for output-affecting libraries
Accepted · 2026-10-31 · P2-06 · refines D-033
Front-end libraries that affect generated output are pinned to exact versions.
Reason: same input gives the same document.

### D-084 — CI on GitHub Actions
Accepted · 2026-10-31 · P2-06
GitHub Actions runs the GIT-4 checks on every PR to `main`. A PR merges only when it is green.
Reason: owner's decision.

### D-085 — Migrations without down()
Accepted · 2026-10-31 · P2-06
`down()` is optional. Production is forward-only: a mistake is fixed with a new migration, never a rollback.
Reason: owner's decision.

### D-097 — Page-level translation groups
Accepted · 2026-10-31 · P2-07 · refines D-080
`common`, `nav`, `terms`, and `enums` are always shared. A page adds files through a `translations:<files>` route middleware. Server-only files are refused, and the prop is lazy, sent on full visits only.
Reason: each page loads only the text it needs.

### D-098 — Banned-terms test
Accepted · 2026-10-31 · P2-07
A test rejects the old terms in any `lang/id` value.
Reason: one home for the standard terms.

### D-102 — Notifications store key + params
Accepted · 2026-10-31 · P2-07
Database notifications store a translation key and its parameters, and the text is rendered when the notification is read.
Reason: copy changes reach old notifications.

### D-103 — CSV format
Accepted · 2026-10-31 · P2-07
CSV uses a `;` separator, UTF-8 with BOM, CRLF, and comma decimals. XLSX is the default export, and files for external systems follow their own spec.
Reason: opens correctly in Excel with Indonesian settings.

### D-104 — Rupiah format
Accepted · 2026-10-31 · P2-07
Rupiah is shown as `Rp1.234.567` (no space, no decimals), not built by ICU.
Reason: ICU output differs between versions.

### D-116 — Own AI provider interface; education and provider logic apart
Accepted · 2026-10-31
SIGRAK uses its own `AIProvider` interface with a Gemini adapter. Education logic lives in `app/Content/`, provider logic in `app/AI/`.
Reason: owner approved.

### D-117 — Default model and free-tier limits
Accepted · 2026-10-31 · within D-023 · re-checked 2026-12-19 (RS-113)
The starting model for generation is Gemini Helium (`gemini-helium`), followed by the chain of D-684 (`gemini-3.8-flash`, then `gemini-3.5-flash-lite`); the active model and fallbacks per purpose are set in the console (D-315). Free-tier limits per Google Cloud project and per model (RPM / TPM / RPD): `gemini-helium` 5 / 250,000 / 20, `gemini-3.8-flash` 5 / 250,000 / 20, `gemini-3.5-flash-lite` 15 / 250,000 / 500; requests per day reset at midnight Pacific. `ai.daily_limit_per_key` defaults to those daily numbers; per-minute limits are handled by the 429 cooldown, not a per-model setting. Re-checked in AI Studio's docs and the owner's Rate Limits dashboard on 2026-12-19; checked again whenever Google changes them.
Reason: owner's choice from AI Studio.

### D-118 — Usage-log retention: one month
Accepted · 2026-10-31
`ai_usage_logs` detail rows are kept for 1 month and then pruned daily. Monthly aggregate counts are kept for reports.
Reason: owner's decision.

### D-122 — Supervisor writes without school membership
Accepted · 2026-10-31 · P2-04
A supervision visit row (`supervisions`) carries the visited school's `school_id` and the supervisor's `user_id`. A policy allows the write only while an active `supervisor_assignments` row links that supervisor to that school. *Laporan Kepengawasan* is built on request from the supervisor's visits across assigned schools. Supervisors get no `school_memberships` row and no student-level reads.
Reason: answers the data-model question with the existing tables.

### D-128 — Daily AI usage counter per key
Accepted · 2026-10-31 · P2-04 · builds on D-117, D-119
Next to the 429 handling (D-684), SIGRAK counts each key's AI requests per model per day in Redis, and the count resets at midnight Pacific (14:00 or 15:00 WIB). The limit per model comes from `ai.daily_limit_per_key` (D-117).
- *Kunci AI Saya* and the wizard show what is left today and warn early: use another key (D-023) or wait for the reset.
- A key at its limit is skipped until the reset. Backup keys come last.
- The counter counts requests, because one RPM can take several calls. The UI shows an estimate ("sekitar N RPM lagi hari ini").
- Any 429 that still arrives gets a 60 s cooldown. Reading Google's quota id waits until later.
Reason: owner — a simple early alarm for teachers.

### D-150 — Imports read back Indonesian headings and values
Accepted · 2026-11-01 · refines XP-25 in `docs/final/export-localization.md`
An import accepts exactly what its export writes. Indonesian headings are matched without regard to letter case, extra spaces, a trailing `*` or `:`, or column order. Old heading labels stay valid forever as aliases (`export.column_aliases.*`). Indonesian cell values are read back: enum labels ("Hadir" → `present`), "Ya"/"Tidak", `dd/mm/yyyy` dates, and comma decimals. The database stays English. Files for other systems (e-Rapor) still follow that system's spec (XP-24).
Reason: owner's requirement — teachers only ever see friendly Indonesian headings, and a filled template must keep importing after a label changes.

### D-164 — Hostnames come from env keys
Accepted · 2026-11-01 · P5-01 · refines D-048
`APP_HOST`, `EXAM_HOST`, and `ADMIN_HOST` set the three hostnames.
Reason: production and staging use different hostnames on one codebase (D-497).

### D-165 — App time is WIB
Accepted · 2026-11-02 · P5-01
The app reads, stores, and shows times in WIB.
Reason: owner's decision.

### D-168 — Supervisor assignments have no school scope
Accepted · 2026-11-03 · P5-03a · exception to TEN-1
A supervisor's `supervisor_assignments` rows are read by `user_id` across schools, and only the staff console manages them.
Reason: scoping the supervisor's own access list by a "current school" would hide the schools they supervise.

### D-226 — CP rows in `learning_outcomes`
Accepted · 2026-11-08 · P5-03c · adds a table to the data model's Curriculum section
The CP-only versions (`CP-PABP-BKPDM-020-2026`, `CP-PAI-BA-MADRASAH-9941-2025`) are stored in a new table `learning_outcomes`: `curriculum_version_id`, `subject_id`, `phase`, `code` (unique, `<version>-<subject>-<phase>-<nn>`), `order`, `element` (NULL = the phase summary), `sub_element` nullable, `text`, `extras` JSON (`lead_in`, `element_intro`, `arabic_passages`, `review_notes`, D-039, D-127). Sub-elements printed with no CP in a phase (`no_cp_in_phase`) get no row. Topics keep their own `cp_text`.
Reason: the data model lists these versions for v1 but none of its tables holds CP rows without topics; the RPM wizard needs CP and elements per phase.

### D-229 — Import rules for `curriculum:import`
Accepted · 2026-11-08 · P5-03c · implements D-020, D-113
Each file is one transaction: an invalid file writes nothing. A version made from several files (KM-SD-2026-R2) records each file's hash and reference data under `meta.files`; its name comes from the file that creates it. Rows are matched by `code` (allocations by version, subject, grade, and learning type) and never deleted; a row missing from a newer file is reported and kept. A new version is `draft`; an import never changes the status of an existing version, whatever the file says. Data mismatches (JP sums, phase vs grade, printed totals, fokus–TP links outside the topic, subject code differences) are listed and do not stop the import unless `--strict` is given. Sources that print only JP per year get 18 effective weeks in semester 1 and the rest in semester 2 (14 in grade 6), as in KM-SD-2026-R2. The muatan lokal limits go to the version's `meta`. Fokus–TP links are synced only when the file has them, so a KM-SD-2026-R2 re-import keeps links a data task added. A topic that runs past its semester's effective weeks (18, or 14 in grade 6 semester 2) is a mismatch.
Reason: repeatable imports that report data issues without losing data or approvals.

### D-263 — One completeness service for every screen
Accepted · 2026-11-09 · P5-07 (teacher), P5-09 (portals) · owner's choice, merges usulan-01 U-01 and Part B B-01
One domain, `app/Progress/`. Its base, `CompletenessLedger`, produces slot rows (`teacher`, `class`, `subject`, `date`, `item`, `state`) with state ∈ {done, missing, not_due, excused (holiday, `no_lessons`, class event)}. The per-teacher `ProgressReport` and the school report are built only from these rows. Kinds: RPM, Jurnal, Kehadiran (wali kelas only, D-029), Refleksi guru (1 per semester, D-214 A4), Prota / Promes / rencana asesmen (present or not), asesmen diagnostik (wali kelas, start of year), kokurikuler JP (D-277), and untargeted rows shown as "Ada (n entri)" or "Belum ada". Statuses are text plus colour: Lengkap, Belum lengkap: n, Belum dimulai, Tidak berlaku. Only subjects the teacher holds in `teaching_assignments` count (D-240); subjects with no teacher show as information. The supervisor and the console get school totals only (D-224).
Reason: one formula gives the same numbers in every role.

### D-265 — Weekly completeness snapshots
Accepted · 2026-11-09 · P5-07 · owner's choice
Every Monday at 00.30 WIB a job writes `progress_snapshots` (`school_id`, `teacher_id`, `academic_year_id`, `week_starts_on`, `kind`, `target`, `available`), unique (`teacher_id`, `week_starts_on`, `kind`), for trend charts. Live results are cached per teacher per day in Redis and dropped on source events (journal, meeting, timetable, or calendar change). No progress columns on other tables.
Reason: the principal sees a trend, not only today's number.

### D-280 — PDF merge for Berkas Administrasi only
Accepted · 2026-11-09 · P5-07 · owner's choice, refines D-031 and XP-6
Berkas Administrasi renders each part as its own PDF (also used for the ZIP) and joins them; the contents page takes page numbers from each part's page count, so there is no two-pass render. Every other document stays one view → one PDF, no merge.
Reason: the ZIP option already needs per-part PDFs; one code path is simpler than a merge fallback for thick bundles.

### D-326 — Console AI adapters: OpenAI-compatible and Anthropic; teachers stay on Gemini
Accepted · 2026-11-09 · console, with P5-04 · owner's choice, extends D-116 and D-315, keeps D-023 for teacher keys
Besides Gemini, `app/AI/` gets two adapters: OpenAI-compatible (base URL, key, model; covers OpenAI, OpenRouter, DeepSeek) and Anthropic (Claude models through the Anthropic API). In the console an admin can test a key of any of these providers and pick them as model or fallback per purpose (D-315), with every change logged. Teacher keys stay Gemini only (D-023); teacher keys from other providers are deferred to usulan-02, after every template has been tested per provider. Before a purpose that runs on teachers' generations uses a Tim SIGRAK key from another provider, the owner decides who pays for it.
Reason: more providers for Tim SIGRAK's own work without changing the teacher's free-tier model.

### D-334 — Self-hosted H5P player and 3D/AR viewer
Accepted · 2026-11-09 · P4-16 · owner's choice (Q6), within D-033
Wave 3 bundles `h5p-standalone` (MIT, not the GPL H5P PHP library) and Google `model-viewer` (Apache-2.0), with a curated library of CC-BY 3D models and H5P packages in SIGRAK's own storage (D-484). No student account and no third party at view time.
Reason: AR and interactive content without building an engine and without sending students to outside services.

### D-369 — Answer sheets are read in the teacher's browser; only results go to the server
Accepted · 2026-11-10 · owner's choice
Pindai LJK reads the bubbles in the browser on the teacher's phone with a JavaScript OMR library. Only the answers read and their confidence go to the server; sheet photos are not uploaded. The offline queue of D-289 stays.
Reason: saves server resources, and mature OMR engines exist for JavaScript (and PHP).

### D-388 — Total overhaul: AdonisJS 7 modular monolith
Accepted · 2026-11-27 · R0 · owner's choice
The app is rebuilt on **AdonisJS 7** (TypeScript strict) as a **modular monolith**: one repository, one image, process roles `web` (`app.` + `admin.`), `exam` (`ujian.`), `worker-ai`, `worker-exports`, `worker-default`, `scheduler`. Queues on **BullMQ** (Redis); server-sent events through **Transmit** for AI progress and chatbot streaming. Tests in **Japa**. NestJS is dropped (no mobile app, no public API). Product rules in `docs/final/` (product, content engine, data model, AI layer, design) stay; only the stack changes.
Reason: one language from server to browser, strong conventions for a monolith with Inertia, cheaper realtime and queues than the Laravel setup.

### D-389 — Frontend: React 19 + Inertia, no SSR for the app
Accepted · 2026-11-27 · R0 · owner's choice
**React 19 + Inertia** (AdonisJS adapter), React Compiler, TypeScript strict. The app has **no SSR**; public pages (login, privacy, terms, contact, `/panduan`) are server-rendered HTML (Edge or per-page SSR). The app must feel like an SPA: persistent layouts, prefetch, deferred props with skeletons, optimistic updates with undo, view transitions.
Reason: owner's preference; SSR adds server load without benefit behind a login.

### D-390 — UI kit and design direction
Accepted · 2026-11-27 · R0 · owner's choice
Tailwind 4 + shadcn/ui (Radix) + Motion, Sonner, Vaul, cmdk, TanStack Table + Virtual; TanStack Query only for chatbot and search; no TanStack Start. Design follows Fondasi `ui.md` and `feedback.md` (F-010, F-014, F-022) with a **rich identity**: Codex-made illustrations and assets (SD/MI teachers and pupils, madrasah, Bhinneka, real classrooms); every page works before decoration loads. Codex is the main helper for visual assets (F-011): `ai/` holds the queue, `CODEX.md` and `style-guide.md`; Claude writes briefs, Codex delivers PRs, Claude reviews and installs.
Reason: owner's choice (K12, K14).

### D-397 — No Firebase
Accepted · 2026-11-27 · R0 · owner's choice
Notifications use Web Push for the PWA; FCM only if a real need appears.
Reason: no native app; fewer vendors.

### D-398 — PostgreSQL 18 replaces MySQL
Accepted · 2026-11-27 · R0 · owner's choice
PostgreSQL 18 with pgvector (chatbot RAG), JSONB, and row-level security as a second tenancy wall next to the app's checks. Continuous WAL archiving (pgBackRest or WAL-G) for point-in-time recovery.
Reason: vectors, JSON and recovery in one database.

### D-402 — Icons: Hugeicons Pro under the owner's licence
Accepted · 2026-11-27 · R0 · owner's choice · app exception to F-010 (Lucide)
The app uses Hugeicons Pro. The owner uploads the licensed files to the repository once it is private; any licence key goes to `stack.env` or a CI secret, never into git. Icons are bundled and self-hosted (F-018).
Reason: the owner holds a Pro licence and prefers its style.

### D-407 — Old stack removed from the repository root
Accepted · 2026-11-27 · R0 · owner's choice ("ganti langsung di akar", "hapus semua tentang laravel dan stack lama")
The Laravel app, its config, CI, and the stack-specific final docs (architecture, server setup, coding standards, server monitoring, local setup, export and localization) and their PDFs are deleted. The new app is built at the repository root. Stack mentions in the remaining final docs are cleaned in R0-03; new stack docs come in R4.
Reason: one coherent `main`; nothing was ever deployed.

### D-411 — Nothing is ported from the Laravel build; everything starts on the new stack
Accepted · 2026-11-27 · R0-10 · owner's choice ("hapus semua terkait legacy app, mulai semua dari stack baru"; "legacy" means the Laravel build) · refines D-407
No code, migrations, language files, tests, configuration or file paths are carried over from the removed Laravel build. Every part of the new app is written fresh on the D-388…D-405 stack, from the product rules in `docs/final/`, this log and Fondasi. Tag `laravel-final` is no longer a reference for any task. SIGRAK product content stays, including the legacy app decisions D-252…D-328; it is reviewed or reworked step by step in later R tasks. Finished task files keep their old IDs and wording.
Reason: one clean start on the new stack, without old code steering the new design.

### D-412 — Version policy: latest LTS or stable, pinned exactly
Accepted · 2026-11-27 · R0-11 · owner's choice ("setuju, pakai Node 26 dan PostgreSQL 19"; "setuju semua")
Node 26 LTS. Always the latest LTS or stable release, never Current, odd, alpha or beta; an x.0 release only in development. Versions are pinned exactly (lock files, image tags) and updated through Renovate PRs: patches monthly, majors reviewed yearly; move to a new LTS within 6 months of its release. Checked 2026-11-27: Node 26.13 (`node:26-slim`), pgBackRest 2.60, nginx per D-414, Redis 8.8 (Valkey 9 is the BSD fallback if licensing ever matters), BullMQ 6.7, Docker Engine + Compose v2 from Docker's repository; cloudflared, Typst and GlitchTip at their latest stable releases, pinned. The app image uses Debian slim with the release name in the tag (`node:<version>-trixie-slim`), pinned by digest, so a Node update never moves it to a new Debian release.
Reason: longest support windows and fewer forced upgrades after launch.

### D-422 — pnpm replaces npm
Accepted · 2026-11-27 · R0-12 · owner's choice ("setuju, pakai pnpm"; "pnpm ok") · refines D-412
The app uses pnpm, pinned exactly through `packageManager` in `package.json`; `pnpm-lock.yaml` replaces `package-lock.json`. `pnpm-workspace.yaml` holds the supply-chain settings: `allowBuilds` lists every package with an install script and only those set to true may run it (none today; `@swc/core` is denied and works without its script), and `minimumReleaseAge: 1440` makes a new version wait one day after publication before it is installed (the owner allowed 1–3 days; one day keeps the current lock file valid and can be raised later). CI installs with `pnpm/action-setup` and `pnpm install --frozen-lockfile`; the R3 Dockerfile uses `pnpm fetch` plus an offline install for layer caching. The cloud setup script installs the pinned pnpm and runs `pnpm install --frozen-lockfile`.
Reason: a strict, disk-efficient install and control over install scripts and brand-new releases.

### D-434 — UI kits: shadcn/studio Pro, Hugeicons Pro styles, Impeccable review
Accepted · 2026-11-27 · R0-14 · owner's choice · refines D-390, D-402; ProUI dropped
- The D-390 stack stays (Tailwind 4, shadcn/ui on Radix, Motion, Sonner, Vaul, cmdk, TanStack Table/Virtual).
- **shadcn/studio Pro replaces ProUI.** Only its `radix` variants, and only the blocks and components the app uses, restyled to SIGRAK's identity and Fondasi `ui.md` (no generic template look).
- **Hugeicons Pro** from the owner's files: only the Rounded Stroke and Rounded Solid styles; `.DS_Store` removed and file names normalised; the zip and the licence file never go into the repository; `THIRD_PARTY_NOTICES.md` names the licence holder.
- No Aceternity.
- **Impeccable** (pbakaus/impeccable) is not installed wholesale. A sub-session reviews it and moves useful checks into SIGRAK's UI rules; gaps in Fondasi go to `docs/drafts/fondasi-uptake.md` (D-421).
Reason: licensed parts the owner already holds, kept small and made SIGRAK's own.

### D-450 — Typst is the PDF engine, with three conditions
Accepted · 2026-11-27 · R0-07 · owner's choice
Typst produces SIGRAK's PDFs: the CLI on `worker-exports` for final files, the WASM compiler (typst.ts) for browser previews. Until the first document preview of P5-04, the CLI also runs in `web` for the sample page that checks and previews document templates (D-586). Conditions:
- Font files are pinned in the image and the preview bundle (Liberation 2.1.5, Noto Naskh Arabic 2.021, New Computer Modern Math from typst-assets); system fonts are never used, because Ubuntu's Noto Naskh 2.004 draws the end-of-ayah sign wrongly.
- Formulas are stored as LaTeX and converted to Typst (tex2typst plus the spike's fixes); column arithmetic gets its own block, not a LaTeX array.
- The WASM compiler (about 10 MB compressed plus fonts) loads only on preview pages and is cached; previews show a short loading state on the first visit.
Every printable keeps A4 as default and F4 (F-020).
Reason: the spike met its tests (Arabic shaping and harakat, low-end render times, math, letterhead) with server renders of 50–120 ms.

### D-451 — AI job runtime from the R0-06 spike
Accepted · 2026-11-27 · R0-06 · team decision from the spike (`docs/agent/tasks/R0-06-spike-ai-job-sse.md`) · refines D-388
- Worker process roles run as `node ace queue:work <ai|exports|default>` (`worker-ai`, `worker-exports`, `worker-default`). A generation runs one step per job and queues the next.
- The `ai` worker uses a 15 s lock and a 5 s stalled check, so a crashed worker's step resumes in about 17 s. On SIGTERM a worker finishes running steps for up to 8 s, then returns them to the queue; containers get a stop grace period of at least 10 s.
- Generation progress goes over Transmit on `users/<token>/generations`, where the token is an HMAC of the user id with the app key (users have no public id); only that user may subscribe.
- New provider error class `empty_reply` (a reply without text, for example a thinking model that used up its output budget) fails over to the next key, as Fondasi `ai-assistant.md` describes; `docs/final/ai-provider-engine.md` gets this row when it is next edited.
- Data model: `generations.runs` (run number, part of the queue job id) and `generations.error_meta`; `template_key` has no foreign key until `template_versions` exists.
- pnpm `allowBuilds` keeps `msgpackr-extract` off; BullMQ uses msgpackr's JavaScript fallback.
Reason: measured in the spike: progress reaches the page in a median 6 ms (p95 12 ms), and neither a graceful nor a hard worker restart lost or repeated a step.

### D-463 — CPU-heavy work runs in a worker_threads pool
Accepted · 2026-11-28 · RS-19 · owner's choice (interview 2026-11-28) · refines D-388, D-415, D-451
CPU-heavy jobs on `worker-exports` (large Excel builds and imports, image processing, leger and similar) run in a `worker_threads` pool inside the worker process, sized to the container's CPU limit minus one (at least one thread), so the event loop stays free for queue locks and heartbeats. Child processes are not used for this. Replica counts per role and `UV_THREADPOOL_SIZE` are proposed from the R0-08 numbers in `docs/drafts/r0-gate.md` and set in R3.
Reason: keeps the BullMQ lock renewals and progress events on time while heavy work runs, with lower start-up and memory cost than child processes.

### D-470 — R1 team decisions from waves 1–2
Accepted · 2026-11-28 · R1 · team decisions recorded in the Results of R1-01…R1-05 and R1-10 (full text there)
- **Tenancy (R1-01):** migrations run as the owner; the app runs as a member of the non-owner role `sigrak_app`; staff pass the school rules only with `SET LOCAL ROLE sigrak_staff` (support: the read-only role of D-469). Each tenant transaction sets `app.school_id` and `app.user_id` with `SET LOCAL`; no school in context means no rows. Modules move onto tenant transactions one by one (R1-05 memberships, R1-08 calendars); production runs on the app login from R3.
- **Curriculum (R1-03):** one allocations table for official yearly rows and SIGRAK semester targets; official CP elements in their own table; rule sets of one profile domain run side by side unless joined by `supersedes`; resolver cache per process, 10 minutes.
- **Regions (R1-04):** the region tree replaces the old text columns; only migrations, seeders and the import write regions and the directory; a school missing from a later fetch is marked removed, never deleted; a rejected region change is not asked again for the same move; "next school year" means the coming 1 July until R1-06 stores school years.
- **Accounts (R1-05):** joining a school moves nothing: a teacher's earlier personal work stays theirs and stays private; the longest trial (default, school or person) wins; invitations are opened through a narrow database function returning only the school id; all mail goes through the `default` queue; console powers until the D-339 roles exist: admin all, support read-mostly, content none.
- **Runtime (R1-10):** queue numbers on the internal-only `/healthz/queues`; out-of-range settings are clamped with a warning, non-numbers stop the boot.
Reason: keep the build choices of R1 findable in the decision log.

### D-478 — Gotenberg is removed
Accepted · 2026-11-28 · owner's choice ("Gotenberg hapus saja")
Typst is the only PDF engine. No Gotenberg service, image, env keys or code path is planned or built. Arabic text in PDFs prints correctly but cannot be copied or searched (R0-07); the owner does not need it searchable (2026-12-18).
Reason: one engine, one less container and attack surface on the VPS.

### D-480 — Two Redis containers: state and cache
Accepted · 2026-11-28 · owner's choice · refines D-415 (one `redis` 8 with AOF)
- `redis` keeps state: BullMQ queues, sessions, rate limits and Transmit, with `maxmemory-policy noeviction` and AOF (BullMQ requires noeviction).
- `redis-cache` keeps only caches that can be rebuilt (resolver and page caches): `allkeys-lru`, a memory cap, no AOF or RDB.
- The app has separate connections (`main`/queue and `cache`); losing `redis-cache` slows pages but loses no data. Staging uses the same layout with its own instances or prefixes.
Reason: a growing cache can never make the queue or sessions fail.

### D-489 — The app login is the default database connection
Accepted · 2026-11-29 · R3-12 · team decision after the owner's RLS and PgBouncer questions · applies D-429
Web, exam, workers and the scheduler connect as `sigrak_app_user` (no BYPASSRLS) by default; the owner login is a named `owner` connection used only by migrations, seeders and the reference-data imports. The app-side `school_id` filter stays; RLS is the second wall. Three tests keep it so: the suite runs as the app login, a route sweep calls every parameterised `app.` GET route with another school's record (403/404 required, new routes must be classified), and a static guard refuses raw queries on RLS tables outside a transaction and any owner-connection use in `app/`.
Reason: a query that skips the app filter must still be stopped by the database.

### D-494 — shadcn/studio Pro files kept whole in the repository; used from the start
Accepted · 2026-11-29 · RS-23 · owner's choice (2026-11-29)
- The owner's shadcn/studio Pro files are kept in `vendor/shadcnstudio/` exactly as received (all packages: `ss-blocks`, `ss-components`, `shadcn-studio`, `ss-themes`), as the provider's agreement allows for the file version.
- No CLI registry and no licence key or account email in env or CI: for team security the licence stays outside the repository.
- The app uses only the `radix` variants. A component or block is copied from `vendor/` into `inertia/` and adapted there (SIGRAK tokens, Indonesian copy via `resources/lang/id`, Hugeicons Pro via `inertia/components/icon.tsx`, Fondasi `ui.md`); `vendor/` itself is never edited, imported directly, linted, type-checked or scanned by Tailwind.
- Studio is the starting point from now on: the existing base shadcn/ui components are replaced by their studio `radix` versions, and new screens start from a studio block when one fits.
- The demo data in the files (made-up names, emails and keys) stays as received; it never reaches the app, and the made-up keys have a narrow gitleaks allowlist.
Reason: owner's agreement with the provider and team security; one source of components from the start.

### D-499 — PostgreSQL 18 for production now; 19 after 19.x matures
Accepted · 2026-11-30 · RS-30 · owner's choice (2026-11-30)
Production starts on the newest PostgreSQL 18 minor (image `pgvector/pgvector:<version>-pg18-bookworm` pinned by digest, D-675), not on 19: 19.1 will not be out before the early-access beta with real users, and D-412 keeps x.0 releases out of production. RS-30 measured that nothing in SIGRAK needs 19: all 70 migrations, the seeders and the 633 tests pass on 18, as do the pgBackRest test and the failover rehearsal. Renovate brings 18.x minors through digest PRs and never proposes 19. The move to 19 is a planned task once 19.x has matured (at least 19.2, pgvector and pgBackRest packages for it) and before 18 leaves support (November 2030): `pg_upgrade --link` inside one upgrade container with both majors (about 2–5 minutes of downtime for SIGRAK's few GB; planner statistics carry over), then `pgbackrest stanza-upgrade` and a new full backup; dump/restore (5–30 minutes) is the fallback, logical replication only if the database grows too large for the window. Runbook: `docs/drafts/postgres-major-upgrade.md`; rehearsed locally and on staging first.
Reason: real users get a mature release now; the one extra major upgrade is short at SIGRAK's size and is planned, not forced.

### D-521 — Level-neutral schema and code now, before production data
Accepted · 2026-12-07 · RS-44 · owner's choice · implements D-520; task RS-45
Before real users, the schema and code stop assuming SD/MI: a `school_levels` reference (codes `sd`, `mi`, `smp`, `mts`, read with the Profil Jenjang) replaces the `IN ('sd','mi')` checks and the two-letter `level` columns; `both` becomes a list of levels wherever it appears (subjects, layers, staff scopes, announcements, problem bank); grade range, promotion and graduation, and phases (A–C for SD/MI, D for SMP/MTs) come from the Profil Jenjang instead of `1–6`, `grade < 6` and `A/B/C`; one `SchoolLevel` type is shared by server and browser. No SMP/MTs feature comes with this change.
Reason: migrations are forward-only (D-085), so the change is cheapest before production data.

### D-535 — Recorded once: the flow is built on domain events
Accepted · 2026-12-08 · RS-49 · developer's choice, from D-526 and D-528
Each record the teacher makes once raises a domain event that the other roles' views read; nothing is typed twice. First events: `LessonCompleted`, `FormativeAssessmentRecorded`, `StudentSupportFlagged`, `PlanChanged`. Each event lists its readers (teacher workspace, principal, pengawas) and the access rules of D-531 and D-532. The catalogue is drafted in RS-51 and built from P5-04.
Reason: makes "administrasi lahir dari mengajar" true in the code, not only in the copy.

### D-615 — Attendance data model: dated enrolments, partitioned scans, rebuildable daily status
Accepted · 2026-12-13 · RS-90 · developer's choice, from D-520, D-601…D-614 · exception to D-489
- **Enrolments** carry `started_on` and `ended_on` (always a date: the last day of the class's school year unless the pupil leaves or moves earlier), `school_id` with RLS, an end reason, and `cancelled_at` for "Salah input". A no-overlap exclusion on the date range per pupil (as on `academic_years`) replaces "one active enrolment per year". A pupil is on the roll on a date only if an uncancelled enrolment covers it; this one table replaces the pack's separate active periods and placements.
- **Scans** go into `attendance_scans`, range-partitioned by month on `scanned_on` (the WIB date of the scan time). Every received scan is kept, append-only. Idempotency: unique (`scanned_on`, `client_uuid`); the date comes from the device's scan time, so a resend lands on the same key. The unique key per pupil, date and kind is a partial unique index (`student_id`, `scanned_on`, `kind`) where `result = 'used'`, so at most one scan of each kind counts per day. The primary key is (`id`, `scanned_on`). Scans dated outside a window (after today, or before the oldest retained month) are rejected, so no default partition is needed; a scan past the backdating limit is kept and flagged for review. The parent and every leaf get the `schoolRls()` policies; a scheduled job creates partitions three months ahead on the owner connection, the one exception to D-489, limited to creating partitions and their policies. The RLS coverage test checks partitioned parents and leaves leaf partitions out of its static list.
- **Daily status** in `attendance_days`, one row per pupil and school day (unique `student_id`, `date`), holding the class and grade of that date. It is a copy that is never edited by hand and can be rebuilt from scans, manual entries, wali kelas records, corrections, leave and the calendar at any time. Not partitioned at first; because it is rebuildable it can be partitioned later without data loss.
- **Recount** through `attendance_recount_requests`, an outbox written in the same transaction as the change, drained by a job on the `default` queue; rows are purged after 7 days.
- **Levels:** attendance stores the grade as a number checked against the Profil Jenjang range (RS-45, D-521) and never reads `schools.level`.
Reason: the pack's rules (keep every scan, first scan of a kind counts, rebuild statuses after any change) with D-520's partitioning and SIGRAK's tenancy and level-neutral rules.

### D-618 — How the level reference is built
Accepted · 2026-12-13 · RS-45 · developer's choice, from D-521
- **Source:** `docs/data/profiles/levels.json` lists the four levels with ministry, grade range (SD/MI 1–6, SMP/MTs 7–9, as numbered in Dapodik), final grade, the phases with their grades (A 1–2, B 3–4, C 5–6, D 7–9) and `offered` (true for `sd` and `mi` only, so no SMP/MTs screen or form opens before the joint launch, D-520). The versioned profiles `sd.json`, `mi.json` keep the rules; RS-46 adds `smp.json` and `mts.json`.
- **Database:** a forward-only migration adds `school_levels` (code, grades, final grade, `offered`, sort) and `curriculum_phases` (code, first and last grade), filled from `levels.json`; a test keeps the tables and the file equal. Single `level` columns become `text` with a foreign key to `school_levels`; `phase` columns get a foreign key to `curriculum_phases`; `grade BETWEEN 1 AND 6` becomes 1–12, and a trigger checks a class's grade against its school's level. Level arrays (staff scopes, announcement targets) are checked by a trigger against `school_levels`.
- **`both`:** `subjects.school_level` and `layer_packages.level_scope` become non-empty `levels text[]`; existing `both` rows become `{sd,mi}`, so nothing changes in meaning; existing school packages (`kind = 'school'`) become all four levels, and open `create_package` proposals (draft, submitted, returned) get `levels` in their payload while decided ones keep what was proposed. Where empty or `NULL` already means "every level" (staff scopes, announcement targets, problem bank, good practices) it stays so, and the copy says "semua jenjang". `layer_packages.levels` has no default: every writer names its levels (a school's own package all four, calendar and extracurricular imports the offered ones).
- **Accepted levels:** stored data (staff scopes, announcement targets, problem bank, school directory import) accepts all four; early access accepts offered levels only. The app's database role only reads `school_levels` and `curriculum_phases`.
- **Code:** one `SchoolLevel` type and `SCHOOL_LEVELS` list in a file with no imports, read by server and browser; grade lists, promotion, graduation, intake and phase-to-grade lookups go through a level service that reads `levels.json`; pages get the grades and phases they need as props. Choice lists in forms show only offered levels. Marketing and legal copy that says "SD dan MI" stays (RS-48, RS-52).
Reason: keeps D-521's single source of level facts in `docs/data/`, lets the database refuse unknown levels without hard-coded lists, and keeps today's data and screens unchanged.

### D-675 — December 2026 majors: Motion 15, TypeScript 7 and pgvector 1 now
Accepted · 2026-12-24 · RS-140 · owner's choice (conversation) · exception to D-412's x.0 rule for these releases
- **Motion** moves to 15.x.
- **pgvector** moves to 1.0.x (image `pgvector/pgvector:1.0.0-pg18-bookworm`, same PostgreSQL 18 and Debian release). No SIGRAK database creates the `vector` extension yet, so there is nothing to alter; a database that has it later runs `ALTER EXTENSION vector UPDATE` with each pgvector release.
- **TypeScript 7** does the type check (`pnpm typecheck`) and compiles the production build (`node ace build` runs the same `tsc`). TypeScript 6 stays installed for the tools that load the compiler as a library, typescript-eslint and AdonisJS's assembler, which do not accept 7 yet; it is dropped once both do. The task file of RS-140 holds the package layout.
Reason: the owner judges the three releases stable, and `sigrak-1` has no real users yet (D-692).

### D-676 — Renovate watches only what SIGRAK runs
Accepted · 2026-12-18 · RS-121 · owner's choice (interview)
`renovate.json` ignores `docs/sources/**` (owner material, kept as received, D-360), so the legacy app's `composer.json` (phpunit) is no longer watched. The `mysql` image in `deploy/server/base/templates/app.compose.yaml` is a template for other apps, not used by SIGRAK: it stays on the 8.4 LTS line, with digests and patches still proposed, majors off.
Reason: dashboard entries for things SIGRAK does not run are noise and invite edits to owner material.

### D-684 — Teacher AI model chain: Helium, then 3.8 Flash, then 3.5 Flash-Lite
Accepted · 2026-12-19 · RS-113 · owner's choice (conversation) · within D-023, D-117, D-315
- **One automatic chain for every purpose**, set by Tim SIGRAK in the console (`ai.purpose.<purpose>.models`); teachers never pick a model. Order: `gemini-helium`, then `gemini-3.8-flash` when Helium's daily quota on that key is used up, then `gemini-3.5-flash-lite` (largest daily quota) as the last fallback.
- **Switching:** the chain is walked model by model. A daily limit on a key (a daily 429 `quota_exceeded`, or the key's `ai.daily_limit_per_key` count reached) moves to the teacher's next key on the same model; only when the model's daily quota is used up on every usable key does the step move to the next model, with every key tried again there. A per-minute 429 waits per the existing cooldown and never changes the model.
- **No other model:** models below Gemini 3.8 Flash in capability are left out, except `gemini-3.5-flash-lite` as the last fallback; `gemini-4-hydrogen` is not used (Helium chosen). Auto-routed, preview, paid-only or shut-down ids never appear in code or the console.
Reason: the owner checked Google's docs and his AI Studio Rate Limits dashboard on 2026-12-19; Helium is the strongest stable free-tier model, and the chain keeps a teacher working when one model's daily quota is spent.

### D-685 — Pupil tables: students, dated enrolments, custom columns, photos, change log
Accepted · 2026-12-19 · RS-91 · developer's choice, from D-613…D-615, D-608, D-036
- **`students`** as in `data-model.md` plus `nis`, `parent_name`, `parent_whatsapp` (`+628…`, D-608) and `address`; `school_id` with `schoolRls()` and a `public_id`; NISN unique per school among non-null values (partial unique index), never a key; no status column. `address` stays free text and is never shown outside the school; a desa region code may come with Dapodik (P4-01). Read-only staff (`sigrak_staff_readonly`) get column grants on `students` without `religion`, `parent_whatsapp`, `address` and `birth_date` (D-036, D-608), and likewise without `enrollments.end_note`, `student_custom_values.value` and `student_data_logs.changes` (free text a school may fill with health or family details); a new column it should read needs its own grant. The model rules (`database/schema_rules.ts`) also keep those four `students` columns out of `serialize()` as a second safeguard.
- **`enrollments`** per D-615, with a `public_id`: composite FKs to `students(id, school_id)` and `classes(id, school_id)`, `started_on`, `ended_on` NOT NULL, `end_reason`, `end_note`, `cancelled_at`/`cancelled_by`, `movement_id` nullable (the draft that wrote it, D-697). No overlap per pupil while uncancelled (`EXCLUDE USING gist`, btree_gist); `started_on <= ended_on`; triggers keep both dates inside the class's school year, also when a year's dates or a class's year change or an enrolment is un-cancelled (constraint name `enrollments_school_year_check`; the messages name no dates, and the enrolment check runs after the RLS check). The enrolment service holds the rules on top: on the roll on a date; moving class ends the old enrolment the day before, and moving or ending an enrolment that already ended with a reason is refused (a wrong ending is corrected with "Salah input" or the D-304 draft); the service locks the pupil row (`FOR NO KEY UPDATE`) before it enrols, moves, ends or cancels; `promoted` and `retained` end only on the year's last day; leaving is never dated after today; "Salah input" cancels all of the pupil's enrolments and is refused while one of them is in a closed year (D-318).
- **Custom columns:** `student_custom_fields` (label unique per school among unarchived fields, ignoring case) and `student_custom_values` (unique per pupil and field), both with `school_id`; the cap is the setting `students.custom_columns.max`, checked in the service, not the database.
- **`student_photos`:** one row per pupil, storage key only; the table exists whatever the switch says; `features.student_photos` gates upload and display.
- **`student_data_logs`:** append-only (the app and staff roles have no UPDATE, DELETE or TRUNCATE), with `actor_user_id`, `subject_type`, `subject_id`, `group_id` for bulk actions and `changes` with parent numbers masked; a CHECK refuses a full `+62…` number as a backstop. D-608's "never logged" is read this way: the log holds a parent number only masked. Any screen or export that shows the log applies the same field rules as the pupil record (religion per D-036, address never outside the school, parent number masked).
- **Deleting a pupil record** cascades to enrolments, custom values, the photo row and the log, so no personal data outlives the record; the service that deletes (RS-91 part c) first writes a log row without personal data (`student_id` NULL, `subject_id` and the actor) that survives the cascade, and deletes the photo file. Pupils who leave keep their record (leaving ends enrolments, it does not delete); how long that record and the log are kept: D-696.
Reason: D-615's enrolment model with the same tenancy walls as every school table; rules that cross tables stay in the database where a wrong write would corrupt recaps.

### D-687 — Pupil import mechanics
Accepted · 2026-12-19 · RS-91 · developer's choice, from D-686, D-150, D-103
- **Libraries:** `read-excel-file` and `write-excel-file` (MIT, maintained), not `exceljs` (no release since 2023). XLSX only; the template has Indonesian headings, real date cells and an Indonesian file name with the date (D-103). Headings and values are read back per D-150 through a shared helper in `app/imports/` that later imports reuse.
- **No stored file:** the uploaded file is read in the request and never kept (personal data, D-484). The preview and *Simpan* each send the file; *Simpan* validates again and saves the rows that pass in one transaction, so the preview never holds rows on the server.
- **Limits:** XLSX checked by its zip signature as well as its extension; at most 2 MB; at most `students.import.max_rows` rows (registry setting, default 2,000, staff and school levels). `read-excel-file` has no zip limits, so `app/imports/xlsx_guard.ts` refuses ZIP64 and caps 500 entries, 30 MB unpacked, 50,000 rows and 100 columns per sheet before parsing. Uploads: 60 per hour per account.
- **Who:** the operator only. Every pupil added or updated and every enrolment the import creates writes a `student_data_logs` row sharing one `group_id` per *Simpan*.
- **Class placement:** the class is looked up by name in the current school year (D-241); the enrolment starts today, or on the year's first day when the year has not started. An unknown class makes the row wrong; with no current year the Kelas cell is only reported and the pupil is still saved.
- **Rows:** Nama and Jenis Kelamin are required on every row; NIS is compared ignoring letter case; a new pupil with the same name as an existing one (ignoring letter case and extra spaces) gets a warning, not a refusal. A row matched by NIS whose NISN differs from the stored one is refused (`nisn_differs`); a pupil whose latest enrolment ended with a leaving reason, in any year, is not placed again (re-entering is the D-304 draft, part c); `graduated` counts as leaving when that enrolment belongs to an earlier school year; an ending recorded ahead of time in the current year (`promoted`, `retained`, `graduated`) still counts as a class this year. Text cells over 1,000 characters and control characters are refused. The report names row, column and reason, never the cell values of sensitive columns, and sends at most 500 messages. Heading aliases for other systems' labels (Dapodik's NIPD, Rombel) live with the column list in code; renamed SIGRAK labels keep theirs per D-150.
- **NIS:** a partial unique index per school on the trimmed, lower-cased NIS among filled values; a clash on it or on the NISN index is answered with a field message, never the database detail.
Reason: one import path that holds no personal data on disk and that the other school imports can reuse.

### D-694 — Pupil pages: who sees which pupils and fields
Accepted · 2026-12-25 · RS-91 · developer's choice, from D-036, D-150, D-608, D-614, D-685, D-690
- **Who:** the operator and the principal see every pupil of the school; a teacher sees only the pupils on the roll today in a class they are Wali kelas of this school year. Guru piket, Wakil kepala, Guru BK and teachers without a class get no pupil data from these pages, only an empty state: D-690 gives them no such power, and widening this needs a power in the catalogue. A pupil outside the reader's scope answers 404, the same as a pupil who does not exist.
- **List (`/murid`):** name, NISN, NIS, gender, class and the parent number masked. Religion, birth date, address and the parent's name are never in the list or its page data.
- **Detail (`/murid/{student}`):** adds birth date, religion, parent name, the full parent number with its `wa.me` link, address and the enrolments. A Wali kelas sees only the enrolments in their own classes (D-614). The enrolment end note is not shown. Each field is named in a presenter, chosen by the reader's scope; no model is serialised.
- **Correcting NISN and NIS:** the operator only, on the pupil page, with the import's rules; an empty value clears the number. The pupil row is locked and each change writes a `student_data_logs` row.
- **Export:** the operator only, since it holds the full parent number, religion and address so that the import reads it back unchanged. It uses the import's column list, follows the list's filters, is limited per account, is never stored on the server, and logs who exported how many rows, without pupil data. A pupil without NISN, NIS and birth date is read back as new, since D-686 has nothing to match on; the page says so.
- **Opening a pupil is not logged** (owner, 2026-12-25), an exception to "every view of a sensitive group is in the audit log" in `docs/fondasi/school-data.md`: access is already limited by role and class. Exports and corrections are logged.
- **Traces outside the page:** browser history of both pages is encrypted and its key is cleared at sign-out and when an expired session is sent to sign-in, so Back shows nothing. Search words from `/murid` stay out of nginx's access and error logs, the redirect to sign-in and "Terakhir dibuka"; pages about one pupil are left out of "Terakhir dibuka" (owner, 2026-12-26), so no trace of who was opened stays there. Known exceptions are listed in RS-148.
Reason: least access to children's data; the operator already handles the same columns through the import.

### D-697 — Pupil drafts and deletion: storage and rules
Accepted · 2026-12-26 · RS-91 part c1 · developer's choice, from D-304, D-615, D-685, D-695, D-696
- **One table, `student_movements`,** for every draft about one pupil, the proposal to delete included: `public_id`, `school_id` with `schoolRls()`, `student_id`, `kind` ∈ {`enter`,`leave`,`move`,`wrong_input`,`delete`}, `status` ∈ {`draft`,`submitted`,`returned`,`applied`}, `class_id`, `effective_on`, `reason`, `note`, `return_note`, `revision`, and who submitted, returned and applied it and when. P5-08 adds its kinds. At most one open (not applied) draft per pupil. Read-only staff get no grant on `note` and `return_note`. `enrollments.movement_id` gets the composite FK `(movement_id, school_id)`; it names the draft that wrote the enrolment, not the one that ended it.
- **Nothing changes before *Tetapkan*,** which runs in one tenant transaction: it locks the pupil, then the draft, checks the status and the `revision` the principal saw, checks every rule again, writes through `app/students/enrollments.ts`, and marks the draft applied. A second or simultaneous press finds it applied and changes nothing; an edit after the principal opened the page is refused until the page is read again.
- **Dates:** entering and moving take the first day in the class; leaving takes the last day on the roll and can be set from that day on, never earlier.
- **Leaving over an ending recorded ahead of time:** an ending with `promoted`, `retained`, `graduated` or `moved_class` is replaced by the leaving, and the pupil's enrolments that have not started yet are cancelled in the same transaction. An enrolment that has started after the leaving date, a pupil who already left, and a closed year (D-318) still refuse it.
- **Leaving before the first day:** when the pupil is on no roll and has only enrolments that have not started, leaving takes the day it is submitted as `effective_on`, ends nothing and cancels those enrolments. Older enrolments stay as they are, also in a closed year. *Tetapkan* refuses it once one of them has started.
- **Left** means: no uncancelled enrolment on or after the roll date, and either the latest one ended with a leaving reason, or the newest applied draft is a leaving whose `effective_on` is not before that last day (also when no enrolment remains). Retention then counts from the later of the two days. It is computed, never stored.
- **Deleting** checks the reason of D-696 again, writes one log row (`student.deleted`, `student_id` NULL, the reason, the account that submitted it and when, and the actor; no personal data of the pupil), deletes the pupil with everything that cascades, removes the pupil's rows in `recent_items` of every account through a database function limited to the running school, and removes the photo file last, before the commit: a failed file deletion undoes everything, so no file is left without its record.
- **Notes** stay on the draft: neither `note` nor `return_note` is copied to `enrollments.end_note` or to `student_data_logs`.
- **Log retention** through a database function only the staff login may run; it takes the period, refuses less than one year, and keeps `student.deleted` rows.
- **Attendance** does not exist yet: every enrolment write calls one function with the pupil and the dates it touches, in the same transaction. It does nothing until RS-94 writes the recount request there (D-615).
Reason: one state machine, one lock order and one page for the principal; rules checked at the moment they take effect.
