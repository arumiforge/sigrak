# Progress

Active work only (D-544): tasks `in-progress`, `review` or `blocked`, and the next few. Every other open task is in [`BACKLOG.md`](BACKLOG.md). A claim is the task's early PR with its row here; list the open PRs at session start. A PR that finishes a task deletes its row (D-433).

Status values: `todo` · `in-progress` · `blocked` · `review` · `done`. Owner = branch or session label of whoever claimed the task.

## Current phase

**Phase R — total overhaul** (since 2026-11-27, D-388…D-411): SIGRAK is rebuilt on AdonisJS 7 + Inertia React 19 + PostgreSQL 18, with its own copies of the Fondasi material (D-490); feature freeze, the Phase 5 slices are rebuilt as R5 (D-406); scope SD/MI and SMP/MTs, built in parallel with one joint launch (D-520…D-524).

- **Done:** R0, R1 foundation, R2 staff console, most of R3 (`sigrak-1` live since 2026-12-02), UX-01…UX-05, UX-12b, UX-12c; product docs (phases 0–3).
- **Now:** R3-10; the agent operating model (D-540…D-547): the RS-61 data PRs await the owner's merge (RS-58, RS-45, RS-59 and the pilot RS-60 done). No Codex job open (`ai/JOBS.md`, D-517).
- **After:** RS-46 (SMP/MTs data), R4 (new-stack docs with PDFs), the admin panel follow-up RS-84 (RS-73…RS-77, RS-87 and RS-88 done, D-566), R5 (Phase 5 slices, starting with the console Validator RS-62 and P5-04 content core).
- Repository `arumiforge/sigrak`, clean history since 2026-11-27 (D-423); PR numbers below #94 in older task files refer to the previous repository. Owner's handbook: `docs/handbook/index.html` (update it with every decision that changes it).

## In progress

| ID | Task | Status | Owner | Depends on | Output |
|---|---|---|---|---|---|
| R3-10 | First server trial on the production VPS (owner, D-485) | in-progress (`sigrak-1` live at S9; ops stack and load test remain; GlitchTip 7 from #116 not tried on `sigrak-1` yet) | igi/vigilant-heisenberg-0zayzd | R3-09 | `tasks/R3-00-*.md` |
| RS-46 | SMP/MTs curriculum data, draft (D-524): CP phase D, structure and JP, TP/ATP in the SIGRAK format, MTs Kemenag subjects; Profil Jenjang `smp.json` and `mts.json`; D-447 pre-check; TKA SMP framework; staff scopes with no level reach SMP/MTs; owner reviews them before SMP/MTs are offered (D-619) | in-progress (part a #147, part b #186, part c #197; part d next, free to claim; parts in the task file, D-620) | — | D-520, D-524, RS-45 | `docs/data/curriculum/`, `docs/data/profiles/`, `docs/data/tka/`, `tasks/RS-46-smp-mts-curriculum-data.md` |
| RS-92 | School roles and accounts (D-610, D-611, D-612): Guru piket and Wakil kepala in the Profil Jenjang with the pack's default powers, username sign-in for every school role, WhatsApp invitation link, initial password changed at first sign-in, allowed-methods setting, session and password defaults; high tier; budget medium | in-progress | igi/optimistic-clarke-ofobeu | RS-90, RS-73…RS-77, RS-45 | code, tests, `tasks/RS-92-school-roles-accounts.md` |
| RS-76 | Editable templates (D-564): message templates (part a), document and PDF templates (part b), AI content templates (part c, after P5-04) | in-progress (parts a and b merged; part c waits for P5-04) | — | RS-73, RS-75 | `tasks/RS-76-editable-templates.md` |
| R3 | Infrastructure per Fondasi and `docs/server/`: compose, nginx, setup scripts, tunnel and Access, backups, monitoring, DR and standby, supply chain, and the 2026-11-27 ops decisions (D-403…D-432, D-440); proposals still ☐ in `docs/server/rekomendasi-tambahan.md` only after the owner decides | in-progress | r3/r3-00-plan | R2 | split in `tasks/R3-00-infrastructure-plan.md` |

## Review and blocked

| ID | Task | Status | Owner | Depends on | Output |
|---|---|---|---|---|---|
| RS-15 | Agent pre-check of draft data against official sources: CP, taxonomy and regulation registry, regulation extracts, calendars; flag doubtful items with reason and source location (D-447) | review (82 flags, 9 high; `docs/drafts/data-precheck/README.md`) | igi/dazzling-franklin-5i1w8n | — | flag list per data set |

## Next

| ID | Task | Status | Owner | Depends on | Output |
|---|---|---|---|---|---|
| P4-01 | Buku Induk, file-based Dapodik sync and KGB and kepangkatan history in v1 (D-654, replaces D-161; add-on per D-158): finish the design draft, then the R5 build right after RS-91 | todo (unblocked by the owner 2026-12-14, RS-101) | — | RS-91, RS-105 (samples) | `docs/drafts/buku-induk-dapodik.md`, `tasks/P4-01-buku-induk-dapodik.md` |

## Handoff notes

Newest first, at most five, a few lines each; details go in the task file (D-433).

- 2026-12-19 (RS-133, PR #221) — Monitoring guide fixes from the `sigrak-1` setup: Netdata webhook check by `docker inspect` (no `printenv`), `-T` on non-interactive `ops exec`, GlitchTip DSN `http://…@glitchtip:8000` and redeploy with the same tag after a `stack.env` change, Portainer admin within 5 minutes, alert test monthly (GlitchTip **⋮ → Send test**). The owner finished the RS-132 Slack migration on `sigrak-1`, so its steps are gone from `pemantauan.md`.
- 2026-12-18 (RS-132, PR #220) — Every server alert goes to Slack, one channel and webhook per service (D-426). Telegram is removed from the ops config and the guides. Netdata reads the webhook as `SIGRAK_SLACK_WEBHOOK_URL`, because its notify script empties `SLACK_WEBHOOK_URL`; the old Telegram config never sent anything for the same reason.
- 2026-12-18 (RS-131, PR #219) — Uptime Kuma: no per-container monitors for `web` and `exam`, whose numbers grow on every rolling deploy; `Produksi: nginx` covers `web`, a new HTTP(s) monitor on `https://ujian.sigrak.com/healthz` covers `exam` (pause it while `EXAM_REPLICAS=0`), plus a `redis-cache` TCP monitor; workers and scheduler keep Docker Container monitors. **Owner on `sigrak-1`:** add the monitors from `pemantauan.md` section 4.
- 2026-12-18 (RS-129, PR #218) — A GlitchTip ingest rate limiting rule `Batas kirim error` (path only, Block) is made in the one Free slot only once an app on another VPS sends errors (`aplikasi-lain.md` section 6); the zshrc template sets `INTERACTIVE_COMMENTS` so guide comments paste cleanly; `backup-backrest-config.sh` is executable. **Owner on `sigrak-1`:** add `INTERACTIVE_COMMENTS` with the command in `terminal-zsh-neovim.md`.
- 2026-12-18 (RS-125, RS-111, RS-87, RS-117, RS-127, PR #216) — A link-set password ends every session of the account (D-678); Game kelas trial length is a setting shown on `/harga` and `/untuk-guru`, the terms page states it per published version (D-679), `trial.default_days` 30, running default trials included; console version rows name their settings with units; `ops` is a function that always loads the Backrest override, Backrest is production only. **Owner on `sigrak-1`:** replace the `ops` alias in `~/.zshrc` with the function from `pemantauan.md` ("Perintah `ops`") and `source ~/.zshrc`; if Backrest still lists `staging-*` repositories, run `backup-backrest-config.sh --force` and `ops up -d --wait backrest`, and remove an empty staging restic folder if one exists. **Staff:** publish a terms version naming the Game kelas trial length. Follow-up RS-130.
