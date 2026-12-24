# RS-82 — Rename the "Global" level to "Nasional"

- **Phase:** R (phase RS)
- **Status:** done
- **Tier:** low (D-542): text and doc changes only, no code change; CI only
- **Owner:** igi/admiring-einstein-cfevwn (part a), igi/confident-curie-xosvk5 (part b)
- **Agents and skills:** orchestrator, `technical-writer` (docs, PDFs, the lang value; `bahasa-indonesia-plain` for Indonesian text); `frontend` only if a lang value needs more than a word swap; skills `sigrak-session`, `bahasa-indonesia-plain` (D-540)
- **Approver:** owner (D-541)
- **Approving PR:** part a: [arumiforge/sigrak#229](https://github.com/arumiforge/sigrak/pull/229); part b: [arumiforge/sigrak#233](https://github.com/arumiforge/sigrak/pull/233)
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
- `resources/lang/id/setting_packages.json`: `scope.global` → "Nasional" (the only visible "Global" in `resources/lang/id` and `inertia/`; the rest are identifiers and comments)
- `docs/final/design-system.md`, `docs/final/interaction-patterns.md` (context picker), their sources `docs/pdf/src/design-system.md`, `docs/pdf/src/interaction-patterns.md` and PDFs rebuilt with `scripts/docs-pdf/`
- `docs/drafts/configuration-model.md`, `docs/drafts/admin-panel.md`
- `docs/agent/decisions/product.md`, `docs/agent/decisions/operations.md`: line-level edits where "Global" names the level (D-582 itself keeps "It was \"Global\"", D-433)
- `docs/server/`, `docs/handbook/`: checked, no mention of the level (the "sesi global" lines in `cloudflare-access.md` are Cloudflare's setting)

**Part b (next session):** see *Next session*.

## Done when

- [x] No visible "Global" level name left in `resources/lang/id` and `inertia/` text
- [x] Part a docs say "Nasional" (Indonesian) or "national level" (English); PDFs rebuilt and checked
- [x] Translations unit test passes; CI green
- [x] Part b written as *Next session*
- [x] Part b: data model and developer handbook say "national level" / "Nasional"; PDFs rebuilt and checked; repository grep clean

## Next session

None; RS-82 is done.

## Result

Part a, approving PR [arumiforge/sigrak#229](https://github.com/arumiforge/sigrak/pull/229); the task stays `in-progress` for part b.

- `resources/lang/id/setting_packages.json` `scope.global` → "Nasional"; no other lang value or JSX text showed the level as "Global" (the other `global` keys already said "Nasional" or "Semua sekolah"). `console.json` was not opened (RS-84).
- `docs/final/design-system.md` (marker table row "Nasional", fixed link to `admin-panel.md` §5), `docs/final/interaction-patterns.md` ("Ikut Nasional", "the national level"), their `docs/pdf/src/` sources ("Nasional", "tingkat nasional") and both PDFs rebuilt; `check.cjs` passes.
- `docs/drafts/configuration-model.md` (13 lines) and `docs/drafts/admin-panel.md` (1 line) say "national level"; URL and code values (`?konteks=global`, `level: 'global'`) stay.
- `docs/agent/decisions/product.md` (D-565, D-568, D-569, D-573, D-576, D-577, D-580, D-581) and `operations.md` (D-575): line-level edits to "national level"; D-582 keeps "It was \"Global\"".
- `docs/server/`, `docs/handbook/`: no mention of the level.
- Translations unit test: 13 of 13 pass.

Part b, approving PR [arumiforge/sigrak#233](https://github.com/arumiforge/sigrak/pull/233); RS-82 is `done`.

- `docs/final/data-model.md` (9 lines) and `docs/final/developer-handbook.md` (6 lines) say "national level"; their `docs/pdf/src/` sources say "tingkat Nasional", "nilai bawaan Nasional", "Nasional mati/nyala"; both PDFs rebuilt, `check.cjs` passes. Code values (`global`, `target_kind`) stay.
- The handbook's subjects row meant "one catalogue for all schools", not the level: it now reads "Shared by all schools" / "Berlaku untuk semua sekolah".
- Repository grep (`resources/lang/id`, `inertia/`, `docs/final`, `docs/drafts`, `docs/pdf/src`, `docs/handbook`, `docs/server`): "Global" is left only in code comments, which stay (Goal).
