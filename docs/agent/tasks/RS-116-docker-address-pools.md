# RS-116 — Docker address pools that keep clear of SIGRAK's fixed subnets

- **Phase:** R (side task)
- **Status:** in-progress
- **Tier:** medium (D-542); applying it on a running server is production work the owner runs (D-485, R3-10)
- **Owner:** igi/ecstatic-euler-wgzv2o
- **Agents and skills:** `devops` (setup.sh, check.sh, tests, Indonesian server guides); skills `sigrak-session`, `sigrak-interview`, `sigrak-server`, `sigrak-review`; reviewer `qa`
- **Approver:** owner (D-541)
- **Approving PR:** — (this task's PR)
- **Depends on:** RS-114
- **Can run in parallel with:** RS-91, RS-92, RS-46 part d, RS-130 (none touch `deploy/server/` or `docs/server/`)
- **Context budget:** medium (under 150K); heavy reading goes to sub-agents

## Goal

`deploy/server/base/setup.sh` sets Docker's `default-address-pools` in `/etc/docker/daemon.json`, so networks that other apps on `sigrak-1` create never take a range that covers SIGRAK's fixed subnets (172.31.230–253.0/24), with `check.sh` showing the pools and an Indonesian guide step for a server that already runs.

## Read first

- `docs/agent/decisions/operations.md`: D-671, D-674, D-681
- `docs/agent/tasks/RS-114-other-apps-ops-separation.md` (where the risk was found)
- `deploy/server/base/setup.sh` (the `daemon.json` block), `deploy/server/base/check.sh` (the Docker section)
- `deploy/ops/networks.sh`, `deploy/ops/compose.yaml` (the `upstream` network), `deploy/stack.env.example` (`EDGE_SUBNET`)

## Output

- `deploy/server/base/setup.sh`, `deploy/server/base/check.sh`, a test in `deploy/server/test/`
- `docs/server/` guides where `setup.sh` is described, plus a step for a running server
- `docs/agent/decisions/operations.md`: the interview decision

## Done when

- [x] Owner interview recorded as D-681 and committed before the rest
- [ ] `setup.sh` sets the pools idempotently, validates the JSON, backs up the old file, and restarts Docker only when the file changed and only as the decision says
- [ ] `check.sh` shows the pools and flags a pool or network that covers SIGRAK's subnets
- [ ] A shell test covers the merge
- [ ] Indonesian guides describe it, with the steps for a running server and the expected output
- [ ] `qa` review in the PR body

## Interview answers

| Round | Question | Answer | Decision |
|---|---|---|---|
| 1 | `daemon.json` that already exists | Merge, keep the other keys, back up first | D-681 |
| 1 | Docker restart while containers run | Only with `RESTART_DOCKER=1`; otherwise print that a restart is needed | D-681 |
| 1 | When on `sigrak-1` | File now, Docker restart in the next maintenance window, then `check-app` | D-681 |
| 1 | Other apps' existing networks | `check.sh` flags the overlapping ones; the guide says how to recreate them | D-681 |
| 2 | Pool range (checked against `sigrak-1`: 172.17–22.0.0/16 in use, 10.201.0.0/24 fixed by another app, no private routes) | 172.24.0.0/14 | D-681 |
| 2 | Size per network | /24 (254 addresses, 1,024 networks) | D-681 |

## Plan

1. `devops`: `setup.sh` (pool in the `daemon.json` merge, `RESTART_DOCKER`), `check.sh` (pools and overlapping networks), a test in `deploy/server/test/`, the Indonesian guides (`server-setup-flow.md`, `panduan-sigrak-1.md`, `aplikasi-lain.md` where they describe `setup.sh`; a step for a running server with the expected output; `jadwal-perawatan.md` only if a check belongs there).
2. `qa` review (medium tier) of the diff, this file and D-671, D-674, D-681.

## Result

Filled in on finish.
