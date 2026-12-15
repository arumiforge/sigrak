# Fondasi uptake

What SIGRAK takes from `arumiforge/fondasi` and what the owner decides. SIGRAK keeps its own copies and adjustments; changes come in on a developer's request through [`docs/agent/fondasi-check.md`](../agent/fondasi-check.md) (D-401, D-490). Audit of the repository: [`docs/fondasi-audit.md`](../fondasi-audit.md).

**Last checked:** 2026-12-13, Fondasi `b68fd7f` (F-001…F-052; RS-64). New since `fe88569` (45 commits): F-041…F-045 five catalog data sets, F-046 typing practice, F-047…F-051 counselling (BK), safe school and the Kemenag profile for madrasah, F-052 Fondasi is a reference, not binding. Nothing in `server/` changed; the skills changed only by an F-052 banner. Taken after the owner interview (D-548, D-549): `docs/fondasi/decisions.md` (as received), `school-admin.md`, the new `counselling.md`, and the F-052 wording in `app-contract.md`, `server-playbook.md`, `ui.md` and `data.md`. Outcomes per item below.

## Copied into SIGRAK (R3-13, D-490)

At `fe88569`, as SIGRAK's own copies (index and SIGRAK changes: [`docs/fondasi/README.md`](../fondasi/README.md)):

| SIGRAK copy | Fondasi source |
| --- | --- |
| `docs/fondasi/` (18 docs: decisions as received, app contract, server playbook, servers, settings, storage, web baseline, UI, feedback, visual assets, AI assistant, guides, conventions, assets, data, school data, school admin, agent workflow) | `docs/` |
| `deploy/server/base/setup.sh`, `check.sh`, `templates/` (Ubuntu 26.04, no Fondasi checkout on the server) | `server/` |
| `.claude/skills/sigrak-{server,data,web,ui,feedback,visual,ai,guides}`, `bahasa-indonesia-plain` | `.claude/skills/fondasi-*`, `bahasa-indonesia-plain` |

## Take from Fondasi

### Rules (adopted copies; D-408, D-548)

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
| `sekolah` (2026-11-27) | `docs/data/schools/{pati,kudus,jepara}.json` | subset; compared with Fondasi 2026-11-27 (F-036) in RS-69: 2,136 of 2,167 SD/MI pairs identical, 7 differ by over 1 km, no clear errors, nothing replaced; differences for the owner in `docs/data/schools/coordinate-check-2026-12.md` |
| `batas-wilayah` (2026-06-15) | `docs/data/boundaries/` (whole set, unchanged; check tool copied to `scripts/data/boundaries/check.py`) | copied 2026-11-29 from Fondasi `fe88569` (RS-20, D-437, D-490); `manifest.json` SHA-256 `373863d996258397b6e92eae6ea1f67a23b494a7205649d7263d5709532adce8`; converter copied to `scripts/data/boundaries/convert.py` with `rebuild.sh` and a monthly `boundaries.yml` rebuild check (owner, 2026-11-29); rebuild matched byte for byte |
| `wilayah` (2026-02-13), `kodepos` (2025-06-30) | `docs/data/wilayah/`, `docs/data/kodepos/` (whole sets, unchanged) | copied 2026-11-29 from Fondasi `fe88569` (RS-20, RS-21, D-490); `wilayah.json.gz` SHA-256 `af015d8d5da70d733a041a20e8e6c332d38fd6a241199513395cabc5cb3b1b1e`; imported into `regions` down to villages with postal codes (D-492, RS-21); also the code list of the boundary check and converter (RS-20) |
| `tahun-ajaran` (2026-11-25) | none | candidate for academic-year rules |
| `skema-siswa` (2026-11-25) | none | candidate for Buku Induk (P4-01) |

### New in Fondasi since `fe88569` (RS-64, 2026-12-13)

Decided in the owner interview of 2026-12-13 (RS-64). Each row names the decision.

| Fondasi | What it is | Outcome | Decision |
|---|---|---|---|
| F-052 | Fondasi is a reference, not binding; each app adopts by its own `D-…` after an interview; only the commit rule is fixed | Adopted; what D-408/D-490 copied counts as adopted; D-408, `CLAUDE.md`, `docs/fondasi/README.md`, the `decisions.md` header, the `sigrak-*` skill headers and `fondasi-check.md` reworded | D-548, D-408 |
| F-052 wording in `ui.md`, `app-contract.md`, `server-playbook.md`, `data.md` | "must" → "should", "reference, interview first" | Applied to the four copies (now at `b68fd7f`) | D-548 |
| `counselling.md` (F-048, F-050, F-051) | Rules for BK (ADM-21), Budaya sekolah aman (ADM-40, replaces TPPK) and guru wali (ADM-41); SD mode; Kemenag profile for MI/MTs | Copied as [`docs/fondasi/counselling.md`](../fondasi/counselling.md), reference for RS-47; the conflicts with D-522, D-010/D-027/D-225, D-217 and D-215 are settled in RS-47 and RS-67 | D-549, D-554 |
| `bimbingan-konseling` data (F-047) | BK research map: 16 regulations, 29 studies, 35 apps, 37 instruments, 27 candidate features | Drafts `docs/data/catalogs/counselling-service-structure.json` and `counselling-skkpd.json` (2026-11-30; RS-69); the rest is input to RS-47 | D-549 |
| `angket-kebutuhan-bk` (F-049) | BK need-assessment questionnaire, 3 versions, not calibrated | Decided in RS-47; a questionnaire filled by pupils is a feature candidate | D-549, D-555 |
| `kebiasaan-anak-hebat` (F-044) | 7 KAIH monitoring rules: journal forms, paraf, 2/3 rule, sleep and screen time, errata, parent tips | Draft `docs/data/catalogs/seven-habits-monitoring.json` (2026-12-01, keyed to `habits_7kaih`; RS-69) | D-549 |
| `asesmen-rapor` (F-045) | Assessment and rapor rules, 12 minimum rapor components, 5 errata, recomputed examples, SMP SKL | Draft `docs/data/catalogs/assessment-report-rules.json` (2026-12-01; RS-69) | D-549 |
| `klasifikasi-arsip` (F-043) | Archive codes: Permendagri 83/2022, KMA 44/2010 | Draft `docs/data/catalogs/archive-classification.json` (2026-07-13; RS-69) | D-549 |
| `skema-ptk` (F-041) | Staff schema on the Dapodik PTK form | Waits for P4-01 | D-549 |
| `typing-practice.md` (F-046, ADM-39) | Typing practice module | Feature candidate for Tim Kurikulum & Riset | D-555 |
| `komponen-bosp` (F-042) | BOSP components, ARKAS rows | Feature candidate (BOSP/ARKAS); reopens D-219 if continued | D-555 |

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
| Staff console host and agent file layout | Fondasi templates: `/admin` path, `docs/progress.md`, `docs/decisions.md` | `admin.` hostname (D-010, D-388), `docs/agent/` files | adapted in SIGRAK's copies (`conventions.md`, `guides.md`, `agent-workflow.md`, marked **SIGRAK:**) | decided: exception D-655 |
