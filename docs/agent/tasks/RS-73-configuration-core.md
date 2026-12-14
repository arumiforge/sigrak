# RS-73 — Configuration core

- **Phase:** R (side task, before R5, D-566)
- **Status:** done
- **Tier:** high (D-542): new tables with row-level security, the change and approval path for every setting, Pemilik's 2FA step, secrets
- **Owner:** igi/jolly-rubin-yibkp6 (part f)
- **Agents and skills:** orchestrator (main session); `database` (migrations, RLS), `backend` (services, readers, tests), `qa` and `security` for the review; skills `sigrak-session`, `sigrak-web` (permissions, secrets, audit), `sigrak-review`
- **Approver:** developer (code, D-541); owner for the defaults marked "owner to confirm"
- **Approving PR:** one per part (below); the task closes with #153
- **Depends on:** RS-71 part b (done, PR #134), RS-72 (done, PR #135)
- **Can run in parallel with:** RS-78 (other session; no shared files besides the agent files)
- **Context budget:** large; split into six parts, one session each (D-556). Heavy reading and the reviews go to sub-agents.

## Goal

Build the configuration core of `docs/drafts/configuration-model.md` §3, §4, §5, §7–§12, §16, §17: one registry of settings in code, values at four levels (D-558) resolved on the layer chain, every change through one flow with Pemilik's approval and fresh 2FA (D-560, D-561), version history and restore, scheduled start, audit with old → new, the school's settings log (D-562) and staging packages (D-567), with the existing settings tables folded in. Screens beyond the minimum to approve and to keep today's settings pages working belong to RS-77.

## Read first

- `docs/agent/tasks/RS-72-hardcode-inventory.md` (*Result*)
- `docs/agent/decisions/product.md`: D-557…D-561, D-562, D-566, D-568, D-570; `operations.md`: D-567
- `docs/drafts/configuration-model.md` §3, §4, §5, §7–§12, §16–§18 (by excerpt)
- `docs/drafts/settings-inventory.md`: the rows whose build task is RS-73, and "Types and fields added" (by excerpt)

## Parts

One part per session; each part is its own PR, reviewed by `qa` and `security` and merged before the next starts.

| Part | Scope | Status | PR |
|---|---|---|---|
| a | **Registry, values and resolver:** `app/configuration/` with the entry types (§3.1 plus the D-570 types), the registry per service group with the boot check, the pure resolver (§4.2, §4.3, env wins), tables `setting_values` and `config_stamps` with RLS (§17), the `settings` service with the cache of §16, the `app_settings` and `user_settings` values copied in and their readers switched (trial, sign-in limits, early access, display settings); labels in `resources/lang/id` | done | #136 |
| b | **Change flow and Persetujuan:** `setting_change_requests`, `setting_change_items`, `config_versions`; the routes of §7.1 (Pemilik with a fresh TOTP that is never accepted twice, `pending_owner`, `ownerOnly`, operator and principal), states and conflicts of §7.2 and §7.4, Ringkasan perubahan data (§8, `affects`); audit rows with old → new (§11.1, new subject types); today's console writes (`writeSetting` callers, `settings.setGlobal`) go through the flow; a minimal Persetujuan page for Pemilik and the principal's approval. The business ranges in validators and forms (`TRIAL_INPUT_RANGE`, `TRIAL_DAYS_RANGE`, the 365-day cap, `QUOTA_RANGE`, `SIGN_IN_LIMITS` min/max) go; only the type checks of §3.1 stay (D-559); `schools.trial_days` becomes the school level of `trial.default_days`. The part a cache-key point is covered: a school's values are cached only when read in their own school transaction. Moved on: the operator's propose and withdraw screens to part e (no school-changeable entries exist yet), logging a principal's rejection in the school log to part d, item names and types in Persetujuan to RS-77 | done | #138 |
| c | **Integrations and AI models folded in:** `integration_settings` per field with `secret` entries (`value_encrypted`, `••••` + last 4, never in audit or history) and `ai_purpose_models` as `ai.purpose.<purpose>.models` (§5); their console pages through the flow; env wins as today. From the part a review: mask `from`/`to` of secret entries in `staff_activity_logs`; revoke column SELECT on `setting_values.value_encrypted` from `sigrak_app` and `sigrak_staff_readonly` | done | #142 |
| d | **History, restore, schedule, school log, layer proposals:** Riwayat versi and restore as an usulan (§9), `starts_at` with the `ApplyScheduledChanges` job (§10), the school's log under RLS (§11.2), layer proposals to `pending_owner` after the area approval (§7.1). From part b: a principal's rejection in the school log | done | #143 |
| e | **Inventory wired in:** the remaining entries of `settings-inventory.md` whose build task is RS-73 added to the registry per area and their hard-coded readers switched to `settings.get`, one sub-agent per area in parallel; each area keeps its tests green. From the part a review: read the stamps once for several keys of one scope (the three display keys today) | done | #152 |
| f | **Packages and closing:** `setting_packages` export on staging and import on production as one usulan (§12), the secret scan test (§18), the plan to drop the old tables one release later (§5), doc sync of `data-model.md`, `developer-handbook.md` §5.9 and their PDFs to what was built. From part e: `theme.tokens` written into `resources/views/inertia_layout.edge` with the theme class set before the page draws (D-574) | done | #153 |

## Part f plan (D-575)

1. `database`: `setting_packages` (staff only), FK on `setting_change_requests.package_id`, subject type `package` in `staff_activity_logs`.
2. `devops`: `CONFIG_PACKAGE_KEY` in `deploy/stack.env.example` and the server guide.
3. `backend`: `app/configuration/packages.ts` (export, sign, verify, validate, import as one usulan with `origin = package` that always needs Pemilik), powers `config_packages.export` and `config_packages.import`, console routes, the secret scan test (§18: staff log, versions, packages, Inertia props, logs), `theme.tokens` and the theme class in `inertia_layout.edge`, the unused models `AppSetting`, `UserSetting`, `IntegrationSetting`, `AiPurposeModel` removed.
4. `frontend`: minimal console page "Paket pengaturan" (export picker, import upload, skipped list); the full screens stay with RS-77.
5. `technical-writer`: `data-model.md`, `developer-handbook.md` §5.9 and their PDFs synced to what RS-73 built.
6. Reviews: `qa` and `security`.

## Output

- `app/configuration/` (registry, resolver, service, change flow, packages), migrations, readers in `app/accounts/`, `app/early_access/`, `app/integrations/`, `app/layers/`; minimal console and school pages for approval; tests under `tests/unit/configuration/` and `tests/functional/configuration/`.

## Done when

- [x] Part a: registry with boot check, resolver, `setting_values`, `config_stamps`, settings service and cache; `app_settings` and `user_settings` values copied and read through the service; tests of §18 for registry, resolver, cache and RLS; review; CI green.
- [x] Part b: change flow, Persetujuan and audit; tests of §18 for the change flow.
- [x] Part c: integrations and AI models folded in; secrets never shown or logged.
- [x] Part d: history, restore, schedule, school log, layer proposals.
- [x] Part e: inventory entries in the registry and their readers switched.
- [x] Part f: packages, secret scan, doc sync.

## Result

### Part a (PR #136)

- `app/configuration/`: entry types, registry per service group (`registry/business.ts`, `system.ts`, `settings.ts`) with the boot check (labels, levels, env names, secrets without defaults), pure resolver (`resolve.ts`: nearest level wins, locks, inert values, env wins) and the `settings` service (`settings.ts`: in-process cache, 30 s, checked against `config_stamps`; last good value on a failed read).
- Migration `1765000000001`: `setting_values`, `config_stamps`, `config_stamp_seq`, the stamp trigger (SECURITY DEFINER, fixed `search_path`), RLS (a school writes its own rows, a person their own, regions and global read-only, staff-person rows staff-only), and the copy of `app_settings` (renamed keys: `features.early_access`, `early_access.quota.*`) and `user_settings` (non-default values only). Checked by hand on `sigrak_test`.
- Readers switched: trial, sign-in limits, early access, display settings. `EARLY_ACCESS` in the env now wins over the console, which shows the switch read-only. Draft §16 rewritten to the DB-stamp cache.
- Review (commit `0bfb39d`): qa and security both approve with fixes; fixes in `b3b6a57`. Deferred: per-connection cache key (part b), secret masking and the `value_encrypted` column revoke (part c), one stamps query for the three display keys (part e). Not covered by an automated test: the data copy in the migration.
- Approving PR: #136.

### Part b (PR #138)

- Migration `1765100000001`: `setting_change_requests`, `setting_change_items` (one open item per setting and target, partial unique index), `config_versions`, RLS; members read only their school's own `trial.default_days` row.
- `app/configuration/changes.ts`: Ringkasan perubahan (summary, `affects`, unchanged items refused as `no_change`), routes of §7.1 (`owner_confirm`, `pending_owner`, `pending_principal`, `apply`), Pemilik's single-use TOTP per batch, base version and stale requests, Pemilik's change superseding a waiting request (logged), structural re-check against the current registry on apply (`failed`), lock, unlock and clear, server path `applyFromServer` for seeders and `applySchoolTrialDays` for the console's school trial.
- Console writes (`writeSetting` callers, trial, sign-in limits, early access, school trial length) go through the flow; business ranges removed (D-559, ceiling in D-571). Pages: Ringkasan perubahan and a minimal Persetujuan for Pemilik and the principal (`/persetujuan`). Audit `setting_change.*` with old → new.
- Review (commit `9061f452`): security approve with fixes, qa block; fixes in `a5818fee` (route and owner switch re-read in the transaction, narrowed member read policy, superseded audit row, structural re-check, school trial through the flow, lock and clear tests, flash after batch approval). Re-check at `a5818fee`: security approve, qa approve with fixes; fixes in `cb294d10` (school trial length, extension and log in one staff transaction, no request when the length is unchanged, a concurrent change refused with a message instead of an error page, neutral superseded label).
- Deferred: principal's rejection in the school log (part d), operator propose and withdraw screens (part e), Persetujuan item types and names (RS-77). Test gap: region-scope values in the change flow.
- Approving PR: #138.

### Part c (PR #142)

- Secret-bearing entries (`hasSecret`: a `secret` or a list/object holding one) are stored encrypted whole in `setting_values.value_encrypted`, purpose bound to key and scope; read only through `settings.getSecret` inside a `sigrak_staff` transaction, cached apart from plain values; `settings.resolve` refuses them; pages get `hintOf()` (set + last 4). Turnstile reads fail closed (`failClosed`).
- Registry `registry/integrations.ts` and `registry/ai.ts`: `mail.smtp.*`, `mail.from_*`, `chatbot.{base_url,model,keys}`, `storage.public.s3.*`, `ai.team_keys`, `turnstile.*` (power `integrations.manage`), `ai.purpose.<purpose>.models` (`ai_models.manage`, no maximum, D-572). Env wins exactly as before.
- Change flow: secret items keep the new value only in `new_value_encrypted` (bound to the request, wiped on every exit); items, `config_versions` and `staff_activity_logs` hold a marker (`replaced`/`cleared`, for key lists also the keys added and removed by label, provider and last 4). Drafts keep secrets sealed, expire after two hours and remember the version they were built on (`changed_meanwhile` on confirm). Integration and AI model pages, chatbot and test keys, "Hapus pengaturan" and the seeders go through the flow.
- Migration `1765200000001`: SELECT on `setting_values` and `setting_change_items` replaced by column grants without the encrypted columns for `sigrak_app` and `sigrak_staff_readonly` (a test pins them); `integration_settings` and `ai_purpose_models` read-only; their values copied per field (`copyLegacyIntegrationsLogged`, report with key names only).
- Review (commit `93acaa73`): qa and security approve with fixes; fixes in `7ca930ec` (lost update on drafts, Turnstile fail-closed, copy report, grant test and `down()`, key-list details, request-bound ciphertext, draft expiry). Re-check at `7ca930ec`: security approve, qa approve with fixes; fixes in `25edfbe1` (change builders read past the process cache, unreadable Turnstile secret shown on the page instead of an error, last four only from 12 characters, rollback note). Teacher keys still show the last four of any length (follow-up with RS-77).
- Deferred: drop the unused models `IntegrationSetting` and `AiPurposeModel` with the old tables, and the scan of Inertia props and logs for a planted secret (part f); reordering chatbot keys (no route before either, RS-77). Drafts open at deploy show as expired once.
- Approving PR: #142.

### Part d (PR #143)

- Migration `1765400000001`: `config_versions.old_value` and `actor_staff_role`; RLS policy `config_versions_read` (the app role reads Global and Wilayah rows without secret markers); `setting_change_requests.layer_proposal_id` with one open request per proposal; layer status `pending_owner`.
- Schedule (§10): optional `starts_at` (WIB, future, at most 12 months) on the Ringkasan; approved early it waits as "Terjadwal"; the minute job `apply-scheduled-setting-changes` applies due changes one by one, re-checking rules, base version and, for a change nobody approved, the proposer's account, powers and area; a failing one closes as `failed` without blocking the rest. Cancel through "Batalkan jadwal".
- Riwayat versi (§9) at `/pengaturan/riwayat`: paged, filter per key, scoped to the staff member's school area; "Pulihkan" for one version or a whole change builds a new proposal (`restore_of_version_id`), secrets skipped.
- School log (§11.2) at `/log-pengaturan` for principal and operator: own school, Global and Wilayah on the school's chain for school keys (never secret or Pemilik-only), principal rejections; Tim SIGRAK by role.
- Layer proposals approved in their area go to Pemilik's Persetujuan when the switch is on; rejection or a failed rule check returns the proposal with a note. D-573 (default, owner to confirm).
- Review (commit `eabd0528`): qa and security approve with fixes; fixes in `5e46c1cd`…`28ba800d` (re-check at apply, per-request errors, 12-month cap, translated layer notes, lock order, history key filter). Accepted in D-573: the RLS policy is wider than the log (filter in the app); a restore refusal confirms that a version ID exists. Re-check at `6c9fb326`: qa approve, security pass with notes; fixes in the next commit (a change Pemilik approved fails if that account is no longer an active Pemilik; a layer withdraw racing Pemilik's decision is refused instead of risking a deadlock).
- Deferred: cancelling a school-origin scheduled change, and a `max` on the start-time field; the school re-check reads memberships only (a disabled school account is assumed to end them) (school proposals cannot set a start yet; part e with the operator screens). Screenshots at 360 and 1280 px not taken.
- Approving PR: #143.

### Part e

- Registry files per area (`schools_users`, `content_curriculum`, `appearance`, `business`, `integrations`, `system`, `settings`, `ai`) with labels per registry file in `resources/lang/id/setting_labels/<file>.json` (served as `settings.<key>.label`); about 130 inventory entries added, their readers switched to `settings.get` or `settings.getMany` (one stamps query for several keys; the display reader uses it). New types `date` and `map`; `ref` checks codes; `colour` entries carry `contrastPairs` (boot check plus a `low_contrast` refusal).
- Areas: sign-in, 2FA, session, password and IP allowlist values; limits; calendar, timetable, Tahun Ajaran and region change fallbacks; public cache; prices, early access and site menus; navigation menus and `G` letters; display, toasts, page size and theme; AI gateway, circuit breaker and limits; job times, system health, retention, download links and the upload limit (a provider at start).
- Pengaturan sekolah (`/pengaturan-sekolah`): operators propose through Ringkasan (applies, goes to the principal, or waits as Terjadwal), withdraw their own; the principal cancels any scheduled school change ("Batalkan jadwal", also on Persetujuan); a school proposal on a key locked above is refused; the staff Ringkasan start time has a 12-month `max`. D-574 (default, owner to confirm).
- Review (commit `cdd2cff6`): qa changes needed (props no page read, readers missing, map legend ignoring the small-count limit); security changes needed (the Gemini address could send teachers' keys to any host). Fixes: an `allowed` rule on the Gemini address (https on googleapis.com, Pemilik only, a bad stored value falls back) and no redirects on Gemini calls; `locked_above` refused on summary, write and apply; `ip_allowlist.max_days` Pemilik only; the timetable, Tahun Ajaran, invite role and map legend props read on their pages. Re-check at `98b07cc4`: qa approve (two notes, fixed: hidden days with an opening row, shared-view legend labels), security approve. Full suite 1100 passed.
- Deferred (D-574): `storage.private.s3.*` and the storage drivers; `display.category_hues`, `maps.count_colours`; `staff.scope_*` (RS-74); `theme.tokens` into the page template and the theme class before first paint (part f); the other `locale.timezone` readers; `currentSchoolYear()` with a configurable start; list sizes other than 50 (RS-77); "Pulihkan" for schools; copy that says "satu bulan" instead of following `early_access.beta_length_months`; `trial.*` changed with `settings.manage` where the inventory says `trials.manage`; a Tampilan screen for the new per-person choices; option names for choice settings shown to schools. Screenshots at 360 and 1280 px not taken.
- Approving PR: #152.

### Part f (PR #153)

- Setting packages (D-575): `/pengaturan/paket` with export (refused on production) and import, powers `config_packages.export` and `config_packages.import` (Pemilik and Admin). The JSON file is signed with HMAC-SHA256 under `CONFIG_PACKAGE_KEY` (same value on both servers, at least 32 characters; compose, `stack.env.example` and the server guides); scopes travel as the Kemendagri code and NPSN. An import is checked as a whole (signature first, then shape, depth, size and checksum), each item against the registry and the importer's rights; skipped items are listed by key with a reason (`no_right` for items the importer may not change). The rest becomes one usulan (`origin = package`) that always needs Pemilik's fresh 2FA; the Ringkasan shows where and when the package was made. Table `setting_packages` (migration `1765500000001`, staff-only RLS, no delete) and audit subject `package`.
- Secret scan test (§18): two planted secrets never reach page props, the package file, the staff log, versions, items, packages or the app log.
- Theme in the page: only changed `theme.tokens` values are written as a nonce'd style, and the person's `light`/`dark` class is set on `<html>` before the page draws; `radius` only takes a number with `rem` or `px`.
- Old tables: the unused models `AppSetting`, `UserSetting`, `IntegrationSetting` and `AiPurposeModel` removed; the tables stay read-only for one release and RS-79 drops them.
- Docs: `docs/final/data-model.md` (configuration section) and `developer-handbook.md` §5.9 with their Indonesian sources and PDFs; feature inventory rows updated.
- Review (commit `54b9ae66`): qa pass with notes, security pass with notes. Fixed in `938c884d`…`03535556`: signature checked before hashing and deep nesting refused as `bad_file` (a 500 before); the import record keeps only items that may travel; the uploaded file deleted after reading; `no_right` reason; package origin on the Ringkasan; a region-limited staff test; the unused skipped flash removed; feature inventory. Recorded in D-575 instead of changed: `locked_above` judged against production as it is now; no age limit for packages; export checks each entry's view power once RS-74 gives the power to other roles.
- Deferred: screenshots at 360 and 1280 px not taken; the export picker lists every stored value without paging (RS-77); the D-570 label for entries that need a restart has no text yet; a package has not been tried between the live servers.
- Approving PR: #153.
