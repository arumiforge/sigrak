# Checking Fondasi for updates

SIGRAK keeps its own copies of what it took from `arumiforge/fondasi` (D-401, D-490): docs in `docs/fondasi/`, the
server layer A scripts in `deploy/server/base/`, skills in `.claude/skills/`, data in `docs/data/`. The copies are
SIGRAK's own and may carry SIGRAK changes (marked **SIGRAK:**, listed in `docs/fondasi/README.md`). Nothing updates by
itself and nothing in SIGRAK needs the Fondasi repository: only when a developer asks ("cek Fondasi", "ambil data
terbaru dari Fondasi") an agent runs this check and brings changes in as copies through a normal reviewed PR.

## 1. Get read access (the repository is private)

| Where | How |
|---|---|
| Claude cloud session (claude.ai/code) | Inside the session, attach it with `add_repo` (owner `arumiforge`, repo `fondasi`, access `read`); it clones to `/home/user/fondasi` or the path the tool gives. If access is refused: the owner reconnects GitHub at claude.ai/connect-github and makes sure the Claude GitHub App is installed on `arumiforge/fondasi`. |
| Developer laptop | `gh auth login` with an account that can read the repository, then `gh repo clone arumiforge/fondasi ../fondasi`. |
| Server | Never. The server holds no Fondasi checkout and no Fondasi deploy key (D-490); it runs SIGRAK's own copies. |

Never write to Fondasi from a SIGRAK session. Fondasi changes are the owner's own work in its own repository (D-421).

## 2. What to compare

1. `git -C <fondasi> pull`, note the new head commit.
2. Read since the commit last recorded in `docs/drafts/fondasi-uptake.md` ("Last checked"): `docs/decisions.md` (new
   `F-…`), `CHANGELOG.md`, and `git log --stat <last>..HEAD -- docs server .claude/skills data`.
3. **Copied docs, scripts and skills** (table in `docs/fondasi/README.md`): diff each Fondasi file against the Fondasi
   version SIGRAK copied (`git -C <fondasi> diff <last>..HEAD -- <path>`), not against SIGRAK's copy, so SIGRAK's
   own changes never show up as "differences to undo".
4. **Data sets** (table in `fondasi-uptake.md`): compare the Fondasi version in `data/<set>/manifest.json` with the
   version SIGRAK copied. A newer version: read its changelog and `SHA256SUMS`, decide with the developer what to take.
5. New rules, docs, skills or data: list them in `fondasi-uptake.md` with a proposal each, then interview the owner
   (`sigrak-interview`) before anything is taken (D-548). Each answer becomes a `D-…` naming the Fondasi source and commit.

## 3. Bringing changes in

- **Never overwrite a SIGRAK change.** Apply Fondasi's change to SIGRAK's copy by hand, keep every **SIGRAK:** part,
  and update the source commit in the copy's header and in `docs/fondasi/README.md`. When Fondasi's change conflicts
  with a SIGRAK decision, the `D-…` decision wins: adapt the copy, mark it **SIGRAK:**, list it in the README.
- `docs/fondasi/decisions.md` is replaced with Fondasi's current log as received (it is the record of what Fondasi
  decided); new `F-…` rules apply in SIGRAK only once a `D-…` adopts them (D-548).
- Scripts in `deploy/server/base/`: run `bash -n`, `shellcheck -x` and `deploy/server/test/check-app.test.sh`.
- Data: copy the needed files into `docs/data/…` (or the app's import folder), keep SIGRAK's own codes and fixes,
  record the Fondasi set, version and SHA-256 in the file's `source` block and in `fondasi-uptake.md`. Re-run the
  importer and its tests.
- Update "Last checked" in `fondasi-uptake.md` with the date and Fondasi commit, and report the new items to the owner
  in Indonesian.
