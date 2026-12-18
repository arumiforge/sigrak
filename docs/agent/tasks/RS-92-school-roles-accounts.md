# RS-92 — School roles and accounts

- **Phase:** R (Spensada series, after RS-90)
- **Status:** in-progress
- **Tier:** high (D-542): sign-in, passwords, sessions, invitations and role powers
- **Owner:** igi/optimistic-clarke-ofobeu
- **Agents and skills:** orchestrator (main session); `Explore` for the code survey; `database` (migrations: username, must-change flag, invitation channel), `backend` (sign-in, invitations, first-sign-in password change, settings, Profil Jenjang roles and power defaults, Japa tests), `frontend` (sign-in, invitation, set-password and account-creation screens, Indonesian copy); `qa` and `security` reviews as separate agents; skills `sigrak-session`, `sigrak-interview`, `sigrak-web` (sign-in, passwords, rate limits), `sigrak-ui`, `sigrak-feedback`, `bahasa-indonesia-plain`, `sigrak-review`
- **Approver:** owner (product and security; the developer of the area for the code, D-541)
- **Approving PR:** — (this task's PR)
- **Depends on:** RS-90 (D-615…D-617, `docs/drafts/attendance-design.md` §11.1), RS-73…RS-77 (registry, power matrix), RS-45 (Profil Jenjang)
- **Can run in parallel with:** RS-91 (pupils: owns `registry/students.ts`, students routes and lang), RS-46 part d, RS-130
- **Context budget:** medium (100–200K); the code survey and the build go to sub-agents, files are read by excerpt. If the estimate goes above 200K, the task is split into parts below and part a is done in this session.

## Goal

School staff accounts as D-610…D-612 decide: Guru piket and Wakil kepala are school roles from the Profil Jenjang with the pack's default powers (attendance design §11.1), every school role can sign in with a username, the operator creates an account by email invitation, WhatsApp invitation link or username with an initial password (allowed ways set per school), an initial password is changed at the first sign-in, and school sessions and passwords follow the D-612 defaults.

## Read first

- `docs/agent/CONTEXT.md`
- `docs/agent/decisions/product.md`: D-610, D-611, D-612, D-182, D-183, D-570, D-678, D-559, D-479
- `docs/drafts/attendance-design.md` §11.1 (powers by role)
- `docs/drafts/settings-inventory.md` ("Accounts" and "Sessions" rows)
- `.claude/skills/sigrak-web/` (passwords, rate limits, sessions)

## File ownership

RS-92 owns `app/configuration/registry/schools_users.ts`, `start/routes/auth.ts`, `resources/lang/id/auth.json`, `resources/lang/id/accounts.json`, `docs/data/profiles/*.json`; in `docs/final/data-model.md` only the roles and accounts rows. It never touches `registry/students.ts`, students routes or students lang (RS-91). Shared one-line edits (`start/routes.ts`, registry imports, `nav.json`) are allowed; main is merged into the branch before the merge.

## Output

- Migrations, models, services, controllers, validators, routes, pages and lang for the items in *Goal*
- `docs/data/profiles/*.json` (roles Guru piket and Wakil kepala), power-matrix defaults
- Registry entries in `app/configuration/registry/schools_users.ts`
- Japa tests
- `docs/final/data-model.md` (roles and accounts rows), decisions in `docs/agent/decisions/product.md`

## Done when

- [ ] Owner choices settled (interview below), decisions recorded
- [ ] Guru piket and Wakil kepala seeded with the §11.1 defaults, editable in the power matrix
- [ ] Username sign-in for every school role, failures throttled per account and IP
- [ ] WhatsApp invitation link and username-with-initial-password account creation; allowed ways per school
- [ ] Initial password changed at the first sign-in; nothing else reachable before
- [ ] Session defaults 8 h idle and 7 days at most; password minimum 8 and common-password check
- [ ] Tests, lint, typecheck and build green; screenshots at 360 and 1280 px
- [ ] `qa` and `security` reviews in the PR body

## Interview answers

| Round | Question | Answer | Decision |
|---|---|---|---|

## Result

Filled in on finish.
