# RS-72 — Hardcode inventory and configuration doc sync

- **Phase:** R (side task, before R5, D-566)
- **Status:** in-progress
- **Tier:** medium (D-542): docs only, no code change
- **Owner:** rs/rs-72-hardcode-inventory
- **Agents and skills:** orchestrator (main session); `Explore`/`general-purpose` sub-agents per folder for the inventory (`app/`, `inertia/`, `config/` and planned R5 features), `technical-writer` for the doc sync, `qa` for the review; skills `sigrak-session`, `sigrak-review`, `bahasa-indonesia-plain` (PDF sources)
- **Approver:** owner (product, D-541); developer for the setting keys and types
- **Approving PR:** this task's PR
- **Depends on:** RS-71 (done, PR #134)
- **Can run in parallel with:** RS-78 (other session; no shared files besides the agent files)
- **Context budget:** medium (100–200K); the reading of the code and the doc sync go to sub-agents that write their part and return only a summary (D-556)

## Goal

List every fixed value, text, limit, switch and template in the code and in the planned R5 features as a proposed registry entry (D-557, D-558, `configuration-model.md` §3), so RS-73…RS-77 build from one list; and sync the docs that still describe fixed staff powers and the other points RS-71 part b left.

## Read first

- `docs/agent/tasks/RS-71-config-admin-panel.md` (*Result*)
- `docs/agent/decisions/product.md`: D-557…D-569
- `docs/drafts/configuration-model.md` §2, §3, §5, §13, §19, §21 (by excerpt)
- `docs/drafts/admin-panel.md` §2, §4 (for the doc sync)

## Output

- `docs/drafts/settings-inventory.md` (new): per area, each fixed value with location, current value, proposed key, type, default, levels, lockable, who changes it, approval, and a note; items that stay in code or env with the reason; planned R5 settings.
- Doc sync: `docs/drafts/internal-roles.md`, `docs/final/product-concept.md`, `docs/final/data-model.md`, `docs/final/developer-handbook.md` and their `docs/pdf/src/` copies (with PDFs rebuilt), `docs/drafts/regional-layers.md` §6, `docs/final/design-system.md`, `docs/final/interaction-patterns.md`.

## Done when

- [ ] `settings-inventory.md` covers `app/`, `inertia/`, `config/` and the planned R5 features, with keys and types that fit `configuration-model.md` §3.1.
- [ ] The listed docs no longer describe fixed staff powers or a layer approval that ends without Pemilik; `--env-staging`, "Semua layanan" and the palette groups are documented.
- [ ] PDFs of changed final docs rebuilt from their updated Indonesian sources.
- [ ] `qa` review in the PR body; CI green.

## Result

Filled in on finish.
