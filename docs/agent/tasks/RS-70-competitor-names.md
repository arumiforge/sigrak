# RS-70 — Remove competitor names and links from the other docs

- **Phase:** R
- **Status:** done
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
- `docs/agent/tasks/P4-16-lkpd-exploration.md`, `docs/agent/tasks/P4-02-ifp-classroom.md`, `docs/agent/decisions/product.md` (D-… on embedded third-party tools, edited in place), `docs/data/regulations/coding-ai-learning-bskap-2025.json` (agent note only)

The list that maps names to labels is not kept in the repository.

## Done when

- [x] A repo-wide grep for the names finds nothing outside the exceptions listed in *Result*
- [x] Links to competitor sites are gone; official, academic and journal links stay
- [x] The two PDFs are rebuilt and `check.cjs` passes

## Result

Done in PR #132 (approving PR).

- Competitor names in the files above now carry the labels of `docs/sources/risetsigrak-41f31f9/`; products not in the archive got new labels from AN onward. Links to product sites, app store pages and news URLs whose path names a product were removed; the fact stays without the name. Official, academic, journal and other news links stay.
- `docs/pdf/research-digest.pdf` and `docs/pdf/ifp-classroom.pdf` rebuilt; `check.cjs` reports no English prose; `pdftotext` of both finds no names.
- Kept on purpose (the repo-wide grep still matches these): the generic device term "papan interaktif" / *Papan Interaktif Digital*; general tools (Canva, H5P and its desktop editor, Genspark, open-source libraries); government apps and programs; the verbatim quote of the BSKAP coding guide in `coding-ai-learning-bskap-2025.json` (`text`, "Scratch dan Python"), since it is official text; government documents in `docs/sources/*.txt` kept as received; ordinary words that contain a name ("from scratch", "prosedural", `skipInliningFonts`) and `vendor/`.
- No follow-ups.
