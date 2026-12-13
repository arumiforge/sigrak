# RS-71 — Configuration without hardcoding and admin panel design

- **Phase:** R (side task)
- **Status:** done
- **Tier:** medium (D-542)
- **Owner:** rs/rs-71b-config-drafts (part b); part a rs/rs-71-config-admin-panel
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

- [x] Part a: every interview topic answered and recorded as a decision; follow-ups in `BACKLOG.md`
- [x] Part b: both drafts written and reviewed (medium tier: `qa` given only the diff, this file and the cited decisions)

## Settled before the interview

Found by the decision search; not asked again.

- **Env vs panel:** `docs/fondasi/settings.md`, adopted by D-431: env wins and shows read-only in the panel, else the panel value, else off; core secrets stay in env; AI providers panel-only (D-393); queue tuning stays in env (R1-10).
- **Console:** separate staff console and guard on `admin.` (D-010, D-388), same shell with a dark sidebar (D-505); 11 staff roles with scopes (D-339); powers fixed in code, only scopes editable (D-314, D-338, D-481; state before the interview, changed in round 2); TOTP for Pemilik and Admin (D-343, D-482); no "log in as", only the read-only support view (D-341).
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
| 1 | What stays locked in code | Almost everything is configurable; only encryption and server secrets stay locked | D-557 |
| 1 | Who may change settings | Tiered by scope: Tim SIGRAK global and regional, operator the school, principal approves important school changes, users their preferences | D-558 |
| 1 | Setting levels | Global, region, school, user, on the layer model | D-558 |
| 1 | Feature switch targets | All: global with emergency switch-off, plan, level, region, school, gradual rollout | D-559 |
| 2 | Role powers editable in the panel | Yes, by Pemilik and Admin | D-314, D-338 rewritten |
| 2 | Legal floors editable | Yes, the floor too, by Pemilik only | D-557, D-318 rewritten |
| 2 | Change safety | Summary before save, version history and restore, preview, scheduled start | D-560 |
| 2 | Second-person approval | Owner asked for an explanation (meaning, Pemilik vs Admin); asked again in round 3 | — |
| 3 | What needs approval | Every staff change; Pemilik is the highest approver | D-561 |
| 3 | Pemilik's own changes | Take effect at once after the summary and a fresh 2FA code | D-561 |
| 3 | Safeguard on Admin | Admin never changes their own roles or Pemilik's; Admin changes wait for Pemilik | D-314 |
| 3 | School-side log | Operator and principal see their school's settings log | D-562 |
| 4 | Emergency switch-off | No exception: waits for Pemilik too | D-559, D-561 |
| 4 | UI text | Tim SIGRAK replaces any text with automatic EYD V checks, preview, reset; schools replace marked terms | D-563 |
| 4 | Editable templates | Messages, document and PDF, AI content; not import/export | D-564 |
| 4 | Limits and numbers | All in the panel, without min–max ranges | D-557 |
| 5 | Navigation | Service groups, "Semua layanan", favourites, breadcrumbs | D-565 |
| 5 | Palette search | Pages, data, settings and actions, by power | D-565 |
| 5 | Context picker | Top bar, coloured, Global / region / school | D-565 |
| 5 | Timing | Everything before R5 | D-566 |
| 6 | Resource pages | Table, then a detail page with tabs Ringkasan, Pengaturan, Aktivitas, Riwayat versi | D-565 |
| 6 | Activity log | Central log plus a tab per resource, old → new with restore | D-565 |
| 6 | School settings | In the app as "Pengaturan sekolah", same patterns | D-565 |
| 6 | Staging and production | Separate, moved as a package with summary and Pemilik approval; coloured staging bar | D-567 |
| 7 | Layer proposals (after the qa review) | Area staff approve first, then Pemilik's final approval | D-561, D-466, D-482 |
| 7 | Who changes security safeguards (2FA rule, approval rule) | Pemilik only | D-557 |

## Plan

Part b (next session, `ui-ux`, `architect`, `system-analyst` as sub-agents for the reading):
1. `docs/drafts/configuration-model.md`: the registry fields, the four levels on the layer resolver (`app/layers/`), how `app_settings`, `integration_settings`, `ai_purpose_models` and `user_settings` fold into it, history and restore, scheduling, the Pemilik approval queue with the 2FA step, staging packages, the editable power matrix and its safeguards, text overrides with the EYD checker on save, template versions.
2. `docs/drafts/admin-panel.md`: navigation groups and the "Semua layanan" menu, palette sources, context picker, resource list and detail tabs, change summary, approval inbox for Pemilik, activity logs, the school's "Pengaturan sekolah"; screen states for desktop and phone (`sigrak-ui`, `sigrak-feedback`).
3. Sync the docs that still describe fixed powers (D-314, D-338): `docs/drafts/internal-roles.md`, `docs/final/product-concept.md`, `docs/final/data-model.md`, `docs/final/developer-handbook.md` and their `docs/pdf/src/` copies, or hand that to RS-72.
4. `qa` review (medium tier) and owner approval.

Follow-up tasks (all before R5, D-566), in `BACKLOG.md`: RS-72 hardcode inventory, RS-73 configuration core, RS-74 switches and editable roles, RS-75 text and term overrides, RS-76 editable templates, RS-77 console structure and school settings.

## Result

- **Part a** (PR #131): interview and D-557…D-567.
- **Part b** (PR #134): `docs/drafts/configuration-model.md` (architect) and `docs/drafts/admin-panel.md` (ui-ux); the gaps the interview left are defaults in force for the owner to confirm: D-568 (configuration model) and D-569 (admin panel); D-557 refined (Pemilik always has 2FA) and D-565's example labels use "dan". Review: `qa`, see the PR body.
- **Deferred to RS-72** (plan step 3): syncing the docs that still describe fixed powers (`internal-roles.md`, `product-concept.md`, `data-model.md`, `developer-handbook.md` and their PDF sources), the final Pemilik approval in `regional-layers.md` §6, the `--env-staging` token in `design-system.md`, "Semua layanan" and the new palette groups in `interaction-patterns.md`; `smp` and `mts` missing from the level lists in code go to RS-45.
- **Approving PR:** #134 (part b).
