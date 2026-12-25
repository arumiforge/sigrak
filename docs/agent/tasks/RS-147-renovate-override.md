# RS-147 — Renovate runs again: pnpm override it can read

- **Phase:** R (side task)
- **Status:** in-progress
- **Tier:** low (D-542): one workspace setting, no package changes; CI only
- **Owner:** pw/dazzling-gauss-ivhjen
- **Agents and skills:** `devops` (setting, install checks), `sigrak-session`
- **Approver:** developer (DevOps; D-541); the owner merges
- **Approving PR:** —
- **Depends on:** RS-122
- **Can run in parallel with:** any task outside `pnpm-workspace.yaml` and `pnpm-lock.yaml`
- **Context budget:** small (under 100K)

## Goal

Every Renovate run has failed since 2026-12-18 (issue #19). RS-122 wrote the override key as `'@napi-rs/nice:optional'`; pnpm 12.29 accepts it, but the parser inside Renovate (45.51.3) stops with `ERR_PNPM_INVALID_SELECTOR: Cannot parse the "@napi-rs/nice:optional" selector` before it reads any dependency. Write the override in a form both accept.

## Read first

- `docs/agent/decisions/stack.md`: D-422; `docs/agent/decisions/operations.md`: D-428
- `pnpm-workspace.yaml`, `docs/agent/tasks/RS-122-pnpm-followups.md` (*Result*)

## Output

- `pnpm-workspace.yaml`: key `'@napi-rs/nice'` with value `'-'`; the comment says why there is no `:optional` suffix (Renovate cannot parse it and stops)
- `pnpm-lock.yaml`: only the matching line under `overrides`

## Done when

- [ ] `pnpm install --frozen-lockfile` passes; the lock differs in that one line only
- [ ] After a clean install `@napi-rs/nice` is not in `node_modules/.pnpm`, and pnpm shows no deprecation warning for the setting
- [ ] `tests/unit/cpu_pool.spec.ts`, `pnpm lint`, `pnpm typecheck` and `pnpm build` pass
- [ ] A Renovate dry run (`--platform=local --dry-run=lookup`) on a copy of the branch ends without an error
- [ ] CI green

## Result

Filled in by the agent on finish.
