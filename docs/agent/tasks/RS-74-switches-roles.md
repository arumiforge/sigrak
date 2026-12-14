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
| a | **Switch core:** table `feature_targets` with RLS (§17), registry entries of kind `feature` (`feature.<key>`) with group and plan role (core or add-on, D-211), the pure evaluator of §6.1 with the stable hash of §6.2, the `features` service (`features.enabled(key, ctx)`, cached on a `features` stamp, §16), switch changes as change items (`subject_kind = feature`) through the RS-73 flow with versions, audit and restore; the plan mapping as a setting; the first readers moved: `features.early_access`, `features.self_sign_up`, `features.help_requests`, `features.map_trial` (inventory rows). Tests of §18 Switches | in-progress | — |
| b | **Sakelar fitur screen and packages:** console list and detail (admin-panel.md §11) with target blocks, live count, "Matikan darurat" (tier 4 dialog; Pemilik with TOTP, staff as usulan), states of §17; menus and the palette filter by switches; switches travel in setting packages (D-575) | todo | — |
| c | **Editable power matrix:** `role_powers` seeded from `POWERS`, resolved powers per session on a `powers` stamp, `role_power` change items, the §13.3 safeguards (Admin never edits own roles or the Pemilik column, the Pemilik column always holds every power, at least one Pemilik with 2FA, D-339/D-340 stay code checks), the new powers of §13.2, the mapping rows of the inventory (announcement kinds, problem transitions, layer editor roles) as matrix rows, the editable "Peran" page (admin-panel.md §12); powers travel in setting packages; `config_packages.export` checks each entry's own view power once other roles may hold it (D-575) | todo | — |
| d | **Staff scopes and closing:** `staff_scope` change items on the Staf detail page (D-338), `staff.scope_levels` and `staff.scope_fields` as settings (D-574), early-access unscoped roles as role scopes; doc sync of `data-model.md`, `developer-handbook.md` and their PDFs, handbook entries | todo | — |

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
