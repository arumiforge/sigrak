# RS-60 — Feature inventory (pilot 1, dynamic workflow)

- **Phase:** R (agent operating model, RS-56 plan)
- **Status:** done
- **Tier:** medium (D-542)
- **Owner:** rs/rs-60-feature-inventory
- **Agents and skills:** dynamic workflow (RS-56 pilot 1) with role agents `technical-writer` (handbook and PDF source), `product-manager` (inventory rows), `qa` (independent review); skills `sigrak-session`, `sigrak-review`
- **Approver:** owner (D-541)
- **Approving PR:** #148
- **Depends on:** RS-58 (done); RS-59 preferred first but not merged, so workflow agents only read and write this task's outputs
- **Can run in parallel with:** RS-73 part d, RS-46 part a, RS-59, RS-61 (no shared files besides a `PROGRESS.md` row)
- **Context budget:** medium (about 150K in the main session); the handbook (148 KB English, the same in Indonesian) and the code are read only by workflow agents, which return conclusions

## Goal

One place for each feature's real state (D-546): `docs/agent/feature-inventory.md` with implementation, verification and requirement status per feature. Absorbs RS-43: the developer handbook stops citing removed decision IDs and old-stack wording, and links to the inventory instead of claiming build status.

## Read first

- `docs/agent/decisions/process.md`: D-542, D-546
- `docs/agent/DECISIONS.md` *Removed IDs*
- `docs/agent/tasks/RS-56-agent-operating-model.md` (pilot measures)

## Output

- `docs/agent/feature-inventory.md` (new)
- `docs/final/developer-handbook.md` and `docs/pdf/src/developer-handbook.md`: removed IDs replaced by their successors, old-stack wording (VPS-disk storage, 7-day trial, Typst "after the spike", "Built" labels from the removed build) corrected, link to the inventory
- `docs/handbook/index.html`: removed IDs, if any
- `docs/agent/PROGRESS.md`: row and handoff note

## Done when

- [x] Inventory lists every feature of the handbook's chapter 4 and the built foundation, with the three statuses, decisions and code paths
- [x] No removed ID is cited in the handbook (English, Indonesian source, owner's handbook) except where a sentence is about the removal itself
- [x] Old-stack wording corrected in both languages; the "Built" label replaced by a link to the inventory
- [x] CI green; `qa` report in the PR body

## Pilot record (RS-63)

- **Shape:** one dynamic workflow (`rs60-feature-inventory`), 6 agents in 3 phases: 3 `product-manager` readers (one per area: foundation and console, school year and curriculum, teaching features) returned rows as structured output; 1 `product-manager` skeptic checked every built/partial and tests/staging claim against code and tests, merged duplicates and wrote the inventory; 1 `technical-writer` cleaned the English handbook and returned a change list; 1 `technical-writer` mirrored it in the Indonesian source. The `qa` review ran afterwards as a separate agent outside the workflow (7 agents in all).
- **Tokens:** workflow agents 538K in all (129K, 82K, 66K, 76K inventory and handbook-en; 74K skeptic; 112K handbook-id); main session about 90K (estimate; the client shows no exact count), well under the 300K budget (D-556). Most of the cost is each agent re-reading the decision files and handbook sections.
- **Time:** claim PR 10:46 UTC; workflow 8 min 25 s of wall time (2 agents at a time); inventory, handbook and PDF committed by 11:00; review after.
- **Role agents:** yes. Every workflow agent ran as a role agent from `.claude/agents/` through `agentType` and used only tools in its `tools` list (Bash, Read, Write, StructuredOutput). The `technical-writer` agents edited through Bash scripts rather than Edit, which the `tools` list allows; write scope is therefore not enforced by the tool list alone and needs RS-59's permission rules.
- **Scope kept:** each agent was told its one file; the diff touches only this task's outputs. No agent committed or pushed.
- **Findings:** the readers' rows needed 7 corrections and 3 merges by the skeptic (mostly verification levels and removed IDs carried over from the handbook), so the verify stage is worth keeping. The handbook had 65 removed-ID citations in English and 81 in Indonesian (not 72); all are resolved. A serial English → Indonesian step kept both languages aligned. The PDF build needs `executablePath` for the preinstalled Chromium in cloud sessions (Playwright version mismatch); a local copy of the script was used, the script itself was not changed.

## Result

- `docs/agent/feature-inventory.md`: 103 rows in 13 groups (30 built, 25 partial, 48 planned), each with implementation, verification and requirement status, decisions, code paths and source; the status values of D-546 kept as decided.
- Developer handbook (English, Indonesian source, rebuilt PDF): 65 English and 81 Indonesian citations of removed IDs replaced by their successors or reworded; old-stack wording fixed (storage per D-484, trial length as a setting, Typst decided, no "after the spike"); the Built/Designed labels gave way to "Features in this section" and a link to the inventory (D-546). Owner's handbook: one removed-ID range reworded.
- `qa` review (separate agent): pass with notes; notes 2, 3, 5 and 6 fixed in the PR, and one wording note (a test-database ID) too. Approving PR: #148.

Open and follow-ups:
- ID ranges such as `D-048…D-054` still span removed IDs; they stay as pointers to a block, not citations.
- `docs/handbook/index.html` backup row still names R2 and a second provider; check against D-484 when the owner's handbook is next updated (out of this task's scope).
- The PDF build in cloud sessions needs `executablePath: '/opt/pw-browsers/chromium'` (Playwright version mismatch); worth an option in `scripts/docs-pdf/build.cjs` (RS-63 or a low-tier task).
- RS-63 takes the pilot record above.
