# Progress

Single source of truth for what is happening. Keep it short: move finished phases to `archive/` when they stop being useful.

Status values: `todo` · `in-progress` · `blocked` · `review` · `done`.
Owner = branch name or session label of whoever claimed the task.

## Current phase

**Phase R — total overhaul is active** (since 2026-11-27, D-388…D-411). SIGRAK is rebuilt on AdonisJS 7 + Inertia React 19 + PostgreSQL 18 (19 once 19.x matures, D-499), with its own copies of the Fondasi material (D-490). Feature freeze (D-406): the Phase 5 slices are rebuilt as R5. Nothing is ported from the removed Laravel build (D-407, D-411). Scope is SD/MI (D-396).

- **Done:** R0 (spikes, setup, decisions), R1 foundation, R2 staff console, most of R3 (`sigrak-1` live since 2026-12-02), UX-01…UX-05, UX-12b, UX-12c. Phases 0–3 (product docs) were done on 2026-11-01; Phase 4 designs are on hold.
- **Running:** R3-10 (ops stack, load test, items in the 2026-12-02 handoff note); Codex jobs in `ai/JOBS.md` (D-517).
- **Next:** R4 (new-stack docs with PDFs), R5 (Phase 5 slices, starting with P5-04 content core).
- **Decisions:** `DECISIONS.md` holds only what applies now (pruned 2026-12-07, D-433); removed IDs are listed at its end with what replaced them; the full log before pruning is at commit `ff759d53`.
- **Repository:** private `arumiforge/sigrak` with a clean history since 2026-11-27 (D-423); PR numbers below #94 in older task files refer to the previous repository. Server guides: `docs/server/`. Owner's handbook: `docs/handbook/index.html` (update it with every decision that changes it).
- **History:** the full phase tables are in `archive/progress-phases-2026-12-07.md`; older handoff notes in `archive/`.

## Open decisions blocking work

- Owner interview on the remaining open points (started 2026-11-27): `docs/drafts/open-questions.md` and the open rows of `docs/drafts/fondasi-uptake.md`. Settled: parents use the public chatbot without AI (D-443); legal checks are handled offline by the developer (D-444); the cloud environment uses the plain `sigrak` setup line (checked 2026-11-27).

## Open tasks

Every task that is not done, grouped by the phase it came from. Done rows are in `archive/progress-phases-2026-12-07.md`; add new tasks here.

### Phase 2 — data and technical docs · done

| ID | Task | Status | Owner | Depends on | Output |
|---|---|---|---|---|---|
| P2-09 | TP and ATP for five SD religion subjects | review | p2/p2-01-verify-religion-cp | P2-01 | `docs/data/curriculum/tp-atp-pendidikan-agama-sd-2026.json` |
| P2-10 | TP and ATP for five MI Kemenag subjects | review | p2/p2-01-verify-religion-cp | P2-02, P2-09 | `docs/data/curriculum/tp-atp-pai-bahasa-arab-mi-2026.json` |

### Phase 4 — add-on designs · on hold

| ID | Task | Status | Owner | Depends on | Output |
|---|---|---|---|---|---|
| P4-01 | Buku Induk and Dapodik sync design | blocked (upcoming, D-161) | main | D-157, D-158 | `docs/drafts/buku-induk-dapodik.md` |
| P4-06 | Design: assessment and rapor extensions (KKTP, diagnostic, remedial/enrichment, item analysis, kokurikuler assessment, 12-component rapor, catatan wali kelas, reflection, portfolio, kenaikan, kelulusan) | todo | — | D-213, D-214, D-215, P4-05 | Draft feeding P5-08 |
| P4-07 | Design: class and homeroom extensions (absence warning, class agreement, 7 KAIH, parent messages, home visits, health data, ekskul and Pramuka, tabungan, effective weeks) | todo | — | D-214…D-216, D-219 | Draft feeding P5-07 |
| P4-08 | Design: principal, operator, supervisor administration (supervisi PM, bukti kinerja, pembagian tugas and JTM SK, budaya sekolah aman, mutasi, inventaris sekolah, supervisor recap and mentoring) | todo | — | D-212, D-217, D-221…D-225, P4-12 | Draft feeding P5-09 |
| P4-09 | Design: console mapping of core vs add-on per feature | todo | — | D-211 | Draft feeding P5-10 |
| P4-10 | Design: e-Rapor SD and RDM export | todo | — | D-218, P5-08 | Draft |
| P4-11 | Design: Penyusun KSP and evaluasi KSP (after v1) | todo | — | D-209, D-217 | Draft |
| P4-19 | Design: assessment landscape (Peta Asesmen dataset shape, instrument tags, five-questions wizard, D-346 templates, Wave A) | todo | — | D-344…D-351, P4-18 | Draft + `docs/data/assessment/` |
| P4-29 | Curate the SD core subjects (PP, BIN, MTK, IPAS) with the D-364 checklist (CP vs official decree, TP cover CP, ATP order and JP vs 13/2025, fokus linked to TP, known issues closed, references) | todo | — | P4-23, D-364 | `docs/data/curriculum/sigrak-sd-2026-r1-umum.json` |
| P4-30 | Curate the other SD subjects (SB, PJOK, BIG, BJW, KTB, SSD, KKA) with the D-364 checklist (CP vs official decree, TP cover CP, ATP order and JP vs 13/2025, fokus linked to TP, known issues closed, references) | todo | — | P4-23, D-364 | `docs/data/curriculum/sigrak-sd-2026-r1-umum.json` |
| P4-31 | Curate the religion subjects, SD (PAI, PAKR, PAKT, PAH, PAB, PAKH) and MI (QH, AA, FIK, SKI, BAR), with the D-364 checklist; set `curation.status: curated` with reviewer and date | todo | — | P4-23, D-364 | `docs/data/curriculum/sigrak-*.json` |
| P4-22 | Data: `docs/data/taxonomy/` seed (facets A–H, codes, strengths, crosswalks) + regulation registry JSON, Tim Validasi review | review (Tim Validasi, D-113) | p4/p4-22-taxonomy-seed | P4-21 answers | `docs/data/taxonomy/` |

### Phase R — total overhaul · in progress

| ID | Task | Status | Owner | Depends on | Output |
|---|---|---|---|---|---|
| RS-42 | `setup.sh` sees the tunnel session behind `sudo` and inside tmux; `sigrak-setup.sh` blocks a built-in balloon driver through the kernel command line; IP allowlist sync waits for the first deploy | review | rs/rs-42-tunnel-session-balloon | RS-41 | `deploy/server/base/setup.sh`, `deploy/server/sigrak-setup.sh`, `deploy/server/files/usr/local/sbin/sigrak-host-resources` |
| UX-12 | Inertia SSR for public, sign-in and error pages; `ClientOnly`; auth and error pages restyled; sigrak.com home, Fitur, Harga, legal, Kabar/Acara/Cerita in React with studio blocks, cobe globe; Codex briefs 005–008 | partial | ux/ux-12-public-site | UX-01, D-435, D-503 | `tasks/UX-12-public-site.md` |
| R3-10 | First server trial on the production VPS (owner, D-485) | in-progress (`sigrak-1` live at S9; ops stack, load test and the items in the handoff note remain) | igi/vigilant-heisenberg-0zayzd | R3-09 | `tasks/R3-00-*.md` |
| R3 | Infrastructure per Fondasi and `docs/server/`: `deploy/compose.yaml` with replicas (D-415), nginx config (D-414), `deploy/server/sigrak-setup.sh` and `check-app` (D-416), tmux provisioning (D-418), cloudflared and Cloudflare Access (D-417), R2, backups with pgBackRest (D-404, D-405), GlitchTip (D-403), monitoring, DR runbook and standby VPS on Ubuntu 26.04 (D-413), Renovate (D-412, D-428), CalVer release workflow (D-420); the 2026-11-27 ops decisions: Ubuntu Pro (D-424), Portainer and the "SIGRAK ops" Access application (D-425), Better Stack, Uptime Kuma, Netdata and alerts (D-426), CrowdSec, WAF, Lynis, auditd, chrony, terminal tools (D-427), Trivy, gitleaks, SHA-pinned Actions (D-428), PgBouncer, PgHero, pgtune, Cloudflare caching (D-429), Backrest, bucket locks, monthly restore drill (D-430), SPF/DMARC (D-431), Plane CE as `sigrak-plane` (D-440); proposals still ☐ in `docs/server/rekomendasi-tambahan.md` only after the owner decides | in-progress | r3/r3-00-plan | R2 | split in `tasks/R3-00-infrastructure-plan.md` |
| R4 | New stack docs replacing the removed ones (architecture, server setup, coding standards, export and localization, monitoring, local setup) + update the developer handbook, with Indonesian PDFs | planned | — | R1, R3 | — |
| R5 | Rebuild the Phase 5 slices on the new stack in D-392 order (content core, templates, Di Kelas, assessment, portals, business, chatbot D-393/D-394, TKA add-on last) | planned | — | R1, R2 | — |

### Phase R side tasks (2026-11-27 interview, D-423…D-440) · todo

| ID | Task | Status | Owner | Depends on | Output |
|---|---|---|---|---|---|
| RS-01 | Decision-log pruning, D-001…D-150: tag `decisions-before-prune` first; delete superseded entries, rewrite partly superseded ones to what still applies; never reuse IDs (D-433) | todo | — | R0-14 merged | `DECISIONS.md` |
| RS-02 | Decision-log pruning, D-151…D-330 (D-433) | todo | — | RS-01 (tag) | `DECISIONS.md` |
| RS-03 | Decision-log pruning, D-331…D-440 (D-433) | todo | — | RS-01 (tag) | `DECISIONS.md` |
| RS-04 | Fix references to removed IDs in `docs/final/`, task files and the handbook; move the Phase 0–5 tables of this file to `docs/agent/archive/` (keep open tasks reachable) (D-433) | todo | — | RS-01…RS-03 | `docs/final/`, `docs/agent/` |
| RS-05 | Notes site `note.sigrak.com` (temporarily `*.workers.dev`): Workers static assets in the existing Worker `sigrak-note` (wrangler `name = "sigrak-note"`) with handbook, `docs/server/` guides, runbook; GitHub Action with wrangler on changes to `main`; Actions pinned to SHAs. The owner reports Access on `workers.dev` and preview URLs and both secrets are in place; check before the first deploy (D-436) | todo | — | — | `.github/workflows/`, notes site source |
| RS-06 | Marketing site: sitemap, page drafts and legal drafts (`/syarat-penggunaan`, `/kebijakan-privasi`, `/perlindungan-data-murid` under UU PDP; versioned, "berlaku sejak"); lawyer review before launch, offline by the developer (D-435, D-444) | review (owner answered, D-459, D-460; three small items left in its README) | rs/rs-18-layers-r0-08-gate | — | `docs/drafts/marketing-site.md`, legal drafts |
| RS-07 | Plane integration design: masked worker calls, signed internal webhook endpoint, status back to SIGRAK and the reporter, switch-off and export (D-439, D-440) | review (all owner questions answered, D-453…D-455, D-457, D-461) | rs/rs-18-layers-r0-08-gate | — | `docs/drafts/plane-integration.md` |
| RS-08 | Impeccable (pbakaus/impeccable) review: move useful checks into SIGRAK's UI rules; Fondasi gaps to `docs/drafts/fondasi-uptake.md` (D-434, D-421) | todo | — | — | UI rules, uptake notes |
| RS-09 | Incident runbook, routine maintenance schedule and status-page guide, in Indonesian in `docs/server/` (D-432) | review (owner values filled, D-465; developer placeholders wait for R3) | rs/rs-18-layers-r0-08-gate | — | `docs/server/` |
| RS-10 | Market and competitor research, part 1: continue `docs/final/research-digest.md` §11 (app benchmarks), SD/MI first | todo | — | — | research digest |
| RS-11 | Market research, part 2: differentiation, innovation areas, market gaps; how good practice, research and seminars (Bank Praktik Baik, D-439) become features | todo | — | RS-10 | research digest, draft |
| RS-12 | HaKI materials: philosophy, history (without the legacy brand, D-360), background, guidebook; needs an owner interview on the history; filed after the PT exists (D-438) | todo | — | owner interview | `docs/drafts/haki/` |
| RS-13 | Fundamentals handbook for the owner (several sessions), published on the notes site (D-436) | todo | — | RS-05 for publishing | handbook source |
| RS-15 | Agent pre-check of draft data against official sources: CP, taxonomy and regulation registry, regulation extracts, calendars; flag doubtful items with reason and source location (D-447) | review (82 flags, 9 high; `docs/drafts/data-precheck/README.md`) | igi/dazzling-franklin-5i1w8n | — | flag list per data set |
| RS-16 | Logo brief for Codex in `ai/`: full colour, single colour, negative, 16 px (D-448); both wordmark cases (D-462); round 1 picked: C, lower case (D-515); round 2 requested in isometric (D-516) | review | igi/dazzling-franklin-5i1w8n | — | `ai/` brief |
| RS-18 | Layer model design (D-456): `docs/drafts/regional-layers.md` — data shape for layers, lines, additions and hidden items, resolver order, proposal and approval flow, region from NPSN, UI showing source and layer; first domains: calendar, catalogs, muatan lokal, supervision instruments, document formats | todo | — | — | `docs/drafts/regional-layers.md` |

### Phase 5 — v1 build · paused (D-406; rebuilt as R5)

| ID | Task | Status | Owner | Depends on | Output |
|---|---|---|---|---|---|
| P5-01 | Project scaffold and CI | removed (D-407, D-411; replaced by R0-05) | pw/jolly-fermi-c64iie | — | — |
| P5-02 | Server, staging, and monitoring setup | superseded by R3 (D-411) | — | — | — |
| P5-04 | Slice 2 — Content core: AI provider engine, template engine, RPM, Dokumen Saya, PDF/DOCX export | todo | — | P5-03 (incl. P5-03i) | App code |
| P5-05 | Slice 3 — More templates: Bank Soal, LKPD, Quiz Battle | todo | — | P5-04 | App code |
| P5-06 | Slice 4 — TKA: package template, exam site, sessions, cards, token, results (target: 2028 season) | todo | — | P5-05 | App code |
| P5-07 | Slice 5 — Di Kelas with offline sync, Jurnal from RPM | todo | — | P5-03 | App code |
| P5-08 | Slice 6 — Asesmen: plan, scores, analysis per TP, report cards | todo | — | P5-05 | App code |
| P5-09 | Slice 7 — Portals: principal, operator, supervisor; validation and comments | todo | — | P5-03 | App code |
| P5-10 | Slice 8 — Business: trial, subscriptions, add-ons, manual payment, Mode Contoh | todo | — | P5-03 | App code |

## Start here (next session)

1. Read `CLAUDE.md`, `docs/agent/CONTEXT.md`, and this file. Phase R decisions are D-388…D-410 in `DECISIONS.md`.
2. Fondasi: attach it and check for updates only when a developer asks (`docs/agent/fondasi-check.md`); what SIGRAK took is in `docs/drafts/fondasi-uptake.md`, the audit in `docs/fondasi-audit.md`.
3. Approved product specs: `docs/final/*.md`. Data: `docs/data/`.
4. Only `main` exists. Nothing is ported from the removed Laravel build (D-411). Start any task branch from `main` and delete it after merge.

## Remaining work (not yet tasks)

- **Owner:** Tim Validasi SIGRAK reviews the CP data and the catalogs (`status: draft`, D-113); topics are curated per subject in P4-29…P4-31 (D-364).
- **Docs:** every doc in `docs/final/` has a matching Indonesian PDF, and every translation lives in `docs/pdf/src/` (D-156).
- **Data:** transcribe the special-education religion CP (Lampiran II of BKPDM 020/2026) for the six religions (D-155).
- **Deferred from P5-03i…l (PR #72), each tied to its slice:** the impact preview counts RPM meetings once `meetings` exists (`MeetingImpact` is a no-op, D-261, P5-04); conflict rules for supervision schedules and Agenda & Rapat (D-260, P5-09); Profil Jenjang as a table with console editing and the D-368 switch for SD KBC fields (P5-09); `regulations`, `rule_sets`, `rules` tables, a console for every domain, and Kabar Regulasi (D-354, D-355, P5-09 or own slice); region calendars for other provinces or regencies (data only, D-257); the new `lang/id` keys listed in PR #70 (with their slices).
- **Tim Validasi:** the taxonomy and regulation registry (`docs/data/taxonomy/`), the new regulation extracts, and the calendar data (`docs/data/calendar/`), all `status: draft`.
- **Later candidates:** listed under Phase 2 above, plus a dedicated e-Rapor export (D-144).

## Handoff notes

Short notes for the next agent (newest first, at most five notes; move older ones to `archive/`). Older notes: `archive/handoff-notes-2026-10-30-to-11-01.md`, `archive/handoff-notes-2026-11-03-to-11-11.md`, `archive/handoff-notes-2026-11-27-to-12-01.md`.

- 2026-12-07 (Codex jobs) — `ai/JOBS.md` written (D-517): J-01 logo round 2, J-02 isometric kit (new brief 010), J-03 loaders are `ready`; J-04…J-08 (illustrations) wait for J-02. One starter prompt in `ai/README.md`. `check_assets.py` checks the kit and the logo set. **Claude after each Codex PR:** review, write fixes into the job (`fix`) or set `done` after install, flip `waiting` jobs to `ready` when J-02 is merged.
- 2026-12-07 (visual restyle) — Owner interview: cloud environment back on PostgreSQL 18 (D-499); Renovate branches and GlitchTip 7 (#23) left for later. Codex deliveries #79–#85 reviewed, then closed unmerged: logo direction C in lower case picked (D-515) and every illustration, the logo mark and loaders restyled to 3D isometric vector SVG (D-516). `ai/style-guide.md` §5–§11, `_template.md`, briefs 001–009 and `check_assets.py` (`kind: isometric`) rewritten; all briefs `requested`. **Next:** the owner runs Codex with the starter prompt (logo has its own in brief 004); Claude reviews the isometric PRs.
- 2026-12-02 (R3-10) — **`sigrak-1` is live at S9** with `b8059475da4f` (first deploy 297 s; 79 migrations, regions to villages, 7 curriculum versions published); `sigrak.com`, `app.`, `ujian.` public, `admin.` behind Access; first owner account made with `staff:create-owner`. Backups: pgBackRest stanza on local + IDCloudHost `sigrakprod` (Object Lock COMPLIANCE 30 d, D-513), restic local + off-site, first full backup and restore drill done; `sigrak-prod-files` (versioning, 30 d) and R2 `sigrak-prod-public` hold the app files. Fixed on the way: S3 checksums only when required (#86, D-513), OpenSSL upgrade in the image after CVE-2026-124709 blocked the scan (#87), and `deploy.sh` hanging after the roles step when its output goes to `| tee` under sudo-rs (compose kept waiting on the terminal; stdin now `/dev/null`). Done since: SMTP Gmail in `stack.env` (console test mail arrived), first Lynis audit (index 60) with the D-514 hardening applied by `sigrak-setup.sh` (new SSH sessions and `sudo` checked), `apt upgrade` clean. **Next (owner):** CrowdSec → Cloudflare list, WAF rule, token; monthly R2 copy (`BACKUP_COPY_*`, bucket lock 60 d); `sigrak-ops` (GlitchTip, Uptime Kuma, Netdata, Backrest) and Better Stack heartbeats; maps on `peta.sigrak.com`; `bench.sh` report (none on the server) and the load test for RS-39. **Open:** production compose forces `MAIL_MAILER=smtp`, so console mail settings (D-431) are never used there; decide whether the default should be empty.
- 2026-12-01 (RS-42) — Found while preparing `sigrak-1`: `sudo` drops `SSH_CONNECTION`, so `CLOSE_SSH=1` refused tunnel sessions; `setup.sh` now reads it from the parent processes, and inside tmux (where the value belongs to whoever started tmux) accepts an SSH session through the tunnel that is open right now. Ubuntu 26.04 builds `virtio_balloon` into the kernel, so `sigrak-setup.sh` adds `initcall_blacklist=virtio_balloon_driver_init` through `/etc/default/grub.d/90-sigrak-no-balloon.cfg` (applies after a reboot); the sampler reads the balloon state from the virtio bus. `sigrak-ip-allowlist-sync` skips (exit 0) until the environment is deployed, instead of failing every 5 minutes.
- 2026-12-01 (session handoff) — Merged: #63 (D-507, claims), #64 RS-37, #65 RS-38, #66 RS-39 (D-508), #67 UX-12b (D-509), #68 UX-12c, #69 UX-05 (D-510), #74 RS-40 (D-511); only `main` remains. **sigrak-1:** `check.sh` shows S0 (Ubuntu 26.04.1, KVM, 24 GB, 280 GB free); `bench.sh` is running, then SSH key and `setup.sh` (R3-10). **Open:** UX-12b mobile Lighthouse on staging (1.1 MB bundle) and Codex briefs 004/005/009; UX-12c screenshots with the new navbar, role pages linking `/kontak?topik=school`; UX-05 server-side paging, grouping, Ekspor; contact details for the site (D-509); RS-39 numbers re-checked after the R3-10 load test.
