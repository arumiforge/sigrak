# RS-88 — Console follow-ups from RS-77 (write paths and access checks)

- **Phase:** R (admin panel follow-ups, D-566)
- **Status:** done
- **Tier:** high (D-542): the Darurat mail, a cancel path for schools' scheduled changes, and what a Pemilik or staff member may see and open
- **Owner:** igi/gifted-lovelace-4vs58d
- **Agents and skills:** architect (survey), backend, frontend, technical-writer; reviewers qa and security; skills `sigrak-session`, `sigrak-review`, `sigrak-ui`, `sigrak-feedback`, `sigrak-web`, `bahasa-indonesia-plain`
- **Approver:** owner (UI/UX and the defaults marked "owner to confirm"); developer for the code (D-541)
- **Approving PR:** #204 (D-544)
- **Depends on:** RS-77 (done)
- **Can run in parallel with:** RS-84, RS-87 (different files)
- **Context budget:** medium (100–200K); backend and frontend parts go to sub-agents (D-556)

## Goal

Close the seven console follow-ups that RS-77 parts b and d left, each of which touches a write path or an access check.

## Read first

- `docs/agent/BACKLOG.md` (the former RS-88 row, kept below as *Items*)
- `docs/agent/decisions/product.md`: D-573, D-582, D-588, D-592, and D-594 (this task's defaults)
- `docs/drafts/admin-panel.md` §9 (Persetujuan), §5 (context picker), §19 (follow-ups)

## Items

1. The Darurat mail is decided from the stored `urgent` flag the transaction returns, not from the request conditions.
2. The Darurat mail lock (`pg_advisory_xact_lock`) gets a `lock_timeout`.
3. `viewsOf` reads the current values for the fingerprint in batches, not a few queries per item.
4. A console list of schools' scheduled changes that Pemilik may cancel (D-573).
5. The owner's Usulan saya leaves out changes that took effect directly.
6. A Pemilik holding none of the approval powers no longer sees "Buka Persetujuan".
7. Staff whose region or school scope no longer exists get a clear notice instead of landing on Nasional with the picker hidden.

## Plan

Defaults in D-594 (owner to confirm). No migration. Three streams in parallel, on different files (D-442); every test run against `sigrak_test` goes through one lock file so only one runs at a time.

- **Stream A, backend (`app/configuration/changes.ts`, `app/configuration/urgent_approval.ts`, `app/controllers/staff/setting_changes_controller.ts`):**
  1. The insert returns `urgent`; `Proposed.urgent` carries it out of the transaction; the mail goes only when it is true.
  2. `lockUrgentMail` sets `lock_timeout` to 5 s for the lock only (restores the old value); in `propose` SQLSTATE 55P03 becomes `ChangeRefusedException('urgent_busy')` with a lang message; the mail path logs and sends nothing.
  3. `viewsOf` reuses the version it read and reads current values in batches (`itemsNow`, one query per table); `consoleRequests` prints only `waiting`, and `mine` takes fingerprints from it. The fingerprint stays identical to the approve path's (`rebaseMoved`).
  4. `consoleRequests` adds, for Pemilik only, school rows with `status = 'scheduled'` (by `starts_at`, at most 100) with `origin` and the school; `consoleRequest` lets Pemilik open one; cancel uses the existing withdraw route.
  5. `summary.direct` is written at insert for the `owner_confirm` and `apply` routes; `mine` leaves those out (older Pemilik rows by `owner_decided_at = created_at`).
- **Stream B, backend (`app/configuration/shared/console_context.ts`, the settings, texts, features, templates and schools controllers, `app/middleware/inertia_middleware.ts`, `app/palette/console_context_search.ts`):**
  6. Shared prop `mayOpenApprovals` (Pemilik or any look power, the same rule as the server's Persetujuan check); the palette search uses the same rule; a guard test that Pemilik's column holds every approval power.
  7. `scope: 'ok' | 'empty' | 'gone'` on the resolved context and on `consoleContext`; the context pages send no values when it is not `ok`.
- **Stream C, frontend (`inertia/`, `resources/lang/id/`):** item 4 on `approvals.tsx` (Sumber filter, Sekolah chip, "Batalkan jadwal", never in the bulk bar), item 6 (nav, header, palette action and inline links read `mayOpenApprovals`), item 7 (notice in place of the picker, empty state on the context pages), the `urgent_busy` message; screens at 360 and 1280 px.
- **Then:** technical-writer syncs `admin-panel.md` §3, §4, §5, §9, §17–§19, the feature inventory and the owner's handbook; `qa` and `security` review the diff.

## Contract

- `approvals` props, Pemilik only: `scheduled[]` items carry `origin: 'console' | 'school'` and `school: { id, name } | null`; school rows have the same shape as console rows and are never `pending_owner`.
- Shared prop `consoleContext.scope: 'ok' | 'empty' | 'gone'`; when it is not `ok`, the context pages get their usual props with empty lists and `consoleContext.kind = 'global'` is only a placeholder.
- Shared prop `mayOpenApprovals: boolean` for staff (absent or false elsewhere).
- Refusal reason `urgent_busy`, message key `configuration.refusals.urgent_busy` (or the file the other refusal messages live in).

## Output

- `app/configuration/changes.ts`, `app/configuration/urgent_approval.ts`, `app/configuration/shared/console_context.ts`, the Persetujuan controller and routes
- `inertia/pages/console/approvals.tsx`, the palette, `resources/lang/id/*.json`
- tests in `tests/functional/configuration/` and `tests/unit/`
- `docs/drafts/admin-panel.md` §3, §4, §5, §9, §17–§19; `docs/agent/feature-inventory.md`; `docs/handbook/index.html` if behaviour changes for the owner
- `docs/agent/decisions/product.md` D-594

## Done when

- [x] D-594 recorded before the code
- [x] Items 1–7 built with tests; `pnpm lint`, `pnpm typecheck`, `pnpm test` pass
- [x] Screens at 360 and 1280 px with every state
- [x] `qa` and `security` reports in the PR body, findings fixed
- [x] Docs, feature inventory and handbook synced; task done, row removed from PROGRESS

## Result

Done in #204 (approving PR, D-544). Defaults in D-594, owner to confirm.

- **Items 1–2:** the insert returns `urgent`; the Darurat mail goes only when the stored flag is set. `lockUrgentMail` waits at most `URGENT_MAIL_LOCK_TIMEOUT` (5 s, transaction-local); a busy lock refuses the usulan with `urgent_busy`, and a mail that cannot get it is logged, not sent.
- **Item 3:** `itemsNow` reads settings, texts, role powers and staff scopes in one query per table. Switch versions and template bodies are still read per item (`featureVersionOf`, `templateVersionAt`): a possible later optimisation, not a correctness gap. Fingerprint parity with the approve path is tested per kind.
- **Item 4:** schools' scheduled rows (Pemilik only, at most 100) on Terjadwal with `origin` and `school`, the Sumber filter, the Sekolah chip (name read to screen readers), Batalkan jadwal through the withdraw route; never in the bulk bar; the palette search names the school. The query selects explicit columns, so no school user id is read.
- **Item 5:** `summary.direct` on the `owner_confirm` and `apply` routes. Older rows: Pemilik's caught by `owner_decided_at = created_at`; a staff member's older direct changes may still show (D-594, no migration).
- **Item 6:** `mayOpenApprovals` (`app/configuration/shared/approvals_gate.ts`) for the server check, shared prop, menu, header, palette and inline links; a guard test keeps `APPROVAL_POWERS` equal to the look powers.
- **Item 7:** `consoleContext.scope` `ok | empty | gone`; the context pages and palette setting rows send no values unless `ok`; `ScopeNotice` replaces the picker. Feature and template detail pages redirect to their lists.
- **Withdraw:** after the job applied, `withdraw` answers `not_pending`, for principals too.
- **Reviews:** qa and security passed with notes at `f4e2e73d`; findings fixed in the PR (details in the PR body). Screens at 360 and 1280 px in the session's scratch run, not committed.
