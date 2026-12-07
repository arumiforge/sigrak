# RS-44 — Owner interview: SIGRAK grows to SMP/MTs; review of Codex deliveries

- **Phase:** R (side task)
- **Status:** done (2026-12-07)
- **Owner:** nty/eloquent-maxwell-otrfxd
- **Depends on:** D-396, D-356, D-456
- **Can run in parallel with:** every other running task (touches `DECISIONS.md`, `CONTEXT.md`, `PROGRESS.md`, `ai/JOBS.md` with line-level edits)

## Goal

1. Interview the owner and record the direction for SMP/MTs, so SIGRAK is no longer planned as SD/MI only: scope and
   order, one system and one database, schema readiness, level-specific features (attendance by QR or face,
   counselling), curriculum data, pricing and marketing.
2. Review the open Codex pull requests against `ai/JOBS.md` and set each job to `fix` (with a fix list) or note it is
   ready to merge.

Out of scope (owner, 2026-12-07): any other work or idea; those go to a new session.

## Read first

- `docs/agent/DECISIONS.md` D-356, D-378, D-396, D-456, D-484, D-211, D-029, D-016, D-382
- `ai/JOBS.md`, `ai/README.md`, `ai/style-guide.md`, the briefs each job names

## Result

**Interview (owner, 2026-12-07) → D-520…D-525.**

| Question | Answer |
|---|---|
| When | In parallel, starting now; every R5 slice for all four levels; one joint launch with SD/MI v1 |
| Order and bound | SMP and MTs together; up to SMP/MTs (no SMA/MA/SMK planned) |
| Schema | Level-neutral now, before production data (D-521, task RS-45) |
| System | One system, one database, one brand; `/smp` and `/mts` pages, no new domain |
| First-release features | Kehadiran QR, Kehadiran per lesson, poin tata tertib, BK, face attendance; open to every level, on by default for SMP/MTs |
| Face attendance | In the first release (the agent proposed deferring it); on-device matching, encrypted embeddings, liveness; DPIA, parental consent per pupil, QR alternative, deletion on leave (D-523) |
| BK access | Guru BK and principal; others only a shared summary; audit log; no pengawas or staff |
| Prices | Same plans; SMP/MTs priced higher; amounts with P5-10 |
| Curriculum data | Agents draft now, D-447 pre-check, Tim Validasi (task RS-46) |
| TKA | SD/MI and SMP/MTs in one add-on |
| Illustrations | Subjects larger: slab sized to the subject, ≥ 55 % (D-525) |
| #101 | Merge now (done) |

New tasks: RS-45 (schema), RS-46 (data), RS-47 (feature designs and DPIA), RS-48 (docs and public pages).

**Codex review (six parallel reviewers, each PR rendered on four backgrounds at 360 and 1280 px, checks and rebuilds run).**

| PR | Job | Verdict |
|---|---|---|
| #101 | J-03 loaders | all six fixes done; merged (merge commit `696537b9`); status `delivered` until Claude installs it |
| #103 | J-04 login | `fix`: larger group, folder/stack overlap, plant shadow, glass size |
| #104 | J-05 empty states | `fix`: larger subjects, buried pencil, pinning pose, doorway, shadows |
| #105 | J-06 share images | `fix`: much larger scenes, held phone, glass, tabs, table bars, Inkscape note |
| #106 | J-07 home | `fix`: wizard hand scale, teacher at the board, wall parts, fuller framing, glass |
| #107 | J-08 heroes | `fix`: doorway, wave, SD teacher placement, MI window seam and mushola, larger scenes |
| #108 | J-10 role sections | `fix`: larger scenes (shared constants), class facing, desks, PKKS desk, office corner, window |
| #109 | J-11 level sections | `fix`: J-10 constants, walls over doors, props in hand, pointing poses |
| #110 | J-12 About/AI sections | `fix`: J-10 constants, phone in use, bookcase, desk props, arm |

Every delivery passed `check_assets.py` and rebuilt byte for byte; author, titles and scope were right. Most PR bodies
said "Nothing." under "Not done or different" although they differed; the fix texts ask for an honest list.

Notes for the next sessions:
- The remote branch `art/codex-20261207-loaders` could not be deleted from the cloud session (proxy refused); the owner
  deletes it on GitHub (D-148).
- Kit limits seen in every review: figures only face the viewer (no back view), and `gelas-teh`, `termos` and the
  phone in the phone pose are oversized. A later kit job (brief 010) can add back-view poses and fix prop sizes.
- Parallel reviewers must create worktrees from the PR's head SHA or `origin/<branch>`, not `FETCH_HEAD` (shared).
