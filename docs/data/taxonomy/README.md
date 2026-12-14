# SIGRAK master taxonomy and regulation registry

Seed data for the master taxonomy (D-357) and the regulation registry (D-354), task P4-22. Shape and reasons: [`docs/drafts/policy-innovation-layers.md`](../../drafts/policy-innovation-layers.md) §2.1, §6, §9. Each file's `meta.status` and `meta.review` say whether it is signed off: Pemilik SIGRAK signs off a file as `active` (D-547), and Tim Validasi SIGRAK re-checks it later in the console Validator (RS-62, D-112). Version: `TAX-2026-R1`.

## Files

| File | Facet | Holds | Nodes |
|---|---|---|---|
| `facet-a-policy.json` | A Kebijakan | Layers L0–L6, rule strengths (`force`, D-353), regulation kinds, the eight Standar Nasional Pendidikan | 41 |
| `facet-b-curriculum-structure.json` | B Struktur kurikulum | Level, phase, grade, semester, learning type, kokurikuler forms, subject kinds; links to subjects, CP, topics, TP, ATP, fokus, kokurikuler themes and activities, ekstrakurikuler | 43 |
| `facet-c-profile-character.json` | C Profil dan karakter | 8 DPL, Panca Cinta, KBC nilai dasar and levels, safe school culture; link to 7 KAIH | 35 |
| `facet-d-learning.json` | D Pembelajaran | Deep-learning principles, experiences, framework; practices, modes, media (open) | 34 |
| `facet-e-assessment.json` | E Asesmen | Core codes for Peta Asesmen: types, functions, purposes, domains, techniques, instruments, responses, KKTP, score processing, analysis, follow-up; TKA result levels (D-371); link to assessment kinds | 83 |
| `facet-f-content.json` | F Konten | Content types, LKPD Wave 1 patterns, Game kelas templates; links to item types and difficulty | 36 |
| `facet-g-context.json` | G Konteks | Region levels, muatan lokal, local languages, Konteks Daerah kinds, regional calendar | 13 |
| `facet-h-administration.json` | H Administrasi | School roles, teacher duties, staff roles, people (murid), school documents, supervision instruments; link to Berkas Administrasi | 41 |
| `regulations.json` | — | `regulations` (44) and `regulation_relations` (44) | — |

Structure was checked by a data test in the removed first build; the new app gets a Japa data test that runs in CI (D-388).

## Node shape

Each facet file has a `meta` block and `nodes`. A node follows §9.2:

| Key | Meaning |
|---|---|
| `code` | Stable code, uppercase ASCII, parts joined by `.` or `-` (`DPL.03`, `ASES-TUJUAN.DIAGNOSTIK`). Never reused or changed; labels may change |
| `facet` | `A`…`H`, the same as the file |
| `label_id` | Indonesian label people see |
| `parent` | Code of the parent node in the same facet, or `null` for a top-level list |
| `level_scope` | `sd`, `mi`, or `both` |
| `force` | Strength of the rule behind the concept, one of the `FORCE` keys in facet A (D-353). SIGRAK's own lists are `free` |
| `source_ref` | `{regulation, article, pages, note?, also?}` with a code from `regulations.json`, or `{source: "sigrak", decision, note?, also?}`. An `also` entry names a `regulation`, or a `source_file` in `docs/sources/` that is not a regulation (an owner sample), with `pages` or `decision` |
| `status` | `draft` until signed off, then `active` (D-547) |
| `since` / `retired_in` | Taxonomy version that added or retired the node |
| `crosswalk` | Older concepts this node replaces: `{from, type, note?}`, type `renamed`, `approximate`, `replaced`, `merged`, or `split` |

Optional keys: `vocabulary` (`closed` or `open`, required on every active top-level node), `key` (English snake_case value code reads), `members_from` (see below), `data_files`, `maps_to` and `links_to` (another node code), `note`, and a few facet-specific values (`grades`, `app_behaviour`, `category`, `feeds_report`, `sensitive`, `wave`, `build_status`, `ministry`, and `jp_limits` on `MULOK`: JP a year per level, `max` for SD, `min` and `max` for MI, with `_grade_6` variants).

## Rules

1. **Closed and open lists.** `closed` where a rule fixes the list (8 DPL, phases, principles); `open` where schools may add local items. A school item will be stored with `scope: school` and a code under the open list's code; it never changes the national list.
2. **Old terms are retired nodes.** Profil Pelajar Pancasila (`P3`, `P3.*`), `P5`, `P5RA`, `RPP`, `MODUL-AJAR`, and `PESERTA-DIDIK` are nodes with `retired_in: TAX-2026-R1`, kept only so older documents and guides can be read. A node whose `retired_in` equals its `since` was never offered for tagging. The current node points to them in `crosswalk`: P3 → 8 DPL, P5/P5RA → kokurikuler (`JENIS-PEMBELAJARAN.KOK`), RPP/Modul Ajar → RPM (`KONTEN.RPM`), peserta didik → murid (`PIHAK.MURID`). Two DPL links (`approximate`) are SIGRAK's reading, not an official mapping.
3. **Link, never copy.** Lists that already live in `docs/data/catalogs/` (D-367) or `docs/data/curriculum/` get one taxonomy node with `members_from: {files, path, code_field}`. Their items keep their own codes (`SIGRAK-KAT-KOK-KAIH-01`, `PP`, `SIGRAK-SD-2026-R1-PP-K1-01-TP01`); a tag stores the node code and the member code. Path syntax: `a[]` iterates a list, `a[key=value]` iterates a filtered list. Catalog lists without codes (`movement_forms_7kaih`, `outputs`, ekstrakurikuler `formats` and `days`) are not linked yet.
4. **Facet E is the core of Peta Asesmen.** P4-19 builds `docs/data/assessment/` (D-344) on these codes and does not redefine them: `ASES-TUJUAN.*` for `purposes.json`, `ASES-TEKNIK.*`, `ASES-INSTRUMEN.*`, `ASES-RESPONS.*` and `MEDIA.*` (facet D) for `methods.json`, `ASES-SKOR.*` for `scoring.json`, `ASES-TL.*` for `uses.json`, and `ASES-RANAH.*` as the top of `domains.json`. Subdomains and indicators are children with dotted codes (`ASES-RANAH.LIT.BACA`, then `ASES-RANAH.LIT.BACA.EVAL`). P4-19 may add new core codes here; it never renames one. `sensitive: true` domains follow D-350.
5. **New codes** take the parent's code plus a new part. The rule is for codes added from now on: some seed codes do not extend their parent's code (for example `KELAS.1` under `FASE.A`, `KOK-BENTUK`, `TOPIK`, `FOKUS`, `WILAYAH.KABKOTA`, `JENIS-MAPEL.KOKURIKULER` under `JENIS-MAPEL.PILIHAN`) and keep it, because codes never change. A retired code keeps its node with `retired_in` set.
6. **Subject kinds and KKA (D-452, supersedes D-208).** Koding dan Kecerdasan Artifisial is the optional subject (`JENIS-MAPEL.PILIHAN`) of grades 5–6 (Permendikdasmen 13/2025 Lampiran II Tabel 4–5: 72 and 64 JP a year). A school that offers it runs it as a regular subject or through kokurikuler; `JENIS-MAPEL.KOKURIKULER` (code kept, now a child of `JENIS-MAPEL.PILIHAN`, force `school_discretion`) is that second choice, set per school. Both are `school_discretion`, so the app never requires KKA.
7. **Supervision.** `SUPERVISI.OBSERVASI` and `SUPERVISI.PASCA-OBSERVASI` follow Perdirjen GTK 7607/2023. The two telaah instruments (`SUPERVISI.TELAAH-ADMINISTRASI`, `SUPERVISI.TELAAH-PERENCANAAN`) are optional SIGRAK instruments (`school_discretion`, D-452), sourced to the owner's regional sample and SIGRAK's own set; 7607 has no telaah instrument.

## Regulation registry

`regulations.json` follows §6.2. Each entry: `code`, `kind`, `number`, `title`, `issuer`, `ministry`, `issued_on`, `promulgated_on`, `effective_on`, `status` (`in_force`, `amended`, `revoked`, `draft`), `source_file` + `sha256`, `source_url`, `verification`, `notes`. Additions to §6.2:

- `layer` (`L0`…`L3`, §2), `year`, `data_files` (the extracts in `docs/data/` that read this source), `pending_p4_23` (true while the copy is being fetched by P4-23).
- `kind` adds `perka` (Peraturan Kepala badan) and `perdirjen` (Peraturan Dirjen) to the §6.2 list; the full list is `REGKIND` in facet A.
- `verification` adds `unverified` (no usable copy read yet), as in the research digest; `official_copy` = read in the official text, `mirror` = read on a mirror, `secondary` = news or summaries only. An entry with no copy in `docs/sources/` (`source_file` null, 12 entries) keeps its label and is never quoted word for word until the official copy is read (owner sign-off, RS-61).

Codes: `<KIND-OR-ISSUER>-<NUMBER>-<YEAR>` in uppercase, `/` and `.` become `-`: `PERMENDIKDASMEN-13-2025`, `PERMENDIKBUDRISTEK-12-2024`, `KEPMENDIKDASMEN-126-P-2025`, `KMA-512-2026`, `SK-DIRJEN-PENDIS-9941-2025`. Decrees of an agency head keep the short form already used in the curriculum and TKA data: `BKPDM-020-2026`, `BSKAP-046-H-KR-2025`, `PERKA-047-H-AN-2025`. Circulars take `SE-` and the issuer: `SE-MENDIKDASMEN-1-2026`. Guides without a number keep the code of their extract (`PANDUAN-KOKURIKULER-BSKAP-2025`), and so does the 2026 joint decree of seven ministers, which carries seven numbers (`SKB-TEKNOLOGI-DIGITAL-KA-2026`, kind `other`). The rule-set codes of `curriculum_versions` (`STRUKTUR-SD-PERMENDIKDASMEN-13-2025`) name a rule set, not a regulation.

`regulation_relations`: `{from, to, type, articles, note}` with type `amends`, `revokes`, `implements`, or `references`. Where the legal basis is not yet checked, the relation is `references` with a note. A circular's legal basis (Mengingat) is `references` too, since a circular gives guidance and implements no article.

`pending_p4_23: true` marks a regulation whose PDF is not yet in `docs/sources/` (`source_file` and `sha256` null). P4-23 filled six such entries and P4-32 the last four (Permendikdasmen 1/2026 and 9/2026, Kepmendikdasmen 17/2026, base Permendikbudristek 12/2024). RS-17 added one pending entry, the base Asesmen Nasional regulation `PERMENDIKBUDRISTEK-17-2021` (amended by 9/2026), so it is the only `true` entry and stays unverified until Tim Validasi reads the official copy. Every non-null `sha256` must match its file; the Japa data test that will check this in CI is not built yet (D-388), so the D-447 pre-check and the registry PR check it by hand.

Only regulations that SIGRAK data cites, or that amend or implement a cited one, are entries. Older regulations named in `notes` only as revoked by a registered one (Permendikbudristek 5/2022, 8/2024 and 47/2023, Permendikbud 79/2014, Permendiknas 3/2008, Kepka BSKAP 32/H/KR/2024, KMA 890/2019) are not registered, nor are laws named only in a registered circular's legal basis (for example PP 17/2010, UU 35/2014); Permendikbudristek 16/2022 and 46/2023 are, because older documents cite them.

## Open points for Tim Validasi

- P3 → DPL: `P3.BERKEBINEKAAN-GLOBAL` → `DPL.02` and `P3.BERGOTONG-ROYONG` → `DPL.05` are marked `approximate` ("perkiraan", SIGRAK's reading, not an official mapping). The owner accepted them as is on 2026-12-14 (D-547); Tim Validasi re-checks.
- DPL sub-dimensions are not seeded; no repo source lists them (check Permendikdasmen 10/2025 after P4-23). The owner accepted this as is on 2026-12-14 by approving review sheet `docs/drafts/owner-review/P4-22-a.md`, sheet item 2 (D-547); Tim Validasi re-checks.
- CP elements are free text in the curriculum files (`topics[].element`); element codes are still to be designed.
- Articles are missing where only a mirror or summary was read (`article: null`).
- Region codes (`WILAYAH`) come from the national region set in `docs/data/wilayah/` (Kemendagri codes, D-492), with SIGRAK's own fields in `docs/data/regions/`; that set is checked against a community transcription of the decree, not the official annex.
