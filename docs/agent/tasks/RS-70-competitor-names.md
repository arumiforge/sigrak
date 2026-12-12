# RS-70 — Remove competitor names and links from the other docs

- **Phase:** R
- **Status:** in-progress
- **Tier:** low (D-542): wording in docs and PDFs, no code or data rules change
- **Owner:** rs/rs-70-competitor-names
- **Agents and skills:** general-purpose sub-agents per file group; `bahasa-indonesia-plain` for the Indonesian PDF sources
- **Approver:** owner (D-541)
- **Approving PR:** this task's PR
- **Depends on:** RS-64 (PR #130)
- **Can run in parallel with:** any task that does not edit the files below
- **Context budget:** medium (100–200K); the files are edited by sub-agents per group and read in chunks (D-556)

## Goal

Apply D-550 and D-551 to the docs outside the research archive: competitor product names become the neutral labels used in `docs/sources/risetsigrak-41f31f9/`, and links to competitor sites are removed. Names of government programs and portals, schools, researchers and general tools stay, as do official, academic and journal links.

## Read first

- `docs/agent/decisions/product.md`: D-550
- `docs/agent/decisions/domain.md`: D-551

## Output

- `docs/final/research-digest.md`, `docs/final/ifp-classroom.md` and their `docs/pdf/src/` copies; the rebuilt PDFs
- `docs/drafts/administration-features.md`, `docs/drafts/lkpd-exploration.md`, `docs/drafts/assessment-landscape.md`
- `docs/agent/tasks/P4-16-lkpd-exploration.md`, `docs/agent/decisions/product.md` and any other hit of the repo-wide grep

The list that maps names to labels is not kept in the repository.

## Done when

- [ ] A repo-wide grep for the names finds nothing outside the exceptions listed in *Result*
- [ ] Links to competitor sites are gone; official, academic and journal links stay
- [ ] The two PDFs are rebuilt and `check.cjs` passes

## Result

Filled in on finish.
