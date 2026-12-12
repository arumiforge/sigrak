# Decisions (Fondasi)

> Copied from Fondasi `docs/decisions.md`@`b68fd7f` (D-490), as received except that competitor names are replaced (D-551): the record of what Fondasi decided. In SIGRAK it is a reference (D-548): a rule applies because SIGRAK adopted it, and a `D-…` decision ([`docs/agent/DECISIONS.md`](../agent/DECISIONS.md)) wins where it differs. Paths in it (`server/…`, `/opt/apps/_fondasi`, `tools/fondasi-sync`) name Fondasi's own repository; SIGRAK's copies are listed in [README.md](README.md).

IDs `F-001`… are Fondasi's own; apps keep their own logs (SPMB: `D-…`). Newest last.

## F-001 — One shared repository for rules, data and skills (2026-11-25)
Status: accepted (user, 2026-11-25)
Context: Arumi Studios builds several apps with different stacks (SPMB in CodeIgniter, others) that share one VPS, Cloudflare, school and region data and the same Indonesian writing rules. Repositories share nothing, so every repo and every Claude session re-derived them.
Decision: `arumiforge/fondasi` (created as `server`, renamed by the user) holds the server rules and scripts, the app contract, standards for settings and storage, public reference data and shared agent skills. App repos point to it from their `CLAUDE.md`; it is not a runtime dependency.

## F-002 — One server flow (carried over from SPMB D-112) (2026-11-25)
Status: accepted (user, 2026-11-25)
Decision: `server/check.sh` (read-only, states S0…S9, next command) is the first command on any server; `server/setup.sh` prepares fresh servers and servers already in use without breaking them (keeps Docker packages, merges `daemon.json`, no Docker restart while containers run, `ALLOW_PORTS`/`FIREWALL`). Every app follows `docs/app-contract.md`. On the VPS the checkout lives at `/opt/apps/_fondasi`.

## F-003 — Apps copy pinned data versions (2026-11-25)
Status: accepted (user, 2026-11-25: "salin versi tertentu")
Decision: Data sets are versioned files in `data/<set>/` with `manifest.json` and `SHA256SUMS`. Apps copy one version with `tools/fondasi-sync` into `data/fondasi/<set>/` and record it in `fondasi.lock`; they import it into their own database their own way. No submodule, no runtime dependency. A central data API on the VPS may come later on top of the same files.

## F-004 — One Cloudflare Tunnel per VPS; routes in the dashboard (2026-11-25)
Status: accepted (user, 2026-11-25)
Decision: Each VPS runs one remotely managed tunnel (`cloudflared` on the host). A new app = a new *Public Hostname* in the Cloudflare dashboard → `http://127.0.0.1:<port>`, recorded as the third column of `/opt/apps/PORTS`. A separate tunnel only when an app belongs to another client or Cloudflare account, or must be revocable on its own (its own systemd unit, token kept on the server).

## F-005 — Settings: environment wins over the panel (2026-11-25)
Status: accepted (user, 2026-11-25)
Decision: Integrations (S3/R2 storage, Turnstile, mail, AI providers…) read standard environment variables (`docs/settings.md`). When a variable is set, the app's panel shows the value as "Diatur oleh server" and cannot change it; when it is empty, the panel's value is used, secrets stored encrypted. Developers can lock a setting; schools can still manage their own.

## F-006 — Files: VPS disk by default, S3-compatible optional; public-sector personal data stays in Indonesia (2026-11-25)
Status: accepted (user, 2026-11-25)
Decision: Uploaded files live on the VPS disk outside the web root by default (in the app's backed-up volume). Any S3-compatible provider may be used per app (Cloudflare R2, AWS S3, Wasabi, Backblaze B2, IDCloudHost, Biznet Gio…) through the standard `STORAGE_*` variables. For clients that are public institutions (sekolah negeri, dinas, government bodies), personal data stays on storage located in Indonesia (PP 71/2019 for public electronic system operators); check each client with a lawyer. Server backups (restic to R2, SPMB D-079) are a separate bucket and key from app files.

## F-007 — Shared data scope (2026-11-25)
Status: accepted (user, 2026-11-25)
Decision: Fondasi provides: regions (with postal codes), schools of every level (SD, MI, SMP, MTs, SMA, MA, SMK, SLB) from Dapodik and EMIS, education calendars (national holidays and cuti bersama per SKB 3 Menteri; Kaldik Jawa Tengah from Disdikbud; madrasah calendars from Kanwil Kemenag Jawa Tengah; academic-year rules), Dapodik reference lists (religion, occupation, income, education, transport, residence, special needs, levels and grades), Kurikulum Merdeka subjects, higher-education institutions (PDDikti), and athletics references (events, school age groups, result format and rounding, records). The catalogue in `data/README.md` tracks each set's status.

## F-008 — Several VPS: labels, one tunnel each, an inventory without secrets (2026-11-25)
Status: accepted (user, 2026-11-25: "kemungkinan punya VPS yang berbeda")
Decision: Each VPS has a short label (`SERVER_NAME` in `setup.sh`, recorded in `/opt/apps/.server-setup` and shown by `check.sh`), its own Cloudflare Tunnel, admin hostnames `konsol-<label>.` / `ssh-<label>.` on the admin domain (existing servers keep theirs), its own deploy keys and off-site backup prefix. `docs/servers.md` lists servers and their apps without IPs, ports or secrets, and describes moving an app between servers (backup, set up, restore, move the tunnel route).

## F-009 — Conventions for every repository (2026-11-25)
Status: accepted (user, 2026-11-25)
Decision: Docs, code, commits and briefs in English; UI text and URL slugs in plain Indonesian (also behind translation prefixes); no personal data in URLs. Arumi Studios is the only author and contributor of every commit: no Claude, Codex or other AI attribution anywhere (commits, PRs, comments, files), enforced by the commit-msg hook and the commit-policy workflow in `templates/repo/`, which now also reject Codex/ChatGPT/Copilot attribution and any `Co-authored-by`. Agents open PRs and never merge unless the user asks. Details: `docs/conventions.md`.

## F-010 — UI and UX rules against generic AI-made design (2026-11-25)
Status: accepted (user, 2026-11-25: "aturan UI/UX umum menghindari desain generik AI slop")
Decision: SPMB's visual rules (D-070) become the base for every app, extended with a "never" list (gradient blobs, glassmorphism, default hero + three cards landing, vague marketing copy, emoji icons, lorem ipsum) and "always" rules (task first at 360 px, all screen states, labelled forms, AA accessibility, Indonesian formats, white label). `docs/ui.md`, skill `fondasi-ui`.

## F-011 — Codex makes visual assets in every app from briefs in the repository (2026-11-25)
Status: accepted (user, 2026-11-25)
Decision: The SPMB workflow (D-073, D-075) applies to every app: Claude writes briefs in the app's `ai/` folder, the user starts Codex with the starter prompt, Codex delivers one batch per PR into `ai/generated/` as Arumi Studios without attribution and never merges, Claude reviews and installs. Each app has its own `ai/style-guide.md` for identity and respect rules; templates in `templates/repo/AGENTS.md` and `templates/ai/`. `docs/visual-assets.md`, skill `fondasi-visual`.

## F-012 — Everything users see is Indonesian, including exports (2026-11-25)
Status: accepted (user, 2026-11-25: "ekspor Excel, kolom tetap pakai Indonesia ramah meski variabel dan doc bahasa Inggris")
Decision: Code, variables and docs stay English, but every surface a user sees, downloads or receives is plain Indonesian: page text, messages, emails, notifications, PDFs, download file names, Excel/CSV headers and sheet names, import templates, status labels. Exports follow the table in `docs/conventions.md` (labels not codes, identifiers as text, real date/number cells, `Keterangan` sheet, XLSX first, CSV with BOM and `;`).

## F-013 — Web app baseline for every app (2026-11-25)
Status: accepted (user, 2026-11-25: all sixteen proposed rules)
Decision: Every web app follows `docs/web-baseline.md`: web security basics (HTTPS, cookies, security headers, CSRF, password hashing and rate limits, staff 2FA, permission checks with ownership, dependency audit), safe uploads, personal data under UU PDP (purpose, masking, retention, no personal data in logs or staging, privacy page), an audit log readable in Indonesian, Indonesian identity data rules (NIK, KK, NISN, NPSN, NSM, single-word names, addresses with Fondasi region codes, phones and WhatsApp, time zones, server-enforced deadlines), performance targets for low-end phones, health checks and monitoring, closed staging, minimum tests and CI, required public pages, share previews, print layouts and resilience to bad connections. Skill `fondasi-web`.

## F-014 — Feedback by consequence: tiers, placement and accessibility (2026-11-25)
Status: accepted (user proposal "hybrid UI feedback designer", reviewed and adjusted, 2026-11-25)
Decision: Messages follow `docs/feedback.md`: tier 0 in place, tier 1 toast (≥ 5 s, pauses on hover/focus, close button), tier 2 undo toast (≥ 10 s, keyboard reachable, server-side undo, undo also elsewhere), tier 3 inline errors with an error summary and focus, tier 4 confirmation dialog only for irreversible actions (safe button focused, Enter never destroys), tier 5 page banners; the end of a long flow is a result page, not a modal. Desktop toasts bottom-right clear of floating widgets; phone toasts top-centre in the safe area with swipe and a close button; dialogs as bottom sheets on phones. Flash messages survive without JavaScript. Skill `fondasi-feedback` applies, audits and writes PRDs from it.
Consequences (changes to the proposal): a tier 0 and a tier 5 were added; durations lengthened and made pausable (WCAG 2.2.1); undo preferred over confirmation; Enter no longer confirms destructive dialogs; completion and fatal errors moved out of modals; rules live in one doc that the skill points to, written in English like other Fondasi docs.

## F-015 — Fondasi stays app-neutral; apps plug in (2026-11-25)
Status: accepted (user, 2026-11-25: "aturan tidak hanya untuk repo SPMB tapi bisa diadaptasi untuk repo lain")
Decision: Nothing in Fondasi depends on one app. Rules, scripts and templates are written for any app and any stack; SPMB appears only as a labelled example (its decisions are cited as "SPMB D-…"). App-specific behaviour lives in the app's repository and plugs into Fondasi through defined points: the pointer block in `CLAUDE.md`, `AGENTS.md` and `ai/` from the templates, `fondasi-sync` for data and skills, `/opt/apps/PORTS` lines and an optional `/opt/apps/<app>/check-app` adapter for the server check. `server/check.sh` no longer contains SPMB logic: its states end at S2 (ready), S3 (an app needs attention) and S9 (every app answers). When a rule proves useful in one app and fits others, it moves here; when it fits only one app, it stays there.

## F-016 — Fondasi is the base; each repository adopts it and decides its details (2026-11-25)
Status: accepted (user, 2026-11-25: "Claude yang bekerja untuk tiap repo punya dasar dulu, arah selanjutnya user dan Claude yang menentukan")
Decision: Any repository (new or existing, any stack) adopts Fondasi through `docs/adopting.md` and the `fondasi-adopt` skill: read, audit against Fondasi (report `docs/fondasi-audit.md` in the app), interview the user, set up the base from `templates/repo/` (CLAUDE.md skeleton with placeholders, AGENTS.md, hooks, CI, progress, decisions with D-001 "Adopt Fondasi"), then plan the fixes with the user. Fondasi stays general; app-specific details are decided in the app repository and recorded there.

## F-017 — One way of working for agents in every repository (2026-11-25)
Status: accepted (user, 2026-11-25)
Decision: `docs/agent-workflow.md` is the shared way Claude sessions (and Codex) work in any repository: the repository is the memory (`CLAUDE.md`, `AGENTS.md`, `docs/progress.md`, `docs/decisions.md`, interview rounds, `CHANGELOG.md`), the same session start and end, task lists for multi-step work, decisions recorded when made, context kept lean, small pushed steps, coordinator/worker protocol for large rounds, browser sessions for blocked sources. Each repository plants it as its own `<app>-session` skill from `templates/repo/.claude/skills/app-session/`.

## F-018 — Minify only served copies, keep originals, version every asset (2026-11-25)
Status: accepted (user, 2026-11-25; from SPMB D-086, D-094)
Decision: Build tools (any stack) minify CSS, JS, SVG and HTML responses into the served copies only; originals stay readable in the repository and are never overwritten. External libraries are installed, pinned, bundled and self-hosted (no runtime CDN). Every served asset URL carries a content version (hashed file name or `?v=`) so changes are never stuck in caches; versioned assets are cached for a year as immutable, HTML is not cached long. Details: `docs/assets.md`.

## F-019 — AI help assistant: OpenAI-compatible providers, round robin, Gemini settings, limits (2026-11-25)
Status: accepted (user, 2026-11-25; from SPMB D-110)
Decision: Apps with an AI assistant follow `docs/ai-assistant.md`: quick choices and the app's own Q&A first, AI last on the app's content only, handover to people; a list of OpenAI-compatible providers (encrypted keys, env wins over panel) used round robin with failover and resting on 429/5xx/auth errors/timeouts/empty replies; Gemini through its OpenAI-compatible endpoint with its own settings (base URL, minimal fields, thinking budget or `reasoning_effort`, empty replies treated as failures, paid tier for anything beyond public Q&A); limits per visitor and per site per day, question and answer length, short memory, topic restriction; personal data masked before matching, sending or storing.

## F-020 — Printing on A4 and F4; unique QR codes with a centred logo; visitor statistics without personal data (2026-11-25)
Status: accepted (user, 2026-11-25)
Decision: Printable documents offer A4 and F4 (215 × 330 mm), A4 by default, generated at exact size. QR codes are unique random tokens resolved on the server; with the app's logo in the centre they use error correction H, logo ≤ 20% of the width with padding, quiet zone kept, tested with two phones. Visitor statistics use a daily-salted hash only (SPMB D-106). Sections 11 and 12 of `docs/web-baseline.md`.

## F-021 — Guide pages in the style of GitHub Docs "Get started" (2026-11-25)
Status: accepted (user, 2026-11-25: "halaman panduan adaptasi dari docs.github.com/en/get-started, UI/UX sangat elegan")
Decision: In-app guides per role follow `docs/guides.md`: a calm landing page (one-sentence lead, "Mulai dari sini", all articles grouped by path with one-line descriptions, search), articles with breadcrumbs, task title, one-sentence lead, "Dalam artikel ini", one idea per section, numbered procedures, three callout kinds, related links, previous/next, "Apakah halaman ini membantu?", last updated; sidebar tree on desktop, collapsible on phones; restraint over decoration; guides change in the same PR as the feature.

## F-022 — Decoration without limits, made by Codex; pages work before decoration loads; skeletons; unique QR designs (2026-11-25)
Status: accepted (user, 2026-11-25; refines F-010, F-013 §6, F-020, F-021)
Decision: Fondasi sets no limit on decoration: illustrations, paintings, patterns, dividers, special buttons, loaders, animation and 3D are welcome everywhere, guides included, all made by Codex in the app's identity. Heavy pages are fine (most users have fast connections), but the page is fully usable before decoration loads: core content first, decoration deferred and lazy, a failed decoration leaves the page intact, skeletons of the final shape instead of blank areas, no layout shift, reduced motion respected. The "Never" list of `ui.md` targets generic looks, not quantity. "Unique QR" means a unique design per app (module and eye shapes, brand colours, centred logo, optional frame) designed through a Codex brief, with scannability rules (level H, quiet zone, contrast, two-phone test); the content stays a random server-side token.

## F-023 — Detailed student data in internal school apps; shared student schema (2026-11-25)
Status: accepted (user, 2026-11-25: "data yang sangat detail biasanya untuk aplikasi internal sekolah yang sudah ada persetujuan")
Decision: Public apps keep data short; internal school apps may hold detailed records under a written school–parent agreement, following `docs/school-data.md`: agreement versions and acceptance stored, purpose shown per group, permissions per field group (need to know), masking, audit of views and changes of sensitive groups, export permissions, encryption at rest where possible, nothing sensitive in notifications/URLs/logs/AI/staging, retention and parents' requests. The reference schema is the data set `skema-siswa` (61 fields, 17 option lists, from the user's file), adapted per app and later mapped to Dapodik codes.

## F-024 — Student schema corrections; one shared income list (2026-11-25)
Status: accepted (user, 2026-11-25: "NISN 10 digit, NIK siswa wajib, penghasilan ikut skema")
Decision: In `skema-siswa`, NISN is 10 digits (`max_len=10`) and the student's NIK is required; NIK, the mother's NIK and the KK number are 16 digits (`max_len=16`). The schema's `[penghasilan]` list (7 ranges, "Kurang dari Rp500.000 atau Tidak Berpenghasilan" up to "Lebih dari Rp10.000.000") is the shared income list for every app; SPMB's current list (Dapodik ranges with a separate "Tidak berpenghasilan") moves to it, mapping existing answers, and the mapping to official Dapodik codes follows with `referensi-dapodik` (R-07).

## F-025 — Calendars: national first, Jawa Tengah as the only province for now (2026-11-25)
Status: accepted (user, 2026-11-25: "kalender nasional yang mengcover nasional secara umum; untuk spesifik per provinsi cukup Jateng dulu")
Decision: Calendar data has three layers: national (SKB 3 Menteri holidays and cuti bersama, `libur-nasional`; the national education calendar when published, `kalender-nasional`), province (only Jawa Tengah for now, `kaldik-jateng`, plus the Kanwil Kemenag Jateng madrasah calendar) and, on demand, kabupaten/kota calendars for SD/SMP (the provincial regulation covers SMA, SMK and SLB). Apps combine them: national holidays win over provincial estimates; a school can still add its own days. Raw source documents are kept in `sources/<set>/` with their SOURCE.txt when their licence allows.

## F-026 — Sessions in Fondasi may merge their own PRs when CI is green (2026-11-25)
Status: accepted (user, 2026-11-25: "boleh sesi baru me-merge PR-nya sendiri setelah CI hijau")
Decision: In `arumiforge/fondasi` only, a session may merge its own PR into `main` when CI is green on the current head and there is no conflict, then report it to the user. It never merges other people's PRs. App repositories keep "agents never merge unless the user asks" unless they record the same decision. Work for the next rounds runs in the dedicated cloud environment "Fondasi".

## F-027 — World Athletics documents: facts with references, raw PDFs kept privately (2026-11-26)
Status: accepted (user, 2026-11-26: "Fakta + PDF di sources/")
Decision: The athletics sets use World Athletics' Competition & Technical Rules and the Scoring Tables for Combined Events although their licence is not on the list of F-003 (copyright World Athletics). The sets hold facts (weights, heights, rounding, codes, formula parameters) with rule or page references, not rule texts; the raw PDFs are kept in `sources/atletik/` because the repository is private. Athletics championships covered: O2SN, POPDA/POPNAS, PASI Kejurnas/Kejurda and championships run by the user; each championship keeps its own age reference date; combined-events scoring is included.

## F-028 — `sekolah`: which forms and regions are kept (2026-11-26)
Status: accepted (user, 2026-11-26: "Masukkan semua", "PKBM dan SKB saja", Luar Negeri "Tidak")
Decision: The `sekolah` set keeps every form that referensi.data.kemendikdasmen.go.id lists under Dikdas, Dikmen and PAUD, including SPK (cooperation schools, e.g. "SPK SMP") and Pendidikan Diniyah Formal ("PDF Wustha", "PDF Ulya"); apps filter by `bentuk_pendidikan`. From Dikmas (non-formal) only PKBM and SKB are kept; courses (LKP/"Kursus") are left out. Schools abroad (the source's "Luar Negeri" group, Sekolah Indonesia Luar Negeri) are left out because they have no Kemendagri region code.

## F-029 — Crawls of government reference sites: parallel workers (2026-11-26)
Status: accepted (user, 2026-11-26: "3 proses", then "coba 20 kali, saya dapat informasi server terbuka untuk pengambilan informasi"; 2026-11-27, R-17: "maksimalkan, gunakan resource penuh", then 40 workers, then "batasan tidak berlaku, karena web publik pemerintah ditujukan untuk itu")
Decision: A crawl of a public government reference site (R-01 and later sets) may run as many workers as the site serves well on referensi.data.kemendikdasmen.go.id (no fixed cap since 2026-11-27; twenty until then; the session raises the count while throughput still grows and stops where response times climb, e.g. R-17: 80 threads 843 pages/min, 160 threads 1,086 pages/min with 4–14 s responses, kept at 160), which the user was told is open for data retrieval (other sites: three unless the user says otherwise), each waiting at least one second between its requests and each fetching its own regencies, so no page is fetched twice. Before, crawls were strictly sequential (user, 2026-11-25). Pages that the parent page shows to hold none of the kept forms are not fetched (Dikmas districts without PKBM or SKB). A crawl slows down or stops when the site answers with errors or rate limits: workers pause a minute on 429/502/503/504, and the session lowers the number of workers when retries pile up.

## F-030 — Curriculum data from the sinaubareng audit: mapel for all levels, CP, TKA; school coordinates later (2026-11-26)
Status: accepted (user, 2026-11-26: "Semua jenjang", "CP agama SD & MI, CP semua mapel, Kerangka TKA", coordinates "Nanti, semua sekolah")
Decision: Fondasi takes public curriculum data found in arumiforge/sinaubareng (audit in `docs/sinaubareng-audit.md`): the source regulations are copied to `sources/` and three sets are built from them, each in its own PR: `mapel` (R-08) for every level — SD, SMP, SMA, SMK, SLB, kesetaraan from Permendikdasmen 13/2025 (with 12/2024) and RA/MI/MTs/MA/MAK from KMA 1503/2025 — with sinaubareng's checked SD/MI and MI tables used as a cross-check, not copied blindly; `capaian-pembelajaran` (R-15) for all subjects and phases from Kepka BSKAP 046/H/KR/2025, its amendment Kepka BKPDM 020/2026 (religion) and SK Dirjen Pendis 9941/2025 (madrasah); `kerangka-tka` (R-16) from Perka BSKAP 047/H/AN/2025 and Kepmendikdasmen 56/2026. App content curated by SIGRAK (topics, TP/ATP, catalogs, taxonomy, level profiles, regulation digests) stays in the app. School coordinates (latitude/longitude from referensi.data NPSN pages) are added to `sekolah` later for all units, as a separate crawl under F-029 (R-17). The user makes sinaubareng private because its sources include personal data.

## F-031 — Printed errors in official tables; Bahasa Inggris transition for SD/MI only (2026-11-26)
Status: accepted (user, 2026-11-26: "64, catat yang tercetak", "Hanya SD/MI", "Pasal 33 sudah cukup")
Decision: When a cell of an official table contradicts the table's own printed totals and the arithmetic shows which value is meant (e.g. Permendikdasmen 13/2025 Tabel 20 prints intrakurikuler 54 where the row total 64 and the table total 992 need 64), a data set stores the value the totals require, keeps the printed one beside it (`printed_*`) and lists the case in the set's `errata` with page and reason. When the totals cannot tell which cell is wrong, rows and totals stay as printed and the erratum is marked `unresolved`. Nothing is corrected silently. In `mapel`, Bahasa Inggris in SD/MI grades III–VI carries the transition of Permendikbudristek 12/2024 Pasal 33 huruf a (elective by school readiness until 2026/2027, compulsory from 2027/2028); SDLB/MILB tables keep Bahasa Inggris as printed, without that transition.

## F-032 — `capaian-pembelajaran`: full content; religion CP from Kepka BKPDM 020/2026 in a second, checked step (2026-11-26)
Status: accepted (user, 2026-11-26: "Bertahap, diperiksa", "Lengkap")
Decision: The set keeps, per subject, Rasional, Tujuan, Karakteristik, the element table with descriptions, and the CP per phase and element, from Kepka BSKAP 046/H/KR/2025 (Lampiran I–V, parsed from the text layer) and SK Dirjen Pendis 9941/2025 (madrasah). The religion CP of 046 (Lampiran II I.1–I.6, Lampiran V I.1–I.6) is left out because Kepka BKPDM 020/2026 replaced it; 020 is a scan, and its OCR has systematic errors (Al-Our'an, lost diacritics, ; read as ,), so it comes in a later PR: SD phases A–C from sinaubareng's word-by-word checked transcription, phases D–F and the special-education religion CP read and checked against the page images. Raw OCR text is never published as data.

## F-033 — `kerangka-tka`: sample questions included; category limits from press reports, marked secondary; SMA/SMK later (2026-11-27)
Status: accepted (user, 2026-11-27: "sma/smka nanti. contoh soal ikut dimasukkan. Batas nilai untuk kategori Baik/Memadai/Kurang"; "Masukkan, tandai sekunder")
Decision: `kerangka-tka` keeps the sample questions of Perka BSKAP 047/H/AN/2025 part IV in full (stimuli with their texts, questions, options or statements, keys as printed, figures cut from the page renders), with mislabelled item forms recorded as errata rather than corrected. The category limits for TKA results are not stated in any regulation found (Kepmendikdasmen 56/2026, Juknis 017/F/AN/2026), so the 2026 limits reported from the Pusmendik briefing (Kurang < 50, Memadai 50–< 76,67, Baik ≥ 76,67, istimewa ≥ 95, every subject, SD/MI and SMP/MTs) are stored with `confidence: secondary` and their sources, and the conflicting report for Matematika SMP (33,33 / 56,67) is kept beside them, unresolved. Replace both with an official document when one appears. The SMA/SMK framework is added later, when BSKAP publishes one.

## F-034 — Third-party works for education, with credit (2026-11-27)
Status: accepted (user, 2026-11-27: "teks puisi dan ulasan, juga semua hal karya pihak lain yang bisa digunakan dengan menyertakan pemilik asli bisa digunakan. dan tujuan besarnya untuk pendidikan.")
Decision: Fondasi data may include works of third parties (poems, articles, screenshots, images) when they serve education and their owners are credited. Each such item carries an `attribution` (credit line naming the owner and where it was published or printed; owner and URL where known) and THIRD_PARTY_NOTICES.md lists it; apps that show the item show the credit with it. Where no owner is printed, the publishing document (e.g. the regulation) is credited. Licences that forbid this use, or a request by an owner, still win: such an item is removed. First applied to the sample questions of `kerangka-tka` (F-033).

## F-035 — Administrative boundaries from BIG, simplified, added per regency (2026-11-27)
Status: accepted (user, 2026-11-27: "Tingkat ketelitian: ±11 m. sementara untuk kudus dulu.")
Decision: Village and district boundaries come from Badan Informasi Geospasial's Basis Data Batas Wilayah
Administrasi (Edisi Juni 2026), the official source keyed by Kemendagri codes; it is Informasi Geospasial Dasar and
open by law (UU 4/2011 Pasal 12 huruf e, Pasal 42), credited as "Sumber: Badan Informasi Geospasial". GADM
(no redistribution), OpenStreetMap (ODbL, incomplete) and the 2020 BPS/OCHA set (BPS codes) are not used;
cahyadsn/wilayah_boundaries (MIT) may serve as a cross-check. `data/batas-wilayah` holds GeoJSON per regency for
desa and kecamatan, simplified to about 11 m on shared arcs so neighbours stay together; districts are the union of
their villages. Regencies are added on demand, Kabupaten Kudus first, then all 35 regencies of Jawa Tengah (user,
2026-11-27: "tambahkan juga untuk seluruh jawa tengah"); the set stops there until the user asks for more (user,
2026-11-27: "cukup jawa tengah dulu"). Full-precision downloads are kept outside the repository
(65 MB for Jawa Tengah); `sources/batas-wilayah/SOURCE.txt` records the fetch time and `content_sha256` of every
regency, and only Kudus's download stays in `sources/batas-wilayah/` as a sample that rebuilds its files. Coordinates
have 6 decimals; arcs where rounding to 6 decimals would make a ring cross itself (BIG's own rings do not) keep up to
9 decimals, listed per regency in the manifest (`villages_with_more_decimals`). Full precision for apps is not stored in Fondasi or in
any bucket or drive: each server fetches it from BIG itself with `batas-wilayah.py presisi`, which refuses content
that differs from the `content_sha256` Fondasi recorded per regency (user, 2026-11-27: "pilih A, server ambil
langsung dari BIG"). Apps show the boundary status and never present a boundary as legal.

## F-036 — `sekolah` coordinates: nothing guessed, outliers kept and flagged, sign and swap fixed only when they fit (2026-11-27)
Status: accepted (user, 2026-11-27: "Null + alasan", "Simpan titik + tandai", "Perbaiki bila pas")
Decision: R-17 adds `lintang`/`bujur` from each unit's detail page (`/satpen/detail/<npsn>`) to `sekolah`, with `koordinat_cek`, `koordinat_perbaikan` and `koordinat_sama`. A unit whose page prints no pair or 0 keeps `null` with the reason (`kosong`, `nol`); no point is estimated from region centroids. A pair that lies in Indonesia but outside the unit's regency is kept as printed and flagged (`provinsi`, `luar_provinsi`), so apps can filter it; nothing is moved silently. A pair whose latitude sign was lost or whose Lintang/Bujur are swapped is corrected only when the corrected pair lies in the unit's own regency; the rule goes to `koordinat_perbaikan` and the printed values to the manifest's `coordinate_errata` (as F-031 does for tables). Any other pair outside Indonesia is `null` (`luar_indonesia`). The region check uses simplified regency boundaries (cahyadsn/wilayah_boundaries, MIT) with a 5 km margin and, for points at sea or on small islands, the nearest regency within 50 km. `koordinat_sama` counts units sharing exactly the same pair. Default pairs the source fills in (a pair used by 10 or more units in 3 or more regencies, e.g. -5.443757, 114.421127 at sea off Sumenep, used by about 4,900 PAUD units across Indonesia) are not locations: they become `null` with `koordinat_cek: bawaan` and are listed in the manifest (user, 2026-11-27: "Null, alasan 'bawaan'").

## F-037 — `atletik-rekor`: PASI and World Athletics lists, holders as published, championship records later (2026-11-28)
Status: accepted (user, 2026-11-28: "daftar kejuaraan gunakan seadanya dulu"; World Athletics lists "Rekor dunia
senior, Rekor dunia U20, Prestasi terbaik dunia U18, Rekor Asia"; holders "Lengkap dengan tanggal lahir"; national
records from Wikipedia marked secondary when PASI is not reachable)
Decision: R-11 uses the championships already covered (F-027) and does not wait for the user's list. `atletik-rekor`
holds the Indonesian national records senior, U20 and U18 from PASI's own tables at www.pbpasi.org (the federation's
site; pasi.or.id, tried before, does not resolve), and World Athletics' world records, world U20 records, world U18
best performances and Asian records from worldathletics.org/records. Because PASI's official tables were found,
Wikipedia's list is not used as data: it only cross-checks the PASI senior tables, and every difference is listed
in the manifest's `cross_check_wikipedia` without changing the PASI values. Holders appear exactly as the federations
publish them: name, birth date (or year), PASI province (mapped to the `wilayah` code) or World Athletics country.
This is an exception to the rule "no athletes' private details" for record holders only, because the records are
public results the federations publish with these fields; nothing else about a holder is stored, and a holder who
asks to be removed is removed from the set (as F-034 does for owners). PASI's printing errors follow F-031: a mark
with only one possible reading is normalised with a `resolved` erratum; impossible dates, holders older than the age
group on the day of the record, and one athlete printed with different birth dates stay as printed with
`unresolved` errata. Championship records (O2SN, POPDA, POPNAS, championships the user runs) and U16/U14 national
records are added when an organiser publishes them or the user gives the list.

## F-038 — Dapodik exports: structure only, files never kept (2026-11-28)
Status: accepted (user, 2026-11-28: sent five exports from the Dapodik application; chose "Catat susunan kolom")
Decision: Exports from Aplikasi Dapodik that a school sends are used only for their structure: sheet names, header
rows and column headers of the list exports, and the sections, field labels and table headers of the PTK form. The
files themselves are never committed, because they name the school's operator and, once filled, carry personal
data of students and staff (one PTK form arrived filled); `sources/ekspor-dapodik/SOURCE.txt` records only their
size and SHA-256. The converter refuses to write when any source value would appear in the output. The result is
the set `ekspor-dapodik`, which apps use to read Dapodik exports. Option values with their codes are not in the
exports, so `referensi-dapodik` (R-07) stays open; if a school sends a filled export again, the same rule applies.

## F-039 — `referensi-dapodik`: labels as the interface shows them, codes later from the web service (2026-11-28)
Status: accepted (user, 2026-11-28: sent the option catalog and web service field lists of their read-only Dapodik
tool after the code tables could not be found in the exports)
Decision: `referensi-dapodik` starts with the option labels observed in the Dapodik 2027 interface, in the order
shown, exactly as printed (spelling such as "Katholik", "Budha", duplicate labels, the two income band sets, labels
that look mistyped as unresolved errata, F-031), with `codes: null`. Apps never derive a code from the position. The
codes are filled later from the Dapodik local web service, which returns each `*_id` with its `*_id_str` label; the
set already lists the service's endpoints and fields and the 21 GTK detail categories. Reports of the user's tools
that describe one school (class groups, counts, paths) are not kept; their SHA-256 is recorded. skema-siswa keeps its
own option lists; mapping them to Dapodik is decided in each app.

## F-040 — School administration feature catalog (2026-11-28)
Status: accepted (user, 2026-11-28: "nah ini maksud saya sebagai katalog fitur administrasi")
Context: Arumi Studios will build apps for school administration. The user wants a map of the administration that
already runs in schools, built from three sources: online services offered to schools (an online school administration platform first, public
feature pages only, never the inside of the app or its data), field observation, and the official documents that
set the standard ("kita memetakan kebutuhan administrasi yang sudah ada dan berjalan di lapangan").
Decision: `docs/school-admin.md` is the catalog: 38 features (`ADM-01`…) in six groups (data induk, kurikulum dan
pembelajaran, kesiswaan, tata usaha, keuangan, komunikasi), each with users, data sensitivity (R/P/S), the Fondasi
rules and data sets it uses, a priority (Inti, Lanjutan, Tambahan) and its basis: the sources that show the need
(`Pr` services, `La` observations, `Re` official documents), recorded in registers on the same page. Needs no source
shows yet (mutasi, alumni, supervisi, BK, UKS, kepegawaian, sarpras, perpustakaan, rapat…) are listed as `usulan`
until an observation or an official document confirms them. Observations keep no personal data. It also sets rules for
the sensitive features: biometric attendance, counselling records and points, internal reports next to e-Rapor and
Dapodik, money, notifications. Fondasi holds the catalog and the rules; features are built in the apps (F-015), and
each app records in its own `D-…` which ones it builds. IDs stay stable. Gaps become data or schema work in Fondasi
from official sources only: `skema-ptk`, BOSP components, archive classification codes, the 7 Kebiasaan Anak
Indonesia Hebat, assessment and report rules.

## F-041 — `skema-ptk`: staff schema on the Dapodik PTK form, mapped and checked, lists pending until R-07 (2026-11-29)
Status: accepted (user, 2026-11-29: "mulai skema-ptk")
Context: ADM-02 and ADM-25 (F-040) need a staff record like `skema-siswa`. Fondasi holds the structure of the Dapodik
2027 PTK form and exports (F-038) and the option labels, GTK categories and web service fields (F-039), but not the
labels of most staff option lists.
Decision: `skema-ptk` is a schema written by Arumi Studios in the `skema-siswa` format (text source, generated JSON,
version = authoring date; basis versions in `basis`). Each field records the PTK form field, export column and getGtk
field it maps to, and each detail table its GTK category; the converter refuses to build unless every item of the
form, the exports, getGtk and the GTK categories is mapped or listed as not mapped with a reason. Every field has a
sensitivity (R/P/S, `docs/school-admin.md`); groups are the need-to-know permission units of `docs/school-data.md`
(F-023). Option lists are written only where generic and already shared (jenis kelamin, ya/tidak, semester), are
referenced in `referensi-dapodik` where labels exist (codes null), and otherwise stay empty and pending until their
official labels and codes are in Fondasi (R-07, web service `*_id_str`); pangkat/golongan comes later from BKN.
Apps never invent official-looking values or codes. Form conditions ("Jika PNS"…) become `hide_if` when those lists
are filled. App-only fields (titles, WhatsApp, teaching year and semester, document archive) have no Dapodik mapping.
Open: a doubled "Pangkat Golongan" column in RIWAYAT KEPANGKATAN (kept as `kolom_z`, unresolved erratum).

## F-042 — `komponen-bosp`: the juknis in force, one version per guideline, no invented codes (2026-11-29)
Status: accepted (user, 2026-11-29: "Data rujukan administrasi"; details chosen conservatively by the session)
Context: ADM-29 (F-040) classifies BOSP spending and produces the reports. The guideline in force is Permendikdasmen
8/2026 (set 2026-02-05; revokes 8/2025; no amendment found on 2026-11-29). It names components by letter but prints
no account codes; ARKAS keeps its own lists. The ministry's own copy (ditsd, JDIH) does not answer from the cloud.
Decision: `komponen-bosp` stores one guideline per version (the date the regulation was set). A component is
identified by its set key and printed letter; apps store that pair and the guideline version on each spending entry
and show the version on reports. When a new juknis appears, a new version is built and existing entries keep the
version they were recorded under. Account codes enter only from an official published list, as a separate field or
set, never derived from component names. The source copy is the Biro Hukum SALINAN ("sesuai dengan aslinya") that
Dinas Pendidikan Kabupaten Lebak publishes, cross-checked against the ministry's Buku Saku BOP PAUD 2026; a byte
comparison with the ministry's copy and the ARKAS code lists are requested in R-19. Printing errors are kept as
printed (F-031). Tahap I/II payment shares are in PMK 119/2025 and not in this set.

## F-043 — `klasifikasi-arsip`: which classification each school uses (2026-11-29)
Status: accepted (user, 2026-11-29: "Data rujukan administrasi"; details chosen conservatively by the session)
Context: ADM-24 (F-040) numbers letters with an archive classification code. Public schools are units of the
regional government's education office (UU 23/2014), madrasah negeri are units of Kemenag, and Kemendikdasmen's own
archive rules (Permendikdasmen 7/2026) cover only the ministry's work units.
Decision: Apps choose the scheme from `sekolah` (status and form). Public SD, SMP, SMA, SMK, SLB, TK and SKB use
Permendagri 83/2022 Lampiran B (education under 400.3), or their region's Perkada where it re-issues or adds codes.
Madrasah negeri (RA, MI, MTs, MA, MAK) use KMA 44/2010 until a newer KMA is found (R-20). Private schools and
madrasah are not regulated: they default to the scheme of their supervising office and may keep their own codes.
Printed code errors that break the printed hierarchy are stored as the code the structure requires, with the
printed one kept in `printed_code` and the reason in `errata` (a resolved erratum, F-031); labels stay as printed.
Section A (Kemendagri itself) is kept for completeness. Letter-number layout (tata naskah dinas) and retention
schedules (JRA) are separate follow-ups.

## F-044 — `kebiasaan-anak-hebat`: every printed variant kept; the guides' 2/3 rule by default (2026-11-29)
Status: accepted (user, 2026-11-29: "Data rujukan administrasi"; details chosen conservatively by the session)
Context: ADM-17 (F-040) records the 7 habits. The SEB and the six guides name two habits Beribadah and
Bermasyarakat; the recap forms and the ministry's RCHK workbook print Taat Beribadah and Aktif Bermasyarakat.
Definitions differ slightly between guides. The guides call a month "sudah terbiasa" at ≥ 2/3 of its days; RCHK uses
three categories (> 20, 11–20, < 11 days).
Decision: The set stores every printed variant with its documents and picks none. Apps show `label` and the
definition of the child's level (the parents' guide on parent screens) and use `label_recap` in recap exports.
Monthly conclusions use the guides' rule (two categories, ≥ 2/3 of the days of that month) by default; the RCHK
categories are used only for export to the RCHK workbook. Journals are personal data about a child
(`docs/school-data.md`). Version = the SEB's date (2025-01-16), since the guides are dated only "Maret 2025". The
guides are large, so they are pinned by SHA-256 and fetched by the converter instead of kept. Per-habit tips for
teachers and parents are left for a later version.

## F-045 — `asesmen-rapor`: regulations are rules, the guide's options are school defaults (2026-11-29)
Status: accepted (user, 2026-11-29: "Data rujukan administrasi"; details chosen conservatively by the session)
Context: ADM-11 (F-040) needs the official report structure and grading rules. The binding rules are
Permendikbudristek 21/2022 (Standar Penilaian, not replaced as of 2026-11-29), Permendikdasmen 10/2025 (SKL) and
13/2025, and KMA 1503/2025 for madrasah. The details are in BSKAP's Panduan Pembelajaran dan Asesmen (Juli 2025), a
guide that leaves most choices to the school.
Decision: Apps follow the regulations as rules and treat the guide's format and processing options as defaults the
school can change (`school_decides`): achievement criteria (KKTP) and intervals, the final-grade method (pembobotan,
persentase, rata-rata or another), Fase A with or without numbers, attendance limits, promotion and graduation
criteria, the ijazah grade. Formatif results never enter the final grade. No national predicate is shown, because
none exists. The report carries at least the 12 components (SD–SMK) or 8 (PAUD), and the app shows the set version
it follows. Madrasah apps use the same structure until the Ditjen Pendis guideline is in (R-22). The SKL copy comes
from JDIH Kota Surabaya because the ministry's Ruang GTK entry links the wrong file. The guide's worked examples keep
their invented pupil names as printed (fictional, not personal data). Version = the newest dated source (KMA
1503/2025), as in `mapel`.

## F-046 — Typing practice module: levels by skill, presentation by age (2026-11-29)
Status: accepted (user, 2026-11-29: "setuju, tulis spesifikasinya")
Context: The user wants a module in the school apps that adapts an online typing tutor: learning to
type, practice, grouping by age, a profile per student and progress tracking, without games. Interview answers: PC
lab and laptops with a physical keyboard; SD/MI kelas 1–6 and SMP/MTs first; teachers give assignments, targets and
grades; "chart bukan chat" (charts, no chat). The user then pointed out that grouping by class fails in some regions,
where SMP students still need the level of SD kelas 1–3 or 4–6.
Decision: `docs/typing-practice.md` specifies the module (catalog `ADM-39`). What a student practises is set by a
**level** (Tingkat 1–8, keys and skills) from a placement test, passing levels and the teacher, never by class. The
class only sets the **age group** (SD awal, SD atas, SMP; SMA/SMK later), which decides presentation, vocabulary,
session length and the speed needed to pass. Accuracy needed is the same for all. Students never see a class equivalent
("setara kelas …") or rankings. Measurement is shared by every app (5 characters per word, corrected errors still count,
pauses over 15 s excluded, paste rejected). The server checks summaries and only flags implausible ones. Keystroke logs
exist only for graded tests and are deleted after recompute and lock (≤ 30 days). Grades default to each student's own
level target: nilai = 100 × (0.6 × accuracy part + 0.4 × speed part), tuntas at the school's KKTP, exported to ADM-11.
Lab computers use a teacher-started lab session with a class code and a 4-digit PIN (pictures for SD awal); this
exception to the password rules holds only inside such a session, for one class, at most 2 hours, for this module
only. Pass criteria are starting values to calibrate after a pilot. Lessons and word banks are written in Indonesian
by Arumi Studios, nothing copied from other tutors, and become the planned Fondasi content set `latihan-mengetik`.
Apps build the module (F-015).

## F-047 — `bimbingan-konseling`: a draft research map first, the decision on what becomes Fondasi later (2026-11-30)
Status: accepted (user, 2026-11-29: map everything 2024–2026 on BK for SD/MI and SMP/MTs, make it data in Fondasi,
then review whether it should become Fondasi "karena kaitannya dengan implementasi di sistem"; interview answers:
everything as data sets; all four kinds of online services; copy instrument items when the owner publishes them;
fewer items read in depth)
Context: ADM-21 (F-040) was `usulan` with no source. BK changed a lot in 2025–2026: Permendikdasmen 11/2025 (guru
BK workload, guru wali from SMP up), the 7 Jurus BK Hebat programme (Kepdirjen GTKPG 17/B/HK.03.01/2025), and
Permendikdasmen 6/2026, which ended TPPK and Satgas on 9 January 2026 and moved serious cases to regional Pokja.
Permendikbud 111/2014 is still the base and is being reconceptualised.
Decision: `data/bimbingan-konseling` holds the map as a **draft** set: the official structure of BK services with
every quote checked against pinned documents (`struktur-layanan.json`), curated research notes per kind (regulations
and programmes, studies, good practices, apps and online services from public pages only, webinars, instruments) and
27 candidate features with their basis (`fitur-sistem.json`); `docs/bimbingan-konseling.md` summarises it with the
questions for the review. Nothing in it binds an app yet: ADM-21 stays the catalog entry until the user decides which
parts become rules or reference data. Instrument items are stored only when the owner publishes them openly
(government modules); copyrighted instruments are references only. No personal data: officials by role, researchers
as published authors, official hotline numbers only. Version = the read date (2026-11-29), since the set mixes many
sources; each item keeps its own dates.

## F-048 — BK review: structure, safe-school workflow and roles become Fondasi; ADM-21 splits in three (2026-11-30)
Status: accepted (user, 2026-11-30, review of F-047, four questions answered in turn)
Context: F-047 put the BK research map in as a draft and asked four questions.
Decision:
1. **What becomes Fondasi.** (A) `struktur-layanan.json` and the SKKPD lists (`instrumen.json` IN-001, IN-002) are
   reference data apps follow. (B) The safe-school case workflow that replaces TPPK (Permendikdasmen 6/2026,
   Kepmendikdasmen 17/2026) and (C) the roles per level with their access become shared rules. (D) The research notes
   become rules only through the `system_implications` of high- and medium-confidence items, filtered, merged and
   rewritten with their ids; low-confidence items stay notes. All of it is written in `docs/counselling.md`, which is
   binding for apps that build these features; the data set stays as the evidence behind it.
2. **Catalog.** ADM-21 splits in three: ADM-21 Bimbingan konseling (guru BK; guru kelas in SD/MI), ADM-40 Budaya
   sekolah aman (owner kepala sekolah, Inti, a legal duty since January 2026), ADM-41 Pendampingan guru wali (SMP/MTs
   and up).
3. **Madrasah.** MI/MTs use the Kemendikdasmen workflows as good practice, with a visible note on the legal basis;
   Kemenag's channel AMAN is added; guru wali in MTs is available but off by default; brief R-23 looks for Kemenag rules
   and the section is revised when found.
4. **Instruments.** Apps build only openly published government instruments; Arumi Studios writes its own
   need-assessment questionnaire by the four bidang and SKKPD, piloted and calibrated, as the planned content set
   `angket-kebutuhan-bk`; copyrighted instruments are not built (a licensed school imports its own items or uploads
   results); no clinical screening in school apps (CKG belongs to the health system).

## F-049 — `angket-kebutuhan-bk`: need statements, three versions, a safety block only in named mode (2026-11-30)
Status: accepted (user, 2026-11-30: "susun angket-kebutuhan-bk sekarang"; interview answers: need statements on a
4-point scale, the safety items as a separate optional block, versions SD awal, SD atas and SMP)
Context: F-048 (I-02) asked Arumi Studios to write its own need-assessment questionnaire, because the official guides
print only the instrument types and a tabulation example, and AUM, DCM and ITP are owned by others.
Decision: The content set `angket-kebutuhan-bk` holds the questionnaire written by Arumi Studios: every item is a need
statement starting with "Aku ingin" (a skill or knowledge to gain, never a problem or label), answered *Tidak perlu,
Sedikit perlu, Perlu, Sangat perlu*; SD/MI kelas 1–3 use three options with pictures, read aloud by the teacher or a
parent while the child chooses (12 items), SD/MI kelas 4–6 have 24 items, SMP/MTs 40, equal per bidang, every SKKPD
aspect covered in the two upper versions. Results are class and grade profiles (percent "needed", mean per bidang,
item ranking, at least 5 answers); in named mode the penanggung jawab BK sees each pupil's "Sangat perlu" items as
suggestions, with no total score and no ranking. The safety block ("Kalau kamu ingin bicara": being hurt, unsafe at
home, unwanted touching, persistent sadness for SMP, wanting to talk now) appears only in named mode in SD kelas 4–6
and SMP, only when the school confirms follow-up within one school day; each "Ya" is a private task routed to ADM-21's
high-risk protocol or ADM-40, never a class statistic. No safety block for kelas 1–3. Every version ends with the help
lines (SAPA 129, Healing119 for SMP, 112). Status `uji-coba` until the calibration steps in the set are done
(read-through with pupils, pilot of at least 150 pupils per version, item-total r ≥ 0.30, alpha ≥ 0.70 per bidang);
until then it plans classical and group guidance only.

## F-050 — Madrasah follow a Kemenag profile; CKG Sekolah stays with the puskesmas (R-23, 2026-11-30)
Status: accepted (user, 2026-11-30, interview after brief R-23: "Profil Kemenag", guru wali in MTs on by default,
KMA 736/943 used now with a note on the source)
Context: F-048 let MI/MTs use the Kemendikdasmen workflows as practice until brief R-23 found Kemenag rules. R-23
(three research sub-agents) found that Kemenag did not adopt Permendikdasmen 6/2026: KMA 736/2026 (19 May 2026,
teacher workload) and KMA 943/2026 (27 July 2026, its amendment) still credit a *tim pencegahan dan penanganan
kekerasan* in every madrasah, sized by pupil numbers; PMA 73/2022 sets the sexual-violence procedure (report to the
kepala madrasah, clarification within 1×24 hours, police report when confirmed, another route when the head is
reported); complaints escalate to Kemenag's Satgas Anti Kekerasan through AMAN; KMA 736 also gives guru wali to
MTs/MA/MAK and counts guru BK work in rombel (at least 3 per year). The KMA texts were read from signed scans on Google
Drive linked from teacher blogs, not from kemenag.go.id. R-23 also found the CKG Sekolah juknis (Kepmenkes
HK.01.07/MENKES/770/2025) and the Kemenkes pocket book of October 2026 that prints the MMYS V.1 screening items under a
reproduction ban, and the PSKP report on the on-the-job phase of 7 Jurus BK Hebat (PN-20).
Decision:
1. `counselling.md` §7 is rewritten as the **Kemenag profile** (M-01 … M-09): guru BK workload in rombel; ADM-40 in
   madrasah keeps the school team with the KMA 736 size table and jtm credit; PMA 73/2022 steps for sexual violence
   with the 1×24-hour legal deadline and the route when the head is reported; for other violence the ADM-40 school
   track as practice, escalation to the Kemenag Satgas through AMAN instead of the Pokja; AMAN next to SAPA 129;
   Kemenag's words (murid, kepala madrasah, Matamuda). The TPPK closing rule applies only to Kemendikdasmen schools.
2. Guru wali (ADM-41) is **on by default in MTs**, as in SMP; MI has none (M-06, W-01).
3. The KMA 736/943 scans are used as the basis now, recorded as secondary sources; the narrowed brief R-23b looks for
   the official copies, KMA 83/2023 and a Satgas decree, and §7 is revised when they differ (M-09).
4. CKG: K-15 is kept and sharpened: the app never hosts a screening questionnaire or scorer, never imports results;
   teachers who help the puskesmas use its forms and keep no copy; K-15a lists the follow-up schools do give
   (education packages, accompaniment after the puskesmas hands a case back). MMYS V.1 is recorded as IN-060 without
   items (official and openly published, but not openly licensed; F-048 point 4).

## F-051 — Madrasah sexual-violence intake follows KMA 83/2023; the report form is the madrasah's own channel (R-23b, 2026-11-30)
Status: accepted (user, 2026-11-30, interview after the R-23b intake: optional receiver, own form with AMAN as
escalation, and all four additions)
Context: R-23b brought the official JDIH Kemenag copies of KMA 736/2026, KMA 943/2026, KMA 83/2023 and SE Sekjen
19/2026, the KemenPPPA Satuan Pendidikan Ramah Anak guideline (2021) and the official Berita Negara copy of
Permendikbud 111/2014. KMA 736/943 match the scans F-050 relied on (BK workload, team table row j, guru wali row s
unchanged), so M-01, M-02 and M-06 stand. KMA 83/2023, the handling guideline of PMA 73/2022, lets a madrasah appoint
an officer or unit that receives and records reports and passes them to the kepala and wakil kepala madrasah, expects
electronic reports through the madrasah's own official channel, ends clarification in a signed Berita Acara, and sends
reports up to a ministry-level Satgas PPKS. No Satgas Anti Kekerasan decree, no Kemenag BK guideline and no KSKK
Madrasah Ramah Anak juknis exist on JDIH Kemenag. The official 111/2014 differs from the SALINAN mirror only in
wording details (Pasal 1 angka 5 without the LB schools; the Lampiran still names SDLB and SMPLB).
Decision:
1. **M-03**: the madrasah may designate a receiver (an officer or its KMA 736/943 team) as the KMA 83 *petugas atau
   unit*; with none set, reports go straight to the kepala madrasah. The 1×24-hour clarification deadline of PMA 73
   stays; the clarification ends in a *Berita Acara Klarifikasi* signed by the head, the reporter and the reported
   person; outside partners (police, KPAI, LPSK, UPTD PPA) when the madrasah lacks the means; reports go up Kankemenag →
   Kanwil → Ditjen Pendis, coordinated by the ministry's Satgas PPKS.
2. **M-05**: the app's report form is the madrasah's *saluran pengaduan resmi* and always collects the report; AMAN and
   SAPA 129 are external channels and the escalation route. The option to hand reports to AMAN instead is dropped.
3. **M-02 and S-12**: madrasah phone rules cite SE Sekjen 19/2026, and the violence prevention team joins monitoring of
   the phone policy (SE E.1.l).
4. **SRA**: KemenPPPA's 2021 guideline is good practice only (tata tertib wording, complaint flow page for M-04 and
   S-12); no SRA profile per school.
5. Permendikbud 111/2014: quotes stay checked against the SALINAN mirror (the 43 MB official scan is not kept and its
   host does not answer the cloud); the differences are recorded in the converter's `DOCS` and in `SOURCE.txt`, and
   `struktur-layanan.json` is unchanged. K-15 and IN-060 are unchanged: the Kemenkes MMYS letter is on no `*.go.id` host.

## F-052 — Fondasi is a reference, not binding; every adoption goes through an interview (2026-11-30)
Status: accepted (user, 2026-11-30: "semua aturan di fondasi tidak mengikat, dan hanya sebagai rujukan, perlu
penyesuaian lagi sesuai kondisi masing-masing repo"; interview: only the commit rule stays mandatory everywhere, an
interview every time content is taken, update checks only on request, all existing wording changed)
Context: CLAUDE.md, the app pointer, the repository templates and some pages (F-048 for `counselling.md`) described
Fondasi's rules as rules apps follow or as binding. Each app has its own users, stack and constraints, so a rule that
fits one repository may not fit another, and Fondasi keeps changing as newer data arrives.
Decision:
1. **Reference only.** Every rule, standard, skill, template and data set in Fondasi is a reference for other
   repositories, not an obligation. A repository adopts what fits, adapted to its own conditions, and records the
   result as its own decision (`D-…`). Fondasi's decisions (`F-…`) bind only work inside Fondasi itself. Where a page
   says "binding", "must" or "apps follow", read it as the recommended default for an app that adopts it. This
   replaces the binding status of `counselling.md` in F-048 point 1 and the pointer line "Its decisions (F-…) apply
   here unless this repo records an exception".
2. **One exception:** the commit rule stays mandatory in every Arumi Studios repository: author and committer
   `Arumi Studios <arumiforge@gmail.com>`, no AI attribution anywhere (commits, PR titles, bodies, comments). Legal
   duties (personal data, child protection) still bind apps by law; Fondasi only describes ways to meet them.
3. **Interview every time.** Before an agent in another repository turns anything from Fondasi into new content there
   (a rule, a feature, a data set, a template, a skill), it opens an interview: what it wants to take, from which
   Fondasi page or set and version, what it would change for this repository and why, and what it would leave out. It
   writes nothing until the user answers, then records the answer as a `D-…` decision with the Fondasi source.
4. **Updates on request.** Fondasi is updated continually. An agent in another repository checks Fondasi for newer
   data or rules only when the user asks (for example "cek Fondasi"): it compares the repository's `fondasi.lock` and
   the `D-…` decisions that cite Fondasi with Fondasi's current versions and decisions, reports what is new and what it
   would mean, and takes nothing without the interview of point 3.
5. Wording: `CLAUDE.md`, `AGENTS.md`, `README.md`, `docs/app-pointer.md`, `docs/adopting.md`, `docs/data.md`, the
   repository templates, the `fondasi-*` skills and pages that said "binding" are rewritten to match.
