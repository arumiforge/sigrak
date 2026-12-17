# Decisions — Process

How people and agents work on the repository: language and attribution rules, branches, commits and PRs, the docs pipeline, the decision log and task files, agent roles, risk tiers, reviews and approvals, Codex, Fondasi, research and handbook upkeep.

Part of the decision log; [`DECISIONS.md`](../DECISIONS.md) is the guide to the area files and keeps *Removed IDs*. Entries in ID order, newest at the bottom; only what applies now, no history notes (D-433).

Format: `D-NNN — Title` · Status (accepted / open) · Date · Decision · Reason.

---

### D-001 — No AI attribution
Accepted · 2026-10-30
No Claude/AI attribution in commits, PRs, GitHub comments, code, or docs. Enforced by `CLAUDE.md`, `.claude/settings.json` (local sessions), `.githooks/commit-msg` and the `commit-policy` workflow. The `pr-footer` workflow removes the footer that the cloud sessions' proxy appends to PR bodies; `commit-policy` still checks the result.
Reason: owner's requirement.

### D-002 — Language policy
Accepted · 2026-10-30
Repo markdown and code naming in English. UI text, app exports (Excel/CSV/Word/PDF), and generated PDFs in Indonesian.
Reason: owner's requirement; English keeps code/docs standard, Indonesian serves end users and readers.

### D-006 — Docs pipeline and parallel work
Accepted · 2026-10-30
Docs flow `docs/drafts/` → `docs/final/` → `docs/pdf/` (Indonesian). Work is phased; tasks run in parallel via sub-agents or sessions, coordinated through `PROGRESS.md` and `WORKFLOW.md`.
Reason: owner's requirement for staged, parallel, consistent, token-efficient work.

### D-148 — Only `main` stays; commits authored by the owner
Accepted · 2026-11-01 · extends D-001
`main` is the only branch that stays: a task branch is deleted as soon as its work is merged into `main`. Every commit is authored and committed as `Arumi Studios <arumiforge@gmail.com>`, never as Claude; `.claude/hooks/session-start.sh` sets this identity each session. On 2026-11-01 the history of `main` was rewritten to replace the earlier Claude author and committer on all commits, and every other branch was deleted.
Reason: owner's requirement — Claude must not appear as a contributor to the repository.

### D-156 — Indonesian translations of final docs are committed
Accepted · 2026-11-01 · changes the P3-02 docs pipeline
The Indonesian translation of each final doc lives in `docs/pdf/src/<name>.md` and is committed. When a final doc changes, only the changed lines are translated again, then the PDF is rebuilt. `docs/.build/` keeps only generated HTML and stays git-ignored.
Reason: owner's decision; re-translating a whole document for a one-line change was slow.

### D-345 — Assessment landscape design is its own task
Accepted · 2026-11-09 · P4-18 · owner's choice (AQ2)
The assessment landscape gets its own design task (P4-19), separate from P4-06 (assessment and rapor extensions). The two link where they meet (diagnostic, item analysis, rapor).
Reason: owner's choice; the landscape is wider than the rapor extensions.

### D-360 — The repository drops the legacy brand
Accepted · 2026-11-09 · owner's choice
Current files no longer name the owner's previous app. English text says "the legacy app"; Indonesian text says "aplikasi lama"; curriculum data notes say "SIGRAK". Files with the old name were renamed (e.g. `docs/drafts/legacy-upgrade-01.md`). As an exception to "kept as received", owner sources in `docs/sources/` may be renamed and edited for the brand only; the old functionality PDF is kept under a new name with its content unchanged. Git history is not rewritten. Decision entries before this one keep their meaning; their wording was updated in place for the brand only.
Reason: the owner wants the repository focused on the new brand.

### D-361 — Developer handbook
Accepted · 2026-11-09 · owner's choice
`docs/final/developer-handbook.md` tells the whole SIGRAK process end to end for developers (position, users, policy layers, the flow from school setup to rapor and portals, architecture, data, AI, exports, operations, way of working, decision map, glossary), marking what is built and what is still design. Its Indonesian PDF, `docs/pdf/developer-handbook.pdf`, is the one complete reading for a new developer. Update it when a phase ends or a major decision changes the flow.
Reason: the owner wants one complete reading for developers.

### D-362 — Research digest
Accepted · 2026-11-09 · owner's choice
`docs/final/research-digest.md` (with its Indonesian PDF) collects every research finding so far: regulations, field and journal studies, benchmarks, technical research, with source, date checked, verification level, implication, and related decisions. Before new research, check it; after research, add the findings to it.
Reason: avoid repeating research across sessions.

### D-406 — Feature freeze during the overhaul
Accepted · 2026-11-27 · R0 · owner's choice · pauses D-162 slices P5-02…P5-10
From 2026-11-27, for about 8–12 weeks, no new features. Phase R replaces Phase 5's Laravel work; the slices are rebuilt on the new stack after R1. Docs and data tasks that do not depend on code (curation P4-29…P4-31, Tim Validasi reviews) continue.
Reason: avoid building twice.

### D-408 — Adopt Fondasi
Accepted · 2026-12-13 · R0, RS-64 · owner's choice · Fondasi F-016 at commit bc9e391; F-052 per D-548
SIGRAK adopted Fondasi through `fondasi-adopt`: audit in `docs/fondasi-audit.md`, base setup (pointer block in `CLAUDE.md`, `AGENTS.md`, commit-msg hook, commit-policy workflow, `ai/`) in R0-02. Fondasi is a reference (D-548): what SIGRAK copied before 2026-12-13 is adopted, with the exceptions in this log (D-394, D-401, D-402, D-404, D-491); anything new from Fondasi comes in only through an owner interview and a `D-…` decision.
Reason: shared rules for server, storage, UI, feedback and AI across Arumi Studios apps.

### D-409 — Repositories private; the SK sample anonymised in place
Accepted · 2026-11-27 · R0 · owner's choice
The owner makes the SIGRAK repository (now `arumiforge/sigrak`) and `arumiforge/fondasi` private on GitHub. `docs/sources/Contoh_SK_Pembagian_Tugas_SD_Semester_Genap_2025_2026.pdf` is replaced by an anonymised copy: names become "Nama Kepala Sekolah" / "Nama Pegawai N", NIPs "(disamarkan)", signature and stamp removed, metadata cleared. Owner-supplied sources may be edited to remove personal data (extends D-360).
Reason: no personal data in the repository.

### D-419 — Server guides in Indonesian
Accepted · 2026-11-27 · R0-11 · owner's choice ("panduan … gunakan bahasa indonesia"; "perintah bash dan hasil output pakai bahasa inggris saja") · exception to the English rule for repository Markdown
Guides in `docs/server/` are written in Indonesian. Bash commands, script messages and command output stay in English. Other technical docs stay in English. `CLAUDE.md` records the exception.
Reason: the owner works through these guides on the servers.

### D-421 — Fondasi changes are the owner's own work
Accepted · 2026-11-27 · R0-11 · owner's choice ("fondasi akan dikerjakan sendiri nanti, kita fokus menyesuaikan kebutuhan untuk repo ini")
SIGRAK sessions do not plan or request Fondasi changes. Gaps found while working (for example `setup.sh`/`check.sh` and Ubuntu 26.04) are noted in `docs/drafts/fondasi-uptake.md` for the owner; SIGRAK builds what it needs in this repository. Never writing to Fondasi from this repository (D-408) stays.
Reason: the owner maintains Fondasi separately.

### D-423 — Repository moves to `arumiforge/sigrak` with a clean history
Accepted · 2026-11-27 · R0-13 · owner's choice (interview 2026-11-27, "selebihnya semua usulan saya terima") · refines D-409 and D-407
SIGRAK lives in the private repository `arumiforge/sigrak`. Its first commit is an exact copy of the previous repository's `main` at `4bce398`, without the old git history, so the non-anonymised SK sample that D-409 left in history is not carried over. Every reference uses the name "sigrak": cloud setup script (finds its own repository root), deploy key alias `github-sigrak`, image `ghcr.io/arumiforge/sigrak`, and CI keeps `owner/repo` in one variable. The old history, including tag `laravel-final` (D-407), stays only in the previous repository, which the owner has made private. ProUI is dropped (D-434). Work keeps the D-148 flow: short-lived branch, PR into `main`, branch deleted after merge.
Reason: a private repository with no personal data anywhere in its history.

### D-433 — The decision log holds only what applies now
Accepted · 2026-12-12 · owner's choice ("log atau keputusan yang sudah jelas tidak perlu log keputusan lama"); folder layout from D-545
The decision log is the area files in `docs/agent/decisions/` (`product.md`, `domain.md`, `stack.md`, `operations.md`, `process.md`); `docs/agent/DECISIONS.md` is the guide to them and keeps *Removed IDs*. Every area file lists only decisions that apply now, also after the first production release. A changed decision is rewritten in place (same ID, same file, new date) or replaced by a new entry, and whatever no longer applies is deleted in the same commit. Entries carry no history notes; earlier versions live only in git history. Each ID lives in exactly one area file and keeps its number if it moves to another; deleted IDs are never reused, and *Removed IDs* maps each one to its successor so older citations in code and docs still resolve. Handoff notes older than the five in `PROGRESS.md` are deleted, not archived, and so are the rows of finished tasks in `PROGRESS.md` and `BACKLOG.md`.
Reason: agents read a short log of what applies now, one area at a time; git keeps the history.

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

### D-444 — Legal checks are handled offline by the developer
Accepted · 2026-11-27 · R0 · owner's choice ("urusan legal ditangani pengembang dengan pihak terkait secara offline")
Legal checks (for example encrypted backups stored abroad, the legal pages and data-processing agreement before launch, HaKI filing) are handled by the developer with the relevant parties outside the repository. Agents do not list them as open decisions or wait on them; they keep drafts ready and record an outcome only when the owner reports one.
Reason: these talks happen offline; tracking them in the repository only repeats an open item that agents cannot move.

### D-446 — AI providers, data agreements and brand checks come from the developer
Accepted · 2026-11-27 · R0 · owner's choice ("MoU data dan model sudah ditangani pengembang di luar repo") · extends D-444
Which AI providers and models may receive school data for the school chatbot (D-394), and under which data-processing agreements, is settled by the developer outside the repository. The system uses the providers and models the developer configures; masking personal data before sending stays (D-393). The trademark check of "Sigrak" in PDKI and any backup name are handled offline the same way and are not tracked here.
Reason: agreements with providers and the trademark office are offline work; the code only needs the configured providers.

### D-449 — No separate teacher click test or principal presentation
Accepted · 2026-11-27 · R0 · owner's choice
The five-tab click-prototype test with teachers and the short presentation to principals and supervisors are dropped. Teacher and school feedback is gathered during the pilot through the feedback channels (D-439).
Reason: the owner prefers feedback from real use.

### D-468 — Parallel tasks keep apart
Accepted · 2026-11-28 · R0 gate · owner's choice ("R0-06 sudah saya review, setujui dan mulai R1")
Tasks that run in parallel each own their module folder, their own route file under `start/routes/`, their own migration timestamp block, and their own test database (`sigrak_test_<task>`) and Redis database numbers when tests run side by side (D-442).
Reason: parallel sessions must not collide in files, migrations or test data.

### D-475 — Page screenshots are kept in the repository
Accepted · 2026-11-28 · owner's choice ("simpan screenshot di repo")
Screenshot sets that the owner reviews are kept in `docs/screenshots/<phase>/` (R1: `docs/screenshots/r1/`, with a README index) as well as in the PR summary. They are retaken when the shell changes visibly; old sets are replaced, not piled up.
Reason: the owner wants to see the screenshots in the repository; files in a cloud session's scratchpad are lost when the session ends.

### D-490 — SIGRAK keeps its own copies of what it takes from Fondasi
Accepted · 2026-11-29 · owner's rule (interview 2026-11-29) · refines D-401, D-408, D-416, D-421
Fondasi was the starting point, but SIGRAK copies what it needs into this repository and keeps its own copies: the server layer A scripts (`setup.sh`, `check.sh`, templates) in `deploy/server/base/`, the skills SIGRAK follows in `.claude/skills/`, and the Fondasi reference docs it relies on in `docs/fondasi/`. No server, script, test, agent workflow or document needs the Fondasi repository to work; the server does not clone Fondasi (no `/opt/apps/_fondasi`, no `github-fondasi` deploy key). Fondasi is opened only when a developer asks to check it for updates (`docs/agent/fondasi-check.md`), and anything taken then comes in as a copy through a normal PR. `F-…` rules still apply unless a `D-…` decision records an exception.
- **SIGRAK may change its copies** (owner, 2026-11-29): the copied rules, skills, docs and scripts are adjusted to SIGRAK's conditions in this repository, never in Fondasi. Each copy names its source and lists its SIGRAK changes; a change that alters a rule's meaning gets a `D-…` decision. `docs/fondasi/decisions.md` stays the record of what Fondasi decided, and SIGRAK's `D-…` decisions win where they differ. An update check compares Fondasi with the copies and never overwrites SIGRAK's changes.
Reason: the app must stand on its own; a change in the shared repository never reaches SIGRAK unreviewed.

### D-491 — Recorded exceptions to the copied Fondasi rules
Accepted · 2026-11-29 · R3-13 · team decision under D-490
- **Storage settings:** two disks with their own variables, `STORAGE_PRIVATE_*` (personal data, IDCloudHost) and `STORAGE_PUBLIC_*` (non-personal, R2), instead of Fondasi's single `STORAGE_DRIVER`/`STORAGE_S3_*` set (D-484, R3-08).
- **Layout and hosts:** SIGRAK keeps `docs/agent/` (CONTEXT, PROGRESS, DECISIONS, WORKFLOW, tasks) instead of `docs/progress.md`/`docs/decisions.md`, and the staff console on `admin.` next to `app.` and `ujian.` (D-388, D-425).
- The full list of SIGRAK changes to the copies lives in `docs/fondasi/README.md`.
Reason: D-490 asks that every adaptation of a copied rule be named.

### D-517 — Codex works from a job list in the repository; one fixed starter prompt
Accepted · 2026-12-07 · owner's choice (2026-12-07) · refines D-390; SIGRAK change to F-011 (`docs/fondasi/visual-assets.md`)
- **`ai/JOBS.md`** holds Codex's work, written out in full by Claude: one job per pull request, in order, each with its brief(s), steps, files, checks, commit message and pull request title, and a status (`waiting` with **Needs**, `ready`, `delivered`, `fix` with a **Fixes** list, `done`).
- **One starter prompt** for every run (`ai/README.md`): it only tells Codex to read `AGENTS.md` and do the next job in `ai/JOBS.md`. Fixes are written into the job on `main`, so the same prompt makes Codex fix its open pull request.
- **Shared isometric kit first:** brief 010 (`ai/generated/kit/`: grid helper, palette, the cast in every pose, props) is built before the illustration jobs, which compose their images from it with scripts kept in `ai/generated/src/<batch>/`.
- `ai/tools/check_assets.py` also checks the kit (`kind: kit`) and the logo's round-2 set (`kind: logo`).
Reason: the owner wants Codex's work prepared in detail in the repository so a run only needs a short prompt; a shared kit keeps the people and furniture the same in every isometric image (D-516).

### D-519 — One Codex run works through every ready job; section scenes and role share images briefed
Accepted · 2026-12-07 · owner's request (2026-12-07) · refines D-517
- **Run:** a Codex run does not stop after one job. It takes the first `fix` job, then every `ready` job in order, each from the latest `main` on its own branch with its own pull request, and skips jobs it already did in this run; it ends when none is left and lists the pull requests. `waiting` jobs wait until their **Needs** are merged. The starter prompt in `ai/README.md` says so; `ai/JOBS.md`, `ai/CODEX.md`, `AGENTS.md` and the `sigrak-visual` skill follow.
- **New briefs and jobs:** 011 share images for the four role and two level pages (J-09, waits for J-06 and J-08), 012 six section scenes of the role pages (J-10), 013 ten section scenes of `/sd` and `/madrasah` (J-11), 014 five section scenes of `/tentang` and `/kebijakan-ai` (J-12). The section scenes replace the CSS stand-in `IconPanel` in `SplitBand` sections (16:10, area `section`, decorative).
- **Loaders:** brief 003 allows one lighter paper tone for the pages of the page loader, since one colour cannot show a mark on a face of the same tone.
Reason: the owner wants Codex to work without a new prompt after every job; Claude still reviews each pull request on its own.

### D-540 — Role agents and process skills
Accepted · 2026-12-12 · RS-56 · owner's choice (interview R1–R8) · refines D-006, D-442, D-517
- **Thirteen role agents** in `.claude/agents/`, each a short file: `orchestrator`, `product-manager`, `business-analyst`, `system-analyst`, `architect`, `ui-ux`, `frontend`, `backend`, `database`, `qa`, `security`, `devops`, `technical-writer`. The orchestrator runs the session: it reads the task, calls only the roles the task needs (in parallel where they touch different files, D-442) and writes the handoff. It runs as the main session (`claude --agent orchestrator`, or the `agent` setting from RS-59).
- **Strict write scope per role:** each agent's `tools`, a `PreToolUse` hook in its file (`.claude/hooks/agent-scope.py` with the paths it may write) and the permission rules (D-543) limit what it may change; `qa` and `security` read and run checks but do not edit, and their hook also refuses Bash commands that change files. The paths stand in each agent file (RS-58).
- **Reviewer functions sit inside the roles:** `qa` reviews code for the medium and high tiers, `security` reviews privacy and security for the high tier, `business-analyst` runs the data pre-check (D-447).
- **Two process skills** next to the domain skills: `sigrak-review` (the tier checklist and the PR review section) and `sigrak-interview` (owner interviews in Indonesian, recorded as D-… entries and a task file).
- Only Claude Code builds SIGRAK; several Claude accounts share this repository. Codex makes visual assets only (D-517).
- The owner's *Master Agent Development Specification v1.1* stays outside the repository; D-540…D-547 hold what SIGRAK took from it. Its English-only rule does not override D-002, D-156 or D-419.
Reason: the owner wants a clear role split, narrow write rights and independent review without leaving Claude Code.

### D-541 — Who approves and who merges
Accepted · 2026-12-14 · RS-56, RS-109 · owner's choice (interview) · refines D-113, D-148
- **Approval by area:**
  - Owner: product, business analysis, UI/UX, docs and guides, release.
  - Developer: architecture, frontend, backend, database, DevOps, security.
  - Tim Validasi SIGRAK: curriculum data and academic rules, through the console Validator (D-547).
- **Only the owner merges or allows a merge.** Merging a PR approves its exact head commit. An agent runs a merge only when the owner asked for it in the conversation, and the push guard asks the owner to allow each merge command (D-624); otherwise the owner merges on GitHub. Codex never merges.
- **Developer approval** is a line in the PR's review section with the role and the commit (`Developer: approved at <sha>`). The developer works under the owner's GitHub account, so GitHub cannot tell the two apart; CODEOWNERS with required review comes once the developer has an own account.
- **Trace:** a decision cites its task, and the task's Result names the PR that approved it.
Reason: the person who knows an area approves it; one merger keeps `main` coherent.

### D-542 — Four risk tiers
Accepted · 2026-12-12 · RS-56 · owner's choice
Every task file and PR states its tier; when in doubt, the higher tier applies.
- **Low** (wording, typos, docs, dependency bumps): CI only.
- **Medium** (a feature or fix inside existing decisions): task file, CI and a `qa` report in the PR.
- **High** (personal data, permissions and RLS, sign-in, migrations of existing data, curriculum data and academic rules, AI output shown to users, payments, deletion): a D-… entry before code, `qa` and `security` reports, and the human of the area (D-541) confirms in the PR before the owner merges.
- **Production** (live servers, secrets, DNS, backups): the owner runs it (D-485). Agents prepare scripts and guides and hold no production credentials.
- No session reviews its own change: the reviewer role runs as a separate agent that gets only the diff, the task file and the decisions it cites.
Reason: review effort follows risk, so low-risk work stays fast.

### D-543 — Controls enforced by tools
Accepted · 2026-12-12 · RS-56 · owner's choice · refines D-001, D-148
- **GitHub ruleset on `main`**: pull request required, CI and `commit-policy` checks required, force push and deletion blocked; RS-59's guide holds the settings, and the owner sets it only when D-623 allows.
- **Claude Code permission rules** in `.claude/settings.json`: deny pushes to `main` and force pushes; ask before any write under `docs/sources/`; plus the role write scopes (D-540).
- **PR template** `.github/pull_request_template.md`: tier, task, decisions, checks run, review section (D-541, D-542) and screenshots for UI changes. RS-50 adds the D-528 laws and guardrails.
- **CI tier check** after the pilot (RS-63): a high-tier PR without the review section and both reports fails.
Reason: rules that live only in prose get skipped.

### D-544 — Task state stays in Markdown
Accepted · 2026-12-12 · RS-56 · owner's choice (after comparing Markdown, GitHub Issues and Plane) · refines D-006, D-433
- **Files:** `PROGRESS.md` lists only active work (in progress, review, blocked and the next few); the rest moves to `docs/agent/BACKLOG.md`. Each task keeps its file in `docs/agent/tasks/`.
- **New task file fields:** tier (D-542), agents and skills, approving human by role, approving PR.
- **Claim:** open the task's PR early, with the claimed row in it. Every session lists the open PRs at start, so a claim made from another Claude account is visible before it merges.
- **Status:** a PR sets its task to `done` in its own diff, and the merge is the approval. `review` is kept only for work merged as a draft that still waits for a separate owner decision.
- RS-57 updates `WORKFLOW.md`, the `sigrak-session` skill and `docs/templates/TASK.md` to match.
Reason: Markdown costs the fewest tokens and needs no extra login or service; every Claude account reads the same files.

### D-545 — Lighter session start; decision log split by area
Accepted · 2026-12-12 · RS-56 · owner's choice · refines D-433
- **Session start** reads about 21 KB instead of about 43 KB: `CLAUDE.md`, `docs/agent/CONTEXT.md` and `PROGRESS.md` are trimmed and details move behind links.
- **Decision log by area** in `docs/agent/decisions/`: `product.md`, `domain.md`, `stack.md`, `operations.md`, `process.md`. IDs do not change. `DECISIONS.md` becomes a short guide to the files and keeps *Removed IDs*.
- D-433 applies to every file of the log.
Reason: the single log is near 300 KB and keeps growing; agents should load only the area they need.

### D-546 — Feature inventory
Accepted · 2026-12-12 · RS-56 · owner's choice
- `docs/agent/feature-inventory.md` (English, no PDF) lists every feature with three statuses, its decisions and its code paths: implementation (`planned`, `partial`, `built`), verification (`none`, `tests`, `staging`) and requirement (`open`, `draft`, `decided`). RS-60 may refine the values.
- Every R5 slice updates it. The developer handbook links to it instead of claiming build status itself; RS-43 is folded into RS-60.
Reason: the handbook's "Built" labels still point at the removed Laravel build; a feature's real state needs one place.

### D-547 — Pending reviews: the owner decides now, Tim Validasi re-checks later
Accepted · 2026-12-12 · RS-56 · owner's choice · refines D-112, D-113, D-447
- **Data:** the owner reviews the flagged items of P2-09, P2-10, P4-22 and the RS-15 flags, one PR per data set, so the sets can move to `active` and their subjects to `curated` (D-364). The set records the reviewer as `Pemilik SIGRAK` (no personal name) with the date.
- **Tim Validasi SIGRAK** re-checks later through the console Validator role, built at the start of R5 before P5-04 (RS-62), and then records `Tim Validasi SIGRAK` with its date (D-112).
- **Other items in `review`** (RS-06, RS-07, RS-09, RS-16, RS-42, RS-55) are decided by the owner in the same round (RS-61).
- Production holds no real school data yet (owner, 2026-12-12), so owner-checked data may go live before the re-check.
Reason: ten items waited in `review` for one person; the validation team checks curriculum data best inside the app.

### D-548 — Fondasi is a reference, not binding (F-052)
Accepted · 2026-12-13 · RS-64 · owner's choice (interview) · adopts Fondasi F-052; refines D-408, D-490
- Everything in Fondasi is a reference for SIGRAK. `F-…` decisions bind only work inside Fondasi; in SIGRAK a rule applies because a `D-…` decision adopts it.
- What SIGRAK copied through D-408 and D-490 (the docs in `docs/fondasi/`, `deploy/server/base/`, the `sigrak-*` skills and `bahasa-indonesia-plain`, the data in `docs/data/`) counts as adopted; its SIGRAK changes and exceptions stay.
- Anything new from Fondasi (a rule, doc, skill or data set) comes in only after an owner interview (`sigrak-interview`), recorded as a `D-…` that names the Fondasi source and commit. Fondasi is checked for updates only on request (`docs/agent/fondasi-check.md`).
- Fixed everywhere: the commit rule (Arumi Studios identity, no AI attribution) and duties set by law.
- The F-052 wording is applied to SIGRAK's copies of `ui.md`, `app-contract.md`, `server-playbook.md` and `data.md`.
Reason: Fondasi itself says it is a reference; SIGRAK already keeps its own copies and checks only on request (D-401, D-490).

### D-549 — Fondasi uptake of 2026-12-13 (`fe88569` → `b68fd7f`)
Accepted · 2026-12-13 · RS-64 · owner's choice (interview) · under D-548, D-401
- **Copies refreshed:** `docs/fondasi/decisions.md` (as received, F-041…F-052) and `docs/fondasi/school-admin.md` (41 features).
- **Copied as a reference:** `counselling.md` (BK, Budaya sekolah aman, guru wali, Kemenag profile for madrasah) into `docs/fondasi/`, for RS-47; which parts SIGRAK adopts is decided per part there, and SIGRAK's decisions win where they differ.
- **Data sets taken as SIGRAK drafts** (owner review per D-547): `kebiasaan-anak-hebat` (7 KAIH monitoring rules for the A6 tracker and D.19 evidence, keyed to the existing `habits_7kaih` codes, no second habit list), `asesmen-rapor` (cross-check of SIGRAK's assessment extracts, SMP SKL for RS-46), `klasifikasi-arsip` (letter number of the K4 SK pembagian tugas) and the `bimbingan-konseling` service structure with the SKKPD lists (for RS-47). Work in RS-69.
- **Decided elsewhere or later:** `angket-kebutuhan-bk` in RS-47; `skema-ptk` when P4-01 restarts; typing practice and `komponen-bosp` are candidates under D-555.
- **School coordinates:** SIGRAK's Pati, Kudus and Jepara coordinates are compared with Fondasi `sekolah` 2026-11-27 and differences go to the owner; nothing is replaced (RS-69).
Reason: owner's answers in the RS-64 interview.

### D-556 — Context budget: coordinator under 200K, sub-agents under 150K
Accepted · 2026-12-17 · RS-64, RS-115 · owner's choice (owner's request)
Every SIGRAK session keeps the coordinator (main session) under 200K tokens and each sub-agent run under 150K:
- **Auto-compact** at 200K (`autoCompactWindow` in `.claude/settings.json`), so the coordinator never passes its cap.
- **Hand-off at about 160K:** once the main context passes about 160K and more than a small step remains, commit and push, write a *Next session* section in the task file (done, left, files to read), and give the owner the starter prompt from [`docs/agent/session-prompt.md`](../session-prompt.md) filled in for the task.
- **Sub-agents:** each brief is sized so the run ends under 150K; a sub-agent that nears about 120K with more left stops and returns what is done and what is left, and the coordinator gives the rest to a new run.
- **Budget per task:** each task file states a *Context budget*: small (under 100K), medium (100–200K) or large. A large task is split before it is claimed into parts that each fit (`RS-67a`, `RS-67b`, one PR each, or one PR with one session per part), or its heavy reading and checking goes to sub-agents or a workflow, which return only conclusions.
- **Interviews:** a task that needs the owner opens with the interview (`sigrak-interview`); the answers are recorded and committed before other work starts, so a new session can carry on from the task file.
- The main session reads files by excerpt (`grep -n`, line ranges), never whole large files or PDFs, and keeps tool output short.
- RS-115 applies these numbers to `.claude/settings.json`, `CLAUDE.md`, `WORKFLOW.md`, `session-prompt.md`, the task template, the `sigrak-session` skill and the role agent files.
Reason: the owner keeps sessions in the model's best working range and wants long work spread over sub-agents, parallel work and new sessions.

### D-623 — Ruleset on `main` stays unset; its settings are fixed
Accepted · 2026-12-13 · RS-59 · owner's choice (interview) · refines D-428, D-543
- **Not set now:** on a private repository a ruleset needs a paid GitHub plan (D-428), and the owner keeps the free plan. Claude Code's permission rules and push guard (D-624), the local hooks and CI are the controls until then.
- **When it is set** (from `docs/server/aturan-cabang-main.md`): pull request required with no required approvals (the owner and the developer share one GitHub account, D-541); required checks `Lint, typecheck, test, build`, `Secret scan (gitleaks, whole history)`, `Dependency scan (Trivy, lock files)` and `check` (commit policy); the branch must be up to date with `main` before merging; force push and deletion blocked; **no bypass**, not even for the owner, so a broken check is fixed before anything merges.
Reason: the owner does not want to pay for the plan yet, but wants the rule ready and strict once it can be used.

### D-624 — Every session runs as the orchestrator; a push guard backs the permission rules
Accepted · 2026-12-14 · RS-59, RS-109 · owner's choice (interview) · refines D-540, D-541, D-543
- **Default agent:** `.claude/settings.json` sets `"agent": "orchestrator"`, so each session in this repository runs as the orchestrator with its write scope and calls role agents for product, code and data (`claude --agent <name>` still picks another for one session).
- **Permission rules:** deny rules for pushes to `main` and force pushes, an ask rule for edits under `docs/sources/`. Bash rules match only the command text, so `.claude/hooks/push-guard.py` (PreToolUse on Bash) also reads each command:
  - **Refuses**, in the usual spellings, a push to `main` (named, `HEAD:main`, a wildcard refspec, or a bare push from `main`), a force push (`--force`, `-f`, `--force-with-lease`, `+refspec`, `--mirror`), deleting `main`, and writes that bypass a PR (GraphQL ref writes, writes to `refs/heads/main`, the merges API, the contents API on `main`).
  - **Asks** before a PR merge (`gh pr merge`; pull merge and auto-merge through `gh api`, with the PR number written out or as a shell variable or substitution such as `pulls/$n/merge`; GraphQL `mergePullRequest`, `enablePullRequestAutoMerge`) and before a Bash command that changes files under `docs/sources/`. The owner allows a merge in the prompt only when they asked for it (D-541); in a session that shows no prompts, the owner merges on GitHub. A refusal anywhere in a command wins over a question.
- The normal flow stays open: branch, push the task branch, open and edit a PR and read PRs through `gh api`. The guard is a guardrail, not a wall: here-document bodies and single-quoted text are read as data, and commands hidden in scripts, aliases or variables other than the PR number are not read. `.claude/hooks/test_push_guard.py` holds the sample commands; run it after every change to the guard.
Reason: rules in prose get skipped (D-543), and Bash permission rules alone are easy to get around; a merge from a loop with `pulls/$n/merge` went through the first guard (RS-61 part c), and the owner wants to allow merges they ask for one prompt at a time.

### D-655 — Fondasi exception: staff console host and agent file layout
Accepted · 2026-12-14 · RS-101 · owner's choice (interview 2026-12-14) · exception to the Fondasi templates (D-548)
SIGRAK keeps the staff console on the `admin.` hostname (D-010, D-388) instead of the `/admin` path, and its agent files in `docs/agent/` (`PROGRESS.md`, `decisions/`, `tasks/`) instead of `docs/progress.md` and `docs/decisions.md`. SIGRAK's Fondasi copies keep their **SIGRAK:** marks for this.
Reason: both are in place and working; the separate host keeps console cookies apart from the app.

### D-672 — Sub-agents run on the coordinator's model, at high effort or more
Accepted · 2026-12-17 · RS-115 · owner's choice (conversation 2026-12-17) · refines D-540
- Every role agent in `.claude/agents/` states `model: inherit` and `effort: high` in its frontmatter, so it runs on the coordinator's model (Opus 5.5 or newer) and never below high effort.
- Built-in agents with their own smaller model (for example `Explore`) are not used for task work; a session that needs a search sub-agent uses a role agent or a fork.
- A session never passes a lower `model` or `effort` when it calls a sub-agent.
Reason: sub-agents write and review real changes, so they need the same quality as the session that leads them.

### D-673 — One home per rule; other repositories take a light rule set
Accepted · 2026-12-17 · RS-115 · owner's choice (conversation 2026-12-17) · refines D-433, D-545
- **One home per rule in SIGRAK:** each rule stands in one file and the others link to it. `CLAUDE.md` holds the hard rules (attribution, branches, merges, language, token budget); `docs/agent/WORKFLOW.md` holds the procedure; the `sigrak-session` skill, `session-prompt.md`, the task template and the agent files point to these instead of repeating them.
- **SIGRAK keeps its full procedure** (task files, claim PRs, tiers, reviews) for every change, small ones included.
- **Other repositories** take a light rule set instead: no task files, progress board, claim PRs or role agents. They keep no AI attribution and the owner as the only author as written rules, with the owner's identity set by the session-start hook and agents denied a push to `main`; they take none of SIGRAK's guards (no `commit-msg` hook, no `commit-policy` or `pr-footer` workflow), so a cloud session's PR footer stays unless removed by hand. They also keep one `main` branch, owner merges, an independent review for risky changes, sub-agents on the coordinator's model at high effort (D-672), and the token caps (D-556). The owner hands it to the other repository's session as one Markdown file; a copy is kept in `docs/drafts/repo-rules-light.md`.
Reason: the same rule written in several places drifts apart; other apps need the protections without SIGRAK's ceremony.
