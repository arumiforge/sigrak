# Decisions

Append-only log. One entry per decision; newest at the bottom. Change a decision by adding a new entry that supersedes the old one. Until the first production release, superseded entries are pruned in separate sessions (D-433); removed IDs are never reused.

Format: `D-NNN — Title` · Status (accepted / open / superseded by D-NNN) · Date · Decision · Reason.

---

### D-001 — No AI attribution
Accepted · 2026-10-30
No Claude/AI attribution in commits, PRs, GitHub comments, code, or docs. Enforced by `CLAUDE.md` and `.claude/settings.json`.
Reason: owner's requirement.

### D-002 — Language policy
Accepted · 2026-10-30
Repo markdown and code naming in English. UI text, app exports (Excel/CSV/Word/PDF), and generated PDFs in Indonesian.
Reason: owner's requirement; English keeps code/docs standard, Indonesian serves end users and readers.

### D-003 — Core stack
Superseded by D-388, D-411 · Accepted · 2026-10-30
Laravel, Nginx, PHP-FPM, Redis, multiple queue workers, Node.js (tooling), Python when needed, Cloudflare, Ubuntu Server 22.04 VPS, Tailwind + TailAdmin, Inertia.js, Filament, Telescope.
Reason: owner's requirement.

### D-004 — Database engine
Superseded by D-007 · 2026-10-30
MySQL vs MariaDB not chosen yet. Until decided, keep migrations and queries portable.

### D-005 — Svelte vs SvelteKit with Inertia
Superseded by D-008 · 2026-10-30
Owner mentioned "Inertia.js SvelteKit". Inertia works with plain **Svelte** (`@inertiajs/svelte`) — Laravel handles routing, so SvelteKit's router/server is not used. SvelteKit would only fit as a separate frontend talking to a Laravel API (no Inertia).
Recommendation: Inertia.js + Svelte. Awaiting owner confirmation.

### D-006 — Docs pipeline and parallel work
Accepted · 2026-10-30
Docs flow `docs/drafts/` → `docs/final/` → `docs/pdf/` (Indonesian). Work is phased; tasks run in parallel via sub-agents or sessions, coordinated through `PROGRESS.md` and `WORKFLOW.md`.
Reason: owner's requirement for staged, parallel, consistent, token-efficient work.

### D-007 — Database: MySQL 8
Superseded by D-398 · Accepted · 2026-10-30 · supersedes D-004
MySQL 8 (CHECK constraints from 8.0.16, mature JSON columns). Migrations may use MySQL 8 features.
Reason: owner's choice in the 2026-10-30 interview; matches the legacy app developer notes.

### D-008 — Frontend: Inertia.js + plain Svelte
Superseded by D-389 · Accepted · 2026-10-30 · supersedes D-005
`@inertiajs/svelte` with Laravel routing. No SvelteKit.
Reason: owner confirmed the recommendation in D-005.

### D-009 — Product scope: content creation + administration from v1
Accepted · 2026-10-30
SIGRAK (working name) is an AI-assisted platform for making teaching content (Guided Generator, Template Engine, AI Provider Engine) and keeps the legacy app's school administration features. Both ship in v1. See `docs/final/product-concept.md`.
Reason: owner's concept message and interview.

### D-010 — Users and access
Accepted · 2026-10-30
Roles: teacher (class/subject), principal, school operator, supervisor (read-only over supervised schools), internal staff (separate Filament console and guard). Students are records, never users. Every page needs login; only login, invitation acceptance, and password reset are reachable without a session. No public pages or share links.
Reason: owner's concept message and interview.

### D-011 — How games reach students
Accepted · 2026-10-30
Present mode inside the teacher's session, plus a standalone offline HTML download (no login, no network calls, teaching content only).
Reason: students are not users and there are no public pages (D-010), but students still need to play.

### D-012 — AI keys are teacher-owned, several per teacher
Accepted · 2026-10-30
Each teacher adds one or more Gemini keys from Google projects they own. Round robin + failover run only within that teacher's keys. No school or platform key. Principals need no key. AI cost is never a SIGRAK cost. Supersedes the optional school fallback key in the legacy app notes.
Reason: owner's concept message and interview. Gemini quota is per project.

### D-013 — Template storage: code + DB registry
Filament part superseded by D-411 (console rebuilt in R2) · Accepted · 2026-10-30
Template definitions, schemas, renderers, and game runtimes live in the repo. The DB holds the registry (active flag, versions) and optional prompt-instruction overrides edited in Filament, which create a new immutable version.
Reason: testable, versioned code with prompt tuning that needs no deploy.

### D-014 — v1 templates
Accepted · 2026-10-30
RPM (incl. kokurikuler variant), Bank Soal, LKPD, Quiz Battle, and Buat bebas (guided). Drag & Drop, Word Puzzle, Maze, and Flashcard come later.
Reason: owner's choice. Quiz Battle reuses Bank Soal, so the document-to-game path is proven early.

### D-015 — No AI-generated code in v1
Accepted · 2026-10-30
Games are built only from template runtimes. AI supplies content and allowed config values. Teachers' requests for missing features are logged for the team.
Reason: quality, consistency, and security.

### D-016 — Offline: Di Kelas only
Accepted · 2026-10-30 · amended by D-289 · observation and rubric entry by D-349
Attendance, journal, and student notes work offline and sync by `client_uuid`. Everything else needs a connection.
Reason: owner's choice. Keeps the PWA scope small.

### D-017 — Brand line
Accepted · 2026-10-30
Tagline "Kerja guru, lebih sigrak." Promise "Bahan ajar siap pakai dan administrasi beres, tanpa menulis prompt." The name SIGRAK stays a working name until checked in PDKI.
Reason: the old promise covered administration only.

### D-018 — Market: SD/MI, not limited to Kudus
Accepted · 2026-10-30
SD/MI grades 1–6 anywhere in Indonesia. Local content and the school calendar are configurable per region and per school. Kudus is the pilot and supplies the defaults. SMP/MTs come later, once curriculum data exists.
Reason: owner's choice. Supersedes "Kudus only" in the rebranding notes.

### D-019 — Validation flow
Accepted · 2026-10-30
Generated content is usable at once. Principal and supervisor can view and comment. Only school-changed or school-added curriculum goes through teacher → principal → supervisor.
Reason: owner kept the legacy app rule.

### D-020 — Fresh build, curriculum-only import
Accepted · 2026-10-30
No Firebase migration of accounts, RPM, questions, or scores. Only curriculum JSON (KM-SD-2026-R2) is imported. Teachers are re-invited. Supersedes the staged migration plan in the legacy app notes.
Reason: owner's choice. A new stack and a new data model.

### D-021 — Teacher navigation
Accepted · 2026-10-30
Hari Ini · Di Kelas · Buat · Asesmen · Kelas Saya. "Rencana" becomes "Buat" (template gallery, Buat bebas, Kurikulum, Kokurikuler). Dokumen Saya goes in the account menu.
Reason: owner's choice. Keeps a 5-item bottom nav.

### D-022 — AI engine technical choices
Accepted by D-116 · 2026-10-30 · item 2 superseded by D-024
(1) Own `AIProvider` interface with a Gemini adapter on Laravel's HTTP client, not the Laravel AI SDK (per-call key choice and raw error classification are core; the SDK can become the transport later).
(2) ~~One generic `RunGeneration` job that runs the next step and re-dispatches itself.~~ Superseded by D-024.
(3) Progress by polling (Inertia partial reload), websockets later only if needed.
(4) Education logic lives in `app/Content/`, provider logic in `app/AI/`.
Reason: see `docs/final/ai-provider-engine.md`. Awaiting owner review.

### D-023 — AI keys: Gemini free tier only
Accepted · 2026-10-30 · refines D-012 · console adapters added by D-326 (teacher keys unchanged)
Only Google Gemini keys are accepted, and the design targets the free tier: few calls per generation, stable models only, no background pings. Multi-key rotation stays, at the teacher's own risk. Google's API terms forbid circumventing limits, so the second and later keys need explicit consent. No student personal data goes into prompts, because free-tier prompts may be read by Google's reviewers. AI users are adults (teachers) only.
Reason: owner's decision; Gemini API Additional Terms and Google APIs Terms checked 2026-10-30.

### D-024 — No generic generator; one job per content type
Accepted · 2026-10-30 · supersedes D-022 item 2 and removes "Buat bebas" from D-014
Every content type has its own template, wizard, and queued job (`GenerateRpm`, `GenerateBankSoal`, `GenerateLkpd`, `GenerateQuizBattle`, `GenerateTkaPackage`, plus `ReviseSection`). They share only the runner, the AI gateway, the editor shell, and export. There is no "make anything" generator.
Reason: owner — a generic generator is something teachers can already do in Gemini directly.

### D-025 — Subscriptions are paid outside BOS
Accepted · 2026-10-30
Subscriptions are paid from funds other than BOS. Sales material never presents BOS as a payment source.
Reason: owner's decision.

### D-026 — Exams: Mode Ujian inactive, TKA practice CBT in v1
Accepted · 2026-10-30
The general Bank Soal "Mode Ujian" is switched off for now. v1 adds a TKA practice exam (CBT) for grade 6, modelled on the national TKA SD/MI (Bahasa Indonesia and Matematika, 75 minutes each, the forms PG / PGK MCMA / PGK Kategori, scores 0–100 with the TKA categories). Questions come from a dedicated "Paket Soal TKA" template that follows the Kerangka Asesmen TKA (Perka BSKAP 047/H/AN/2025).
Reason: owner's decision. Timed to be ready before TKA 2027 practice.

### D-027 — TKA exam access: exam cards + proctor token on a separate exam site
Accepted · 2026-10-30 · narrow exception to D-010
Students take the practice exam on a separate exam site (own subdomain and guard) with a per-session exam card (username + password) and a rotating proctor token (TOTP-style, 15 min). Credentials expire when the session closes. The exam site never calls the AI and links nowhere into the app. Students remain records, not users.
Reason: owner's choice. Also keeps Gemini's under-18 restriction away from the student-facing part.

### D-028 — Document engines: Gotenberg for PDF, Laravel Excel for spreadsheets
Superseded by D-388, D-399 · Accepted · 2026-10-30 · resolves the open PDF engine question · Word-to-PDF and merge dropped by D-031
PDF: Gotenberg 8 (Chromium + LibreOffice, Docker, internal network only) through `spatie/laravel-pdf`'s Gotenberg driver. It gives HTML/CSS fidelity, Arabic shaping, headers and footers, DOCX→PDF, merge, watermark, and PDF/A. Excel: Laravel Excel (`maatwebsite/excel`, PhpSpreadsheet), with styled multi-sheet exports, queued exports, and validated imports. DOCX: PhpWord TemplateProcessor. This adds Docker to the server, for this one service.
Reason: owner asked for powerful engines. Dompdf/mPDF are too weak for the documents; Browsershot would need Node/Chromium on the host.

### D-029 — Attendance is daily
Accepted · 2026-10-30
One attendance record per student per day, taken by the homeroom teacher. Per-lesson attendance comes later.
Reason: owner's decision.

### D-030 — TKA figures and scoring
Accepted · 2026-10-30
Figures come from a bundled set (SVG) chosen by id. Cube stacks are drawn from a height map with three.js, and the view keys are computed by code. There are no AI images. PGK MCMA and PGK Kategori get partial credit, normalised to the TKA SD range 0–100 and shown as a practice estimate.
Reason: owner's choice. AI is unreliable at spatial reasoning and image generation.

### D-031 — Letterhead is an uploaded image
Accepted · 2026-10-30 · refines D-028 · amended by D-280 (PDF merge for Berkas) and D-284 (kop otomatis)
The school uploads a default letterhead image, and a teacher may upload their own, which replaces it on their documents. The layout and logo live in the image. Rules: PNG/JPG, ≥ 2,000 px wide, ratio 4:1–8:1, ≤ 2 MB, printed height ≤ 4 cm, previewed on A4/F4. As a result, Word-to-PDF conversion and PDF merging are not needed: one HTML view → one PDF, and DOCX is built from SIGRAK's own layouts.
Reason: owner — simpler for teachers. Removes per-field letterhead settings.

### D-032 — Class teachers and special subject teachers
Accepted · 2026-10-30
SD/MI has guru kelas (homeroom) and guru mapel. Guru mapel subjects by default: PJOK, Muatan Lokal (Bahasa Jawa), Bahasa Inggris, Pendidikan Agama. Every other subject defaults to the homeroom teacher. The operator can reassign per class.
Reason: owner's description of SD staffing.

### D-033 — Rendering libraries; no presentation feature
Accepted · 2026-10-30
Added where templates need them: three.js (figures), KaTeX (math), ApexCharts (charts), an Arabic font. All pinned and bundled, no CDN. No slide/presentation feature and no presentation library.
Reason: owner allowed powerful libraries when needed, and declined the "Bahan Tayang" feature.

### D-034 — SD religion subjects: six religions in v1
Accepted · 2026-10-30
SD offers Pendidikan Agama dan Budi Pekerti for Islam, Kristen, Katolik, Hindu, Buddha, and Khonghucu as separate subjects. The CP source is Kepka BKPDM No. 020 Tahun 2026, Lampiran I. It was transcribed from the scanned copy, because no text version exists, and must be verified before import. PAI keeps its KM-SD-2026-R2 data, which already follows 020/2026. For the other five religions the team builds topics, TP, ATP, fokus, and JP from the CP: AI-assisted drafts, reviewed by a teacher of that religion. Allocation is 3 JP per week, as for PAI.
Reason: owner's choice; official decree supplied by the owner.

### D-035 — MI uses the Kemenag PAI subjects and Bahasa Arab
Accepted · 2026-10-30
MI teaches Al-Qur'an Hadis, Akidah Akhlak, Fikih, Sejarah Kebudayaan Islam (grades 3–6), and Bahasa Arab instead of one PAI subject. CP comes from SK Dirjen Pendis No. 9941 Tahun 2025, the latest found. The structure and JP come from KMA 450/2024 as amended by KMA 1503/2025, and the official copy is still needed. The team builds topics, TP, ATP, fokus, and JP for these subjects.
Reason: owner's choice; the latest official documents found on 2026-10-30.

### D-036 — Student religion is sensitive data
Accepted · 2026-10-30
`students.religion` exists only to group religion classes. It is visible to the class's teachers, the operator, and the principal. It is hidden from supervisors, never sent to the AI, and never shown on the exam site.
Reason: religious belief is sensitive personal data. This follows the privacy rules in D-023.

### D-037 — Religion scope details
Accepted · 2026-10-30
(1) Pendidikan Kepercayaan terhadap Tuhan YME is not in v1. (2) MI's Kemenag subjects (Al-Qur'an Hadis, Akidah Akhlak, Fikih, SKI, Bahasa Arab) are taught by guru mapel. (3) Religion curriculum data is reviewed and signed off by a guru agama of that same religion (for MI, a guru of that subject). The reviewer's name, school, and date are recorded in the dataset.
Reason: owner's decisions.

### D-038 — MI allocation confirmed from the official KMA 1503/2025
Accepted · 2026-10-30 · closes the "official copy still needed" part of D-035
The MI subject structure and JP come from KMA 1503 Tahun 2025, Lampiran II, BAB III B, Tabel 1–5 (pp. 28–31), read from the official scanned copy supplied by the owner. Data: `docs/data/curriculum/mi-allocation-kma-1503-2025.json` (`ALOKASI-MI-KMA-1503-2025`), `verified: true`. 36 weeks per year (32 in grade VI), 1 JP = 35 minutes. Required intrakurikuler totals: I 1,044 · II 1,116 · III–IV 1,368 · V 1,368 · VI 1,216 JP per year; kokurikuler 108 (I–V) and 96 (VI). Koding dan Kecerdasan Artifisial is an elective in grades V–VI. Muatan lokal is 72–216 JP per year (64–192 in grade VI), and a madrasah may add up to 6 JP per week. Only an official-channel copy of SK 9941/2025 is still open.
Reason: the official decree is now archived in `docs/sources/`; every figure was checked against the scan and the decree's printed totals.

### D-039 — MI CP row shape and Arabic passages
Accepted by D-123 · 2026-10-31 · P2-02
MI CP rows use the SD shape (`element`, `sub_element`, `text`) plus `lead_in`, `element_intros`, and for Bahasa Arab `arabic_passages[] {pdf_page, text}`. Arabic stays inline in `text`. UIs and PDFs render `text` with bidi isolation, or show `arabic_passages` as separate RTL blocks.
Reason: one import shape for SD and MI CP, and no text is lost.

### D-040 — CP source typos kept as printed
Superseded by D-115 · 2026-10-31 · P2-02
Outcome text keeps source typos as printed and flags them in `extraction.source_notes`. Only sub-element names are normalised, because they act as keys. A guru of the subject decides whether the app shows the printed or the corrected form.
Reason: the data must stay traceable to the decree.

### D-041 — TKA 2026 categories and the Istimewa predicate
Accepted by D-120 · 2026-10-31 · P2-03 · refines `content-engine.md`
TKA SD/MI results use three categories (Baik, Memadai, Kurang) and an Istimewa predicate for scores ≥ 95, shown as "Baik-Istimewa" (Kepmendikdasmen 56/2026). This replaces the 2025 four-category list in the draft.
Reason: the 2026 decree changed the rule.

### D-042 — TKA scoring wording
Accepted by D-120 · 2026-10-31 · P2-03 · keeps D-030
The ministry describes classical scoring on 0–100 (two decimals). PGK partial credit is still unpublished, so D-030's partial credit stays a practice estimate, but the UI may describe official scoring more precisely.
Reason: new official statements since the draft was written.

### D-043 — AN items inside TKA
Accepted, open part resolved by D-111 · 2026-10-31 · P2-03
From 2026, AN literasi items are part of the Bahasa Indonesia test and AN numerasi items are part of Matematika (Kepmendikdasmen 56/2026 BAB IV D). The data lists their competencies as observed only. Open: whether the Paket Soal TKA wizard offers them as extra competencies.
Reason: official 2026 sample sets include these items.

### D-044 — Matematika items are tagged by cognitive level
Accepted by D-120 · 2026-10-31 · P2-03
A Matematika item stores a scope point (element → sub-element → scope) and a cognitive level (Pengetahuan dan Pemahaman, Aplikasi, Penalaran) with its thinking process.
Reason: that is the framework's own tagging dimension (Perka BSKAP 047/H/AN/2025).

### D-045 — PGK Kategori labels
Accepted by D-120 · 2026-10-31 · P2-03
Allowed label pairs: Benar/Salah, Sesuai/Tidak Sesuai, Setuju/Tidak Setuju. Mendukung/Tidak Mendukung is dropped, because it was not found in the SD sources.
Reason: follows the decree and the official samples.

### D-046 — TKA duration is configurable
Accepted by D-120 · 2026-10-31 · P2-03
The default is 75 minutes per subject (2026). It was 60 minutes in 2025, so the duration is stored per framework year.
Reason: the value changes between years.

### D-047 — Default form mix for a 30-item package
Accepted by D-120 · 2026-10-31 · P2-03
The default form mix follows the official sample sets: Bahasa Indonesia 16 PG / 6 PGK MCMA / 8 PGK Kategori; Matematika 18 PG / 3 MCMA / 9 Kategori. PGK MCMA has 3 statements with 2 correct. This is not an official blueprint.
Reason: the closest official reference available.

### D-048 — One codebase, three hostnames, three guards
Laravel part superseded by D-388, D-411 (three hostnames and guards kept) · Accepted by D-123 · 2026-10-31 · P2-04 · confirmed by D-068, hostnames by D-069
The school app, exam site, and staff console are domain-routed groups in one Laravel app (`app.`, `ujian.`, `admin.`). Each has its own guard and a host-only session cookie.
Reason: one deploy and one data model on one VPS, while keeping D-010 and D-027 isolation.

### D-049 — Module folders
Superseded by D-411 (module layout set in the new app) · Accepted by D-123 · 2026-10-31 · P2-04
Module folders besides `app/AI` and `app/Content`: `app/Tenancy`, `app/Curriculum`, `app/Classroom`, `app/Exam`, with the dependency table in `architecture.md#module-boundaries`. `Exam` and `Classroom` never depend on `AI`.
Reason: clear boundaries that Pest architecture tests can enforce (D-074).

### D-050 — Generation job uniqueness
Accepted by D-123 · 2026-10-31 · P2-04 · refines D-024
Generation jobs use `ShouldBeUniqueUntilProcessing` plus `WithoutOverlapping`, keyed by the generation id, instead of plain `ShouldBeUnique`.
Reason: with plain `ShouldBeUnique`, a job cannot re-dispatch itself for the next step.

### D-051 — Offline sync uses the web session
Accepted by D-123 · 2026-10-31 · P2-04
Di Kelas offline sync uses the web session + CSRF, not an API token. Queued rows survive an expired session until the next login. Cached student data is cleared on logout and excludes religion (D-036).
Reason: no second auth system for one small endpoint.

### D-052 — Gotenberg gets every asset in the request
Accepted by D-123 · 2026-10-31 · P2-04
Every asset is sent inside the Gotenberg request, and Gotenberg has no outbound network (see D-059).
Reason: no remote fetches from a headless browser.

### D-053 — Separate Redis databases
Horizon part superseded by D-411 (separate Redis use kept) · Accepted by D-123 · 2026-10-31 · P2-04
Cache, sessions, queues/Horizon, and AI state each use their own Redis database (or a prefixed connection).
Reason: `cache:clear` must not wipe sessions, jobs, or key cooldowns.

### D-054 — Exam-site rate limits by session and username
Accepted by D-120 · 2026-10-31 · P2-04
Login throttling on the exam site is keyed by exam session and username, not by IP alone. Cloudflare rules for that hostname allow bursts of 30–40 logins from one IP.
Reason: a whole class shares one school IP.

### D-055 — Staff tools on the admin hostname
Superseded by D-411 (staff console on `admin.` kept, rebuilt in R2) · Accepted by D-123 · 2026-10-31 · P2-04
Filament and Horizon live only on `admin.` behind the `staff` guard.
Reason: keeps staff tooling apart from school users (D-010).

### D-056 — PHP 8.5
Superseded by D-388, D-411 · Accepted by D-123 · 2026-10-31 · P2-05
PHP 8.5 (≥ 8.5.12) from `ppa:ondrej/php`. PHP 8.4 is used only if a required package blocks 8.5.
Reason: Laravel 13 supports 8.3–8.5, and 8.5 has the longest support window.

### D-057 — MySQL 8.4 LTS
Accepted by D-123 · 2026-10-31 · P2-05 · within D-007
MySQL 8.4 LTS from Oracle's APT repository (`mysql-8.4-lts`), not Ubuntu's 8.0 (end of life) and not 9.x.
Reason: the supported MySQL 8 line.

### D-058 — Redis 8.2
Accepted by D-123 · 2026-10-31 · P2-05
Redis 8.2 from packages.redis.io, pinned to `6:8.2.*`, with `noeviction` and AOF on.
Reason: a supported release, and queue data must not be evicted.

### D-059 — Gotenberg image and isolation
Accepted by D-123 · 2026-10-31 · P2-05 · refines D-028
`gotenberg/gotenberg:8.39.0-chromium`, published on `127.0.0.1:3000` with basic auth and a 1 GB memory limit, on its own Docker network that drops new outbound connections. Fonts are mounted from `/opt/gotenberg/fonts`.
Reason: pinned, local-only, no egress.

### D-060 — Node 24 LTS for builds only
Accepted by D-123 · 2026-10-31 · P2-05
Node 24 LTS for builds only, preferably in CI. No Node on the server unless a runtime need appears.
Reason: CONTEXT already prefers building assets outside the server.

### D-061 — Ubuntu's Nginx package
Accepted by D-123 · 2026-10-31 · P2-05
Use Ubuntu's Nginx package (patched by Canonical), not nginx.org builds.
Reason: security updates come with the OS.

### D-062 — Cloudflare TLS and origin lock
Superseded by D-088 · 2026-10-31 · P2-05
TLS mode Full (strict) with a 15-year Origin CA wildcard certificate and global Authenticated Origin Pulls. UFW allows 80/443 only from Cloudflare ranges, and a weekly job refreshes those ranges and the Nginx real-IP list.
Reason: the origin is reachable only through Cloudflare.

### D-063 — Release-folder deploys
Accepted by D-123 · 2026-10-31 · P2-05
Deploys use `releases/`, `shared/`, and a `current` symlink, keeping 5 releases. PHP-FPM is reloaded on each deploy, because OPcache does not check timestamps.
Reason: atomic deploys with quick rollback.

### D-064 — Supervisor runs Horizon and the scheduler
Superseded by D-388, D-411 · Accepted by D-123 · 2026-10-31 · P2-05
Supervisor runs Horizon and `schedule:work`, so there is no cron entry. Worker counts live in `config/horizon.php`.
Reason: one process manager for all long-running processes.

### D-065 — Backups
Accepted by D-123 · 2026-10-31 · P2-05 · storage by D-071
Daily at 01:30 WIB: `mysqldump` + a `storage/app` tarball. Kept 14 days locally and 30 days off-site through an encrypted `rclone` remote. Restore test monthly, and off-site restore twice a year. `APP_KEY` stays in the password manager, never in a backup.
Reason: no draft covered backups.

### D-066 — Servers run in UTC
Accepted by D-123 · 2026-10-31 · P2-05, P2-06 · see D-082
Server, PHP, and MySQL run in UTC, and the app displays `Asia/Jakarta`. Cron times are UTC.
Reason: one storage timezone, local display.

### D-067 — Ubuntu version
Closed by D-086 · 2026-10-31 · P2-05 · concerns D-003
Standard support for Ubuntu 22.04 ends in mid-2027, right after the first TKA season. The guide recommends 24.04 LTS, and its commands work unchanged there. The alternative is to stay on 22.04 with Ubuntu Pro. Until the owner decides, D-003 (22.04) stands.
Reason: needs an owner decision.

### D-068 — Three Nginx vhosts for one codebase
Superseded by D-411 (front proxy set in R3) · Accepted by D-123 · 2026-10-31 · P2-05 · same as D-048
Nginx has three vhosts (`app.`, `ujian.`, `admin.`) for one Laravel codebase, with host-only session cookies (no shared `SESSION_DOMAIN`).
Reason: the server-side half of D-048.

### D-069 — Domain sigrak.com
Accepted · 2026-10-31 · P2-05
The domain is `sigrak.com`, with hostnames `app.sigrak.com`, `ujian.sigrak.com`, and `admin.sigrak.com`. The brand check in PDKI stays an open question.
Reason: owner's decision.

### D-070 — VPS provider: IDCloudHost Jakarta
Accepted · 2026-10-31 · P2-05
Production runs on an IDCloudHost Cloud VPS in Jakarta. The plan size is still open.
Reason: owner's decision; low latency for schools.

### D-071 — Off-site backups on Cloudflare R2
Accepted · 2026-10-31 · P2-05
Off-site backups go to Cloudflare R2 with a bucket-scoped token, encrypted with an `rclone` crypt remote.
Reason: owner's decision; Cloudflare is already in the stack.

### D-072 — Staging server
Superseded by D-095 · 2026-10-31 · P2-05
A staging server is required: a second, smaller IDCloudHost VPS in Jakarta on `staging-*.sigrak.com`, behind Cloudflare Access, with seeded data only. Telescope is allowed there.
Reason: owner's decision.

### D-073 — Gotenberg env keys; monitoring as a separate task
Item 1 superseded by D-399, D-411 · Accepted · 2026-10-31 · P2-05
(1) Gotenberg `.env` keys follow `spatie/laravel-pdf` v2: `LARAVEL_PDF_DRIVER=gotenberg`, `GOTENBERG_URL`, `GOTENBERG_USERNAME`, `GOTENBERG_PASSWORD`. The owner asked the team to define them. (2) Server monitoring and alerts get a separate task.
Reason: owner's answers.

### D-074 — Pest for tests
Superseded by D-388 · Accepted · 2026-10-31 · P2-06
Pest is the test framework, and Pest architecture tests enforce the layering rules (D-049). PHPUnit stays underneath.
Reason: owner approved; it makes the rules machine-checkable.

### D-075 — TypeScript in Svelte
Superseded by D-389 · Accepted · 2026-10-31 · P2-06
`<script lang="ts">` in the school app and exam client, with `svelte-check` in CI. The game runtime stays vanilla JS with JSDoc + `@ts-check` (D-011).
Reason: owner approved; typed Inertia props.

### D-076 — Svelte 5 runes
Superseded by D-389 · Accepted · 2026-10-31 · P2-06 · refines D-008
Components use Svelte 5 runes syntax.
Reason: owner approved; the current Svelte major, supported by `@inertiajs/svelte`.

### D-077 — Larastan
Accepted by D-123 · 2026-10-31 · P2-06
Larastan static analysis, starting at level 6.
Reason: catches type errors before review.

### D-078 — Action classes
Accepted by D-123 · 2026-10-31 · P2-06 · adds to D-049
Business operations live in Action classes, and controllers stay thin. Actions live inside module folders, and in `app/Actions/<Domain>/` only for features without a module.
Reason: one place for each operation, reusable from controllers, jobs, and commands.

### D-079 — Tests run on MySQL 8
Accepted by D-123 · 2026-10-31 · P2-06
Tests run on MySQL 8, not SQLite.
Reason: the schema uses MySQL 8 features (D-007).

### D-080 — Frontend translations via a shared prop
Accepted by D-123 · 2026-10-31 · P2-06
Frontend text comes from `lang/id` through a shared Inertia prop and one `t()` helper. There are no separate JS translation files.
Reason: one source of UI text.

### D-081 — Typed route helper
Superseded by D-411 · Accepted by D-123 · 2026-10-31 · P2-06
The frontend uses a typed route helper: Laravel Wayfinder, or Ziggy if Wayfinder does not fit plain Svelte. Chosen at scaffold time.
Reason: no hard-coded URLs in Svelte.

### D-082 — App timezone UTC
Accepted by D-123 · 2026-10-31 · P2-06 · same as D-066
`config/app.php` timezone is UTC. Display and exports use `Asia/Jakarta`.
Reason: makes the data model's "stored in UTC" explicit.

### D-083 — Exact pins for output-affecting libraries
Accepted by D-123 · 2026-10-31 · P2-06 · refines D-033
Front-end libraries that affect generated output are pinned to exact versions.
Reason: same input gives the same document.

### D-084 — CI on GitHub Actions
Accepted · 2026-10-31 · P2-06
GitHub Actions runs the GIT-4 checks on every PR to `main`, with a MySQL 8 service container. A PR merges only when it is green.
Reason: owner's decision.

### D-085 — Migrations without down()
Accepted · 2026-10-31 · P2-06
`down()` is optional. Production is forward-only: a mistake is fixed with a new migration, never a rollback.
Reason: owner's decision.

### D-086 — Ubuntu Server 24.04 LTS
Superseded by D-413 · Accepted · 2026-10-31 · P2-05 · closes D-067, supersedes the OS in D-003
The VPS runs Ubuntu Server 24.04 LTS, not 22.04.
Reason: owner's decision. Standard support for 22.04 ends in mid-2027, right after the first TKA season.

### D-087 — Production VPS size
Superseded by D-391 · Accepted · 2026-10-31 · P2-05 · refines D-070
Production is an IDCloudHost custom package with 8 vCPU and 16 GB RAM. PHP-FPM, MySQL, Redis, Gotenberg, and Horizon sizing in `server-setup.md` follows it. Disk size and the staging package are still open.
Reason: owner's decision.

### D-088 — No public IP; Cloudflare Tunnel
Accepted · 2026-10-31 · P2-05 · supersedes D-062
The VPS has no public IP. A locally-managed `cloudflared` tunnel per server routes `app.`, `ujian.`, `admin.`, and `ssh.` to localhost (Nginx on `127.0.0.1:8080`). The real client IP comes from `CF-Connecting-IP`, trusted only from 127.0.0.1. UFW denies all incoming. SSH and `admin.` sit behind Cloudflare Access. There is no Origin CA, no Authenticated Origin Pulls, and no Cloudflare IP allow-list. Staging has its own tunnel.
Reason: owner's decision; the VPS has no public IP.

### D-089 — TKA in SIGRAK is a practice simulation
Accepted · 2026-10-31 · P2-03 · frames D-041…D-047
TKA in SIGRAK is a practice simulation for student drill, and it does not have to match the official TKA exactly. The official framework (`docs/data/tka/kerangka-tka-sd.json`) is a reference for item style: competencies, forms, stimulus rules, and cognitive levels. It is not a compliance target. Duration (75 min), item count (30), the category limits (50; 76,67), the Istimewa predicate, and scoring are practice defaults that teachers can change. Nobody needs to look for official sources for the `confidence: secondary` values.
Reason: owner's decision ("tka disini hanya simulasi … soal2 nya mirip tka untuk latihan drill siswa").

### D-090 — Mode Contoh is a seeded demo school
Accepted · 2026-10-31
Mode Contoh is a seeded demo school tenant with fictional data only. AI calls are allowed, using the salesperson's own Gemini key under the same key rules as teachers (D-012, D-023).
Reason: owner's decision; a demo shows real generation.

### D-091 — Manual payment, no payment gateway
Accepted · 2026-10-31 · refines D-025
Subscriptions are paid outside the app, for example by bank transfer, and confirmed manually by an admin or the marketing team in the staff console, which then activates the tier. v1 has no automatic payment gateway.
Reason: owner's decision.

### D-092 — Exam capacity target
Accepted · 2026-10-31
One TKA practice session holds one grade 6 class of 10–25 participants. Several schools may run sessions at the same time; the 8 vCPU / 16 GB server (D-087) is sized well beyond this.
Reason: owner's decision.

### D-093 — The school app is installable
Accepted · 2026-10-31 · adds to D-016
The school app is a PWA (manifest, icons, service worker) that teachers can install on phone and desktop. The Di Kelas offline cache stays limited to Absensi, Jurnal, and Catatan Siswa (D-016). The exam site is not installable.
Reason: owner's decision.

### D-094 — Exam client on Laravel + Inertia + Svelte
Superseded by D-388 · Accepted · 2026-10-31 · team choice delegated by the owner · refines D-027
The exam site uses the same stack as the school app: Laravel, Inertia, and Svelte 5 + TypeScript. It has its own Vite entry and root view (`resources/exam-client/`), its own `exam` guard, and its own hostname, and it shares no bundle with the school app. Pages (login, token, exam, finish) are Inertia pages. Answer autosave and the heartbeat go through one small JSON endpoint in the same app. The timer runs in the browser against a server-side end time.
Reason: the owner asked to stay on Laravel if performance and effort allow. At 10–25 participants per session (D-092), a separate SPA brings no performance gain, while one stack shares components (KaTeX, figures, D-033), tests, and deploys.

### D-095 — Staging is a second site on the production VPS
Accepted · 2026-10-31 · P2-05 · supersedes D-072
Staging runs on the production VPS as a second site, isolated by its own system user, PHP-FPM pool, database and database user, Redis DB numbers and prefixes, and Horizon/scheduler programs. It uses `staging-app.`, `staging-ujian.`, and `staging-admin.sigrak.com` on the same Cloudflare Tunnel, behind Cloudflare Access, with seeded data only. MySQL, Redis, and Gotenberg are shared with production, so only app releases are staged. Service and OS upgrades are rehearsed on a temporary VM or snapshot.
Reason: owner's decision.

### D-096 — Production disk 320 GB
Superseded by D-391 · Accepted · 2026-10-31 · P2-05 · refines D-087
The production VPS is 8 vCPU / 16 GB RAM / 320 GB NVMe.
Reason: owner's decision.

### D-097 — Page-level translation groups
Accepted by D-123 · 2026-10-31 · P2-07 · refines D-080
`common`, `nav`, `terms`, and `enums` are always shared. A page adds files through a `translations:<files>` route middleware. Server-only files are refused, and the prop is lazy, sent on full visits only.
Reason: each page loads only the text it needs.

### D-098 — Glossary file and banned-terms test
Accepted by D-123 · 2026-10-31 · P2-07
The 37 *Istilah* terms live in `lang/id/terms.php`. A test rejects the old terms in any `lang/id` value.
Reason: one home for the standard terms.

### D-099 — Spreadsheet tracking file
Accepted by D-123 · 2026-10-31 · P2-07
`docs/data/ui-copy/key-map.csv` records, per row of the paraphrase spreadsheet, its key or why the row was dropped. It is filled in screen by screen.
Reason: every source string is traceable.

### D-100 — `lang:audit` command
Superseded by D-411 (key check rebuilt in R1) · Accepted by D-123 · 2026-10-31 · P2-07
An artisan command reports missing, unused, and hard-coded strings. Missing keys fail CI (D-084).
Reason: keeps `lang/id` complete.

### D-101 — Indonesian validation messages
Superseded by D-411 (Indonesian validation messages written fresh in R1) · Accepted by D-123 · 2026-10-31 · P2-07
Validation messages start from a one-time copy of the MIT `laravel-lang` Indonesian file, edited to SIGRAK's voice. It is not installed as a package.
Reason: a good base without a dependency.

### D-102 — Notifications store key + params
Accepted by D-123 · 2026-10-31 · P2-07
Database notifications store a translation key and its parameters, and the text is rendered when the notification is read.
Reason: copy changes reach old notifications.

### D-103 — CSV format
Accepted by D-123 · 2026-10-31 · P2-07
CSV uses a `;` separator, UTF-8 with BOM, CRLF, and comma decimals. XLSX is the default export, and files for external systems follow their own spec.
Reason: opens correctly in Excel with Indonesian settings.

### D-104 — Rupiah format
Accepted by D-123 · 2026-10-31 · P2-07
Rupiah is shown as `Rp1.234.567` (no space, no decimals), built by `IndonesianFormat::rupiah()` and `format.rupiah()`, not by ICU.
Reason: ICU output differs between versions.

### D-105 — Print fonts
Accepted, refined by D-109 · 2026-10-31 · P2-07 · adds to D-033
Gotenberg uses Liberation Sans/Serif as metric-compatible stand-ins for Arial and Times New Roman, and Noto Naskh Arabic for Arabic. All fonts are bundled.
Reason: free fonts with the same layout as the school-standard fonts.

### D-106 — F4 paper size
Accepted by D-109 · 2026-10-31 · P2-07
F4 is 215 × 330 mm. Open: whether some schools need 210 × 330 mm as a setting.
Reason: the common Indonesian folio size.

### D-107 — Per-student export file names
Accepted by D-123 · 2026-10-31 · P2-07 · follows D-023, D-036
Per-student export files are named by class and roster number, never by student name or NISN.
Reason: no personal data in file names.

### D-108 — When to show "WIB"
Accepted by D-123 · 2026-10-31 · P2-07
"WIB" is shown only for times tied to outside events or other time zones, such as the quota reset and exam windows.
Reason: less noise; all school times are local.

### D-109 — F4 size and one print font
Accepted · 2026-10-31 · accepts D-106 and refines D-105
F4 is 215 × 330 mm. Every printed document uses the same fonts: Arial, rendered as the metric-compatible Liberation Sans in Gotenberg; Noto Naskh Arabic for Arabic; KaTeX fonts for math. Schools cannot choose another print font, so `school_print_settings.font` is dropped.
Reason: owner's decision; uniform output.

### D-110 — Mail through Gmail SMTP
Accepted · 2026-10-31
Mail (invitations, password reset, notifications) goes through the free Gmail SMTP: `smtp.gmail.com:587`, STARTTLS, from a dedicated Google account with 2-step verification and an App Password. Gmail's daily sending limit applies, so mail stays transactional only, and the sender is that Gmail address. Changing to another SMTP provider later is a `.env` change.
Reason: owner's decision, to save cost; password-reset requests are rare.

### D-111 — AN competencies in Paket Soal TKA
Accepted · 2026-10-31 · resolves the open part of D-043
The Paket Soal TKA wizard offers the AN literasi membaca competencies (Bahasa Indonesia) and AN numerasi competencies (Matematika) next to the TKA competencies, as in the 2026 official sample sets.
Reason: owner's decision; practice should cover what students meet (D-089).

### D-112 — Reviewer recorded as Tim Validasi SIGRAK
Accepted · 2026-10-31 · refines D-037 (3)
Curriculum datasets record the reviewer as "Tim Validasi SIGRAK", with the review date, instead of individual teacher names and schools.
Reason: owner's decision.

### D-113 — Tim Validasi SIGRAK reviews religion data
Accepted · 2026-10-31 · supersedes D-037 (3) and the same-religion review in D-034
Tim Validasi SIGRAK reviews and signs off the religion and MI curriculum data. A teacher of the same religion or subject is not required. The dataset records "Tim Validasi SIGRAK" and the review date (D-112).
Reason: owner's decision.

### D-114 — File storage: local disk, R2 optional
Accepted · 2026-10-31
Files (letterheads, exports, uploads) are stored on the VPS's local disk. Cloudflare R2 is used only as an optional extra for small files that are rarely read, within the free tier. Backups also go to R2 (D-071).
Reason: owner's decision; R2 is on the free tier.

### D-115 — MI CP source errors are corrected
Superseded by D-127 · 2026-10-31 · supersedes D-040 for the MI CP
The MI CP outcome text and `arabic_passages` correct the known source errors: خَالِيْ → عَمِّيْ, كَمْ → كَمِ السَّاعَةُ, the repeated "berupa kritik sosial", and the typos madarasah, peyelidikan, kongkrit. `raw_text` keeps the source as printed, and `extraction.source_corrections` lists each change. The Khonghucu "(孔)" in the SD CP stays as printed; the owner confirmed it is fine.
Reason: owner's decision.

### D-116 — AI engine technical choices accepted
Laravel HTTP client (item 1) and polling (item 3, now SSE) superseded by D-388, D-411; own `AIProvider` interface and item 4 kept · Accepted · 2026-10-31 · accepts D-022 items 1, 3, 4
(1) SIGRAK uses its own `AIProvider` interface with a Gemini adapter on Laravel's HTTP client, not the Laravel AI SDK. (3) Generation progress is shown by polling (Inertia partial reload); websockets come only if needed. (4) Education logic lives in `app/Content/`, provider logic in `app/AI/`. Item 2 stays superseded by D-024.
Reason: owner approved.

### D-117 — Default model and free-tier limits
Accepted · 2026-10-31 · within D-023 · amended by D-315 (model per purpose set in the console)
The default model for generation is Gemini 3.8 Flash (text-out), as listed in AI Studio on 2026-10-31. Its free-tier limits are 5 requests per minute, 250,000 tokens per minute, and 20 requests per day, per Google Cloud project. The model id and limits live in `config/ai.php` (purpose → models, with fallbacks) and are re-checked in AI Studio at build time and when Google changes them. Key selection and cooldowns use these limits.
Reason: owner's choice from AI Studio.

### D-118 — Usage-log retention: one month
Accepted · 2026-10-31 · replaces the 180-day proposal
`ai_usage_logs` detail rows are kept for 1 month and then pruned daily. Monthly aggregate counts are kept for reports.
Reason: owner's decision.

### D-119 — Backup ("cadangan") keys
Accepted · 2026-10-31
A teacher can mark a key as *cadangan*. Backup keys are skipped by round robin and are used only when every normal key is on cooldown, invalid, or has an open circuit. Adding one follows the same consent rule as any extra key (D-023).
Reason: owner's decision.

### D-120 — TKA and exam-site proposals accepted
Accepted · 2026-10-31 · accepts D-041, D-042, D-044, D-045, D-046, D-047, D-054
(1) Results show the category (Baik, Memadai, Kurang) plus the Istimewa predicate for scores ≥ 95, for example "Baik-Istimewa" (D-041). (2) PGK items get partial credit, and the score is labelled as an estimate (D-042). (3) The item rules D-044…D-047 are accepted as written, as practice defaults (D-089). (4) Exam-site login throttling is keyed by exam session and username, not by IP (D-054). D-111 (AN competencies offered) stands.
Reason: owner's review in the P2-03 session.

### D-121 — Exam client font size
Accepted · 2026-10-31
The exam client uses the standard default font size, not a larger one. The A−/A/A+ control stays.
Reason: owner's decision.

### D-122 — Supervisor writes without school membership
Accepted by D-123 · 2026-10-31 · P2-04
A supervision visit row (`supervisions`) carries the visited school's `school_id` and the supervisor's `user_id`. A policy allows the write only while an active `supervisor_assignments` row links that supervisor to that school. *Laporan Kepengawasan* is built on request from the supervisor's visits across assigned schools. Supervisors get no `school_memberships` row and no student-level reads.
Reason: answers the data-model question with the existing tables.

### D-123 — All drafts approved
Accepted · 2026-10-31
The owner approved all ten drafts: product-concept, content-engine, ai-provider-engine, data-model, design-system, religious-education, architecture, server-setup, coding-standards, export-localization. The **Proposed** decisions recorded from them (D-039, D-048…D-053, D-055…D-061, D-063…D-066, D-068, D-077…D-083, D-097…D-104, D-107, D-108, D-122) are accepted with them. The drafts move to `docs/final/` with Indonesian PDFs (task P3-01). `open-questions.md` stays in drafts as a living list. The print font question (D-109 vs. "font cukup 2") is still open.
Reason: owner's decision.

### D-124 — Students only receive finished AI content
Accepted · 2026-10-31 · P2-04 · confirms D-027
AI runs only in teachers' sessions, before an exam or lesson, to prepare questions and material. A TKA package is frozen into `exam_items` before the session. The exam site serves that teacher-checked content and never generates or changes anything with AI while students take the exam. The same holds for downloaded games and *Tayangkan*. This is SIGRAK's answer to Gemini's under-18 clause: students never use or trigger the AI.
Reason: owner's decision.

### D-125 — Two print fonts, chosen by the school
Accepted · 2026-10-31 · supersedes the one-font part of D-109
A school chooses its print font in its print settings: Arial (default) or Times New Roman. Gotenberg renders them as the metric-compatible Liberation Sans and Liberation Serif (D-105). No other print fonts are offered. Arabic always uses Noto Naskh Arabic and math uses KaTeX fonts. `school_print_settings.font` ∈ {`arial`, `times_new_roman`} is kept. F4 stays 215 × 330 mm (D-109).
Reason: owner's decision ("font A").

### D-126 — Kurikulum Berbasis Cinta in the v1 RPM for MI
Accepted · 2026-10-31
For MI schools, the v1 RPM template adds two fields, following SK Dirjen Pendis 6077/2025. *Tema KBC* is one or more of the five Panca Cinta themes. *Materi Insersi* is the values inserted. The AI weaves both into TP, activities, and assessment. The fields appear for every MI subject, because the guide applies to all learning in madrasah, and they do not appear for SD. There is no new subject and no JP change.
Reason: owner's decision.

### D-127 — MI CP shows the printed text, with reviewer notes
Accepted · 2026-10-31 · supersedes D-115 · P2-02
The MI CP outcome text and `arabic_passages` show the decree as printed again, including خَالِيْ, كَمْ السَّاعَةُ, the repeated "berupa kritik sosial", and madarasah, peyelidikan, kongkrit. Each such row carries `review_notes[]` (9 rows) for the reviewers. The notes are never shown to teachers or students. A correction needs the owner's approval. The Khonghucu "(孔)" decision in D-115 is unchanged.
Reason: owner's decision.

### D-128 — Daily AI usage counter per key
Accepted · 2026-10-31 · P2-04 · builds on D-117, D-119
Detailed 429 handling is not built yet. Instead, SIGRAK counts each key's AI requests per model per day in Redis, and the count resets at midnight Pacific (14:00 or 15:00 WIB). The limit comes from `config/ai.php` (20 per day for the default model).
- *Kunci AI Saya* and the wizard show what is left today and warn early: use another key (D-023) or wait for the reset.
- A key at its limit is skipped until the reset. Backup keys come last.
- The counter counts requests, because one RPM can take several calls. The UI shows an estimate ("sekitar N RPM lagi hari ini").
- Any 429 that still arrives gets a 60 s cooldown. Reading Google's quota id waits until later.
Reason: owner — a simple early alarm for teachers.

### D-129 — Alert channels and recipient
Accepted · 2026-10-31 · P2-08
Server alerts go by Telegram and email to the owner only. Urgent alerts may be sent at night; minor alerts go by email only.
Reason: owner's decision.

### D-130 — Healthchecks.io as the main alerting service
Accepted by D-143 · 2026-10-31 · P2-08
Healthchecks.io (free Hobbyist) works as a push-based dead man's switch, which suits a server without a public IP. 13 checks: urgent ones go to Telegram + email, minor ones to email only. Channel by severity replaces quiet hours.
Reason: needs only outbound HTTPS (D-088).

### D-131 — One health script, run by cron
Accepted by D-143 · 2026-10-31 · P2-08
`/usr/local/sbin/sigrak-health` runs every minute, every 15 minutes, and daily. A check must fail twice in a row before it reports. No monitoring agent (Netdata, Prometheus) on the VPS for now.
Reason: small footprint on one VPS.

### D-132 — External uptime checks
Accepted by D-143 · 2026-10-31 · P2-08
UptimeRobot (free) runs keyword checks of `app.` and `ujian.` `/up` and alerts by email.
Reason: catches outages the server cannot report itself.

### D-133 — Cloudflare tunnel notifications
Accepted by D-143 · 2026-10-31 · P2-08
Cloudflare Tunnel Health and Tunnel Creation/Deletion notifications go out by email.
Reason: first signal when the tunnel drops (D-088).

### D-134 — Laravel `/up` route enabled
Superseded by D-411 (`/healthz`, Fondasi web baseline) · Accepted by D-143 · 2026-10-31 · P2-08 · exception to D-010
`/up` is the only page reachable without login, and it shows no data.
Reason: external checks need one public endpoint.

### D-135 — Monitoring thresholds
Accepted by D-143 · 2026-10-31 · P2-08
- Urgent: disk ≥ 90 %, RAM available < 1.5 GB, an OOM kill, or Redis ≥ 90 % of `maxmemory`.
- Minor: disk ≥ 80 %, swap ≥ 50 %, load15 ≥ 8, MySQL connections ≥ 160, Redis ≥ 70 %, ≥ 5 failed jobs in 15 min, or pending security updates or a required reboot.
Reason: sized for 8 vCPU / 16 GB (D-087).

### D-136 — Backup heartbeat
Accepted by D-143 · 2026-10-31 · P2-08
The backup script pings `backup/start`, then `backup` on success or `backup/fail` on error, so a missed backup alerts. The change lands in `server-setup.md` section 12.
Reason: a silent backup failure is the worst case.

### D-137 — App-side monitoring for Phase 3
Superseded by D-411 (monitoring rebuilt in R3) · Accepted by D-143 · 2026-10-31 · P2-08
Horizon long-wait mail notifications (`waits`: `ai` 600 s, `exports` 120 s, `default` 60 s) and a scheduler heartbeat with `pingOnSuccess`.
Reason: queue and scheduler stalls are invisible from outside.

### D-138 — Staging alerts by email only
Accepted by D-143 · 2026-10-31 · P2-08
Staging has one combined check that alerts by email only.
Reason: staging must not page anyone at night.

### D-139 — Curriculum version for SD religion TP/ATP
Accepted by D-143 · 2026-10-31 · P2-09
New curriculum version `TPATP-PABP-SD-2026-R1` holds the TP/ATP for the five non-Islam SD religion subjects, with subject codes PAKR, PAKT, PAH, PAB, PAKH. It stays `draft` until Tim Validasi SIGRAK reviews it (D-113).
Reason: PAI stays in KM-SD-2026-R2.

### D-140 — Religion TP/ATP in the data-model shape
Accepted by D-143 · 2026-10-31 · P2-09
The data is stored in the data model's English-keyed shape (`topics`, `learning_objectives`, `focus_items`, `focus_item_objectives`), not in the legacy row shape. The importer accepts both.
Reason: matches the target schema directly.

### D-141 — Religion allocation follows PAI
Accepted by D-143 · 2026-10-31 · P2-09 · follows D-034
3 JP per week, 5 topics per semester (54/54 JP, 54/42 in grade 6), and one fokus per week of 3 JP.
Reason: same allocation as PAI.

### D-142 — KBC fields are optional and pre-filled
Accepted · 2026-11-01 · refines D-126
*Tema KBC* and *Materi Insersi* in the MI RPM wizard are optional. The AI pre-fills a suggestion from the CP and the material: one or more Panca Cinta themes plus the values to insert. The teacher may change or clear both fields, and an RPM can be generated without them.
Reason: owner's decision.

### D-143 — Monitoring and religion TP/ATP decisions accepted
Accepted · 2026-11-01 · accepts D-130…D-141
The owner accepted the P2-08 monitoring design (D-130…D-138) and the P2-09 religion TP/ATP data decisions (D-139…D-141) as written.
Reason: owner's decision.

### D-144 — Healthchecks.io free plan, one recipient; e-Rapor format later
Accepted · 2026-11-01
(1) Monitoring uses the free Healthchecks.io Hobbyist plan. Alerts go to the owner only, with no second recipient. (2) The e-Rapor import format is deferred. For now, report-card data is exported in SIGRAK's own Excel layout. The owner will design a dedicated e-Rapor export later.
Reason: owner's decision.

### D-145 — Curriculum version for MI Kemenag TP/ATP
Accepted by D-147 · 2026-11-01 · P2-10
New curriculum version `TPATP-PAI-BA-MI-2026-R1` holds the TP/ATP for the five MI Kemenag subjects, with subject codes QH, AA, FIK, SKI, BAR. It uses the same shape as D-140 and stays `draft` until Tim Validasi SIGRAK reviews it (D-113).
Reason: one version per source CP set.

### D-146 — MI topics count intrakurikuler JP only
Accepted by D-147 · 2026-11-01 · P2-10 · follows D-038
MI topics use the intrakurikuler JP from KMA 1503/2025: 2 JP per week, 4 topics per semester (36/36 JP, 36/28 in grade 6), and one fokus per week. Kokurikuler JP stay with the Kokurikuler module.
Reason: RPM scheduling counts intrakurikuler JP only.

### D-147 — MI TP/ATP decisions accepted
Accepted · 2026-11-01 · accepts D-145, D-146
The owner accepted the P2-10 decisions as written: version `TPATP-PAI-BA-MI-2026-R1` with codes QH, AA, FIK, SKI, BAR, and intrakurikuler-only JP for MI topics.
Reason: owner's decision.

### D-148 — Only `main` stays; commits authored by the owner
Accepted · 2026-11-01 · extends D-001
`main` is the only branch that stays: a task branch is deleted as soon as its work is merged into `main`. Every commit is authored and committed as `Arumi Studios <arumiforge@gmail.com>`, never as Claude; `.claude/hooks/session-start.sh` sets this identity each session. On 2026-11-01 the history of `main` was rewritten to replace the earlier Claude author and committer on all commits, and every other branch was deleted.
Reason: owner's requirement — Claude must not appear as a contributor to the repository.

### D-149 — Indonesian URLs
Accepted · 2026-11-01 · narrows D-002 for routes
URL paths people see are plain, friendly Indonesian in kebab-case: `/masuk`, `/lupa-kata-sandi`, `/dokumen/{document}/ubah`, `/kunci-ai/{credential}`. Route names, route parameters, controllers, and all other identifiers stay English (`login`, `documents.edit`). Resource verbs are `buat` and `ubah`. Technical paths nobody reads (`/up`, webhooks, built assets) may stay English. Replaces the English URL rule in `docs/final/coding-standards.md` §3.
Reason: owner's requirement — users read the address bar, so it should be in their language.

### D-150 — Imports read back Indonesian headings and values
Accepted · 2026-11-01 · refines XP-25 in `docs/final/export-localization.md`
An import accepts exactly what its export writes. Indonesian headings are matched without regard to letter case, extra spaces, a trailing `*` or `:`, or column order. Old heading labels stay valid forever as aliases (`export.column_aliases.*`). Indonesian cell values are read back: enum labels ("Hadir" → `present`), "Ya"/"Tidak", `dd/mm/yyyy` dates, and comma decimals. The database stays English. Files for other systems (e-Rapor) still follow that system's spec (XP-24).
Reason: owner's requirement — teachers only ever see friendly Indonesian headings, and a filled template must keep importing after a label changes.

### D-151 — "Templat" in UI copy
Accepted · 2026-11-01
UI copy uses the KBBI spelling "Templat", never "template". Code identifiers stay English (`template_key`, `templates.php`).
Reason: owner's decision; consistent with the other Indonesian terms ("Unduh", "Kunci AI").

### D-152 — Kabar notice when a generation finishes
Accepted · 2026-11-01 · accepts the proposal in `ai-provider-engine.md`
When an AI generation finishes, the teacher gets a database notification in *Kabar*, in addition to the live status on the generation page.
Reason: owner's decision; teachers often leave the page before a long generation is done.

### D-153 — Keep the last 5 document revisions
Accepted · 2026-11-01 · replaces the proposed "last 10" · amended by D-282
`document_revisions` keeps the last 5 revisions per document; the daily prune job removes older ones.
Reason: owner's decision.

### D-154 — Game runtime palette by a designer
Accepted · 2026-11-01
The game runtime palette is a designer task, briefed together with the logo. Until then, games use the design-system tokens.
Reason: owner's decision.

### D-155 — Special-education religion CP in scope
Accepted · 2026-11-01 · changes the v1 scope in `religious-education.md`
Inclusive schools need the special-education CP (Lampiran II of BKPDM 020/2026). It is transcribed for the six religions in the same shape as the SD religion CP and reviewed by Tim Validasi SIGRAK (D-113).
Reason: owner's decision; target schools include inclusive schools.

### D-156 — Indonesian translations of final docs are committed
Accepted · 2026-11-01 · changes the P3-02 docs pipeline
The Indonesian translation of each final doc lives in `docs/pdf/src/<name>.md` and is committed. When a final doc changes, only the changed lines are translated again, then the PDF is rebuilt. `docs/.build/` keeps only generated HTML and stays git-ignored.
Reason: owner's decision; re-translating a whole document for a one-line change was slow.

### D-157 — Plans and prices
Accepted · 2026-11-01 · replaces the tier table in `product-concept.md`; D-025 still applies
Only teachers and schools pay; students and parents are never part of any payment. Prices are per academic year:
- **Uji coba:** 2 weeks with every feature. Afterwards an unpaid account can only view and download its data. There is no permanent free plan and no watermark.
- **Sigrak Guru:** Rp60.000; Rp50.000 when the teacher's school has Sigrak Sekolah.
- **Sigrak Sekolah:** Rp100.000 for 2 accounts, principal and operator, with their portals. Teachers buy Sigrak Guru themselves; a teacher's time no longer moves to the school.
- **Sigrak Binaan:** not sold; the supervisor portal opens free once 5 or more supervised schools have Sigrak Sekolah.
Reason: owner's decision.

### D-158 — Add-on features
Accepted · 2026-11-01
Features outside the core are add-ons at Rp50.000 per year each, switched on by a school that has Sigrak Sekolah: Simulasi TKA, Buku Induk and Dapodik sync (import of the Dapodik Excel export: students, rombel, ekstrakurikuler, staff gaji berkala and kepangkatan), Keuangan and Inventaris kelas, Buku Sekolah, Game kelas (Quiz Battle, Tayangkan, Unduh game), and Rapor. More may follow.
Reason: owner's decision.

### D-159 — Game kelas trial for teachers
Accepted · 2026-11-01 · exception to D-158
A teacher may try Game kelas (Quiz Battle, Tayangkan, Unduh game) for 7 days, once per teacher, even when the school has not switched the add-on on. Every other add-on needs the school. After the 2-week trial, an unpaid teacher can still only view and download (D-157).
Reason: owner's decision; lets teachers see games in class before asking the school to buy the add-on.

### D-160 — Teacher trial is 1 week
Accepted · 2026-11-01 · supersedes the trial length in D-157
The teacher trial lasts 1 week (7 days) with every feature, not 2 weeks. The Game kelas trial (D-159) stays 7 days and can never be repeated.
Reason: owner's decision.

### D-161 — Buku Induk and Dapodik sync held as upcoming
Accepted · 2026-11-01 · narrows D-158 for v1
Buku Induk, Dapodik sync, KGB and kepangkatan history, and ekstrakurikuler records are not in v1. The app may show them as upcoming. The design draft `docs/drafts/buku-induk-dapodik.md` (P4-01) is kept on hold, with its open questions, until the owner restarts it.
Reason: owner's decision.

### D-162 — v1 build order
Accepted · 2026-11-01 · confirms the slice order in `product-concept.md`
The v1 slices are built in the proposed order: foundation, content core, more templates, TKA, Di Kelas, Asesmen, portals, business. Before slice 1, the project is scaffolded and the server is set up (Phase 5). TKA no longer targets the January–March 2027 practice season; it targets the 2028 TKA season.
Reason: owner's decision.

### D-163 — Ziggy as the typed route helper
Superseded by D-411 · Accepted · 2026-11-01 · P5-01 · resolves D-081
The frontend builds URLs with Ziggy (`route()` from `ziggy-js`, strict route-name types from `php artisan ziggy:generate --types-only`). Each root view sends only its own route group: `@routes('app')` or `@routes('exam')` (`config/ziggy.php`), so staff and vendor routes never reach a browser.
Reason: Wayfinder writes the hostname into the built JavaScript (`//app.sigrak.test`), so one build could not serve production and staging (`staging-app.`). Ziggy reads the hosts at request time.

### D-164 — Hostnames come from env keys
Laravel part superseded by D-411 (hostnames from env keys kept) · Accepted · 2026-11-01 · P5-01 · refines D-048
`APP_HOST`, `EXAM_HOST`, and `ADMIN_HOST` set the three hostnames (`config('app.hosts.*')`). Horizon, Telescope, and the Filament panel sit at the root of the admin host; the panel's sign-in page is `/masuk`.
Reason: production and staging use different hostnames on one codebase (D-095).

### D-165 — App time is WIB
Accepted · 2026-11-02 · P5-01 · supersedes D-082
`config/app.php` timezone is `Asia/Jakarta` (WIB) and the MySQL connection's `timezone` is `+07:00`. The app reads, stores, and shows times in WIB. The server OS and PHP CLI stay on UTC; Laravel sets its own timezone.
Reason: owner's decision.

### D-166 — Local development runs in WSL2
Superseded by D-411 (local setup rewritten in R4) · Accepted · 2026-11-02 · owner's choice
Developers on Windows run the app in WSL2 with Ubuntu 24.04, not Laragon. PHP, MySQL, Redis, and Node live inside Ubuntu, and Gotenberg runs in Docker Desktop with WSL integration. The three local hostnames are `app.`, `ujian.`, and `admin.sigrak.localhost`. Steps: `docs/final/local-setup-wsl2.md`.
Reason: Horizon needs `pcntl`/`posix`, which Windows PHP lacks. Ubuntu 24.04 matches the VPS (D-086), so local behaviour stays close to staging and production.

### D-167 — Staff console access by staff role
`staff:create` command superseded by D-411 · Accepted · 2026-11-03 · P5-03a · role catalogue replaced by D-339
`admin` manages everything in the console, including staff accounts. `support` manages regions and schools. `content` gets the template registry when it is built and sees nothing else yet. The first admin on a server is made with `php artisan staff:create <email>`.
Reason: the data model names the three roles but not their reach; this is the smallest split that keeps staff accounts with admins only.

### D-168 — Supervisor assignments have no school scope
Accepted · 2026-11-03 · P5-03a · exception to TEN-1
`supervisor_assignments` has `school_id` but no `BelongsToSchool` scope. A supervisor's rows are read by `user_id` across schools, and only the staff console manages them. `school_memberships` keeps the scope; the one place that reads them before a school is chosen (`ResolveSchoolContext`) uses `withoutSchoolScope()` limited to the user's own rows.
Reason: scoping the supervisor's own access list by a "current school" would hide the schools they supervise.

### D-169 — School directory from the Kemendikdasmen reference site
Accepted · 2026-11-03 · P5-03f · owner's choice
A separate reference table, `school_directory_entries` (NPSN, name, level, address, village, district, region), holds SD and MI from referensi.data.kemendikdasmen.go.id. It starts with Kabupaten Kudus only (`docs/data/schools/kudus.json`, 570 schools). The data is fetched by hand with `scripts/school-directory/fetch.cjs` and loaded with `php artisan school-directory:import <file>`, which is idempotent by NPSN. When staff type an NPSN in the console's school form, empty fields are filled from it. Directory rows are not tenants; a school becomes a tenant only when staff create it.
Reason: there is no official public API (2026-11-03 search), and filling a school from its NPSN saves typing and typos. Kudus is the pilot region (D-018); other regencies can be added with the same script.

### D-170 — Jepara and Pati in the directory; school map for marketing
Accepted · 2026-11-03 · P5-03f · owner's choice · extends D-169
The school directory also holds Kabupaten Jepara (772 schools) and Kabupaten Pati (825). The staff console has a read-only page, Sebaran sekolah (`/sebaran-sekolah`), for admin and support. It lists the directory grouped by district (or regency, or level), shows the number of schools and of customers per group, and filters customers or not-yet-customers. For now a customer is a directory school whose NPSN matches a school created in the console; it moves to "has an active subscription" when billing exists (P5-10).
The page also has: a switch to one summary row per group; an Excel download of the rows as filtered on screen (`app/Exports/SchoolDirectoryExport`, Laravel Excel 4); and a link to Peta sekolah (`/peta-sekolah`), a Leaflet 1.9.4 map (bundled, D-033) of schools with a location from the reference site, coloured by customer or not. Map tiles come from OpenStreetMap in the staff member's browser; staff only, so no school-user traffic reaches OSM. The Sekolah list shows whether each school matches the directory (Cocok, NPSN kosong, Tidak ada di data referensi), and Sebaran sekolah says how many customers lack an NPSN and so are not counted.
Reason: the team wants to see where SIGRAK is already used around Kudus and which schools to approach next.

### D-171 — Game kelas becomes the IFP learning mode
Accepted · 2026-11-04 · P4-02 · owner's choice · extends D-011, D-158
The Game kelas add-on keeps its name. It grows from Quiz Battle, Tayangkan, and Unduh game into a fullscreen IFP mode that plays a lesson sequence from an RPM meeting (goal, prior-knowledge check, manipulative, team practice, exit ticket, reflection). Design: `docs/final/ifp-classroom.md`.
Reason: free IFP game sites are catalogues with no link to TP, RPM, or results; tying play to the lesson is SIGRAK's difference.

### D-172 — Class-level results from Game kelas are kept
Accepted · 2026-11-04 · P4-02 · owner's choice · refines D-011
Every Game kelas session keeps a summary per item, per team, and per TP (correct share, most chosen wrong option, time), with no student data. It feeds "Perlu diulang", AI follow-up suggestions (from TP and wrong-answer pattern only), the Jurnal entry, and Asesmen as formative evidence. The teacher can delete it.
Reason: owner's choice; the teacher needs evidence after the screen closes, and item-level data holds no personal data.

### D-173 — Kode Tayang and phone remote
Accepted · 2026-11-04 · P4-02 · owner's choice
On the shared IFP the teacher does not type a password. The IFP shows a 6-digit code or QR, the teacher confirms it on their phone, and the IFP gets a present-only session (today's Game kelas items only; no students, documents, or settings) that ends from the phone or after a time limit. The paired phone is the remote and the only place the answer key shows. Hostname or path is still open (D-164).
Reason: one panel is shared by several classes; a teacher session left open on it is a risk.

### D-174 — Kartu Jawab, last step
Accepted · 2026-11-04 · P4-02 · owner's choice · reuses the Pindai LJK camera code (D-286)
Per-student responses come only from Kartu Jawab: printed numbered cards with sides A–D, scanned with the teacher's phone camera and mapped to the roster on the phone. Names never show on the IFP. It is built after the class-level loop (D-172) is in use.
Reason: owner's choice; most SD/MI classes have no student devices.

### D-175 — Manipulatives and classroom helpers in Sigrak Guru
Accepted · 2026-11-04 · P4-02 · owner's choice · exception to D-158
IFP manipulatives (blok puluhan, garis bilangan, pita pecahan, jam analog, uang rupiah, bangun datar, diagram data, peta, huruf, hijaiyah, aksara Jawa) and classroom helpers (timer, group maker, turn rotation, name picker, blank board) use no AI and are part of Sigrak Guru. Game templates, the playlist, and the learning loop stay in the Game kelas add-on.
Reason: shows the IFP value to every paying teacher, which helps sell the add-on to schools.

### D-176 — Game template roadmap by learning function
Accepted · 2026-11-04 · P4-02 · owner's choice · amends D-014
The later game list "Drag & Drop, Word Puzzle, Maze, Flashcard" is replaced by learning-function templates: Lomba Tim, Pilah & Kelompokkan, Pasangkan, Urutkan, Papan Petak, Kotak Kejutan, Tiket Keluar, Pemanasan TKA. After Quiz Battle is IFP-ready, the first three are Lomba Tim, Pilah & Kelompokkan, and Pasangkan.
Reason: every template must state what it teaches, not only how it plays.

### D-177 — First Game kelas content packs
Accepted · 2026-11-04 · P4-02 · owner's choice
The first content packs are MI (Al-Qur'an Hadis and Bahasa Arab; Fikih, Akidah Akhlak, and SKI) and Bahasa Jawa with aksara Jawa. The six SD religion packs follow. All are reviewed by Tim Validasi SIGRAK (D-113).
Reason: the benchmarks barely cover MI and local content, and the pilot region is Kudus, Jepara, and Pati.

### D-178 — Game kelas usage report for principal and supervisor
Accepted · 2026-11-04 · P4-02 · owner's choice
The principal and supervisor portals show how often Game kelas runs per class and subject and which TPs were practised. No student data.
Reason: supports supervision and the school's reporting of IFP use.

### D-179 — Reference IFP is the Kemendikdasmen unit
Accepted · 2026-11-04 · P4-02 · owner's choice
Game kelas targets the 75-inch Android 4K multi-touch panel from the Kemendikdasmen digitalisation programme, using its built-in browser. Its Android and WebView versions are checked on a real unit in a pilot school before building.
Reason: almost every SD/MI got this unit in 2025; the exact software version is not published.

### D-180 — Camera and movement activities only when tied to a TP
Accepted · 2026-11-04 · P4-02 · owner's choice
Camera-based and body-movement activities come last and only where the movement is part of the learning and tied to a TP (for example PJOK).
Reason: camera permission and heavy processing are costly; movement as decoration adds no learning.

### D-181 — Weekly offline bundle with the Game kelas core
Accepted · 2026-11-04 · P4-02 · owner's choice · extends D-011
A teacher can download all Game kelas activities for a week as one offline bundle for a USB drive. It ships with the Game kelas core (playlist step), with the same rules as Unduh game: teaching content only, no network calls.
Reason: school connections drop, and the IFP can run without internet.

### D-182 — Invitation links and who invites whom
Accepted · 2026-11-07 · P5-03b · exception to TEN-2
The `invitations` table stores only a SHA-256 hash of the mailed token. A link is valid for 7 days. Sending an invitation again to the same school, email, and role renews the open one with a new token instead of adding a row. In the school app, only the operator invites, and only teachers. Tim SIGRAK invites any role from the staff console, usually the first operator or principal. The data model has no staff inviter, so `invited_by` (users) is nullable and `invited_by_staff_id` (staff_users) records console invitations. Opening a link happens before there is a session or school, so `FindInvitation` looks the invitation up with `withoutSchoolScope()`. The token, compared in constant time, is what authorizes it. An unknown, used, or expired link shows one neutral page. `school_memberships` gets a `public_id`, so the role switch never puts a bigint id in props (DB-11).
Reason: no default passwords (D-010), no stored usable tokens, and a link that reveals nothing about other schools.

### D-183 — School account password and email rules
Accepted · 2026-11-07 · P5-03b
School account passwords need at least 8 characters with letters and numbers. (Staff keep 12 characters, from P5-03a.) Failed sign-ins are counted per email and IP: after 5 failures there is a 1-minute wait. Loose per-IP limits cover sign-in (30/min), reset links (5/min), and invitation acceptance (10/min), because a whole school can share one IP. A reset request gets the same answer whether or not the email exists. The email shown on Akun is read-only, and changing it goes through Tim SIGRAK for now. Accepting an invitation marks the email as verified.
Reason: the email is both the sign-in name and the invitation address, so changing it needs a verified flow that v1 does not have yet.

### D-184 — Supervisor accounts come with the supervisor portal
Accepted · 2026-11-07 · P5-03b · owner's choice
How pengawas/korwil accounts are created is decided and built with the supervisor portal (P5-09). Until then, Penugasan pengawas in the staff console assigns existing user accounts only.
Reason: invitations always name a school role; a supervisor has none, and the portal defines what the account needs.

### D-203 — Official 2025 documents as SD/MI data in `docs/data/regulations/`
Accepted · 2026-11-08 · P4-03 · owner's choice
The eight official documents supplied in `docs/dokumen-resmi/` are moved unchanged to `docs/sources/` under descriptive names, and listed in `docs/sources/README.md`. The JSON files keep the original path in `source.received_as`. Their SD/MI parts (SD, MI, Fase A–C, plus rules shared by all levels) are stored as one JSON file per document in `docs/data/regulations/`. Each file has `status: draft`, source metadata (title, number, year, file, SHA-256), and PDF page references on every item. Tim Validasi SIGRAK checks them before import (D-113). What the final docs need is listed in `docs/drafts/dokumen-resmi-sd-mi.md`. The owner approves those changes before anything in `docs/final/` changes.
Reason: the same draft, source-quoted, page-referenced shape as `docs/data/curriculum/`, kept apart because these are rules and guides rather than CP or allocation rows.

### D-204 — Optional SD content: Bahasa Inggris and IPAS in grades 1–2, Tata Boga
Accepted · 2026-11-08 · P4-03 · owner's choice
Permendikdasmen 13/2025 has no Bahasa Inggris in grades 1–2. SIGRAK keeps the KM-SD-2026-R2 Bahasa Inggris topics for grades 1–2 as content a school can switch on, off by default. IPAS in grades 1–2 (also not in the structure; IPAS starts in grade 3) is optional in the same way. When a school switches either on, it is not a required rapor subject: it carries no rapor grade unless the school chooses to report it. KM-SD-2026-R2 has no IPAS topics for grades 1–2, so they still have to be written. Keterampilan Tata Boga becomes a school-optional muatan lokal. The SD muatan lokal cap of 72 JP per year (64 in grade 6) still applies per school. MI keeps 72–216 JP (KMA 1503/2025).
Reason: schools that teach these keep using them, without making them look compulsory. Resolves C1 and C2 in `docs/drafts/dokumen-resmi-sd-mi.md`.

### D-205 — Rapor v1: ekstrakurikuler row; descriptions from formative highs and lows
Accepted · 2026-11-08 · P4-03 · owner's choice · narrows D-161
(1) The v1 rapor shows ekstrakurikuler per student (activity and qualitative description). Fuller ekstrakurikuler records and the Dapodik sync stay out of v1 (D-161). (2) Formative scores never appear as rapor grades. The competency description per subject is drafted from the highest and lowest TP achievement in the formative results.
Reason: Panduan Pembelajaran dan Asesmen lists ekstrakurikuler among the rapor minimum and asks for the highest and lowest achievement in the description; formative stays out of grades.

### D-206 — Written tests in Fase A are optional
Accepted · 2026-11-08 · P4-03 · owner's choice
For grades 1–2, Bank Soal still offers written items as an option. The guide recommends observation and performance in Fase A, but SIGRAK does not block written tests.
Reason: the guide does not recommend written tests in Fase A, but some schools still use them.

### D-207 — 7 KAIH label "Tidur Cepat"
Accepted · 2026-11-08 · P4-03 · owner's choice
The seventh habit of Gerakan 7 KAIH is labelled "Tidur Cepat". "Tidur tepat waktu" is used only as its explanation.
Reason: Panduan Kokurikuler uses both. The label follows the main text.

### D-208 — KKA runs through kokurikuler
Accepted · 2026-11-08 · P4-03 · owner's choice (confirmed 2026-11-08)
In SIGRAK, Koding dan Kecerdasan Artifisial is delivered through the kokurikuler programme, one of the options in Kepmendikdasmen 127/P/2025. It is not set up as an intrakurikuler subject with its own allocation. The Koding dan KA rows for grades 5–6 in KM-SD-2026-R2 move to kokurikuler as well.
Reason: KKA is an elective with no CP decree yet. Kokurikuler lets a school offer it without a fixed weekly slot.

### D-209 — KSP: free format, with a starter template
Accepted · 2026-11-08 · P4-03 · owner's choice
The KSP format is free (Panduan KSP), so SIGRAK provides a starter KSP template that each school adapts. The template follows the guide's components and five-step cycle, and nothing in it is mandatory.
Reason: gives schools a head start without imposing a uniform format.

### D-210 — The product follows the 2025–2026 rules
Accepted · 2026-11-08 · P4-04 · owner's choice
Every new rule found in P4-04 (`docs/drafts/administration-features.md` §1) is applied to SIGRAK: the rapor has the 12 minimum components of Panduan Pembelajaran dan Asesmen 2025; kokurikuler is assessed on the 8 dimensi profil lulusan (Permendikdasmen 10/2025, 13/2025); ekstrakurikuler with Pramuka or another kepanduan is offered (13/2025 Pasal 22); teacher workload counts JTM under Permendikdasmen 11/2025 and KMA 736/2026; class agreements and positive discipline follow Permendikdasmen 6/2026; teachers reflect at least once a semester; transfers follow Permendikdasmen 3/2025; the UI term for students follows Permendikdasmen 1/2026 ("murid"). KKA stays inside kokurikuler (D-208). The final docs and the glossary are updated in a follow-up task.
Reason: the owner wants the app aligned with the current rules, which every SD/MI is checked against.

### D-211 — New administration features are core; plan mapping set in the console
Accepted · 2026-11-08 · P4-04 · owner's choice · changes D-158
Every feature accepted in P4-04 starts as a core feature. Which features are core and which are add-ons is not fixed in code: Tim SIGRAK sets it per feature in the internal console (admin role), and the app reads that mapping. The D-158 add-on list becomes the starting configuration, changeable the same way.
Reason: the owner wants to decide packaging later, from real use, without a release.

### D-212 — Wali kelas JTM default: 2 for SD, 6 for MI
Accepted · 2026-11-08 · P4-04 · owner's choice
The workload calculation counts wali kelas as 2 JTM in SD (Kepmendikdasmen 221/P/2025) and 6 JTM in MI (KMA 736/2026) by default. A school can change these values and the other extra-duty values.
Reason: the two ministries differ, and regional practice varies.

### D-213 — AI drafts the catatan wali kelas
Accepted · 2026-11-08 · P4-04 · owner's choice
The rapor's catatan wali kelas may be drafted by AI from attendance counts, note types, and per-TP results, under the existing rule that no student name or personal data goes into a prompt (`PromptDataGuard`, D-036). The homeroom teacher edits and approves the draft.
Reason: saves the homeroom teacher time on 20–30 notes per semester, without exposing student data.

### D-214 — Teacher assessment and class features accepted
Accepted · 2026-11-08 · P4-04 · owner's choice
In scope: full 12-component rapor with a Fase A "without numbers" option (H1), kokurikuler assessment per dimensi profil lulusan (A5), remedial and enrichment from per-TP analysis (A1), KKTP per TP (A3), start-of-year diagnostic assessment (A2), semester teacher reflection pre-filled from journals and scores (A4), 7 KAIH tracker with a printable home sheet (A6), item analysis (A7), class agreement and positive-discipline notes (A8), student work portfolio with photos (A10), and effective weeks printed with Prota/Promes (A11).
Reason: these extend the CP → RPM → jurnal → asesmen → rapor chain no competitor covers.

### D-215 — Homeroom features accepted; parent messages as plain WhatsApp links
Accepted · 2026-11-08 · P4-04 · owner's choice
In scope: early absence warning (H2), kenaikan kelas meeting sheet and berita acara (H3), grade 6 graduation with SKL and ijazah data (H4), home visits and light health data (H7, H8), and messages to parents (H6). Parent messages are ready text opened in the teacher's own WhatsApp through a plain `wa.me` link: no WhatsApp API, no links into SIGRAK, and a contact log. A fuller parent channel is later. Health data is sensitive: never sent to AI, visible to the class's teachers, operator, and principal only.
Reason: owner's choice; keeps D-010 (no parent accounts, no public links).

### D-216 — Ekstrakurikuler and Pramuka early in v1
Accepted · 2026-11-08 · P4-04 · owner's choice · narrows D-161, extends D-205
Ekstrakurikuler records (activities, pembina, members, attendance, rapor description), with Pramuka offered by default, are built early in v1 rather than held with Buku Induk. The Dapodik import of ekstrakurikuler members stays with P4-01 (D-161).
Reason: Permendikdasmen 13/2025 makes kepanduan mandatory to offer, and the rapor needs it.

### D-217 — Principal, operator, and supervisor features
Accepted · 2026-11-08 · P4-04 · owner's choice
In scope: supervisi akademik for Pembelajaran Mendalam (K2), bukti dukung kinerja download for Ruang GTK (K3), pembagian tugas with JTM and an SK (K4), budaya sekolah aman with tata tertib, SOP, and an internal incident log but no public channel (K8), complete student transfers with the 14-working-day Dapodik reminder (O2), school inventory (O4), cross-school recap (P2) and Pembelajaran Mendalam mentoring for supervisors (P1). Penyusun KSP and evaluasi KSP (K1, K6) come after v1 and build on the starter template (D-209). Not needed now: teacher and staff attendance (K9), since schools already have it from staffing systems.
Reason: owner's choice.

### D-218 — e-Rapor SD and RDM export after the Asesmen slice
Accepted · 2026-11-08 · P4-04 · owner's choice · updates D-144
The export in the import layout of e-Rapor SD and RDM (Rapor Digital Madrasah) is built right after slice 6 (Asesmen), not left as an open later item.
Reason: removes double entry, the strongest argument for MI.

### D-219 — No BOS/RKAS reports; student savings recap in scope
Accepted · 2026-11-08 · P4-04 · owner's choice
Reports tied to BOS or RKAS are not in the app. A student savings (tabungan) ledger and recap per class and per school is in scope, next to Keuangan kelas: integer rupiah, deposits and withdrawals per student, printable recap.
Reason: ARKAS and e-RKAM own BOS reporting (see also D-025); savings are common in SD/MI and kept by hand today.

### D-220 — Upcoming and later features
Accepted · 2026-11-08 · P4-04 · owner's choice
Shown as upcoming (future features): parent portal, SPP, MBG log, perpustakaan. Later candidates, not shown: kartu pelajar, persuratan, monthly school report (laporan bulanan), accreditation readiness.
Reason: owner's choice; the parent portal would reopen D-010 when it starts.

### D-221 — Owner samples as starting formats for SK and supervision
Accepted · 2026-11-08 · P4-04 · owner's choice
The SK pembagian tugas lampiran and the supervision instrument start from samples the owner supplies (one SD's SK lampiran and the owner's instrument). They are first drafts: the school or Tim SIGRAK adjusts them as rules change, so they are kept as editable templates, not hard-coded.
Reason: matches what schools already use, while staying adjustable.

### D-222 — All 18 teacher supervision instruments in one go
Accepted · 2026-11-08 · P4-12 · owner's choice
The supervision module ships all 18 instruments of `docs/drafts/teacher-supervision-instruments.md` (S-00…S-17, with the PJOK, religion/MI, Bahasa Inggris, and kelas rangkap variants of S-08) together, as editable templates (D-221). The MI version is a first draft and gets a revised version later.
Reason: owner's choice; schools are supervised on the whole set.

### D-223 — Supervision scales and bands
Accepted · 2026-11-08 · P4-12 · owner's choice
Classroom observation (S-08 and variants) uses the 3 Ruang GTK levels: Belum dilakukan, Dilakukan tetapi belum efektif, Dilakukan dan efektif (Perdirjen GTK 7607/2023). Document reviews (S-02…S-06, S-14) use 1–4 with a short descriptor per item. Checklists (S-01, S-15) keep 0/1/2 from the owner's sample. Final value bands follow the sample (91–100 Sangat Baik, 81–90 Baik, 71–80 Cukup, below 71 Kurang), and a school can change them. Items not applicable or not seen are left out of the total.
Reason: the observation scale carries over to Ruang GTK; descriptors make reviews consistent; the bands match local practice.

### D-224 — Only the principal observes; supervisors see school totals
Accepted · 2026-11-08 · P4-12 · owner's choice
Only the principal fills observation and review instruments for a teacher; no tim kinerja or appointed teachers. Peer reflection (S-13) stays as a discussion record without scores. The pengawas sees school-level recaps (S-16) only, never teacher-level results.
Reason: owner's choice; keeps supervision results between the teacher and the principal.

### D-225 — Murid feedback as class totals
Accepted · 2026-11-08 · P4-12 · owner's choice
Murid feedback (S-12) is gathered in class on paper or cards, and the teacher enters only the count per answer for the class. No per-murid answers are stored, since murid are not users (D-010).
Reason: Permendikdasmen 1/2026 asks for murid reflection each semester; class totals meet it without student data.

### D-226 — CP rows in `learning_outcomes`
Accepted · 2026-11-08 · P5-03c · adds a table to the data model's Curriculum section
The CP-only versions (`CP-PABP-BKPDM-020-2026`, `CP-PAI-BA-MADRASAH-9941-2025`) are stored in a new table `learning_outcomes`: `curriculum_version_id`, `subject_id`, `phase`, `code` (unique, `<version>-<subject>-<phase>-<nn>`), `order`, `element` (NULL = the phase summary), `sub_element` nullable, `text`, `extras` JSON (`lead_in`, `element_intro`, `arabic_passages`, `review_notes`, D-039, D-127). Sub-elements printed with no CP in a phase (`no_cp_in_phase`) get no row. Topics keep their own `cp_text`.
Reason: the data model lists these versions for v1 but none of its tables holds CP rows without topics; the RPM wizard needs CP and elements per phase.

### D-227 — Subject catalogue file
Accepted · 2026-11-08 · P5-03c
`docs/data/curriculum/subjects.json` (`status: draft`) is the source of `subjects`: code, name, kind, default teacher, religion, level, and aliases, plus regional local content defaults (Kudus: Bahasa Jawa, 2 JP per week). Other files name subjects by code, name, or alias; matching ignores case, punctuation, and spaces, and an unknown subject makes the file invalid. Codes follow the KM-SD-2026-R2 topic IDs (`PP`, `BIN`, `MTK`, `IPAS`, `PJOK`, `BIG`, `BJW`, `PAI`, `KKA`, `KTB`, `SSD`) and the religion and MI TP/ATP files. Seni dan Budaya is one subject `SB`, and the five codes its topic IDs use (`MUS`, `SM`, `SMU`, `SR`, `SRP`) are aliases. Seni Suara Daerah (`SSD`) is school-optional muatan lokal for SD until the owner decides C5 of `docs/drafts/curriculum-source-check-2026.md`; it is not a region default.
Reason: KM-SD-2026-R2 has no subject code field, and every source names subjects differently.

### D-228 — Subject defaults not covered by D-032
Accepted · 2026-11-08 · P5-03c · extends D-032, D-035, D-208
The MI Kemenag subjects and Bahasa Arab default to a guru mapel, as Pendidikan Agama does for SD. Keterampilan Tata Boga, a muatan lokal (D-204), defaults to a guru mapel like Bahasa Jawa. Koding dan KA has kind `cocurricular` (D-208) and gets no intrakurikuler allocation. `subjects.religion` is set only for the six SD religion subjects; the MI subjects are taken by every MI student, so it stays NULL.
Reason: `subjects.default_teacher` and `religion` are NOT NULL or meaningful for every subject; the operator can still reassign (D-032).

### D-229 — Import rules for `curriculum:import`
Accepted · 2026-11-08 · P5-03c · implements D-020, D-113
Each file is one transaction: an invalid file writes nothing. A version made from several files (KM-SD-2026-R2) records each file's hash and reference data under `meta.files`; its name comes from the file that creates it. Rows are matched by `code` (allocations by version, subject, grade, and learning type) and never deleted; a row missing from a newer file is reported and kept. A new version is `draft`; an import never changes the status of an existing version, whatever the file says. Data mismatches (JP sums, phase vs grade, printed totals, fokus–TP links outside the topic, subject code differences) are listed and do not stop the import unless `--strict` is given. Sources that print only JP per year get 18 effective weeks in semester 1 and the rest in semester 2 (14 in grade 6), as in KM-SD-2026-R2. The muatan lokal limits go to the version's `meta`. The KM-SD `kokurikuler_default` rows (Bahasa Inggris grades 1–2) are not imported, since that is optional content (D-204). Fokus–TP links are synced only when the file has them, so a KM-SD-2026-R2 re-import keeps links a data task added. `legacy_codes` holds `Legacy_ID` and its aliases minus the topic's own code; aliases are a fallback lookup after `topics.code`, and aliases shared by several topics or equal to another topic's code are reported. A topic that runs past its semester's effective weeks (18, or 14 in grade 6 semester 2) is a mismatch.
Reason: repeatable imports that report data issues without losing data or approvals.

### D-230 — A class's subjects
Accepted · 2026-11-08 · P5-03c · implements D-204 and the data model's `region_subjects`/`school_subjects`
A class takes the compulsory subjects with an intrakurikuler allocation for its grade in the level's structure version (`config/curriculum.php`: SD `STRUKTUR-SD-PERMENDIKDASMEN-13-2025`, MI `ALOKASI-MI-KMA-1503-2025`), plus the region's local content unless the school switches it off, plus anything the school switches on (optional content is off by default and outside the rapor unless `in_report`). A school cannot switch off a compulsory subject. A `school_subjects` row for one grade wins over the every-grade row. The SD structure file's `version_code` was changed to the data model's `STRUKTUR-SD-PERMENDIKDASMEN-13-2025`.
Reason: one rule set for P5-03d (default teaching assignments) and later the timetable and rapor.

### D-231 — Seni Suara Daerah is school-optional muatan lokal
Accepted · 2026-11-08 · P5-03c · owner's choice · resolves C5 of `docs/drafts/curriculum-source-check-2026.md`
Seni Suara Daerah (`SSD`, KM-SD-2026-R2) is imported as optional muatan lokal for SD that a school switches on in `school_subjects`; it is off by default and is not a region default. Its CP and JP stay `draft` until Tim Validasi SIGRAK reviews them (D-113).
Reason: owner's choice; the CP is a system draft marked "PERLU VERIFIKASI".

### D-232 — Muatan lokal cap warns, for now
Accepted · 2026-11-08 · P5-03c · owner's choice · provisional · resolves C6 of `docs/drafts/curriculum-source-check-2026.md`
When a school's muatan lokal (Bahasa Jawa, Tata Boga, Seni Suara Daerah, or other local subjects) goes over the SD cap of 72 JP per year (64 in grade 6, D-204), SIGRAK warns and does not block. The owner will revisit this once field practice is clear. The check itself is built with the operator pages that switch subjects on (P5-03d or later).
Reason: owner's choice; practice in schools is not settled yet and may change.

### D-233 — Kode Tayang lives at `/pid` on the app host
Accepted · 2026-11-08 · P4-02 · owner's choice · resolves open question 2 of `docs/final/ifp-classroom.md` (D-164, D-173)
The Kode Tayang page for Game kelas is at the path `/pid` on the app host (`APP_HOST`), not on a `papan.` subdomain and not at `/papan`. The IFP opens it, shows the code or QR, and runs the present-only session there.
Reason: owner's choice; one hostname less to set up and route.

### D-234 — Tata Boga grade 6 semester 2 trimmed to 28 JP at import
Accepted · 2026-11-08 · P5-03c · owner's choice · resolves C4 of `docs/drafts/curriculum-source-check-2026.md`
Keterampilan Tata Boga grade 6 semester 2 (`KM-SD-2026-R2-KTB-K6-04`) has 34 JP over weeks 1–17 in the source, but that semester has 14 effective weeks. SIGRAK trims it to 28 JP (14 weeks × 2 JP, weeks 1–14, 14 JP per fokus) at import, as an explicit correction in `app/Curriculum/Import/SourceOverrides.php` that keeps the source values in the topic's `extras.import_override`. The source file in `docs/data/curriculum/` stays exactly as received. The correction applies only while the source still has 34 JP to week 17.
Reason: owner's choice; the source is kept byte-for-byte (P5-03g) and the topic must fit its semester.

### D-240 — Teaching assignments: no row means no teacher yet
Accepted · 2026-11-09 · P5-03d · implements D-032 and the data model's `teaching_assignments`
`teaching_assignments.teacher_id` stays `NOT NULL`: a class subject without a row has no teacher yet, and the Kelas page lists every subject from `SubjectsForGrade` (D-230) with its row, if any. When a class gets a homeroom teacher, each class-teacher subject without a row goes to that teacher; guru mapel subjects wait for the operator. A new homeroom teacher takes over the rows the previous one held in that class, and rows the operator gave to others stay; removing the homeroom teacher removes the rows they held. Changing a class's grade drops the rows for subjects the new grade does not take. A row for a subject the school later switches off is kept and shown as "Tidak diajarkan lagi" until the operator clears it. Teachers are picked by their teacher membership's `public_id` (DB-11, D-182) and must be active teachers of the school.
Reason: the data model's "the rest wait for the operator" without a nullable teacher column, and no silent loss of the operator's choices.

### D-241 — Academic years and classes in the operator portal
Accepted · 2026-11-09 · P5-03d · applies DB-11 and D-149
`academic_years` and `classes` get a `public_id` (UUIDv7) for URLs: `/tahun-ajaran/{academicYear}/ubah`, `/kelas/{class}`, `/kelas/{class}/guru-mapel`. The model for `classes` is `SchoolClass` (`Class` is reserved in PHP). A year's name follows its start date (`2026/2027`) and is not typed; a year lasts at most 12 months and does not overlap another year of the school; the form suggests the year after the latest one (1 July to 30 June, semester 2 from 1 January). The "current" year is the one that includes today, else the next one, else the latest. A year with classes cannot be deleted; deleting a class removes its assignments. Class names are free text up to 20 characters, unique per year. Only the operator uses these pages for now; principals and teachers get their views with P5-09 and Kelas Saya.
Reason: DB-11 needs public ids for rows in URLs; deriving the name keeps it in step with the dates.

### D-242 — Copy classes into a new academic year
Accepted · 2026-11-09 · P5-03h · owner's choice
When a new academic year is created, the operator can copy the classes of the previous year. Each class name is copied with the grade moved up one (4A becomes 5A). Homeroom teachers and subject teachers are left empty so they are filled in again. Students move later through Kenaikan in the student slice.
Reason: schools keep the same class set from year to year; teachers change, so assignments are chosen again.

### D-243 — Copy classes: grade 6 is not copied
Accepted · 2026-11-09 · P5-03h · owner's choice, applies D-242
Grade 6 classes are not copied (they graduate). Grade 6 in the new year comes from last year's grade 5.
Reason: there is no grade 7 in SD/MI.

### D-244 — Copy classes: optional new grade 1 classes
Accepted · 2026-11-09 · P5-03h · owner's choice, applies D-242
The copy dialog has a checkbox, on by default, to recreate last year's grade 1 classes with the same names (1A, 1B) for the new intake.
Reason: after the move-up there is no grade 1 left, and most schools open the same grade 1 classes each year.

### D-245 — Copy classes: names without a leading grade number
Accepted · 2026-11-09 · P5-03h · owner's choice, applies D-242
Only a name that starts with the class's grade number gets the new number (`4A`, `4 B`, `4-Umar` → `5A`, `5 B`, `5-Umar`). Other names (`Kelas Merah`) keep their name and move up a grade; the operator can rename them. If two copied names would clash in the new year, the later one gets the new grade added (`Kelas Merah 5`), cut to the 20-character limit (D-241).
Reason: free names carry no grade to change; a clash must not stop the whole copy.

### D-246 — Copy classes only into an empty year
Accepted · 2026-11-09 · P5-03h · owner's choice, applies D-242
Copying works only when the target year has no classes; otherwise it is refused and the copy button is hidden. The source is the school's latest year that starts before the target year.
Reason: a second copy would duplicate or mix classes; refusing keeps it safe to retry.

### D-247 — Timetable: breaks and non-lesson rows are recorded
Accepted · 2026-11-09 · P5-03e · owner's choice, refines the data model's `timetable_slots`
A class timetable has lesson rows and non-lesson rows: Istirahat, Upacara, and Kegiatan (with an optional label such as "Senam" or "Literasi"). `timetable_slots` gets `kind` ∈ {`lesson`,`break`,`ceremony`,`activity`} and `label` (nullable); `subject_id` is set only for lessons and `jp` is 0 for other rows (CHECKs). The operator types the start and end time of each row, so a shorter Friday or Saturday is just other times; `period_no` is the row's place in the day, recomputed from the start times, and never typed.
Reason: the owner wants breaks and ceremonies visible in the timetable.

### D-248 — Timetable: teacher clashes are refused
Accepted · 2026-11-09 · P5-03e · owner's choice
Saving a lesson row is refused when its teacher already has a lesson in another class that overlaps it on the same day; the message names the class and the time. Rows of one class may not overlap either. Picking a guru mapel on the Kelas page is refused the same way when it would make a clash. A clash that comes from a homeroom change is shown as a warning on the Jadwal page until the operator fixes it.
Reason: the teacher's timetable feeds RPM scheduling and Jurnal, so it must be right.

### D-249 — Timetable: the teacher follows the class's teaching assignments
Accepted · 2026-11-09 · P5-03e · owner's choice, refines the data model's `timetable_slots.teacher_id`
A lesson row's teacher is the teacher of that subject in that class (`teaching_assignments`, D-240). The table has no `teacher_id` column: the teacher is read through the assignment, so changing a teacher on the Kelas page changes the timetable with it. A subject without a teacher cannot be put on the timetable; a row whose assignment is cleared later stays and shows "Belum ada guru".
Reason: one place to set teachers; a copied column could drift from the assignments.

### D-250 — Timetable: lesson hours must match the allocation
Accepted · 2026-11-09 · P5-03e · owner's choice
A subject's JP per week on the timetable must equal its allocation for the class (`SubjectsForGrade`, D-230). A row that would put a subject over its allocation is refused; the Jadwal page lists each subject's scheduled and allocated JP and calls the timetable complete only when every allocated subject matches. Subjects without an allocation (optional content) have no cap. 1 JP = 35 minutes (data model); the JP of a row is suggested from its length and the operator may change it (1–4).
Reason: the curriculum allocation is binding; the timetable is filled row by row, so "under" can only be shown, not refused.

### D-251 — Timetable: religion lessons run in parallel
Accepted · 2026-11-09 · P5-03e · owner's choice, refines D-248 and D-250
Lessons of different religion subjects (the six Pendidikan Agama subjects) may share the same time in a class, since students split by religion; any other overlap in a class is still refused, and every teacher is still checked for clashes. A religion subject counts towards "complete" only when it has a teacher in that class; a religion without a teacher is shown as not counted.
Reason: all six religions are in the structure at 3 JP, but a class only teaches the religions of its students, at the same hour.

### D-252 — Calendar work is P5-03i; draft timetable is P5-03j
Accepted · 2026-11-09 · P4-13 · owner's choice, reopens P5-03
National holidays, region calendars, school calendar copy and updates, class-level events, effective days, the conflict checker, and the calendar impact preview are task P5-03i, done before P5-04. The draft timetable generator is P5-03j, after P5-03i and in parallel with P5-04. usulan-01's names P5-03h (taken by copy classes) and P5-03e2 are not used.
Reason: follows the P5-03f/g/h pattern; P5-04 (Prota/Promes, RPM scheduling) needs effective days.

### D-253 — National holidays: one central read-only table
`calendar:import-holidays` command superseded by D-411 (one central holiday table kept) · Accepted · 2026-11-09 · P5-03i · owner's choice, refines the data model's `calendars`
`national_holidays` (`date`, `name`, `kind` ∈ {`national_holiday`,`joint_leave`}, `decree`, `academic_year`, `is_provisional`) sits outside `calendars` and is merged into every calendar view, even when a school has no calendar yet. Tim SIGRAK updates it in the console each year when the new SKB is out (usually September); `php artisan calendar:import-holidays <file>` imports a file, idempotent per date. Years not yet covered by an SKB get the fixed-date holidays (1 Jan, 1 May, 1 Jun, 17 Aug, 25 Dec), marked "sementara".
Reason: holidays apply nationally and change once a year; one copy keeps every school's effective days right.

### D-254 — Holiday data is checked against the official SKB online
Accepted · 2026-11-09 · P5-03i · owner's choice, applies D-113 to holiday data
Before import, an agent finds the official SKB 3 Menteri for 2026 and 2027 on government sites (Kemenag, KemenPANRB, Kemnaker) and checks every date, name, and kind in `docs/sources/usulan-01/data/libur-nasional-cuti-bersama.json`, including the unchecked 2027 SKB number. It records the source URLs, the check date, and any differences; Tim Validasi SIGRAK signs off. The data stays `draft` until then.
Reason: the file was copied from the legacy app; an online check is quick, and sign-off keeps the D-113 pattern.

### D-255 — Joint leave is a holiday by default
Accepted · 2026-11-09 · P5-03i · owner's choice
Cuti bersama dates are non-effective days by default. A region or school calendar may mark a single joint-leave date as a school day when the dinas calendar differs.
Reason: most kaldik follow the SKB, but some dinas keep school open on some joint-leave days.

### D-256 — School calendar is copied from the region calendar, with offered updates
Accepted · 2026-11-09 · P5-03i · owner's choice, replaces the data model's "region defaults that a school calendar overrides"
Tim SIGRAK builds region reference calendars from the dinas kaldik. The operator copies one with "Salin dari kalender wilayah" and adds school events. When the region calendar changes later, the operator sees "Terapkan perubahan wilayah" with the list of changes and the impact preview (D-261), and applies or skips them. Teachers only read the calendar, except as in D-257.
Reason: the school owns its calendar but still hears about dinas changes instead of drifting silently.

### D-257 — Region calendars for Kudus, Jepara, and Pati in v1
Accepted · 2026-11-09 · P5-03i · owner's choice, applies D-018 and D-170
2026/2027 region reference calendars for Kabupaten Kudus, Jepara, and Pati are required before the calendar feature ships. Other regencies are added later as data, with no code change.
Reason: all three are in the school directory (D-170) and are the first market.

### D-258 — Calendar events for one class
Accepted · 2026-11-09 · P5-03i · owner's choice
`calendar_events` gets `class_id` (nullable, FK to `classes` of the calendar's school). When set, the event applies only to that class; a `no_lessons` event for a class means no meetings and no effective day for that class, and its meetings shift (teachers get the D-274 preview). The operator may add events for any class or the whole school, a wali kelas only for their own class; guru mapel only read.
Reason: a class trip must not remove lessons from other classes.

### D-259 — Effective days and weeks per class
Accepted · 2026-11-09 · P5-03i · owner's choice
`app/Calendar/EffectiveDays` counts per class: days with a lesson slot in the class timetable, minus national holidays, active joint leave, and `holiday`, `exam`, `school_event`, and `no_lessons` events of the school or the class. Effective weeks = effective days ÷ the class's school days per week; the full value is stored and shown to one decimal. The table has Bulan, Hari sekolah, Libur, Asesmen, Kegiatan, Hari efektif, Minggu efektif, with subtotals for semester 1 and 2 (split at `even_semester_starts_on`) and a year total. It feeds S-01.1, Prota/Promes (A11), completeness targets, RPM readiness, the JP balance, and RPM scheduling.
Reason: timetables differ per class (5 or 6 days); one service gives every role the same numbers.

### D-260 — One conflict checker, rules added per slice
Accepted · 2026-11-09 · P5-03i · owner's choice
`app/Calendar/ConflictChecker` checks every dated item with the same messages. P5-03i covers calendar events and the timetable; supervision schedules and Agenda & Rapat add their rules in P5-09. Refused: an assessment (STS/SAS) on a national holiday or an active joint-leave day. Warning only: an event on a Sunday or outside the class's school days, an event at the same time as a meeting (rapat), supervision on a non-effective day.
Reason: one place for clash rules without holding the calendar back until P5-09.

### D-261 — Calendar change impact preview
Accepted · 2026-11-09 · P5-03i, P5-04 · owner's choice
When the operator or a wali kelas saves an event, or applies region updates, and the change would move RPM meetings, they first see the impact ("12 pertemuan RPM di 6 kelas akan bergeser") and confirm. Nothing is shown when there is no impact. Afterwards teachers get the shift preview with Batalkan (D-274). There is no draft calendar table.
Reason: keeps the legacy app's kaldik calon idea without a second calendar.

### D-262 — Draft timetable generator
Accepted · 2026-11-09 · P5-03j · owner's choice
"Susun draf jadwal" for one class or all classes uses the operator's day frame, the JP allocation (D-230), the teaching assignments, and locked slots. Hard limits (D-248…D-251, locked slots untouched) cannot be changed. Soft preferences are on/off switches per school, without numeric weights: at most 2 consecutive JP per subject per day (3 for PJOK), PJOK before 10.00, Matematika and Bahasa Indonesia early, spread over the week, no split across a break. The output is always a draft with a comparison screen and the reasons for JP that could not be placed; every save passes the D-248…D-251 validator. It runs as a `default` queue job (about 10 s per school), with Acak ulang.
Reason: P5-03e (manual) is done; switches are simpler for operators than weights.

### D-263 — One completeness service for every screen
Accepted · 2026-11-09 · P5-07 (teacher), P5-09 (portals) · owner's choice, merges usulan-01 U-01 and Part B B-01
One domain, `app/Progress/`. Its base, `CompletenessLedger`, produces slot rows (`teacher`, `class`, `subject`, `date`, `item`, `state`) with state ∈ {done, missing, not_due, excused (holiday, `no_lessons`, class event)}. The per-teacher `ProgressReport` and the school report are built only from these rows. Kinds: RPM, Jurnal, Kehadiran (wali kelas only, D-029), Refleksi guru (1 per semester, D-214 A4), Prota / Promes / rencana asesmen (present or not), asesmen diagnostik (wali kelas, start of year), kokurikuler JP (D-277), and untargeted rows shown as "Ada (n entri)" or "Belum ada". Statuses are text plus colour: Lengkap, Belum lengkap: n, Belum dimulai, Tidak berlaku. Only subjects the teacher holds in `teaching_assignments` count (D-240); subjects with no teacher show as information. The supervisor and the console get school totals only (D-224).
Reason: one formula gives the same numbers in every role.

### D-264 — Completeness windows
Accepted · 2026-11-09 · P5-07, P5-09 · owner's choice
Windows: Hari ini, Minggu ini, Semester ini. Hari Ini opens on Minggu ini, Pantau Guru on Semester ini. The principal and the supervisor may also pick a free date range for prints and reports; teachers get the fixed windows only.
Reason: a simple teacher view, while leaders still get report periods.

### D-265 — Weekly completeness snapshots
Accepted · 2026-11-09 · P5-07 · owner's choice
Every Monday at 00.30 WIB a job writes `progress_snapshots` (`school_id`, `teacher_id`, `academic_year_id`, `week_starts_on`, `kind`, `target`, `available`), unique (`teacher_id`, `week_starts_on`, `kind`), for trend charts. Live results are cached per teacher per day in Redis and dropped on source events (journal, meeting, timetable, or calendar change). No progress columns on other tables.
Reason: the principal sees a trend, not only today's number.

### D-266 — "Siapkan besok"
Accepted · 2026-11-09 · P5-07 · owner's choice
On Hari Ini, tomorrow's slots without an RPM meeting show one button that opens the RPM wizard with class, subject, date, and the next ATP topic filled in. Every missing row links to the screen that fixes it.
Reason: turns the completeness list into the next action.

### D-267 — The journal records a meeting's outcome; "terlaksana sebagian"
Accepted · 2026-11-09 · P5-04, P5-07 · owner's choice, refines the data model's `meetings` and `journals`
`journals.status` ∈ {`done`,`partial`,`not_done`} with `not_done_reason`, `not_done_note`, and `unfinished_experiences` (a subset of memahami, mengaplikasi, merefleksi, for `partial`). `meetings.status` ∈ {`planned`,`done`,`partial`,`not_done`} is derived from the meeting's journal and stores no reason. `not_done` shifts later meetings (D-274). `partial` does not shift: the unfinished experiences become a "Lanjutan" block at the top of the next meeting and in Game kelas, and 3 partials in a row for one class and subject trigger the JP balance (D-269). For completeness, `done` and `partial` count as RPM and journal present; `not_done` with a reason counts as a journal and removes the slot from the RPM target.
Reason: one place records the outcome, so nothing is duplicated, and a partial lesson neither repeats the meeting nor hides the gap.

### D-268 — Not-done reasons are required; lost JP recap
Accepted · 2026-11-09 · P5-07, P5-09 · owner's choice
Marking a journal `not_done` needs a reason: Kegiatan sekolah (`school_event`), Guru bertugas di luar (`teacher_duty`), Murid tidak hadir (`students_absent`), Bencana/cuaca (`disaster_or_weather`), Lainnya (`other`, note required). Pantau Guru shows JP lost per reason ("Bulan ini 12 JP hilang karena kegiatan sekolah").
Reason: the recap feeds the review of the calendar and school programme.

### D-269 — One JP balance before SAS (Neraca JP)
Accepted · 2026-11-09 · P5-04, P5-07 · owner's choice, merges U-02 item 3, U-12 item 2, and B-02 item 2
One calculation per class and subject: remaining ATP JP against available slot JP up to the semester's SAS (the calendar's SAS exam event), recomputed after every shift (journal, calendar, timetable, change of the semester-2 start) and after 3 partials in a row. Results: Pas, Kurang n JP, Ada n JP cadangan. When short, one warning with three actions: padatkan or merge meetings (AI section revision), move the topic to the next semester, or accept with a note that appears in the teacher's semester reflection (A4). With a surplus, the app suggests remedial or pengayaan (A1).
Reason: one warning instead of three for the same problem.

### D-270 — RPM readiness per subject
Accepted · 2026-11-09 · P5-04, P5-07 · owner's choice
`app/Content/Readiness/RpmReadiness` per class and subject: Siap (all slots in the next 10 effective days have a meeting), Segera habis (meetings run out within 4–10), Perlu RPM (an empty slot within 3 effective days, or a past slot without RPM, naming the first empty date), and grey Tidak ada jadwal / Belum ada ATP. Shown in Buat (subject card with ATP progress), Hari Ini (yellow and red only), and Pantau Guru (counts). The defaults 10 and 3 are set by Tim SIGRAK in the console; a school operator may override them for the school, not per teacher.
Reason: central defaults, with room for schools with a different rhythm.

### D-271 — Readiness and JP balance Kabar go to teachers only
Accepted · 2026-11-09 · P5-07 · owner's choice
Teachers get a Monday 06.00 WIB summary ("2 mapel perlu RPM, 1 mapel kurang JP") and an immediate Kabar when a subject turns Perlu RPM or its balance turns Kurang, at most once per subject per day, each with an action button. The principal gets no Kabar for these and sees per-teacher counts in Pantau Guru only.
Reason: nudges the teacher without flooding the principal.

### D-272 — Semester-2 RPMs may be drafted early
Accepted · 2026-11-09 · P5-04 · owner's choice, clarifies `content-engine.md` scheduling
Teachers may create semester-2 RPMs at any time. Their meetings are placed only from `academic_years.even_semester_starts_on`, and Buat shows "Dijadwalkan mulai [tanggal]". When the operator changes that date, semester-2 meetings are rescheduled with the D-274 preview, a Kabar, and a `meeting_schedule_history` version.
Reason: teachers plan in the December break without breaking the data rule.

### D-273 — "Pasang ke jadwal" for RPM lepas jadwal
Accepted · 2026-11-09 · P5-04 · owner's choice
An RPM lepas jadwal (`planned_on` NULL) can be placed on one class's timetable from a start date, with the same preview as a shift. From then on it counts in ATP progress, readiness, the JP balance, and completeness.
Reason: a stand-alone RPM can still join the plan later.

### D-274 — RPM shifts are automatic, shown, and undoable; Promes shows plan vs actual
Accepted · 2026-11-09 · P5-04 · owner's choice (Part B Q1)
Every shift (journal, calendar, timetable change) applies automatically and shows "2 pertemuan bergeser: Pertemuan 3 → Kamis 13/11, …" with Batalkan, which restores the previous `meeting_schedule_history` version. The Promes print gets a second view, Realisasi, built from journals: planned week against actual week per topic.
Reason: the reflow stays, but the teacher sees what moved and can undo it.

### D-275 — RPM copy for a parallel class, without AI
Accepted · 2026-11-09 · P5-04 · owner's choice (Part B Q3)
"Pakai untuk kelas lain" copies an RPM to a parallel class of the same grade and subject with no AI call; its meetings are placed on the target class's timetable. Each copy then lives on its own (edits, journals, shifts).
Reason: a guru mapel teaches the same topic to several classes; this saves quota.

### D-276 — Restore curriculum defaults
Accepted · 2026-11-09 · P5-04 · owner's choice
Kurikulum gets "Pulihkan bawaan" per topic and "Reset semua penyesuaian". Only the principal or operator can use them, with confirmation and an audit log. Old `school_topic_changes` stay as history (marked reverted) and are never deleted. Existing RPMs do not change.
Reason: a safe way back without losing history.

### D-277 — Automatic annual kokurikuler JP target
Accepted · 2026-11-09 · P5-04, P5-07 · owner's choice
The school's annual kokurikuler plan takes its JP target from `subject_allocations` (`cocurricular`): SD 216/216/252/252/252/224 for grades 1–6 (Permendikdasmen 13/2025), MI per KMA 1503/2025. The school may adjust it with a note. Completeness counts held kokurikuler JP against it, and kokurikuler taught by a guru mapel becomes that guru mapel's target.
Reason: follows the 2025 structure and the legacy app's guru mapel rule.

### D-278 — Berkas Administrasi: one semester bundle
Accepted · 2026-11-09 · P5-07 (teacher), P5-09 (principal) · owner's choice, merges usulan-01 U-03 and Part B B-10 (Q6)
The feature is named **Berkas Administrasi** ("Paket" stays for Paket Soal TKA and XP-6 packages). Its home is Dokumen Saya; the principal opens it for one teacher from Pantau Guru; Hari Ini shows a shortcut only near the end of a semester. Profiles: Standar SIGRAK (default; S-01 order, plus S-15 for a wali kelas), Format Kudus (24 components for guru kelas, 18 for guru mapel), and a K3 preset on the same builder. Range: current semester, school year, or free dates, for teachers too. Contents: cover, completeness summary sheet (D-263), contents page, a title page per part, and a NIHIL page for an empty part; BK notes are never included. Output: one merged PDF by default, a ZIP of separate PDFs as an option, no DOCX. Files are kept 7 days, then deleted, and reused while the data is unchanged.
Reason: "Berkas" does not clash with Paket Soal TKA, and one builder serves the teacher, the principal, and K3.

### D-279 — Principal downloads a whole school's Berkas
Accepted · 2026-11-09 · P5-09 · owner's choice
The principal can download every teacher's Berkas Administrasi for a semester as one ZIP with one PDF per teacher, built as a job on the `exports` queue.
Reason: one PDF per teacher avoids a single thousand-page file.

### D-280 — PDF merge for Berkas Administrasi only
Accepted · 2026-11-09 · P5-07 · owner's choice, amends D-031 and XP-6
Berkas Administrasi renders each part as its own PDF (also used for the ZIP) and joins them with Gotenberg's merge route; the contents page takes page numbers from each part's page count, so there is no two-pass render. Every other document stays one view → one PDF, no merge.
Reason: the ZIP option already needs per-part PDFs; one code path is simpler than a merge fallback for thick bundles.

### D-281 — Document approval (pengesahan) with a verification code
Accepted · 2026-11-09 · P5-09 · owner's choice (usulan-01 W-2), keeps D-010
RPM, Prota, Promes, rencana asesmen, and Berkas Administrasi can be sent with **Ajukan pengesahan**; the principal approves or returns them with a note in the Validasi queue (apart from the D-019 curriculum flow). Approval stores a SHA-256 `content_hash` of the canonical revision text and a 10-character code. Prints carry QR, code, and "Disahkan melalui SIGRAK, [tanggal]" only while the active revision equals the approved one; otherwise the status is "Berubah setelah disahkan". For a Berkas the one QR sits in the principal's signature column on the summary sheet. `/verifikasi/{code}` and "Periksa kode pengesahan" work only after login, for that school's members and its assigned supervisor; anyone else gets "Kode tidak ditemukan atau Anda tidak berwenang". Only a principal of that school can revoke an approval. The term is "pengesahan dokumen", never "tanda tangan elektronik".
Reason: internal school proof without a public page and without a legal e-signature claim.

### D-282 — Approved revisions are never pruned
Accepted · 2026-11-09 · P5-09 · owner's choice, amends D-153
The daily prune keeps the last 5 revisions per document, but never removes a revision linked to an `approved` `document_approvals` row.
Reason: a verification code must stay checkable after later edits.

### D-283 — Print rules: cover, margin profiles, landscape, NIHIL
Accepted · 2026-11-09 · P5-04 · owner's choice, refines XP-7 and D-031
A shared black-and-white cover for book-type documents and Berkas: no page number; document year by semester (semester 1 = first year of the school year, semester 2 = second year, annual = current year); optional school logo upload, no bundled government logos; the letterhead goes on the first content page after the cover. `school_print_settings.margin_profiles` holds three school-editable profiles in mm: Buku administrasi 15/12/15/25, Dokumen ajar 20/20/20/20, Lembar tunggal 15/15/15/15, plus a duplex option that mirrors left and right margins on even pages. Tables with 9 or more columns print landscape unless the template says otherwise. An empty table gets one full-width "NIHIL" row.
Reason: owner accepted the four usulan-01 U-15 rules and their defaults.

### D-284 — Automatic letterhead from the school profile
Accepted · 2026-11-09 · P5-04 · owner's choice, extends D-031
A school without a letterhead image can press "Buat kop otomatis": SIGRAK composes a PNG from the logo, name, address, and contact in the school profile and saves it as an ordinary, replaceable letterhead. The letterhead stays an image.
Reason: helps schools with no designed kop while keeping the one-image model.

### D-285 — Completion sound and screen notification
Accepted · 2026-11-09 · P5-04 · owner's choice
When an AI generation finishes or fails, an export or Berkas is ready, or an answer-sheet sync finishes, there is always a toast and a Kabar entry; sound only adds to that. Sound is on by default with the Lembut pattern (three Web Audio patterns: Lembut, Lonceng, Tegas; failure sounds different) and plays only while the tab is visible. A screen notification shows only while the tab is hidden; permission is asked at the first generation. Settings live in Akun > Tampilan and are stored on the server per user. Web Push is out of scope.
Reason: information never depends on sound alone, and settings follow the user across devices.

### D-286 — Answer-sheet scanning (Pindai LJK) is core in P5-08
Accepted · 2026-11-09 · P5-08 · owner's choice (usulan-01 W-3), replaces Part B Q5
Pindai LJK is built in the Asesmen slice as its own task. Kartu Jawab (D-174) later reuses its camera and roster-mapping code. The fast score grid (grid cepat) also stays in P5-08.
Reason: summative scores should not wait for the last Game kelas step.

### D-287 — Answer-sheet content and scanned forms
Accepted · 2026-11-09 · P5-08 · owner's choice
The QR holds only the sheet's random `public_id`; the server maps sheet → assessment → student → `layout_version`. Scanned forms: PG (A–D or A–E), PG Kompleks (MCMA), Benar-Salah and PGK Kategori (one B/S row per statement), and Menjodohkan (one bubble row per pair). Isian and Uraian are entered by hand. No AI reads student answers, scanning runs on the device, and sheet images are never uploaded.
Reason: no guessable student data on paper, and every auto-gradable Bank Soal form is covered.

### D-288 — Answer sheet as paper backup for Simulasi TKA, later
Accepted · 2026-11-09 · after P5-08 · owner's choice
The same answer sheet becomes the paper fallback for Simulasi TKA when a school lacks devices, added after Pindai LJK exists. It is not part of P5-06.
Reason: keeps the slice order.

### D-289 — Offline: read-only RPM meetings and the scan queue
Accepted · 2026-11-09 · P5-07, P5-08 · owner's choice (Part B Q9), amends D-016
Besides attendance, journal, and student notes, two things work offline. (1) The Di Kelas cache holds today's and tomorrow's RPM meetings, read-only, text only. (2) Pindai LJK: the assessment data (key, roster, sheet map) is downloaded when the scan page opens online; scan results (answers read and confidence, no images) queue on the phone with `client_uuid`; the teacher can review and confirm offline. Confirmed results reach `scores` only after sync, and a Kabar reports sync done or a conflict. Editing, AI, and everything else stay online-only.
Reason: classrooms often lack signal; the PWA scope otherwise stays small.

### D-290 — Rapor grade from weighted summative components
Accepted · 2026-11-09 · P5-08 · owner's choice, follows D-205
A subject's rapor grade is the weighted mean of the summative lingkup materi average, STS, and SAS: default 50/25/25, set per school in Pengaturan Asesmen, totalling 100%. A component not held is dropped and the other weights are normalised. A formative assessment can never be a component (server check, tested). Fase A without numbers (`numeric_grades = false`) gives descriptions only.
Reason: transparent weights that follow D-205.

### D-291 — Remedial cap
Accepted · 2026-11-09 · P5-08 · owner's choice
A remedial score replaces the lingkup materi score, capped at the KKTP by default; a school may switch to no cap. When the KKTP is not a number, the cap is a school-wide numeric threshold set in Pengaturan Asesmen. The pre-remedial score is kept.
Reason: matches common practice and keeps the history.

### D-292 — Leger: teacher confirmations, principal sign-off locks it
Accepted · 2026-11-09 · P5-08 · owner's choice, merges usulan-01 U-09 and Part B B-08
Each guru mapel confirms their subject's grades, the wali kelas confirms the class leger, then the principal signs off and the leger locks. Rapor prints and exports (including e-Rapor/RDM, D-218) always come from the locked version. Only the principal can unlock, with a required reason that is logged; teachers can ask for an unlock; after unlocking, the leger is confirmed and signed off again. "Cek kesiapan rapor" (12 components per student, with links to fix each gap) warns but does not block: the wali kelas confirms after ticking "tetap lanjutkan".
Reason: teachers own their numbers, the principal owns the final version.

### D-293 — Bank Soal output: per-item data, six derived prints
Accepted · 2026-11-09 · P5-05 · owner's choice
The AI fills only per-item data (type, stem, options, key, explanation, indicator, `kode_tp`, cognitive level, difficulty). Kisi-kisi, naskah, kunci, pembahasan, indikator, and kartu soal are rendered from that data with no extra AI call and follow item edits.
Reason: always consistent, and cheaper on quota.

### D-294 — Item library across Bank Soal documents
Accepted · 2026-11-09 · P5-05, P5-08 · owner's choice (Part B Q4)
`question_items` indexes every Bank Soal item (document, position, type, `kode_tp`, cognitive level, difficulty, last use, stats) and stays in sync with the document content, which remains the source for rendering. The wizard's "Ambil dari soal saya dulu" fills the composition from matching items and asks the AI only for the gap; recently used items are not skipped but marked "pernah dipakai" with date and class. After an assessment, item analysis (A7) writes real difficulty and discrimination back to the item.
Reason: SD item pools are small; a hard skip would force more AI calls.

### D-295 — Daya serap print and Kelompok belajar
Accepted · 2026-11-09 · P5-08 · owner's choice
"Analisis Daya Serap" is a print layout and search alias of Analisis per TP, not a separate page. Kelompok belajar per TP (perlu bimbingan, cukup, siap pengayaan) can be adjusted by the teacher; the next RPM wizard for that subject offers the group counts as kondisi murid, counts only, never names (PromptDataGuard).
Reason: the familiar print stays, and the result feeds the next lesson.

### D-296 — LKPD blocks for grades 1–3
Accepted · 2026-11-09 · P5-05 · owner's choice (Part B Q10)
A fixed set of LKPD blocks drawn by the renderer, as with TKA figures (D-030, no AI images): `trace` (letters, numbers, Arabic letters for MI), `match_lines`, `cut_and_stick`, `colour_by_rule`, `count_pictures` (bundled pictograms), `fill_table`, `short_answer`. The AI picks blocks and fills text and data; the wizard suggests blocks by phase, Fase A first.
Reason: lower-grade worksheets are mostly visual.

### D-297 — Piket: generated groups with rotation, tasks, and absence marks
Accepted · 2026-11-09 · P5-07 · owner's choice, merges usulan-01 U-07 and Part B B-13.1
*Bagi otomatis* splits the class's active students over its school days (5 or 6), balanced by count and by gender (each difference at most 1); optional rotation every 1, 2, or 4 weeks; optional per-student tasks rotating inside the group, with a list the wali kelas can edit. The result is a draft, editable by drag and drop, then saved and printable. Mutasi keluar removes a student from the group; a new student joins the smallest group and the wali kelas gets a Kabar. A student recorded absent today is only marked "tidak hadir" on today's list, and their task passes to another member of the same group: no substitute from another group, no "owed" duty.
Reason: keeps the roster correct without punishing absence.

### D-298 — Piket on the Game kelas idle screen, school's choice
Accepted · 2026-11-09 · P5-07 · owner's choice
Today's piket group and tasks may show on the Game kelas idle screen when the school switches it on (off by default), with first or short names only.
Reason: the school decides what goes on the shared screen.

### D-299 — Class-cash report may be shared by hand; no money reminders
Accepted · 2026-11-09 · P5-07 · owner's choice, applies D-215 (H6)
The wali kelas may share a class-cash transparency report (income including voluntary contributions, expenses, balance) as `wa.me` text or a print, sent by hand from their own WhatsApp whenever they choose; the app never schedules or reminds. There is no collection template and no per-student money message to parents. The shared report shows totals by default; the wali kelas may choose to include per-student detail.
Reason: transparency to the paguyuban without pressure to pay.

### D-300 — Voluntary class contributions (sumbangan sukarela)
Accepted · 2026-11-09 · P5-07 · owner's choice (usulan-01 W-4), within D-158 and D-211
Kelas Saya > Keuangan gets *Sumbangan sukarela*: kinds (`class_contribution_kinds`: name, purpose, optional agreed amount per student, period, optional link to meeting minutes) and receipts per student (`class_contributions`), each receipt automatically one `class_finance_entries` income row. The recap shows the total received, the number of contributors, and "sisa dari kesepakatan" only when an agreed amount is set. The words "tunggakan", "kurang bayar", and "belum lunas" are never used in UI, prints, or `lang/id` (tested). It follows the school's Keuangan switch, and switching it on shows a note that mandatory fees are not allowed in public schools.
Reason: matches how classes collect money, in rule-compliant language, with one cash source.

### D-301 — Student savings follow the student; handover on leaving
Accepted · 2026-11-09 · P5-07, P5-08 · owner's choice, details D-219
The savings book belongs to the student: `savings_entries` (`school_id`, `student_id`, `class_id` at transaction time, `kind` ∈ {`deposit`,`withdrawal`,`closing_withdrawal`}, `amount` bigint > 0, `occurred_on`, `recorded_by`); balance = sum per student per school. When kenaikan is set, the balance moves with the student without a transfer entry, and the old class recap closes with "Saldo dibawa ke kelas [x]". On graduation or mutasi keluar with a balance above 0, the app prepares a berita acara penyerahan tabungan (signed by wali kelas, parent or guardian, and principal) and a closing withdrawal, recorded in `handover_records` (`student_id`, `amount`, `reason` ∈ {`graduation`,`transfer_out`}, `handed_over_on`, `document_id`). Graduation or transfer is not blocked; "Tabungan belum diserahkan" stays in the wali kelas's Kabar until closed. The kenaikan screen shows balance per student and the class total.
Reason: a balance never stays behind in an old class, and handover leaves a paper trail.

### D-302 — Menu name "Kehadiran"
Accepted · 2026-11-09 · P5-07 · owner's choice, changes the `product-concept.md` menu
Di Kelas > Absensi is renamed *Kehadiran* in UI and prints; help search still finds "absensi". Table names stay (`attendance_records`); the URL path follows D-149 (`/kehadiran`).
Reason: matches the rapor term (ketidakhadiran) and the 2025 assessment guide.

### D-303 — Attendance recap per period and early warning
Accepted · 2026-11-09 · P5-07 · owner's choice, details D-215 (H2)
Kehadiran has a recap per week, month, and semester (print and Excel, D-150). The early warning has two triggers, both changeable or switchable off by the school: days without explanation (tanpa keterangan) bring attendance below 90% in a calendar month (sakit and izin are not counted), and 3 consecutive school days absent without explanation. A flag shows on the wali kelas's Hari Ini and to the principal, with a suggested action (call via H6, home visit H7).
Reason: a percentage rule as the owner prefers, plus a consecutive-days rule that catches a sudden drop.

### D-304 — Kenaikan and mutasi are drafts until set
Accepted · 2026-11-09 · P5-08 (kenaikan), P5-09 (mutasi) · owner's choice
Kenaikan (naik, tinggal, lulus) and mutasi (masuk, keluar, pindah rombel) are saved as drafts that can be edited and printed; the kenaikan draft feeds the H3 meeting sheet. Nothing changes (enrolments, piket, savings) until *Tetapkan*. "Tandai semua naik/lulus" works on the draft.
Reason: the decision comes from the dewan guru meeting; a draft avoids moving students by mistake.

### D-305 — Legacy app catalogs: one reviewed import task
Accepted · 2026-11-09 · new data task · owner's choice, applies D-113
One task copies the usulan-01 data files to `docs/data/catalogs/` (`cocurricular-activities.json`, `extracurricular.json`, `class-inventory.json`, `form-options.json` from pilihan-isian), keeping provenance and `status: draft`. Tim Validasi SIGRAK reviews them before seeders read them from `docs/data/`. Only the `sigrak` labels reach the UI; the `legacy` labels stay as reference.
Reason: one review pass, one place for the data, and no slice blocked on it.

### D-306 — Class inventory is the room view of school inventory
Accepted · 2026-11-09 · P5-09 · owner's choice (Part B Q7), refines D-217 (O4)
An inventory item belongs to the school and sits in a room; the wali kelas edits condition and count for their own room. One record, two views. Tim SIGRAK sets in the console whether the room view needs the class add-on (D-158).
Reason: the same item is not typed twice.

### D-307 — Teacher transfer: what moves and what stays
Accepted · 2026-11-09 · P5-09 · owner's choice (Part B Q8)
On Pindah Sekolah the old school keeps attendance, journals, scores, notes, rapor, and a read-only copy of the teacher's documents. The teacher takes copies of their own documents (RPM, Bank Soal, LKPD, games), their AI keys, and their plan. School-specific parts inside a document (letterhead, school name) are replaced on the first export at the new school.
Reason: school data belongs to the school; the teacher's own work goes with them.

### D-308 — Principal supervision (PKKS / supervisi manajerial) in v1
Accepted · 2026-11-09 · P4-08, P5-09 · owner's choice, extends D-221…D-224
The pengawas supervises the principal in v1: a PKKS / supervisi manajerial instrument set filled by the pengawas, plus a Kinerja Kepala Sekolah evidence download (K3 extended to the principal, for Ruang GTK). The instruments are drafted from current rules (principal performance management, Permendikdasmen 26/2025, IA 2024), checked against a local sample if the owner supplies one, and kept as editable templates (D-221). Only the assessed principal and that pengawas see a PKKS result. D-224 still holds for teachers.
Reason: the pengawas portal needs its own supervision duty, and principals need Ruang GTK evidence too.

### D-309 — Pengawas requests sekolah binaan; Tim SIGRAK approves
Accepted · 2026-11-09 · P5-09 · owner's choice, extends D-168 and D-184
A pengawas picks a school (from the NPSN directory or the school list) and requests it as sekolah binaan. Tim SIGRAK approves or rejects in the console, and the principal is notified. Staff can still assign and revoke directly. School data opens only after approval.
Reason: cross-school access stays under Tim SIGRAK's control.

### D-310 — Pusat Tindak Lanjut
Accepted · 2026-11-09 · P5-09 · owner's choice
One follow-up list per role that reads existing records, with no new table: RTL from S-09/S-10, the S-17 programme, pengawas visit follow-ups (P1), PKKS follow-ups, and returned validations, each with status and due date. Teachers see their own, the principal the school's, the pengawas school-level and PKKS items only (D-224).
Reason: follow-ups spread across modules get lost.

### D-311 — Pengingat with read and acted-on status; never "teguran"
Accepted · 2026-11-09 · P5-09 · owner's choice
The word "teguran" is not used. A Pengingat from the principal to a teacher moves Terkirim → Dibaca → Ditindaklanjuti; the teacher marks the last step. The pengawas sends pengingat to the principal, never to teachers. The B-12 limit of one Ingatkan per item per teacher per week applies.
Reason: a supportive tone, while the sender still sees the result.

### D-312 — Suggested scores for S-01 and S-15
Accepted · 2026-11-09 · P5-09 · owner's choice, refines D-222 and D-223
For the S-01 and S-15 checklists, SIGRAK suggests 0 when the data is missing and 1 ("ada, belum diperiksa") when it exists, taken from the completeness service (D-263). The principal raises an item to 2 ("sesuai") or changes it; an item counts toward the total only after the principal confirms it.
Reason: saves the principal's time while the judgment stays with them.

### D-313 — Findings bank per supervision item
Accepted · 2026-11-09 · P5-09 · owner's choice
Each instrument item has ready phrases for strengths, priorities, and RTL, seeded by Tim SIGRAK as editable template data (D-221); a school can add its own. The principal picks a phrase and edits it. No AI.
Reason: faster, more consistent feedback.

### D-314 — Console access stays role-based, with a read-only matrix
Accepted · 2026-11-09 · console · owner's choice, keeps D-167
Staff roles stay fixed in code (admin, support, content). Every new console feature names the roles that may use it, and a read-only "Hak akses" page shows the matrix. An editable permission matrix is rejected.
Reason: a small team; fixed roles are testable and safe.

### D-315 — AI model per purpose set in the console
Accepted · 2026-11-09 · console, with P5-04 · owner's choice, amends D-117
An admin sets the active model and an ordered fallback list per purpose (not per template) in the console. `config/ai.php` holds the starting values, and every change is logged. A test button calls the model with a Tim SIGRAK key, never a teacher's key.
Reason: model names change often; switching should not need a deploy.

### D-316 — Kesehatan Sistem page
Filament and Horizon parts superseded by D-411 (the page's content kept, rebuilt in R2) · Accepted · 2026-11-09 · console, with P5-04 · owner's choice
One Filament page shows queue sizes and failed jobs (Horizon), free disk, generations per day, AI errors per day, and the last backup time. Alerts stay with the server monitoring (`server-monitoring.md`).
Reason: one place for staff to see the system's state.

### D-317 — Curriculum console: compare, publish, roll back, impact, JP audit
Accepted · 2026-11-09 · console · owner's choice, extends D-229
Staff compare a draft curriculum version with the active one, publish it, roll it back to the previous version, and see an impact report (schools and RPMs affected). A JP audit flags RPMs whose JP no longer match the latest ATP; the teacher gets a Kabar and decides. No AI draft from Buku Guru (SIBI licence; books are references only).
Reason: curriculum files change between years, and publishing must be safe and visible.

### D-318 — Read-only Arsip Tahun Ajaran; retention set in the console
Accepted · 2026-11-09 · console, school app · owner's choice
A closed academic year becomes read-only: it can be viewed and downloaded but not changed. Retention per data type is set by an admin in the console, starting from the current values (D-118 usage logs 1 month, D-153 last 5 revisions); every change is logged. Floors the console enforces: rapor, leger, graduation data, and buku induk are never deleted automatically, and supervision and PKKS results are kept at least 5 years.
Reason: older years stay available for accreditation, and storage stays within the 320 GB disk (D-096).

### D-319 — Targeted Kabar from Tim SIGRAK; kecamatan on schools
Accepted · 2026-11-09 · console · owner's choice, extends D-169
A Kabar from Tim SIGRAK targets all schools, a kabupaten, a kecamatan, a level (SD/MI), and/or roles, with a start and end date. `schools` gets a district (kecamatan) column filled from the NPSN directory, so console lists of schools and users filter and group by kabupaten and kecamatan.
Reason: regional notices reach only the people they concern.

### D-320 — Help-request status
Accepted · 2026-11-09 · console · owner's choice
Minta Bantuan requests have the statuses Baru, Diproses, Selesai, visible to the sender. Staff change the status in the console, and the sender gets a Kabar.
Reason: users see that their request is handled.

### D-321 — "Versi baru tersedia" banner
Accepted · 2026-11-09 · P5-07 · owner's choice
After a new release, the app (PWA, including offline Di Kelas) shows "Versi baru tersedia, muat ulang". The offline queue is synced before the reload.
Reason: prevents stale assets and lost offline data after a deploy.

### D-322 — Legacy app features not carried over
Accepted · 2026-11-09 · P4-13 · from the usulan-01 walk-through, consistent with earlier decisions
Not re-adopted from the legacy app: the free generator and Bahan Tayang, SMP–SMA levels, a mandatory AI key at activation, default passwords, browser-screenshot PDFs (html2canvas/html2pdf), the 15-minute idle logout, exam mode (D-026), AI reading student handwriting (D-287), public verification pages (D-010, D-281), and the terms siswa, P5, taraf serap, and teguran. Deferred to a later proposal (usulan-02): an AI draft score for S-04 Telaah RPM and "Cocokkan berkas" (comparing an uploaded PDF with an approval).
Reason: these either conflict with existing decisions or the 2025–2026 rules, or need more testing first.

### D-323 — One Jawa Tengah reference calendar, 6-day version, for Kudus, Pati, and Jepara
Accepted · 2026-11-09 · P5-03i · owner's choice, refines D-254, D-256, and D-257
Kudus, Pati, and Jepara follow the provincial kaldik (Peraturan Kepala Dinas Pendidikan Provinsi Jawa Tengah 400.3/23862/2026, in `docs/sources/`), and their schools use a 6-day week. Tim SIGRAK builds one Jawa Tengah reference calendar from the guide's **6-day** dates, owned by a province-level region; every regency of the province uses it unless that regency gets its own calendar. The 5-day dates are not imported. Where the guide disagrees with itself, the owner's reading applies: Maulid Nabi Muhammad SAW is on 25 August 2026. The guide is the initial data. When the government publishes newer holiday or cuti bersama dates (for 2027 the guide lists estimates), an admin replaces them in the console (D-253). Each school still copies the calendar and adds its own events (D-256). Acceptance check for `EffectiveDays` (D-259), SD/MI with a 6-day week: 254 effective days (134 in semester 1, 120 in semester 2), as in Lampiran XIII.
Reason: the three regencies use the provincial guide with a 6-day week; one calendar is kept once, and schools keep their own context.

### D-324 — PKKS instruments from the rules now, regional variants later
Accepted · 2026-11-09 · P4-08 · owner's choice, refines D-308
The PKKS / supervisi manajerial instruments are drafted from current rules only; no local sample is awaited. They are kept as templates (D-221) that can have a variant per region (for example Kudus, Pati, Jepara) when a local sample or a regional rule differs; a school uses its region's variant, or the default.
Reason: the rules are enough for a first draft, and regional formats can be added as data later.

### D-325 — Answer-sheet layout follows the schools' own format
Accepted · 2026-11-09 · P5-08 · owner's choice, refines D-287
The printed LJK looks like the sheet schools already use: a header with Mata Pelajaran, Kelas, Nama, and Nomor; PG items in two columns of letter boxes (A–D, or A–E when used) that the student crosses out; numbered lines for Isian Singkat and Uraian. SIGRAK adds four corner markers and the QR (D-287). The scanner accepts a cross or a filled box; two marks or a scribbled correction are marked yellow for the teacher to check. The other scanned forms (PG Kompleks, Benar-Salah, Menjodohkan) use the same letter-box style. Isian and Uraian take a per-item score that can be above 1 (partial credit), entered in the score grid.
Reason: students and teachers already know this sheet; SD students need no training for bubbles.

### D-326 — Console AI adapters: OpenAI-compatible and Anthropic; teachers stay on Gemini
Accepted · 2026-11-09 · console, with P5-04 · owner's choice, extends D-116 and D-315, keeps D-023 for teacher keys
Besides Gemini, `app/AI/` gets two adapters: OpenAI-compatible (base URL, key, model; covers OpenAI, OpenRouter, DeepSeek) and Anthropic (Claude models through the Anthropic API). In the console an admin can test a key of any of these providers and pick them as model or fallback per purpose (D-315), with every change logged. Teacher keys stay Gemini only (D-023); teacher keys from other providers are deferred to usulan-02, after every template has been tested per provider. Before a purpose that runs on teachers' generations uses a Tim SIGRAK key from another provider, the owner decides who pays for it.
Reason: more providers for Tim SIGRAK's own work without changing the teacher's free-tier model.

### D-327 — Kudus supervision instruments as a regional variant
Accepted · 2026-11-09 · P4-08, P5-09 · owner's choice, applies D-324, extends D-221…D-223
The owner's Kudus instrument set (`docs/sources/Instrumen_Supervisi_Kudus_Pra_Observasi_Pasca.docx`) becomes the Kudus variant of these instruments; other regions may choose it, and the standard SIGRAK instruments (D-222, D-223) stay the default elsewhere:
- Telaah administrasi pembelajaran (S-01): 24 components for guru kelas, 18 for guru mapel; this is also the Format Kudus profile of Berkas Administrasi (D-278).
- Telaah perencanaan pembelajaran (S-04 and S-07): 20 items, Ya/Tidak.
- Observasi (S-08): 27 items in parts A–F, scored 1–4 with an evidence column.
- Pasca-observasi (S-09): 5 reflection questions, feedback on 5 aspects, and an RTL table.
- Telaah administrasi kepala sekolah: 24 components, filled by the pengawas (D-308, D-328).

Item order and scales stay as in the source (1–5, Ya/Tidak, 1–4), with final score = score ÷ maximum × 100 and the bands 91–100 Sangat Baik, 81–90 Baik, 71–80 Cukup, below 71 Kurang. The maximum is always computed as items × top score: the source's "Skor Maksimal (24)" for guru mapel becomes 90. Labels use SIGRAK terms (RPM for RPP/MA, kokurikuler for P5, jurnal mengajar for agenda harian, kehadiran for absensi), with the content of each item unchanged.
Reason: Kudus schools and supervisors already use these forms; the regional-variant model keeps the national default clean.

### D-328 — Principal administration items without SIGRAK data
Accepted · 2026-11-09 · P5-09 · owner's choice, keeps D-220
In the principal's administration review, items SIGRAK does not produce are scored by hand by the pengawas, and the school may upload an evidence file for each (optional). This covers dokumen pendirian, RKAS, SPJ BOS, surat masuk/keluar, buku klaper, buku induk guru, buku tamu, and similar. SIGRAK builds no RKAS, BOS, or letter module for this (D-220; O3 stays deferred). Items backed by SIGRAK data get a suggested score that the pengawas confirms, as in D-312: kalender pendidikan, KSP, 7 KAIH, supervision documents, school inventory, mutasi, ekstrakurikuler, new intake and graduation.
Reason: the pengawas can review everything on the form without SIGRAK taking on finance or correspondence.

### D-329 — LKPD v1 unchanged; patterns come in waves
Accepted · 2026-11-09 · P4-16 · owner's choice (Q1)
The v1 LKPD template (P5-05) stays as decided: the current output plus the D-296 blocks. Its output schema gains only a `pattern` field, so the pattern library (*Bentuk LKPD*) in `docs/drafts/lkpd-exploration.md` can arrive in later waves without a migration.
Reason: keeps v1 on schedule; the patterns need their own schemas, layouts, and seed data.

### D-330 — LKPD QR codes point straight to the third-party URL
Accepted · 2026-11-09 · P4-16 · owner's choice (Q4), keeps D-010
A `qr_link` block encodes the allowlisted third-party URL itself. There is no public SIGRAK redirect route. A dead link on paper is handled by the stored title and description and the printed no-device fallback task, and by a link checker that warns the teacher in the app.
Reason: no new public route; D-010 stays whole.

### D-331 — Interactive LKPD runs online; a student session is planned
Accepted · 2026-11-09 · P4-16 · owner's choice (Q5), opens a later exception to D-010
Interactive LKPD steps (embeds, H5P, self-check) run online, in the teacher's app and in the IFP present session. A student session for working on a device comes later, with its own design task. It is session-scoped like the exam site (D-027): no student accounts, a code or card per session, no student data beyond the session, and no AI facing students (Gemini terms bar users under 18). Until then, answers come back through paper (Pindai LJK, D-286; Kartu Jawab, D-174) or the teacher's checklist.
Reason: owner's choice; the exam site already shows how a session-scoped student access can stay inside the privacy rules.

### D-332 — LKPD Wave 1: nine patterns
Accepted · 2026-11-09 · P4-16 · owner's choice (Q2)
The first patterns after v1 are Detektif Teks, Peta Cerita, Data Kelasku, Etnomatematika, Misi Petualangan, Tiga Jalur, Tiket Keluar, Kotak Terkunci, and Pikir Komputasional Tanpa Komputer. The Kotak Terkunci code is checked on the teacher's sheet, in the app, or on the IFP (online, D-331).
Reason: owner's choice; adds the escape-room pattern and unplugged computational thinking (strong evidence, KKA through kokurikuler, D-208).

### D-333 — Local context profile per school, seed lists first for Kudus, Jepara, Pati
Accepted · 2026-11-09 · P4-16 · owner's choice (Q3)
A school sets a *Konteks Daerah* profile: local language, foods, crafts, places, festivals, occupations, stories, and themes to avoid. Seed lists start with Kudus, Jepara, and Pati and are reviewed by Tim Validasi SIGRAK (D-113). The AI uses only items from the profile and the seed list, and the teacher confirms them. Items unsuitable for children (for example tobacco) are excluded in the seed data.
Reason: local context has the most consistent research support; the AI must not invent local facts.

### D-334 — Self-hosted H5P player and 3D/AR viewer
Accepted · 2026-11-09 · P4-16 · owner's choice (Q6), within D-033
Wave 3 bundles `h5p-standalone` (MIT, not the GPL H5P PHP library) and Google `model-viewer` (Apache-2.0), with a curated library of CC-BY 3D models and H5P packages on local disk (D-114). No student account and no third party at view time.
Reason: AR and interactive content without building an engine and without sending students to outside services.

### D-335 — LKPD school presets stay inside one school
Accepted · 2026-11-09 · P4-16 · owner's choice (Q7)
A teacher can offer an adapted LKPD to the school library; other teachers of the same school start from it without AI. Sharing across schools is not planned.
Reason: no moderation or licence questions across schools.

### D-336 — All LKPD features are core
Accepted · 2026-11-09 · P4-16 · owner's choice (Q8), under D-211
Every LKPD feature (patterns, blocks, local context, school presets, QR, embeds, interactive steps, and the step that continues in Game kelas) starts as a core Sigrak Guru feature. Game kelas templates stay in the Game kelas add-on (D-158, D-175). The console mapping can still change this (D-211).
Reason: owner's choice; the LKPD is a daily teacher tool.

### D-337 — Third-party embeds only where the licence clearly allows it
Accepted · 2026-11-09 · P4-16 · owner's choice (Q9)
A third-party tool (PhET, GeoGebra, Assemblr EDU, others) is embedded only when its licence clearly allows use inside a paid product like SIGRAK. Otherwise SIGRAK shows a link or QR only (D-330). The licence check is recorded in the embed allowlist.
Reason: PhET and GeoGebra restrict commercial use; Assemblr EDU terms are unverified.

### D-338 — Staff powers fixed in code, scopes editable
Accepted · 2026-11-09 · P4-17 · owner's choice (RQ1), keeps D-314
What each staff role may do stays in code. The admin edits only each staff member's scope: region (province, kabupaten, kecamatan) or a named school list, level (SD/MI), and field (subject group or religion). Scope changes are logged.
Reason: fixed powers are testable and safe; scopes change with the team.

### D-339 — Eleven staff roles, all active
Accepted · 2026-11-09 · P4-17 · owner's choice (RQ2), amends D-167
Staff roles: Pemilik (`owner`), Admin (`admin`), Validator (`validator`), Penyusun Konten (`content`), Kurator Kurikulum (`curriculum`), Support (`support`), Pemasaran (`marketing`), Penjualan (`sales`), Koordinator Wilayah (`regional_lead`), Keuangan (`finance`), Teknis (`engineer`). All are available from the start. A person may hold several roles, each with its own scope (`staff_role_assignments` replaces `staff_users.role`). Prices and AI models move from admin to owner. Powers per role: `docs/drafts/internal-roles.md`. A validator never signs off their own work.
Reason: more content, curated data, and a regional sales network need clear, limited powers.

### D-340 — Payments are confirmed by Keuangan or the owner
Accepted · 2026-11-09 · P4-17 · owner's choice (RQ3)
Penjualan records a payment claim; Keuangan confirms it, or the owner while no one holds the Keuangan role.
Reason: the person who records a payment is not the one who confirms it.

### D-341 — Support may view school data under the school MoU
Accepted · 2026-11-09 · P4-17 · owner's choice (RQ4, refined the same day)
Support can open a school's view read-only without a separate grant, because the MoU signed with each school says Tim SIGRAK support helps the school, including viewing its accounts and data. Religion and health data stay hidden (D-036, D-215). No access log is shown to schools. Tim SIGRAK keeps one internal row per support session (staff member, school, start and end time), not per page view.
Reason: many schools will ask for help; the MoU covers access, and a per-session row is small enough to keep.
### D-342 — Partner programme: teacher communities and resellers
Accepted · 2026-11-09 · P4-17 · owner's choice (RQ5)
Partners (*Mitra*) are teacher communities, including KKG and KKM, and resellers. They get a referral code and a partner report, not a console account. Terms and rewards are designed in a later task.
Reason: owner's choice; partners reach schools in their region.

### D-343 — 2FA with an authenticator app (TOTP)
Fortify part superseded by D-411 (TOTP rule kept) · Accepted · 2026-11-09 · P4-17 · owner's choice (RQ6, refined the same day)
Two-factor sign-in uses a 6-digit code from an authenticator app (TOTP, for example 482 913), built with a mature library (Laravel Fortify), not our own engine. It is required for the Pemilik and Admin roles now and optional for other staff. It can later be offered to every account, teachers included, since teachers already know this flow. There are no recovery codes: a user who loses access asks a SIGRAK admin, who resets the 2FA so the user can enrol the authenticator again. Every reset is logged.
Reason: familiar to teachers, standard, and simple to support.
### D-344 — Peta Asesmen is one curated dataset
Accepted · 2026-11-09 · P4-18 · owner's choice (AQ1)
The assessment taxonomy (domains, purposes, methods, media, scoring, uses) lives in `docs/data/assessment/` with `status: draft` until Tim Validasi review, plus `docs/drafts/assessment-landscape.md`. The owner's MAP-01…MAP-08 codes are kept as section references, not separate documents. Every instrument carries its tags.
Reason: one source; tags let one instrument serve several purposes.

### D-345 — Assessment landscape design is its own task
Accepted · 2026-11-09 · P4-18 · owner's choice (AQ2)
The assessment landscape gets its own design task (P4-19), separate from P4-06 (assessment and rapor extensions). The two link where they meet (diagnostic, item analysis, rapor).
Reason: owner's choice; the landscape is wider than the rapor extensions.

### D-346 — New assessment instrument templates
Accepted · 2026-11-09 · P4-18 · owner's choice (AQ3), follows D-024
New templates, one per kind: Rubrik Kinerja (practice, demonstration, project, product, MI ibadah practice), Observasi DPL (behaviour indicators per dimensi profil lulusan, observed several times, shown as trends), Cek Kesiapan Awal (grade 1 and new students; result is a profile, not a score), Akomodasi Murid (per-student accommodations), and self and peer assessment cards.
Reason: covers what written tests cannot measure.

### D-347 — Assessment AI without student data; names read on the device
Accepted · 2026-11-09 · P4-18 · owner's choice (AQ4, refined the same day), keeps D-023
Teacher-side AI makes instruments, tags misconceptions, and drafts feedback from class patterns. Student names on paper are read by text recognition on the teacher's device and matched to the roster there, so the teacher need not check names by hand. Multiple-choice answers are read by OMR on SIGRAK's own server (Pindai LJK, D-286). The text of an essay answer, without any student data, may be sent to Google AI for scoring help, and the teacher decides the score. Reading handwriting and voice with AI comes later. No student personal data goes to an AI provider (D-023).
Reason: saves teachers' checking time while staying inside the Gemini terms and UU PDP.
### D-348 — GPK is a teacher assignment
Accepted · 2026-11-09 · P4-18 · owner's choice (AQ5)
A guru pendamping khusus is a teacher assigned to certain students, not a new school role. School roles stay teacher, principal, operator, supervisor.
Reason: keeps school roles simple.

### D-349 — Observation and rubric entry works offline
Accepted · 2026-11-09 · P4-18 · owner's choice (AQ6), amends D-016
Observation and rubric results are entered on the phone in Di Kelas offline and sync by `client_uuid`, like attendance.
Reason: practice and observation often happen outside the classroom without signal.

### D-350 — Sensitive assessment results follow the health-data rule
Accepted · 2026-11-09 · P4-18 · owner's choice (AQ7), applies D-215
Social-emotional, special-needs, and interest-or-talent results are visible to the class's teachers (and the assigned GPK), the operator, and the principal only, never sent to AI, and never shown as permanent labels or diagnoses. Supervisors see class or school totals only.
Reason: children's sensitive data and the risk of labelling.

### D-351 — Assessment Wave A scope
Accepted · 2026-11-09 · P4-18 · owner's choice (AQ8)
Wave A: Peta Asesmen data v1 (literacy, numeracy, DPL, readiness domains; purposes; methods), tags on Bank Soal and LKPD, Rubrik Kinerja, Observasi DPL with phone entry, Cek Kesiapan Awal, and misconception tags on distractors. P5-08 (Asesmen v1) is unchanged.
Reason: paper-first, low risk, builds on v1.

### D-352 — SIGRAK's position: grounded in policy, free to innovate
Accepted · 2026-11-09 · P4-21 · owner's choice (PQ1)
SIGRAK's position is *Berpijak pada kebijakan, leluasa berinovasi*. National standards fix the what and the limits (outcomes, structure, minimum document content, child protection). The school and the teacher choose the how. SIGRAK gives them tools for new ways of learning, and every innovation can show which national element it serves (`docs/drafts/policy-innovation-layers.md` §1–§3).
Reason: the 2025–2026 rules lock outcomes and structure, not methods; aligning with them makes innovation applicable and accountable.

### D-353 — Rule strength decides how the app reacts
Accepted · 2026-11-09 · P4-21 · owner's choice (PQ2), extends the `force` tags of D-203
Every rule carries a strength: `mandatory`, `minimum`, `maximum`, `recommended`, `not_recommended`, `example`, `school_discretion`, `teacher_discretion`, `free`. The app blocks only clear L1/L2 mandatory rules, warns below a minimum or above a maximum (as D-232), shows a hint for recommended and not recommended (as D-206), and leaves the rest free. Defaults that are only examples are labelled "Contoh". Layers L0–L6 follow §2 of the P4-21 draft.
Reason: a guardrail, not a gate; schools that innovate are never stopped.

### D-354 — Regulations and rule sets are versioned data
Accepted · 2026-11-09 · P4-21 · owner's choice (PQ3), extends D-229 and D-317
Target model: `regulations` (legal documents with issue, promulgation, and effective dates, status, verification level), `regulation_relations` (amends, revokes, implements, references), `rule_sets` (a versioned package per domain with `applies_from_school_year`, level and region scope, transition, supersedes), and `rules` (key, strength, value, source reference). `curriculum_versions` becomes the curriculum kind of rule set by adding columns. The policy in force is resolved from school year, level, and region. A document stores the rule-set codes it was made under and never changes silently. Rules published mid-year apply from the next school year unless the regulation says otherwise.
Reason: rules change every year; schools and documents must stay traceable.

### D-355 — Minimal versioning before P5-04
Accepted · 2026-11-09 · P4-21 · owner's choice (PQ4)
Before P5-04 (content core): `curriculum_versions` gets `effective_on`, `applies_from_school_year`, and `supersedes_id`; a policy-profile resolver replaces the `config/curriculum.php` `allocation_versions` pointer (D-230 behaviour unchanged); the Profil Jenjang data (D-356) exists. The full `regulations` and `rules` tables, the console for every domain, and Kabar Regulasi come with P5-09 or their own slice.
Reason: an RPM must record its rule set from the first one made.

### D-356 — Profil Jenjang: SD and MI as data over one core
Accepted · 2026-11-09 · P4-21 · owner's choice (PQ5)
One codebase with a shared core. Each level (`sd`, `mi`) has a versioned Profil Jenjang record: ministry, rule-set codes per domain, character frameworks on (MI adds KBC), RPM extra fields, rapor export target (e-Rapor or RDM), wali kelas JTM defaults (D-212), external assessments. Code reads the profile and never branches on `level == mi`. New levels become new profiles.
Reason: SD and MI share the national standards and differ in a few domains; data keeps that cheap and safe.

### D-357 — Master taxonomy
Accepted · 2026-11-09 · P4-21 · owner's choice (PQ6)
One master taxonomy in `docs/data/taxonomy/` (`status: draft` until Tim Validasi review, D-113) with facets A Policy, B Curriculum structure, C Profile and character, D Learning, E Assessment (Peta Asesmen, D-344), F Content, G Context, H Administration. Each node has a stable code, Indonesian label, parent, level scope, source, strength, status, and version, plus crosswalks between versions (e.g. Profil Pelajar Pancasila → 8 DPL, P5 → kokurikuler). Closed lists only where a rule fixes them; schools may add local items to open lists. Seed data is task P4-22; it joins the legacy app catalogs (P4-15) instead of duplicating them.
Reason: one name and code per concept lets features tag content and show which standard an innovation serves.

### D-358 — Dasar Kebijakan panel and Cek Keselarasan
Accepted · 2026-11-09 · P4-21 · owner's choice (PQ7)
Every document shows a short Dasar Kebijakan panel (CP, TP, DPL, principles, regulation and rule-set version), read from its taxonomy tags. One checker, Cek Keselarasan, returns block, warning, and hint lines by rule strength (D-353) on save and in principal and supervisor review; it never rewrites the teacher's work. Both start with the RPM in P5-04 and grow with each slice.
Reason: makes innovation accountable without slowing teachers.

### D-359 — KMA 512/2026 is the KBC source
Accepted · 2026-11-09 · P4-21 · owner's choice (PQ8), updates the source of D-126
Keputusan Menteri Agama No. 512 Tahun 2026 (Pedoman Kurikulum Berbasis Cinta, set 31 March 2026, in force on that date; official PDF supplied by the owner, `docs/sources/KMA_No_512_Tahun_2026_Pedoman_Kurikulum_Berbasis_Cinta.pdf`) replaces SK Dirjen Pendis 6077/2025 as the KBC source. It keeps Panca Cinta (cinta Tuhan, cinta diri dan sesama manusia, cinta lingkungan, cinta ilmu, cinta tanah air) and adds six nilai dasar (spiritual, personal, sosial, ekologis, kebangsaan, intelektual), six principles, 12 suggested methods, 10 assessment instruments, and three levels of practice (merintis, berkembang, mekar). KBC is not a subject; results are reported through Akhlak or Budi Pekerti and the attitude notes, never as labels or rankings. D-126 stays as it is (MI only). The KMA also covers religion teachers in general schools, SD included; whether SIGRAK offers KBC fields to SD religion teachers is an open question (`docs/drafts/open-questions.md`).
Reason: the official KMA supersedes the Dirjen guide; the SD scope needs the owner's call.

### D-360 — The repository drops the legacy brand
Accepted · 2026-11-09 · owner's choice
Current files no longer name the owner's previous app. English text says "the legacy app"; Indonesian text says "aplikasi lama"; curriculum data notes say "SIGRAK". Files with the old name were renamed (e.g. `docs/drafts/legacy-upgrade-01.md`, `app/Curriculum/Import/Formats/KmSdTopics.php`). As an exception to "kept as received", owner sources in `docs/sources/` may be renamed and edited for the brand only; the old functionality PDF is kept under a new name with its content unchanged. Git history is not rewritten. Decision entries before this one keep their meaning; their wording was updated in place for the brand only.
Reason: the owner wants the repository focused on the new brand.

### D-361 — Developer handbook
Accepted · 2026-11-09 · owner's choice
`docs/final/developer-handbook.md` tells the whole SIGRAK process end to end for developers (position, users, policy layers, the flow from school setup to rapor and portals, architecture, data, AI, exports, operations, way of working, decision map, glossary), marking what is built and what is still design. Its Indonesian PDF, `docs/pdf/developer-handbook.pdf`, is the one complete reading for a new developer. Update it when a phase ends or a major decision changes the flow.
Reason: the owner wants one complete reading for developers.

### D-362 — Research digest
Accepted · 2026-11-09 · owner's choice
`docs/final/research-digest.md` (with its Indonesian PDF) collects every research finding so far: regulations, field and journal studies, benchmarks, technical research, with source, date checked, verification level, implication, and related decisions. Before new research, check it; after research, add the findings to it.
Reason: avoid repeating research across sessions.

### D-363 — One SIGRAK curriculum format
Accepted · 2026-11-09 · P4-28 · owner's choice (interview 2026-11-09), supersedes "one version per CP set" of D-139/D-145 for topics
All topics, TP, ATP, and fokus use the D-140 shape in SIGRAK files, one version per level and year: `SIGRAK-SD-2026-R1` (`sigrak-sd-2026-r1-umum.json`, `sigrak-sd-2026-r1-agama.json`) and `SIGRAK-MI-2026-R1` (`sigrak-mi-2026-r1.json`). Codes: topic `SIGRAK-SD-2026-R1-PP-K1-01`, TP `…-TP01`, fokus `…-FM01`. Official CP versions and structure versions stay separate. The importer reads only the SIGRAK format and refuses the legacy app format. Earlier decision entries and archived drafts keep old version codes as history; active docs, code, and data use the new names.
Reason: one curriculum view curated by SIGRAK, with nothing that looks like the legacy app.

### D-364 — Curation per subject
Accepted · 2026-11-09 · P4-28 · owner's choice
Each subject in a SIGRAK file has `curation.status` ∈ {`converted`, `in_review`, `curated`} with `since`, `reviewed_by`, `reviewed_on`, and `note`; the import keeps it in the version's file meta. Only `curated` subjects are active for teachers (enforced from P5-04). Checklist: CP matches the official decree; TP cover the CP; ATP order and JP match Permendikdasmen 13/2025 or KMA 1503/2025; fokus linked to TP; known issues closed; references recorded. Tasks P4-29…P4-31.
Reason: subjects can go live one by one as they are checked, instead of waiting for the whole dataset.

### D-365 — Old codes only in a crosswalk
Accepted · 2026-11-09 · P4-28 · owner's choice
`docs/data/curriculum/crosswalk-legacy-2026.json` maps old topic, TP, and fokus codes (legacy IDs, aliases, earlier draft codes) to SIGRAK codes, with retired IDs. It is for the team and never imported. A forward-only migration drops `topics.legacy_codes` and renames `topics.audit` to `curation_notes` (D-085).
Reason: old codes stay traceable without leaking into the product.

### D-366 — SD allocation only from the official structure
Accepted · 2026-11-09 · P4-28 · owner's choice, refines D-234
The legacy SD allocation file is removed; `subject_allocations` for SD come only from Permendikdasmen 13/2025. Semester JP targets the topics are checked against live in the SIGRAK files (`subjects[].allocations`); weekly distribution stays a default until the school calendar computes it (P5-03i). The D-234 Tata Boga trim is applied in the data, and `SourceOverrides` is empty (mechanism kept).
Reason: one source of truth for allocation, and data fixes live in the data.

### D-367 — SIGRAK catalogs
Accepted · 2026-11-09 · P4-15 · owner's choice, refines D-305
The usulan-01 catalogs are curated into `docs/data/catalogs/` (`cocurricular-themes.json`, `extracurriculars.json`, `class-inventory.json`, `form-options.json`, `admin-document-components.json`) with English keys, Indonesian labels, `SIGRAK-KAT-…` codes, `source_ref`, and `status: draft` (D-113). Print/progress rules and holidays are not catalogs (D-280…D-283, D-263, P5-03i).
Reason: one reviewed place for the option lists, under SIGRAK names.

### D-368 — KBC fields for SD are off by default, admin can switch them on
Accepted · 2026-11-10 · owner's choice, answers the open question of D-359
SD religion teachers do not see the KBC fields (Tema KBC, Materi Insersi, nilai dasar) by default. A SIGRAK admin can switch them on when needed, as a Profil Jenjang (D-356) or console setting. D-126 stays: KBC fields for every MI subject.
Reason: KMA 512/2026 covers SD religion teachers, but SD schools follow Kemendikdasmen; keep it optional.

### D-369 — Answer sheets are read in the teacher's browser; only results go to the server
Accepted · 2026-11-10 · owner's choice, confirms D-287 and D-289, replaces the "OMR on SIGRAK's own server" wording of D-347
Pindai LJK reads the bubbles in the browser on the teacher's phone with a JavaScript OMR library. Only the answers read and their confidence go to the server; sheet photos are not uploaded. The offline queue of D-289 stays.
Reason: saves server resources, and mature OMR engines exist for JavaScript (and PHP).

### D-370 — Reading essay and handwritten answers on the phone
Accepted · 2026-11-10 · owner's choice, extends D-347; built after Pindai LJK in P5-08
The teacher's phone reads handwritten answers (Uraian, Isian) into text. The teacher sees the photo and the text side by side and corrects misread text; the photo never leaves the phone. Only the answer text, without the student's name, goes to the AI with the key or rubric, tagged with a code of **nomor absen + nomor soal** (e.g. `12-3`). The AI suggests a score and feedback; the teacher decides the score (D-347). SIGRAK maps the code back to the student in that class, so the teacher knows whose answer it is when checking again. The absence number is printed on the sheet. Built as a follow-up task after Pindai LJK, once the text-recognition engine has been tested on samples of SD handwriting.
Reason: saves teachers' checking time while keeping photos and names of children off AI services.

### D-371 — TKA results: four levels shown, official category and predicate stored
Accepted · 2026-11-10 · owner's choice, completes D-041 and D-120
Teachers and students see four levels: Istimewa, Baik, Memadai, Kurang. Data and exports store the official category (Baik, Memadai, Kurang) plus the Istimewa predicate for scores of 95,00 or more (Kepmendikdasmen 56/2026), so they match the SHTKA. The scale is 0–100. Level texts: Istimewa, the top predicate; Baik, good command of the tested competencies; Memadai, basic command with material to improve; Kurang, needs further improvement. SIGRAK results are practice results; the UI notes that official TKA results (SHTKA) complement and validate rapor scores in jalur prestasi and SPMB. `exam_results` stores category and predicate separately.
Reason: the owner's four-level view, kept consistent with the 2026 decree.

### D-372 — P4-13 closed
Accepted · 2026-11-10 · owner's confirmation
The legacy app upgrade decisions (P4-13, D-252…D-328) are done. Applying them to the final docs stays in the docs consolidation task.
Reason: owner confirmed.

### D-377 — A province-level region has no regency
Accepted · 2026-11-11 · P5-03i · implements D-323
`regions.regency` is nullable; a row with only `province` is the province-level region that owns the province's reference calendar (Jawa Tengah, D-323). Uniqueness holds through a generated `regency_key` (`coalesce(regency, '')`). A school's region is always a regency; a school copies its regency's calendar, else its province's. Region calendars and school calendars share `calendars` as two models (`RegionCalendar`, `SchoolCalendar`), so the school scope never sees region rows.
Reason: D-323 needs a calendar owned by a province, and the data model ties calendars to regions.

### D-378 — Profil Jenjang lives in versioned data files; the resolver picks rule sets per school year
Accepted · 2026-11-11 · P5-03k, P5-03l · implements D-355 and D-356
The Profil Jenjang is `docs/data/profiles/<level>.json`, read by `App\Curriculum\Policy\LevelProfiles`; each file holds versions with `applies_from_school_year`. A database table and console editing come with the full rule-set model (P5-09). `curriculum:import` copies each rule set's `effective_on`, `applies_from_school_year`, and predecessor onto `curriculum_versions`. `PolicyProfileResolver` picks, per domain, the listed version that is not retired and has started by the school year (a province entry beats a national one); when none has started it uses the earliest listed one; results are cached per school year and refreshed by every import. `config/curriculum.php` no longer has `allocation_versions`.
Reason: data first, with no second source to drift; a table can come once the console edits profiles.

### D-379 — STS and SAS days are not effective days
Accepted · 2026-11-11 · P5-03i · owner's choice, confirms D-259
Days of an STS or SAS (`exam` events) count as non-effective days, as D-259 says, even where a provincial kaldik counts assessment weeks as effective. The Jawa Tengah reference calendar keeps its SAS windows as notes; a school enters its own STS and SAS dates, and its effective days drop accordingly.
Reason: no lessons run on assessment days, so they cannot hold RPM meetings.

### D-380 — One school calendar, kept by the operator; others propose changes
Accepted · 2026-11-11 · P5-03i · owner's choice, replaces the wali kelas edits of D-258
Each school has one calendar of its own. Only the operator changes it directly. Wali kelas, guru mapel, and the principal propose a new event, a change, or a deletion (with an optional reason); the operator approves or rejects with an optional note. A proposal is checked by the same rules when sent and again when approved (ConflictChecker, the school year, the class); the D-261 impact preview runs at approval. Class events (`calendar_events.class_id`, D-258) stay.
Reason: one owner keeps the calendar consistent; teachers still bring their class plans in.

### D-381 — Saving a draft timetable replaces the unlocked rows
Accepted · 2026-11-11 · P5-03j · owner's confirmation of D-262
Saving a draft replaces every unlocked row of each class in the draft, after a confirm dialog; locked rows stay.
Reason: as built in P5-03j; the owner confirmed it.

### D-382 — Standard words instead of "absensi"
Accepted · 2026-11-11 · owner's choice, extends D-302 and LOC-35
UI text never uses "absensi". It uses standard Indonesian words such as kehadiran, ketidakhadiran, and hadir. The banned-words test covers it; help search may still find the old word.
Reason: the owner prefers standard spelling (ejaan baku).

### D-383 — SD says "guru kelas", MI says "wali kelas"
Accepted · 2026-11-11 · owner's choice · follows Permendikdasmen 6/2026 Pasal 18(3)
The teacher who holds one class is called *guru kelas* in SD and *wali kelas* in MI, in the UI, prints, and help. The term comes from the Profil Jenjang (`homeroom_teacher_term`, D-356), so code never checks the level. Code, tables, and roles keep the English `homeroom` names; the JTM default of D-212 is unchanged. Docs and decisions written before this keep "wali kelas" as the general term; for SD read it as "guru kelas".
Reason: Permendikdasmen 6/2026 Pasal 18(3) gives SD class duties to the guru kelas and names wali kelas only for SMP/SMA/SMK; madrasah practice keeps wali kelas.

### D-384 — File names in the principal's school-wide Berkas ZIP
Accepted · 2026-11-11 · owner's choice · settles D-279 against XP-33
Each PDF in the ZIP is named by a running number and the teacher's assignment, never the teacher's name: `03-guru-kelas-4a.pdf`, `07-guru-mapel-pjok.pdf` (the D-383 term for the level). The ZIP holds `daftar-isi.pdf`, which lists number, assignment, and teacher name. XP-33 stays without exception.
Reason: the principal can tell the files apart without teacher names in file names.

### D-385 — Pusat Tindak Lanjut for teachers sits in Hari Ini
Accepted · 2026-11-11 · owner's choice · confirms the P4-24 placement of D-310
The teacher's own Pusat Tindak Lanjut is in the Hari Ini menu, next to Siapkan besok.
Reason: follow-ups are daily work, seen every time the app opens.

### D-386 — Ekstrakurikuler and Tabungan in Kelas Saya, Arsip Tahun Ajaran in Tahun Ajaran
Accepted · 2026-11-11 · owner's choice · confirms the P4-24 placements of D-216, D-219, D-301, D-318
Ekstrakurikuler and Tabungan stay in Kelas Saya (Tabungan inside Keuangan, which a school may turn off). Arsip Tahun Ajaran stays inside the operator's Tahun Ajaran menu.
Reason: the owner accepted the placements written in the final docs.

### D-387 — SD Bahasa Inggris: compulsory in grades 3–6, optional in grades 1–2
Superseded by D-410 · Accepted · 2026-11-11 · owner's choice · confirms D-204 and the Permendikdasmen 13/2025 tables
For SD, Bahasa Inggris is compulsory in grades 3–6 and optional in grades 1–2 (a school may leave it off), from 2026/2027 on, as the 13/2025 structure tables show. The 2027/2028 date in Permendikbudristek 12/2024 Pasal 33 does not make 2026/2027 a different rule set for SIGRAK. The owner also confirmed D-383 ("guru kelas" in SD) after Kepmendikdasmen 17/2026 Tabel 3.5 was found to name "Guru Kelas atau Wali Kelas" for PAUD/SD.
Reason: the structure tables are the rule schools follow; one label for every year avoids a confusing change.

### D-388 — Total overhaul: AdonisJS 7 modular monolith
Node 24 superseded by D-412 (Node 26 LTS) · Accepted · 2026-11-27 · R0 · owner's choice · supersedes the Laravel stack (D-028 engines, D-074 Pest, D-094 exam client) and P5-01
The app is rebuilt on **AdonisJS 7** (Node 24 LTS, TypeScript strict) as a **modular monolith**: one repository, one image, process roles `web` (`app.` + `admin.`), `exam` (`ujian.`), `worker-ai`, `worker-exports`, `worker-default`, `scheduler`. Queues on **BullMQ** (Redis); server-sent events through **Transmit** for AI progress and chatbot streaming. Tests in **Japa**. NestJS is dropped (no mobile app, no public API). Product rules in `docs/final/` (product, content engine, data model, AI layer, design) stay; only the stack changes.
Reason: one language from server to browser, strong conventions for a monolith with Inertia, cheaper realtime and queues than the Laravel setup.

### D-389 — Frontend: React 19 + Inertia, no SSR for the app
Accepted · 2026-11-27 · R0 · owner's choice · supersedes D-008, D-075, D-076
**React 19 + Inertia** (AdonisJS adapter), React Compiler, TypeScript strict. The app has **no SSR**; public pages (login, privacy, terms, contact, `/panduan`) are server-rendered HTML (Edge or per-page SSR). The app must feel like an SPA: persistent layouts, prefetch, deferred props with skeletons, optimistic updates with undo, view transitions.
Reason: owner's preference; SSR adds server load without benefit behind a login.

### D-390 — UI kit and design direction
Accepted · 2026-11-27 · R0 · owner's choice · replaces TailAdmin
Tailwind 4 + shadcn/ui (Radix) + Motion, Sonner, Vaul, cmdk, TanStack Table + Virtual; TanStack Query only for chatbot and search; no TanStack Start. Design follows Fondasi `ui.md` and `feedback.md` (F-010, F-014, F-022) with a **rich identity**: Codex-made illustrations and assets (SD/MI teachers and pupils, madrasah, Bhinneka, real classrooms) and soft motion; every page works before decoration loads. Codex is the main helper for visual assets (F-011): `ai/` holds the queue, `CODEX.md` and `style-guide.md`; Claude writes briefs, Codex delivers PRs, Claude reviews and installs.
Reason: owner's choice (K12, K14).

### D-391 — Server: one 12 vCPU VPS with staging, plus a cold standby
Ubuntu 24.04 superseded by D-413 · Accepted · 2026-11-27 · R0 · owner's choice · supersedes D-087, D-096 (size); provider of D-070 not yet re-decided and the Docker-only-for-Gotenberg rule of D-028
Production VPS 12 vCPU / 32 GB RAM / SSD 200 GB, Ubuntu 24.04, everything in Docker, NAT without public IP, `cloudflared` (D-088 stays). Staging on the same VPS as its own Compose project. A **cold standby VPS** of the same spec is restored from backups with Fondasi `setup.sh`/`check.sh`; one tunnel per VPS, hostnames move between tunnels on failover (F-004, F-008). Secrets follow the Fondasi app contract: `stack.env` on the server plus the password manager, never in git (F-005).
Reason: owner's sizing; a standby that can be rebuilt from backups covers provider failure.

### D-392 — Priorities: teachers, principals, supervisors; TKA is a low-priority add-on
Accepted · 2026-11-27 · R0 · owner's choice · refines D-162
Teachers, principals and supervisors are fully integrated first: learning, modul ajar/RPM, Bank Soal, LKPD. The TKA exam is a low-priority add-on, not active in every school (D-158). Users have high-end phones; bundle size is not a concern. No native app; installable PWA, Di Kelas offline stays (D-093).
Reason: where schools get daily value.

### D-393 — Chatbot: two modes on the owner's OpenAI-compatible keys
Accepted · 2026-11-27 · R0 · owner's choice · Fondasi F-019 with one exception (D-394)
The chatbot runs on the owner's OpenAI-compatible API keys (rotation with failover, F-019) and has **two modes**: (1) **system Q&A** for every user: how to use the app, curriculum and regulations (RAG with citations), and short in-page suggestions on content pages; (2) the **school chatbot** of D-394. Quick choices and the app's own Q&A come first, AI last. On content pages the assistant gives **short suggestions only**; full documents stay with the teacher's Gemini keys (D-023). Quotas differ **per subscription plan**, with a monthly budget cap; when a limit is hit the chatbot falls back to quick answers and Q&A. Personal data is masked before matching, sending or storing.
Reason: help without shifting content-generation cost to SIGRAK.

### D-394 — School chatbot under the school–parent agreement
Accepted · 2026-11-27 · R0 · owner's choice · app exception to F-019 ("app content only"), follows F-023
A second chatbot mode answers from the school's own data (for example attendance, scores, follow-ups) for school staff, the principal and the supervisor, inside the logged-in app and only where the school holds the agreement with pupils and parents (F-023, `school-data.md`): agreement version stored, permissions per field group, every answer limited to what the asking role may already see, sensitive views audited. Supervisors see aggregates of their schools. Open: whether parents may use it too (pupils and parents are not users today, product concept).
Reason: the owner wants school data reachable through the chatbot under the existing agreement.

### D-395 — Payments: static micro-business QRIS first
Accepted · 2026-11-27 · R0 · owner's choice · keeps D-091, D-340
Stage 1: a static UMI QRIS from the owner's bank, amount with a unique code, manual confirmation by Keuangan or the owner. Stage 2: dynamic QRIS through an aggregator that accepts individual (NIB) merchants.
Reason: the owner is an individual business; cheapest and simplest start.

### D-396 — Domains: one app for all levels; SMP/MTs later
Framer part superseded by D-435 (marketing site served by the app) · Accepted · 2026-11-27 · R0 · owner's choice · extends D-069
`sigrak.com` is the marketing site (separate, Framer). `app.sigrak.com` is one app for all levels; `ujian.` and `admin.` stay; no per-level subdomains. The first development scope is **SD/MI only**. SMP/MTs comes later with many different features; its scope is decided only after the SD/MI work is finished (owner, relayed by the discussion session, 2026-11-27). The multi-level design through Profil Jenjang (D-356) stays, but phase R plans no SMP-specific work.
Reason: one codebase and one login for every level.

### D-397 — No Firebase
Accepted · 2026-11-27 · R0 · owner's choice
Notifications use Web Push for the PWA; FCM only if a real need appears.
Reason: no native app; fewer vendors.

### D-398 — PostgreSQL 18 replaces MySQL
Version superseded by D-412 (PostgreSQL 19) · Accepted · 2026-11-27 · R0 · owner's choice · supersedes D-007
PostgreSQL 18 with pgvector (chatbot RAG), JSONB, and row-level security as a second tenancy wall next to the app's checks. Continuous WAL archiving to R2 (pgBackRest or WAL-G) for point-in-time recovery.
Reason: vectors, JSON and recovery in one database.

### D-399 — PDF: Typst after a two-week spike; A4 default and F4
Accepted · 2026-11-27 · R0 · owner's choice · Gotenberg of D-028 becomes the fallback
A two-week spike tests Typst (WASM in the browser and CLI on the server): Arabic RTL for MI, rendering on low-end devices, LaTeX → Typst math, letterhead image. If it passes, Typst is the PDF engine and Gotenberg stays only as a fallback. Every printable offers A4 (default) and F4 (F-020).
Reason: lighter server, previews in the browser.

### D-400 — Pupils' personal-data files stay on the VPS disk in Indonesia
Accepted · 2026-11-27 · R0 · owner's choice · F-006, refines D-114
Files holding pupils' personal data stay on the VPS disk in Indonesia (in the app's backed-up volume). R2 holds only files without personal data and encrypted backups.
Reason: many clients are public-sector schools (PP 71/2019).

### D-401 — Reference data: SIGRAK keeps its own copies; Fondasi checked on request
Accepted · 2026-11-27 · R0 · owner's choice · app exception to F-003
SIGRAK adapts Fondasi but keeps its **own copies and adjustments** of reference data in `docs/data/` (curriculum, calendars, regions, schools, TKA framework). No automatic `fondasi-sync`. When a developer asks, an agent checks Fondasi for newer data and decisions with `docs/agent/fondasi-check.md` and brings the changes in as a normal reviewed change; `docs/drafts/fondasi-uptake.md` records what was taken.
Reason: SIGRAK's curated data has its own codes and fixes; updates stay deliberate.

### D-402 — Icons: Hugeicons Pro under the owner's licence
Accepted · 2026-11-27 · R0 · owner's choice · app exception to F-010 (Lucide)
The app uses Hugeicons Pro. The owner uploads the licensed files to the repository once it is private; any licence key goes to `stack.env` or a CI secret, never into git. Icons are bundled and self-hosted (F-018).
Reason: the owner holds a Pro licence and prefers its style.

### D-403 — Error tracking: GlitchTip on the VPS
Accepted · 2026-11-27 · R0 · owner's choice
Errors go to a self-hosted GlitchTip (Sentry-compatible SDKs) on the VPS, with personal data scrubbed before sending.
Reason: error data stays on our server.

### D-404 — Backups: 7 days local, 30 days off-site, two monthly copies outside Cloudflare
Accepted · 2026-11-27 · R0 · owner's choice · app exception to Fondasi's 14-day local retention
Local backups keep 7 days on the 200 GB SSD; encrypted off-site backups on R2 keep 30 days. Once a month an encrypted copy also goes to the owner's own disk and to a second provider (for example Backblaze B2).
Reason: SSD space; protection against losing the Cloudflare account.

### D-405 — Recovery targets: RPO ≤ 5 minutes, RTO ≤ 1 hour
Accepted · 2026-11-27 · R0 · owner's choice
At most five minutes of data may be lost and service must be back within one hour on the standby VPS. Recovery is rehearsed on a schedule (R3 runbook).
Reason: schools work on live data during lessons.

### D-406 — Feature freeze during the overhaul
Accepted · 2026-11-27 · R0 · owner's choice · pauses D-162 slices P5-02…P5-10
From 2026-11-27, for about 8–12 weeks, no new features. Phase R replaces Phase 5's Laravel work; the slices are rebuilt on the new stack after R1. Docs and data tasks that do not depend on code (curation P4-29…P4-31, Tim Validasi reviews) continue.
Reason: avoid building twice.

### D-407 — Old stack removed from the repository root
Accepted · 2026-11-27 · R0 · owner's choice ("ganti langsung di akar", "hapus semua tentang laravel dan stack lama")
The Laravel app, its config, CI, and the stack-specific final docs (architecture, server setup, coding standards, server monitoring, local setup, export and localization) and their PDFs are deleted. The last Laravel state stays reachable only as git tag `laravel-final` (commit 6238a6b). The new app is built at the repository root. Decision history in this log is kept as written. Stack mentions in the remaining final docs are cleaned in R0-03; new stack docs come in R4.
Reason: one coherent `main`; nothing was ever deployed.

### D-408 — Adopt Fondasi
Accepted · 2026-11-27 · R0 · owner's choice · Fondasi F-016 at commit bc9e391
SIGRAK adopts Fondasi through `fondasi-adopt`: audit in `docs/fondasi-audit.md`, base setup (pointer block in `CLAUDE.md`, `AGENTS.md`, commit-msg hook, commit-policy workflow, `ai/`) in R0-02. Fondasi decisions apply unless this log records an exception (D-394, D-401, D-402, D-404).
Reason: shared rules for server, storage, UI, feedback and AI across Arumi Studios apps.

### D-409 — Repositories private; the SK sample anonymised in place
History part superseded by D-423 (clean history in `arumiforge/sigrak`) · Accepted · 2026-11-27 · R0 · owner's choice
The owner makes the SIGRAK repository (now `arumiforge/sigrak`) and `arumiforge/fondasi` private on GitHub. `docs/sources/Contoh_SK_Pembagian_Tugas_SD_Semester_Genap_2025_2026.pdf` is replaced by an anonymised copy: names become "Nama Kepala Sekolah" / "Nama Pegawai N", NIPs "(disamarkan)", signature and stamp removed, metadata cleared. Git history is not rewritten. Owner-supplied sources may be edited to remove personal data (extends D-360).
Reason: no personal data in the repository; history rewrite judged not worth it once private.

### D-410 — SD/MI Bahasa Inggris follows Fondasi F-031
Accepted · 2026-11-27 · R0 · owner's choice · supersedes D-387
For SD/MI grades 3–6, Bahasa Inggris follows the transition of Permendikbudristek 12/2024 Pasal 33 huruf a, as Fondasi `mapel` records it: elective by school readiness until 2026/2027, compulsory from 2027/2028. Grades 1–2 stay optional. Curriculum data and docs are updated in R0-04.
Reason: owner's choice to follow the shared data set.

### D-411 — Nothing is ported from the Laravel build; everything starts on the new stack
Accepted · 2026-11-27 · R0-10 · owner's choice ("hapus semua terkait legacy app, mulai semua dari stack baru"; "legacy" means the Laravel build) · refines D-407
No code, migrations, language files, tests, configuration or file paths are carried over from the removed Laravel build. Every part of the new app is written fresh on the D-388…D-405 stack, from the product rules in `docs/final/`, this log and Fondasi. Tag `laravel-final` is no longer a reference for any task. SIGRAK product content stays, including the legacy app decisions D-252…D-328; it is reviewed or reworked step by step in later R tasks. Laravel-era technical decisions are marked superseded by this decision; their stack-neutral rules are kept where the marker says so. Finished task files and this log stay as history.
Reason: one clean start on the new stack, without old code steering the new design.

### D-412 — Version policy: latest LTS or stable, pinned exactly
Accepted · 2026-11-27 · R0-11 · owner's choice ("setuju, pakai Node 26 dan PostgreSQL 19"; "setuju semua") · supersedes the Node part of D-388 and the version in D-398
Node 26 LTS instead of 24; PostgreSQL 19 instead of 18 from the start (production waits for at least 19.1). Always the latest LTS or stable release, never Current, odd, alpha or beta; an x.0 release only in development. Versions are pinned exactly (lock files, image tags) and updated through Renovate or Dependabot PRs: patches monthly, majors reviewed yearly; move to a new LTS within 6 months of its release. Checked 2026-11-27: Node 26.13 (`node:26-slim`), PostgreSQL 19.0 (`pgvector/pgvector:pg19`), pgBackRest 2.60, nginx 1.30 stable (alpine), Redis 8.8 (Valkey 9 is the BSD fallback if licensing ever matters), BullMQ 6.7, Docker Engine + Compose v2 from Docker's repository; cloudflared, Typst and GlitchTip at their latest stable releases, pinned.
Reason: longest support windows and fewer forced upgrades after launch.

### D-413 — Ubuntu 26.04 LTS on the production and standby VPS
Accepted · 2026-11-27 · R0-11 · owner's choice ("setuju pakai Ubuntu 26.04") · supersedes D-086 and the Ubuntu 24.04 part of D-391
Both servers are fresh, so they start on Ubuntu 26.04 LTS (support to 2031; 26.04.1 is out). PostgreSQL's apt repository, Docker and cloudflared serve it. The owner checks that IDCloudHost offers a 26.04 image; the first trial run is on the standby VPS. Fondasi `server/setup.sh` and `check.sh` still assume 24.04; that gap is noted in `docs/drafts/fondasi-uptake.md` for the owner (D-421), and SIGRAK's own server notes cover the 26.04 specifics.
Reason: a new server should not start on an LTS that has two fewer years of support.

### D-414 — nginx in front of the app
Accepted · 2026-11-27 · R0-11 · owner's choice ("tetap nginx", after comparing Caddy, Traefik, HAProxy, Angie and no proxy)
One small nginx 1.30 stable (alpine) container per environment, the only published port, on `127.0.0.1` per the Fondasi app contract. Path: Cloudflare → `cloudflared` → nginx → AdonisJS. nginx serves hashed static assets with an immutable cache and gzip/brotli (F-018), routes `app.`/`admin.` to the web role and `ujian.` to the exam role, turns buffering off for SSE locations, restores the real IP from `CF-Connecting-IP`, sets body-size limits and timeouts, and shows a maintenance page. TLS ends at Cloudflare. The config is built in R3.
Reason: proven, small, and good at static files and long-lived connections.

### D-415 — Docker Compose layout and use of the 12 cores
Accepted · 2026-11-27 · R0-11 · owner's choice ("setuju semua"; details in `docs/server/compose-and-processes.md`)
One `deploy/compose.yaml` for production and staging (projects `sigrak-production` and `sigrak-staging`). Services: nginx (the only published port), `web`, `exam`, `worker-ai`, `worker-exports`, `worker-default`, `scheduler`, a one-off `migrate`, `postgres` (pgvector:pg19, pgBackRest WAL archiving to R2) and `redis` 8 with AOF. GlitchTip and monitoring run in a separate `sigrak-ops` project. Every service is non-root, has a healthcheck, logs capped at 10 MB × 5, and a pinned image. Images are tagged with the 12-character commit hash on GHCR; staging gets an image first, then the same image goes to production; web replicas roll. Multi-core comes from replicas, one Node process per container, no PM2 or cluster mode. Starting split: web 4, exam 1–3, worker-ai 1 (concurrency about 20), worker-exports 2, worker-default 1, scheduler 1, about 4 cores left for PostgreSQL; staging capped at 1–2 cores. So the app keeps no state in process memory (Redis instead), Transmit uses its Redis transport, exactly one scheduler runs, and each container sets `--max-old-space-size` and `UV_THREADPOOL_SIZE`.
Reason: Node uses one core per process; replicas use the whole VPS without a process manager inside containers.

### D-416 — Server setup flow
Accepted · 2026-11-27 · R0-11 · owner's choice ("setuju semua"; `docs/server/server-setup-flow.md`)
Fondasi `check.sh` → Fondasi `setup.sh` → SIGRAK's `deploy/server/sigrak-setup.sh` (idempotent; creates `stack.env` with random secrets only when missing and never prints them) → `deploy/server/check-app` (read-only, under 120 s, checks backups younger than 26 h and WAL lag under 5 min). The first trial runs on the standby VPS (D-413).
Reason: a repeatable setup that the standby can follow in a disaster.

### D-417 — Server access: SSH keys and Cloudflare Access
Accepted · 2026-11-27 · R0-11 · owner's choice ("setuju semua"; `docs/server/first-ssh-access.md`, `bitvise.md`, `ssh-key.md`, `cloudflare-access.md`) · refines D-088
SSH: a written procedure for the first password-only access, then Bitvise with Ed25519 keys, one person one key; the key list lives in the password manager, not in the repository. Cloudflare Zero Trust with One-time PIN (Google optional). Access applications `Server sigrak` (ssh and console hosts, 12-hour session), `SIGRAK admin` (`admin.`) and `SIGRAK staging`, managed through Access groups; a service token for CI deploys.
Reason: no open ports, a clear list of who can reach the servers.

### D-418 — Terminal safety with tmux on the servers
Accepted · 2026-11-27 · R0-11 · owner's choice ("setuju"; `docs/server/terminal-safety.md`)
tmux is installed on the production, standby and staging hosts. Risky long work runs inside a named tmux session (`tmux new -s restore-2026-12-01`): migrations, restores, failover, PostgreSQL major upgrades, image builds. App processes never run in tmux; they stay in Docker Compose with restart policies. No secrets on screen or in shell history (`stack.env`, `HISTCONTROL=ignorespace`, a limited tmux `history-limit`). Idle shells log out (`TMOUT` about 15 minutes outside tmux); root sessions are closed when done. One person, one account; no shared root tmux sessions. Server setup provisions a simple `~/.tmux.conf` that shows the session name and the host label (main, standby, staging). Optional on laptops.
Reason: SSH through Cloudflare Access can drop; work must survive it without risking the wrong server.

### D-419 — Server guides in Indonesian
Accepted · 2026-11-27 · R0-11 · owner's choice ("panduan … gunakan bahasa indonesia"; "perintah bash dan hasil output pakai bahasa inggris saja") · exception to the English rule for repository Markdown
Guides in `docs/server/` are written in Indonesian. Bash commands, script messages and command output stay in English. Other technical docs stay in English. `CLAUDE.md` records the exception.
Reason: the owner works through these guides on the servers.

### D-420 — App versions follow CalVer
Accepted · 2026-11-27 · R0-11 · owner's choice ("pakai CalVer")
Format `YYYY.M.PATCH`: `2027.1.0` for the first release in January 2027, `2027.1.1` for a fix, `2027.2.0` for the next month's release. Git tag `v2027.1.0`; the Docker image carries the version plus the 12-character commit hash. The version shows in the app footer and in `/healthz`. Two changelogs: `CHANGELOG.md` (English, technical, per release, from Conventional Commits) and an Indonesian in-app "Apa yang baru" page in plain words for teachers and principals, listing only what they notice. Curriculum data keeps its own versions (`SIGRAK-SD-2026-R1`). release-please has no native CalVer, so a small release workflow (a GitHub Action that works out the next version from the date and the last tag, writes the CHANGELOG section and opens a release PR) is built in R3.
Reason: schools think in dates and school years; a date says how current a release is.

### D-421 — Fondasi changes are the owner's own work
Accepted · 2026-11-27 · R0-11 · owner's choice ("fondasi akan dikerjakan sendiri nanti, kita fokus menyesuaikan kebutuhan untuk repo ini")
SIGRAK sessions do not plan or request Fondasi changes. Gaps found while working (for example `setup.sh`/`check.sh` and Ubuntu 26.04) are noted in `docs/drafts/fondasi-uptake.md` for the owner; SIGRAK builds what it needs in this repository. Never writing to Fondasi from this repository (D-408) stays.
Reason: the owner maintains Fondasi separately.

### D-422 — pnpm replaces npm
Accepted · 2026-11-27 · R0-12 · owner's choice ("setuju, pakai pnpm"; "pnpm ok") · refines D-412
The app uses pnpm, pinned exactly through `"packageManager": "pnpm@12.23.0"` in `package.json`; `pnpm-lock.yaml` replaces `package-lock.json`. `pnpm-workspace.yaml` holds the supply-chain settings: `allowBuilds` lists every package with an install script and only those set to true may run it (none today; `@swc/core` is denied and works without its script), and `minimumReleaseAge: 1440` makes a new version wait one day after publication before it is installed (the owner allowed 1–3 days; one day keeps the current lock file valid and can be raised later). CI installs with `pnpm/action-setup` and `pnpm install --frozen-lockfile`; the R3 Dockerfile uses `pnpm fetch` plus an offline install for layer caching. The cloud setup script installs the pinned pnpm and runs `pnpm install --frozen-lockfile`.
Reason: a strict, disk-efficient install and control over install scripts and brand-new releases.

### D-423 — Repository moves to `arumiforge/sigrak` with a clean history
Accepted · 2026-11-27 · R0-13 · owner's choice (interview 2026-11-27, "selebihnya semua usulan saya terima") · refines D-409 and D-407
SIGRAK lives in the private repository `arumiforge/sigrak`. Its first commit is an exact copy of the previous repository's `main` at `4bce398`, without the old git history, so the non-anonymised SK sample that D-409 left in history is not carried over. Every reference uses the name "sigrak": cloud setup script (finds its own repository root), deploy key alias `github-sigrak`, image `ghcr.io/arumiforge/sigrak`, and CI keeps `owner/repo` in one variable. The old history, including tag `laravel-final` (D-407), stays only in the previous repository, which the owner has made private. ProUI is dropped (D-434). Work keeps the D-148 flow: short-lived branch, PR into `main`, branch deleted after merge.
Reason: a private repository with no personal data anywhere in its history.

### D-424 — Ubuntu Pro (free personal) on production and standby
Accepted · 2026-11-27 · R0-14 · owner's choice · refines D-413
Both VPS are attached to the free personal Ubuntu Pro subscription for Livepatch and ESM. The token lives only in the password manager and is used with `sudo pro attach` on each machine; it never goes into git or `stack.env`. The VPS provider offers Ubuntu 26.04 LTS, which closes the open check in D-413.
Reason: kernel patches without reboots and security fixes for universe packages, at no cost.

### D-425 — Ops panels: Portainer CE, one-level hostnames, one Access application
Accepted · 2026-11-27 · R0-14 · owner's choice · refines D-415, D-417
- **Portainer CE** runs bound to `127.0.0.1` and is reached through the tunnel at `portainer.sigrak.com`, for the owner group only. It is used to view containers, restart them and read logs; deploys stay in Compose and CI. Dozzle and lazydocker are not installed. Risk accepted and recorded: Portainer needs the Docker socket, which is root-equivalent, so Access, the owner-only group and keeping Portainer up to date are the controls.
- **Ops hostnames are one level deep** (`portainer.sigrak.com`, not `portainer.ops.sigrak.com`): Universal SSL covers `*.sigrak.com` only.
- **One Access application, "SIGRAK ops"**, covers Portainer, Netdata, PgHero, Backrest, Uptime Kuma, GlitchTip and Plane. It sits next to `Server sigrak`, `SIGRAK admin` and `SIGRAK staging` (D-417).
Reason: one place to see and restart containers without SSH; one policy to manage instead of seven.

### D-426 — Monitoring and alerts
Accepted · 2026-11-27 · R0-14 · owner's choice · refines D-403
- **Better Stack (free plan: 10 monitors, 10 heartbeats, 1 status page, 3-minute checks)** for external uptime, the status page for schools at `status.sigrak.com`, and heartbeats as the dead man's switch for backups, WAL archiving, restore drills and `check-app`. It replaces the Healthchecks.io proposal. Its alerts go to Slack (the owner sets that up).
- **Uptime Kuma** on the VPS for internal checks only (no public status page).
- **A Telegram bot** for Uptime Kuma and Netdata alerts. It needs no server process: only outgoing HTTPS when an alert fires.
- **GlitchTip** has no native Telegram, so it alerts to Slack by webhook.
- **Netdata now**: local only, telemetry off, retention capped. **Prometheus + Grafana later**, when needed (about 1.5–2.5 GB RAM and 0.5–1 core on one VPS).
Reason: an outside monitor survives a dead VPS; a heartbeat catches jobs that silently stop; one light dashboard is enough for one VPS.

### D-427 — Server hardening and terminal tools
Accepted · 2026-11-27 · R0-14 · owner's choice
- CrowdSec reading nginx logs, with the Cloudflare bouncer (blocks at Cloudflare by the real client IP; works behind NAT).
- Cloudflare WAF custom rules and rate limits, `/masuk` first; the Free plan has few rules, so they are spent where attacks land.
- Lynis audit every quarter, results compared with the last run.
- auditd with focused rules: sudo, `/etc`, SSH keys, Docker socket use.
- needrestart and chrony: R3 checks whether Ubuntu 26.04 ships them by default, then configures them.
- Terminal tools from `sigrak-setup.sh`: btop, ncdu, jq, chrony, zram.
AIDE, AppArmor profiles and rootless Docker are not adopted now.
Reason: cheap layers that stop common attacks early and leave a trail when something happens.

### D-428 — Supply chain: Renovate, Trivy, gitleaks, pinned Actions
Accepted · 2026-11-27 · R0-14 · owner's choice · refines D-412
Renovate (not Dependabot) opens the version PRs of D-412. Trivy scans images and dependencies in CI. gitleaks runs in CI and as a local hook. GitHub Actions are pinned to commit SHAs (Renovate updates them). Branch protection is skipped for now: on a private repository it needs a paid GitHub plan.
Reason: updates arrive as reviewable PRs, and secrets or known holes stop before they reach `main` or production.

### D-429 — Database: PgBouncer, query insight, tuning; Cloudflare caching
Accepted · 2026-11-27 · R0-14 · owner's choice · refines D-398, D-415
- **PgBouncer** in transaction pooling between the app containers and PostgreSQL. **R1 design constraint:** the RLS tenant context is set with `SET LOCAL` inside each transaction, never per session or connection, because pooled connections are shared.
- **pg_stat_statements** with **PgHero** behind "SIGRAK ops" (D-425).
- PostgreSQL is tuned with pgtune for its share of the VPS (about 4 cores and the RAM left after the app, D-415), not for the whole 32 GB.
- Cloudflare Cache Rules and Tiered Cache for static assets.
Reason: many replicas keep the connection count small; slow queries are found before teachers notice.

### D-430 — Backups: Backrest, bucket locks, monthly restore drill
Accepted · 2026-11-27 · R0-14 · owner's choice · refines D-404, D-405
- **Backrest** (restic UI) behind "SIGRAK ops".
- **Object Lock or bucket locks** on the backup buckets, with lock periods matched to the restic prune and pgBackRest expiry schedules so that pruning never fails on a locked object.
- **Monthly automated restore drill**; tooling and guide are built in R3. Until the standby VPS exists, the drill restores into a throwaway PostgreSQL container on the same VPS, checks the data, and removes the container. Each drill pings a Better Stack heartbeat (D-426).
Reason: a backup that is never restored is not proven; locked backups survive a leaked key or ransomware.

### D-431 — Mail and integration settings
Accepted · 2026-11-27 · R0-14 · owner's choice · refines D-110, follows Fondasi F-005
- Mail goes through Gmail SMTP from an `@gmail.com` address for now; the mailer code is provider-neutral, so a transactional provider is a settings change.
- Settings follow F-005: when `MAIL_*` in env is empty, the admin panel holds the values, stored encrypted and audited.
- **General rule:** integrations are configured in the central admin panel, with as little env editing on the server as possible. Core secrets (database, `APP_KEY`, backup keys) stay in env.
- DNS for `sigrak.com` while no mail is sent from the domain: SPF `v=spf1 -all` and DMARC `p=reject`. If Cloudflare Email Routing is turned on, its MX and SPF records must be reconciled with these.
Reason: no cost now, easy change later; nobody can send mail that looks like it comes from `sigrak.com`.

### D-432 — Operations docs in Indonesian
Accepted · 2026-11-27 · R0-14 · owner's choice · follows D-419
`docs/server/` gets three Indonesian guides: an incident runbook ("situs mati", "disk penuh", "database lambat", "kunci bocor"), a routine maintenance schedule (monthly: restore drill, SSH keys and Access groups; quarterly: Lynis; yearly: major versions), and how the status page for schools works. They are also published on the notes site (D-436).
Reason: steps written down before they are needed.

### D-433 — Decision log pruning until the first production release
Accepted · 2026-11-27 · R0-14 · owner's choice · changes the append-only rule of this log until release
Until the first production release (CalVer `2027.x.0`, D-420), this log is pruned in separate sessions: superseded entries are deleted, and partly superseded ones are rewritten to keep only what still applies. Before pruning, the repository is tagged (for example `decisions-before-prune`). Removed IDs are never reused. References in `docs/final/`, task files and the handbook are fixed in the same work. From the first production release the log is append-only again. `PROGRESS.md` is slimmed too: the Phase 0–5 tables move to `docs/agent/archive/`.
Reason: agents read a short log of what applies now instead of 400 entries of history; the tag keeps the history.

### D-434 — UI kits: shadcn/studio Pro, Hugeicons Pro styles, Impeccable review
Accepted · 2026-11-27 · R0-14 · owner's choice · refines D-390, D-402; ProUI dropped
- The D-390 stack stays (Tailwind 4, shadcn/ui on Radix, Motion, Sonner, Vaul, cmdk, TanStack Table/Virtual).
- **shadcn/studio Pro replaces ProUI.** Only its `radix` variants, and only the blocks and components the app uses, restyled to SIGRAK's identity and Fondasi `ui.md` (no generic template look). Any licence key goes in env or a CI secret, never in git; their CLI registry reads an email and licence key from env.
- **Hugeicons Pro** from the owner's files: only the Rounded Stroke and Rounded Solid styles; `.DS_Store` removed and file names normalised; the zip and the licence file never go into the repository; `THIRD_PARTY_NOTICES.md` names the licence holder.
- No Aceternity.
- **Impeccable** (pbakaus/impeccable) is not installed wholesale. A sub-session reviews it and moves useful checks into SIGRAK's UI rules; gaps in Fondasi go to `docs/drafts/fondasi-uptake.md` (D-421).
Reason: licensed parts the owner already holds, kept small and made SIGRAK's own.

### D-435 — Public marketing site on the VPS
Accepted · 2026-11-27 · R0-14 · owner's choice · supersedes the Framer part of D-396; extends D-389 public pages
`sigrak.com` is served by the same app, server-rendered (D-389). grafana.com is a **structure** reference only (mega menu, solution pages, resources, company and legal footer); its design is never copied. Sitemap, Indonesian paths (D-149):
- product: `/`, `/fitur`, `/untuk-guru`, `/untuk-kepala-sekolah`, `/untuk-operator`, `/untuk-pengawas`, `/sd`, `/madrasah`, `/harga`;
- resources: `/kabar`, `/acara`, `/cerita-sekolah`, `/praktik-baik`, `/apa-yang-baru`;
- company: `/tentang`, `/mitra`, `/karier`, `/kontak`, `/bantuan`;
- trust: `/keamanan`, `/kebijakan-ai`, and a link to the Better Stack status page (D-426);
- legal: `/syarat-penggunaan`, `/kebijakan-privasi`, `/perlindungan-data-murid` (a data-processing agreement for schools under UU PDP).
Kabar, Acara, Cerita Sekolah and the legal pages are edited from the admin panel; legal pages carry a version and a "berlaku sejak" date. Product pages live in code with Codex visuals (D-390). Legal drafts need a lawyer's review before launch.
Reason: one codebase and one deploy; no extra vendor for the public site.

### D-436 — Private notes site `note.sigrak.com`
Accepted · 2026-11-27 · R0-14 · owner's choice · the one exception to "everything on the VPS"
A private site at `note.sigrak.com` (temporarily on `*.workers.dev`) holds the owner's handbook, the `docs/server/` guides, the incident runbook and a new fundamentals handbook for the owner. It is Cloudflare Workers static assets in the Worker `sigrak-note` (the owner created it by hand; the wrangler config uses exactly `name = "sigrak-note"`), deployed by a GitHub Action with wrangler on changes to `main`, using the secrets `CLOUDFLARE_API_TOKEN` (Workers Scripts: Edit) and `CLOUDFLARE_ACCOUNT_ID`. Cloudflare Access must be on for `workers.dev` **and preview URLs** before the first deploy; without it the content is briefly public.
Reason: the runbook must stay readable when the VPS is down.

### D-437 — Maps with free tools, coarse locations only
Accepted · 2026-11-27 · R0-14 · owner's choice
- Free tools only: MapLibre with Protomaps PMTiles on R2, or a similar free option.
- Pupils are shown at village (desa) level at most; schools at district (kecamatan) level at least. No home points unless formal consent is added later. Data is used under MoUs with schools, dinas and pengawas.
- Outside the school's own view, counts under 5 show as "<5".
- Uses: principals and pengawas see pupils' home villages; Tim SIGRAK sees usage by school location; SMP teachers' maps wait for the SMP scope (D-396).
- Boundary data: the owner is adding it to Fondasi; a later session checks Fondasi before the maps spike.
Reason: useful pictures for leaders without exposing where a child lives.

### D-438 — HaKI: materials now, filing after the PT exists
Accepted · 2026-11-27 · R0-14 · owner's choice · follows D-360
A PT will be founded, and the SIGRAK trademark has been checked as usable. Creators are people; the PT holds the rights. The history is written without the legacy app's brand (D-360). Materials (philosophy, history, background, guidebook) are prepared now and filed after the PT exists.
Reason: protect the name and the work under the company that will run it.

### D-439 — Problem-to-solution system: three teams and a fortnightly forum
Accepted · 2026-11-27 · R0-14 · owner's choice · extends the internal roles (D-338…D-343)
Three teams for now, open to more:
- **Tim Lapangan** (support, sales, regional lead, marketing) collects and triages feedback into a **Bank Masalah**.
- **Tim Kurikulum & Riset** (validator, content, curriculum curator, plus a new console role **Peneliti**) does root-cause analysis, checks regulations, and keeps a **Bank Praktik Baik** of good practice, student research (PTK, skripsi), seminars and webinars. Researchers are credited (F-034).
- **Tim Produk** (the owner plus the engineer role) prioritises, designs, builds, runs trials and measures.
The teams meet every two weeks in a **Forum Masalah→Solusi**, where the owner decides. The reporter is told when their issue ships.
Reason: every problem from the field has an owner, a cause and an answer back to the person who raised it.

### D-440 — Kanban: Plane CE, self-hosted and switchable
Accepted · 2026-11-27 · R0-14 · owner's choice · follows D-393 masking, D-439
- Plane CE runs as its own Compose project `sigrak-plane`, capped at about 4 GB, at `plane.sigrak.com` behind "SIGRAK ops" (D-425), and is backed up.
- It must be possible to switch it off completely (`docker compose down`, nothing left running, data kept or exported); the owner tries it first.
- Integration: SIGRAK has no public API and gets none. A SIGRAK worker calls the Plane API with masked text and no personal data (the chatbot's masker, D-393): role, district and a link to the admin record. Plane webhooks go to one signed endpoint on the internal network only, which updates the status in SIGRAK and notifies the reporter (D-439).
- Columns: Masuk → Ditelaah → Akar masalah → Antre prioritas → Dirancang → Dibangun → Uji coba → Rilis → Dievaluasi.
Reason: the D-439 flow needs a board; self-hosting keeps the data with us and the off switch keeps the trial cheap.

### D-441 — Agents never check repository visibility
Accepted · 2026-11-27 · R0-14 · owner's choice ("buat juga aturan ini diterapkan … biar tidak dobel kerja")
`arumiforge/sigrak` is private, set and kept by the owner. Agents never check repository visibility (no GitHub API visibility calls, no anonymous clone or `ls-remote` tests) and never ask the owner to confirm it, unless the owner asks for a check. Licensed files follow their own rules (Hugeicons Pro and shadcn/studio Pro, D-402, D-434).
Reason: the check was repeated in every session and only cost time.

### D-442 — Cloud sessions use the container's full capacity
Accepted · 2026-11-27 · owner's choice ("maksimalkan resource dan worker di cloudsesion claude, karena biasanya resource sangat lega dan hampir banyak tidak terpakai")
A Claude cloud session container (measured 2026-11-27: 4 vCPU, about 15 GB RAM, about 59 GB free disk) mostly sits idle. Agents in cloud sessions use it fully:
- Independent commands run at the same time: lint, typecheck, format check and tests as parallel tool calls in one message; long installs, builds and PDF renders in the background while other work goes on.
- Work that splits into independent parts (separate files, separate checks, separate research questions) runs as parallel sub-agents started in one message, not one after another. Each sub-agent still gets only its task file or a narrow brief (D-006, `WORKFLOW.md`).
- Tools get their parallel options where they are safe (`tsc` projects side by side, `pnpm -r --parallel`, `xargs -P "$(nproc)"`, Japa/Vite defaults left on).
Limits: two agents never edit the same file; one test run at a time against `sigrak_test` (the runner migrates and truncates it); sub-agents cost tokens, so they are used for real independent work, not for single lookups; a session started outside the cloud (a laptop) keeps to its machine's limits.
Reason: CPU, memory and disk in the cloud container are already paid for and mostly unused; running work side by side shortens sessions.

### D-443 — Parents use the public chatbot, which has no AI model
Accepted · 2026-11-27 · R0 · owner's choice ("orang tua masuk chatbot umum … tidak ada lapisan api model untuk menjawab itu") · closes the open point of D-394, narrows D-393
Parents use the same **public chatbot** as visitors to the public pages. It only points people to the right place: quick choices, guide pages (Panduan) and the frequently asked questions, matched without an AI model. No provider is called, so no question or personal data leaves SIGRAK and nothing counts against an AI budget. Parents get no school chatbot (D-394) and no answers from school data. The AI modes of D-393 (system Q&A with RAG, the school chatbot) stay for signed-in staff only.
Reason: parents need directions, not generated answers; no AI cost and no data sent to providers for people outside the school's staff.

### D-444 — Legal checks are handled offline by the developer
Accepted · 2026-11-27 · R0 · owner's choice ("urusan legal ditangani pengembang dengan pihak terkait secara offline")
Legal checks (for example encrypted backups stored abroad, the legal pages and data-processing agreement before launch, HaKI filing) are handled by the developer with the relevant parties outside the repository. Agents do not list them as open decisions or wait on them; they keep drafts ready and record an outcome only when the owner reports one.
Reason: these talks happen offline; tracking them in the repository only repeats an open item that agents cannot move.

### D-445 — Later decisions win; design-system defaults confirmed
Accepted · 2026-11-27 · R0 · owner's choice (interview 2026-11-27) · closes two P4-24 questions
The docs' reading stands: D-339 wins over D-314 (eleven staff roles, not three) and over D-315 (the owner, not an admin, sets AI models); D-216 wins over D-161 (ekstrakurikuler in v1). The design-system values are confirmed as written: Pengingat Terkirim (grey), Dibaca (info), Ditindaklanjuti (ok); help requests Baru (grey), Diproses (info), Selesai (ok); "Disahkan" (ok) and "Berubah setelah disahkan" (warn); margin profiles of D-283 by template: Buku administrasi for book-type documents and Berkas, Dokumen ajar for RPM, LKPD and question sets, Lembar tunggal for letters and single sheets.
Reason: the owner accepted the defaults the final docs already use.

### D-446 — AI providers, data agreements and brand checks come from the developer
Accepted · 2026-11-27 · R0 · owner's choice ("MoU data dan model sudah ditangani pengembang di luar repo") · extends D-444, closes the "school chatbot data processors" point of `docs/drafts/fondasi-uptake.md`
Which AI providers and models may receive school data for the school chatbot (D-394), and under which data-processing agreements, is settled by the developer outside the repository. The system uses the providers and models the developer configures; masking personal data before sending stays (D-393). The trademark check of "Sigrak" in PDKI and any backup name are handled offline the same way and are no longer tracked here.
Reason: agreements with providers and the trademark office are offline work; the code only needs the configured providers.

### D-447 — Agents pre-check draft data before human validation
Accepted · 2026-11-27 · R0 · owner's choice · refines D-113
Draft data sets (CP, taxonomy and regulation registry, regulation extracts, calendars) are first checked by agents against their official sources: every item is compared, and doubtful items are flagged with the reason and the source location. People (the owner, later a validation team) review only the flagged items, then the set moves from `draft` to `active`. Calendar defaults listed in `docs/drafts/open-questions.md` stay in use until that review.
Reason: shortens human review to the items that need judgement.

### D-448 — Logo made by Codex from a brief
Accepted · 2026-11-27 · R0 · owner's choice · follows D-390 and Fondasi `visual-assets.md`
The SIGRAK logo (full colour, single colour, negative, readable at 16 px) is made by Codex from a brief in `ai/`; the owner picks from the results.
Reason: the same visual-asset path as the rest of the app.

### D-449 — No separate teacher click test or principal presentation
Accepted · 2026-11-27 · R0 · owner's choice · closes two product-concept questions
The five-tab click-prototype test with teachers and the short presentation to principals and supervisors are dropped. Teacher and school feedback is gathered during the pilot through the feedback channels (D-439).
Reason: the owner prefers feedback from real use.

### D-450 — Typst is the PDF engine, with three conditions
Accepted · 2026-11-27 · R0-07 · owner's choice ("setuju D-399, pakai Typst dengan syarat itu") · settles D-399 (spike passed, `docs/drafts/typst-spike.md`)
Typst produces SIGRAK's PDFs: the CLI on `worker-exports` for final files, the WASM compiler (typst.ts) for browser previews. Gotenberg stays only as the fallback, including for any document that must carry copyable or searchable Arabic text, which Typst does not produce yet. *(Gotenberg fallback removed by D-478.)* Conditions:
- Font files are pinned in the image and the preview bundle (Liberation 2.1.5, Noto Naskh Arabic 2.021, New Computer Modern Math from typst-assets); system fonts are never used, because Ubuntu's Noto Naskh 2.004 draws the end-of-ayah sign wrongly.
- Formulas are stored as LaTeX and converted to Typst (tex2typst plus the spike's fixes); column arithmetic gets its own block, not a LaTeX array.
- The WASM compiler (about 10 MB compressed plus fonts) loads only on preview pages and is cached; previews show a short loading state on the first visit.
Every printable keeps A4 as default and F4 (F-020).
Reason: the spike met the D-399 tests (Arabic shaping and harakat, low-end render times, math, letterhead) with server renders of 50–120 ms.

### D-451 — AI job runtime from the R0-06 spike
Accepted · 2026-11-27 · R0-06 · team decision from the spike (`docs/agent/tasks/R0-06-spike-ai-job-sse.md`) · refines D-388
- Worker process roles run as `node ace queue:work <ai|exports|default>` (`worker-ai`, `worker-exports`, `worker-default`). A generation runs one step per job and queues the next.
- The `ai` worker uses a 15 s lock and a 5 s stalled check, so a crashed worker's step resumes in about 17 s. On SIGTERM a worker finishes running steps for up to 8 s, then returns them to the queue; containers get a stop grace period of at least 10 s.
- Generation progress goes over Transmit on `users/<token>/generations`, where the token is an HMAC of the user id with the app key (users have no public id); only that user may subscribe.
- New provider error class `empty_reply` (a reply without text, for example a thinking model that used up its output budget) fails over to the next key, as Fondasi `ai-assistant.md` describes; `docs/final/ai-provider-engine.md` gets this row when it is next edited.
- Data model: `generations.runs` (run number, part of the queue job id) and `generations.error_meta`; `template_key` has no foreign key until `template_versions` exists.
- pnpm `allowBuilds` keeps `msgpackr-extract` off; BullMQ uses msgpackr's JavaScript fallback.
Reason: measured in the spike: progress reaches the page in a median 6 ms (p95 12 ms), and neither a graceful nor a hard worker restart lost or repeated a step.

### D-452 — Data decisions from the RS-15 pre-check
Accepted · 2026-11-28 · RS-15 · owner's choice (interview 2026-11-28) · supersedes D-208; refines D-210, D-216; reports in `docs/drafts/data-precheck/`
- **CP text:** the official CP text of Kepka BSKAP 046/2025 (and its amendments) is stored per subject, phase and element and is the reference. Each topic links to its element; the existing per-topic text stays as a teacher-friendly explanation labelled "ringkasan SIGRAK", never shown as the official CP.
- **KKA:** Koding dan Kecerdasan Artifisial follows Permendikdasmen 13/2025: an optional subject in grades 5–6 (72 and 64 JP a year). Each school chooses to run it as a regular subject or through kokurikuler (Kepmendikdasmen 127/P/2025). Supersedes D-208.
- **Kepanduan:** Pramuka is set up by default; a school may replace it with another kepanduan, but one must stay (Permendikdasmen 13/2025 Pasal 22 ayat (2)).
- **Kokurikuler themes:** "Gaya Hidup Berkelanjutan" is offered again, as in Panduan Kokurikuler 2025.
- **Supervision:** the two "telaah" instruments (administrasi, perencanaan) are optional SIGRAK instruments, sourced to the regional sample and SIGRAK's own set, not to Perdirjen GTK 7607/2023.
- **MI profile:** includes Asesmen Nasional for final-year pupils (Permendikdasmen 9/2026 Pasal 5–6), next to TKA and AKMI.
- **Content outside the decrees** (PAI tajwid items, Bahasa Inggris topics for grades 1–2, older PJOK element names, content in a later phase): left in the data unchanged but marked "di luar CP" with the reason, for later review.
- Smaller corrections listed in the reports (quote wording, article references, stale notes, fokus→TP links, unannotated harakat changes) are fixed; every set stays `draft` until the owner signs it off (D-447).
Reason: align the data with the 2025–2026 rules where the pre-check found SIGRAK deviating, while keeping teacher-friendly summaries.

### D-453 — Plane integration choices
Accepted · 2026-11-28 · RS-07 · owner's choice (interview 2026-11-28) · refines D-439, D-440; design in `docs/drafts/plane-integration.md`
- Problems sent to Plane carry kabupaten/kota and kecamatan, always, besides the masked text, role and admin link (D-393 masking still applies to the text).
- The board gets a tenth column "Tidak dilanjutkan"; the reporter is told when a problem is not pursued, with a reason.
- Triage staff send a problem to the board with "Kirim ke papan" after seeing the masked preview; nothing goes automatically.
- Users have two entries: Minta Bantuan and a separate "Kirim Masukan" for ideas.
- The reporter is told at each stage change they can see, not only at a few key stages.
- If Plane CE refuses webhook URLs on the internal network, SIGRAK polls Plane every 2 minutes and has no inbound endpoint.
- The integration is off on staging by default.
- Nothing from Plane comments comes back into SIGRAK; release notes are written in the SIGRAK console.
Reason: the owner wants fuller regional detail for the teams, an explicit send step, a separate channel for ideas, and steady updates for reporters.

### D-454 — School names may go to Plane; lighter text masking
Accepted · 2026-11-28 · RS-07 · owner's choice ("sudah ada kesepakatan di luar repo, nama sekolah bisa dikirim, dan penyamaran teks bisa longgar") · amends the first point of D-453 and narrows D-393 masking for the Plane integration only; agreement held outside the repository (D-444, D-446)
- A problem sent to Plane may carry the school name, besides kabupaten/kota and kecamatan.
- Text masking before sending to Plane is a lighter pass. Default until the owner says otherwise: pupils' direct identifiers (NIK, NISN, phone numbers, pupil full names) are still removed; other text goes as written.
Reason: the teams work better with the school named, and the agreement covering this exists offline.

### D-455 — Plane masking: only NIK and phone numbers are removed
Accepted · 2026-11-28 · RS-07 · owner's choice ("yang tidak dikirim NIK, nomor telepon; NISN dan nama lengkap bisa") · settles the default left open in D-454
Before a problem is sent to Plane, NIK and phone numbers are removed. Pupils' full names and NISN may be sent, as may the school name (D-454). The agreement covering this is held outside the repository (D-444, D-446). Other channels keep the D-393 masking.
Reason: the teams need to identify the pupil and school to follow up; NIK and phone numbers are not needed for that.

### D-456 — One layer model for national, regional and school rules
Accepted · 2026-11-28 · owner's choice (discussion 2026-11-28) · extends D-354, D-378, D-380
- **One model for every kind of data** that varies in the field: calendars, extracurricular and kokurikuler catalogs, muatan lokal, supervision instruments, document formats, and later domains the same way.
- **Layers:** national → province → kabupaten/kota → kecamatan → school. Kecamatan is the only layer between kabupaten/kota and the school (no separate gugus/KKG layer). Every item records its line (Kemendikdasmen or Kemenag) next to its layer.
- **National stays:** what is set nationally is never changed or removed by a lower layer, and nobody proposes removing it. A lower layer may add its own items and may choose not to use a national item that is not mandatory (hide it for its region or school). Mandatory national items (for example the official CP text, national holidays, TKA and AN dates, at least one kepanduan) always apply.
- **Lower layers store only their differences** (additions and items not used), so changes in a higher layer flow down.
- **Official regional rules** (a province or kabupaten calendar, a regional decree) apply automatically to the schools in that region. **Local agreements** (for example a kecamatan agreement) are opt-in per school.
- **Proposals:** school users propose for their school (the operator approves, D-380). The team proposes additions or changes for kecamatan, kabupaten/kota and province; the regional lead (Koordinator Wilayah) or a validator approves, with evidence attached for official rules.
- A school's region comes from its NPSN/Dapodik data; users do not pick a region freely, they pick the optional local packages they follow.
- Every value shown names its source and layer.
Reason: rules in the field differ by province, kabupaten/kota, kecamatan and school; national rules must stay intact while regions and schools add what they need.

### D-457 — Plane masking also removes KK and NUPTK; UU PDP handling stays offline
Accepted · 2026-11-28 · RS-07 · owner's choice · refines D-455, extends D-444
- KK and NUPTK numbers are removed before sending to Plane, like NIK; NIP is enough to identify staff. This matches the 16-digit rule in the draft.
- UU PDP handling for the Plane board and its data (retention limits, backups, exports, notices) is set by the developer outside the repository under the existing agreement and rules; the repository does not track it.
Reason: the teams do not need KK or NUPTK; data-protection terms are already agreed offline.

### D-458 — Curriculum data choices: Tata Boga, Seni dan Budaya, MTK Fase C, CP start year
Accepted · 2026-11-28 · owner's choice (interview 2026-11-28) · RS-15 flags 16 and 17, open curriculum points of the 2026-11-28 handoff; refines D-234, D-452
- **Keterampilan Tata Boga (muatan lokal):** SIGRAK sets no JP target. The school sets the JP for this muatan lokal; the data keeps the topic order and TP/ATP, and the existing JP numbers stay only as a marked SIGRAK suggestion ("perkiraan SIGRAK"), never as a target.
- **Seni dan Budaya:** one art branch per pupil, as in Permendikdasmen 13/2025: each branch (Seni Musik, Seni Rupa, Seni Tari, Seni Teater) gets its own full allocation track (108 JP a year, 96 in grade 6); the school picks the branch per class. Tari and Teater have no topics yet and are recorded as a data gap.
- **Matematika Fase C:** the "Rasio" topic moves to the Aljabar element, following CP 046/2025; the team checks whether Aljabar needs more topics (patterns, unknown values) during curation (P4-29).
- **CP umum start year:** the CP of Kepka BSKAP 046/H/KR/2025 applies from school year 2025/2026 (`applies_from_school_year`).
Reason: follow 13/2025 and the official CP where SIGRAK's data deviated; muatan lokal JP is a school matter.

### D-459 — Marketing site: sign-up, trial, contact, public wording
Accepted · 2026-11-28 · RS-06 · owner's choice (interview 2026-11-28) · answers Q1–Q6, Q8–Q10 of `docs/drafts/marketing-site/README.md`; refines D-435
- **Sign-up and trial:** the public CTA goes to `app.sigrak.com/daftar`; a teacher signs up alone (Sigrak Guru). When the school's operator later invites the same email, the account joins the school without losing documents. The trial length is not fixed at 7 days: it is a setting, can be extended when it ends, and can be changed per user or per school (applies to all of the school's teachers). Buttons say "Coba gratis", not "Coba 7 hari".
- **Contact and events:** WhatsApp plus on-site forms (contact for principals and pengawas, Acara registration), protected by Turnstile and rate limits; the privacy policy lists the form data.
- **Public wording:** keep "tanpa menulis prompt" (D-017) on the public site; name Google Gemini so teachers know which key they need; BOS is not mentioned on public pages or in the terms (D-025); the site stays region-neutral (Kudus is not named as the pilot).
- **Panduan** lives on `sigrak.com/panduan`; the Fondasi §12 visitor counter is on and shown in the footer.
Reason: owner's choices for the public site.

### D-460 — Marketing site: legal points offline, parent notice template, chatbot log retention
Accepted · 2026-11-28 · RS-06 · owner's choice (interview 2026-11-28) · answers Q7, Q11–Q16 of `docs/drafts/marketing-site/README.md`; extends D-444, D-443
- **Handled offline by the developer (D-444):** the operator named before the PT exists (Q7), the controller for teacher-only schools (Q11), mid-year purchases, refunds and tax (Q13), consent for Cerita Sekolah and Praktik Baik (Q15) and the breach-notice hours (Q16). Their placeholders stay in the legal drafts; agents do not track them.
- **Parent notice template:** SIGRAK gives schools a template notice and agreement for parents for the school chatbot (F-023, D-394).
- **Public chatbot log:** visitors' typed questions are kept for 30 days to improve answers, then deleted; numbers such as NIK and phone numbers are masked before storage (default until the owner says otherwise).
Reason: legal and commercial terms are settled offline; the template and a short log serve schools and answer quality.

### D-461 — Plane integration: remaining small choices
Accepted · 2026-11-28 · RS-07 · owner's choice (interview 2026-11-28) · refines D-453…D-455; design in `docs/drafts/plane-integration.md`
- **Pengawas reports:** the pengawas picks the related Sekolah Binaan (optional, one or more); the school name then goes to Plane with its kecamatan and kabupaten/kota. Without a pick, the kecamatan where most of their Sekolah Binaan are is sent, without a school name.
- **Visible stages:** reporters see all eight stages, including "Menunggu giliran" and "Diuji coba", and are notified at each (D-453).
- **Notifications:** the 10-minute settle window, the single "Kami pelajari lagi" notice when a card leaves Tidak dilanjutkan, and the held not-pursued notice with a daily "Perlu alasan" reminder to the team stay as drafted.
- **Kirim Masukan limits:** idea 20–2,000 characters, benefit up to 1,000, as drafted.
- **Deleted accounts:** when a reporter's account is deleted, the user link is cleared but the school name stays on the Plane card and in later pushes (it belongs to the school, not to the person).
Reason: owner's choices on the points left open after D-453.

### D-462 — Logo wordmark in two cases
Accepted · 2026-11-28 · RS-16 · owner's choice (interview 2026-11-28) · refines D-448
The Codex logo brief asks for both wordmarks, lower case "sigrak" and upper case "SIGRAK", in every required variant (full colour, single colour, negative, 16 px). The owner picks one from the results. The product name in text stays as written in the docs.
Reason: the owner wants to compare both before choosing.

### D-463 — CPU-heavy work runs in a worker_threads pool
Accepted · 2026-11-28 · RS-19 · owner's choice (interview 2026-11-28) · refines D-388, D-415, D-451
CPU-heavy jobs on `worker-exports` (large Excel builds and imports, image processing, leger and similar) run in a `worker_threads` pool inside the worker process, sized to the container's CPU limit minus one (at least one thread), so the event loop stays free for queue locks and heartbeats. Child processes are not used for this. Replica counts per role and `UV_THREADPOOL_SIZE` are proposed from the R0-08 numbers in `docs/drafts/r0-gate.md` and set in R3.
Reason: keeps the BullMQ lock renewals and progress events on time while heavy work runs, with lower start-up and memory cost than child processes.

### D-464 — Seni dan Budaya tracks: JP rescaling in P4-30, Tari and Teater selectable without topics
Accepted · 2026-11-28 · owner's choice (interview 2026-11-28) · follows D-458
- The existing Seni Musik and Seni Rupa topics keep their JP for now, marked "JP belum disesuaikan"; P4-30 rescales JP, weeks and fokus estimates to the 54 JP semester tracks.
- Seni Tari and Seni Teater tracks are imported and a school may choose them although they have no topics yet; teachers then write their own topics until SIGRAK adds them.
Reason: rescaling belongs to curation; schools that teach dance or theatre should not wait for SIGRAK's topics.

### D-465 — Operations guides: maintenance window, logs, status page, incident levels
Accepted · 2026-11-28 · RS-09 · owner's choice (interview 2026-11-28) · fills owner placeholders in `docs/server/jadwal-perawatan.md`, `runbook-insiden.md`, `halaman-status.md`; follows D-432
- **Maintenance window:** Saturday 21.00–23.00 WIB, announced on the status page two days ahead.
- **Maintenance log and incident notes:** one "Ops" project in `sigrak-plane` (D-440), one card per maintenance or incident, never with secrets or personal data.
- **Status page:** outage texts link only to `/bantuan`; no email subscription on the status page.
- **Incident levels:** the proposed levels become the rule: Berat at once at any hour; Sedang within 1 hour during school days and hours; Ringan the next working day.
- The list of Better Stack accounts allowed to post reports is kept by the owner outside the repository (no names or emails here).
Reason: owner's choices for the RS-09 placeholders.

### D-466 — Layer model details from the RS-18 draft
Accepted · 2026-11-28 · RS-18 · owner's choice (interview 2026-11-28) · accepts all 14 defaults of `docs/drafts/regional-layers.md`; refines D-456; supersedes D-256 (copy model for region calendars) and the cross-region opt-in of D-327
- **Calendars:** official regional changes apply directly; the operator gets an impact notice and teachers get the D-274 shift preview (replaces the D-256 copy). Official regional calendar dates are mandatory for the region's schools, except the school's own STS/SAS. A school may hide only non-mandatory items of an official provincial or kabupaten package. The Jawa Tengah calendar also applies to MI (line `all`) until a Kanwil Kemenag calendar exists; a Kemenag package then wins for MI.
- **Regions:** keyed by Kemendagri codes, with the Kemendikdasmen/Dapodik codes stored alongside, starting with Jawa Tengah. A region change from a directory re-import applies after staff accept it, from the next day or the next school year (staff choose).
- **Kecamatan** has only local agreements, never official rules. A local agreement needs a document (photo or PDF) checked by the approver.
- **Labels:** SIGRAK's own defaults are labelled "Bawaan SIGRAK", not "Nasional".
- **Muatan lokal and Kudus material:** Bahasa Jawa is a default per kabupaten (Kudus, Jepara, Pati) until a provincial rule is registered. The Kudus supervision instruments and the Format Kudus Berkas are local agreements (opt-in) until a Dinas document is supplied. No cross-region opt-in: the team proposes a variant per region with evidence.
- **Who chooses:** the operator chooses the school's local agreements and the principal is notified. School users do not propose kecamatan or kabupaten items; they use Kirim Masukan and the team proposes.
Reason: the owner accepted the draft's defaults.

### D-467 — R0-08 load results: AI concurrency, starting sizes, measuring again
Accepted · 2026-11-28 · R0-08 · owner's choice (interview 2026-11-28) · results in `docs/drafts/r0-gate.md`; refines D-415, D-451, D-463
- `worker-ai` concurrency is a per-environment setting, starting at 50 jobs per process with two processes (restarts never stop all AI work), plus an alert when jobs wait too long in the queue. Replaces the "about 20" of D-415.
- The sizing proposals in `docs/drafts/r0-gate.md` §6 (`UV_THREADPOOL_SIZE` 4 for web, heap limits, replicas per role) are the starting values for R3.
- Load is measured again twice: with the first real R1 content page and row-level security, and on the VPS behind nginx and the tunnel in R3.
- The R1 gate waits for the owner's review of R0-06; the gate report is ready.
Reason: the spike met every target except AI queue wait, which is a setting.

### D-468 — R0 gate passed: R0-06 accepted, R1 starts
Accepted · 2026-11-28 · R0 gate · owner's choice ("R0-06 sudah saya review, setujui dan mulai R1") · confirms D-451; closes R0-06 and R0-08 (`docs/drafts/r0-gate.md`)
- R0-06 is accepted as built; D-451 is no longer only a team decision.
- R1 (foundation) starts on the phase R stack, split into R1-01…R1-11 in `docs/agent/tasks/` (`R1-00-foundation-plan.md` has the order). Work runs in waves: tenancy, Indonesian copy base, curriculum and runtime settings first, in parallel; then auth, layers, school year, calendar, timetable; the load re-measure of D-467 last.
- Parallel R1 tasks keep apart: each owns its module folder, its own route file under `start/routes/`, its own migration timestamp block, and its own test database (`sigrak_test_<task>`) and Redis database numbers when tests run side by side (D-442).
Reason: the spikes met the gate and the owner approved R1.

### D-469 — R1 owner answers: sign-up confirmation, trial extension, MI subjects, formats, support access, region codes, CPU pool, queue thresholds
Accepted · 2026-11-28 · R1 · owner's choice (interview 2026-11-28) · answers open questions of R1-01…R1-05 and R1-10; refines D-459, D-463, D-467
- **Sign-up confirmation:** a self sign-up gets a confirmation mail; the teacher can use the app meanwhile, with a reminder until the email is confirmed (an invitation or reset link also confirms it).
- **Trial extension:** a school-wide extension reopens every teacher's trial counted from today, also for trials that ended long ago.
- **MI subjects:** the MI profile also lists the general SD curriculum (`SIGRAK-SD-2026-R1`) for the general subjects; PAI and Bahasa Arab come from the MI curriculum (KMA 1503/2025).
- **Formats:** money is written `Rp1.234.567` (no space, PUEBI); UI copy writes the product name "SIGRAK" until the logo is chosen (D-462).
- **Support access:** support staff (D-341) get a read-only staff database role; changes go through admin.
- **Region codes:** the kecamatan list moves to `docs/data/regions/` as `draft` with its source; agents check it against the current Kepmendagri (D-447) and the owner reviews the flagged items.
- **CPU pool:** use Piscina for the `worker_threads` pool (D-463), pinned exactly and vetted under D-422.
- **Queue-wait alert:** 60 s for the exports queue, 10 s for the others.
Reason: owner's choices on the R1 wave 1–2 questions.

### D-470 — R1 team decisions from waves 1–2
Accepted · 2026-11-28 · R1 · team decisions recorded in the Results of R1-01…R1-05 and R1-10 (full text there)
- **Tenancy (R1-01):** migrations run as the owner; the app runs as a member of the non-owner role `sigrak_app`; staff pass the school rules only with `SET LOCAL ROLE sigrak_staff` (support: the read-only role of D-469). Each tenant transaction sets `app.school_id` and `app.user_id` with `SET LOCAL`; no school in context means no rows. Modules move onto tenant transactions one by one (R1-05 memberships, R1-08 calendars); production runs on the app login from R3.
- **Curriculum (R1-03):** one allocations table for official yearly rows and SIGRAK semester targets; official CP elements in their own table; rule sets of one profile domain run side by side unless joined by `supersedes`; resolver cache per process, 10 minutes.
- **Regions (R1-04):** the region tree replaces the old text columns; only migrations, seeders and the import write regions and the directory; a school missing from a later fetch is marked removed, never deleted; a rejected region change is not asked again for the same move; "next school year" means the coming 1 July until R1-06 stores school years.
- **Accounts (R1-05):** joining a school moves nothing: a teacher's earlier personal work stays theirs and stays private; the longest trial (default, school or person) wins; invitations are opened through a narrow database function returning only the school id; all mail goes through the `default` queue; console powers until the D-339 roles exist: admin all, support read-mostly, content none.
- **Runtime (R1-10):** queue numbers on the internal-only `/healthz/queues`; out-of-range settings are clamped with a warning, non-numbers stop the boot.
Reason: keep the build choices of R1 findable in the decision log.

### D-471 — EYD V is the spelling standard for all Indonesian text
Accepted · 2026-11-28 · owner's choice ("masukan https://eyd.netlify.app/ untuk aturan eyd") · extends D-150, D-382 and the design system's UI writing rules
- All Indonesian text SIGRAK produces follows *Ejaan Bahasa Indonesia yang Disempurnakan* Edisi Kelima (EYD V, Badan Pengembangan dan Pembinaan Bahasa): UI copy in `resources/lang/id`, exports and import templates, generated PDFs and documents, AI templates' fixed text, the public site and the Indonesian guides in `docs/server/`.
- Working reference: https://eyd.netlify.app/ (community copy, CC BY-SA 4.0). Where it differs from Badan Bahasa's official publication, the official text wins. A rule summary for SIGRAK lives in `docs/drafts/eyd-rules.md`; mechanical checks run in the translation tests.
- House choices that EYD leaves open stay as decided: money in UI without decimals `Rp1.234.567` (D-469); formal documents and receipts use `Rp1.234.567,00` and the amount in words where EYD requires it; times `14.30` with "WIB" where it matters.
- Owner-supplied material in `docs/sources/` is never corrected (CLAUDE.md).
Reason: one spelling standard for every Indonesian text, checked automatically where possible.

### D-472 — Writing choices next to EYD; local agreements carry over
Accepted · 2026-11-28 · owner's choice (interview 2026-11-28) · refines D-471, D-165, D-466; answers open questions of `docs/drafts/eyd-rules.md` and R1-07
- **Numeric dates** stay `25/11/2026` in the app and exports (D-165); letters and official documents write the date in full (`25 November 2026`).
- **Terms:** "email" stays (written plainly, not in italics, in the UI); "berkas" replaces "file".
- **Capitals in UI:** menu labels, page titles and buttons are capitalised on the first word only ("Hari ini", "Pengaturan sekolah", "Simpan perubahan"); names of SIGRAK features stay capitalised (Bank Soal, Dokumen Saya).
- **Local agreements:** a school's chosen local agreements are copied into the new school year when it is created; the operator is notified and can stop following them.
Reason: owner's choices.

### D-473 — R1 gets a UI shell task (R1-12)
Accepted · 2026-11-28 · owner's choice ("ya, tambahkan R1-12 kerangka UI") · extends D-468; follows D-389, D-390, D-402, D-434
R1 adds R1-12: one UI shell for every page (persistent layouts and navigation per area, bottom navigation on phones and sidebar on desktop, Hugeicons Pro mapping, design tokens from the design system, shared patterns, the SPA behaviour of D-389), with the R1 pages moved onto it. It runs after R1-08 and R1-09 merge, next to R1-11; R5 builds on the same patterns. The logo stays out of scope until the owner picks one (RS-16, D-462).
Reason: the R1 tasks built working pages but no shared shell; doing it once in R1 keeps later pages consistent.

### D-474 — UI shell choices from R1-12
Accepted · 2026-11-28 · R1-12 · owner's choice (interview 2026-11-28) · refines D-473
- Until the logo is chosen (D-462), the header shows the text "SIGRAK" in the brand colour.
- "Coba AI" (the R0 test page) is not in any menu; it stays reachable by URL for the team.
- Operator's phone bar: Kalender, Kelas, Guru, Jadwal, Lainnya (Tahun ajaran moves under Lainnya).
- Dark mode follows the device for now; a light/dark setting comes later with the sound settings.
- Accepted as built: grouped sidebar headings on desktop, the icon picks (desk for Kelas, medal for Ekstrakurikuler, map pin for Paket daerah, note-edit for Usulan, clock-calendar for Jadwal), input borders darker than card lines for 3:1 contrast, invitation chips "Menunggu" (grey) and "Lewat 7 hari" (warn).
Reason: owner's choices on the R1-12 visual questions.

### D-475 — Page screenshots are kept in the repository
Accepted · 2026-11-28 · owner's choice ("simpan screenshot di repo") · changes the screenshot rule of R1-12 (D-473)
Screenshot sets that the owner reviews are kept in `docs/screenshots/<phase>/` (R1: `docs/screenshots/r1/`, with a README index) as well as in the PR summary. They are retaken when the shell changes visibly; old sets are replaced, not piled up.
Reason: the owner wants to see the screenshots in the repository; files in a cloud session's scratchpad are lost when the session ends.

### D-476 — R1 accepted; R2 starts
Accepted · 2026-11-28 · owner's choice ("R1-11 diterima, screenshot sudah saya review, mulai R2") · closes R1 (D-468); accepts D-467 with the R1 re-measure
The R1 load re-measure passes D-467 (about 1,350 active teachers per web process, no change to D-415), the R1-12 screenshot set is reviewed, and R1 is done. R2 (staff console on `admin.`) starts, split in `docs/agent/tasks/R2-00-console-plan.md`. Team follow-ups carried from R1-11: the AI generation service moves onto tenant transactions before R3 switches production to the app login; the timetable read path gets its own task before R5.
Reason: owner's approval.

### D-477 — R2 scope choices
Accepted · 2026-11-28 · R2-00 · owner's choice (interview 2026-11-28) · refines D-340, D-309, D-439, D-319, D-435
- **Payments:** R2 only sets up the Penjualan and Keuangan roles and their scopes; recording payment claims, confirming them (D-340), invoices, receipts, and the sales pipeline are built with prices and plans in the R5 business slice.
- **Sekolah binaan:** the pengawas request and its approval in the console (D-309) are built with the pengawas portal in R5.
- **Bank Masalah:** problems come in two ways: support turns a Minta Bantuan request into a problem with one action, and Tim Lapangan records problems from visits, chats or webinars by hand. The reporter is told when the solution ships.
- **Kabar:** one editor; each Kabar is shown in the app (with the D-319 targets), on `sigrak.com/kabar`, or both.
Reason: owner's choices; each part is built where it can be tested end to end.

### D-478 — Gotenberg is removed
Accepted · 2026-11-28 · owner's choice ("Gotenberg hapus saja") · supersedes the fallback part of D-450 and what was left of D-028, D-052, D-059, D-073
Typst is the only PDF engine. No Gotenberg service, image, env keys or code path is planned or built. Arabic text in PDFs prints correctly but cannot be copied or searched (R0-07); if a searchable Arabic PDF is ever required, that needs a new decision.
Reason: one engine, one less container and attack surface on the VPS.

### D-479 — Schools behind one public IP
Accepted · 2026-11-28 · owner's choice · refines D-183, Fondasi web-baseline §1; applies D-417, D-427
A computer lab of 40–300 pupils usually reaches the internet through one public IP (school NAT), so:
- The app reads the real client IP: nginx takes it from `CF-Connecting-IP` and the app trusts only the nginx hop (`trustProxy`); without this every user would share one IP.
- Failed sign-ins are counted per account and IP (D-183). Limits keyed on IP alone are flood brakes sized for 300 people at once (for example 600 sign-ins per minute per IP); the exam site keys its limits on the exam session, not the IP.
- Cloudflare rate-limit and WAF rules, nginx `limit_req`/`limit_conn` and CrowdSec are tuned so a school's shared IP is never blocked for normal use; sessions are never bound to an IP.
- A k6 check signs in 300 pupils from one IP within a minute without errors.
Reason: a whole lab signing in at the start of a lesson or exam must not be mistaken for an attack.

### D-480 — Two Redis containers: state and cache
Accepted · 2026-11-28 · owner's choice · refines D-415 (one `redis` 8 with AOF)
- `redis` keeps state: BullMQ queues, sessions, rate limits and Transmit, with `maxmemory-policy noeviction` and AOF (BullMQ requires noeviction).
- `redis-cache` keeps only caches that can be rebuilt (resolver and page caches): `allkeys-lru`, a memory cap, no AOF or RDB.
- The app has separate connections (`main`/queue and `cache`); losing `redis-cache` slows pages but loses no data. Staging uses the same layout with its own instances or prefixes.
Reason: a growing cache can never make the queue or sessions fail.

### D-481 — R2-01 answers: trial extension limit, fields, "Peran" page
Accepted · 2026-11-28 · R2-01 · owner's choice · refines D-338, D-314
- Penjualan and Koordinator wilayah may extend a school's trial by at most 14 days per action; an admin can change this limit in the console settings (an `app_settings` value, logged), with no deploy.
- The field (bidang) list of R2-01 stands: the internal-roles §2 list plus Pendidikan Pancasila, Seni dan Budaya and PJOK.
- The read-only role matrix page is called "Peran" (path `/peran`), not "Hak akses"; D-314's rule (fixed roles, read-only matrix) is unchanged.
Reason: owner's answers.

### D-482 — R2 owner answers
Accepted · 2026-11-28 · R2 review · owner's choice (interview 2026-11-28) · refines D-341, D-343, D-315, D-326, D-317, D-319, D-435, D-439, D-479, D-466
- **R2 screenshots** reviewed; R2 is done once these answers are applied (task R2-11).
- **Problems (D-439):** Penjualan, Pemasaran and Koordinator wilayah see every problem, not only their area's. When the forum decides "Tidak dilanjutkan", every reporter is told, with the reason. The forum decides only problems that are already analysed.
- **Staff 2FA (D-343):** wrong codes are counted per account. Resetting someone's 2FA also signs them out of every open session. The enrolment page may name example apps (Google Authenticator, Microsoft Authenticator, 2FAS).
- **Integrations and AI (D-431, D-315, D-326):** admin may change integration settings and AI models, as well as the owner. The purpose names stay (Coba AI, Dokumen panjang, Dokumen pendek, Isi permainan, Perbaikan hasil). Tim SIGRAK keeps several test keys per provider (Gemini, OpenAI-compatible, Anthropic); only providers with an adapter can be tested.
- **Curriculum (D-317):** the seven imported curriculum versions are signed off and published now, on the owner's decision. A rolled-back version goes back to draft and needs a new sign-off.
- **Role label:** the console calls the role "Support", not "Dukungan".
- **Schools behind one IP (D-479):** the sign-in limits (600 per minute per IP on the app, 900 per exam session) stay as starting values but become admin settings in the console, logged. The Cloudflare rate-limit rule uses a Managed Challenge, not a block. Support, Teknis and Admin add a school's IP to the CrowdSec allowlist from the console (logged, with an end date); the server applies the list automatically.
- **Kabar (D-319, D-435):** Support, Pemasaran, Penjualan and Koordinator wilayah write general and event Kabar only. A Kabar's end date applies in the app; on sigrak.com it stays in the public archive.
- **Legal pages (D-435):** the app shows the version and "berlaku sejak" only and records no acceptance; agreements are handled offline by the developer with the parties concerned.
- **Help requests (D-320, D-341):** the categories stay; a reply email is chosen by staff per reply; the owner may open a school's read-only view directly, without the Support role.
- **Kesehatan sistem:** daily charts cover 30 days; free disk is amber below 20 % and red below 10 %.
- **Layer approvals (D-466):** Koordinator wilayah and Validator with an area scope approve only proposals in their area; admin and owner approve any.
- **Console account menu:** non-modal, as built.
Reason: owner's answers on the open questions of R2-01…R2-10.

### D-483 — Deploys are manual
Accepted · 2026-11-28 · R3-00 · owner's choice (interview 2026-11-28) · refines D-417, D-415
CI builds the image on every merge to `main`, scans it (Trivy) and pushes it to GHCR, and nothing more. The owner deploys staging and production by hand on the server with `deploy/server/deploy.sh <env> <tag>` (backup → migrate → rolling update); production runs an image that already ran on staging. No CI service token reaches the servers.
Reason: owner's choice; the fewest credentials outside the servers.

### D-484 — Object storage: IDCloudHost for production, R2 for non-personal files, B2 for staging
Accepted · 2026-11-28 · R3-00 · owner's choice (interview 2026-11-28) · supersedes the storage part of D-400 and the off-site part of D-404; refines D-430
- **IDCloudHost Object Storage (Indonesia) is the main production store:** encrypted backups (pgBackRest base and WAL, restic) and files that carry pupils' personal data (evidence, imports, exports with names), which no longer live on the VPS disk. Data stays in Indonesia.
- **Cloudflare R2:** non-personal files only (public Kabar images and other public or generated assets without personal data), and the monthly encrypted second copy of the production backups (alongside the owner's own disk).
- **Staging:** Backblaze B2 for its files and backups; R2 stays a possible alternative. The code is S3-neutral; the provider is only `stack.env`.
- Bucket locks follow D-430 where the provider supports them; the R3-05 guide records what IDCloudHost offers.
Reason: personal data stays in Indonesia on a local provider; a second provider protects against losing one account.

### D-485 — First server trial on the production VPS
Accepted · 2026-11-28 · R3-00 · owner's choice (interview 2026-11-28) · amends D-413 and D-416 (trial on the standby first)
The first run of the setup flow and the stack is on the production VPS, which has no users yet; the owner runs the guide and pastes the `check.sh`/`check-app` output into a session. The standby VPS follows later with the same flow; until it exists the monthly restore drill uses a temporary PostgreSQL container on the production VPS (D-430).
Reason: the production VPS is still empty, so a trial there carries no risk to users.

### D-486 — Staff limited to a school list approve no area proposals
Accepted · 2026-11-28 · R3-00 · owner's choice (interview 2026-11-28) · confirms R2-11 (D-482 area-scoped approvals)
Penjualan and Koordinator wilayah whose scope is only a named list of schools (no region) cannot approve, return, reject or activate area proposals. A school-list scope is for viewing and helping those schools.
Reason: area changes need a staff member responsible for the area.

### D-487 — R3 wave 1 answers: CrowdSec to Cloudflare, staging domain, GlitchTip access, Renovate commits
Accepted · 2026-11-29 · R3 · owner's choice (interview 2026-11-29) · refines D-427, D-425, D-428, D-148
- **CrowdSec to Cloudflare (D-427):** no official bouncer. CrowdSec runs as a pinned container; a small timer script copies its bans into one Cloudflare IP list (`sigrak_crowdsec`), and one WAF custom rule answers that list with a Managed Challenge. The classic bouncer calls a retired Cloudflare API and the Workers bouncer runs on every request, beyond the free plan.
- **Staging hostnames:** staging gets its own domain (`app.`, `admin.`, `ujian.` under a separate staging domain the owner registers in Cloudflare), so the app's host scheme stays unchanged.
- **GlitchTip (D-425):** stays in the owner-only "SIGRAK ops" Access application; the owner forwards errors to developers when needed.
- **Renovate (D-428, D-148):** Renovate commits under the owner's GitHub no-reply address, which `commit-policy` accepts; the owner-only author rule stays.
Reason: owner's answers to the questions in the R3-02, R3-06 and R3-07 Results.

### D-488 — PostgreSQL 19 stays; real users only from 19.1
Accepted · 2026-11-29 · R3 · owner's choice (interview 2026-11-29) · applies D-412 to D-398
SIGRAK stays on PostgreSQL 19 (no move to 18: nothing in the app needs 19, but 18 would bring one more major upgrade in the first years). Production serves real users only on 19.1 or later; the R3-10 trial on the production VPS may run on 19.0 because it is still a trial. Real use starts with the school semester in January 2027, so the image digest moves to 19.1+ (Renovate PR) before then.
Reason: D-412 keeps x.0 releases out of production; the trial carries no users.

### D-489 — The app login is the default database connection
Accepted · 2026-11-29 · R3-12 · team decision after the owner's RLS and PgBouncer questions · applies D-429, D-476
Web, exam, workers and the scheduler connect as `sigrak_app_user` (no BYPASSRLS) by default; the owner login is a named `owner` connection used only by migrations, seeders and the reference-data imports. The app-side `school_id` filter stays; RLS is the second wall. Three tests keep it so: the suite runs as the app login, a route sweep calls every parameterised `app.` GET route with another school's record (403/404 required, new routes must be classified), and a static guard refuses raw queries on RLS tables outside a transaction and any owner-connection use in `app/`.
Reason: a query that skips the app filter must still be stopped by the database.

### D-490 — SIGRAK keeps its own copies of what it takes from Fondasi
Accepted · 2026-11-29 · owner's rule (interview 2026-11-29) · refines D-401, D-408, D-416, D-421
Fondasi was the starting point, but SIGRAK copies what it needs into this repository and keeps its own copies: the server layer A scripts (`setup.sh`, `check.sh`, templates) in `deploy/server/base/`, the skills SIGRAK follows in `.claude/skills/`, and the Fondasi reference docs it relies on in `docs/fondasi/`. No server, script, test, agent workflow or document needs the Fondasi repository to work; the server no longer clones Fondasi (`/opt/apps/_fondasi` and the `github-fondasi` deploy key go). Fondasi is opened only when a developer asks to check it for updates (`docs/agent/fondasi-check.md`), and anything taken then comes in as a copy through a normal PR. `F-…` rules still apply unless a `D-…` decision records an exception.
- **SIGRAK may change its copies** (owner, 2026-11-29): the copied rules, skills, docs and scripts are adjusted to SIGRAK's conditions in this repository, never in Fondasi. Each copy names its source and lists its SIGRAK changes; a change that alters a rule's meaning gets a `D-…` decision. `docs/fondasi/decisions.md` stays the record of what Fondasi decided, and SIGRAK's `D-…` decisions win where they differ. An update check compares Fondasi with the copies and never overwrites SIGRAK's changes.
Reason: the app must stand on its own; a change in the shared repository never reaches SIGRAK unreviewed.

### D-491 — Recorded exceptions to the copied Fondasi rules
Accepted · 2026-11-29 · R3-13 · team decision under D-490
- **Storage settings:** two disks with their own variables, `STORAGE_PRIVATE_*` (personal data, IDCloudHost) and `STORAGE_PUBLIC_*` (non-personal, R2), instead of Fondasi's single `STORAGE_DRIVER`/`STORAGE_S3_*` set (D-484, R3-08).
- **Layout and hosts:** SIGRAK keeps `docs/agent/` (CONTEXT, PROGRESS, DECISIONS, WORKFLOW, tasks) instead of `docs/progress.md`/`docs/decisions.md`, and the staff console on `admin.` next to `app.` and `ujian.` (D-388, D-425).
- The full list of SIGRAK changes to the copies lives in `docs/fondasi/README.md`.
Reason: D-490 asks that every adaptation of a copied rule be named.

### D-492 — Regions down to villages for all of Indonesia; postal codes; maps Jawa Tengah first
Accepted · 2026-11-29 · RS-21 · owner's choice (interview 2026-11-29) · refines D-169, D-170, D-437; applies D-490
- The `regions` table gets a village (desa/kelurahan) level and the importer goes down to villages.
- The import covers all of Indonesia from SIGRAK's copy of Fondasi's `wilayah` set in `docs/data/wilayah/` (38 provinces, 514 regencies, 7,285 districts, 83,762 villages; about 650 KB gzipped), so schools from any province find their address without a new import. SIGRAK's own `docs/data/regions/` keeps the SIGRAK-specific fields on top.
- Postal codes per village come from SIGRAK's copy of Fondasi's `kodepos` set in `docs/data/kodepos/`.
- Maps (RS-14) show Jawa Tengah only for now, matching the boundary data copied in RS-20.
Reason: village addresses and the D-437 maps need the village level; the national list is small enough to keep whole.

### D-493 — Map choices after the RS-14 spike
Accepted · 2026-11-29 · RS-22 · owner's choice (interview 2026-11-29) · refines D-437, D-492
- **Basemap** off by default; the Jawa Tengah OpenStreetMap extract stays a switch.
- **Map files** are served from the public R2 bucket through `peta.sigrak.com` (`MAPS_PUBLIC_BASE_URL`), limited to `maps/`, with long immutable cache headers, CORS for `app.` and `admin.`, and Range. The app route stays for development and as a fallback.
- **Zoom levels:** close up, villages; zoomed out, district and regency boundaries; zoomed out further, regency boundaries only.
- **District totals** stay visible even when one of their villages shows "<5" (the subtraction risk is accepted).
- **Pengawas** see only the masked totals per village ("<5" applies), never pupil-level data; this replaces the wider D-437 wording.
- **Other provinces:** the owner builds their map files. The console only shows a notice when schools exist in a province that has no map files yet, so the owner knows which archive to build.
Reason: owner's answers to the six open questions of `docs/drafts/maps-spike.md`.

### D-494 — shadcn/studio Pro files kept whole in the repository; used from the start
Accepted · 2026-11-29 · RS-23 · owner's choice (2026-11-29) · amends D-434
- The owner's shadcn/studio Pro files are kept in `vendor/shadcnstudio/` exactly as received (all packages: `ss-blocks`, `ss-components`, `shadcn-studio`, `ss-themes`), as the provider's agreement allows for the file version.
- No CLI registry and no licence key or account email in env or CI: for team security the licence stays outside the repository. This replaces the registry wording of D-434.
- The app uses only the `radix` variants. A component or block is copied from `vendor/` into `inertia/` and adapted there (SIGRAK tokens, Indonesian copy via `resources/lang/id`, Hugeicons Pro via `inertia/components/icon.tsx`, Fondasi `ui.md`); `vendor/` itself is never edited, imported directly, linted, type-checked or scanned by Tailwind.
- Studio is the starting point from now on: the existing base shadcn/ui components are replaced by their studio `radix` versions, and new screens start from a studio block when one fits.
- The demo data in the files (made-up names, emails and keys) stays as received; it never reaches the app, and the made-up keys have a narrow gitleaks allowlist.
Reason: owner's agreement with the provider and team security; one source of components from the start.

### D-495 — Design tokens follow the shadcn/studio contract, Apple system colours, modern minimal
Accepted · 2026-11-29 · RS-25 · owner's choice (interview 2026-11-29) · replaces the colour and direction parts of D-263 and design-system.md "Direction"; keeps D-445, D-494
- **Structure:** the tokens use the shadcn/studio contract (`--background`, `--foreground`, `--card`, `--popover`, `--primary`, `--secondary`, `--muted`, `--accent`, `--destructive`, `--border`, `--input`, `--ring`, `--chart-1…5`, `--sidebar-*`, `--radius`) in OKLCH, plus SIGRAK's status tokens (success, warning, info and their tints). Studio blocks work without class changes. The old names (`--brand`, `--surface`, `--text-muted`, …) are migrated, not kept as aliases.
- **Colours:** taken from Apple's system colour palette (Human Interface Guidelines): system blue as primary, system green/orange/red for status, the system grey scale and label colours for text and surfaces, with Apple's dark variants for dark mode. Where an Apple value fails WCAG AA for its use (for example system blue as small text on white), the nearest passing shade is used and the deviation is listed in `docs/final/design-system.md`. Only the colour values are used, no Apple logos, names or assets.
- **Direction:** modern minimal in the shadcn/studio style, replacing the "teacher's workbook" concept: clean surfaces, subtle shadows on cards allowed, studio radius. The sigrak-ui "never" list still applies (no gradients, glow, glass, tinted icon circles, multi-colour cards); status colours stay status-only (D-445).
- **Font:** Plus Jakarta Sans stays.
Reason: one token contract with the studio files (D-494) and a fresher look before real use in January 2027.

### D-496 — New production VPS spec, public IPv4 with SSH only through the Tunnel, server benchmark
Accepted · 2026-11-30 · RS-29 · owner's choice (interview 2026-11-30) · updates D-087/D-413 sizing; amends the NAT notes of the server guides
- **Spec (as sold):** 8 cores AMD EPYC (third generation, "v3"), 24 GB RAM, 300 GB SSD, 10 Gbps port, one public IPv4. The real values are verified on the server before R3-10 with the benchmark below, and the report is pasted into a session.
- **Public IPv4:** SIGRAK still enters only through Cloudflare Tunnel; nothing listens publicly. Port 22 is closed in the host firewall once SSH through Cloudflare Access is proven; the provider's VNC console is the emergency way in. `setup.sh` gets an option to close SSH from outside.
- **Benchmark (`deploy/server/bench.sh`):** read-only towards the system and the apps; installs fio, sysbench, stress-ng, iperf3 and similar tools temporarily and removes them at the end; full run of about 20–30 minutes (8 GB disk test file, deleted afterwards). Measures CPU model, cores/threads and steal time against the spec, RAM size and bandwidth, single- and multi-core speed, disk sequential and random 4k/8k/64k read and write with IOPS and latency, and network to servers in Indonesia, to Cloudflare and GitHub Container Registry, and to Singapore. The report carries no IP addresses, hostnames or secrets.
Reason: the owner changed the VPS; the numbers decide the next sizing and the R3-10 trial.

### D-497 — Balloon blocked during the trial; staging on its own VPS at sigrak.web.id
Accepted · 2026-11-30 · RS-29 · owner's choice (2026-11-30) · amends D-496 (balloon default) and D-487 (staging domain), replaces staging-on-the-production-VPS
- **Balloon:** during the trial the guest refuses memory ballooning by default (`virtio_balloon` blacklisted by `sigrak-setup.sh`); the owner decides after a few days of the periodic host-resource check whether to keep it. Reversible with `BLOCK_BALLOON=0`.
- **Domains:** production `sigrak.com`; staging `sigrak.web.id` (bought by the owner).
- **Staging server:** staging runs on its own VPS, not as a second stack on the production VPS. `sigrak-setup.sh` prepares one environment per server.
- **Staging data:** staging holds only synthetic sample data that looks like a busy SIGRAK (many schools, roles and records across every feature), so no real data is ever copied to staging.
Reason: owner's choices; a separate staging server keeps trials away from production resources.

### D-498 — Early access: beta testers on production, one free month, sign-up with approval or invitation
Accepted · 2026-11-30 · RS-32 · owner's choice (interview 2026-11-30) · refines D-459 (sign-up and trial), D-481 (trial settings)
- **Early access:** production (`sigrak.com`) opens as early access; its users are beta testers.
- **Who:** schools (the operator registers the school; its teachers join through the operator's invitations) and individual teachers (Sigrak Guru), who can later join their school as today (D-459).
- **How to join:** a public beta sign-up puts the applicant on a waiting list; Admin or Penjualan (within their scope) approve or decline in the console. A special invitation link made by Admin or Penjualan skips the waiting list (single use, expires after 14 days by default).
- **Quota:** a beta quota for schools and for individual teachers, changed in the console settings without a deploy (`app_settings`, logged); defaults 20 schools and 100 teachers. When full, new applicants wait.
- **Free month:** beta access is free with every feature for one full month counted from approval or from accepting the invitation; Tim SIGRAK can extend it like a trial. Afterwards the normal trial (D-459 setting) starts, then the paid plans.
- Applicants and decisions are logged; declined applicants get a plain message and may apply again later.
Reason: owner's plan to open production to a limited group of beta testers first.

### D-499 — PostgreSQL 18 for production now; 19 after 19.x matures
Accepted · 2026-11-30 · RS-30 · owner's choice (2026-11-30); supersedes D-488 and the PostgreSQL part of D-412
Production starts on the newest PostgreSQL 18 minor (18.7 on 2026-11-30, image `pgvector/pgvector:0.8.7-pg18-bookworm` pinned by digest), not on 19: 19.1 will not be out before the early-access beta with real users, and D-412 keeps x.0 releases out of production. RS-30 measured that nothing in SIGRAK needs 19: all 70 migrations, the seeders and the 633 tests pass on 18, as do the pgBackRest test and the failover rehearsal. Renovate brings 18.x minors through digest PRs and never proposes 19. The move to 19 is a planned task once 19.x has matured (at least 19.2, pgvector and pgBackRest packages for it) and before 18 leaves support (November 2030): `pg_upgrade --link` inside one upgrade container with both majors (about 2–5 minutes of downtime for SIGRAK's few GB; planner statistics carry over), then `pgbackrest stanza-upgrade` and a new full backup; dump/restore (5–30 minutes) is the fallback, logical replication only if the database grows too large for the window. Runbook: `docs/drafts/postgres-major-upgrade.md`; rehearsed locally and on staging first.
Reason: real users get a mature release now; the one extra major upgrade is short at SIGRAK's size and is planned, not forced.

### D-500 — Buyers, unclaimed school workspaces, claims and access by plan
Accepted · 2026-11-30 · RS-33 · owner's choice (interview 2026-11-30) · refines D-157 (plans), D-459 and D-469 (sign-up and joining), D-168; replaces Sigrak Binaan's "not sold"
Three kinds of buyers: teachers (guru kelas/wali kelas and guru mapel), schools (principal and operator) and pengawas.
- **Teacher buys, school not on SIGRAK:** the teacher picks the school from the directory (NPSN); SIGRAK creates an **unclaimed school workspace** (no operator) and the teacher is its first member. Classes and pupils belong to the workspace, so nothing moves when the school joins; the teacher's documents stay personal and private (D-469).
- **Inside an unclaimed workspace:** every teacher sees only the classes they created or were invited into by that class's creator, so a stranger claiming to teach there sees no pupils. Both guru kelas and guru mapel may create a class they teach and its pupil list.
- **Guru kelas joins later:** they ask to become the class's guru kelas; once the class creator (or, after a claim, the operator) agrees, the guru kelas owns the pupil list and the guru mapel keeps teaching and using it. Duplicate classes are merged by the operator with a merge tool.
- **School claims its workspace:** an operator or principal applies to claim it with the NPSN and proof (SK or letter of assignment); Admin or Penjualan verify. After the claim the operator manages every class and pupil list (Dapodik import matches by NISN or name). Existing teachers are told and stay; their Sigrak Guru stays valid and the school price applies at renewal.
- **Only the school buys (Sigrak Sekolah):** principal and operator get their portals; invited teachers without Sigrak Guru get **free basic access** (sign in, see timetable, calendar, classes and announcements, be monitored by the principal); creating documents and AI need Sigrak Guru after the trial. Schools may later buy **collective teacher licences**; form and price are decided when subscriptions are built.
- **Pengawas buys Sigrak Pengawas** at any time; it is free automatically while at least N of their supervised schools have Sigrak Sekolah (N set by Admin in the console, default 5). For supervised schools not on SIGRAK, the pengawas still fills supervision instruments and visit notes from the directory; they link to the school when it joins.
- **SMP/MTs:** not supported yet (classes are grades 1–6, curriculum and Profil Jenjang cover SD/MI, D-396). A teacher or school from SMP/MTs is told plainly that SIGRAK for SMP/MTs is coming and is put on an SMP/MTs waiting list.
Reason: owner's answers on who buys and who owns pupil data when a school is not (yet) on SIGRAK.

### D-501 — UI/UX open for a full overhaul: modern first, no old-device exceptions
Accepted · 2026-11-30 · RS-33 · owner's choice (interview 2026-11-30) · replaces the restrictive parts of design-system.md "Direction", the copied Fondasi ui.md "Never" table and the low-end-phone performance limits; keeps D-495 tokens
- The old UI and UX rules are open for a **full overhaul with no limits and no exceptions**. SIGRAK is a modern web app on modern technology; nothing is held back "for old devices". Users move to current devices; SIGRAK is meant as the turning point for teachers as the spearhead of digital education.
- **Use React and shadcn/studio to the full:** maximum motion (page transitions, layout animations, counting numbers, staggered lists, animated studio components and animated backgrounds), command palette and keyboard shortcuts, optimistic UI and autosave with undo, advanced data tables (column filters, sorting, multi-select with bulk actions, saved views, column settings, virtualisation), drag and drop and in-place editing.
- **Allowed now:** icons in soft boxes or circles, soft gradients, glass and blur, eyebrows and badges above headings.
- **Laptops first for complex work:** large-screen work (timetables, tables, documents, planning) is designed for laptops first; phones get a complete experience for what people do on them.
- **Still required (not "old device" limits):** honour `prefers-reduced-motion`, WCAG 2.2 AA contrast, visible focus and keyboard use, plain Indonesian (EYD V), every screen's loading/empty/error/success states, and no information by colour alone.
Reason: owner's direction to maximise the sophistication of the UI with React and shadcn/studio.

### D-502 — Early access refinements: quota, regional invitations, teachers pick a school, Turnstile, WhatsApp, retention
Accepted · 2026-11-30 · RS-32 · owner's choice (2026-11-30) · refines D-498
- **Quota and invitations:** by default an invitation cannot go over the quota; a console setting lets invitations bypass the quota or not.
- **Regional invitations:** an invitation link is limited to a region. Admin may make a link valid for all regions or for one region; Penjualan and Koordinator wilayah only for regions in their scope.
- **Individual teachers pick their school:** the beta application of an individual teacher requires the school (NPSN from the directory); the region comes from the school, so Penjualan of that region can approve and extend the teacher's free month. This matches D-500 (the teacher joins the school's unclaimed workspace).
- **Turnstile:** keys and the on/off switch are set in the console (integration settings, secret stored encrypted); Turnstile also protects the sign-in page.
- **WhatsApp:** the application asks for a WhatsApp number (personal data, consent, masked in lists). SIGRAK community links (a main SIGRAK channel and WhatsApp groups per region, role or other audience) are managed in the console as a flexible list (label, URL, audience, region) and shown only to approved users whose region and role match.
- **Retention:** data of approved applicants (customers) is kept at most 5 years after the account stops being active; declined applicants are deleted 90 days after the decision.
Reason: owner's answers to the RS-32 open questions.

### D-503 — Charts, public pages, motion and shortcut switches, category colours
Accepted · 2026-11-30 · RS-35 · owner's choice (interview 2026-11-30) · refines D-501; replaces ApexCharts in D-033
- **Charts:** Recharts is the standard for every app dashboard and for charts in teaching content (the shadcn Chart component, themed from `--chart-*`, as the studio blocks use). Apache ECharts is added only for heavy charts Recharts does not cover well (calendar heatmaps, sankey, gauges, thousands of points), loaded only on the pages that need it. Charts in PDFs are drawn by Typst's own plotting. ApexCharts is no longer used. three.js, react-three-fiber and cobe stay for 3D and globes; MapLibre stays for maps.
- **Public pages:** built in React on Inertia with server-side rendering (for search engines, first paint and share previews), with the most interactive modern techniques: page transitions, scroll animation, 3D hero, an interactive SIGRAK demo on sample data, a price calculator and the command palette.
- **User switches** in Akun → Tampilan: *Animasi* (Ikuti perangkat / Kurangi / Penuh) and *Pintasan keyboard* (on/off, with the list, also opened with `?`).
- **Category colours:** categories (template types, subjects, menu groups) use a fixed palette of 8 category hues from the Apple system colours (light and dark, AA for text); each category keeps the same hue everywhere. With more than 8 categories, the first 7 keep their hue and the rest are neutral, grouped as "Lainnya"; Admin may choose which categories get a hue. Labels always show in headings, legends and filters; in dense lists the label becomes a tooltip and screen-reader text. Every category also has its own Hugeicons icon, which with the label is the main cue; colour reinforces it (never colour alone).
- **Tooltip, popover, hover card:** a tooltip (Radix Tooltip) holds only a short, non-essential hint on hover or keyboard focus (icon-only buttons, shortcuts shown as `kbd`); it never holds controls or the only copy of information, because touch screens do not show it. A popover opens on click or tap for interactive or longer content (small forms, filters, details) and becomes a bottom sheet on phones when wider than about 320 px. A hover card gives rich previews on laptops only (a person, a school, a document) and opens as a popover or sheet on tap.
- **Client-only isolation:** 3D (three.js, react-three-fiber, cobe), MapLibre and canvas charts (ECharts) never render on the server. Under Inertia SSR they sit in a `ClientOnly` wrapper: the server and the first paint show a fixed-size poster (a still image or skeleton of the same aspect ratio, so no layout shift); after hydration the heavy chunk is imported lazily when the block is near the viewport and WebGL is available; reduced motion shows a still frame; an error boundary falls back to the poster; offscreen scenes stop rendering and release GPU resources on unmount. These libraries stay out of the SSR bundle.
Reason: owner's answers on the RS-34 open questions.

### D-504 — Early access answers: Turnstile on instant sign-up, community links by region, WhatsApp on invitations, home-school region
Accepted · 2026-11-30 · RS-36 · owner's choice (2026-11-30) · refines D-502
- **Turnstile on instant sign-up:** wherever a person signs up at once without review, the Turnstile check configured in the console applies as on `/masuk` and the beta application: `/daftar` while early access is off, and the school invitation link (`/undangan/:token`) when it makes an account or signs one in (the early-access invitation already had it). Same setting, same server-side check (before the password), same Indonesian messages.
- **Community links by region:** Admin (and Owner) manage every link: the main channel, links valid everywhere and every region. A Koordinator wilayah manages only the WhatsApp group links (`https://chat.whatsapp.com/…`) of regions inside their scope; others are not found for them, and a scope that is only a school list reaches none. New ability `community_links.manage` (Owner, Admin, Koordinator wilayah) replaces `settings.view`/`settings.manage` on the page; changes are logged as before; the page shows only what the user may edit.
- **WhatsApp on invitations:** the early-access invitation form asks for the invitee's WhatsApp number (required) with the application's field, validation, normalisation (`+628…`), masking and consent text; the console create form takes the number optionally (masked in the list), and the invitee's own number replaces it. Stored on `early_access_invitations.whatsapp`, never logged; cleared 90 days after an unused link was revoked or expired, and for a used link after the approved-applicant period (5 years after the account stops being active). School invitations (D-182, D-459) are unchanged.
- **Home school keeps its original region:** a teacher's home school (`teacher_home_schools`) keeps its original region after the teacher joins a school ("sekolah asal tetap wilayah awal"); joining never changes it, so Penjualan of that region keep reaching the teacher.
Reason: owner's answers on the RS-32 refinement questions.

### D-505 — App shell choices: collapsible sidebar, one notification bell, full-width glass bottom bar, dark console sidebar
Accepted · 2026-11-30 · UX-03 · owner's choice (2026-11-30) · refines D-473, D-474, D-501
- **Sidebar (≥ 1024 px):** can be collapsed to an icon rail (names as tooltips) with a button and `Mod+B`; the choice is stored per person in `user_settings.sidebar_collapsed` (app. and admin.), so it follows the person across devices.
- **Notifications:** one bell in the header of app. with a dropdown that lists unread Kabar and Minta Bantuan requests with unread replies, with "Lihat semua" links to `/kabar` and `/bantuan-saya`. Other kinds join when a notifications table exists (R5); no table now.
- **Bottom navigation (phones):** a full-width glass bar fixed to the bottom edge (safe area kept), solid active icon with a moving indicator; not a floating pill.
- **Console (`admin.`):** same shell structure and components as app., but the console sidebar is always dark (primary colour unchanged) so staff see at once that they are in the console.
Reason: owner's answers on the UX-03 shell questions.

### D-506 — Command palette: recent items, G sequences, console search, Bantuan group
Accepted · 2026-11-30 · UX-04 · owner's choice (interview 2026-11-30) · refines `interaction-patterns.md` (Command palette, Keyboard shortcuts)
- **Terakhir dibuka:** every page and record a person opens counts, from the palette or from normal navigation; the server keeps only the last 8 per person (per school on app.) in `recent_items`, and the person can clear the list.
- **`G` sequences now:** `G` then a letter opens the menus that exist today, per role on app. and per ability on admin., all listed in the `?` sheet. The letters H, D, B, A and K stay reserved on app. for the teacher's five menus (Hari Ini, Di Kelas, Buat, Asesmen, Kelas Saya) when they arrive in R5.
- **Console:** admin. gets the palette too: Pergi ke (menus by ability) and server search over Sekolah, Pengguna, Staf and Permintaan bantuan, each only with the staff member's view ability.
- **Bantuan group:** for now "Minta bantuan" (the query goes into the form) and "Pintasan keyboard"; Panduan articles and "Tanya asisten" join automatically when their features are built (no "Segera hadir" rows).
Reason: owner's answers on the UX-04 open points.

### D-507 — UX-12 owner answers: brand-line test exceptions, pricing conditions as open/close rows, plan names, crawlers allowed on sigrak.com
Accepted · 2026-11-30 · UX-12 follow-ups · owner's choice (2026-11-30) · refines D-435, D-469, D-500, D-503
- **Translation test:** the UX-12 exceptions stay: "prompt" is allowed only in the two brand-promise keys (D-017, D-459) and the brand line "lebih sigrak" is exempt from the product-name spelling check; everywhere else the strict rules apply.
- **Pricing page:** the "Uji coba dan sesudahnya" conditions keep the FAQ-style open/close rows (question-shaped summaries, every answer in the HTML), although `harga.md` asked for no FAQ block.
- **Plan names:** "SIGRAK Guru", "SIGRAK Sekolah" and "SIGRAK Pengawas" (the former "Sigrak Binaan") on the site, in the app and in documents.
- **Crawlers:** search engines may index the public site on `sigrak.com` now, with `sitemap.xml`; `app.`, `admin.`, `ujian.` and every staging host keep `Disallow: /` and `noindex`.
Reason: owner's answers on the UX-12 open points.

### D-508 — Memory budget for sigrak-1; sigrak-ops watches production only; no sigrak-ops on the staging VPS
Accepted · 2026-11-30 · RS-39 · sizing within the task, accepted by the owner (2026-12-01) with the staging VPS spec and staging errors in logs only · follows D-496 and D-497; narrows D-403/D-426 ("sigrak-ops on every VPS") to the production servers
- **Budget:** on `sigrak-1` (24 GB, about 23 GiB visible) the memory limits of production, `sigrak-ops` and CrowdSec add up to at most 21 GiB (now 20.5 GiB: production 16.2, `sigrak-ops` 3.8, CrowdSec 0.5); the rest is for the OS, Docker and page cache. Production services get memory reservations (5.1 GiB in all), `sigrak-ops` none, so the kernel takes memory from monitoring first. `deploy/test/rehearsal.sh budget` checks the sum and that every reservation is below its limit; table in `docs/server/compose-and-processes.md` ("Memori").
- **PostgreSQL:** 6 GB limit, and `production.conf` is pgtune "Web application" for that share (6 GB, 4 cores, SSD, 100 connections: `shared_buffers` 1.5 GB, `effective_cache_size` 4.5 GB), because page cache counts against the container's limit. The limit and the file change together. PgBouncer unchanged (60 server connections at most).
- **Ops:** `sigrak-ops` on `sigrak-1` lists production targets only (Netdata, PgHero, Uptime Kuma). The staging VPS runs no `sigrak-ops`: staging's `SENTRY_DSN` stays empty (errors in container logs), `check-app` is its health check and skips GlitchTip there. Monitoring on the staging VPS later is a new decision.
- **Staging:** the staging VPS is 8 vCPU / 8 GB (owner, 2026-12-01). `compose.staging.yaml` keeps limits of about 5.3 GiB with PostgreSQL 1.5 GB on 4 cores (`staging.conf`); `check-app` expects 8 GB RAM on a staging server. Staging errors stay in the container logs only (owner, 2026-12-01): no GlitchTip route and no monitoring stack on staging.
- The numbers are checked again with the R3-10 load test and a few weeks of Netdata data.
Reason: the old limits were made for 12 vCPU / 32 GB with staging beside production; on 24 GB their sum with `sigrak-ops` passed the RAM.

### D-509 — Public-site answers: contact inbox readers and retention, contact details hidden, no /mitra or /karier yet, placeholder icons
Accepted · 2026-12-01 · UX-12b, UX-12c · owner's choice (2026-12-01) · refines D-435, D-503, D-507
- **Contact inbox:** messages from `/kontak` are read in the console ("Pesan kontak") by staff with `help_requests.manage` (Owner, Admin, Support); Penjualan gets no access for now. A message is deleted 180 days after it is marked answered, or 365 days after it arrived when never marked.
- **Contact details:** Tim SIGRAK's WhatsApp number, email and service hours stay hidden on the footer, `/kontak` and `/tentang` until the owner supplies them; they are then set as console settings, never in the repository.
- **Pages without content:** `/mitra` and `/karier` stay hidden (no link, no page) until the partner programme and openings exist.
- **Placeholders:** the generated favicon set and `og:image` (brand gradient with a lowercase "s") are used until Codex briefs 004 and 005 are delivered.
Reason: owner's answers on the UX-12b and UX-12c open points.

### D-510 — Data table answers: Arsipkan with Urungkan on Acara and Cerita Sekolah, in-place editing waits for R5, phones pick saved views only
Accepted · 2026-12-01 · UX-05 · owner's choice (2026-12-01) · refines `interaction-patterns.md` (Data tables, In-place editing) and D-501
- **Arsip instead of deleting:** the console lists of Acara and Cerita Sekolah get a bulk **"Arsipkan"** action with one **"Urungkan"** toast (tier 2) instead of permanent deletion. Archived items leave the console list and sigrak.com (list and detail pages) and keep their status; "Urungkan", or the **Arsip** view (`/acara/arsip`, `/cerita-sekolah/arsip`) with **"Pulihkan"**, brings them back as they were. Stored as `archived_at` and `archived_by_staff_id` on `events` and `stories`; archive and restore are all or nothing, need `events.manage` / `stories.manage`, are logged per item and count against a per-account limit for bulk actions. Kabar keeps "Hapus draf".
- **In-place cell editing** is built with the first R5 page that has single-value fields (grades, attendance), not before.
- **Saved views on phones:** people choose saved table views on phones but do not save new ones; saving stays on laptops.
Reason: owner's answers to the UX-05 open questions.

### D-511 — Server base layer without SPMB names
Accepted · 2026-12-01 · RS-40 · owner's choice (2026-12-01) · refines D-490
- The base layer (`deploy/server/base/setup.sh`, `check.sh`) names its config files `*sigrak-base*`: `/etc/apt/apt.conf.d/52sigrak-base-unattended-upgrades`, `/etc/sysctl.d/60-sigrak-base.conf`, `/etc/systemd/journald.conf.d/60-sigrak-base.conf`, `/etc/ssh/sshd_config.d/00-sigrak-base.conf`. The `-base` part keeps them apart from layer B's `*-sigrak*` files written by `sigrak-setup.sh`.
- `check.sh` reads `APPS_ROOT` only (the `SPMB_ROOT` alias is gone); comments cite F-002 instead of SPMB's decision numbers.
- No server carries the old names: SIGRAK runs only on the new `sigrak-1`, prepared after this change, so nothing migrates old files.
Reason: the names came from the first servers of another app; SIGRAK has its own server now.

### D-512 — Production server: names kept, public IPv4 used like NAT
Accepted · 2026-12-01 · RS-41 · owner's choice (2026-12-01) · refines D-496, D-425
- **Names stay:** the production VPS is `sigrak-1` (`SERVER_NAME`, hostname), reached at `ssh-sigrak-1.sigrak.com` and `konsol-sigrak-1.sigrak.com`. `setup.sh` now defaults Cockpit to `konsol-$SERVER_NAME.$DOMAIN` and prints `ssh-<label>` in its next steps, so `CONSOLE_HOST` no longer needs to be given.
- **Public IPv4 takes no inbound traffic:** the server is treated like one behind NAT. Its public IPv4 stays for outgoing connections only (GitHub and ghcr.io have no IPv6, so removing it would break deploys); every app, admin and SSH path goes through Cloudflare Tunnel. Closing SSH from outside (`CLOSE_SSH=1`) is required once SSH through the tunnel is proven, not optional; the provider's VNC console stays the emergency way in. A Cloudflare-proxied public origin was weighed and not chosen: it opens port 443 for about 1 ms and half a core of savings.
- The server runs on `Asia/Jakarta` (`setup.sh`).
Reason: owner's answers after the server benchmark; the tunnel-only design of D-496 is kept with no exception for SSH.

### D-513 — IDCloudHost Object Storage: COMPLIANCE lock, checksums only when required
Accepted · 2026-12-02 · R3-10 · owner's test on `sigrak-1` (2026-12-02) · refines D-430, D-484
- **Tested on IDCloudHost** (owner, from `sigrak-1`): Object Lock and versioning work, but only on a bucket created through the API with `--object-lock-enabled-for-bucket`; a bucket made in the panel cannot get a lock later. Lifecycle (noncurrent versions after 31 days) works. Region `us-east-1` is accepted.
- **Keys are per account:** the panel's Storage access keys have no per-bucket choice, so every key reaches every bucket. Two keys stay separate anyway (`sigrak-1-backup`, `sigrak-1-app`) so each can be revoked alone.
- **COMPLIANCE, not GOVERNANCE, on the production backup bucket:** an account key deleted a GOVERNANCE-locked version with `--bypass-governance-retention`, so GOVERNANCE gives no protection against a leaked key there. The default retention is COMPLIANCE 30 days; prune and expire still work (delete markers), lifecycle removes noncurrent versions after 31 days. Staging on B2 keeps GOVERNANCE: B2 application keys get no `bypassGovernance` unless asked for.
- **Checksums only when required:** since AWS SDK JS v3 (early 2025) and aws-cli 2.23, uploads carry a CRC32 trailer in a chunked body; IDCloudHost's Ceph refuses it (`MissingContentLength`) and wants `Content-MD5` for lifecycle rules. The app's S3 disks set `requestChecksumCalculation` and `responseChecksumValidation` to `WHEN_REQUIRED` (`app/services/storage/storage.ts`), which R2 and B2 accept too. The guide's `aws s3api` commands use aws-cli 2.22.35. pgBackRest and restic use their own S3 clients and are not affected.
Reason: D-430 wants backups to survive a leaked key or a compromised server, and the test showed the GOVERNANCE lock does not do that on IDCloudHost; the checksum default blocked every upload of the app's private disk.

### D-514 — Lynis findings on sigrak-1: what is applied, what is left on purpose
Accepted · 2026-12-02 · R3-10 · team decision from the first audit (index 60, 1 warning, 32 suggestions) · refines D-427
- **Applied by `sigrak-setup.sh`:** `/etc/ssh/sshd_config.d/10-sigrak.conf` (no TCP, agent or X11 forwarding, `LogLevel VERBOSE`, `MaxAuthTries 3`, `ClientAliveInterval 300` with `ClientAliveCountMax 2`), checked with `sshd -t` and reloaded, never restarted; `/etc/modprobe.d/60-sigrak-hardening.conf` stops `dccp`, `sctp`, `rds`, `tipc` and `usb-storage` from loading.
- **Left on purpose** (they come back in every audit; the list with reasons is in `docs/server/jadwal-perawatan.md`): fail2ban (CrowdSec and closed SSH), SSH port and key-only root login, `MaxSessions 2` and `TCPKeepAlive no` (Bitvise opens terminal and SFTP on one connection), a GRUB password (it would block the VNC emergency path), password ageing and strength rules (key-only logins), separate partitions, extra apt helper packages, process accounting, a file-integrity tool and a malware scanner (auditd and Trivy cover the need), remote logging until `sigrak-ops`, and legal banners.
- **Followed up at every audit:** warnings (the first one was PKGS-7392, vulnerable packages: `apt upgrade` at a quiet hour), KRNL-6000 and FILE-7524.
Reason: the server takes no inbound traffic and SSH only comes through the tunnel (D-496, D-512), so many generic suggestions add nothing; writing the choices down keeps later audits short.

### D-515 — Logo: direction C "goresan bertekanan", lower case wordmark
Accepted · 2026-12-07 · RS-16 · owner's choice (2026-12-07) · settles D-448 and D-462
- **Direction:** round 1 of Codex brief 004 delivered three directions (A centang kapur, B langkah bertingkat, C goresan bertekanan). The owner picked **C**: two chalk strokes, each heavier where the chalk lands and lighter where it lifts.
- **Case:** the wordmark is lower case **sigrak** (Plus Jakarta Sans 700, outlined). The product name in running text stays "SIGRAK".
- **Round 2** of brief 004 makes the final set from C in lower case, with the mark as an isometric solid (D-516); the round-1 files of C are kept in `ai/prompts/ref/004-arah-c/` as the reference. PR #82 (round 1) was closed after the pick.
Reason: owner's pick from the round-1 sheet.

### D-516 — Visual style: 3D isometric vector illustration (SVG) instead of gouache paintings
Accepted · 2026-12-07 · owner's choice (2026-12-07) · refines D-390 and D-501; SIGRAK change to F-011 (`docs/fondasi/visual-assets.md`)
- **Scope:** every Codex illustration (login, empty states, share images, home page, role and level pages), the logo mark and the loaders are drawn as **3D isometric vector illustrations**: true isometric (30°), flat fills in three tones per solid, no outlines, scenes as cut-away dioramas on a slab. The wordmark and the favicon below 24 px stay flat for legibility. The skeleton shimmer stays flat.
- **People stay:** small isometric figures of the fixed cast (`ai/style-guide.md` §3, §7), simple faces; the respect rules on religion, dress, disability and places are unchanged.
- **Format:** SVG with a fixed palette and one accent object in `#0068DB` (the one place an asset carries the brand blue), one file for light and dark pages, budgets per area in `ai/style-guide.md` §6; share images add JPG and WebP exports for `og:image`. `ai/tools/check_assets.py` checks `kind: isometric`.
- **The first deliveries** (gouache paintings, PRs #79, #81, #83, #84, #85; line loaders #80) were closed unmerged and their branches deleted; briefs 001–009 keep their content and only change style.
Reason: the owner wants the whole visual identity in a modern 3D isometric look, consistent with D-501.

### D-517 — Codex works from a job list in the repository; one fixed starter prompt
Accepted · 2026-12-07 · owner's choice (2026-12-07) · refines D-390; SIGRAK change to F-011 (`docs/fondasi/visual-assets.md`)
- **`ai/JOBS.md`** holds Codex's work, written out in full by Claude: one job per pull request, in order, each with its brief(s), steps, files, checks, commit message and pull request title, and a status (`waiting` with **Needs**, `ready`, `delivered`, `fix` with a **Fixes** list, `done`).
- **One starter prompt** for every run (`ai/README.md`): it only tells Codex to read `AGENTS.md` and do the next job in `ai/JOBS.md`. Fixes are written into the job on `main`, so the same prompt makes Codex fix its open pull request.
- **Shared isometric kit first:** brief 010 (`ai/generated/kit/`: grid helper, palette, the cast in every pose, props) is built before the illustration jobs, which compose their images from it with scripts kept in `ai/generated/src/<batch>/`.
- `ai/tools/check_assets.py` also checks the kit (`kind: kit`) and the logo's round-2 set (`kind: logo`).
Reason: the owner wants Codex's work prepared in detail in the repository so a run only needs a short prompt; a shared kit keeps the people and furniture the same in every isometric image (D-516).
