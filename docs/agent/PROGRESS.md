# Progress

Active work only (D-544): tasks `in-progress`, `review` or `blocked`, and the next few. Every other open task is in [`BACKLOG.md`](BACKLOG.md). A claim is the task's early PR with its row here; list the open PRs at session start. A PR that finishes a task deletes its row (D-433).

Status values: `todo` · `in-progress` · `blocked` · `review` · `done`. Owner = branch or session label of whoever claimed the task.

## Current phase

**Phase R — total overhaul** (since 2026-11-27, D-388…D-411): SIGRAK is rebuilt on AdonisJS 7 + Inertia React 19 + PostgreSQL 18, with its own copies of the Fondasi material (D-490); feature freeze, the Phase 5 slices are rebuilt as R5 (D-406); scope SD/MI and SMP/MTs, built in parallel with one joint launch (D-520…D-524).

- **Done:** R0, R1 foundation, R2 staff console, most of R3 (`sigrak-1` live since 2026-12-02), UX-01…UX-05, UX-12b, UX-12c; product docs (phases 0–3).
- **Now:** R3-10; the agent operating model (D-540…D-547): RS-61 (RS-58, RS-45, RS-59 and the pilot RS-60 done). No Codex job open (`ai/JOBS.md`, D-517).
- **After:** RS-46 (SMP/MTs data), R4 (new-stack docs with PDFs), the configuration system and admin panel RS-73…RS-77 (D-566, before R5), R5 (Phase 5 slices, starting with the console Validator RS-62 and P5-04 content core).
- Repository `arumiforge/sigrak`, clean history since 2026-11-27 (D-423); PR numbers below #94 in older task files refer to the previous repository. Owner's handbook: `docs/handbook/index.html` (update it with every decision that changes it).

## In progress

| ID | Task | Status | Owner | Depends on | Output |
|---|---|---|---|---|---|
| R3-10 | First server trial on the production VPS (owner, D-485) | in-progress (`sigrak-1` live at S9; ops stack and load test remain; GlitchTip 7 from #116 not tried on `sigrak-1` yet) | igi/vigilant-heisenberg-0zayzd | R3-09 | `tasks/R3-00-*.md` |
| RS-46 | SMP/MTs curriculum data, draft (D-524): CP phase D, structure and JP, TP/ATP in the SIGRAK format, MTs Kemenag subjects; Profil Jenjang `smp.json` and `mts.json`; D-447 pre-check; TKA SMP framework; staff scopes with no level reach SMP/MTs; owner reviews them before SMP/MTs are offered (D-619) | in-progress (part a merged, #147; part b next; parts in the task file, D-620) | rs/rs-46-smp-mts-curriculum-data | D-520, D-524, RS-45 | `docs/data/curriculum/`, `docs/data/profiles/`, `docs/data/tka/`, `tasks/RS-46-smp-mts-curriculum-data.md` |
| RS-61 | Owner review round (D-547): a short review sheet per item for P2-09, P2-10, P4-22 and the RS-15 flags (one PR per data set; reviewer `Pemilik SIGRAK`, sets to `active`, subjects `curated`), and RS-06, RS-07, RS-09, RS-16, RS-42, RS-55 | next (part a done: P2-09, P2-10 signed off, #149, #150; part b P4-22 next) | — | RS-56 | data sets in `docs/data/`, the task files |
| RS-74 | Feature switches and editable roles (D-559, D-314, D-338): switches by global, plan, level, region, school and gradual rollout, the editable power matrix on "Peran" with the Admin safeguards; high tier; budget large | in-progress (parts a #154, b #157 and c #159 merged; part d next; parts in the task file) | rs/rs-74-switches-roles | RS-73 | migrations, `app/`, `inertia/`, tests, `tasks/RS-74-switches-roles.md` |
| RS-101 | Owner decision round: everything waiting on the owner, interviewed in short rounds and recorded | in-progress | rs/owner-decision-round | — | `tasks/RS-101-owner-decision-round.md` |
| R3 | Infrastructure per Fondasi and `docs/server/`: compose, nginx, setup scripts, tunnel and Access, backups, monitoring, DR and standby, supply chain, and the 2026-11-27 ops decisions (D-403…D-432, D-440); proposals still ☐ in `docs/server/rekomendasi-tambahan.md` only after the owner decides | in-progress | r3/r3-00-plan | R2 | split in `tasks/R3-00-infrastructure-plan.md` |

## Review and blocked

| ID | Task | Status | Owner | Depends on | Output |
|---|---|---|---|---|---|
| P4-22 | Data: `docs/data/taxonomy/` seed (facets A–H, codes, strengths, crosswalks) + regulation registry JSON, Tim Validasi review | review (owner now, Tim Validasi later; RS-61, D-547) | p4/p4-22-taxonomy-seed | P4-21 answers | `docs/data/taxonomy/` |
| RS-42 | `setup.sh` sees the tunnel session behind `sudo` and inside tmux; `sigrak-setup.sh` blocks a built-in balloon driver through the kernel command line; IP allowlist sync waits for the first deploy | review | rs/rs-42-tunnel-session-balloon | RS-41 | `deploy/server/base/setup.sh`, `deploy/server/sigrak-setup.sh`, `deploy/server/files/usr/local/sbin/sigrak-host-resources` |
| RS-06 | Marketing site: sitemap, page drafts and legal drafts (`/syarat-penggunaan`, `/kebijakan-privasi`, `/perlindungan-data-murid` under UU PDP; versioned, "berlaku sejak"); lawyer review before launch, offline by the developer (D-435, D-444) | review (owner answered, D-459, D-460; three small items left in its README) | rs/rs-18-layers-r0-08-gate | — | `docs/drafts/marketing-site.md`, legal drafts |
| RS-07 | Plane integration design: masked worker calls, signed internal webhook endpoint, status back to SIGRAK and the reporter, switch-off and export (D-439, D-440) | review (all owner questions answered, D-453…D-455, D-457, D-461) | rs/rs-18-layers-r0-08-gate | — | `docs/drafts/plane-integration.md` |
| RS-09 | Incident runbook, routine maintenance schedule and status-page guide, in Indonesian in `docs/server/` (D-432) | review (owner values filled, D-465; developer placeholders wait for R3) | rs/rs-18-layers-r0-08-gate | — | `docs/server/` |
| RS-15 | Agent pre-check of draft data against official sources: CP, taxonomy and regulation registry, regulation extracts, calendars; flag doubtful items with reason and source location (D-447) | review (82 flags, 9 high; `docs/drafts/data-precheck/README.md`) | igi/dazzling-franklin-5i1w8n | — | flag list per data set |
| RS-16 | Logo brief for Codex in `ai/`: full colour, single colour, negative, 16 px (D-448); both wordmark cases (D-462); round 1 picked: C, lower case (D-515); round 2 requested in isometric (D-516) | review | igi/dazzling-franklin-5i1w8n | — | `ai/` brief |
| RS-55 | Policy scan 2026 (STEM, uncovered Kemendikdasmen/Kemenag policies); owner answered all but Q13 (D-536…D-539) | review | claude/project-thread-e7ss69 | — | `tasks/RS-55-policy-scan-2026.md` |
| P4-01 | Buku Induk and Dapodik sync design | blocked (upcoming, D-161) | main | D-157, D-158 | `docs/drafts/buku-induk-dapodik.md` |

## Next

| ID | Task | Status | Owner | Depends on | Output |
|---|---|---|---|---|---|

## Handoff notes

Newest first, at most five, a few lines each; details go in the task file (D-433).

- 2026-12-14 (RS-74 part c, PR #159) — Editable power matrix: `role_powers` on a `powers` stamp, role-power change items with the Admin safeguards, the editable Peran page, role powers in setting packages, one region rule for settings and switches, only Pemilik acts on a Pemilik account. D-578, D-579 (default, owner to confirm). Next: RS-74 part d (staff scopes and closing).
- 2026-12-14 (RS-74 part b, PR #157) — Sakelar fitur screen (list, detail with target blocks, live count scoped to the area, Matikan darurat), menus and palette filtered by switches, switch targets in setting packages, `site.shipped` and `site.links` on the "Situs publik" tab, per-item powers on Ringkasan, Persetujuan and Pulihkan. D-577 (accepted by the owner). **Next:** RS-74 part c.
- 2026-12-14 (RS-74 part a, PR #154) — Switch core: `feature_targets` with RLS, the evaluator (env, Global off, school, region, level, plan cap, rollout bucket), the `features` service with a stamp cache, switch changes through the RS-73 flow; early access, self sign-up, help requests and map trial are switches; `features.plan_mapping` always waits for Pemilik. D-576 (accepted by the owner). **Next:** RS-74 part b.
- 2026-12-14 (RS-73 part f, PR #153; RS-73 done) — Setting packages: signed export on staging, import on production as one usulan that always needs Pemilik (`/pengaturan/paket`, `CONFIG_PACKAGE_KEY` on both servers); secret scan test; `theme.tokens` and the theme class in the page; unused old settings models removed, the tables dropped later in RS-79; data model and handbook §5.9 with PDFs synced. D-575 (accepted by the owner). **Next:** RS-74.
- 2026-12-13 (RS-73 part e, PR #152) — About 130 inventory entries in the registry per area with labels per registry file; their readers use `settings.get`/`getMany`; Pengaturan sekolah for operators (propose, withdraw) with "Batalkan jadwal" for the principal; the Gemini address is Pemilik-only and limited to googleapis.com. D-574 (default, owner to confirm). **Next:** RS-73 part f.
