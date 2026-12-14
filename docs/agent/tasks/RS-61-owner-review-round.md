# RS-61 — Owner review round

- **Phase:** RS
- **Status:** done (parts a–d; the owner merges the data PRs, D-544)
- **Tier:** per PR (D-542): curriculum data status changes are high (the four P4-22 data PRs too: taxonomy codes and the registry are curriculum data and academic rules); docs-only items are low
- **Owner:** igi/wizardly-bell-1oi60t (part c); part b was igi/focused-babbage-6vswsh
- **Agents and skills:** `sigrak-session`, `sigrak-interview`, `sigrak-data`, `sigrak-review`; `business-analyst` (pre-check, D-447), `qa` and `security` (high-tier PRs)
- **Approver:** owner (`Pemilik SIGRAK`, D-547); Tim Validasi SIGRAK re-checks the data later in the console Validator (RS-62)
- **Approving PR:** one per part; see *Parts*
- **Depends on:** RS-56
- **Can run in parallel with:** RS-73, RS-46, RS-59 (no shared files)
- **Context budget:** large as a whole, so split into parts of under 200K each (D-556). Part a about 150K: two data sets, pre-check already done, the review sheets and two data PRs; heavy checks go to sub-agents.

## Goal

The owner decides every item waiting in `review` (D-547): the data sets move to `active` with their subjects `curated` and the reviewer `Pemilik SIGRAK`; the other items are closed or sent back with the owner's answer.

## Parts

| Part | Items | Status | PRs |
|---|---|---|---|
| a | P2-09 (SD religions, `sigrak-sd-2026-r1-agama.json`), P2-10 (MI, `sigrak-mi-2026-r1.json`) | done | #146 claim, sheets, answers, D-622; #149 P2-09 data; #150 P2-10 data and MI CP |
| b | P4-22 (taxonomy and regulation registry): one data PR per sheet — facets A–C (`P4-22-a`), facet E (`P4-22-e`), facets D, F, G, H (`P4-22-b`), registry (`P4-22-reg`) | done (2026-12-14) | #163 claim and closing (merge last); #169 facets A–C; #164 facet E (merge first of the data PRs); #165 facets D, F, G, H; #170 registry |
| c | RS-15 flags on the other sets (SD general CP and topics, calendars, regulations, catalogs) | done (2026-12-14) | #162 claim and closing (merge last, after #163); #166 regulations; #167 calendars; #168 catalogs and Profil Jenjang; #171 SD general CP and topics |
| d | RS-06, RS-07, RS-09, RS-16, RS-42, RS-55 | done (RS-101, 2026-12-14) | RS-101 PR |

## Read first

- `docs/agent/decisions/process.md`: D-542, D-547; `docs/agent/decisions/domain.md`: D-112, D-113, D-127, D-364, D-447, D-452
- `docs/drafts/data-precheck/religion-mi-cp.md` (D-447 pre-check of both sets; its seven flags are fixed in the data)
- `docs/agent/tasks/P2-09-religion-tp-atp-sd.md`, `docs/agent/tasks/P2-10-mi-tp-atp.md` (open points for the reviewer)

## Output (part a)

- `docs/drafts/owner-review/P2-09.md`, `docs/drafts/owner-review/P2-10.md`: short review sheets in Indonesian for the owner
- Interview answers below; `D-…` entries only where a rule changes
- Data PRs: status `active`, subjects `curated`, `authoring.review` and `curation.reviewed_by` = `Pemilik SIGRAK` with the date

## Done when (part a)

- [x] Review sheets written and the owner's answers recorded (2026-12-13, D-622)
- [x] P2-09 data PR #149: changes applied, qa and security reports in the PR body; owner confirms by merging
- [x] P2-10 data PR #150: same
- [x] P2-09 and P2-10 rows removed from `PROGRESS.md` once approved

## Output (part c)

- `docs/drafts/data-precheck/sd-cp-official-text.md`: D-447 pre-check of `cp-umum-sd-bskap-046-2025.json` (0 high, 0 medium, 4 low)
- Re-checks appended to `docs/drafts/data-precheck/regulations.md`, `calendar.md` and `catalogs-profiles.md`
- One data PR per set: status `active`, review block with `Pemilik SIGRAK` and the date; SD general subjects `curated`
- D-452 rewritten: `outside_cp` content stays, shown to teachers as "Di luar CP" with its reason

## Done when (part c)

- [x] Business-analyst pre-check of the official SD CP file: no high flag, so the set goes `active` without asking the owner again
- [x] #171 SD general CP and topics: `active`, 12 subjects `curated`, 118 `outside_cp` topics unchanged with the label "Di luar CP"
- [x] #166 regulations: the 18 pre-checked extracts `active`; the 5 newer ones and the SMP extract stay `draft`
- [x] #167 calendars: national and Jawa Tengah 2026/2027 `active`
- [x] #168 catalogs (fixes #7, #10, #11) and the SD and MI Profil Jenjang `active`; SMP, MTs and `levels.json` stay `draft` (RS-46)
- [x] qa (and security for high tier) reports in each PR body; findings fixed or listed below as follow-ups

## Interview (part a)

| Round | Question | Answer | Recorded in |
|---|---|---|---|
| 1 | P2-09: approve the five SD religion sets now as `Pemilik SIGRAK`? | Yes, approve now | #149 |
| 1 | P2-09: book page numbers are empty | May stay empty, Tim Validasi fills them later | D-622 |
| 1 | P2-09: Bali-centred Hindu examples | Keep; teachers adapt, Tim Validasi adds other regions later | task file |
| 1 | P2-09: 岳飛 in traditional characters, the rest simplified | Make it 岳飞, then approve. Applied to SIGRAK's own TP text only: the CP and its `cp_text` copies print 岳飛 in the decree and stay as printed (D-452) | #149 |
| 2 | P2-10: approve the five MI sets now (book pages empty, verses and hadiths as themes only, Fikih grades 1–2 Ibadah only)? | Yes, approve now | #150, D-622 |
| 2 | P2-10: order of the short surahs in QH grades 1–4 | Accept the drafted order; Tim Validasi checks it against the BTU later | task file |
| 2 | P2-10: SKI grade 5 fokus "Perjanjian Hudaibiyah" and "Fathu Makkah" | Keep | task file |
| 2 | P2-10: sign off the MI CP (SK Dirjen Pendis 9941/2025) too? | Yes | #150, D-622 |

## Interview (parts b and c, RS-101, 2026-12-14)

| Round | Question | Answer | Recorded in |
|---|---|---|---|
| 3 | P4-22-a: approve facets A–C (119 codes) as `Pemilik SIGRAK`? | Yes; the 2 approximate P3→DPL links stay, marked "perkiraan"; missing articles are filled by Tim Validasi later | data PR (part b) |
| 3 | P4-22-e: approve and lock facet E (83 core codes) so P4-19 can start? | Yes | data PR (part b) |
| 3 | P4-22-b: approve facets D, F, G, H (124 codes)? | Yes; the team fixes the stale `WILAYAH` note in the same PR; Tim Validasi reads 11/2025 for wali kelas later | data PR (part b) |
| 3 | P4-22-reg: the registry (40 regulations, 30 relations) | The team first adds the 4 missing entries (Permendikdasmen 22/2026, SE 1/2026, SE 18/2026, the 2026 SKB on digital technology and AI) and the SMP extract of 13/2025 to `data_files`, then it is `active`; `PERMENDIKBUDRISTEK-17-2021` stays pending; the 12 entries without an official copy keep their labels and are never quoted word for word | data PR (part b) |
| 3 | SD general CP (12 subjects) | Another agent first pre-checks `cp-umum-sd-bskap-046-2025.json` (D-447); with no high flag the set becomes `active` and the 12 subjects `curated` without asking the owner again; a high flag goes back to the owner | data PR (part c) |
| 3 | The 118 topics marked `outside_cp` | Keep them and show the label "Di luar CP" with the reason to teachers (D-452); Tim Validasi decides per topic later | data PR (part c), UI label in the content slice |
| 3 | Regulation extracts, calendars, catalogs and Profil Jenjang | Approve now with the small fixes (#7, #10, #11) in the same PR; the 5 newer regulation extracts stay `draft` until their flags are reviewed | data PR (part c) |
| 3 | KBC off by default for SD religion teachers (D-368) | Keep D-368 | D-368 unchanged |

## Next session

RS-61 is done. The owner merges part b first (#164, #169, #165, #170, then #163), then part c: #166, #167, #168, #171 in any order, and #162 last (it carries #163's task file and PROGRESS edits, so merge #163 before it). The data stays `draft` in the database until staff run the import with `--activate`.

Follow-ups from part c (not yet tasks):

- `docs/final/data-model.md:134`, `docs/pdf/src/data-model.md:136` and `docs/drafts/spensada-mapping.md:34` still say "draft until Tim Validasi signs off"; reword to D-547 and rebuild the PDF.
- Show the "Di luar CP" label and reason to teachers (content slice, P5-04); the app does not read `field_labels` yet, and the label must ship before a published SD version serves these topics.
- SD CP low flag #3: build the phase label from phase and grades in the app.
- KEG-06, KEG-09 and KEG-10 are cross-disciplinary without listed subjects: open point for Tim Validasi (RS-62).
- The test name at `tests/functional/calendar/import.spec.ts:70` still says "Tim Validasi sign-off".
- The 5 newer regulation extracts (RS-55) and the SMP extract (RS-46) stay `draft` until their flags are reviewed.

## Result

Part a: the owner signed off P2-09 (five SD religion sets) and P2-10 (five MI Kemenag sets and the MI CP) on 2026-12-13. Rule recorded as D-622. Data PRs: #149 (SD agama, `active`, PAKR PAKT PAH PAB PAKH `curated`) and #150 (MI, QH AA FIK SKI BAR `curated`, CP verified). qa: approve with notes; security: pass with notes; the notes were fixed in both PRs.

Part b: the owner signed off P4-22 on 2026-12-14 (RS-101 interview). Four data PRs: #169 (facets A–C, 119 nodes, P3→DPL links marked "perkiraan"), #164 (facet E, 83 core codes locked for P4-19), #165 (facets D, F, G, H, 124 nodes, `WILAYAH` note fixed), #170 (registry: 4 new entries and the SMP extract of 13/2025, 44 entries and 44 relations, `PERMENDIKBUDRISTEK-17-2021` pending, no word-for-word quotes from the 12 entries without a copy). Reviews: business-analyst pre-check pass (registry pass with notes), qa approve with notes (the registry finding is fixed), security pass. D-357 is rewritten for the active status. Approving PRs: #164, #165, #169, #170, then #163.

Part c: the owner's RS-101 answers applied on 2026-12-14, reviewer `Pemilik SIGRAK`. The official SD CP file passed the business-analyst pre-check (0 high, 0 medium, 4 low; 3 fixed); the SD general set (#171) is `active` with 12 subjects `curated` and the 118 `outside_cp` topics kept under the label "Di luar CP" (D-452 rewritten). Regulations (#166, 18 extracts), calendars (#167) and catalogs with the SD and MI Profil Jenjang (#168, fixes #7, #10, #11) are `active`. Reviews: business-analyst pre-check and re-checks pass; qa pass with notes on each PR (notes fixed or listed in *Next session*); security pass on #166, #168 and #171. Approving PRs: #166, #167, #168, #171, then #162.
