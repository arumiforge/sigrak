# RS-122 — pnpm 12.29 follow-ups

- **Phase:** R (side task)
- **Status:** done
- **Tier:** low (D-542): workspace setting and one unit test; CI only
- **Owner:** claude/rs-122-pnpm-followups
- **Agents and skills:** `devops` (workspace, install checks, test), `sigrak-review`
- **Approver:** developer (DevOps; D-541); the owner merges
- **Approving PR:** #213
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

- [x] `ignoredOptionalDependencies` is replaced by an `overrides` entry with `:optional`; `@napi-rs/nice` is still not installed and pnpm's deprecation warning is gone.
- [x] The "awaiting approval" notice for `@tanstack/react-table` is explained and handled (approved, ignored or left with a reason in *Result*).
- [x] A test shows a second `CpuPool.close()` returns the first call's result and starts no thread.
- [x] `pnpm install`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` pass.

## Result

- **Override:** `overrides: { '@napi-rs/nice:optional': '-' }` in `pnpm-workspace.yaml` (`:optional` matches only optional dependencies, `-` removes it); the lock's `ignoredOptionalDependencies` block became `overrides`, no package changed. pnpm's deprecation warning is gone; after a clean install nothing matches `napi-rs+nice` in `node_modules/.pnpm`, and the lock has no entry for it (without the override a fresh resolution adds it).
- **`@tanstack/react-table` notice:** not a build script. 9.3.1 ships three agent skills that pnpm would link into `.claude/skills` once approved; SIGRAK does not need them and `.claude/` is process-owned, so it stays unapproved. Nothing runs or gets linked; the notice remains until someone denies it for good.
- **Test:** `tests/unit/cpu_pool.spec.ts` checks that a second `CpuPool.close()` returns the first call's result and starts no thread.
- **Checks:** install, lint, typecheck, `format:check`, build; `pnpm test` 1795/1795.
- **Review:** low tier, CI only (D-542).
