# RS-147 — Renovate runs again: pnpm override it can read

- **Phase:** R (side task)
- **Status:** done
- **Tier:** low (D-542): one workspace setting, no package changes; CI only
- **Owner:** pw/dazzling-gauss-ivhjen
- **Agents and skills:** `devops` (setting, install checks), `sigrak-session`
- **Approver:** developer (DevOps; D-541); the owner merges
- **Approving PR:** #241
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

- [x] `pnpm install --frozen-lockfile` passes; the lock differs in that one line only
- [x] After a clean install `@napi-rs/nice` is not in `node_modules/.pnpm`, and pnpm shows no deprecation warning for the setting
- [x] `tests/unit/cpu_pool.spec.ts`, `pnpm lint`, `pnpm typecheck` and `pnpm build` pass
- [x] A Renovate dry run (`--platform=local --dry-run=lookup`) on a copy of the branch ends without an error
- [x] CI green

## Result

- **Override:** `'@napi-rs/nice': '-'`; the lock changes in its one `overrides` line, no package changes. Without a lock file the key still keeps the package out. It would also remove `@napi-rs/nice` as a regular dependency; nothing depends on it that way.
- **Checks:** clean install, CPU pool spec 9/9, lint, typecheck and build pass. The Renovate 45.51.3 dry run ends without an error (171 dependencies read); the same run with the old key fails with the error above.
- **Not covered:** a dry run opens no PRs, and `renovate-config-validator` does not read pnpm's settings. The first hosted run after the merge is the proof: issue #19 must list no Motion 15, pgvector 1.0.0 or Node 26.15.1.
- **Review:** low tier, CI only (D-542).
