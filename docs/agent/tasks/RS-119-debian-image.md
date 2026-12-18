# RS-119 — App image back to Debian `node:26-slim`

- **Phase:** R (side task)
- **Status:** in-progress
- **Tier:** medium (D-542): the base of the app image changes; the owner rolls it out on `sigrak-1`
- **Owner:** claude/rs-119-debian-image
- **Agents and skills:** `devops` (Dockerfile, build and checks, guide), `qa` (review), `sigrak-review`, `sigrak-server`
- **Approver:** developer (DevOps; D-541); the owner merges and deploys
- **Approving PR:** this task's PR
- **Depends on:** —
- **Can run in parallel with:** RS-122, RS-123, RS-124 (no shared files)
- **Context budget:** medium (100–200K); the build and the checks run in the `devops` agent

## Goal

The `Dockerfile` uses `node:26.15.0-alpine3.24`, while D-412 names Debian `node:26-slim`. Move the base to Debian slim at Node 26.15.1 (the open Renovate update, taken here), pinned by digest, and show nothing gets worse.

## Read first

- `docs/agent/decisions/stack.md`: D-412, D-450 (Typst), D-676; `docs/agent/decisions/operations.md`: D-428
- `Dockerfile`, `renovate.json`
- `docs/agent/cloud-environment.md` (building images in a cloud session: `--network host`, proxy build args, CA as a BuildKit secret)

## Output

- `Dockerfile`: base `node:26.15.1-slim` (or the matching current Debian trixie tag) pinned by digest; `apk` steps become `apt-get` (curl, xz, unzip, Liberation fonts, tini) with no recommends and cleaned lists
- `renovate.json`: only if needed so Renovate keeps updating the base and its digest
- `docs/server/`: the section that describes the app image (not `backup-dan-pemulihan.md`, which RS-123 edits)

## Done when

- [ ] The image builds; Typst runs, the Liberation fonts are found, and a generated PDF uses them.
- [ ] Image size and start time (to a healthy `web` role) measured against the Alpine image on `main`; numbers in the PR.
- [ ] Renovate still updates the base tag and digest.
- [ ] The server guide's image section matches; D-412 wording is left to the coordinator.
- [ ] qa report in the PR; the owner gets the `sigrak-1` rollout commands.

## Result

Filled in on finish.
