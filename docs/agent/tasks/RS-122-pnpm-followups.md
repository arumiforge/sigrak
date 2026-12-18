# RS-122 — pnpm 12.29 follow-ups

- **Phase:** R (side task)
- **Status:** in-progress
- **Tier:** low (D-542): workspace setting and one unit test; CI only
- **Owner:** claude/rs-122-pnpm-followups
- **Agents and skills:** `devops` (workspace, install checks, test), `sigrak-review`
- **Approver:** developer (DevOps; D-541); the owner merges
- **Approving PR:** this task's PR
- **Depends on:** RS-121
- **Can run in parallel with:** RS-119, RS-123, RS-124 (no shared files)
- **Context budget:** small (under 100K)

## Goal

Clear the pnpm 12.29 notes left by RS-121: the deprecated `ignoredOptionalDependencies`, the "awaiting approval" notice for `@tanstack/react-table`, and a missing `CpuPool.close()` test.

## Read first

- `docs/agent/decisions/stack.md`: D-422
- `pnpm-workspace.yaml`, `app/services/cpu_pool/pool.ts`, `tests/unit/cpu_pool.spec.ts`
- `docs/agent/tasks/RS-121-dependency-updates.md` (*Result*)

## Output

- `pnpm-workspace.yaml`, `pnpm-lock.yaml` if the lock changes
- `tests/unit/cpu_pool.spec.ts`

## Done when

- [ ] `ignoredOptionalDependencies` is replaced by an `overrides` entry with `:optional`; `@napi-rs/nice` is still not installed and pnpm's deprecation warning is gone.
- [ ] The "awaiting approval" notice for `@tanstack/react-table` is explained and handled (approved, ignored or left with a reason in *Result*).
- [ ] A test shows a second `CpuPool.close()` returns the first call's result and starts no thread.
- [ ] `pnpm install`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` pass.

## Result

Filled in on finish.
