# RS-82 — Rename the "Global" level to "Nasional"

- **Phase:** R (phase RS)
- **Status:** in-progress
- **Tier:** low (D-542): text and doc changes only, no code change; CI only
- **Owner:** igi/admiring-einstein-cfevwn (part a)
- **Agents and skills:** orchestrator, `technical-writer` (docs, PDFs, the lang value; `bahasa-indonesia-plain` for Indonesian text); `frontend` only if a lang value needs more than a word swap; skills `sigrak-session`, `bahasa-indonesia-plain` (D-540)
- **Approver:** owner (D-541)
- **Approving PR:** part a: [arumiforge/sigrak#229](https://github.com/arumiforge/sigrak/pull/229)
- **Depends on:** RS-75 (done); part b: RS-91 part a, RS-92, RS-113 merged
- **Can run in parallel with:** RS-91, RS-92, RS-46 part d, RS-130, RS-116, RS-113, RS-84 (no shared files)
- **Context budget:** small (under 80K); heavy reading goes to sub-agents, files read by excerpt (D-556)

## Goal

The top configuration level is called "Nasional" in everything people read (D-582). Code identifiers, DB values (`level = 'global'`, `target_kind = 'global'`) and lang keys keep `global`; English docs and decisions say "national level". Code comments stay as they are.

## Read first

- `docs/agent/decisions/product.md`: D-582
- The files under *Output*, by excerpt (`grep -nw Global`)

## Output

**Part a (this session):**
- `resources/lang/id/setting_packages.json`: `level.global` → "Nasional" (the only visible "Global" in `resources/lang/id` and `inertia/`; the rest are identifiers and comments)
- `docs/final/design-system.md`, `docs/final/interaction-patterns.md` (context picker), their sources `docs/pdf/src/design-system.md`, `docs/pdf/src/interaction-patterns.md` and PDFs rebuilt with `scripts/docs-pdf/`
- `docs/drafts/configuration-model.md`, `docs/drafts/admin-panel.md`
- `docs/agent/decisions/product.md`, `docs/agent/decisions/operations.md`: line-level edits where "Global" names the level (D-582 itself keeps "It was \"Global\"", D-433)
- `docs/server/`, `docs/handbook/`: checked, no mention of the level (the "sesi global" lines in `cloudflare-access.md` are Cloudflare's setting)

**Part b (next session):** see *Next session*.

## Done when

- [ ] No visible "Global" level name left in `resources/lang/id` and `inertia/` text
- [ ] Part a docs say "Nasional" (Indonesian) or "national level" (English); PDFs rebuilt and checked
- [ ] Translations unit test passes; CI green
- [ ] Part b written as *Next session*

## Next session

Part b, after RS-91 part a, RS-92 and RS-113 are merged (they change the same files and PDFs now): rename the level in `docs/final/data-model.md` and `docs/final/developer-handbook.md`, their sources `docs/pdf/src/data-model.md` and `docs/pdf/src/developer-handbook.md`, and rebuild their PDFs. Grep the whole repository once more for a visible "Global" level name added since part a. Then set this task to `done`.

## Result

Filled in on finish.
