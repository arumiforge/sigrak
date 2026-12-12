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

Found by the decision search; not asked again.

- **Env vs panel:** `docs/fondasi/settings.md`, adopted by D-431: env wins and shows read-only in the panel, else the panel value, else off; core secrets stay in env; AI providers panel-only (D-393); queue tuning stays in env (R1-10).
- **Console:** separate staff console and guard on `admin.` (D-010, D-388), same shell with a dark sidebar (D-505); 11 staff roles with scopes (D-339); powers fixed in code, only scopes editable (D-314, D-338, D-481); TOTP for Pemilik and Admin (D-343, D-482); no "log in as", only the read-only support view (D-341).
- **Built:** `app_settings` (typed keys with ranges, `/pengaturan` tabs Umum, Integrasi, Model AI), `integration_settings`, `ai_purpose_models`, `user_settings`; every staff change in `staff_activity_logs`; command palette (UX-04, D-506), data table with saved views (UX-05, D-510).
- **Layers:** national → province → kab/kota → kecamatan → school; lower layers add or hide, never change national items; single-value settings: nearest layer wins unless a higher one made it mandatory (D-456, D-466, `docs/drafts/regional-layers.md`). Levels differ only through Profil Jenjang, the core/add-on mapping and school settings (D-520).
- **UI text:** files in `resources/lang/id`, one `t()` helper, EYD V and plain-copy tests (D-080, D-097, D-471, D-472); console-edited content only for Kabar, legal pages, Acara, Cerita Sekolah (R2-05).
- **Plans and add-ons:** core vs add-on set per feature in the console by Tim SIGRAK (D-211; design P4-09); plans D-157, D-158, D-500, D-507.
- **Versioned data:** curriculum with compare, publish, roll back (D-317, D-482); template prompt overrides as immutable versions (D-013); one template per content type (D-024).
- **Validator:** RS-62 first in R5 (D-547).

Open before the interview: a general feature-switch mechanism, a settings registry across levels, runtime UI text, editable message and document templates, settings history and roll back, approval for risky changes, staging vs production settings, a school-side change log, panel UX patterns, timing.

## Interview answers

| Round | Question | Answer | Decision |
|---|---|---|---|
| 1 | What stays locked in code | Almost everything is configurable; only encryption and server secrets stay locked | pending |
| 1 | Who may change settings | Tiered by scope: Tim SIGRAK global and regional (per role and scope), operator the school, principal approves important school changes, teachers personal preferences | pending |
| 1 | Setting levels | Global, region, school, user, following the layer model (D-456); each setting names its allowed levels | pending |
| 1 | Feature switch targets | All: global with an emergency switch; per plan, level, region; per school; gradual rollout | pending |
| 2 | Role powers editable in the panel | Yes, by Pemilik and Admin (rewrites D-314, D-338) | pending |
| 2 | Legal floors (UU PDP retention, consent) editable | Yes, the floor too, by Pemilik only | pending |
| 2 | Change safety | Summary before save, version history with restore, preview, scheduled start | pending |
| 2 | Second-person approval | Owner asked what it means and how Pemilik and Admin differ; asked again in round 3 | pending |

## Plan

## Next session

## Result
