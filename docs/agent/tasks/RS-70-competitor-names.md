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

Apply D-550 and D-551 (rewritten in this task to the owner's middle line) across the repository: direct competitors of SIGRAK (school administration and attendance, teacher journals, counselling apps, school suites, IFP content and game portals, AI lesson and module generators) carry the neutral labels of `docs/sources/risetsigrak-41f31f9/` and lose their links. General teacher tools keep their names, also in the archive, the Konteks digest and the Fondasi copies that RS-64 had labelled. Names of government programs and portals, schools and researchers stay, as do official, academic and journal links.

## Read first

- `docs/agent/decisions/product.md`: D-550
- `docs/agent/decisions/domain.md`: D-551

## Output

- `docs/final/research-digest.md`, `docs/final/ifp-classroom.md` and their `docs/pdf/src/` copies; the rebuilt PDFs
- `docs/drafts/administration-features.md`, `docs/drafts/lkpd-exploration.md`, `docs/drafts/assessment-landscape.md`
- `docs/agent/tasks/P4-02-ifp-classroom.md`, `docs/agent/decisions/product.md` (D-550) and `domain.md` (D-551) rewritten in place; `docs/fondasi/README.md`, `docs/fondasi/school-admin.md`; the archive files, `README.md` and `SHA256SUMS`; `docs/sources/Konteks_SIGRAK_untuk_Agen.md`

The list that maps names to labels is not kept in the repository.

## Done when

- [x] A repo-wide grep for the names finds nothing outside the exceptions listed in *Result*
- [x] Links to competitor sites are gone; official, academic and journal links stay
- [x] The two PDFs are rebuilt and `check.cjs` passes

## Result

Done in PR #132 (approving PR).

- Direct competitors in the files above carry the archive labels; products not in the archive got new labels from AN onward. Their product, app store and news links whose path names them were removed; the fact stays without the name.
- General teacher tools (quiz, activity, simulation, coding, 3D, AR and VR, class platforms, reading and offline libraries, typing, answer-sheet scanning) were given their names back everywhere, archive JSON included. Their links removed by RS-64 in the archive are not restored: the originals live only in the source repository.
- Borderline calls: EvalBee and Assemblr EDU count as general tools; Kelas Pintar, Sekolah.mu, MagicSchool and Teachy as direct competitors. The owner may move one; the label and name swap is a find and replace.
- `docs/pdf/research-digest.pdf` and `docs/pdf/ifp-classroom.pdf` rebuilt; `check.cjs` reports no English prose; `pdftotext` of both finds no direct-competitor names. Archive `SHA256SUMS` regenerated.
- Kept on purpose: the generic device term "papan interaktif" / *Papan Interaktif Digital*; government apps and programs; government documents in `docs/sources/*.txt`, kept as received.
- No follow-ups.
