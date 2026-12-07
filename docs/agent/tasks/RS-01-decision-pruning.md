# RS-01…RS-04 — Decision log pruning and context slimming (D-433)

- **Status:** done (branch `nty/practical-brahmagupta-yofy1b`, 2026-12-07)
- **Owner's ask (2026-12-07):** prune the decision log first, and slim the other logs that load agents' context.

## Done

- `PROGRESS.md` slimmed from 79 KB to 19 KB: one *Open tasks* table (every row not done), a short *Current phase*,
  the five newest handoff notes. History moved to `archive/progress-phases-2026-12-07.md` and
  `archive/handoff-notes-2026-11-27-to-12-01.md`.
- The tag `decisions-before-prune` could not be pushed from a cloud session (the proxy only allows the session
  branch). The full log before pruning is commit `ff759d53` (`git show ff759d53:docs/agent/DECISIONS.md`); the owner
  may add the tag on GitHub.

## Method for `DECISIONS.md` (RS-01…RS-03)

Four parallel sub-agents, one per range: A D-001…D-150, B D-151…D-330, C D-331…D-440, D D-441…D-517. Each reads the
whole frozen log and decides per entry:

- **keep** — everything still applies; copied byte for byte.
- **rewrite** — partly superseded or old-stack; same ID, only what still applies stays, status line gets
  `· pruned 2026-12-07: <what was removed> (superseded by D-xxx / old stack)`.
- **delete** — fully superseded, or old stack (Laravel, PHP, Filament, Telescope, MySQL, Svelte, TailAdmin…, D-407,
  D-411) with nothing still applying.

Conservative: when unsure, keep. Never renumber, merge or reword what stays. Each sub-agent writes
`part-<X>.md` (kept and rewritten entries in order) and `map-<X>.tsv` (`ID, action, successor IDs, reason`).

## Result

- 490 entries → 420: 322 kept, 98 rewritten, 70 deleted (A 63/31/56, B 117/32/8, C 73/29/4, D 69/6/2);
  309 KB → 288 KB. Validated: every old ID is kept, rewritten or listed under *Removed IDs* exactly once, in order.
- RS-04: simple citations replaced in `CONTEXT.md`, `docs/final/` (ai-provider-engine, content-engine,
  product-concept, religious-education), `docs/handbook/index.html` and `tests/unit/translations.spec.ts`.
  Left as they are: done task files (history), `ai/prompts/004-logo.md` (Codex may be working on it; D-462 → D-515
  resolves through the list), and `docs/final/developer-handbook.md` (72 citations plus old-stack wording: RS-43).

## Doubtful cases for the owner or a later pass

- D-010 keeps "every page needs login, no public pages"; later public pages (D-389, D-435, D-459) read as exceptions.
- D-020 lost "only curriculum JSON (KM-SD-2026-R2) is imported" (D-363 refuses the legacy format).
- D-097 lists the always-shared translation files as `common`, `nav`, `terms`, `enums`; R1-02 built `common`, `nav`,
  `errors`, `palette`, `table`. D-099 cites `docs/data/ui-copy/key-map.csv`, which does not exist.
- D-129 "minor alerts go by email only" may clash with D-426 (Better Stack); D-133 (tunnel e-mail alerts) kept.
- D-144 still says the e-Rapor import format is deferred; D-218 times it right after the Asesmen slice.
- D-164: `APP_HOST` vs `APP_DOMAIN` is not recorded in a decision. D-495 cites D-263, probably a typo.
- D-387 deleted as superseded by D-410 (its own status line said so); D-383 stands alone.
