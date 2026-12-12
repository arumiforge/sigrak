# 04 — Implementation status, portable logic, and lessons learned

What Spensada has actually built (as of 2026-12-08, `main` after PR #24), what exists only as specification, and which built behaviour is worth re-implementing in the new stack as algorithms. Phase and step IDs (`FASE-NN`, `L<NN>-<MM>`) come from docs/14 and docs/15; feature and AC IDs from docs/04. Test names are cited as "Spensada reference:" so a reader can open the original test and see the exact cases.

Status words used below: **Built** (merged to `main`, tested), **Partly built**, **Specified only** (docs exist, no code).

---

## 1. Summary per phase

Test counts are the totals reported in each phase PR: "server" = server-side test suite (data-provider cases counted separately), "browser" = tests of the shared browser modules. Spensada implementation note: they ran in a cloud sandbox with an older database version (MySQL 8.0) than the target, not on the production stack (see §5).

| Phase (docs/15) | Goal | Features | Status | Tests at merge |
|---|---|---|---|---|
| FASE-00 Fondasi | Project skeleton, config, time zone, locks, transactions, rights map, error pages, shared formatter, test tooling | — (foundation) | Built: L00-01 to L00-09 (PR #17, follow-up #18) | 192 server, 90 browser |
| FASE-01 Akun dan akses | Login, password, staff accounts, activity log, system check, panel menu, kiosk prototype | FS-AKN-01 (station part waits for FASE-06), FS-AKN-02, FS-AKN-03 | Built: L01-01 to L01-08 (PR #19, #20, #21). **L01-09 kiosk prototype not done** (owner deferred until school hardware is available) | 300 (301 after #21) server, 90 browser |
| FASE-02 Sekolah dan siswa | School identity, school years, classes and homeroom teachers, students, placement, extra attributes, student accounts and slips, portal frame | FS-MD-01–05 (no placement import), FS-MD-09, FS-AKN-05 | Built: L02-01 to L02-09 (PR #22) | 433 server, 93 browser |
| FASE-03 Import dan foto | Student import, placement import, single and bulk photos, volume test | FS-MD-06, FS-MD-07, FS-MD-08, FS-MD-05 item 6 | **Partly built**: L03-01 (spreadsheet reader/writer, temporary folders, photo pipeline, volume-file generator; PR #23) and L03-04 (single photo, photo serving; PR #24). Not built: L03-02 import siswa, L03-03 import penempatan, L03-05 foto massal, L03-06 volume test | 477 server, 93 browser |
| FASE-04 Kalender dan aturan jam | Weekly pattern, special schedules, holidays, backdating limit, recount queue and attendance log tables | FS-PRS-01, 02, 03, 10 | Specified only | — |
| FASE-05 Mesin status dan presensi staf | Daily status engine, recount, manual attendance, corrections, today's schedule, emergency mode, attendance change log | FS-PRS-04–09, FS-PRS-11 | Specified only | — |
| FASE-06 Kiosk dan sinkron | Station accounts, offline kiosk, sync, station status, flagged scans | FS-AKN-04, FS-KIO-01–06 | Specified only | — |
| FASE-07 Izin, sakit, dispensasi | Student requests, staff entry, bulk dispensation, verification, decision changes, attachments | FS-IZN-01–06 | Specified only | — |
| FASE-08 Dashboard dan laporan | Today dashboard, class attendance list, class recap, student history | FS-LAP-01–04 | Specified only | — |
| FASE-09 Kesiapan production | Full security test, load test, user guides, production server | — | Specified only (hosting-specific parts do not carry over) | — |
| R2, R3 | Exports, flyer, WhatsApp; schedules, announcements, public page, card printing | FS-LAP-05, 06, FS-WA-01–03; FS-INF-01–03, FS-KRT-01 | Skeleton only in docs/04 §11 (details to be written before each release, docs/14 §14) | — |

In feature terms: 11 of the 41 R1 features in docs/04 §3 have code (FS-AKN-01 and FS-MD-05 only partly). None of the attendance core (status engine, kiosk, leave, reports) exists as code.

---

## 2. Built features

For each: what works, which acceptance criteria (AC) are covered by automated tests, and deviations or owner decisions made during implementation.

### 2.1 Foundation (FASE-00)

- Everything runs in WIB (`Asia/Jakarta`, UTC+7) for app, database session and display (docs/05 BR-JAM-12, docs/07 ARS-44).
- One shared formatter for user-facing dates, times, numbers, money, percentages and WA numbers, mirrored in a browser module; both run the same JSON case file (docs/08 UI-53–UI-55, D-09). Details in §3.1.
- Rights map keyed by `HA-*` IDs with a scope per role, checked on every request; a test asserts every route has an access test and every controller method declares its right (docs/07 ARS-15, docs/12 SEC-81).
- Named locks (prefixed with the database name), one-transaction-per-action helper with one retry on deadlock, error pages with an 8-character report code, request IDs in logs (docs/07 ARS-42, ARS-43, docs/11 GAL-13).
- Owner answers recorded after PR #17: seed school name `SMP 1 DAWE` and address (docs/06 §6.1, D-07); status code `belum` for "Belum hadir" (docs/08 §4.2); a database below the target version stays a hard failure in the system check.

Spensada reference: reference/tests/unit/FormatHelperTest.php, reference/tests/unit/FormatCasesTest.php, reference/tests/js/format.test.js, reference/tests/kasus/format.json, reference/tests/unit/HakAksesTest.php, reference/tests/unit/RouteAccessTest.php, reference/tests/unit/HakAttributeTest.php, reference/tests/database/NamedLockTest.php, reference/tests/database/TransactionTest.php, reference/tests/unit/ErrorPageTest.php

### 2.2 Login, logout, sessions (FS-AKN-01)

- One login form for all account types; identity is username (staff, station) or NISN (student) (docs/02 §2).
- Per-identity and per-IP failure limits, generic failure message, lock messages with retry time, sessions with idle and absolute limits, return to the requested page after login, forced password change before anything else (docs/12 SEC-01, SEC-08–SEC-12, docs/09 RT-18).
- AC covered: AC-AKN-01-01 to AC-AKN-01-08 for staff and students. AC-AKN-01-05 (area separation) is complete only for staff and students; the station part waits for FASE-06 (docs/15 §2.2).
- A student account in state `belum_aktif` (not yet active) that already has a slip password may log in; its first password change activates it (docs/02 §7.2).

Spensada reference: reference/tests/database/LoginTest.php, reference/tests/database/LoginSiswaTest.php, reference/tests/unit/LoginPageTest.php, reference/tests/unit/FiltersTest.php

### 2.3 Change password (FS-AKN-02)

- Rules and order in §3.2. Wrong old password counts as a failed login; five wrong old passwords end the session; a correct one resets the count. Other sessions of the account end, the current one continues (docs/12 SEC-06, docs/07 ARS-47).
- AC covered: AC-AKN-02-01 to AC-AKN-02-05.
- Deviation, now synced into docs: the username/NISN check runs **before** the common-password check, because AC-AKN-02-05 expects `zebra0012345678` to be refused for containing the NISN, while "zebra" is itself a common password. Owner confirmed; docs/12 SEC-03 and docs/11 VAL-21 updated (PR #21).
- Added in FASE-02: students may not use their birth date in the password (docs/12 SEC-03 item 5).

Spensada reference: reference/tests/unit/AturanPasswordTest.php, reference/tests/database/GantiPasswordTest.php

### 2.4 Staff accounts and roles (FS-AKN-03), first admin

- List, add (random password shown once), edit name/username/roles with version check, deactivate/activate, reset password (shown once), unlock login. "Kelas yang diampu" (classes led as homeroom teacher) shown on the account (added in FASE-02).
- Guards: at least one active admin always remains; an admin cannot remove their own Admin role or deactivate their own account (docs/02 §4 item 6, docs/12 SEC-27). New message confirmed by the owner: "Anda tidak dapat mencabut role Admin dari akun sendiri." (docs/11 §5.1).
- First admin and admin recovery are command-line only; refused while an active admin exists; password printed once; actor empty in the log (docs/07 ARS-49).
- AC covered: AC-AKN-03-01 to AC-AKN-03-05. AC-AKN-03-06 (combined rights of guru piket + wali kelas) is covered only at unit level by the rights service; the manual-attendance page it describes does not exist yet.

Spensada reference: reference/tests/database/AkunStafTest.php, reference/tests/database/AdminAwalTest.php, reference/tests/unit/HakAksesTest.php (testRolesAreCombined)

### 2.5 Activity log and system check

- Activity log page for admin only, with quick filters by kind and date range; entries never contain passwords, PINs, tokens, hashes or file contents (docs/12 SEC-57, SEC-59, SEC-62, `HA-AKN-08`).
- System check page and command for admin (`HA-AKN-07`); cron, recount-queue and status-start items show "belum tersedia" until FASE-05 (docs/15 L05-12).

Spensada reference: reference/tests/database/LogAktivitasPageTest.php, reference/tests/database/SistemPageTest.php, reference/tests/database/PemeriksaanSistemTest.php

### 2.6 School identity and logo (FS-MD-01)

- Official name, address, logo and privacy notice are admin settings; empty logo means the bundled school emblem; logo URL carries a version parameter that changes on each upload (docs/06 §6.1, docs/09 §13).
- AC covered: AC-MD-01-01, AC-MD-01-02. An invalid logo is refused while the other fields still save (FS-MD-01 E2).
- Owner decision during implementation: new setting "Pemberitahuan privasi" (privacy notice) shown on the login page and the portal account page, with a default text drafted by Claude at the owner's request (docs/06 §6.1, docs/12 SEC-68). The 2,000-character limit was Claude's choice (open, §6).

Spensada reference: reference/tests/database/SekolahTest.php, reference/tests/unit/BerkasTest.php

### 2.7 School years and semesters (FS-MD-02)

- Create a year with both semesters, edit with version check, activate (exactly one active), delete only without classes. A semester-date change that removes dates first shows the affected ranges and asks for confirmation (docs/09 RT-07).
- AC covered: AC-MD-02-01, AC-MD-02-03. AC-MD-02-02 ("outside a semester is not a school day") needs the calendar (FASE-04) and is not tested.
- The recount/log hook for removed or added semester dates is a marked placeholder; it is wired in L04-02.

Spensada reference: reference/tests/database/TahunAjaranTest.php, reference/tests/database/MasterDataDasarTest.php

### 2.8 Classes and homeroom teachers (FS-MD-03)

- Rombel (class/homeroom group; screen label "Kelas") per school year with grade (`tingkat`) and one wali kelas (homeroom teacher). Grade is locked once the class has a placement. Delete only if the class never had a placement (docs/06 §6.4).
- The wali kelas role is derived from the assignment in the active school year on every request, never stored on the account, so a reassignment moves rights immediately (docs/02 §4 item 2).
- AC covered: AC-MD-03-01, AC-MD-03-02.
- Found during implementation (open, §6): a class that ever had a wali kelas cannot be deleted, because the activity-log row `wali_kelas_diubah` references it and foreign keys are RESTRICT (docs/06 DB-08).

Spensada reference: reference/tests/database/RombelTest.php

### 2.9 Extra student attributes (FS-MD-09)

- Admin-defined attributes of type text, number, date or choice; required flag; order; hide/show; delete only when no student has a value. Never used by attendance, recaps or report filters (FS-MD-09 item 6).
- AC covered: AC-MD-09-01, AC-MD-09-02. AC-MD-09-03 (validation during import) waits for import siswa.

Spensada reference: reference/tests/database/AtributSiswaTest.php

### 2.10 Student data (FS-MD-04) and student data log

- List with filters (status, class, without WA, without photo, without class), search, profile, add (creates active period + placement + `belum_aktif` account with username = NISN), edit (a new NISN also becomes the username), WA number page, deactivate and reactivate through active periods; every change writes the student data log in the same transaction (docs/06 §6.5–§6.7, §12.2).
- AC covered: AC-MD-04-01 to AC-MD-04-07 (AC-MD-04-06 via the portal account page). Kiosk-side parts of FS-MD-04 wait for FASE-06.
- Student log page (`HA-MD-10`) built.

Spensada reference: reference/tests/database/SiswaTest.php, reference/tests/database/SiswaWaTest.php, reference/tests/database/PortalTest.php, reference/tests/database/LogDataSiswaPageTest.php, reference/tests/js/cari-siswa.test.js

### 2.11 Placement (FS-MD-05 without import)

- Move one student from a date; per-class move from a source class to a target class with a check page; promotion into a new school year.
- AC covered: AC-MD-05-01 to AC-MD-05-03. AC-MD-05-04 (placement import) not built.

Spensada reference: reference/tests/database/PenempatanTest.php

### 2.12 Student accounts and slips (FS-AKN-05), portal frame

- Per-class account list; slips only for chosen `belum_aktif` accounts; reprinting invalidates the old slip; reset password (refused for deactivated accounts) and unlock by admin or the class's wali kelas; portal frame with temporary home "Halaman ini sedang disiapkan." and an account page.
- AC covered: AC-AKN-05-01 to AC-AKN-05-06; AC-AKN-01-* and AC-AKN-02-* repeated for students.
- Print layout of 8 slips per A4 page was checked only as a browser PDF; printing on the school printer is still pending (owner check).

Spensada reference: reference/tests/database/AkunSiswaTest.php, reference/tests/database/LoginSiswaTest.php, reference/tests/database/PortalTest.php

### 2.13 Single student photo and file serving (FS-MD-07), import groundwork (L03-01)

- Admin and the class's wali kelas upload or replace one photo with preview; staff without `HA-MD-07` see but cannot change; photos served through access-checked routes; list, search and profile show the small photo.
- AC covered: AC-MD-07-01, AC-MD-07-02; dangerous-file cases of docs/12 SEC-81 (server script renamed `.png`/`.jpg`, SVG, damaged JPEG, over 10 MB).
- Groundwork for import and bulk photos exists (spreadsheet reader/writer, temporary folders), but no import page, template, preview or confirmation is built.
- Open (§6): success messages "Foto {nama} sudah disimpan." / "Foto {nama} sudah diganti." are not in docs/11.

Spensada reference: reference/tests/database/SiswaFotoTest.php, reference/tests/unit/FotoOrientasiTest.php, reference/tests/unit/BerkasTest.php, reference/tests/unit/TabelTest.php, reference/tests/unit/BerkasSementaraTest.php

---

## 3. Portable logic worth re-implementing

Stack-neutral descriptions of behaviour the tests pin down. Each was checked against the code and tests on 2026-12-12. Rule sources are cited; where the code chose something the docs leave open, it is marked "implementation choice".

### 3.1 Indonesian locale formatting (docs/08 UI-53–UI-55, docs/13 IE-04, D-09)

| Function | Output | Rules pinned by tests |
|---|---|---|
| date, long | `13 Oktober 2026` | Input may be a timestamp, an instant with offset, or a local string; strings without offset are read as WIB; output always in WIB, so `2026-10-12T17:00:00Z` is `13 Oktober 2026`. |
| date, full | `Selasa, 13 Oktober 2026` | Indonesian day names Senin…Minggu. |
| date, short / day | `13 Okt 2026` / `13 Okt` | Month abbreviations Jan, Feb, Mar, Apr, Mei, Jun, Jul, Agu, Sep, Okt, Nov, Des. |
| date, numeric | `05/08/2026` | `dd/mm/yyyy`, zero-padded. |
| time | `07.32`, with seconds `07.32.05` | 24-hour, dot separator. |
| datetime | `13 Okt 2026, 07.32` | short date + comma + time. |
| number | `1.234.567`, `12,5` | Dot thousands, comma decimals; `-0.4` → `0` (never `-0`); `1.005` with 2 decimals → `1,01`. |
| money | `Rp 1.250.000`, `-Rp 1.250.000` | `Rp` + one space; `-0.4` → `Rp 0` (never `-Rp 0`). |
| percent | `88%` | Whole number, exact half rounds up; `-87.5` → `-88%`; `-0.4` → `0%`. |
| WA number | `0812-3456-7890` | Stored `62…`; shown with leading `0`, hyphen after the 4th and 8th digit. |
| any | `''` | Empty or null input returns an empty string; an unknown style or unparsable date is an error. |

Algorithm that matters: **before any rounding, round the value to 15 significant digits**, then apply half-up rounding. `23 / 40 × 100` is `57.49999999999999` in binary floating point and must display as `58%`; `27.500000000000004` must display `28%`. Server and browser must produce identical output, so keep one shared JSON case file and run it in both test suites (docs/07 ARS-59).

Spensada reference: reference/tests/kasus/format.json, reference/tests/unit/FormatCasesTest.php, reference/tests/js/format.test.js, reference/tests/unit/FormatHelperTest.php

### 3.2 Password rules (docs/12 SEC-02–SEC-06, docs/11 VAL-21, AC-AKN-02-*)

Check in this order; report only the first failing rule, using the docs/11 VAL-21 message:

1. Length < 8 characters → "Password paling sedikit 8 karakter."
2. Length > 64 characters → "Password paling panjang 64 karakter."
3. More than 72 bytes (hash-input limit of the chosen algorithm) → "Password terlalu panjang. Kurangi huruf beraksen atau simbol." (Spensada implementation note: bcrypt reads at most 72 bytes).
4. Contains the username, case-insensitive (a student's username is the NISN) → "Password tidak boleh memuat NISN atau username."
5. In the common-password list, either as typed (lowercased) or after removing trailing digits, punctuation, symbols and spaces (`Indonesia123!` matches `indonesia`) → "Password ini terlalu umum dan mudah ditebak. Pilih password lain." The list is ~10,000 common passwords plus Indonesian/school words such as `bismillah`, `indonesia`, `spensada` (docs/12 SEC-04).
6. Students only: contains the birth date as `DDMMYYYY`, `DDMMYY`, `YYYYMMDD` or `DD-MM-YYYY` → "Password tidak boleh memuat tanggal lahir."
7. The **whole** password is one repeated character, or a run of only letters or only digits that steps by exactly +1 or −1 (`12345678`, `abcdefgh`, `87654321`) → "Password tidak boleh berupa huruf atau angka yang berulang atau berurutan."
8. Equals the current password → "Password baru harus berbeda dengan password saat ini." Checked only after the old password matched, so this rule cannot be used to test guesses.

No uppercase/digit/symbol composition rules (docs/12 §2.1 DECISION). Random initial passwords use a 31-character alphabet without `i l o 0 1`: 8 characters for students, 12 for staff and stations (docs/12 SEC-05).

Spensada reference: reference/tests/unit/AturanPasswordTest.php, reference/tests/database/GantiPasswordTest.php

### 3.3 Login and rate limits (docs/12 SEC-01, SEC-08–SEC-11, docs/07 ARS-47)

1. Clean the identity: trim, lowercase.
2. Store failures keyed by a keyed hash (HMAC) of the identity, never the identity as text, plus the IP (SEC-09).
3. Serialize attempts per identity with a lock (wait ≤ 5 s). If the lock is not obtained, answer "locked" (SEC-10).
4. If a lock is in force, refuse without checking the password and without recording a failure (SEC-01 item 2). Locks are **sliding windows**, checked in order: 20 failures in 24 h (long lock), 5 failures in 15 min (short lock), 100 failures from one IP in 15 min (IP lock). Lock end shown to the user = oldest failure inside the window + window length (implementation choice; docs say "sekitar", approximately).
5. Always run the password check, even when the account does not exist (against a stand-in hash), so timing does not reveal accounts (SEC-01 items 3–4).
6. One generic message for unknown account, wrong password, deactivated account, and an account without password (AC-AKN-01-02). Failure reasons go to the activity log only.
7. On success: delete the identity's failures (not the IP's), re-hash if the hash cost changed, record login time; for a station account issue a new login ID so the previous device is logged out (one active login per station, docs/12 SEC-19).
8. Unlock by admin (all accounts) or wali kelas (own class's students) deletes the identity's failures (SEC-11).
9. Sessions: new session ID and CSRF token at login; end after 8 h idle or 7 days since login; account status and a "credential stamp" (keyed hash of the current password hash) are checked on every request, so deactivation ends all sessions and a password change ends the other sessions (docs/12 SEC-12, SEC-14, docs/07 ARS-47). Roles are loaded per request, not kept in the session.

Spensada reference: reference/tests/database/LoginTest.php, reference/tests/database/LoginSiswaTest.php

### 3.4 Rights and data scope (docs/02 §4–§6, docs/04 §4.1–§4.2, docs/05 BR-MUN-*)

- Rights map: right ID (`HA-*`) → role → scope. An account's effective rights are the union over its roles (docs/02 §4 item 1).
- Scopes: `semua` (all students), `ya` (no student data), `rombel` (students whose placement **today** is in a class the actor leads as wali kelas in the active year), `hari_ini` (only today's date, WIB), `sendiri` (own student record), `rombelnya` (the student's own class), `angka` (counts only, never one student's data).
- Backdating limit (batas mundur): for the listed rights, a non-admin may act only on dates ≥ today − N calendar days (default N = 7, admin-configurable 0–31); admin is never limited (BR-MUN-01–BR-MUN-03, docs/11 VAL-27).
- Fail closed: any key the check needs that is missing (date, class, student) means "denied".
- Out-of-scope students never appear in lists or search (docs/04 §4.1 item 3).

Spensada reference: reference/tests/unit/HakAksesTest.php, reference/tests/database/MasterDataDasarTest.php (testScopeFollowsTodaysPlacement), reference/tests/database/MenuPanelTest.php

### 3.5 Concurrency and change safety (docs/04 §4.6, docs/07 ARS-40–ARS-43, docs/06 §16)

- Optimistic version token: forms carry the record's last-modified time; the save updates only if it still matches. A missing or malformed token counts as stale. On conflict show who changed it last and when.
- State guards: actions such as deactivate or activate check the current state inside the transaction; a second click changes nothing (docs/07 ARS-41, docs/11 GAL-09).
- Global rules a unique key cannot enforce (one active school year, at least one active admin, no overlapping school years) run under a named lock. Per-student changes lock the student rows in ascending ID order. Locks first, then rows.
- One user action = one transaction: data change, its log entry, and (later) the recount-queue entry. Retry the whole action once after 100–300 ms on deadlock or lock-wait timeout.
- Unique-key or foreign-key violations that happen after the check (race) are turned into the normal field message, not an error page (docs/11 GAL-12).
- Files written inside a transaction are deleted on rollback; replaced files are deleted only after commit.
- Failed-login records and their logs are written outside any transaction, so they survive rollbacks (docs/12 SEC-57).

Spensada reference: reference/tests/database/TransactionTest.php, reference/tests/database/NamedLockTest.php, reference/tests/database/SiswaTest.php (testStaleVersionIsRejected), reference/tests/database/AkunStafTest.php

### 3.6 School identity and logo default (FS-MD-01, docs/06 §6.1, docs/12 SEC-51)

- Name required, single line, ≤ 150 characters; address single line, ≤ 255; privacy notice ≤ 2,000 (implementation choice). Text is trimmed, line endings normalized, Unicode NFC; empty = null (docs/11 VAL-02, VAL-03).
- Logo is re-saved as PNG with transparency, shrunk to fit 512×512 px (never enlarged); empty or missing file → bundled school emblem; cached one day; URL version changes on each upload.
- Activity log stores old/new values for text fields; for the logo only `diganti` (replaced) or `dihapus` (removed), never the file.

Spensada reference: reference/tests/database/SekolahTest.php, reference/tests/unit/BerkasTest.php

### 3.7 Student record rules (docs/11 VAL-15, VAL-18, VAL-19, VAL-23, VAL-24, VAL-27, FS-MD-04)

| Field | Rule |
|---|---|
| NISN | Exactly 10 digits, stored as text (leading zeros kept, R-12); unique across active and inactive students; the message names the owner and their state. |
| Name, parent name | Must contain a letter; letters, combining marks, space, `.` `,` `'` `’` `-` only; double spaces collapsed. |
| NIS | Optional, ≤ 20, letters, digits, `.` `/` `-`; unique. |
| Gender | `L` or `P`. |
| Birth date | Valid date, not after today, not before 2000-01-01 ("Periksa tahun lahir."). |
| Address | ≤ 255. |
| WA number | Remove spaces, dots, parentheses, hyphens; `+62…` or `0…` → `62…`; valid if `628` followed by 7–12 digits; stored `62…`, shown `0812-3456-7890`. Optional; students without one are marked in the list. |

### 3.8 Active periods (masa aktif) and deactivation (docs/06 §6.6, FS-MD-04 items 4–5, FS-AKN-05 A2)

- A student has dated active periods; counted periods never overlap; at most one is open (no end date).
- Deactivate: reason from a fixed list (lulus, pindah sekolah, keluar, meninggal dunia, salah input, lainnya); "lainnya" needs a 5–255 character note. If the reason is "salah input" or the period has not started yet, the period is **cancelled** (end = start, flagged, not counted). Otherwise the last active date is required, ≤ today, ≥ period start. The student account becomes `nonaktif`; the log keeps the previous account status.
- Reactivate: new start must be after the end of the last counted period; a placement still running on the new start date is closed the day before; the account returns to its status before deactivation (from the log; fallback: `aktif` if the password was ever changed, else `belum_aktif`).

Spensada reference: reference/tests/database/SiswaTest.php (testDeactivateClosesPeriodAndAccount, testWrongInputOrNotStartedPeriodIsCancelled, testReactivateOpensNewPeriodAndRestoresAccountStatus), reference/tests/database/MasterDataDasarTest.php

### 3.9 Placement with date ranges (docs/06 §6.7, FS-MD-05, docs/05 BR-REK-05)

- A placement is (student, class, start, optional end). Effective end = end date, or the class's school-year end when empty. A student's placements never overlap by effective end.
- New placement from date D: D must lie inside the target class's school year, and the student must be active on D. If D falls inside the student's current placement in **another** class that started before D, that placement is closed on D − 1 (a move). Any other overlap is refused, naming the class and its date range.
- Per-class move: students of the source class on its reference date (today, clamped into that class's school year), filtered to the selected ones; each is checked; failures are skipped and reported; the rest are saved in one transaction with one group ID; one bulk activity-log entry.
- Every placement change writes the student data log with enough context (class name, year) to read it without other tables (docs/06 DB-14).

Spensada reference: reference/tests/database/PenempatanTest.php

### 3.10 School years (FS-MD-02, docs/06 §6.2–§6.3)

- Name must look like `2026/2027` (second year = first + 1); unique; date ranges of years never overlap; both semesters inside the year; even semester (genap) after odd semester (ganjil).
- Activation only when today lies inside the year ("…belum dimulai." / "…sudah selesai."); activating one deactivates the previous in the same transaction.
- Changing semester dates computes the dates leaving and entering semesters, grouped into consecutive ranges; if any leave, confirmation is required. These dates will feed the recount queue and attendance log (BR-KAL-07, docs/06 §11.4).

Spensada reference: reference/tests/database/TahunAjaranTest.php

### 3.11 Extra attributes (FS-MD-09, docs/06 §6.8–§6.9)

- Types: text, number (comma or dot accepted, stored with dot), date (`YYYY-MM-DD`), choice (2–50 choices, each ≤ 60 characters, no duplicates). Code is typed or derived from the label and never changes.
- Type is locked once any student has a value; a choice in use cannot be removed; hiding keeps values; delete only without values.

Spensada reference: reference/tests/database/AtributSiswaTest.php

### 3.12 Student search (docs/09 RT-14, docs/10 EP-MD-01, docs/11 VAL-29)

- Query 2–50 characters; under 2 does not search and is not an error.
- Digits only → name contains the query OR NISN starts with it; otherwise name contains the query. Escape wildcard characters in the query.
- Search covers all statuses; results limited to 20, ordered by name; restricted to the actor's scope via today's placement.
- Live results replace the list only on a successful answer; error codes map to page reactions.
- Status derived per row: `aktif` (counted period covers today), `akan_aktif` (only a future period), else `nonaktif`.

Spensada reference: reference/tests/database/SiswaTest.php (testSearchFragmentFollowsEpMd01, testSearchIsLimitedPerAccount), reference/tests/js/cari-siswa.test.js

### 3.13 Account slips, reset, unlock (FS-AKN-05, docs/02 §7.2)

- Slips only for the chosen accounts of one class that are still `belum_aktif`; other IDs are ignored; none eligible → message, no slip.
- Each slip: new random 8-character password, must change at first login, slip time recorded; earlier slips of those accounts stop working. One activity-log entry with the count and account IDs (no passwords).
- Class membership for slips = placement not ended by today, so slips can be printed before the school year starts.
- Reset by admin or the class's wali kelas: refused for `nonaktif`; status unchanged; forced change at next login; sessions end.

Spensada reference: reference/tests/database/AkunSiswaTest.php

### 3.14 Spreadsheet import reader (docs/13 IM-04–IM-07, IM-16, docs/12 SEC-46, SEC-49)

- Accept only XLSX or CSV, decided by extension **and** content: XLSX must be a ZIP containing the workbook part; CSV must be text without NUL bytes. Renamed files are refused with "File harus berupa XLSX atau CSV. Unduh template bila perlu."
- Limits: file ≤ 5 MB; XLSX content after unzipping ≤ 50 MB; ≤ 2,000 data rows, else "File berisi 2.345 baris data. Paling banyak 2.000 baris per file. Bagi file menjadi beberapa bagian." Only the first sheet is read.
- Header = first non-empty row; rows above are ignored; row numbers stay as in the file (header row 1); empty rows are skipped; cells trimmed. Unnamed columns that hold data become "(kolom tanpa judul)" unknown columns.
- Per cell the reader records whether it was a formula, a number, or a date cell. Date cells become `YYYY-MM-DD`. Whole numbers become plain digit strings (no scientific notation) and are flagged as numbers, so the import can tell "NISN lost its leading zero" (8–9 digits from a number cell, docs/04 FS-MD-06, docs/11 §5.7) from "NISN too short". Formula cells are flagged, not evaluated ("Sel berisi rumus. Salin sebagai nilai, lalu unggah lagi.").
- CSV: strip UTF-8 BOM; separator from the header line (semicolon if it has more semicolons than commas, else comma; Indonesian Excel saves with semicolons). Deviation: invalid UTF-8 is decoded as Windows-1252 instead of being refused (docs/13 IM-05 asks for UTF-8).
- Header matching: case- and outer-space-insensitive, aliases allowed, any order, optional columns may be missing. Report all problems together: missing required columns, unknown columns ("…Hapus kolom itu, atau periksa ejaannya."), duplicate columns.

Spensada reference: reference/tests/unit/TabelTest.php, reference/tests/volume/buat-file-volume.php (1,000-student test file generator)

### 3.15 Formula-safe output (docs/13 IE-07–IE-09, IM-07, docs/12 SEC-46)

- CSV: UTF-8 with BOM, comma, double quotes; any text starting with `=`, `+`, `-`, `@`, tab or carriage return gets a leading apostrophe; integers are written as numbers.
- XLSX: text written as explicit text cells with the quote-prefix style, so it stays text even after editing in Excel; NISN/NIS always text cells.
- Downloads: ASCII-only file names, attachment, no caching (files contain student data).

Spensada reference: reference/tests/unit/TabelTest.php (testCsvOutputEscapesFormulaText, testIsiTeksWritesTextWithQuotePrefix, testUnduhIsAnUncachedAttachment)

### 3.16 Temporary upload folders (docs/07 ARS-55, ARS-56)

- Preview → confirm flows (import siswa, import penempatan, foto massal) keep files in a temporary folder named by a random 128-bit token (32 hex characters).
- The folder records owner account, flow name and creation time. A token opens nothing for another account, another flow, or when malformed.
- Stored preview data names are restricted (letters, digits, `_`, `-`, `.`, no `..`); writes are atomic (write temp file, then rename).
- Folder removed after confirmation or cancellation; a daily job removes folders older than 24 h; links are deleted, never followed.

Spensada reference: reference/tests/unit/BerkasSementaraTest.php

### 3.17 Image checks and photo pipeline (docs/07 ARS-51, ARS-53, docs/12 SEC-49–SEC-52, FS-MD-07)

Checks before processing:
1. Size ≤ 10 MB (message shows the size rounded **up** to 0.1 MB, so a file just over never reads "10 MB").
2. Type detected from content must be JPEG, PNG or WebP and match the extension (`jpg`/`jpeg`, `png`, `webp`) → else "File harus berupa gambar JPG, PNG, atau WebP." SVG and renamed scripts are refused.
3. The image header must parse with the same type and non-zero dimensions → else "File {nama} tidak dapat dibaca sebagai gambar."
4. ≤ 24 megapixels, read from the header before decoding.

Processing (order matters):
1. Rotate upright by EXIF orientation, **save and reload** before resizing (Spensada implementation note: the framework's image library produced wrong portrait output otherwise).
2. Flatten transparency onto white.
3. Shrink to fit (never crop, never enlarge): standard 600×800, kiosk 300×400, small 120×160 px; the two smaller sizes are made from the standard one.
4. Save all as JPEG quality 85 without metadata, under one new random file name.

Replacing a photo: lock the student row, point the record to the new file, set "photo changed at" (the kiosk reloads by it), write the student log entry in the same transaction; delete old files only after commit; on any failure delete the new files and keep the old photo.

Serving: only access-checked routes; path must stay inside the upload root (no `..`, absolute paths, `:` or NUL); content type from content, never from name; inline; `no-store` for photos; restrictive sandbox CSP.

Spensada reference: reference/tests/unit/BerkasTest.php, reference/tests/unit/FotoOrientasiTest.php, reference/tests/database/SiswaFotoTest.php

### 3.18 Staff username (docs/11 VAL-20, docs/02 §2 item 4)

3–30 characters, starts with a letter, only lowercase letters, digits, `.` and `_`, unique. Never digits only, so it cannot collide with a NISN on the shared login form.

Spensada reference: reference/tests/database/AkunStafTest.php (testUsernameRejectedWithAllFieldErrors)

---

## 4. Specified but not built

| Phase / release | What remains | Main specs |
|---|---|---|
| FASE-01 leftover | Kiosk QR-reading prototype on the school laptop (read time per card, camera resolution, hard-to-read cards, USB scanner); decide alternatives if reading is far above 1 s (NFR-01) | docs/15 L01-09, docs/14 RM-03 |
| FASE-03 leftover | Import siswa (template, preview, confirm, failed-rows CSV, NISN-as-number rule), import penempatan (target class column, blank = skip), bulk photos (ZIP or several files, file name starts with NISN, ZIP safety checks, 20 photos per request), 1,000-student volume test | docs/04 FS-MD-06, FS-MD-08, FS-MD-05 item 6; docs/13 IM-01–IM-16; docs/07 ARS-54 |
| FASE-04 | Weekly pattern, special schedules (overlap check), scoped holidays, backdating setting, time rules for any date, school day per student, scan windows; recount queue and attendance change log written by every calendar, semester, active-period and placement change (placeholders exist in the built services) | docs/04 FS-PRS-01–03, FS-PRS-10; docs/05 §3–§4; docs/06 §7, §11.4–§11.5, §12.1 |
| FASE-05 | Pure status function (priority: approved leave > correction > check-in > none), recount processing, status start date, scheduled jobs, manual attendance, corrections, today's schedule, emergency mode and per-class emergency attendance, attendance change log page | docs/04 FS-PRS-04–09, FS-PRS-11; docs/05 §5–§10; docs/07 ARS-34–ARS-39 |
| FASE-06 | Station accounts and staff PIN, offline-first kiosk (local data and photos, local validation, corrected clock, scan storage before feedback, sync with retry, unique scan IDs), server-side scan evaluation and flags, station status, flagged-scan review | docs/04 FS-AKN-04, FS-KIO-01–06; docs/07 ARS-20–ARS-33; docs/10 EP-KIO-* |
| FASE-07 | Student leave requests, staff entry (auto-approved), bulk dispensation, verification, decision changes, attachments with access logging | docs/04 FS-IZN-01–06; docs/05 §8 |
| FASE-08 | Today dashboard with 30 s refresh, class attendance list per date with flags, class recap, student history (staff and portal calendar) | docs/04 FS-LAP-01–04; docs/05 §12; docs/13 |
| FASE-09 | Full route security test, load test, user guides, production setup (hosting part does not carry over) | docs/15 §11.3, docs/14 §9 |
| R2 | Recap export XLSX/CSV/PDF and semester report recap, numbers-only flyer, WhatsApp notifications via gateway with outbox, delay and safety threshold | docs/04 §11, FS-LAP-05, FS-LAP-06, FS-WA-01–03; docs/05 §11; docs/13 §4 |
| R3 | Subjects and timetable (information only), announcements, public page without individual data, student card printing | docs/04 §11, FS-INF-01–03, FS-KRT-01; docs/01 AC-05 |

---

## 5. Lessons learned and pitfalls (any stack)

1. **Floating-point percentages.** Integer ratios like 23/40 give `57.49999999999999`; without pre-rounding to 15 significant digits the half-up rule shows 57%. Same for `-0` and `-Rp 0` after rounding. Keep one shared case file for server and browser (FASE-00 report, docs/15 §12).
2. **Doc examples can contradict doc rule order.** SEC-03 listed the common-password check before the username/NISN check, but AC-AKN-02-05's example only works the other way. Resolve with the owner and fix the docs first (docs/00 §11).
3. **Environment config leaking into tests.** A local `.env` base URL overrode test settings and broke redirect tests on the owner's machine; force test values (commit 407ca8e).
4. **EXIF rotation.** Portrait phone photos came out wrong unless the rotated image was saved and reloaded before resizing; test with an orientation-6 portrait and a transparent PNG (docs/15 L03-04).
5. **Foreign keys to tables of later phases.** Create the column first, add the constraint when the referenced table exists (docs/15 §2.2).
6. **Recount hooks before the queue exists.** Master-data services were built before the recount queue; every change point carries a marked placeholder, and the queue and attendance-log tables were moved earlier to FASE-04 so calendar pages write them directly (docs/15 §2.2). In a new stack, build the queue together with the first data that affects status.
7. **Never-changed logs vs. deletes.** An append-only activity log with RESTRICT foreign keys blocks deleting the referenced class (open question §6). Decide early whether log references may be nulled.
8. **Malformed version tokens.** Treat any unparsable token as stale instead of letting the database reject it (commit 87a8cf6).
9. **Pages that show a password once** cannot use redirect-after-post without storing the password; serve them as the direct, uncached answer with a one-time token, and clear such tokens when the session ends (docs/09 RT-09, commit 5a006c1).
10. **Server-wide lock names.** Named locks are global to the database server; prefix them so test and production databases do not block each other; parallel test runs need separate test databases (progress.md).
11. **Race after check.** Unique-key and foreign-key violations can still happen after a passing check; map them to the normal field message.
12. **Description vs. code.** PR #23's description says CSV text starting with `=` is flagged as a formula on import; the code flags formulas only for XLSX formula cells. CSV formula text is neutralized on **output** only. Re-check behaviour against tests, not PR prose.
13. **Not verified on target infrastructure.** All test counts come from a sandbox with an older database version than the target; owner checks still pending: test run and migrations for FASE-02/03 on the real stack, one slip page on the school printer, phone layout check, the 1,000-student volume test, and the kiosk prototype. The riskiest unknown (QR read speed on the school laptop, NFR-01) is still untested.
14. **Placeholder home pages.** Login opened in FASE-01 but dashboards come in FASE-08; temporary pages ("Halaman ini sedang disiapkan.") avoid dead links (docs/15 §2.2).
15. **Derived roles.** Deriving the homeroom role from the class assignment on every request (not storing it) made rights move immediately on reassignment, with no cleanup code.

---

## 6. Open points

| # | Point | Source | Who |
|---|---|---|---|
| 1 | Approve photo success messages "Foto {nama} sudah disimpan." / "Foto {nama} sudah diganti." and add them to docs/11. | progress.md, PR #24 | Owner |
| 2 | A class that ever had a wali kelas cannot be deleted (activity-log reference, RESTRICT). Keep, or allow delete by nulling the log reference? | progress.md, PR #22 | Owner |
| 3 | Privacy notice limit 2,000 characters was Claude's choice; default notice text needs school review (OQ-18). | progress.md, docs/12 SEC-68 | Owner, school |
| 4 | CSV import falls back to Windows-1252 for non-UTF-8 files; docs/13 IM-05 only mentions UTF-8. Keep the leniency or refuse? | Tabel reader vs IM-05 | Owner |
| 5 | docs/15 §12 FASE-02 row still says the PR is waiting to be merged; FASE-03 row is empty. | progress.md | Lead session (Spensada repo) |
| 6 | Lock end time is computed as oldest failure in window + window; the docs say "about". Confirm this is acceptable for the lock message. | §3.3 | Owner |
| 7 | Test counts in §1 are as reported in PRs, not re-run for this handoff. | PRs #17–#24 | — |
