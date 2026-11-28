# R3-02 — CI/CD and supply chain

- **Phase:** R3
- **Status:** done
- **Owner:** r3/r3-02-ci
- **Depends on:** D-483 (deploys are manual)
- **Can run in parallel with:** the other wave tasks in `R3-00-infrastructure-plan.md`

## Goal

Per D-412, D-420, D-428 and `docs/server/compose-and-processes.md` "Deploy": a workflow that builds the image from R3-01's `Dockerfile` on every push to `main` (and on tags), tags it with the 12-char sha (and the CalVer version on release tags), pushes to `ghcr.io/arumiforge/sigrak` (the `owner/repo` only in one variable `REPOSITORY`), scans it with Trivy (fail on HIGH/CRITICAL with a fix available) and uploads nothing outside GitHub. gitleaks in CI and as `.githooks/pre-commit` (keep the existing `commit-msg` hook untouched). Every Action pinned to a full commit SHA with a version comment; `renovate.json` for npm, Docker images in `deploy/**` and `compose.yaml`, GitHub Actions digests, with the one-day wait of D-422 and grouped low-risk updates. A CalVer release workflow (manual dispatch: computes the next `vYYYY.M.PATCH`, writes `CHANGELOG.md` from Conventional Commits, tags, builds). Deploys are manual (D-483): no deploy job and no server credentials in CI; the workflow summary prints the image tag and the `deploy/server/deploy.sh <env> <tag>` command for the owner (staging first, production runs the same image).

## Read first

- `CLAUDE.md`, `docs/agent/CONTEXT.md`, `docs/agent/tasks/R3-00-infrastructure-plan.md` (rules for parallel work and shared contracts)
- The decisions named above in `docs/agent/DECISIONS.md` and the guides in `docs/server/` named here
- Fondasi (read-only clone at `/home/user/arumiforge/fondasi`, or `git clone --depth 1 https://github.com/arumiforge/fondasi`): `.claude/skills/fondasi-server/SKILL.md`, `docs/server-playbook.md`, `docs/app-contract.md`, `server/templates/`. Never write to Fondasi.

## Local environment

Tests: `DB_DATABASE=sigrak_test_r302`, a private Redis `redis-server --port 16520 --save '' --appendonly no --daemonize yes` with `REDIS_PORT=16520`, `PORT=3420`. Docker: project names `r3-02-*`, host ports `18200`–`18299`. Stop only what you started, by PID or project name.

## Output

`.github/workflows/*.yml` (keep `ci.yml` and `commit-policy.yml` working; pin their Actions too), `renovate.json`, `.githooks/pre-commit`, `CHANGELOG.md`, a short guide section in `docs/server/compose-and-processes.md` "Deploy" only if R3-03 has not touched it (coordinate through the Result)

## Done when

- [x] `actionlint` clean (install it locally if needed); every `uses:` pinned to a SHA
- [x] gitleaks runs clean on the repository history and the hook blocks a planted fake secret (test locally, never commit the fake)
- [x] Image workflow tested as far as possible locally (act is optional); Trivy run locally on R3-01's image if it exists at the time, results in Result
- [x] no secrets or emails in workflows; the AI-attribution check still passes

## Result

Done 2026-11-28 on branch `r3/r3-02-ci` (from `r3/r3-00-plan` at 13b8186).

**Files**

- `.github/workflows/image.yml` (new): builds the root `Dockerfile` (R3-01) with buildx (`linux/amd64`, GitHub Actions cache), build args `APP_VERSION` / `APP_REVISION`, OCI labels; saves the image, scans it with Trivy (`--severity HIGH,CRITICAL --ignore-unfixed --exit-code 1`), and only then logs in and pushes `ghcr.io/<REPOSITORY>:<12-char sha>` (plus `:<YYYY.M.PATCH>` on a release). Triggers: push to `main` and hand-pushed `v*` tags (push), `workflow_call` from `release.yml` (push), pull requests touching the image files and a weekly Monday rescan (build and scan, never push). The run summary prints the image, digest and the two manual commands `sudo /opt/apps/sigrak/src/deploy/server/deploy.sh staging|production <sha>` (D-483; same path as R3-03's guide). No deploy job, no server credentials, no upload outside GitHub (the Trivy report stays in the log).
- `.github/workflows/release.yml` (new) + `.github/scripts/release.sh`: manual dispatch on `main` (input `dry_run`). Works out the next `vYYYY.M.PATCH` (date in Asia/Jakarta; PATCH counts the releases in that month), refuses when nothing changed since the last tag or the tag exists, writes the section into `CHANGELOG.md` (Breaking changes, Features, Fixes, Performance, Other changes; docs/test/ci/chore/style left out), commits `chore(release): vX` as the dispatching user's GitHub no-reply identity (accepted by `commit-policy`), tags, pushes commit and tag atomically, creates the GitHub release, then calls `image.yml` (a tag pushed with the workflow token starts no other workflow).
- `CHANGELOG.md` (new): header and the marker line the release script inserts below.
- `.github/workflows/ci.yml`: Actions pinned (checkout v7.0.1, pnpm/action-setup v6.1.1, setup-node v7.1.0; `persist-credentials: false`), new jobs `secrets` (gitleaks over the whole history) and `dependencies` (Trivy `fs` over every lock file, production dependencies, same fail rule). `REPOSITORY` is now `${{ vars.REPOSITORY || github.repository }}`: owner/repo is written in no workflow; set the repository variable only if it ever differs.
- `.github/workflows/commit-policy.yml`: checkout pinned only; checks unchanged.
- `.githooks/pre-commit` (new): `gitleaks git --pre-commit --staged --redact` with `.github/gitleaks.toml`. Warns and lets the commit through when gitleaks is not installed (CI is the backstop), so sessions without it are not blocked. `commit-msg` untouched.
- `.github/gitleaks.toml` (new): default rules plus narrow allowlists for the generic rule only (snake_case data keys, calendar item keys `HOL-…`/`EV-…`, `Word/Word` prose; UUIDs and `sk-uji-…` fakes only under `tests/`).
- `renovate.json` (new): `config:recommended`, semantic commits, Action digests pinned, Docker digests pinned; npm, Dockerfile, `compose.yaml` and every YAML in `deploy/**`, GitHub Actions (including the `docker://` Trivy and gitleaks images). Monthly (1st, 01–06 WIB), `minimumReleaseAge: 1 day` (D-422), lock file maintenance monthly, vulnerability PRs at any time (OSV), majors only after dashboard approval (D-412), groups: dev dependencies non-major, production patches, GitHub Actions, Docker digests. pgvector uses regex versioning with the `pgNN-bookworm` part fixed, so a PostgreSQL major never comes as a version PR. `spikes/**` ignored.

**Checks**

- `actionlint` 1.7.12 (with shellcheck) clean; every `uses:` is a 40-char SHA with a version comment or a `docker://…@sha256:` digest. Release dates checked: all at least 3 weeks old.
- gitleaks 8.30.1: `gitleaks git --log-opts=--all` over 270 commits: 15 findings with the default rules, all false positives (listed by the allowlist comments); 0 with `.github/gitleaks.toml`. The gitleaks image also ran clean over a clone owned by another uid, as on the runner.
- Hook test in a throwaway repository with generated fake secrets (nothing committed here): GitHub token, AWS key, generic API key and a UUID outside `tests/` blocked; UUID under `tests/`, data key and clean file pass; without gitleaks the hook warns and passes; `commit-msg` still runs.
- `image.yml` meta step run locally for push to main, hand-pushed tag, release call, pull request, schedule and an invalid tag (`2027.13.0` fails); summary step run locally.
- Image built locally from R3-01's tree at 679ed40 with the workflow's build args and labels (labels override the Dockerfile's). Trivy 0.76.2 on it (and earlier on R3-01's 87ec75b image): **0 HIGH/CRITICAL**, so the scan passes; with fixes available there are 7 MEDIUM and 4 LOW in Alpine 3.24.4 packages (`libcrypto3`/`libssl3` 3.5.9-r0 → r1, `zlib` 1.3.2-r1 → 1.4-r0), which a newer `node:26-alpine` digest brings. Trivy `fs` on the repository: 0 HIGH/CRITICAL.
- `release.sh` tested in throwaway repositories: first release, second in the same month (`.1`), next month (`.0`), PATCH past 9, breaking changes from `!` and `BREAKING CHANGE:`, nothing-to-release refusal, CHANGELOG insertion; the release workflow's shell steps ran against a local bare origin (atomic push of commit and tag).
- `renovate-config-validator --strict` (Renovate 45.3.2) clean; `renovate --platform=local --dry-run=extract` finds the workflows' Actions and `docker://` images, the CI service images, `compose.yaml`, `package.json` and `.nvmrc`.
- `commit-policy` steps run locally over this branch: all commits comply; `prettier --check .` and `eslint .` clean.

**For the integrator and the owner**

1. `docs/server/compose-and-processes.md` "Deploy" is R3-03's (already rewritten on `r3/r3-03-compose`), so it was not edited. Suggested addition there (Indonesian): "Setiap merge ke `main` membangun image, memindainya dengan Trivy, lalu menaruhnya di GHCR; ringkasan run *Image* di tab Actions menampilkan tag 12 karakter dan dua perintah deploy. Rilis CalVer: Actions → *Release* → *Run workflow* (centang *dry run* untuk melihat versi dan catatannya dulu); image rilis juga diberi tag versi, tetapi `deploy.sh` tetap memakai tag 12 karakter."
2. Owner setup: install the Mend Renovate GitHub App on `arumiforge/sigrak` (it reads `renovate.json`); GHCR package stays private, the servers need a read-only token for `docker login ghcr.io` (R3-03/R3-06 guide). After the first image push, check the package is linked to the repository so `GITHUB_TOKEN` keeps write access.
3. Renovate commits: the `commit-policy` check rejects any author but the owner, so `renovate.json` sets `gitAuthor` to the owner's GitHub no-reply address with `platformCommit: disabled`. Alternative (owner's choice, needs a decision): allow `renovate[bot]` in `commit-policy` and drop those two settings.
4. `APP_VERSION` for images built from `main` between releases is the last release the commit contains (or `dev` before the first release); `/healthz` tells them apart by the revision. Say if `dev` is preferred for non-release builds.
5. Proposal: `.claude/cloud/setup.sh` (not this task's file) installs gitleaks 8.30.1 from the release with its checksum, so the pre-commit hook scans in cloud sessions too. I installed it only locally for this session.
6. Typst and its fonts in the `Dockerfile` (R3-01) are pinned with SHA256 checksums that Renovate cannot refresh; they stay manual updates.
7. `origin/r3/r3-00-plan` moved past 13b8186 while this ran (merge of main); this branch was not rebased.
