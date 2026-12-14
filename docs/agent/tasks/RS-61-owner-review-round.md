# RS-61 — Owner review round

- **Phase:** RS
- **Status:** in-progress (part a)
- **Tier:** per PR (D-542): curriculum data status changes are high; docs-only items are low
- **Owner:** rs/rs-61a-owner-review (part a)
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
| a | P2-09 (SD religions, `sigrak-sd-2026-r1-agama.json`), P2-10 (MI, `sigrak-mi-2026-r1.json`) | in-progress | #146 claim, sheets, answers, D-622; #149 P2-09 data; #150 P2-10 data and MI CP |
| b | P4-22 (taxonomy and regulation registry) | answered (RS-101, 2026-12-14); data PRs next | sheets `docs/drafts/owner-review/P4-22-*.md` in the RS-101 PR |
| c | RS-15 flags on the other sets (SD general CP and topics, calendars, regulations, catalogs) | answered (RS-101, 2026-12-14); pre-check of the official SD CP file, then data PRs | sheet `docs/drafts/owner-review/RS-15-data.md` in the RS-101 PR |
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
- [ ] P2-09 and P2-10 rows removed from `PROGRESS.md` once approved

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

Parts b and c are answered (interview above, RS-101). Next: part b data PR (taxonomy facets and registry to `active`, reviewer `Pemilik SIGRAK`, the registry additions and the `WILAYAH` note), then part c (D-447 pre-check of the official SD CP file, then one data PR per set). Low or medium tier per data PR with the data pre-check by `business-analyst` (D-447).

Part a is complete once the owner merges, in this order: #146 (D-622), #149, then #150 (rebase it on main and resolve the README conflict: keep both sha rows, list all ten subjects as curated). After #150 merges, remove the P2-09 and P2-10 rows from `PROGRESS.md`. Then start part b (P4-22) in a new session:

```text
Run the sigrak-session skill and take task RS-61 part b (docs/agent/tasks/RS-61-owner-review-round.md): the owner review of P4-22.
Context budget (D-556): stay under 300K; part b only.
Heavy reading and checks go to sub-agents or a workflow that return only conclusions; read files by excerpt.
Open with the owner interview (sigrak-interview) on the open choices for P4-22; record and commit the answers before anything else.
Carry on from "Next session" in the task file; do not re-read what it marks as done.
At about 200K: commit, push, write "Next session" in the task file and give me the starter prompt for the next session.
Reply to me in Indonesian.
```

## Result

Part a: the owner signed off P2-09 (five SD religion sets) and P2-10 (five MI Kemenag sets and the MI CP) on 2026-12-13. Rule recorded as D-622. Data PRs: #149 (SD agama, `active`, PAKR PAKT PAH PAB PAKH `curated`) and #150 (MI, QH AA FIK SKI BAR `curated`, CP verified). qa: approve with notes; security: pass with notes; the notes were fixed in both PRs. Parts b–d are open.
