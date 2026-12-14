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
| b | **Sakelar fitur screen and packages:** console list and detail (admin-panel.md §11) with target blocks, live count, "Matikan darurat" (tier 4 dialog; Pemilik with TOTP, staff as usulan), states of §17; menus and the palette filter by switches; switches travel in setting packages (D-575; `packageItemRefusals` is settings-only today); the inventory rows `site.shipped.*` and `site.links.*`; feature items shown with their names on Persetujuan, Ringkasan and Riwayat versi | todo | — |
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
