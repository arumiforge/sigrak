# RS-116 — Docker address pools that keep clear of SIGRAK's fixed subnets

- **Phase:** R (side task)
- **Status:** done
- **Tier:** medium (D-542); applying it on a running server is production work the owner runs (D-485, R3-10)
- **Owner:** igi/ecstatic-euler-wgzv2o
- **Agents and skills:** `devops` (setup.sh, check.sh, tests, Indonesian server guides); skills `sigrak-session`, `sigrak-interview`, `sigrak-server`, `sigrak-review`; reviewer `qa`
- **Approver:** owner (D-541)
- **Approving PR:** #226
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
- [x] `setup.sh` sets the pools idempotently, validates the JSON, backs up the old file, and restarts Docker only when the file changed and only as the decision says
- [x] `check.sh` shows the pools and flags a pool or network that covers SIGRAK's subnets
- [x] A shell test covers the merge
- [x] Indonesian guides describe it, with the steps for a running server and the expected output
- [x] `qa` review in the PR body (round 1 and round 2, pass with notes)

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

- **Approving PR:** #226. Decision D-681 (pool 172.24.0.0/14 per /24, merge, restart only with `RESTART_DOCKER=1`).
- `deploy/server/base/setup.sh`: the `daemon.json` merge adds `default-address-pools`; one JSON object or nothing changes; backup before a change; while containers run Docker restarts only with `RESTART_DOCKER=1`, otherwise SIGHUP and a warning with the full command; a daemon still on old pools (IPv4 entries of `docker info`) counts as pending.
- `deploy/server/base/check.sh`: shows the pools (`[ok]`, `[--]` missing or not active yet, `[!!]` overlapping) and flags any network that covers 172.31.230–253.0/24 and is not SIGRAK's own fixed subnet (SIGRAK lines marked `SIGRAK:`).
- `deploy/server/test/docker-address-pools.test.sh` (79 checks). No CI job runs `deploy/server/test/*.test.sh`; that gap predates this task.
- Guides: `aplikasi-lain.md` (rule, section on address pools, two-step rollout for `sigrak-1` with expected output), `server-setup-flow.md`, `panduan-sigrak-1.md` (remaining work row), `jadwal-perawatan.md` (weekly check line); `docs/fondasi/README.md` lists the changes.
- **Owner on `sigrak-1` (R3-10):** step 1 now (pull, `setup.sh` without the flag, `check.sh`), step 2 in the Saturday maintenance window (`RESTART_DOCKER=1`, `check-app`, `docker info`, `check.sh`), both in `aplikasi-lain.md`. After step 2, confirm `docker info --format '{{json .DefaultAddressPools}}'` shows the pool.
- `qa` round 1 (`4c316e78`): pass with notes, four low findings fixed in `da415e13`. Round 2 (`a5acd590`): pass with notes; the guide wording in `aplikasi-lain.md` fixed, the `<name>`/`<domain>` placeholders kept (same style as elsewhere in both scripts).
- Open: SIGRAK checks in base `check.sh` rather than `check-app` (sigrak-server rule 2, F-015) follow D-681 as written.
