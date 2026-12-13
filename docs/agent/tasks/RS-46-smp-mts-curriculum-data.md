# RS-46 — SMP/MTs curriculum data (draft)

- **Phase:** R (side task)
- **Status:** in-progress (part a)
- **Tier:** high (curriculum data, D-542)
- **Owner:** rs/rs-46-smp-mts-curriculum-data
- **Agents and skills:** orchestrator, business-analyst (extraction and D-447 pre-check), qa (review); skills `sigrak-session`, `sigrak-interview`, `sigrak-data`, `sigrak-review` (D-540)
- **Approver:** owner for the profiles; Tim Validasi SIGRAK for curriculum data (D-541, D-547)
- **Approving PR:** — (one PR per part; part a: this claim PR)
- **Depends on:** RS-45 (done, #141), D-520, D-524, D-618, D-619
- **Can run in parallel with:** RS-73 part d (#143; no shared files, `app/configuration` untouched)
- **Context budget:** large overall, so split into parts a–d (D-556); each part medium (100–200K) with extraction and checks in sub-agents

## Goal

Draft SMP/MTs curriculum data from official sources so SMP/MTs can be built in the R5 slices: Profil Jenjang, CP phase D, structure and JP, TP/ATP, MTs Kemenag subjects, TKA SMP framework, then the D-447 pre-check. `offered` for smp/mts stays false (D-619).

## Interview answers

| Round | Question | Answer | Decision |
|---|---|---|---|
| 1 | Sources for SMP CP phase D and structure | Same as SD: BSKAP 046/H/KR/2025, BKPDM 020/2026, Permendikdasmen 13/2025 Tabel 6–7 | D-620 |
| 1 | Sources for MTs | Same as MI: SK Dirjen 9941/2025, KMA 450/2024 as amended by KMA 1503/2025; general subjects borrow SMP | D-620 |
| 1 | Which part first | a, then b, c, d | D-620 |
| 1 | Profil Jenjang defaults | Agent's proposal (Wali kelas, e-Rapor SMP / RDM, AN+TKA, AKMI MTs to_verify, KBC for MTs, D-522 features on) | D-621 |

## Parts

| Part | Scope | Status |
|---|---|---|
| a | `docs/data/profiles/smp.json`, `mts.json`; CP phase D (general, religion SMP, PAI/Arabic MTs); SMP structure and JP; MTs allocation from KMA 1503 | in-progress |
| b | TP/ATP `SIGRAK-SMP-2026-R1`, `SIGRAK-MTS-2026-R1` | todo |
| c | MTs Kemenag subjects in `subjects.json`; `docs/data/tka/kerangka-tka-smp.json` (Perka BSKAP 047/H/AN/2025) | todo |
| d | D-447 pre-check of parts a–c (business-analyst), flags in `docs/drafts/data-precheck/` | todo |

## Read first

- `docs/agent/decisions/domain.md`: D-520…D-524, D-447, D-452, D-618, D-620, D-621; `product.md`: D-469, D-619
- `.claude/skills/sigrak-data/SKILL.md`
- Shapes to mirror: `docs/data/profiles/sd.json`, `mi.json`; `docs/data/curriculum/cp-umum-sd-bskap-046-2025.json`; `docs/data/regulations/curriculum-structure-permendikdasmen-13-2025.json`; `docs/data/curriculum/mi-allocation-kma-1503-2025.json`

## Output (part a)

- `docs/data/profiles/smp.json`, `docs/data/profiles/mts.json`, `docs/data/profiles/README.md` (rows)
- `docs/data/curriculum/cp-umum-smp-bskap-046-2025.json`, `cp-pendidikan-agama-smp-bkpdm-020-2026.json`, `cp-pai-bahasa-arab-mts-sk-dirjen-9941-2025.json`, `mts-allocation-kma-1503-2025.json`, `README.md` (rows)
- `docs/data/regulations/curriculum-structure-smp-permendikdasmen-13-2025.json`

## Done when (part a)

- [ ] Every file has a source block (title, section, pages, SHA-256 of the source PDF) and `status: draft`
- [ ] Profiles validate against the `sd.json`/`mi.json` shape and the app's profile loader tests still pass
- [ ] qa review in the PR body; data waits for part d before leaving `draft`

## Result

—
