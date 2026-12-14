# RS-74 — Feature switches and editable roles

- **Phase:** R (side task, before R5, D-566)
- **Status:** in-progress
- **Tier:** high (D-542): new tables with row-level security, who may use which feature, who holds which staff power, the Admin safeguards and the Pemilik lock-out floor
- **Owner:** rs/rs-74-switches-roles
- **Agents and skills:** orchestrator (main session); `database` (migrations, RLS), `backend` (services, change flow, tests), `frontend` (Sakelar fitur and Peran pages, parts b and c), `technical-writer` (doc sync, part d), `qa` and `security` for the review; skills `sigrak-session`, `sigrak-web` (permissions, audit), `sigrak-ui` (parts b, c), `sigrak-review`
- **Approver:** developer (code, D-541); owner for the defaults marked "owner to confirm"
- **Approving PR:** one per part (below)
- **Depends on:** RS-73 (done, PRs #136, #138, #142, #143, #152, #153)
- **Can run in parallel with:** RS-90…RS-100 (other session; no shared files besides the agent files)
- **Context budget:** large; split into four parts, one session each (D-556). Heavy reading and the reviews go to sub-agents.

## Goal

Build `docs/drafts/configuration-model.md` §6 and §13 on top of the RS-73 core: feature switches with targets Global, plan, level, region, school and gradual rollout, read once per request by `features.enabled`, and the editable power matrix and staff scopes on "Peran" with the Admin safeguards and the Pemilik lock-out floor. Every switch, power and scope change goes through the RS-73 change flow (D-560, D-561).

## Read first

- `docs/agent/tasks/RS-73-configuration-core.md` (*Parts*, *Result*)
- `docs/agent/decisions/product.md`: D-211, D-314, D-338, D-339, D-559, D-561, D-568, D-570, D-574; `operations.md`: D-575
- `docs/drafts/configuration-model.md` §6, §13, §16, §17 (`feature_targets`, `role_powers`), §18 (Switches, Powers)
- `docs/drafts/admin-panel.md` §11, §12, §17 (parts b, c)
- `docs/drafts/settings-inventory.md`: the rows whose build task is RS-74 (by excerpt)

## Parts

One part per session; each part is its own PR, reviewed by `qa` and `security` and merged before the next starts.

| Part | Scope | Status | PR |
|---|---|---|---|
| a | **Switch core:** table `feature_targets` with RLS (§17), registry entries of kind `feature` (`feature.<key>`) with group and plan role (core or add-on, D-211), the pure evaluator of §6.1 with the stable hash of §6.2, the `features` service (`features.enabled(key, ctx)`, cached on a `features` stamp, §16), switch changes as change items (`subject_kind = feature`) through the RS-73 flow with versions, audit and restore; the plan mapping as a setting; the first readers moved: `features.early_access`, `features.self_sign_up`, `features.help_requests`, `features.map_trial` (inventory rows). Tests of §18 Switches | done | #154 |
| b | **Sakelar fitur screen and packages:** console list and detail (admin-panel.md §11) with target blocks, live count, "Matikan darurat" (tier 4 dialog; Pemilik with TOTP, staff as usulan), states of §17; menus and the palette filter by switches; switches travel in setting packages (D-575; `packageItemRefusals` is settings-only today); the inventory rows `site.shipped.*` and `site.links.*`; feature items shown with their names on Persetujuan, Ringkasan and Riwayat versi | in-progress | — |
| c | **Editable power matrix:** `role_powers` seeded from `POWERS`, resolved powers per session on a `powers` stamp, `role_power` change items, the §13.3 safeguards (Admin never edits own roles or the Pemilik column, the Pemilik column always holds every power, at least one Pemilik with 2FA, D-339/D-340 stay code checks), the new powers of §13.2, the mapping rows of the inventory (announcement kinds, problem transitions, layer editor roles) as matrix rows, the editable "Peran" page (admin-panel.md §12); powers travel in setting packages; `config_packages.export` checks each entry's own view power once other roles may hold it (D-575); decide whether a regency-limited grant may set a switch target for a district inside its area (today region targets match the grant's region ids exactly); regional *setting* targets in `checkRight` use `regionScopeOf`, which ignores level limits, so settings and switches follow one rule; load `featureRefNameOf` names in one batch per request list | todo | — |
| d | **Staff scopes and closing:** `staff_scope` change items on the Staf detail page (D-338), `staff.scope_levels` and `staff.scope_fields` as settings (D-574), early-access unscoped roles as role scopes; doc sync of `data-model.md`, `developer-handbook.md` and their PDFs, handbook entries | todo | — |

## Part a plan (D-576)

1. `database` — migration `feature_targets` (§17): `id`, `feature_key` text, `target_kind` (`global`, `plan`, `level`, `region`, `school`, `rollout`), `target_ref` text null (plan code, level code, region id, school id as text; null for `global` and `rollout`), `state` (`on`, `off`, null for `rollout`), `percent` smallint 0–100 (only `rollout`), `locked` boolean, `version` int, `change_request_id` FK, `updated_by_staff_id`, timestamps; unique (`feature_key`, `target_kind`, `target_ref`) with nulls not distinct; CHECKs per kind. RLS like `setting_values`: the school role reads every row except `school` rows of other schools; only the staff role writes. A trigger bumps the `features` stamp in `config_stamps` from `config_stamp_seq` on every change. Grants and the read-only support role as for `setting_values`. `setting_change_items.subject_kind` and `config_versions.subject_kind` accept `feature` (check whether the column has a CHECK). Data step: a stored Global value of `features.early_access` in `setting_values` becomes its Global target (the setting row stays for one release, as §5).
2. `backend` — in `app/configuration/`: feature entries (`feature.<key>` or the existing `features.<key>` names; one naming, recorded) with group, label key and code default; `features.plan_mapping` setting (D-576); pure evaluator `features/evaluate.ts` of §6.1 with the bucket of §6.2; `features` service with `enabled(key, ctx)` and a per-request memo, cached on the `features` stamp (§16), falling back to the last value or the code default on a database error; change-flow support for `subject_kind = feature` (propose, Pemilik apply with fresh TOTP, `pending_owner`, conflicts, versions, audit subject, restore, schedule) reusing `changes.ts` and `history.ts`; abilities `features.view`, `features.manage` for Pemilik and Admin; readers moved: early access (`app/early_access/settings.ts`, env still wins), self sign-up, help requests, map trial. No console screen yet (part b); tests drive the services directly. Tests: §18 Switches, the change flow for features, RLS, cache.
   Notes from step 1 (done, `1765600000001_create_feature_targets_table.ts`): keys keep the existing `features.<key>` names; `region_id` and `school_id` are generated from `target_ref`, never written by code; the `features` stamp has no TRUNCATE trigger, so cache tests clear the in-process cache. Change items and `config_versions` for a target: `school` targets at level `school` with `school_id`, `region` targets at the region's level with `region_id`, and global, plan, level and rollout targets at level `global` with the target in `subject_key` (`features.x:plan:guru`), so no school reads another school's target history. A Global off is a lock (§6.1 step 2) on purpose. Region targets take only province, regency and district regions (validation).
3. Reviews: `qa` and `security` on the diff, this file and the cited decisions; fixes; CI green.
4. Review fixes (qa and security at `97f02c0d`; rules in D-576 *Locks*, *Plan mapping like a switch*, *Database error*). Contract between the two roles: every Ringkasan and Persetujuan item the controllers send carries `subject` (`setting` or `feature`) and `featureTarget` (`{ kind, ref }` or null).
   - `backend`: (a) `checkFeatureRight`: Global, plan and rollout need `schoolScopeOf(staff, power).all`; level needs `coversLevel`; region refused when the granting area has a level limit; test with a level-scoped grant. (b) `features.plan_mapping` routed like a switch: non-Pemilik always `pending_owner`, only staff whose power reaches every school. (c) controllers send `subject` and `featureTarget`; a functional test checks the item. (d) env path passes the add-on so the plan cap applies after env. (e) `placeOf` applies the other-school guard also with `context.client`, and never remembers a partial answer. (f) escape `%`/`_` in the history LIKE and check the key with `featureRegistry.has`. (g) the `feature` audit subject: keep it reserved and say so in the migration comment. (h) rollout school count estimated with the bucket (plan: label as reached). (i) refresh the shared rows when the latest stamp moved. (j) one `readEnv` for `envWins` and the evaluator.
   - `frontend`: `inertia/components/configuration/change_list.tsx` (and any other place that labels Ringkasan or Persetujuan items): label by `subject` (`features.<name>.label` for switches) and show the target kind and ref (Semua, Paket, Jenjang, Wilayah, Sekolah, Bertahap) in plain Indonesian through `resources/lang/id`; tests if the component has them.

## Part b plan (D-577)

Read for this part: admin-panel.md §11, §17 (Sakelar fitur row), §18; configuration-model.md §6.3, §12; D-575, D-576, D-577. Contract between the roles is the props named below; backend and frontend touch different files and run in parallel.

1. `backend` (`app/`, `start/routes*`, `resources/lang/id` keys it needs for flash and validation, `tests/`):
   - Routes (staff console, `features.view` to read, `features.manage` to change): `GET /sakelar-fitur` (`console.features.index`), `GET /sakelar-fitur/:name` (`console.features.show`, `name` = the feature name after `features.` with `_` written as `-`), `POST /sakelar-fitur/:name` (target edits as a list of `FeatureChangeInput` → `draftChange`, back to the detail page), `POST /sakelar-fitur/:name/hitung` (live count, JSON `{ on, total }` for a draft target set, evaluated with `evaluateFeature` over every active school with batched frames; no write), `POST /sakelar-fitur/:name/darurat` (emergency: Global off with lock; Pemilik sends `code` and it applies at once through `propose` with the code; other staff get `pending_owner` with `urgent`; refusals as flash), `POST /situs-publik` (the two public-site settings through `draftChange`).
   - Props `console/features` (list): `features[]` with `key`, `name` (route segment), `group`, `labelKey`, `helpKey`, `summary` (`{ kind: 'all_on' | 'all_off' | 'emergency_off' | 'rollout' | 'regions' | 'schools' | 'mixed' | 'env', percent?, count? }`), `planRole` (`core` or the add-on code from `features.plan_mapping`), `lastChange` (`{ at, by }` or null), `waiting` (open usulan count), `envWins`; `site` (`shipped`: `{ key, value, labelKey }[]`, `links`: `{ key, value, labelKey, routeExists }[]`, `waiting`); `can` (`manage`, `owner`, `twoFactor`).
   - Props `console/feature` (detail): `feature` (as above plus `targets` allowed, `default`, `env`), `targets` (`{ kind, ref, refName, state, percent, locked, version }[]`), `pending` (open usulan items for this feature with their proposed values, for "current and proposed"), `count` (`{ on, total }` now), `options` (`plans`, `levels`, region and school search reuse the existing endpoints if any, else `GET /sakelar-fitur/cari-wilayah` and `/cari-sekolah` JSON within the staff's area), `can` (`manage`, `owner`, `allowedKinds` the staff's power reaches per D-576 *Plan mapping like a switch*).
   - Menus and the palette: the Inertia middleware shares `features` (lazy, per request, `features.of(ctx)` memo): `{ [key]: boolean }` for the features that gate a menu item (today `features.help_requests`, `features.map_trial`). `inertia/lib/navigation.ts` is frontend's.
   - Packages (D-575, D-577): export may pick switch targets; an item carries `subject: 'feature'`, `key`, `target` (`kind`, `ref` as a stable code: plan code, level code, Kemendagri region code, NPSN), `state`/`percent`, `locked`, `base_version`. Import checks them like a hand-made switch change (`packageItemRefusals` gains the feature branch: unknown key or kind, scope not found, no right, equal value, open usulan); format version stays 1 (an item without `subject` is a setting). Secret scan test covers them. Round-trip test.
   - Settings `site.shipped` (object feature → boolean, default the current `ship_status.ts` values) and `site.links` (object link key → visible boolean, default the current `ready` flags), group business, global, `changeBy` `features.manage`, waiting for Pemilik like switches (D-577); sent in the public `site` prop (`app/publishing/site.ts`); a link shown only when visible and its route exists. Validation refuses unknown keys.
   - Riwayat versi for a switch target (`/pengaturan/riwayat` with subject feature): the page props carry `subject` and `featureTarget` per version, as Ringkasan does.
   - Tests: routes and powers (view, manage, forged edits by a level-scoped Admin), live count, emergency (Pemilik with code applies and locks; Admin gets `pending_owner`; wrong code refused), shared `features` prop, packages round trip with switches, `site.*` in the public prop.
2. `frontend` (`inertia/`, `resources/lang/id` UI keys, `tests/` browser or unit specs it owns):
   - Pages `inertia/pages/console/features.tsx` (list: tabs "Fitur aplikasi" and "Situs publik"; status chip and text per admin-panel.md §11; plan role; last change; "Menunggu" chip; empty "Belum ada fitur dengan sakelar."; error panel with "Coba lagi") and `inertia/pages/console/feature.tsx` (detail: target blocks Semua, Paket, Jenjang, Wilayah, Sekolah, Bertahap with slider plus number field, only the kinds in `feature.targets`; live count "Aktif untuk 412 dari 1.650 sekolah" from `/hitung`, debounced; "Matikan darurat" top right, tier 4 dialog with "Batal" focused and Enter not confirming, TOTP field for Pemilik, "Kirim usulan darurat" for staff; pending chip with current and proposed; banner and disabled edits when an usulan is open; stacked blocks on phones). Sends changes to `POST /sakelar-fitur/:name`, which opens the Ringkasan.
   - Situs publik tab: switches per `site.shipped` key ("Sudah tersedia" / "Segera hadir") and per `site.links` key ("Tampil"), one save through `POST /situs-publik`; a link whose route does not exist is shown disabled with a reason.
   - Public site reads `site.shipped` and `site.links` from the `site` prop: `ship_status.ts` and the `ready` flags become types and fallbacks only; `home.tsx`, `features.tsx`, `sections.tsx`, navbar and footer use the prop.
   - Menus and the palette: `NavItem.feature?: string`; `consoleNav` and `appNavFor` drop items whose feature is off in the shared `features` prop (`map_trial`, the school's help request item); the palette's pages come from the same list; add the Sakelar fitur item (`/sakelar-fitur`, `features.view`) to the console menu.
   - Riwayat versi (`setting_history.tsx`) labels a switch version by `features.<name>.label` and its target, like `change_list.tsx`.
   - Screenshots at 360 and 1280 px: Sakelar fitur list and detail, the emergency dialog, Ringkasan and Persetujuan with switch items (part a's leftover), into the PR.
3. Reviews: `qa` and `security` on the diff, this file and D-559, D-561, D-568, D-575, D-576, D-577; fixes; CI green.

## Output

- `database/migrations/` (`feature_targets`, `role_powers`, RLS)
- `app/configuration/` (feature entries, evaluator, `features` service, change-flow subjects), `app/staff/` (powers from the matrix, safeguards)
- `inertia/pages/console/` (Sakelar fitur, Peran, Staf detail scopes), `resources/lang/id`
- tests in `tests/`
- `docs/agent/decisions/` (defaults found while building), `docs/final/data-model.md`, `docs/final/developer-handbook.md` and their PDFs (part d)

## Done when

- [ ] Every step of §6.1 has a test in order; Global off beats every target; plan cannot enable a missing add-on; rollout bucket stable and monotonic
- [ ] A switch change by staff other than Pemilik waits for Pemilik; Pemilik's applies with a fresh code; history, restore and audit work for switches
- [ ] The power matrix is data, edited through the change flow, with every §13.3 safeguard tested (also against forged requests)
- [ ] Staff scopes edited through the change flow; `staff.scope_*` are settings
- [ ] Switches and powers travel in setting packages
- [ ] Docs synced; `qa` and `security` approve each part

## Result

Filled in per part.

- **Part a (PR #154):** `feature_targets` table with RLS and a `features` stamp; registry entries of kind feature; the pure evaluator of §6.1 with the sha256 rollout bucket; the `features` service (`features.enabled`, `evaluate`, `of`, `requireFeature` answering 404), cached on the stamp, last known value on a database error; switch changes as change items through the RS-73 flow with versions, history and restore; Ringkasan and Persetujuan show switch names and targets (region and school by name); `features.plan_mapping` routed like a switch; early access, self sign-up, help requests and map trial moved to switches. Reviews: qa and security pass with notes, findings fixed and confirmed (PR body). D-576 (default, owner to confirm). Open for part c: district targets inside a regency grant. Screenshots of the switch items wait for the Sakelar fitur screen in part b.
