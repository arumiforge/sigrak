# RS-71 — Configuration without hardcoding and admin panel design

- **Phase:** R (side task)
- **Status:** in-progress (part a)
- **Tier:** medium (D-542)
- **Owner:** rs/rs-71-config-admin-panel
- **Agents and skills:** orchestrator (main session), Explore for the decision search; skills `sigrak-session`, `sigrak-interview`; part b adds `architect`, `ui-ux`, `system-analyst` and the skills `sigrak-ui`, `sigrak-web`, `sigrak-feedback`, `bahasa-indonesia-plain`
- **Approver:** owner (product, UI/UX, D-541); developer for the configuration architecture in part b
- **Approving PR:** this task's PR (part a); part b its own PR
- **Depends on:** —
- **Can run in parallel with:** RS-60, RS-45, RS-67
- **Context budget:** large (D-556), split: **part a** interview and decisions (this session, under 150K); **part b** design drafts (own session, sub-agents for the reading)

## Goal

The owner wants SIGRAK to be configurable from an admin panel with as little hardcoding as possible: feature switches, on-screen text, limits and numbers, templates and other settings. The panel will grow large, so its UI/UX adapts patterns from mature large-provider consoles in SIGRAK's own form, without references (D-550). Part a settles the rules with the owner; part b turns them into designs.

## Read first

- `docs/agent/CONTEXT.md`
- `docs/fondasi/settings.md` (env vs panel)
- Decisions found in the pre-interview search (below)

## Output

- Part a: `D-…` entries in `docs/agent/decisions/`, the interview table below, follow-up rows in `BACKLOG.md`.
- Part b: `docs/drafts/configuration-model.md` (what is configurable, levels, change safety, data model) and `docs/drafts/admin-panel.md` (structure, navigation, screens and states).

## Done when

- [ ] Part a: every interview topic answered and recorded as a decision; follow-ups in `BACKLOG.md`
- [ ] Part b: both drafts written and reviewed (medium tier: `qa` given only the diff, this file and the cited decisions)

## Settled before the interview

Filled from the decision search; not asked again.

## Interview answers

| Round | Question | Answer | Decision |
|---|---|---|---|

## Plan

## Next session

## Result
