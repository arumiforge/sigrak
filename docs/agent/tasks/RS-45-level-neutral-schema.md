# RS-45 — Level-neutral schema and code

- **Phase:** RS (before R5)
- **Status:** in-progress
- **Tier:** high (migrations of existing data, curriculum and academic rules; D-542)
- **Owner:** rs/rs-45-level-neutral
- **Agents and skills:** orchestrator session; `Explore` for the inventory; `database`, `backend`, `frontend` for the parts; `qa` and `security` reviewers (D-540, D-542); skills `sigrak-web`, `sigrak-data`
- **Approver:** owner as developer of the area (D-541)
- **Approving PR:** the claim PR of this branch
- **Depends on:** D-521, RS-58 (done)
- **Can run in parallel with:** RS-73 part b (#138) — no shared files expected; checked before each commit
- **Context budget:** large, split into parts (D-556): **a** inventory, decision and plan; **b** `school_levels` reference and migrations; **c** server types, validators and logic; **d** browser type and UI; **e** tests, review and finish. Heavy reading goes to sub-agents.

## Goal

The schema and code stop assuming SD/MI (D-521): a `school_levels` reference with `sd`, `mi`, `smp`, `mts` read with the Profil Jenjang, `both` replaced by a list of levels, grade range, promotion, graduation and phases taken from the profile, and one `SchoolLevel` type for server and browser. No SMP/MTs feature.

## Read first

- `docs/agent/decisions/stack.md`: D-521, D-615 (attendance reads the grade range from the profile)
- `docs/agent/decisions/process.md`: D-542
- The inventory below (part a)

## Output

- Migrations (forward-only), `app/`, `inertia/`, shared type, seeders, tests

## Done when

- [ ] No `IN ('sd','mi')`, two-letter `level` check or `both` left in schema or code
- [ ] Grade range, promotion, graduation and phases read from the Profil Jenjang
- [ ] One shared `SchoolLevel` type
- [ ] Tests, lint, typecheck and build pass; `qa` and `security` reports in the PR

## Inventory (part a)

Filled in from the sub-agent survey.

## Result

Filled in on finish.
