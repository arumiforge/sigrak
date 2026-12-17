# RS-88 — Console follow-ups from RS-77 (write paths and access checks)

- **Phase:** R (admin panel follow-ups, D-566)
- **Status:** in-progress
- **Tier:** high (D-542): the Darurat mail, a cancel path for schools' scheduled changes, and what a Pemilik or staff member may see and open
- **Owner:** igi/gifted-lovelace-4vs58d
- **Agents and skills:** architect (survey), backend, frontend, technical-writer; reviewers qa and security; skills `sigrak-session`, `sigrak-review`, `sigrak-ui`, `sigrak-feedback`, `sigrak-web`, `bahasa-indonesia-plain`
- **Approver:** owner (UI/UX and the defaults marked "owner to confirm"); developer for the code (D-541)
- **Approving PR:** the claim PR of this task (D-544)
- **Depends on:** RS-77 (done)
- **Can run in parallel with:** RS-84, RS-87 (different files)
- **Context budget:** medium (100–200K); backend and frontend parts go to sub-agents (D-556)

## Goal

Close the seven console follow-ups that RS-77 parts b and d left, each of which touches a write path or an access check.

## Read first

- `docs/agent/BACKLOG.md` (the former RS-88 row, kept below as *Items*)
- `docs/agent/decisions/product.md`: D-573, D-582, D-588, D-592, and D-594 (this task's defaults)
- `docs/drafts/admin-panel.md` §11 (Persetujuan), §4 (context picker), §19 (follow-ups)

## Items

1. The Darurat mail is decided from the stored `urgent` flag the transaction returns, not from the request conditions.
2. The Darurat mail lock (`pg_advisory_xact_lock`) gets a `lock_timeout`.
3. `viewsOf` reads the current values for the fingerprint in batches, not a few queries per item.
4. A console list of schools' scheduled changes that Pemilik may cancel (D-573).
5. The owner's Usulan saya leaves out changes that took effect directly.
6. A Pemilik holding none of the approval powers no longer sees "Buka Persetujuan".
7. Staff whose region or school scope no longer exists get a clear notice instead of landing on Nasional with the picker hidden.

## Plan

Filled in after the architect's survey.

## Output

- `app/configuration/changes.ts`, `app/configuration/urgent_approval.ts`, `app/configuration/shared/console_context.ts`, the Persetujuan controller and routes
- `inertia/pages/console/approvals.tsx`, the palette, `resources/lang/id/*.json`
- tests in `tests/functional/configuration/` and `tests/unit/`
- `docs/drafts/admin-panel.md` §11, §19; `docs/agent/feature-inventory.md`; `docs/handbook/index.html` if behaviour changes for the owner
- `docs/agent/decisions/product.md` D-594

## Done when

- [ ] D-594 recorded before the code
- [ ] Items 1–7 built with tests; `pnpm lint`, `pnpm typecheck`, `pnpm test` pass
- [ ] Screens at 360 and 1280 px with every state
- [ ] `qa` and `security` reports in the PR body, findings fixed
- [ ] Docs, feature inventory and handbook synced; task done, row removed from PROGRESS

## Result

Filled in on finish.
