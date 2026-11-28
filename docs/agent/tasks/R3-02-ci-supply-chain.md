# R3-02 — CI/CD and supply chain

- **Phase:** R3
- **Status:** todo
- **Owner:** —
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

- [ ] `actionlint` clean (install it locally if needed); every `uses:` pinned to a SHA
- [ ] gitleaks runs clean on the repository history and the hook blocks a planted fake secret (test locally, never commit the fake)
- [ ] Image workflow tested as far as possible locally (act is optional); Trivy run locally on R3-01's image if it exists at the time, results in Result
- [ ] no secrets or emails in workflows; the AI-attribution check still passes

## Result

Filled in by the agent on finish.
