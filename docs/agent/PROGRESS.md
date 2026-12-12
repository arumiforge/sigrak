# Progress

Single source of truth for what is happening. Keep it short: delete finished rows and old notes instead of archiving them (D-433); git history keeps them.

Status values: `todo` · `in-progress` · `blocked` · `review` · `done`.
Owner = branch name or session label of whoever claimed the task.

## Current phase

**Phase R — total overhaul is active** (since 2026-11-27, D-388…D-411). SIGRAK is rebuilt on AdonisJS 7 + Inertia React 19 + PostgreSQL 18 (19 once 19.x matures, D-499), with its own copies of the Fondasi material (D-490). Feature freeze (D-406): the Phase 5 slices are rebuilt as R5. Nothing is ported from the removed Laravel build (D-407, D-411). Scope is SD/MI and SMP/MTs, built in parallel in every R5 slice with one joint launch (D-520…D-524; schema made level-neutral first, D-521).

- **Done:** R0 (spikes, setup, decisions), R1 foundation, R2 staff console, most of R3 (`sigrak-1` live since 2026-12-02), UX-01…UX-05, UX-12b, UX-12c. Phases 0–3 (product docs) were done on 2026-11-01; Phase 4 designs are on hold.
- **Running:** R3-10 (ops stack, load test, items in the 2026-12-02 handoff note); no Codex job open (`ai/JOBS.md`, D-517).
- **Next:** the agent operating model (D-540…D-547): RS-57, RS-58 and RS-61 in parallel, then RS-59 and the pilots RS-60 and RS-45 (level-neutral schema, high tier); RS-46 (SMP/MTs data) alongside; then R4 (new-stack docs with PDFs) and R5 (Phase 5 slices for SD/MI and SMP/MTs, starting with the console Validator RS-62 and P5-04 content core).
- **Decisions:** `DECISIONS.md` holds only what applies now, with no history notes (D-433); removed IDs are mapped to their successors at its end. Search it by ID or keyword.
- **Repository:** private `arumiforge/sigrak` with a clean history since 2026-11-27 (D-423); PR numbers below #94 in older task files refer to the previous repository. Server guides: `docs/server/`. Owner's handbook: `docs/handbook/index.html` (update it with every decision that changes it).

## Open decisions blocking work

- Owner interview on the remaining open points (started 2026-11-27): `docs/drafts/open-questions.md` and the open rows of `docs/drafts/fondasi-uptake.md`. Settled: parents use the public chatbot without AI (D-443); legal checks are handled offline by the developer (D-444); the cloud environment uses the plain `sigrak` setup line (checked 2026-11-27).

## Open tasks

Every task that is not done, grouped by the phase it came from; delete a row once it is done (its task file keeps the result). Add new tasks here.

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
| P4-22 | Data: `docs/data/taxonomy/` seed (facets A–H, codes, strengths, crosswalks) + regulation registry JSON, Tim Validasi review | review (owner now, Tim Validasi later; RS-61, D-547) | p4/p4-22-taxonomy-seed | P4-21 answers | `docs/data/taxonomy/` |

### Phase R — total overhaul · in progress

| ID | Task | Status | Owner | Depends on | Output |
|---|---|---|---|---|---|
| RS-42 | `setup.sh` sees the tunnel session behind `sudo` and inside tmux; `sigrak-setup.sh` blocks a built-in balloon driver through the kernel command line; IP allowlist sync waits for the first deploy | review | rs/rs-42-tunnel-session-balloon | RS-41 | `deploy/server/base/setup.sh`, `deploy/server/sigrak-setup.sh`, `deploy/server/files/usr/local/sbin/sigrak-host-resources` |
| UX-12 | Inertia SSR for public, sign-in and error pages; `ClientOnly`; auth and error pages restyled; sigrak.com home, Fitur, Harga, legal, Kabar/Acara/Cerita in React with studio blocks, cobe globe; Codex briefs 005–008 | partial | ux/ux-12-public-site | UX-01, D-435, D-503 | `tasks/UX-12-public-site.md` |
| R3-10 | First server trial on the production VPS (owner, D-485) | in-progress (`sigrak-1` live at S9; ops stack, load test and the items in the handoff note remain) | igi/vigilant-heisenberg-0zayzd | R3-09 | `tasks/R3-00-*.md` |
| R3 | Infrastructure per Fondasi and `docs/server/`: `deploy/compose.yaml` with replicas (D-415), nginx config (D-414), `deploy/server/sigrak-setup.sh` and `check-app` (D-416), tmux provisioning (D-418), cloudflared and Cloudflare Access (D-417), R2, backups with pgBackRest (D-404, D-405), GlitchTip (D-403), monitoring, DR runbook and standby VPS on Ubuntu 26.04 (D-413), Renovate (D-412, D-428), CalVer release workflow (D-420); the 2026-11-27 ops decisions: Ubuntu Pro (D-424), Portainer and the "SIGRAK ops" Access application (D-425), Better Stack, Uptime Kuma, Netdata and alerts (D-426), CrowdSec, WAF, Lynis, auditd, chrony, terminal tools (D-427), Trivy, gitleaks, SHA-pinned Actions (D-428), PgBouncer, PgHero, pgtune, Cloudflare caching (D-429), Backrest, bucket locks, monthly restore drill (D-430), SPF/DMARC (D-431), Plane CE as `sigrak-plane` (D-440); proposals still ☐ in `docs/server/rekomendasi-tambahan.md` only after the owner decides | in-progress | r3/r3-00-plan | R2 | split in `tasks/R3-00-infrastructure-plan.md` |
| R4 | New stack docs replacing the removed ones (architecture, server setup, coding standards, export and localization, monitoring, local setup) + update the developer handbook, with Indonesian PDFs | planned | — | R1, R3 | — |
| R5 | Rebuild the Phase 5 slices on the new stack in D-392 order (content core, templates, Di Kelas, assessment, portals, business, chatbot D-393/D-394, TKA add-on last), each for SD/MI and SMP/MTs at once (D-520); SMP/MTs features of D-522/D-523 inside their slices | planned | — | R1, R2, RS-45 | — |

### Phase R side tasks (2026-11-27 interview, D-423…D-440) · todo

| ID | Task | Status | Owner | Depends on | Output |
|---|---|---|---|---|---|
| RS-44 | Owner interview on SIGRAK growing to SMP/MTs (scope, one system and database, schema, attendance QR/face, counselling, data, pricing); review of the open Codex PRs #101, #103…#110 | done (D-520…D-525) | nty/eloquent-maxwell-otrfxd | D-396 | `tasks/RS-44-smp-mts-direction.md`, `DECISIONS.md`, `ai/JOBS.md` |
| RS-45 | Level-neutral schema and code (D-521): `school_levels` reference with `sd`, `mi`, `smp`, `mts`; replace the `IN ('sd','mi')` checks and two-letter `level` columns; `both` → list of levels; grade range, promotion, graduation and phases from the Profil Jenjang; one shared `SchoolLevel` type; no SMP feature; pilot 2 of the agent model, high tier (D-542, RS-56) | todo | — | D-521, RS-58 | migrations, `app/`, `inertia/`, tests |
| RS-46 | SMP/MTs curriculum data, draft (D-524): CP phase D, structure and JP, TP/ATP in the SIGRAK format, MTs Kemenag subjects; Profil Jenjang `smp.json` and `mts.json`; D-447 pre-check; TKA SMP framework | todo | — | D-520, D-524 | `docs/data/curriculum/`, `docs/data/profiles/`, `docs/data/tka/` |
| RS-47 | Design drafts for the level features (D-522, D-523): Kehadiran by QR and per lesson, poin tata tertib, Bimbingan Konseling with case access, face attendance on the device with the DPIA, consent and deletion flow; scan-table partitioning | todo | — | D-522, D-523 | `docs/drafts/` |
| RS-48 | SMP/MTs in the docs and public site: `docs/final/` product docs (D-520), public pages `/smp` and `/mts`, Codex briefs for their heroes and scenes | todo | — | D-520 | `docs/final/`, `inertia/pages/public/`, `ai/prompts/` |
| RS-43 | Sync `docs/final/developer-handbook.md` (and its PDF source) with the pruned log: 72 citations of removed IDs, old-stack wording (VPS-disk storage, 7-day trial, Typst "after the spike"); resolve each with the *Removed IDs* list in `DECISIONS.md` | folded into RS-60 (D-546) | — | RS-01…RS-04 | `docs/final/developer-handbook.md`, `docs/pdf/src/` |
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
| RS-49 | Positioning interview: SIGRAK as a school working framework (Alur SIGRAK) from the owner's blueprint and the research context; decisions, positioning draft, follow-up tasks | done (D-526…D-535; PR #112) | igi/dazzling-babbage-jid65k | — | `tasks/RS-49-alur-sigrak-positioning.md`, `docs/drafts/alur-sigrak.md` |
| RS-50 | Product docs on Alur SIGRAK (D-526…D-529): `product-concept.md` (summary, category, principles with laws and guardrails, vision and mission, brand, menus, feature status), `developer-handbook.md`, `design-system.md` voice and terms, `interaction-patterns.md` navigation, PDFs; PR template and `sigrak-ui` checklist with the D-528 laws and guardrails; no programming terms (D-526) | todo | — | RS-49 | `docs/final/`, `docs/pdf/src/`, `.github/`, `.claude/skills/sigrak-ui/` |
| RS-51 | Event flow and domain draft (D-530…D-535): event catalogue with readers and access, `meetings.status` `changed`, plan changes and tags (SIGRAK + school), automatic shift with undo, evidence statuses and understanding map, multigrade sessions, access audit for per-teacher data; columns that touch RS-45 go there | todo | — | RS-49 | `docs/drafts/event-flow.md`, `docs/final/data-model.md`, `docs/final/content-engine.md` |
| RS-52 | Public site, sign-in panel and copy on the new line (D-527): tagline, promise, four stages on the home page and Fitur, footer; drop the "prompt" and brand-line exceptions in `tests/unit/translations.spec.ts`; marketing drafts; menu comment in `inertia/lib/navigation.ts`; Codex brief for a four-stage scene if needed | todo | — | RS-50 | `resources/lang/id/`, `inertia/pages/public/`, `docs/drafts/marketing-site/`, `ai/` |
| RS-53 | Fold D-529…D-534 into the deferred designs P4-06 (evidence, understanding map), P4-07 (offline, multigrade, Ubah rencana), P4-08 (supervision on evidence and coaching, Berkas from the flow) | todo | — | RS-51 | P4-06, P4-07, P4-08 drafts |
| RS-54 | Privacy and school agreement text for per-teacher figures and plan-change notes seen by principal and pengawas, and the access log (D-531, UU PDP basis); add to the RS-06 legal drafts | todo | — | RS-49 | legal drafts |
| RS-55 | Policy scan 2026: STEM and uncovered Kemendikdasmen/Kemenag policies (mid-2025 to December 2026) — gap table, STEM 2026 section, impact per feature and Alur SIGRAK stage, draft extracts, owner questions; owner answered Q1–Q12 and Q14 on 2026-12-10 (D-536…D-539), Q13 open for the disaster juknis and PDFs of the text-only sources | review | claude/project-thread-e7ss69 | — | `tasks/RS-55-policy-scan-2026.md`, `docs/drafts/policy-scan-2026-12.md`, research digest §16/§17 |
| RS-56 | Review of the owner's Master Specification v1.1 (multi-agent development under human control); owner interview in eight rounds; decisions and phased plan | done (D-540…D-547) | nty/cool-fermat-3opdz4 | — | `tasks/RS-56-agent-operating-model.md`, `DECISIONS.md`, handbook v6 |
| RS-57 | Lighter session start and decision log split (D-544, D-545): trim `CLAUDE.md`, `CONTEXT.md`, `PROGRESS.md` (inactive rows to `BACKLOG.md`); `docs/agent/decisions/<area>.md` with `DECISIONS.md` as a guide and *Removed IDs*; rewrite D-433 for the folder; `WORKFLOW.md`, `sigrak-session` and `docs/templates/TASK.md` with the new fields, early-PR claim and open-PR check; merge before other PRs touch `PROGRESS.md` again | in-progress | igi/epic-franklin-3ygdr3 | RS-56 | `CLAUDE.md`, `docs/agent/`, `.claude/skills/sigrak-session/`, `docs/templates/TASK.md` |
| RS-58 | Thirteen role agents in `.claude/agents/` with strict write scopes, and the skills `sigrak-review` and `sigrak-interview` (D-540); check how the installed Claude Code loads the orchestrator and scopes writes per agent | todo | — | RS-56 | `.claude/agents/`, `.claude/skills/` |
| RS-59 | Enforcement (D-543): permission rules in `.claude/settings.json` (deny push to `main` and force push, ask before writes under `docs/sources/`, role scopes); `.github/pull_request_template.md` with tier, task, decisions, checks, review section and screenshots (RS-50 adds its lines); owner guide for the GitHub ruleset on `main` | todo | — | RS-58 | `.claude/settings.json`, `.github/`, owner guide |
| RS-60 | Feature inventory (D-546), pilot 1 (medium tier): `docs/agent/feature-inventory.md` with implementation, verification and requirement status per feature; absorbs RS-43 (handbook citations of removed IDs and old-stack wording; the handbook links to the inventory) | todo | — | RS-58 | `docs/agent/feature-inventory.md`, `docs/final/developer-handbook.md`, `docs/pdf/src/` |
| RS-61 | Owner review round (D-547): a short review sheet per item for P2-09, P2-10, P4-22 and the RS-15 flags (one PR per data set; reviewer `Pemilik SIGRAK`, sets to `active`, subjects `curated`), and RS-06, RS-07, RS-09, RS-16, RS-42, RS-55 | todo | — | RS-56 | data sets in `docs/data/`, the task files |
| RS-62 | Console Validator role and data review flow for Tim Validasi SIGRAK (D-547), high tier; at the start of R5, before P5-04 | todo | — | RS-45, RS-58, RS-59 | migrations, `app/`, `inertia/`, tests |
| RS-63 | Pilot review (D-540…D-545): the measures in `tasks/RS-56-agent-operating-model.md`, adjustments to agents and rules, CI tier check for high-tier PRs (D-543) | todo | — | RS-60, RS-45 | agents, rules, `.github/workflows/` |
| RS-18 | Layer model design (D-456): `docs/drafts/regional-layers.md` — data shape for layers, lines, additions and hidden items, resolver order, proposal and approval flow, region from NPSN, UI showing source and layer; first domains: calendar, catalogs, muatan lokal (from Permendikdasmen 22/2026, D-538), supervision instruments, document formats | todo | — | — | `docs/drafts/regional-layers.md` |

### Phase 5 — v1 build · paused (D-406; rebuilt as R5)

| ID | Task | Status | Owner | Depends on | Output |
|---|---|---|---|---|---|
| P5-01 | Project scaffold and CI | removed (D-407, D-411; replaced by R0-05) | pw/jolly-fermi-c64iie | — | — |
| P5-02 | Server, staging, and monitoring setup | superseded by R3 (D-411) | — | — | — |
| P5-04 | Slice 2 — Content core: AI provider engine, template engine, RPM, Dokumen Saya, PDF/DOCX export | todo | — | P5-03 (incl. P5-03i) | App code |
| P5-05 | Slice 3 — More templates: Bank Soal, LKPD, Quiz Battle | todo | — | P5-04 | App code |
| P5-06 | Slice 4 — TKA: package template, exam site, sessions, cards, token, results (target: 2028 season), SD/MI and SMP/MTs frameworks (D-524) | todo | — | P5-05 | App code |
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

- **Owner:** reviews the CP data and the catalogs now (`status: draft`, RS-61, D-547); Tim Validasi SIGRAK re-checks them in the console Validator (RS-62); topics are curated per subject in P4-29…P4-31 (D-364).
- **Docs:** every doc in `docs/final/` has a matching Indonesian PDF, and every translation lives in `docs/pdf/src/` (D-156).
- **Data:** transcribe the special-education religion CP (Lampiran II of BKPDM 020/2026) for the six religions (D-155).
- **Deferred from P5-03i…l (PR #72), each tied to its slice:** the impact preview counts RPM meetings once `meetings` exists (`MeetingImpact` is a no-op, D-261, P5-04); conflict rules for supervision schedules and Agenda & Rapat (D-260, P5-09); Profil Jenjang as a table with console editing and the D-368 switch for SD KBC fields (P5-09); `regulations`, `rule_sets`, `rules` tables, a console for every domain, and Kabar Regulasi (D-354, D-355, P5-09 or own slice); region calendars for other provinces or regencies (data only, D-257); the new `lang/id` keys listed in PR #70 (with their slices).
- **Owner, then Tim Validasi (D-547):** the taxonomy and regulation registry (`docs/data/taxonomy/`), the new regulation extracts, and the calendar data (`docs/data/calendar/`), all `status: draft`.
- **Later candidates:** listed under Phase 2 above, plus a dedicated e-Rapor export (D-144).

## Handoff notes

Short notes for the next agent (newest first, at most five notes; delete older ones, D-433).

- 2026-12-12 (RS-56, agent operating model) — Owner reviewed the Master Specification v1.1 in an eight-round interview: D-540 (13 role agents with strict write scopes, orchestrator, `sigrak-review` and `sigrak-interview`; the spec stays outside the repo), D-541 (approval by area; only the owner merges; the developer approves with a role line in the PR until an own GitHub account allows CODEOWNERS), D-542 (four risk tiers, no self-review), D-543 (ruleset on `main`, permission rules, PR template, CI tier check after the pilot), D-544 (Markdown task store, early PR as claim, PR sets `done`), D-545 (lighter start, decision log split by area), D-546 (feature inventory, RS-43 folded in), D-547 (owner validates pending data now, Tim Validasi re-checks in the console Validator; no real school data in production). Follow-ups RS-57…RS-63; RS-45 is pilot 2. **Owner:** run the review round (RS-61) and set the GitHub ruleset once RS-59 lands.
- 2026-12-10 (RS-55 owner answers) — Owner accepted the policy-scan recommendations: D-536 (AI draft needs "Sudah saya periksa"; optional Aturan AI label), D-537 (optional Rencana STEM with the BSKAP guide's fields, no STEM subject; ask Kudus about STEM pilot schools), D-538 (muatan lokal set by the kepala daerah, three forms, four curriculum parts; Tata Boga and Seni Suara Daerah stay school-switchable with a note), D-539 (disaster period marker, promotion school-set, six SPMI steps of 21/2026, Rapor Pendidikan indicators D.18/D.19/E.6 in Refleksi, RDM waits for v4, soft teacher–subject warning, registry after P4-22). Extract `docs/data/regulations/local-content-permendikdasmen-22-2026.json` (draft). Stacked on the regulation-sources PR (#121). RS-18 can start from 22/2026 when the owner gives the go.
- 2026-12-10 (regulation sources) — Owner-supplied copies added to `docs/sources/` (rows and SHA-256 in its README): Permendikdasmen 12/2026 (MPLS), 20/2026 (percepatan belajar), 21/2026 (SPMI) and 22/2026 (muatan lokal) as PDFs, each checked against its text (official_copy); 28/2026 (juklak/juknis jabatan fungsional) and Kepmendikdasmen 198/2026 (materi MPLS Ramah) as text extracts only (`unverified`, kept byte for byte through `.gitattributes`); also Kepmendikdasmen 63/2026 (Rapor Pendidikan indicators) and the BSKAP Panduan Pembelajaran STEM as text extracts, and SE Sekjen 6/2026 (using Rapor Pendidikan) as a PDF. `policy-scan-2026-12.md` K1–K5, K9, S-1 and Q13 updated. No extracts yet.
- 2026-12-10 (Codex round 3, install) — Round-2 fixes of J-05 (#104), J-06 (#105), J-10 (#108) and J-11 (#109) passed review and are merged and installed (`done`): empty states (`illustration` on `EmptyState`: search in the data table, timetable and calendar, Kabar), share images of `/`, `/fitur`, `/harga` (`image` and `imageAlt` on `PublicHead`, `public/og/bagikan-*.jpg`), and the section scenes of the role and level pages (`scene` on `IconPanel`). Claude trimmed the `sd-guru` wall and floor to a 25-unit margin, and the level and About scene builds now import the framing constants from J-10. J-09 (#120, share images of the role and level pages) passed review on the first round and is merged and installed (`done`): the six pages pass `image` and `imageAlt` to `PublicHead`. **Owner:** delete the merged branch `art/codex-20261210-site-share-roles` on GitHub. **Claude next:** RS-45 (level-neutral schema), or RS-50 and RS-51.
- 2026-12-08 (open PRs, Codex round 2, GlitchTip 7) — Merged #113 (RS-55). Codex round-2 review: J-04 (#103), J-07 (#106), J-08 (#107) and J-12 (#110) passed and are merged (status `delivered`, waiting for install); Renovate #23 (GlitchTip 7.0.0) is replaced by #116: 7.0 runs web and worker as one process and refuses `SERVER_ROLE=worker`, so `glitchtip-worker` is gone; not tried on `sigrak-1` yet. J-03, J-04, J-07, J-08 and J-12 are installed (`done`): loaders (`ui/loader.tsx`, the button spinner), the login illustration, the home scenes, the role and level heroes, and the About and AI policy scenes; images live in `inertia/images/` and are imported with `?url`. The image scan was red on `main` since 2026-12-07 (BusyBox CVE-2026-140044 in the pinned Node image); the runtime stage now runs a full `apk upgrade`.
