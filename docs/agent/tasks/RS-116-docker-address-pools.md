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

- `docs/agent/decisions/operations.md`: D-671, D-674, the decision from this task's interview
- `docs/agent/tasks/RS-114-other-apps-ops-separation.md` (where the risk was found)
- `deploy/server/base/setup.sh` (the `daemon.json` block), `deploy/server/base/check.sh` (the Docker section)
- `deploy/ops/networks.sh`, `deploy/ops/compose.yaml` (the `upstream` network), `deploy/stack.env.example` (`EDGE_SUBNET`)

## Output

- `deploy/server/base/setup.sh`, `deploy/server/base/check.sh`, a test in `deploy/server/test/`
- `docs/server/` guides where `setup.sh` is described, plus a step for a running server
- `docs/agent/decisions/operations.md`: the interview decision

## Done when

- [ ] Owner interview recorded as a `D-…` entry and committed before the rest
- [ ] `setup.sh` sets the pools idempotently, validates the JSON, backs up the old file, and restarts Docker only when the file changed and only as the decision says
- [ ] `check.sh` shows the pools and flags a pool or network that covers SIGRAK's subnets
- [ ] A shell test covers the merge
- [ ] Indonesian guides describe it, with the steps for a running server and the expected output
- [ ] `qa` review in the PR body

## Interview answers

| Round | Question | Answer | Decision |
|---|---|---|---|

## Result

Filled in on finish.
