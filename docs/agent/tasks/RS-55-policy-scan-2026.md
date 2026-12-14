# RS-55 — Policy scan 2026: STEM and uncovered Kemendikdasmen/Kemenag policies

- **Phase:** R (side task)
- **Status:** done
- **Owner:** igi/amazing-allen-rveo2n
- **Depends on:** —
- **Can run in parallel with:** RS-45…RS-54 (touches only the files below)

## Goal

Find the Kemendikdasmen and Kemenag (MI/MTs) policies issued or in force from mid-2025 to December 2026 that SIGRAK does not cover yet, with special attention to STEM/STEAM 2026. Record what was actually issued (number, issuer, dates, level, phase, strength per D-353), the affected features and Alur SIGRAK stage (D-528), and owner questions. Scope SD/MI and SMP/MTs only (D-520).

## Read first

- `docs/final/research-digest.md` §16, §17 (D-362)
- `docs/sources/README.md`, `docs/data/regulations/README.md`, `docs/data/taxonomy/regulations.json`
- `docs/drafts/policy-innovation-layers.md` §11
- `docs/sources/Konteks_SIGRAK_untuk_Agen.md` (KSP/KOSP: A1, A5; BOSP terms)
- Skill `sigrak-data`

## Output

- `docs/drafts/policy-scan-2026-12.md` (English): summary, gap table, STEM 2026 section, impact per feature and stage, proposed extracts, owner questions
- New rows in `docs/final/research-digest.md` §17 and new gaps in §16
- If warranted: official PDFs in `docs/sources/` with README rows; `draft` extracts in `docs/data/regulations/` with README rows

## Done when

- [x] Inventory of covered policies built from `docs/sources/`, `docs/data/regulations/` and the registry
- [x] Official channels searched; every finding has issuer, number, type, levels, dates, URL, check date, label, strength, replaces, features, stage, priority
- [x] STEM 2026 recorded as it actually exists (or "belum ditemukan" with places checked); news-only claims labelled "perlu validasi"
- [x] No invented numbers or dates; no product decisions (owner questions only); no programming terms (D-526)
- [x] Digest §16/§17 updated; PROGRESS set to `review` with a handoff note

## Result

- Draft: [`docs/drafts/policy-scan-2026-12.md`](../../drafts/policy-scan-2026-12.md): summary, method and limits, covered inventory, gap tables (16 Kemendikdasmen regulations and decrees, 11 circulars, 9 Kemenag items, 10 programs or plans), STEM 2026 (§5), impact per feature and stage (§6), extracts (§7), corrections (§8), owner questions Q1…Q13 (§9), sources S1…S37 and a "searched but not found" list (§10). All checked 2026-12-08.
- STEM 2026: no Permendikdasmen, Kepmendikdasmen, Kepka or SE; an optional BSKAP guide (23 Sep 2025), the national "STEM 5M" program launched in Kudus (Sep 2026), facilitator training and speeches. CP, structure and JP unchanged (Kepka BKPDM 020/2026 changes religion CP only). Kemenag: talk only.
- `docs/sources/`: ten official copies from www.kemendikdasmen.go.id, none replacing an existing file: the SKB of seven ministers on digital technology and AI (12 Mar 2026) and SE Mendikdasmen 14/2025, 1/2026, 2/2026, 6/2026, 17/2026, 18/2026, 20/2026, 22/2026, each with a README row and SHA-256.
- `docs/data/regulations/`: three draft extracts with pre-check flags (D-447): `digital-ai-guideline-skb-2026.json`, `disaster-learning-se-mendikdasmen-1-2026.json`, `device-limits-se-mendikdasmen-18-2026.json`.
- Digest: §2 rows for 14/2026 (BSANP, not BAN-PDM) and 23/2026 corrected, §6 AKMI row updated (stopped in 2025), seven new §16 gaps, §17 row.
- Not reached from the work environment: jdih.kemendikdasmen.go.id, peraturan.go.id, kurikulum, pusmendik, repositori, jdih.kemenag.go.id, pendis.kemenag.go.id; so 22/2026, 21/2026, 12/2026, 20/2026, 28/2026, the STEM guide and Kemenag decrees stay mirror or secondary (Q13).
- No registry entries added (Q12) and no decisions recorded.
- 2026-12-14 (RS-101): Q13 answered: the owner downloads the official PDFs of 28/2026, Kepmendikdasmen 198/2026 and 63/2026, the STEM guide and the BSKAP disaster juknis from an Indonesian connection (task RS-102); until then those items stay mirror or secondary. Approving PR: RS-101's PR.
