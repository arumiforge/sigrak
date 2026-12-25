# Fondasi copies

SIGRAK started from Fondasi, Arumi Studios' shared foundation repository (D-408). Since D-490 SIGRAK keeps its own
copies of what it uses: nothing in this repository needs the Fondasi repository to work. The files in this folder
were copied from Fondasi at commit `fe88569` (2026-11-29); `decisions.md` and `school-admin.md` were refreshed from
`b68fd7f` (2026-12-13, RS-64), `counselling.md` was added and the F-052 wording was taken into `app-contract.md`,
`server-playbook.md`, `ui.md` and `data.md` at the same commit (D-548, D-549). They are SIGRAK's own: SIGRAK may adapt them to its
conditions, and Fondasi itself is never changed from here.

- **Which rule wins:** Fondasi is a reference (F-052, adopted by D-548). What SIGRAK copied here is adopted; a
  `D-…` decision in the decision log ([`docs/agent/decisions/`](../agent/decisions/), guide [`DECISIONS.md`](../agent/DECISIONS.md)) wins where it differs, and
  anything new from Fondasi comes in only after an owner interview and a `D-…` decision. Where a copy already
  conflicted with a SIGRAK decision, the copy was adapted (marked **SIGRAK:** in the text and listed below).
- **Changing a copy:** edit it in a normal PR, mark the change **SIGRAK:** in the text, add a line to the table
  below, and record a `D-…` decision when the meaning of a rule changes.
- **Updates from Fondasi:** only on request, with [`docs/agent/fondasi-check.md`](../agent/fondasi-check.md). The check
  compares Fondasi against these copies and brings changes in as copies; it never overwrites SIGRAK's changes.
  What was taken and when: [`docs/drafts/fondasi-uptake.md`](../drafts/fondasi-uptake.md).

## What SIGRAK copied

| SIGRAK copy | Fondasi source (`fe88569`; `decisions.md`, `school-admin.md`, `counselling.md`, `app-contract.md`, `server-playbook.md`, `ui.md`, `data.md` at `b68fd7f`) |
| --- | --- |
| `docs/fondasi/*.md` (this folder) | `docs/<same name>` |
| [`deploy/server/base/setup.sh`](../../deploy/server/base/setup.sh), [`check.sh`](../../deploy/server/base/check.sh) | `server/setup.sh`, `server/check.sh` |
| [`deploy/server/base/templates/`](../../deploy/server/base/templates/) | `server/templates/` (`check-app`, `app.compose.yaml`) |
| `.claude/skills/sigrak-server`, `sigrak-data`, `sigrak-web`, `sigrak-ui`, `sigrak-feedback`, `sigrak-visual`, `sigrak-ai`, `sigrak-guides` | `.claude/skills/fondasi-server`, `fondasi-data`, `fondasi-web`, `fondasi-ui`, `fondasi-feedback`, `fondasi-visual`, `fondasi-ai`, `fondasi-guides` |
| `.claude/skills/bahasa-indonesia-plain` | `.claude/skills/bahasa-indonesia-plain` (as received, Indonesian) |

Not copied: `fondasi-adopt` and `fondasi-session` (`sigrak-session` covers the session), Fondasi's data sets
(SIGRAK keeps its own copies in `docs/data/`, D-401), `tools/`, `templates/` (SIGRAK already has `AGENTS.md`, `ai/`,
the commit hook and the commit-policy workflow), and the Fondasi docs about adopting Fondasi, its own progress,
cloud environment, data requests and audits.

## Docs in this folder

| File | What it holds | `F-…` |
| --- | --- | --- |
| [decisions.md](decisions.md) | Fondasi's decision log, as received except competitor names (D-551) | all |
| [app-contract.md](app-contract.md) | Rules for every app on a VPS: folder, ports, compose, backups, check adapter | F-002 |
| [server-playbook.md](server-playbook.md) | `check.sh` states S0…S9 and the first-server flow | F-002 |
| [servers.md](servers.md) | Several VPS: labels, one tunnel each, inventory without secrets | F-008 |
| [settings.md](settings.md) | Environment first, panel second; standard variable names | F-005 |
| [storage.md](storage.md) | File storage, S3 rules, where personal data may live | F-006 |
| [web-baseline.md](web-baseline.md) | Security, uploads, personal data, audit log, identity fields, performance, staging, printing, QR | F-013, F-020, F-022 |
| [ui.md](ui.md) | The "Never" list and the "Always" rules for UI | F-010, F-022 |
| [feedback.md](feedback.md) | Feedback tiers 0–5, placement, copy, accessibility | F-014 |
| [visual-assets.md](visual-assets.md) | Visual assets made by Codex from briefs in `ai/` | F-011 |
| [ai-assistant.md](ai-assistant.md) | AI help assistant: providers, failover, limits, privacy | F-019 |
| [guides.md](guides.md) | In-app guide pages (Panduan) | F-021 |
| [conventions.md](conventions.md) | Language, exports, URLs, commits, agent files | F-009, F-012 |
| [assets.md](assets.md) | Minified served copies, versioned assets | F-018 |
| [data.md](data.md) | How Fondasi data sets are built; boundaries in apps | F-003, F-035 |
| [school-data.md](school-data.md) | Detailed student data in internal school apps | F-023 |
| [school-admin.md](school-admin.md) | School administration feature catalog (41 features; ADM-21 split into ADM-21, ADM-40, ADM-41; ADM-39) | F-040, F-048 |
| [counselling.md](counselling.md) | Guidance, counselling and safe-school modules (ADM-21, ADM-40, ADM-41); reference for RS-47 | F-047, F-048, F-050 |
| [agent-workflow.md](agent-workflow.md) | How agents work in every repository | F-017 |

## SIGRAK changes

Changes against the Fondasi originals at the commit the table above names. Each is marked **SIGRAK:** where it sits in the text.

| File | Change | Why |
| --- | --- | --- |
| all docs except `decisions.md` | A header naming the source and pointing here | D-490 |
| `decisions.md`, `school-admin.md`, `counselling.md` | Names of directly competing products replaced by neutral labels (the research archive's labels); general teacher tools keep their names; `PR-…` tags that named them renamed | D-551 |
| `conventions.md`, `agent-workflow.md` | The owner's email address replaced by a pointer to `CLAUDE.md` | No emails in copied docs (R3-13) |
| `app-contract.md` | Paths to `check.sh` and the templates point to `deploy/server/base/`; backups 7 days locally with pgBackRest; off-site to IDCloudHost, R2 and B2 | D-490, D-404, D-430, D-484 |
| `server-playbook.md` | Step 5: no Fondasi checkout on the server, only SIGRAK's at `/opt/apps/sigrak/src`; check path; SIGRAK's flow linked. Step 4: with a public IPv4 the SSH port is closed from outside once Tunnel SSH works | D-490, D-416, D-496 |
| `servers.md` | The inventory lists SIGRAK's servers (`sigrak-1`, `sigrak-2`, `sigrak-staging`) instead of another app's; "Fondasi checkout" → the app's checkout | D-391, D-490, D-496, D-497 |
| `deploy/server/base/setup.sh` | Ubuntu 26.04, SIGRAK's flow and doc links; `CLOSE_SSH=1` removes the public SSH allow rule (only while cloudflared runs, only from a tunnel SSH session or with `I_HAVE_TUNNEL_SSH=1`, 15-minute reopen timer, choice kept in the marker, `CLOSE_SSH=0` reopens); config files named `*sigrak-base*` instead of the first servers' `*spmb*`, citations to SPMB decisions replaced by F-002; Cockpit's default hostname `konsol-$SERVER_NAME.$DOMAIN` and the printed next steps use `ssh-<label>`; the SSH session behind `sudo` is read from the parent processes, and inside tmux an open tunnel SSH session proves the tunnel (RS-42); a systemd drop-in gives `cloudflared` `CPUWeight=400`, as SIGRAK's containers (RS-114); `daemon.json` gets `default-address-pools` 172.24.0.0/14 per /24, and Docker restarts while containers run only with `RESTART_DOCKER=1` (RS-116); printed commands that need root start with `sudo` (RS-143) | D-413, D-490, D-496, D-511, D-512, D-671, D-681 |
| `deploy/server/base/check.sh` | Ubuntu 26.04, SIGRAK paths and doc links; reports SSH as closed from outside (`[ok]` with the tunnel up, `[!!]` without) or open on a public IPv4 (`[--]`); looks for `52sigrak-base-unattended-upgrades`; the `SPMB_ROOT` alias is gone (`APPS_ROOT` only); shows Docker's address pools and flags networks that cover SIGRAK's fixed subnets 172.31.230–253.0/24 (RS-116); printed commands that need root start with `sudo` (RS-143) | D-413, D-490, D-496, D-511, D-681 |
| `deploy/server/base/templates/check-app` | The printed start command runs through `sudo` (RS-143) | D-490 |
| `settings.md` | Storage variables with `PRIVATE_`/`PUBLIC_`; AI providers per D-393; backup config location | D-484, D-393, D-430 |
| `storage.md` | No app files on the VPS disk: IDCloudHost for personal data and backups, R2 for non-personal files, B2 for staging | D-484, D-404, D-444 |
| `web-baseline.md` | Rate limits per account, IP limits only flood brakes; forward-only migrations; restore drill into a temporary container; §6 performance: a modern-device baseline (supported browsers, reference devices, Web Vitals targets) instead of the low-end phone check | D-479, D-085, D-430, D-485, D-501 |
| `ui.md` | Hugeicons Pro instead of Lucide; SIGRAK's design system named; "Never" table opened up (eyebrows and badges, accent bars, coloured borders, icon boxes, gradients, glass, 3D, studio landing blocks, cards and bento grids allowed; vague copy, fake data, decoration in the way stay forbidden); laptop first for complex work; maximal motion; standard interaction patterns; extra review checks | D-402, D-434, D-501 |
| `feedback.md` | Hugeicons Pro instead of Lucide; skill name `sigrak-feedback`; undo button "Urungkan"; tier mapping for optimistic changes, rollbacks, autosave, conflicts and undo by `Mod+Z` | D-402, D-490, D-501 |
| `ai-assistant.md` | Two chatbot modes; the school chatbot may use school data under the agreement; parents without AI; content generation on teachers' keys | D-393, D-394, D-443, D-446, D-347 |
| `guides.md`, `conventions.md` | The staff console is the `admin.` host, not `/admin` | D-010, D-388 |
| `conventions.md`, `agent-workflow.md` | Agent files in `docs/agent/` (`PROGRESS.md`, `BACKLOG.md`, decision log in `decisions/<area>.md` with the guide `DECISIONS.md`); commit hook and workflow paths; Fondasi pointer replaced by SIGRAK's own copies; SIGRAK sessions do not propose Fondasi changes | D-148, D-421, D-490, D-544, D-545 |
| `data.md` | No `fondasi-sync`/`fondasi.lock` (versions live in each set's source block); no Fondasi checkout on the server for the boundary converter | D-401, D-490 |
| `school-data.md` | The `skema-siswa` link (a Fondasi data set) is plain text: not copied yet | D-401 |
| `visual-assets.md`, `.claude/skills/sigrak-visual` | No paintings: illustrations, the logo mark and loaders are 3D isometric vector SVG; Codex works from the job list `ai/JOBS.md` with one fixed starter prompt, every ready job in one run; no disabilities or assistive devices in images | D-516, D-517, D-518, D-519 |
