# RS-119 — App image back to Debian `node:26-slim`

- **Phase:** R (side task)
- **Status:** done
- **Tier:** medium (D-542): the base of the app image changes; the owner rolls it out on `sigrak-1`
- **Owner:** claude/rs-119-debian-image
- **Agents and skills:** `devops` (Dockerfile, build and checks, guide), `qa` (review), `sigrak-review`, `sigrak-server`
- **Approver:** developer (DevOps; D-541); the owner merges and deploys
- **Approving PR:** #211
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

- [x] The image builds; Typst runs, the Liberation fonts are found, and a generated PDF uses them.
- [x] Image size and start time (to a healthy `web` role) measured against the Alpine image on `main`; numbers in the PR.
- [x] Renovate still updates the base tag and digest.
- [x] The server guide's image section matches; D-412 wording is left to the coordinator.
- [x] qa report in the PR; the owner gets the `sigrak-1` rollout commands.

## Result

- **Base:** `node:26.15.1-trixie-slim@sha256:733cc443…` (same digest as `26.15.1-slim`); the release name in the tag keeps a Node update on Debian 13 (D-412 says so now). `apk` steps became `apt-get --no-install-recommends` with cleaned lists: curl, xz-utils, unzip, `fonts-liberation` 1:2.1.5, tini (`/usr/bin/tini`) and GNU wget, which `bin/healthcheck` needs now that BusyBox is gone. Renovate needs no change: a dry run kept the `-trixie-slim` suffix and the digest.
- **Typst, fonts, PDF:** Typst 0.15.1 runs; `typst fonts` finds Liberation Sans, Serif and Mono, Noto Naskh Arabic and NewCM Math; `pdffonts` shows the same 9 embedded fonts as on Alpine and the pages are pixel-identical.
- **Alpine (main) vs Debian:** gzip size 153.0 → 186.8 MB; unpacked 759 → 904 MB; start to first `/healthz` 200 1543 → 1187 ms and to Docker *healthy* 1984 → 1341 ms (median of 6); memory after start about 137 → 142 MiB; shutdown 116 ms, exit 0. Trivy: no fixable HIGH or CRITICAL finding.
- **Guide:** `docs/server/compose-and-processes.md` (app image paragraph); `tasks/R3-01-production-image.md` updated in place.
- **Review:** qa passed with notes (PR body); the wording note is fixed, GNU wget stays for the healthcheck.
- **Follow-up:** `deploy/nginx/test/compose.test.yaml` and `deploy/server/test/check-app.test.sh` still use `node:26-alpine` (test stand-ins, outside this task).
