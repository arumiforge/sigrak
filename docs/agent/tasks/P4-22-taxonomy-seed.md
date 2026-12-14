# P4-22 — Taxonomy seed (facets A–H) and regulation registry

- **Phase:** P4
- **Status:** done (owner sign-off 2026-12-14, RS-61 part b, D-547)
- **Owner:** igi/focused-babbage-6vswsh (RS-61 part b)
- **Depends on:** P4-21 answers (D-352…D-359), D-367 catalogs
- **Can run in parallel with:** P4-23 (regulation copies), P4-19 (Peta Asesmen, uses facet E)

## Goal

Seed `docs/data/taxonomy/` with the master taxonomy (facets A–H, stable codes, strengths, crosswalks) and a regulation registry with relations, as in `docs/drafts/policy-innovation-layers.md` §6 and §9 (D-354, D-357). Link to `docs/data/catalogs/` and the curriculum data instead of copying them; give P4-19 the core assessment codes.

## Read first

- `docs/drafts/policy-innovation-layers.md` §2.1, §6, §8, §9
- Decision log (`docs/agent/decisions/`, most in `domain.md`): D-344…D-367
- `docs/data/catalogs/README.md`, `docs/data/regulations/README.md`, `docs/drafts/assessment-landscape.md`

## Output

- `docs/data/taxonomy/README.md`
- `docs/data/taxonomy/facet-a-policy.json` … `facet-h-administration.json`
- `docs/data/taxonomy/regulations.json`
- `tests/Feature/Data/TaxonomyDataTest.php`

## Done when

- [x] Eight facet files with nodes in the §9.2 shape (`TAX-2026-R1`)
- [x] Crosswalks: P3 → 8 DPL, P5/P5RA → kokurikuler, RPP/Modul Ajar → RPM, peserta didik → murid
- [x] Catalog and curriculum lists linked by code (`members_from`), not copied
- [x] Facet E core codes and the P4-19 reuse rule written in the README
- [x] Regulation registry with §6.2 fields and relations, codes aligned with `docs/data/` codes; P4-23 entries marked `pending_p4_23` with null `source_file`/`sha256`
- [ ] Validator test (unique codes, parents, facets, strengths, sources, links, sha256): not in this repository since the clean history (D-423); the checks were run by script in RS-61 part b. Follow-up below
- [x] Owner sign-off as Pemilik SIGRAK (D-547): facets A–C #169, facet E #164, facets D, F, G, H #165, registry #170; Tim Validasi SIGRAK re-checks in the console Validator (RS-62)

## Result

326 nodes (A 41, B 43, C 35, D 34, E 83, F 36, G 13, H 41; 12 retired nodes for crosswalks), 44 regulations, 44 relations, all `active` since the owner's sign-off on 2026-12-14 (RS-61 part b). `PERMENDIKBUDRISTEK-17-2021` stays pending; the 12 entries without a copy are never quoted word for word. Conventions and open points: `docs/data/taxonomy/README.md`.

Choices made inside the task (data conventions, no owner decision needed):
- Catalog-backed lists are one node with `members_from`; tags store node code + member code.
- Registry adds `layer`, `year`, `data_files`, `pending_p4_23`; kinds `perka` and `perdirjen`; verification `unverified`.
- Unchecked legal bases are `references`, not `implements` (Kepmendikdasmen 56/2026, Perka BSKAP 047/H/AN/2025).

Open points for Tim Validasi (RS-62): the `approximate` P3 → DPL links (marked "perkiraan"), DPL sub-dimensions, CP element codes, missing articles, Permendikdasmen 11/2025 for `TUGAS-GURU.WALI-KELAS`, a copy of Permendikbudristek 17/2021.

Follow-ups:
- P4-19: build `docs/data/assessment/` on facet E codes (README rule 4); child codes of the `sensitive` domains inherit the flag (D-350).
- A taxonomy validator test (the checks above) in `tests/`, so a later edit cannot break codes, links or hashes.
- Docs consolidation (P4-24): mention `docs/data/taxonomy/` in `docs/final/` data docs and CONTEXT.md.
