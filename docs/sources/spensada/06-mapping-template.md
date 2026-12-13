# 06 — Mapping template (filled in by the target repo)

This file is a worksheet for the AI or developer in the target repository.
It lists every Spensada concept and feature once, with an empty column for the
target repo's equivalent. Spensada cannot fill it in, because only the target
repo can see its own model, so it must be completed **there, with that repo's
code and docs open**. Details for each row: `02-features.md` (features) and
`01-domain-concepts.md` (concepts); the original spec IDs point into `docs/`.

## How to fill it in

For each row, set **Fit** to one of:

| Fit | Meaning | What happens next |
|---|---|---|
| `EXISTS` | The target repo already has this with the same meaning. | Use the target's version. Check the Spensada rules in the cited IDs still hold; list gaps in Notes. |
| `EXTEND` | The target has something close, but it lacks rules or fields Spensada needs. | Add only the missing parts to the target's version. Do not build a second copy. |
| `NEW` | Nothing like it exists in the target. | Port from Spensada's spec, using the target's stack, design system and conventions. |
| `CONFLICT` | The target has the same thing with different rules or meaning. | Stop. Write both rules in Notes and ask the owner which one wins. |
| `DROP` | Not needed in the target ecosystem. | Write the reason in Notes. Owner confirms. |

Rules while mapping:

- The target repo's conventions win for **stack, UI design, naming in code, and
  structure**. Spensada's spec wins for **attendance rules** unless the owner
  decides otherwise (`05-decisions-and-open-questions.md`).
- Shared master data (school, school years, classes, students, staff, accounts)
  most likely exists in a school ecosystem already. Map it first: every
  attendance feature depends on it.
- Keep Spensada's IDs (`FS-…`, `BR-…`, `AC-…`) in the target's issues or
  docs so each rule stays traceable to `docs/`.
- Screen text stays Indonesian (users are Indonesian school staff and
  students), unless the target ecosystem decides otherwise.

## A. Core concepts and master data

Fill this part first.

| Spensada concept | Meaning | Spec | Target equivalent | Fit | Notes / gaps / conflicts |
|---|---|---|---|---|---|
| Sekolah (school identity) | Name, address, logo, privacy notice; admin setting | docs/06 §6.1, FS-MD-01 | | | |
| Tahun ajaran, semester | School year with two semesters and their date ranges | docs/06 §6, FS-MD-02 | | | |
| Tingkat | Grade level (7, 8, 9) | docs/06 §6 | | | |
| Rombel ("Kelas" on screen) | Class / homeroom group in a school year | docs/06 §6, FS-MD-03 | | | |
| Wali kelas | Homeroom teacher of a rombel; defines data scope | docs/02 §5, FS-MD-03 | | | |
| Siswa | Student; NISN text 10 digits, numeric internal ID | docs/06 DB-03, FS-MD-04 | | | |
| Masa aktif siswa | Active periods (from–to) of a student | docs/05 BR-KAL-06 | | | |
| Penempatan | Student placement in a rombel with start/end dates | docs/06 §6.7, FS-MD-05 | | | |
| Atribut tambahan siswa | Admin-defined extra student fields | FS-MD-09 | | | |
| Nomor WA orang tua | Parent/guardian WhatsApp number per student | FS-MD-04, docs/05 §11 | | | |
| Foto siswa | Student photo in three sizes | FS-MD-07, FS-MD-08 | | | |
| Akun staf + roles | Staff account; roles admin, guru piket, guru BK, pimpinan, wali kelas (derived) | docs/02, FS-AKN-03 | | | |
| Akun siswa | Student login account (NISN-based) and printed slip | FS-AKN-05 | | | |
| Akun stasiun | Scan-station account, minimal rights, one active login | docs/02 §9, FS-AKN-04 | | | |
| Hak akses (HA-*) and data scope | Permission matrix and which students each role may see | docs/02 §5–§6 | | | |
| Log aktivitas | Activity log for staff/admin actions | docs/06 §12 | | | |
| Log data siswa | Change log of student data | docs/06 §12 | | | |
| Pengaturan | Admin settings (thresholds, delays, texts) | docs/06 §6.1 | | | |

## B. Attendance concepts

| Spensada concept | Meaning | Spec | Target equivalent | Fit | Notes / gaps / conflicts |
|---|---|---|---|---|---|
| Pola mingguan | Weekly pattern of school days and time rules | docs/05 §3–§4 | | | |
| Jadwal khusus | Special schedule for a date range (overrides the pattern) | docs/05 BR-KAL-03 | | | |
| Libur | Holiday for all, one grade, or one rombel | docs/05 BR-KAL-02 | | | |
| Hari sekolah bagi siswa | The 4 conditions for a school day per student | docs/05 BR-KAL-05 | | | |
| Aturan jam | Seven time fields, two scan windows, late cut-off | docs/05 §4 | | | |
| Scan | Immutable scan record from a station, unique ID | docs/05 §5, docs/06 §8 | | | |
| Presensi manual | Manual check-in/out by staff with a reason | docs/05 §7 | | | |
| Koreksi status | Status correction by staff | docs/05 §7 | | | |
| Izin / Sakit / Dispensasi | Leave, sick, official dispensation (request + verification) | docs/05 §8, docs/06 §10 | | | |
| Status harian | Daily status per student; a rebuildable copy | docs/05 §6, docs/06 §11 | | | |
| Antrean hitung ulang | Recalculation queue written in the same transaction | docs/06 §11.4, docs/07 §7 | | | |
| Batas mundur | Backdating limit (today + 7 days) | docs/05 §9 | | | |
| Mode darurat | Emergency mode when no station works | docs/05 §10 | | | |
| Penanda ("Perlu diperiksa") | Flags for staff (e.g. student on leave who scanned) | docs/05 BR-STS-07 | | | |
| Scan bertanda | Scans flagged for review (clock, duplicates, rejects) | docs/05 BR-SCN-07/08, FS-KIO-06 | | | |
| Log perubahan presensi | Attendance change log | docs/06 §12, FS-PRS-11 | | | |

## C. Features

| ID | Feature | Release | Target equivalent | Fit | Notes / gaps / conflicts |
|---|---|---|---|---|---|
| FS-AKN-01 | Login and logout | R1 | | | |
| FS-AKN-02 | Change password | R1 | | | |
| FS-AKN-03 | Staff accounts and roles | R1 | | | |
| FS-AKN-04 | Station accounts | R1 | | | |
| FS-AKN-05 | Student accounts and account slips | R1 | | | |
| FS-MD-01 | School identity | R1 | | | |
| FS-MD-02 | School years and semesters | R1 | | | |
| FS-MD-03 | Classes (rombel) and homeroom teachers | R1 | | | |
| FS-MD-04 | Student data | R1 | | | |
| FS-MD-05 | Student placement in classes | R1 | | | |
| FS-MD-06 | Student import | R1 | | | |
| FS-MD-07 | Single student photo | R1 | | | |
| FS-MD-08 | Bulk student photos | R1 | | | |
| FS-MD-09 | Extra student attributes | R1 | | | |
| FS-KIO-01 | Load kiosk data | R1 | | | |
| FS-KIO-02 | Scan and feedback | R1 | | | |
| FS-KIO-03 | Sync from kiosk | R1 | | | |
| FS-KIO-04 | Server-side sync intake | R1 | | | |
| FS-KIO-05 | Station status | R1 | | | |
| FS-KIO-06 | Review of flagged scans | R1 | | | |
| FS-PRS-01 | Weekly pattern | R1 | | | |
| FS-PRS-02 | Special schedules | R1 | | | |
| FS-PRS-03 | Holidays | R1 | | | |
| FS-PRS-04 | Change today's schedule | R1 | | | |
| FS-PRS-05 | Daily status determination | R1 | | | |
| FS-PRS-06 | Manual attendance | R1 | | | |
| FS-PRS-07 | Status correction | R1 | | | |
| FS-PRS-08 | Emergency mode | R1 | | | |
| FS-PRS-09 | Per-class attendance during emergency | R1 | | | |
| FS-PRS-10 | Backdating limit | R1 | | | |
| FS-PRS-11 | Attendance change log | R1 | | | |
| FS-IZN-01 | Leave/sick request by student | R1 | | | |
| FS-IZN-02 | Leave/sick/dispensation entry by staff | R1 | | | |
| FS-IZN-03 | Bulk dispensation | R1 | | | |
| FS-IZN-04 | Request verification | R1 | | | |
| FS-IZN-05 | Change a decision | R1 | | | |
| FS-IZN-06 | Leave list and attachments | R1 | | | |
| FS-LAP-01 | Today's dashboard | R1 | | | |
| FS-LAP-02 | Class attendance list per date | R1 | | | |
| FS-LAP-03 | Recap per class | R1 | | | |
| FS-LAP-04 | Student attendance history | R1 | | | |
| FS-LAP-05 | Recap export (XLSX, CSV, PDF) | R2 | | | |
| FS-LAP-06 | Attendance flyer (PNG) | R2 | | | |
| FS-WA-01 | WhatsApp notification settings | R2 | | | |
| FS-WA-02 | Message creation and WA outbox | R2 | | | |
| FS-WA-03 | "Not present" / "no check-out" messages and holding | R2 | | | |
| FS-INF-01 | Subjects and lesson timetable (information only) | R3 | | | |
| FS-INF-02 | Announcements | R3 | | | |
| FS-INF-03 | Public page | R3 | | | |
| FS-KRT-01 | Card printing | R3 | | | |

## D. Result summary (fill in last)

| Fit | Count | Items |
|---|---|---|
| EXISTS | | |
| EXTEND | | |
| NEW | | |
| CONFLICT | | |
| DROP | | |

**Conflicts for the owner** (one line each: Spensada rule vs target rule, with IDs):

1.

**Proposed build order in the target repo** (master data first, then
calendar and time rules, then status engine, then kiosk, leave, reports, R2, R3):

1.
