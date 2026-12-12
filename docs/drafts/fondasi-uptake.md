# Fondasi uptake

What SIGRAK takes from `arumiforge/fondasi` and what the owner decides. SIGRAK keeps its own copies and adjustments; changes come in on a developer's request through [`docs/agent/fondasi-check.md`](../agent/fondasi-check.md) (D-401, D-490). Audit of the repository: [`docs/fondasi-audit.md`](../fondasi-audit.md).

**Last checked:** 2026-12-13, Fondasi `b68fd7f` (F-001…F-052; RS-64). New since `fe88569` (45 commits): F-041…F-045 five catalog data sets, F-046 typing practice, F-047…F-051 counselling (BK), safe school and the Kemenag profile for madrasah, F-052 Fondasi is a reference, not binding. Nothing in `server/` changed; the skills changed only by an F-052 banner. Taken: `docs/fondasi/decisions.md` (as received) and `school-admin.md` (no SIGRAK changes). Everything else waits for the owner (below).

## Copied into SIGRAK (R3-13, D-490)

At `fe88569`, as SIGRAK's own copies (index and SIGRAK changes: [`docs/fondasi/README.md`](../fondasi/README.md)):

| SIGRAK copy | Fondasi source |
| --- | --- |
| `docs/fondasi/` (18 docs: decisions as received, app contract, server playbook, servers, settings, storage, web baseline, UI, feedback, visual assets, AI assistant, guides, conventions, assets, data, school data, school admin, agent workflow) | `docs/` |
| `deploy/server/base/setup.sh`, `check.sh`, `templates/` (Ubuntu 26.04, no Fondasi checkout on the server) | `server/` |
| `.claude/skills/sigrak-{server,data,web,ui,feedback,visual,ai,guides}`, `bahasa-indonesia-plain` | `.claude/skills/fondasi-*`, `bahasa-indonesia-plain` |

## Take from Fondasi

### Rules (apply in the rewrite; D-408)

| Fondasi | What SIGRAK does | Phase |
|---|---|---|
| F-002, F-004, F-008 server flow, one tunnel per VPS, labels | Main and standby VPS prepared with SIGRAK's copies `deploy/server/base/setup.sh`/`check.sh` (D-490); failover moves hostnames between tunnels | R3 |
| App contract (`app-contract.md`) | `/opt/apps/sigrak/{src,staging,production}`, ports 8100–8199 on 127.0.0.1, one Compose project per environment, healthchecks, log rotation, `check-app` adapter, `PORTS` lines | R3 |
| F-005 settings | Standard env names, env wins over the panel, `stack.env` mode 600, "Coba koneksi", audit of panel changes | R1/R3 |
| F-006 storage | VPS disk default; R2 for non-personal files and encrypted backups (D-400) | R1/R3 |
| F-009 conventions | Commit-msg hook, commit-policy workflow, `AGENTS.md`, Conventional Commits | R0-02 |
| F-010, F-022 UI, decoration | "Never" list, all states at 360 px, skeletons, page usable before decoration (icons: exception D-402) | R0 spike, R1 |
| F-011 Codex visual assets | `ai/` from `templates/ai/` with SIGRAK's `style-guide.md` | R0-02 |
| F-012 Indonesian for users | UI, exports, file names, emails in plain Indonesian | all |
| F-013 web baseline | Security headers, cookies, CSRF, rate limits, staff 2FA, ownership checks, uploads, UU PDP, audit log in Indonesian, `/healthz`, closed staging | R1 |
| F-014 feedback tiers | Sonner toasts and undo per tier, error summary, dialogs only for irreversible actions | R1 |
| F-017 agent workflow | A `sigrak-session` skill adapted from `templates/repo/.claude/skills/app-session/` | R0-02 |
| F-018 assets | Hashed, self-hosted, minified served copies; originals kept | R0 spike |
| F-019 AI assistant | Provider rotation with failover, resting on errors, limits, masking (school chatbot: exception D-394) | R1/R2 |
| F-020 printing, QR | A4 default + F4; unique QR tokens with logo at level H | R0 spike (Typst), later slices |
| F-021 guides | `/panduan` per role in the GitHub Docs pattern | later slice |
| F-023 school data | Agreement versions, permissions per field group, audit of sensitive views (Buku Induk P4-01, school chatbot D-394) | later slices |
| Skills | Copied as `sigrak-*` skills and `bahasa-indonesia-plain` (D-490); Fondasi is no longer attached for normal work | all |

### Data sets SIGRAK keeps a copy of

| Fondasi set (version) | SIGRAK copy | State |
|---|---|---|
| `libur-nasional` (2026-09-15) | `docs/data/calendar/national-holidays-2026-2027.json` | match (Fondasi audit) |
| `kaldik-jateng` (2026-09-15) | `docs/data/calendar/region-jawa-tengah-2026-2027.json` | same source PDF, same reading |
| `kaldik-madrasah-jateng` (2026-06-29) | none | candidate: MI schools in Jawa Tengah follow the Kanwil calendar |
| `mapel` (2025-09-22) | `docs/data/regulations/curriculum-structure-permendikdasmen-13-2025.json`, `docs/data/curriculum/mi-allocation-kma-1503-2025.json` | Bahasa Inggris transition applied (D-410, R0-04); F-031 errata still to check |
| `capaian-pembelajaran` (2026-06-11) | `docs/data/curriculum/cp-*.json` | SD religion A–C identical; Fondasi adds special-education religion CP (D-155 can take it) |
| `kerangka-tka` (2026-03-06) | `docs/data/tka/kerangka-tka-sd.json` | Fondasi adds sample questions with attribution (F-033, F-034) and 2026 category limits marked secondary; candidate for the TKA add-on |
| `sekolah` (2026-11-27) | `docs/data/schools/{pati,kudus,jepara}.json` | subset; since 2026-11-27 Fondasi has coordinates for every unit, checked against boundaries (F-036); candidate cross-check of SIGRAK's Pati, Kudus and Jepara coordinates |
| `batas-wilayah` (2026-06-15) | `docs/data/boundaries/` (whole set, unchanged; check tool copied to `scripts/data/boundaries/check.py`) | copied 2026-11-29 from Fondasi `fe88569` (RS-20, D-437, D-490); `manifest.json` SHA-256 `373863d996258397b6e92eae6ea1f67a23b494a7205649d7263d5709532adce8`; converter copied to `scripts/data/boundaries/convert.py` with `rebuild.sh` and a monthly `boundaries.yml` rebuild check (owner, 2026-11-29); rebuild matched byte for byte |
| `wilayah` (2026-02-13), `kodepos` (2025-06-30) | `docs/data/wilayah/`, `docs/data/kodepos/` (whole sets, unchanged) | copied 2026-11-29 from Fondasi `fe88569` (RS-20, RS-21, D-490); `wilayah.json.gz` SHA-256 `af015d8d5da70d733a041a20e8e6c332d38fd6a241199513395cabc5cb3b1b1e`; imported into `regions` down to villages with postal codes (D-492, RS-21); also the code list of the boundary check and converter (RS-20) |
| `tahun-ajaran` (2026-11-25) | none | candidate for academic-year rules |
| `skema-siswa` (2026-11-25) | none | candidate for Buku Induk (P4-01) |

### New in Fondasi since `fe88569` (RS-64, 2026-12-13)

Proposals; nothing here is taken until the owner answers (F-052 asks for an interview, D-401 copies only on request).

| Fondasi | What it is | Proposal for SIGRAK | Conflicts |
|---|---|---|---|
| F-052 | Fondasi is a reference, not binding; each app adopts by its own `D-…` after an interview; only the commit rule is fixed | Adopt as a `D-…` in `process.md`; treat what D-408/D-490 already copied as adopted; reword D-408, D-490, `CLAUDE.md` "Fondasi and skills", `docs/fondasi/README.md` "Which rule wins", the `decisions.md` header, the `sigrak-*` skill headers and `fondasi-check.md` (interview step) | D-408, D-490 ("F-… applies unless") |
| F-052 wording in `ui.md`, `app-contract.md`, `server-playbook.md`, `data.md` | "must" → "should", "reference, interview first" | Apply together with the F-052 decision, not before | same |
| `counselling.md` (F-048, F-050, F-051) | Rules for BK (ADM-21), Budaya sekolah aman (ADM-40, replaces TPPK) and guru wali (ADM-41); SD mode; Kemenag profile for MI/MTs | Copy as `docs/fondasi/counselling.md`, the reference for RS-47 (BK, D-522) and K8; owner picks parts | D-522 (principal reads records vs G-02 aggregates; no AI vs G-13), D-010/D-027/D-225 (no pupil or parent users vs G-08…G-10, S-02), D-217 K8 (no public channel vs S-02, M-05), D-215 (wa.me text vs G-12 links); guru wali has no `D-…` |
| `bimbingan-konseling` data (F-047) | BK research map: 16 regulations, 29 studies, 35 apps, 37 instruments, 27 candidate features | Reference input to RS-47; at most `struktur-layanan` and the SKKPD lists as a SIGRAK catalog | as above |
| `angket-kebutuhan-bk` (F-049) | BK need-assessment questionnaire, 3 versions, not calibrated | Decide in RS-47; pupils answer on paper or through the teacher (D-010) | D-010, D-522 |
| `kebiasaan-anak-hebat` (F-044) | 7 KAIH monitoring rules: journal forms, paraf, 2/3 rule, sleep and screen time, errata, parent tips | Monitoring rules for the A6 tracker (D-214) and D.19 evidence (D-539), keyed to SIGRAK's existing `habits_7kaih` codes in `docs/data/catalogs/cocurricular-themes.json`; no second habit list | none (labels match D-207) |
| `asesmen-rapor` (F-045) | Assessment and rapor rules, 12 minimum rapor components, 5 errata, recomputed examples, SMP SKL | Cross-check SIGRAK's draft extracts before the owner review (RS-61); SMP SKL for RS-46 | none |
| `klasifikasi-arsip` (F-043) | Archive codes: Permendagri 83/2022, KMA 44/2010 | Letter number of the K4 SK pembagian tugas (the SIGRAK sample already uses 400.3.5) | D-220, D-328 (no letter module) |
| `skema-ptk` (F-041) | Staff schema on the Dapodik PTK form | Only when P4-01 restarts; weigh against its data minimisation | D-161 |
| `typing-practice.md` (F-046, ADM-39) | Typing practice module | Not now | D-010, D-027 (pupils are not users); not in scope |
| `komponen-bosp` (F-042) | BOSP components, ARKAS rows | Not taken | D-219 |

## Owner must decide

| Item | Fondasi | SIGRAK | Status |
|---|---|---|---|
| Reference data delivery | F-003 `fondasi-sync` pinned in `fondasi.lock` | Own copies, check on request | decided: exception D-401 |
| Icons | F-010 Lucide | Hugeicons Pro | decided: exception D-402 |
| Local backup retention | 14 days | 7 days local + 30 off-site | decided: exception D-404 |
| AI assistant scope | F-019 app content only | School chatbot on school data under agreement | decided: exception D-394; parents use the public chatbot without AI (D-443) |
| Bahasa Inggris SD/MI | F-031 transition (compulsory from 2027/2028) | was D-387 | decided: follow Fondasi, D-410 |
| Encrypted backups outside Indonesia | F-006 personal data in Indonesia | Encrypted backups on R2 and a second provider (D-404) | handled offline by the developer with the relevant parties (D-444) |
| Fondasi repository visibility | `CLAUDE.md`: stays private | was public on 2026-11-27 | owner's action (D-409) |
| School chatbot data processors | F-013 / F-023: nothing sensitive to AI without terms | D-394 sends school data to the owner's OpenAI-compatible providers | decided: providers and agreements come from the developer, offline; masking stays (D-446) |
| Ubuntu 26.04 on the servers (D-413) | `server/setup.sh` warns and `check.sh` fails on versions other than 24.04 | Ubuntu 26.04 LTS on production and standby | resolved in SIGRAK's own copy (`deploy/server/base/`, D-490); Fondasi itself stays the owner's work (D-421) |
| Staff console host and agent file layout | Fondasi templates: `/admin` path, `docs/progress.md`, `docs/decisions.md` | `admin.` hostname (D-010, D-388), `docs/agent/` files | adapted in SIGRAK's copies (`conventions.md`, `guides.md`, `agent-workflow.md`, marked **SIGRAK:**); a `D-…` exception is still proposed |
