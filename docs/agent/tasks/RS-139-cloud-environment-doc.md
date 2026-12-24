# RS-139 — Cloud environment doc matches the saved environment

- **Phase:** R (side task)
- **Status:** done
- **Tier:** low (D-542): agent documentation only
- **Owner:** pw/cool-davinci-j4463o
- **Agents and skills:** orchestrator, `sigrak-session`
- **Approver:** owner (D-541)
- **Approving PR:** the PR that adds this file
- **Depends on:** —
- **Can run in parallel with:** all open tasks (shares only `PROGRESS.md`)
- **Context budget:** small (under 100K)

## Goal

`docs/agent/cloud-environment.md` describes the `SIGRAK` cloud environment as the owner saved it on 2026-12-24, so another Claude account can copy it.

## Read first

- `docs/agent/cloud-environment.md`, `.claude/cloud/setup.sh`

## Output

- `docs/agent/cloud-environment.md`

## Done when

- [x] Hosts, variables and setup script in the doc equal the saved environment.
- [x] Hosts and variables nothing needs are gone, with the reason where it helps.
- [x] The doc says what the limited network refuses.

## Result

- Added `raw.githubusercontent.com` and `deb.debian.org` (production image build); removed `objects.githubusercontent.com`, `codeload.github.com` and `registry.npmjs.org` (unused, or covered by the package manager setting) and the `ARUMI_*`, `NODE_EXTRA_CA_CERTS` and version variables (defaults exist).
- **Open:** the setup script ran by hand, not yet at the start of a fresh session in the new environment.
- **Follow-up idea:** `setup.sh` could restore `.env.example` itself after `generate:key`; the environment's script does it for now.
