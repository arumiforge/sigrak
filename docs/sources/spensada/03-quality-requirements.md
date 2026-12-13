# 03 — Quality requirements (non-functional)

What this file covers: the stack-neutral non-functional requirements behind Spensada's technical choices (scan station robustness, sync and clock correctness, server-side consistency, security and privacy, validation and messages, Indonesian formats, capacity and testing), restated so a team on another stack can meet them its own way.
Where details live: `docs/01` §4 (NFR-*), `docs/00` §7.4 (risks R-*), `docs/07` (ARS-*), `docs/10` (API-*, EP-*), `docs/11` (VAL-*, GAL-*), `docs/12` (SEC-*), `docs/13` (IE-*, IM-*), `docs/14` §9 (testing), and `context/locale-format.md`.

## 0. How to read this file

- Every row cites its source. IDs are the docs' own IDs; nothing here is a new rule.
- Status column uses the docs' labels, shortened: **DEC** = DECISION (agreed with the owner), **REC** = RECOMMENDATION (designer's proposal, working direction until confirmed), **CONF** = CONFIRMED fact, **ASM** = ASSUMPTION, **OPEN** = open question. Where a source row mixes labels, the main one is given; check the source for the split.
- "Spensada implementation note" lines describe how Spensada chose to meet a requirement. They are examples, not requirements.
- Domain words (Indonesian, glossed once): **siswa** (student), **rombel** (class/homeroom group; screen label "Kelas"), **NISN** (10-digit national student number, printed as plain-text QR on the student card), **stasiun** / **kiosk** (gate scan station), **status harian** (daily status), **Hadir** (present), **Terlambat** (late), **Izin** (excused leave), **Sakit** (sick), **Dispensasi** (official-duty leave), **Alpa** (absent without reason), **belum hadir** (not yet arrived), **wali kelas** (homeroom teacher), **guru piket** (duty teacher), **mode darurat** (emergency mode: all stations down), **batas mundur** (backdating limit, default today and 7 days back), **PIN petugas** (station operator PIN), **scan bertanda** (flagged scan awaiting review), **WIB** (Western Indonesia Time, UTC+7).

## 1. Context constraints

| Constraint | Value / fact | Source | Status |
|---|---|---|---|
| School size | One junior high school, 500–1,000 active students; design for ±1,000. | R-03, NFR-02, NFR-12 | DEC (scale) |
| Scan volume | ±400,000 scan records per year (±1,000 students × 2 scans × ±200 school days). No data deleted in R1. | R-20, `06` DB-13 | REC |
| Morning rush | 500–1,000 students pass the main gate in the entry window; several stations at the main gate handle both entry and exit scans. Station count is not yet known. | R-03, NFR-02, OQ-08 | DEC (location); OPEN (count) |
| School week | Default Monday–Saturday, plus holidays and special schedules per date. | FR-PRS-03 | DEC |
| Station hardware | Windows laptops running the latest Chrome or Edge. | A-04, NFR-11 | ASM |
| Scan input | Built-in/USB webcam reading the QR, or a USB QR scanner that types like a keyboard. | FR-KIO-02, FR-KIO-03 | CONF / REC |
| Browser fact | Chrome and Edge on Windows have no native barcode detector API (per MDN browser-compat-data it exists only on macOS/ChromeOS), so QR decoding must be shipped with the app and work offline. | R-04 | CONF (risk) |
| Camera access | Browsers only allow webcam access on HTTPS (or localhost), so every environment, including local development, must be HTTPS. | R-01, NFR-06 | CONF |
| Card format | QR content is the plain NISN and cannot change. A forged QR, photo of a card, or lost card cannot be blocked; the risk is accepted, mitigated by staff comparing the on-screen photo with the student's face. | C-04, R-02, BR-SCN-09 | CONF / DEC |
| Students | Use their own phones, often on mobile data; student portal is mobile-first and light. Staff areas must work on desktop and phone. | NFR-11, `08` UI-05, UI-18 | REC |
| Network | School internet is unreliable and may be down all morning; scanning must not depend on it. | FR-KIO-09, R-13, R-21 | DEC |
| Exposure | The app is reachable from the internet (students submit leave from home, staff work from anywhere). | `12` §3 | REC |
| WhatsApp (R2) | ±500–1,000 parent messages each morning through an unofficial third-party gateway; provider quotas limit throughput, number blocking risk accepted. | R-16, NFR-13, C-05, OQ-10 | DEC (risk); OPEN (provider) |
| Data class | Student data is children's data and sick notes are health data: "specific personal data" under Indonesian law UU 27/2022 (Personal Data Protection). | R-17, NFR-10, `12` SEC-63 | CONF (law); REC (handling) |

Success criteria that drive most of this file (`docs/01` §6, DEC): (1) every student can scan in and out with feedback within 1 second, also when the internet is down; (2) no scan is lost or recorded twice after sync, including offline periods and re-sends.

## 2. Scan station (kiosk) requirements

### 2.1 Local-first and instant feedback

| Requirement | Source | Status |
|---|---|---|
| The station is local-first: each scan is validated and stored on the laptop first, then sent to the server by sync. | `01` §3.3, FR-KIO-04 | DEC |
| Feedback (photo, name, rombel, entry/exit, scan status Hadir / Terlambat / pulang / pulang lebih awal, and a sound) appears within 1 second of reading the QR, independent of the network. The student presses nothing. | NFR-01, FR-KIO-04 | REC (1 s); DEC (local validation, photo) |
| Local checks in order: (1) time is inside the entry or exit window today; (2) NISN exists in local active-student data; (3) today is a school day for that student (holidays can target a grade or rombel); (4) the student has no scan yet for the same type today. Failures are rejected with a clear message. | BR-SCN-01, FR-KIO-05 | DEC (rules); REC (order) |
| Duplicate scan: the first scan per type per day counts; the station shows "already recorded" with the time and a distinct sound, and does not record again. | BR-SCN-03 | DEC |
| A result is shown only after the scan is durably written locally; if the write fails, the station must not show success ("SCAN TIDAK TERSIMPAN · Panggil petugas."). | FS-KIO-01 E5, FS-KIO-02 butir 7 / E8, `08` §7.3 | REC |
| The same NISN is ignored for 5 s after its result is shown; results stay on screen 3 s (recorded, duplicate) or 6 s (rejected). | ARS-25, ARS-33, `08` UI-41 | DEC |
| Exit scan without an entry record is still recorded and shown normally (the station cannot know about other stations or manual entries); the server flags it. | BR-SCN-10 | DEC |

Input details (REC unless noted): camera decodes only QR, off the UI thread, input trimmed and required to be exactly 10 digits (ARS-25; library choice DEC); a USB scanner is recognised as keystrokes of at least 4 characters ending with Enter with ≤ 50 ms between keys, typed input is ignored, and keystrokes in a focused input (e.g. PIN) are never treated as scans (ARS-26). Camera resolution and the 50 ms threshold are to be confirmed on school hardware.

> Spensada implementation note: QR decoding uses a WebAssembly QR library served from the app's own origin, run in a Web Worker (ARS-10, ARS-25).

### 2.2 Local data: minimal, versioned, replaced atomically

| Requirement | Source | Status |
|---|---|---|
| Station loads, while online: active students placed in a rombel today (internal ID, NISN, name, rombel, grade, photo version), time rules and school-day calendar for today + 14 days, holidays with scope, the weekly pattern as fallback beyond that range, school name/logo, parameters, and the PIN hash. | FS-KIO-01 butir 2, ARS-23, ARS-33 | DEC (14 days); REC (shape) |
| **Data minimisation:** no parent WhatsApp numbers, leave data, history, or inactive students on the station. | FS-KIO-01 butir 3, SEC-23, SEC-64, R-07 | REC |
| Station data is the same for all stations on a date and carries a format version (incompatible structure change) and a content hash (data version). If a sync response shows a newer data version, the station reloads in the background; a station with older code refuses a newer format and asks the operator to reopen. | ARS-23, FS-KIO-01 butir 1, `10` §5.2 butir 4 | REC |
| New data replaces old only after it is fully downloaded and checked, in one atomic step; a failed load keeps the old data with a "Gagal memuat data" warning. | FS-KIO-01 butir 4 / E4, ARS-21 butir 4 | REC |
| Data older than 72 hours shows a warning but the station stays usable; dates outside the loaded range fall back to the weekly pattern with a warning (server re-evaluates anyway). | ARS-33, FS-KIO-01 butir 6–7 | DEC (72 h) |
| Server-side station data may be cached up to 60 s, so admin changes (new student, today's schedule change, new PIN) reach stations within about a minute. | `07` §6.4, `11` §5.3 | REC |
| Photos (300×400 JPEG) are downloaded separately, only when their version changed, at most 4 at a time, kept only in the station's app storage (not the browser HTTP cache); a placeholder is shown until downloaded. Kiosk data for ±1,000 students is about 120 KB before compression. | `07` §6.4, ARS-33, ARS-52, API-07 | DEC (size); REC |

### 2.3 Durable unsynced queue and offline reopen

| Requirement | Source | Status |
|---|---|---|
| A recorded scan is never lost because the internet drops, the browser closes, or the laptop restarts. | NFR-03, `01` §6 item 2 | REC |
| Scan writes are durable when acknowledged (flushed to disk, not "relaxed" durability), so a power cut does not lose the last scan. | ARS-21 butir 7 | REC |
| The station requests persistent (non-evictable) browser storage, warns the operator if refused, and reports that state to the server on every contact. Setup installs the station as an app so the browser grants it. | NFR-03, ARS-21 butir 2, FS-KIO-01 butir 9, R-06 | REC; DEC (reporting) |
| Storage quota is monitored; nearly full triggers an operator warning. | ARS-21 butir 3, FS-KIO-01 E5 | REC |
| Synced scans are deleted after their date passes; unsynced scans are never deleted automatically. | ARS-21 butir 5 | REC |
| Only one active station tab per browser profile, so scans are not recorded twice from two tabs. | ARS-21 butir 6 | REC |
| The station page reopens and scans without internet (e.g. after a reboot). The cached shell contains no student data. | FR-KIO-09, R-08, ARS-20, ARS-22 | DEC (scan offline); REC (reopen offline) |
| New station code versions install in the background and activate only when the operator chooses "Muat versi baru" (and no scan is being saved), or when all station windows are closed. | ARS-22 butir 7 | REC |

> Spensada implementation note: IndexedDB with strict durability for data and scans, `navigator.storage.persist()`, Web Locks for one tab, and a Service Worker caching a versioned app shell scoped to `/kiosk` (ARS-21, ARS-22).

### 2.4 Scan identity and sync semantics

| Requirement | Source | Status |
|---|---|---|
| Each scan gets a unique ID on the laptop (UUID v4, 36 lowercase chars); the server rejects other formats as damaged. | FR-KIO-06, ARS-24 | REC |
| Each stored scan keeps: ID, recording station account, NISN, type and status as judged by the station, corrected scan time, raw laptop time, offset used (seconds). | ARS-27 step 5, EP-KIO-03 | REC |
| **Idempotent sync:** re-sending is always safe; the server never creates a second record for a known scan ID. | NFR-04, FR-KIO-10, BR-SCN-05, API-11 | REC |
| **Earliest wins:** per student, date and type, the earliest presence from any station or manual entry counts; later scans (e.g. from a station that was offline) are kept with a "ganda" (duplicate) mark and not used. | BR-SCN-03, BR-SCN-04, R-09 | DEC |
| Scan records are immutable: every received scan is kept as received; manual entries and corrections are stored separately and never edit scans. | BR-SCN-06 | REC |
| One request type both sends pending scans and reports station state (heartbeat). Every 5 s while scans are pending, every 60 s otherwise; one request in flight; retry back-off 5, 10, 20, 40, then 60 s, and retry at once when the browser comes back online. Scans are sent oldest first. | ARS-29, ARS-33, API-11 | DEC (intervals, batch size); REC (mechanism, back-off) |
| Batch limit: at most 100 scans and 256 KB per request; larger gets "too large". | ARS-33, API-09 | DEC (100); REC (256 KB) |
| Validation per scan: a malformed scan is rejected individually with a reason code, the rest of the batch is processed. Only a malformed envelope (bad JSON, missing/mistyped top-level field) rejects the whole request. | EP-KIO-03, VAL-14 | REC |
| Unknown NISN is not "damaged": stored with result "rejected", answered as accepted, writes no recalculation. A too-far-future scan time is accepted and flagged. | FS-KIO-04 E4, EP-KIO-03 | REC |
| Response lists accepted IDs (including ones accepted before), rejected IDs with reasons, server time, current data version, station account status, and a fresh anti-forgery token. Only then does the station mark scans as synced; a network or server error never loses a scan. | ARS-29 butir 4, GAL-15 | REC |
| "Accepted" is determined by reading back the stored IDs after commit, never from affected-row counts; storage must not silently swallow errors (no "insert-ignore" semantics). | ARS-29 butir 7, `06` §16 | REC |
| Accepting scans must not depend on daily-status recalculation succeeding. | ARS-29 butir 6 | REC |
| The server does not trust the station's judgement: every scan is re-evaluated with server rules. | SEC-20, FS-KIO-04 | REC |
| Every scan rejected by the server is written to the audit log (station, reason, ID, NISN, time, raw data ≤ 1 KB), de-duplicated by station + hash of raw data, so wiping a station later loses no evidence. Rejected ("galat") scans are re-sent automatically once per station code-version change. | SEC-24, EP-KIO-03 | REC |

Rejection reasons (EP-KIO-03, REC): `uuid_tidak_valid`, `akun_berbeda` (scan recorded by another station account), `nisn_tidak_valid`, `jenis_tidak_valid`, `status_tidak_valid`, `jam_tidak_valid` (not an integer, or outside server time −400 days … +2 days), `selisih_tidak_valid` (|offset| > 400 days).

**API contract semantics** (stack-neutral behaviour; `docs/10` API-03, API-10):

| Behaviour | Source | Status |
|---|---|---|
| Station API versioned in its address. Within a version only additive changes (new optional request fields, new response fields; clients ignore unknown fields). Breaking changes get a new version; the old one is served until every active station reports code using the new one, then answers "version obsolete" (410). | API-10 | DEC (versioning); REC (details) |
| Error responses are machine-readable: a code plus a short developer message. Clients show their own Indonesian text; users never see the code. | API-03, GAL-01 | REC |
| Codes and client reactions: `login_ulang` 401 (re-login; keep data and scans; `alasan: login_berpindah` when the account logged in on another laptop) · `nonaktif` 403 (account deactivated: station wipes local data) · `ditolak` 403 (wrong account type/right/scope) · `csrf` 403 (retry once with the new token in the body) · `permintaan_rusak` 400 (no auto-retry; logged as code error) · `tidak_ditemukan` 404 · `sedang_diproses` 409 (wait 2 s, retry) · `versi_usang` 410 · `terlalu_besar` 413 (split) · `terlalu_sering` 429 with `Retry-After` · `galat_server` 500 (retry with back-off). 502/503/504, timeouts and non-JSON responses count as `galat_server`; maintenance 503 carries `Retry-After: 300`. | API-03, `10` §5.2 | REC |
| Clients must handle the sequence "CSRF rejected → retry with new token → 401 re-login". | API-03 | REC |
| All API and fragment responses are `no-store`; station API responses are never cached by the offline layer. | API-07, ARS-22 butir 6 | REC |
| Event times travel as integer milliseconds since the Unix epoch (no time zone); dates as `YYYY-MM-DD` WIB; rule times as `HH:MM` WIB; offsets as signed integer seconds. | API-05 | REC |
| API examples in the spec are kept as contract test files used by both server and station tests; changing the API shape updates the spec first. | API-12 | REC |

### 2.5 Clock correctness

Why: the scan time comes from the laptop clock, which can be wrong or changed (R-05). Rule: scan time = laptop clock + measured offset to the server; converted to WIB with a fixed +07:00, never using the OS time zone (BR-SCN-07, REC; offline behaviour DEC).

| Requirement | Source | Status |
|---|---|---|
| **Offset measurement.** Every API response carries server receive time (t2) and send time (t3) in ms. The station records send time t1 and computes receive time t4 from t1 plus monotonic elapsed time. Offset = ((t2 − t1) + (t3 − t4)) / 2; net round trip = (t4 − t1) − (t3 − t2). Of recent measurements, use the one with the shortest net round trip. Measured at every data load and every sync. | ARS-27 step 1, API-06 | REC |
| **Monotonic anchor.** After measuring, station time = server time at measurement + monotonic elapsed time, so changing the Windows clock while running does not change scan times. | ARS-27 step 2 | REC |
| **Change detection.** Each second compare anchor time with laptop clock + offset: a difference > 2 s without a long timer gap means the clock was changed (keep anchor, update offset, warn "Jam laptop berubah. Periksa jam Windows."); a long timer gap (sleep) means use laptop clock + last offset until the next measurement. | ARS-27 step 3, `08` UI-44 | REC |
| **Opened offline.** If no offset was measured today, accept scans using the last stored offset and show "Jam belum dicek hari ini." until a measurement succeeds. If corrected time is earlier than the last stored scan or contact, ask the operator to check the clock; scans are still accepted. | ARS-28, BR-SCN-07 | DEC |
| **Seconds truncated on both sides** before comparing with rules, so 07.00.59.999 is still Hadir when the late limit is 07.00 (minute-inclusive rule BR-JAM-04). | API-05 butir 2, BR-JAM-04 | DEC (rule); REC (truncation) |
| **Server flagging.** Each sync carries the laptop's current raw time; the server stores the station's measured offset. A scan is flagged for staff review in four cases (tolerance 2 min, DEC): scan time > 2 min ahead of server time when received (still used); offset used by the station differs > 2 min from the server-measured offset (still used); outside the window or not a school day per server rules (not used until reviewed); received later than the backdating limit after its date (still used). Reviewers accept or reject; rejection triggers recalculation. | BR-SCN-08, ARS-27 step 6, FR-KIO-11 | REC; DEC (2 min) |
| Known limitation accepted: a clock fixed before the scan is sent goes undetected; a correct scan recorded before a clock change but sent after it may be flagged. | ARS-27 step 7 | REC |
| The server clock is NTP-synchronised; it is the reference for all station offsets and stored times. | ARS-46 | REC |

### 2.6 Station account, operator PIN, local wipe

| Requirement | Source | Status |
|---|---|---|
| One station account per laptop; it can only load station data, record scans, and sync. | FR-AKN-03, SEC-20 | DEC |
| Station login lasts 90 days since last contact (renewed at most once a day), so a station in daily use never asks to log in again, even after holidays. It ends early when the admin changes the credentials (a credential fingerprint is bound into the login token) or deactivates the account. | ARS-30, SEC-18 | DEC (90 days); REC (mechanism) |
| **One active login per station account; last login wins.** The previous laptop gets "login again" with reason `login_berpindah` and keeps its data and unsynced scans. A move writes an audit entry. | SEC-19, ARS-31 | DEC |
| Unsynced scans are only sent under the account that recorded them; if another account logs in on that laptop, they are held until the original account logs in again. The server rejects scans whose recording account differs from the logged-in one (`akun_berbeda`). | ARS-31, EP-KIO-03 | REC |
| Deactivated account: on its next response the station deletes all local data (students, photos, scans) and stops scanning, without PIN. | ARS-31, FS-AKN-04, SEC-22 | REC / DEC |
| **Operator PIN:** one 6-digit PIN for all stations, set by the admin, required for station logout and local data wipe. Full screen, reload data, and "sync now" need no PIN. If no PIN is set, risky actions need only a confirmation and a banner says "PIN petugas belum diatur. Hubungi admin." | SEC-21, SEC-22, FS-KIO-01 butir 8 | DEC |
| The PIN is checked offline against a salted slow hash delivered with station data; 5 wrong entries lock the operator menu for 5 min, persisted across reloads. Changing the PIN changes the data version. PIN rules: exactly 6 digits, not all same digit, not ascending/descending sequence. | SEC-21, VAL-22, ARS-33 | DEC (6 digits); REC (hash, lockout, patterns) |
| The PIN is a barrier for people at the gate, not protection against someone who can read the laptop's browser storage; it is used nowhere else. | SEC-21 butir 6 | REC |
| Logout keeps unsynced scans. Local wipe is refused while unsynced scans exist ("Masih ada [n] scan belum tersinkron. Sinkronkan dulu sebelum menghapus data."), except on deactivation. | FS-KIO-01 butir 8, `11` §5.3 | DEC |
| Device hardening: dedicated browser profile, non-admin OS account with password, automatic OS time sync, no sleep during school hours, screen lock outside use, disk encryption where available. Local data is not encrypted by the app (the key would sit on the same laptop). A retired laptop is synced, its account deactivated (wiping data), and its browser profile deleted. A lost laptop is handled by deactivating its account. | ARS-32, SEC-23, SEC-69, R-07 | REC |

### 2.7 Station status reporting

| Requirement | Source | Status |
|---|---|---|
| Every contact reports: unsynced count, error-scan count, raw laptop time, data version and its load time, station code version, persistent-storage state. | ARS-29 butir 1, EP-KIO-03 | DEC (code version, storage); REC |
| The server keeps per station: last contact, last successful sync, reported unsynced count and when, error count, measured clock offset and when, data version/load time, code version, storage state. | EP-KIO-03 | REC |
| Staff panel shows each station's status, refreshed every 30 s; a station with no contact for > 10 min during a scan window is highlighted. Used to monitor sync, before revoking a station account, and as a precondition for "absent" messages (R2). | FR-KIO-12, ARS-33, ARS-50 | DEC |
| The station keeps its last 20 uncaught errors (with time and code version) in a "technical info" section of the operator menu for reading out to the admin. | GAL-16 | REC |

## 3. Server-side correctness

### 3.1 Daily status as a rebuildable copy

| Requirement | Source | Status |
|---|---|---|
| Daily status must always be recomputable from its sources: scans, manual entries, corrections, approved leave, time rules, calendar, student active periods and placements, emergency mode. The result is stored as a copy and updated whenever a source changes. | BR-STS-06, `06` §11.1 | DEC |
| Priority when deriving status: approved Izin/Sakit/Dispensasi, then correction, then entry presence, then Alpa. | FR-PRS-04, BR-STS-02 | DEC |
| One row per student per date that is ≤ today and a school day for that student. Future dates get no rows; future leave becomes status on its date. | `06` §11.1, BR-STS-08 | DEC / REC |
| Stored values never depend on the current time. Time-dependent parts are **derived on read**: today's empty status is "belum hadir" before the entry session closes and Alpa after (unless emergency mode is active); "did not scan out" appears only after the exit session closes. So closing a session needs no scheduled job. | `06` §11.1 butir 3, §11.3, FR-PRS-08 | DEC |
| Today's figures are "not final"; empty rows count as school days and Alpa only after entry closes and emergency mode is off, so percentages do not dip during the morning. Reports covering today are marked "Data hari ini belum final, dibuat pukul JJ.MM". | BR-REK-04, IE-03 | DEC |
| Exactly one place computes status, as a pure deterministic function of its inputs (no database or clock access); everything else calls it; all screens, reports and files read status through one reader applying the read rules. | ARS-16, ARS-34, IE-01 | REC |
| A rebuild/check tool recalculates any date range (optionally one student) through the same path, or compares the copy with a fresh computation without writing. Used in tests and after changing status logic. | ARS-39 | REC |
| Dates before go-live have no status; input for them is rejected ("Tanggal sebelum sistem mulai dipakai (<tanggal>)"); screens show "Pencatatan kehadiran dimulai <tanggal>". Scans for those dates are kept but create no status. Starting mid-year must not create Alpa for earlier dates. | `04` §4.10, ARS-37 | REC |

### 3.2 Recalculation queue

Why: Alpa is wrong if computed before all data arrives (R-13); a late-synced scan or late-approved leave must correct it, and no change may be missed.

| Requirement | Source | Status |
|---|---|---|
| Every source change writes a recalculation queue entry **in the same transaction** as the change, so every committed change has its entry. | ARS-35, `06` §11.4 | DEC |
| Scope per change: scan accepted/reviewed, manual entry, correction → that student and date; leave approved/cancelled/shortened → that student, old and new range; active period/placement change (incl. import) → that student, affected dates; weekly pattern, today's schedule, emergency mode → all students, that date; special schedule, holiday, semester dates → all students, affected range. Future dates are not processed. | ARS-35, `06` §11.4 | REC |
| The queue is processed right after commit in the same request, so the next page already shows the new status. Leftovers are picked up by the next status read, a per-minute job, or a CLI command. Pages showing a date with pending work show "sedang diperbarui" (being updated). | ARS-36 butir 1, 5 | DEC |
| Processing is serialised application-wide under one lock; pending entries are merged so each (student, date) is computed once; each round reads in a fresh consistent snapshot; only the exact queue IDs read are marked done (IDs are assigned at write time, not commit time, so "all IDs ≤ n" is unsafe). Older results therefore never overwrite newer ones. | ARS-36 butir 2–4 | REC |
| Time budgets (to be confirmed by load test): station sync — no lock wait, 2 s processing; staff write — wait ≤ 5 s, process ≤ 10 s; status read — wait ≤ 5 s, process ≤ 10 s (if the lock is not obtained, read as-is and show "being updated"); jobs/CLI — wait ≤ 30 s, 10 s chunks releasing the lock between chunks. | ARS-36 table, ARS-37 | REC |
| Failures retry after 1, 5, 15, then 60 min; transient errors (deadlock, lock timeout, lost connection) are not counted. A failing all-students date is retried per student. After 5 failures the entry is marked failed, logged, and shown to the admin; a command retries after the fix. Completed entries are purged after 7 days (technical data). | ARS-36 butir 6–7 | REC |
| Before any status read (and every minute): close an emergency mode still open after 23.59 on its date, create rows for every date since the last built date up to today (each date in its own transaction), then process the queue. Unique (student, date) prevents duplicate rows. | ARS-37, ARS-38, `06` §11.4 | REC |

### 3.3 Concurrency

| Requirement | Source | Status |
|---|---|---|
| **Optimistic version check** on every edit form: saving is refused if the record changed since the form opened; the user sees the latest data with who changed it and when ("Data ini sudah diubah oleh Rina Wulandari pukul 07.40. …"). The user's typed reason is kept. System writes (e.g. last-login time) must not bump the version. A parent's version covers its child rows. | `04` §4.6, ARS-40, GAL-05 | DEC (version token); REC |
| **State guards** for state-dependent actions, checked atomically at save: verify leave only while still pending (first decision wins, BR-IZN-08); replace/delete a correction only while still active; cancel a manual entry only if not cancelled; one review per flagged scan; one active emergency mode. The user sees the existing decision and who made it. | ARS-41, `06` §16 | REC |
| Multi-row rules without a unique key are protected by global named locks: calendar (no overlapping special schedules), school years (no overlapping ranges), admin roles (always ≥ 1 active admin), status recalculation, each scheduled job, and per-login-identity checks. Per-student overlaps (active periods, placements, leave) lock the student row. Locks are always taken in the same order (named lock, then student rows by ascending ID). | ARS-42, ARS-43, `06` §16 | REC |
| One user action = one transaction containing the data change, its log entry, and its queue entry; if one fails, all fail. Failed-login and attachment-access log entries are written outside transactions. | ARS-43, SEC-57 | REC |
| Invalid data is rejected by storage, never silently truncated; validation limits are ≤ storage limits so this never triggers for validated input (if it does, it is a bug, logged as error). | ARS-43, VAL-05, GAL-12 | REC |
| Uploaded files are written to their final place before commit and deleted if the transaction fails; replaced files deleted after commit; orphans removed after 24 h. | ARS-43 | REC |
| A unique-key race shows the same field message as validation ("Username sudah dipakai."); idempotency keys (scan ID) are not errors; deadlock/lock-timeout retries the whole transaction once after a random 100–300 ms. | GAL-12 | REC |
| Repeating the same action (double click) gives the first action's success message, not an error, if the end state is the same. | GAL-09 | REC |

### 3.4 Time zone

| Requirement | Source | Status |
|---|---|---|
| WIB (`Asia/Jakarta`, UTC+7, no DST) everywhere: app, storage, display. The attendance date is the WIB date; "today" is the WIB date by the server clock. | BR-JAM-12, NFR-09, `04` §4.8 | DEC |
| Set the time zone explicitly in the app and the database session; do not rely on framework or host defaults (the original framework defaulted to UTC). | R-11, ARS-44, ARS-45 | DEC (WIB); REC (how) |
| Current time comes from one injectable clock service so tests can freeze time; queries never use the database's own "now". | ARS-44 | REC |
| Time comparisons are to the second, minute-inclusive: late limit 07.00 → 07.00.59 Hadir, 07.01.00 Terlambat; school end 13.00 → 12.59.59 is "pulang lebih awal", 13.00.00 is not. Scan type is decided by the time window, not by scan order. | BR-JAM-03–05, `04` §4.8 | DEC |

### 3.5 Scheduled jobs

| Requirement | Source | Status |
|---|---|---|
| The application must be correct **without** the scheduler; jobs are a supplement. Each job runs under its own lock so it never overlaps itself. Last run time is stored durably; the admin dashboard warns if the per-minute job has not run for > 5 min. | ARS-56 | DEC (supplement, per-minute + daily); REC |
| Every minute: the "ensure current" steps (close expired emergency mode, create today's rows, process queue). In R2 also create and send WhatsApp outbox messages. | ARS-56, FR-WA-06 | DEC / REC |
| Daily at 01.30 WIB: delete technical data only (see §4.11 cleanup table). Nothing else is deleted until the school's data policy exists. | ARS-56, SEC-66, SEC-67 | DEC (retention); REC |
| R2 WhatsApp: messages go through an outbox sent gradually by the job, with status (waiting / sent / failed) and resend; gateway failure never affects attendance recording. | FR-WA-06, NFR-05, R-16 | REC |
| R2 "absent" message safety (mass false alarms when the server has no scans, R-21): created once per day for students still Alpa, only after entry close + delay (default 60 min), emergency mode off, no station reporting unsynced scans today, and recorded-entry share ≥ threshold (default 50% of students due). Otherwise held, with a panel warning; guru piket/admin release or cancel. Same day only; no correction messages if status later changes. | BR-WA-01–05, FR-WA-07, FR-WA-08 | DEC (delay, threshold, no correction); REC (others) |
| Backups: daily database dump and uploaded files, encrypted before leaving the server (see §4.11). | ARS-06, SEC-75 | DEC / REC |

### 3.6 Page refresh

Live parts (today's dashboard, station status) refresh by polling every 30 s, pause while the tab is hidden, stop with "Sesi berakhir" on 401, and show "Data belum dapat diperbarui. Diperbarui terakhir pukul [jam]." after 3 failures; pages still work by manual reload (ARS-50, DEC; `11` §5.6). Polling does not count as user activity for session timeout (SEC-12 butir 2).

> Spensada implementation note: Server-Sent Events/WebSockets were rejected because each open connection held a server worker process in this stack (`07` §11). A stack without that limit may push instead, as long as the 30 s freshness and session rules hold.

## 4. Security and privacy

### 4.1 Threat model (summary)

Assets: student data and photos (children's data), sick-note attachments (health data), attendance data (used for report cards and discipline), staff accounts (especially admin), station laptops, server and backups. Actors: internet attackers (password guessing, credential stuffing, scanning, login floods); students (recording a friend, viewing other students, malicious uploads, using an unattended station); staff (viewing outside their scope, opening attachments without need); finders of a lost laptop/phone; vulnerable third-party code. Out of scope: physical server access, untrusted hosting provider, malware-infected user devices (`12` §3, REC).

### 4.2 Authentication and passwords

| ID | Requirement | Status |
|---|---|---|
| SEC-01 | Login: identity trimmed and lower-cased (password untouched); lock checked first (while locked, password not checked, attempt not counted); unknown account still runs a dummy hash so timing does not reveal existence; inactive or not-yet-active accounts get the same message as a wrong password; success creates a new session ID, new anti-forgery token, clears that identity's failures, logs `login_berhasil`. | REC |
| SEC-02 | Passwords stored with a slow adaptive hash, target 100–300 ms per check on production hardware; rehash on login if the cost changes (only at releases, since it ends other sessions). | REC |
| SEC-03 | User-chosen passwords: 8–64 Unicode characters (and within the hash input limit, 72 bytes for bcrypt); any characters incl. spaces except control characters; must not contain the username or NISN; not in the common-password list; students: not their birth date (`DDMMYYYY`, `DDMMYY`, `YYYYMMDD`, `DD-MM-YYYY`); not one repeated character or a sequence; different from the current one. **No composition rules, no expiry.** | DEC (length, list, NISN/username/birth date, no composition); REC |
| SEC-04 | Common-password list: top 10,000 from a public list plus Indonesian and school words (`bismillah`, `indonesia`, `sayang`, `rahasia`, `spensada`, school name); matched case-insensitively after stripping trailing digits/punctuation (`Indonesia123!` rejected). | REC |
| SEC-05 | System-generated passwords (initial, reset, student slips, station credentials): cryptographically random from 31 characters (a–z without i, l, o; digits 2–9); 8 chars for students, 12 for staff/stations; shown once; never logged or stored except hashed. | REC |
| SEC-06 | Change own password requires the old one (wrong old password counts as a failed login; 5 in a row ends the session). Change/reset ends all other sessions of that account; the current one continues with a new ID. **No self-service reset by email or WhatsApp**: students go to their wali kelas or admin, staff to admin. Initial and reset passwords must be changed at first login. | REC; DEC (FR-AKN-06, FR-AKN-07) |
| SEC-07 | Passwords, PINs and tokens never appear in logs, audit data, error traces, or re-filled forms; password fields support password managers. | REC |
| — | First admin and admin recovery are done only from the server console, and are audit-logged. | ARS-49, DEC |

### 4.3 Login attempt limits

| Limit | Failures | Window | Effect | Message (`11` §5.1) |
|---|---|---|---|---|
| Per identity, short | 5 | 15 min | Rejected until fewer than 5 failures in the last 15 min (~15 min) | "Terlalu banyak percobaan login. Coba lagi pukul 07.45." |
| Per identity, long | 20 | 24 h | Rejected ~24 h unless unlocked | "Login akun ini dikunci karena terlalu banyak percobaan. Hubungi wali kelas atau admin." |
| Per IP | 100 | 15 min | Rejected ~15 min | "Terlalu banyak percobaan login dari jaringan ini. Coba lagi pukul 07.45." |

Source: NFR-08, SEC-08 (DEC). Further rules (SEC-08 to SEC-11, SEC-56; REC unless noted): the lock applies to the identity tried, whether or not the account exists, and rejects even a correct password; windows slide; identities are stored only as a keyed hash; concurrent attempts for one identity are serialised so they cannot exceed the limit; admin (all accounts) and wali kelas (students of their rombel) can unlock early (DEC); IP locks cannot be unlocked in the app; the IP limit is loose because a whole school Wi-Fi may share one public IP; lock start and unlock are audit-logged; an edge rate limit on the login POST (10/s per IP, burst 50) stops floods before the app.

### 4.4 Sessions

| ID | Requirement | Status |
|---|---|---|
| SEC-12 | Staff and student sessions end after 8 h without activity or 7 days after login, whichever first, and survive closing the browser (login page reminds shared-computer users to log out). Polling does not count as activity; form helpers (search) do. Station accounts follow the 90-day station login instead. | DEC (8 h / 7 d, survive close); REC |
| SEC-13, SEC-14 | Session ID regenerated at login and password change (old session discarded); not bound to IP (phones change networks). | REC |
| SEC-15 | Logout is a POST with anti-forgery token; cannot be triggered by a link from another site. | REC |
| SEC-16 | Session holds only identity, account type, login and activity times, credential fingerprint, station-login ID, one-time tokens/flash data. Account status and roles are reloaded from storage on every request (deactivation and role changes take effect immediately). | REC |
| SEC-17 | Expired session data purged after 7 days without change. | REC |
| ARS-47 | Every request rejects inactive accounts and sessions whose credential fingerprint no longer matches (so a password change/reset ends other sessions). | DEC |

### 4.5 Authorization and data scope

| ID | Requirement | Status |
|---|---|---|
| SEC-25 | Every page, fragment, file and endpoint checks the right (`HA-*`) and the data scope on the server. IDs in URLs are never trusted; out-of-scope data answers 403 without revealing whether it exists; hidden menus are not security. Effective rights are the union of all roles of an account. | REC; `04` §4.1, FR-AKN-08 DEC |
| `04` §4.1 | Per-student scope follows today's placement (a student who moves rombel moves to the new wali kelas for all dates); class lists and recaps follow placement on each displayed date; "Hari ini" scope = today's WIB date. Out-of-scope students do not appear in search. | REC |
| SEC-26 | The activity log (incl. attachment access) is visible to admins only. | DEC |
| SEC-27 | Admins cannot deactivate themselves or remove their own Admin role; the last active admin cannot be removed. | REC |
| `04` §4.2 | Backdating limit (default today and 7 days back, admin-adjustable 0–31) applies to manual entries, corrections and leave actions; admins are exempt. Forms show the allowed range. | DEC (BR-MUN-01, FR-PRS-11) |

### 4.6 Request integrity, transport, headers

| ID | Requirement (goal) | Status |
|---|---|---|
| NFR-06, SEC-32 | HTTPS everywhere (local and production; required for the webcam); HTTP redirected; TLS 1.2+; HSTS 1 year (no includeSubDomains/preload). | CONF / DEC (HTTPS); REC |
| SEC-28–31 | Anti-forgery token on every non-GET request; new token at login and logout; **no** per-submission rotation (multiple tabs and Back keep working); no fixed expiry (long-open forms and always-on stations are not routinely rejected); randomised per render (BREACH defence on compressed pages). GET never changes data; JSON endpoints accept only `application/json`; forms post only to the app. | REC |
| SEC-30, GAL-06 | A rejected token on a form returns the user to the form with their input (except passwords, PINs, tokens, files) and "Kiriman tidak dapat diproses karena halaman sudah terlalu lama dibuka. Periksa isian, lalu kirim lagi." A body over the size limit (which drops the token) is reported as "too large", not as a token error. | REC |
| SEC-33 | Cookies: `Secure`, `HttpOnly`, host-only. Session cookie `SameSite=Lax` (so links from WhatsApp/email open the panel logged in); station login cookie `SameSite=Strict`, path limited to the station area. | REC |
| SEC-34 | Headers on all responses incl. errors and static files: HSTS, `X-Content-Type-Options: nosniff`, `Referrer-Policy: same-origin` (URLs may contain student IDs), frame protection, `Cross-Origin-Opener-Policy` and `Cross-Origin-Resource-Policy: same-origin`; server/version banners hidden. | REC |
| SEC-36 | Content Security Policy: same-origin only for scripts, styles, fonts, images (plus `blob:`/`data:` images), connections, frames; no inline scripts, styles or event attributes (no `unsafe-inline`, no nonce); `object-src 'none'`, `base-uri 'none'`, `form-action 'self'`, `frame-ancestors 'none'`. Station area additionally allows WebAssembly compilation, workers, and an app manifest. Served files get `sandbox; default-src 'none'`. No fonts, scripts or images from other servers. | REC |
| SEC-37 | Permissions-Policy: camera allowed only in the station area; microphone, geolocation, payment, USB disabled everywhere (photo upload from a phone uses the file picker, which needs no camera permission). | REC |
| SEC-38 | Pages, fragments and JSON are `no-store`, so child data does not stay in shared-device caches or Back history; exceptions: the school logo and static assets. | REC |
| SEC-39, SEC-40 | Redirect targets (after login, "back" parameter, token errors) accept only same-app paths (single leading `/`, not `//` or `/\`). Only the app's host name is served; absolute URLs never come from the request's Host header. | REC |

### 4.7 Injection and data handling

| ID | Requirement | Status |
|---|---|---|
| SEC-41 | Parameterised queries only; sort/filter column names from an allow-list; `LIKE` wildcards escaped. | REC |
| SEC-42 | All output escaped for its context; user text shown as plain text with line breaks; no user HTML accepted; client-side previews use text, not HTML injection. | REC |
| SEC-43 | Reject input that is not valid UTF-8 or contains control characters other than newline/tab (400); JSON bodies are checked field by field after parsing. | REC |
| SEC-44 | Mass-assignment protection: only fields named in a form's validation rules reach the service; status, password hash, forced-change flag, station-login ID are never set from form input. | REC |
| SEC-45 | File paths are never built from user input; stored names are random; original names kept as sanitised text only. | REC |
| SEC-46 | **Spreadsheet formula injection.** In generated XLSX every text cell is written as an explicit text type with a quote-prefix style (text starting with `=`, `+`, `-`, `@`, tab or CR never becomes a formula; no visible apostrophe added). In CSV such text gets a leading apostrophe. Applies to exports and to the import "failed rows" file. On import, XLSX cells containing formulas are rejected as failed rows ("Sel berisi rumus. Salin sebagai nilai, lalu unggah lagi."); plain text starting with those characters is accepted. | REC; IE-08, IE-09, IM-07, IM-16 |
| SEC-47 | XML external entities disabled when reading XLSX; archives checked before extraction (§4.8). | REC |
| SEC-48 | No shell commands from web requests. | REC |

### 4.8 File uploads

Limits (SEC-49, DEC "Paket 10 MB"; pixel, row and ZIP limits REC):

| Upload | Formats | Max file size | Other limits |
|---|---|---|---|
| Student photo | JPG, PNG, WebP | 10 MB | ≤ 24 megapixels |
| School logo | JPG, PNG, WebP | 10 MB | ≤ 24 megapixels |
| Leave attachment | JPG, PNG, WebP, PDF | 10 MB per file | ≤ 3 files per leave record or per mass-dispensation group; images ≤ 24 MP |
| Student import / placement import | XLSX, CSV | 5 MB | ≤ 2,000 data rows; XLSX ≤ 50 MB uncompressed; first sheet only |
| Bulk photos | JPG, PNG, WebP, or one ZIP of them | 100 MB per upload | ≤ 100 files without ZIP; ZIP ≤ 2,000 entries and ≤ 500 MB uncompressed; each photo ≤ 10 MB and 24 MP |

HEIC is not accepted (phones convert to JPG via the browser file picker) (SEC-49).

| Requirement | Source | Status |
|---|---|---|
| Type decided from file content, and the extension must match; image dimensions checked before decoding (pixel limit protects memory); PDF must start with `%PDF-`; original file name sanitised (path removed, control chars and `" \ /` replaced, ≤ 255 bytes). | SEC-50, ARS-53 | REC |
| Images are re-encoded on save: rotated per EXIF, transparent areas on white, shrunk (never enlarged), JPEG quality 85, all metadata dropped (incl. GPS) and hidden payloads removed. Photos kept at three sizes within 600×800, 300×400 (station) and 120×160 (lists), never cropped; the original is not kept. Image attachments shrink only if the long side > 2,000 px. Logos fit 512×512 and stay PNG with transparency. PDFs stored as-is. | SEC-51, ARS-53, `07` §2.3 | DEC (sizes); REC |
| Files stored outside the web root with random names, served only through an authorised handler (photos: those allowed to see the student profile, and station accounts; attachments: the owning student, staff allowed to verify, leaders), with stored content type, `nosniff`, sandbox CSP, `no-store`, inline view plus explicit "download" variant. Only the logo is public (cacheable 1 day). | `04` §4.9, ARS-51, ARS-52, SEC-52, FR-IZN-05 | REC; DEC (access) |
| Every staff view/download of an attachment is audit-logged (re-views by the same staff within 10 min not repeated; downloads always). A student opening their own attachment is not logged. | SEC-60, OQ-17 | DEC |
| ZIP handling: only file names used (folders inside ignored), never extracted using internal paths; folder entries, hidden and system files (`__MACOSX/`, `Thumbs.db`) skipped; entries with `..`, absolute paths, or symlinks rejected; every file checked as an image by content. | ARS-54, SEC-47, IM-13 | REC |
| Bulk photo file names start with exactly 10 NISN digits, then the extension or a separator (`_`, space, `-`); several files for one NISN are all skipped. | IM-03, IM-12, `11` §5.8 | DEC |
| Imports and bulk photos are two-step (preview, then confirm). The uploaded file waits in a temporary area keyed by a random token bound to the uploading account; removed after confirm/cancel, or after 24 h. Bulk photo confirmation runs in chunks (20 photos per request) and is resumable without reprocessing. | ARS-55, ARS-54 butir 6, IM-11 | REC |
| No virus scanner in R1: images are re-encoded and PDFs are sandboxed; revisit if more formats are allowed. | SEC-53 | REC |

### 4.9 Rate limits

| Scope | Limit | Source | Status |
|---|---|---|---|
| Station data load + sync, per station account | 120 / min combined (normal use ≤ 12 syncs/min plus heartbeats and reloads) | SEC-54, ARS-33 | REC |
| Station logout | 10 / min | SEC-54 | REC |
| Station photo download | Unlimited (first load fetches up to ±1,000 photos) | SEC-54 | REC |
| Panel form helpers (e.g. student search), per account | 120 / min | SEC-54 | REC |
| Login POST at the edge, per IP | 10 / s, burst 50 | SEC-56 | REC |
| Over limit | 429 with `Retry-After`; station waits and keeps scans, shows "Server membatasi kiriman. Scan tetap tersimpan." after 5 min | SEC-55, `11` §5.3 | REC |

Values to be confirmed by load testing (`12` §21).

### 4.10 Logging and audit

| Requirement | Source | Status |
|---|---|---|
| Append-only activity log for security and admin events, written in the same transaction as the change; never edited or deleted by the app; never contains passwords, PINs, tokens, hashes or file contents. | SEC-57 | REC |
| Event types include: login success/failure/lock/unlock, password changed/reset, account slip printed, account created/changed/role changed/deactivated, station credentials changed, station login moved, PIN changed, first admin/recovery, settings changed, school year/rombel/wali kelas/extra attribute changes, imports, mass placement, bulk photos, attachment opened, export (R2), scan rejected by server. | SEC-59 | REC |
| Attendance changes (manual entries, corrections, leave decisions, schedule changes, emergency mode) go to a separate attendance change log: type, student, affected date, old and new data, reason, actor or "system", time; mass actions write one entry per student with a shared group marker; not editable from the app. Student data changes (WA number, photo, placement, active status) go to a student data log. | `04` §4.4, FR-PRS-07, FR-MD-09 | DEC / REC |
| Reasons are mandatory for: manual entries and their cancellation, corrections and their deletion, changing today's schedule, starting and ending emergency mode, changing a leave decision, rejecting a leave request (as a note); also rejecting a flagged scan (VAL-16). Correction reasons and verification notes are visible to the student (without staff names). | `04` §4.3, VAL-16, FR-LAP-03 | REC; DEC (visible to student) |
| Every request has an ID written to every application log line; the 500 page shows its first 8 characters as a report code ("laporkan kode 7F3A2C1B ke admin sekolah"). | SEC-58, GAL-13 | REC |
| Application logs never contain form contents, passwords, tokens, cookies or query strings (searches may contain NISN or names); kept 90 days; never web-served. Production logs warning and above; production error pages show no exception text, trace or path. | GAL-18–21, SEC-61, SEC-77 | REC |
| Export of reports containing student names is audit-logged (report, format, scope, range, row count; not the content). | IE-13 | REC |

### 4.11 Privacy (UU 27/2022)

| Requirement | Source | Status |
|---|---|---|
| Student data is children's data and sick notes are health data, both "specific personal data" under UU 27/2022. | R-17, NFR-10, SEC-63 | CONF / REC |
| Data minimisation: store only what features use; no national ID (NIK), religion, or family data beyond parent name and WA number; birth date, address, parent name optional; admin-defined extra attributes must not hold health or other specific personal data. | SEC-64 | REC |
| Public pages and attendance flyers show numbers only, never individual data or names. | NFR-10, LP-08, OQ-11 | DEC (flyer); REC |
| No personal data sent to third parties except parent WA number and message text to the WA gateway (R2). No third-party fonts, scripts or images. | SEC-65 | REC |
| A privacy notice is shown on the login page and in the student portal; a default text exists, the school must review it. | SEC-68, `06` §6.1 | REC |
| **Retention:** no deletion of attendance, scans, leave, attachments, logs or student data (incl. graduates) until the school sets its data policy (OQ-18). Deletion is designed only after that policy exists. | SEC-66, DB-13 | DEC |
| Breach notification in writing to affected students/parents and the data-protection authority within 3 × 24 h (UU 27/2022 Art. 46); responsible person set in the school policy. | SEC-84 | REC |
| Development and test environments use synthetic data only; any real copy for debugging is anonymised first (names, NISN, birth date, address, WA, photos, attachments). | SEC-79 | REC |
| Backups: daily, encrypted with a public key before leaving the server (private key held by two school-appointed people, not on the server), stored off-server where the server cannot delete old copies, rotation 30 daily + 12 monthly, restore tested each semester into a temporary database that is then deleted. | SEC-75, ARS-06 | DEC (no deletion except rotation); REC |
| Secrets (app encryption key, DB password, WA credentials) live outside the repository and outside the settings table, backed up encrypted. The app's runtime database credentials cannot change the schema; migrations use separate credentials. Dependencies are version-locked and audited before each release. | SEC-73, SEC-74, SEC-76, SEC-80 | REC |
| Incident first steps: deactivate involved accounts/stations, reset suspected passwords, rotate keys if the server is suspected, copy logs off-server, record a timeline. | SEC-83 | REC |
| Paper: account slips handed directly to students, unused slips destroyed; staff delete exported/imported files after use. | SEC-69 | REC |

Technical data cleaned automatically (SEC-67, REC): application/web logs after 90 days; login-attempt rows after 24 h; session data after 7 days unchanged; temporary upload folders after 24 h; completed recalculation queue entries after 7 days; unreferenced photo/attachment files after 24 h; backups per rotation.

## 5. Validation and error handling

### 5.1 Principles

| ID | Requirement | Status |
|---|---|---|
| VAL-01 | The server decides: every input is validated server-side; client-side checks only help and use the same rules. Forms work without JavaScript. | REC |
| VAL-02, VAL-03 | Before checking: trim leading/trailing whitespace (not passwords/PINs), CRLF → LF, Unicode NFC normalisation, single-line fields reject newlines, collapse double spaces in names and short texts. Empty after cleaning = not provided (a reason of only spaces is "empty"); optional empty fields stored as null. | REC |
| VAL-04, VAL-08 | Two layers: shape (format, length, lists) then business rules needing other data (scope, backdating, overlap, time order). Order: anti-forgery token → login/area/right → all shape errors together → business rules (only if shape passes; independent ones together) → concurrent-change check → save in one transaction. | REC |
| VAL-05 | Lengths counted in Unicode characters; every limit ≤ storage limit. | REC |
| VAL-06 | All messages in Indonesian; framework default (English) messages must never appear. | REC |
| VAL-07, GAL-03 | Failed form: redirect back (post/redirect/get, 303) with old input, a message under each field, and a summary "Periksa [n] isian yang ditandai." with links, focus moved to it, fields marked invalid for assistive tech. Passwords, PINs and files are not re-filled ("File perlu dipilih ulang."). | REC |
| VAL-09 | Choice values must be in the allowed list; referenced IDs must exist and be in scope; a just-deleted choice: "[Label] yang dipilih sudah tidak ada. Pilih lagi." | REC |
| VAL-13, VAL-14 | Unknown form fields and invalid list filters are ignored (lists fall back to defaults), except the station API, which is strict (§2.4). | REC |

### 5.2 How messages are written

UI text is Indonesian, friendly and non-technical (`08` UI-50, §9; `docs/11` §1). Rules: say what happened and what to do next; never blame the user; short active sentences; no error codes, stack traces, SQL or English jargon ("invalid", "error", "submit"); address staff as **"Anda"** and students as **"kamu"** (station screens speak to students as "kamu"); use glossary screen labels ("Kelas", not "Rombel"); numbers as digits ("2 akun"); dates and times in the §6 formats; buttons are verbs. Generic messages have a staff and a student variant (UI-56), e.g. out of scope: "Anda tidak berhak membuka data ini." / "Kamu tidak berhak membuka halaman ini."

### 5.3 Field rules (summary of `11` §4, REC unless noted)

| ID | Field | Rule | Example message |
|---|---|---|---|
| VAL-15 | Person name | 2–100 chars; letters of any language, space, `. , ' -`, at least one letter; case kept | "Nama hanya boleh berisi huruf, spasi, titik, koma, petik, dan tanda hubung." |
| VAL-16 | Reasons, notes | ≥ 5 chars; 255 max (500 for leave descriptions, verification notes, decision changes) | "[Label] paling sedikit 5 karakter." |
| VAL-17 | Short description (holiday, schedule) | 1–100 chars, one line; ≤ 40 advised (shown on station) | "Keterangan paling panjang 100 karakter." |
| VAL-18 | NISN | Exactly 10 digits, unique across all students | "NISN harus 10 digit angka." |
| VAL-19 | NIS (school ID) | 1–20 chars: letters, digits, `. / -`; unique if filled | "NIS sudah terdaftar atas nama [nama]." |
| VAL-20 | Staff/station username | Lower-cased, `^[a-z][a-z0-9._]{2,29}$`, unique (never only digits, so never confused with NISN) | "Username sudah dipakai." |
| VAL-21 | New password | SEC-03, one message at a time in rule order; help text always shown: "Paling sedikit 8 karakter. Boleh memakai spasi. Kalimat pendek yang mudah kamu ingat lebih aman daripada kata yang rumit." | "Password ini terlalu umum dan mudah ditebak. Pilih password lain." (DEC rules) |
| VAL-22 | Operator PIN | Exactly 6 digits, no repeat/sequence, entered twice | "PIN terlalu mudah ditebak. Hindari angka yang sama atau berurutan." |
| VAL-23 | Parent WA number | Strip spaces, `-`, `.`, brackets; `08…` → `628…`, `+62` → `62`; must start `628`, 10–15 digits | "Nomor WA tidak valid. Tulis nomor ponsel yang diawali 08, misalnya 081234567890." |
| VAL-24 | Birth date | Valid, not after today, not before 1 Jan 2000 | "Periksa tahun lahir." |
| VAL-25 | Seven time-rule fields | `HH:MM`; late tolerance 0–240 min; strict order: entry opens ≤ start; start + tolerance < entry close; entry close ≤ exit opens; exit opens ≤ school end; school end < exit close; late limit ≤ 23.59 | "Jam tutup sesi masuk tidak boleh setelah jam buka scan pulang." |
| VAL-26 | Date range | End not before start | "Tanggal selesai tidak boleh sebelum tanggal mulai." |
| VAL-29 | Search | 2–50 chars; fewer = no search, not an error | "Tulis paling sedikit 2 huruf nama atau angka NISN." |
| VAL-31 | Multi-select students | ≤ 200 per mass dispensation (use rombel/grade beyond that) | "Pilih paling banyak 200 siswa. Untuk lebih banyak siswa, pilih per kelas atau per tingkat." |
| VAL-27 | Other | School year `YYYY/YYYY` consecutive and unique; rombel name 1–20 chars unique per school year (case-insensitive); backdating limit 0–31 | "Tulis tahun ajaran seperti 2026/2027." |

### 5.4 Representative messages by category

| Category | Source | Message (Indonesian, exact) |
|---|---|---|
| Login failed | FS-AKN-01 E1 | "NISN/username atau password salah." |
| Session ended | GAL-07, UI-56 | "Sesi berakhir sebelum formulir terkirim. Login lagi, lalu kirim ulang formulir." |
| Backdating | `04` §4.2, UI-56 | Staff: "Tanggal 5 Oktober 2026 di luar batas mundur (7 hari). Hubungi admin." · Student: "Tanggal 5 Oktober 2026 sudah lewat batas pengajuan. Hubungi wali kelas." |
| Duty-teacher scope | `11` §5.4 | "Guru piket hanya dapat mengubah data hari ini." |
| Conflict with existing data | `11` §5.4 | "[Nama] sudah tercatat masuk pukul [jam] ([sumber]). Untuk mengubahnya, pakai koreksi status." |
| Overlapping leave | `11` §5.5 | Student: "Kamu sudah punya [jenis] [status] untuk [tanggal mulai] s.d. [tanggal selesai]." |
| First decision wins | `11` §5.5 | "Pengajuan ini sudah [disetujui/ditolak] oleh [nama] pukul [jam]." |
| Not a school day | `11` §5.4 | "[Tanggal] bukan hari sekolah bagi [nama]: [keterangan]." |
| Upload | VAL-28 | "Ukuran file [nama] [ukuran] MB. Paling besar [batas] MB." · "Gambar [nama] terlalu besar ([lebar]×[tinggi] piksel). Perkecil dulu, lalu unggah lagi." |
| Import row | `11` §5.7 | "NISN harus 10 digit angka. Kemungkinan nol di depan hilang. Format kolom NISN sebagai teks, lalu ketik ulang." · "NISN ganda di file ini (baris [n])." |
| Import file | `11` §5.2 | "Kolom tidak dikenal: [daftar]. Hapus kolom itu, atau periksa ejaannya." |
| Station screen | `08` §7.3 | "QR TIDAK DIKENALI · Pakai kartu OSIS kamu. Bila tetap gagal, temui guru piket." · "SUDAH TERCATAT · Kamu sudah tercatat masuk pukul 06.52." |
| Station operator | `11` §5.3 | "Akun stasiun ini sudah login di laptop lain. Scan yang belum tersinkron tetap tersimpan. Login lagi untuk memakai laptop ini." |
| Rate limit | GAL-10 | "Terlalu banyak permintaan. Tunggu sebentar, lalu coba lagi." |
| Server error | GAL-13 | "Terjadi gangguan. Coba lagi beberapa saat lagi. Bila berulang, laporkan kode [KODE] ke admin sekolah." |
| Maintenance | GAL-17 | "Spensada sedang diperbarui. Coba lagi dalam beberapa menit." |

Full catalog: `docs/11` §4–§5 (per field and per feature code `FS-*-NN E<n>`), `docs/08` UI-56 and §7.3–7.4 (generic and station texts).

### 5.5 Error map (GAL-01, REC)

| Error | Form / page | Background fragment / helper | Station API |
|---|---|---|---|
| Invalid input | 303 back to form with field messages | Message inside the fragment | Per-scan rejection, or 400 `permintaan_rusak` |
| Malformed request / invalid characters | 400 page | 400 `permintaan_rusak` | 400 `permintaan_rusak` |
| Changed by someone else | 303 to form with latest data | — | — |
| Anti-forgery token rejected | 303 back with input | 403 `csrf` | 403 `csrf` |
| Session ended | 303 to login, then back to the form | 401 `login_ulang` | 401 `login_ulang` |
| Out of right/scope; not found | 403 / 404 page | 403 `ditolak` / 404 | 403 `ditolak` / 404 |
| Too many requests | 429 page | 429 `terlalu_sering` | 429 `terlalu_sering` |
| Too large | 303 back or static 413 page | 413 `terlalu_besar` | 413 `terlalu_besar` |
| Server error | 500 page with report code | 500 `galat_server` | 500 `galat_server` |
| Maintenance | 503 page | 503 | 503, retried like server error |

Background JS keeps showing old content on error, retries on schedule, and stops polling with "Sesi berakhir" on 401 (GAL-14). Log levels (GAL-18): critical = unhandled exceptions, DB unreachable, upload storage not writable; error = failed queries, strict-mode data errors, missing referenced files, failed recalculation; warning = deadlock retries, malformed requests, repeated out-of-tolerance clocks; info (dev only) = right/scope/token rejections, user upload errors.

## 6. Locale and formats

All user-facing dates, times, numbers and money go through **one shared formatter**; never format by hand. Browser code must produce exactly the same output, and the station formats its corrected time without the OS time zone (`context/locale-format.md`; `08` UI-55, REC).

### 6.1 Display formats (stack-neutral)

| Kind | Output | Use | Source |
|---|---|---|---|
| Date, default | `13 Oktober 2026` | Sentences, forms | UI-53, locale-format.md |
| Date, full | `Selasa, 13 Oktober 2026` | Page titles, dashboard, slips, flyers | UI-53 (DEC) |
| Date, short | `13 Okt 2026` | Tables, lists | UI-53 (DEC) |
| Date, day | `13 Okt` | Tables within one year | UI-53 |
| Date, numeric | `13/10/2026` (`dd/mm/yyyy`) | Compact fields, date-input hints | locale-format.md (owner decision D-09; not in docs/08) |
| Date range | `6–13 Oktober 2026`; `28 September – 3 Oktober 2026` | Ranges | UI-53 |
| Time | `07.32` (24-hour, dot) | Everywhere | UI-53 (DEC) |
| Time with seconds | `07.32.05` | Scan details, logs | UI-53 |
| Date and time | `13 Okt 2026, 07.32` | Timestamps | UI-53 |
| Last station contact | `07.15 (17 menit lalu)` | Station status | UI-53 |
| Number | `1.024`; `12,5` (one decimal) | Counts | UI-54, locale-format.md |
| Money | `Rp 1.250.000`; negative `-Rp 1.250.000` | (no R1 feature uses money) | locale-format.md, D-09 |
| Percent | `88%` (whole number, no space) | Attendance rates | UI-54, IE-04 |
| WA number | stored `6281234567890`, shown `0812-3456-7890` | Student profile | UI-54, VAL-23 |
| School year / semester | `2026/2027`; `Semester ganjil 2026/2027` | Labels | UI-54 |
| NISN / NIS | Full, no spaces, leading zeros kept | Everywhere | UI-54, NFR-14 |

Fixed values: month abbreviations Jan, Feb, Mar, Apr, Mei, Jun, Jul, Agu, Sep, Okt, Nov, Des; thousands separator `.`, decimal separator `,`; money = `Rp` + one space + amount, no decimals by default; the "WIB" label only on flyers, PDF and public pages (UI-53); empty input formats to an empty string; input strings without an offset are read as WIB (locale-format.md).

Percent rule (IE-04, DEC whole number; REC half-up): attendance % = (Hadir + Terlambat + Dispensasi) ÷ school days (FR-LAP-02, DEC); computed from day counts, rounded only when displayed or written, half rounds up (87,5% → 88%, 87,4% → 87%); total rows computed from totals, not by averaging row percentages.

> Spensada implementation note: the shared formatter pre-rounds to 15 significant digits so exact halves such as 57,5% become 58% on every runtime, despite binary floating-point (`context/progress.md`, FASE-00 log).

### 6.2 Machine formats (not user-facing)

| Where | Format | Source |
|---|---|---|
| URL paths and query values | Dates `YYYY-MM-DD`, month `YYYY-MM`, time `HH:MM`; Indonesian lowercase slugs and `snake_case` params | `09` RT-03, RT-04 |
| API event times | Integer ms since Unix epoch; dates `YYYY-MM-DD` WIB; rule times `HH:MM` | API-05 |
| Storage | Date and date-time values in WIB; NISN as 10-character text, never a number | `06` DB-05, NFR-14, R-12 |
| CSV export | UTF-8 with BOM, comma separator, double-quoted text, `snake_case` headers, dates `YYYY-MM-DD`, times `HH:MM:SS`, status as codes (`hadir`, `terlambat`, `izin`, `sakit`, `dispensasi`, `alpa`); for machines (people use XLSX) | IE-09 |
| XLSX export | Real date cells, number cells for counts, whole-number percentages, NISN/NIS as text cells; a "Keterangan" sheet explaining codes and filters | IE-08 |
| PDF | A4, landscape for wide tables; school name, logo, title, scope, range, created time, creator, page numbers; signature block for class and report-card recaps | IE-06, IE-10 |
| File names | `spensada_<laporan>_<cakupan>_<mulai>_<selesai>.<ext>`, dates `YYYYMMDD`, ASCII; never student names (student history uses NISN as scope). Example `spensada_rekap-kelas_7A_20261001_20261013.xlsx` | IE-07 |

### 6.3 Import rules

| Requirement | Source | Status |
|---|---|---|
| Columns matched by header (case-insensitive, trimmed), any order; missing required, unknown, or duplicate headers reject the file before row checks. | IM-04 | REC |
| CSV: UTF-8 with or without BOM; separator comma **or semicolon** (Indonesian Excel saves CSV with semicolons), detected from the header row. | IM-05 | REC |
| Cells trimmed; fully empty rows ignored; empty optional cell = not provided. | IM-06 | REC |
| Accepted dates: Excel date cell, `DD-MM-YYYY`, or `DD/MM/YYYY`. Gender `L`/`P` (also "Laki-laki"/"Perempuan"). | `13` §6.1 | REC |
| Template is generated on download (always includes current extra attributes), NISN/NIS columns formatted as text, with an instruction sheet listing valid rombel names and attribute choices. An 8- or 9-digit NISN from a numeric cell fails with a "leading zero lost" hint. | IM-01, `13` §6.1, R-12 | REC |
| Existing NISN rows fail ("NISN sudah terdaftar atas nama <nama>"); valid rows saved in one transaction after preview; failed rows downloadable as CSV with original row number, original columns and reasons (several separated by `;`). | `13` §6.1, FR-MD-05, IM-07, IM-11 | DEC / REC |

## 7. Performance, capacity and testing

### 7.1 Targets

| Target | Value | Source | Status |
|---|---|---|---|
| Scan feedback | ≤ 1 s after the QR is read, network-independent | NFR-01 | REC |
| Morning capacity | 1,000 students in the entry window with the (yet unknown) number of gate stations | NFR-02, UC-05, OQ-08 | DEC (scale) |
| Data volume | ±1,000 active students, ±400k scans/year, no noticeable slowdown; indexes sized for this | NFR-12, R-20 | REC |
| Freshness | Dashboard and station status ≤ 30 s; admin data changes reach stations in ~1 min; a sync's own changes visible on the next page | ARS-50, `07` §6.4, ARS-36 | DEC / REC |
| Recalculation budgets | §3.2 table | ARS-36 | REC |
| Login hash cost | 100–300 ms per check on production | SEC-02 | REC |
| Station data size | ~120 KB for 1,000 students before compression; JSON compressed in transit | API-07 | REC |
| Light pages for phones | Per page, after gzip: CSS ≤ 50 KB, JS ≤ 40 KB, font ≤ 60 KB; list photos ≤ ~250 KB (50 thumbnails × ~5 KB) | `08` UI-05, UI-71 | DEC (measured after gzip); REC (numbers) |
| WhatsApp (R2) | Outbox handles ±500–1,000 morning messages; drain-time target set after the provider is chosen | NFR-13, OQ-10 | DEC / OPEN |
| File sizes | §4.8 table | SEC-49 | DEC |

### 7.2 Testing expectations

| Level | Expectation | Source | Status |
|---|---|---|---|
| Unit | Time rules, calendar, status determination, scan evaluation, access rights, every validation rule (pass and fail examples, exact-limit lengths, accented letters, whitespace-only); every rule has an Indonesian message. | ARS-58, VAL-32, `14` §9.1 | REC |
| Shared cases | Time-window, school-day and status cases stored as data files run by **both** the server tests and the station-logic tests, so station and server judge identically. | ARS-59 | DEC |
| Database | Flows touching storage run against the same database engine as production (not a lightweight substitute), incl. transactions, locks, queue; deadlock retry tested with two connections. | ARS-58, GAL-23 | REC |
| Contract | Station API examples kept as fixtures for server and station tests. | API-12 | REC |
| Errors | Every row of the error map checked for pages, fragments and the station API (status, code, redirect, returned input); 500 page has no exception text and shows a report code. | GAL-23 | REC |
| Security | Every route refused without login and for wrong account types; out-of-scope → 403; writes without token refused; login limits and unlock; password rules; 8 h / 7 d session expiry; one station login; CSP per area and file headers; dangerous files rejected (renamed script as `.jpg`, SVG, fake PDF, ZIP with `..`); attachment-access log. Route list derived automatically so new routes without access tests show up. | SEC-81 | REC |
| Manual browser | Camera, USB scanner, offline reopen, offline shell, Windows clock change, on the school's actual laptops before the R1 trial. | `07` §14, `14` §9.1 | REC |
| Volume | 1,000 synthetic students imported plus their bulk photos within the SEC-49 limits, with failed-row reports matching `11` §5.7–5.8. | `14` FASE-03, `15` L03-06 | REC |
| Load | (1) 1,000 entry scans in 30 min from 4 stations plus 60 s heartbeats: measure sync response time, queue length, time until the dashboard shows new numbers; (2) 40 staff polling the dashboard meanwhile; (3) 100 logins in 5 min; (4) a past-week special-schedule change recalculating all students for 6 dates; (5) 2,000-row import and a 100 MB bulk photo upload. Results fix worker counts, queue budgets, rate limits and import limits. | `14` §9.2, L09-02 | REC |
| Trial | Queue speed with real cards for 15 min at all stations (UC-05); short load test on production outside school hours (UC-07); security checklist incl. external header/TLS check and a baseline scan before real data (SEC-82); backup restore test (UC-09). No separate test server: technical tests run on production before real data, then the database is rebuilt. | `14` §2, UC-05, UC-07, UC-09, SEC-82 | DEC (no test server); REC |

## 8. Open points

| # | Point | Source |
|---|---|---|
| 1 | Number of gate stations is unknown, so the morning-capacity target cannot yet be verified. | OQ-08, NFR-02 |
| 2 | School data policy (retention per data type, privacy notice approval, legal basis and parental consent for children's data, data officer) is open; until then nothing is deleted. | OQ-18, SEC-66, SEC-68 |
| 3 | Off-server backup location and the two private-key holders are open. | OQ-19, SEC-75 |
| 4 | WhatsApp provider (R2) is open, so the outbox drain-time target is unset. | OQ-10, NFR-13 |
| 5 | Many numeric values are marked "confirm by load test before the R1 trial": recalculation time budgets, rate limits, import row limit (2,000), multi-select limit (200), server worker counts. | `07` §19, `11` §11, `12` §21, `14` §9.2 |
| 6 | Station hardware values to confirm on school laptops: camera resolution vs the 1 s target, USB scanner 50 ms inter-key threshold, sound volume. Chrome/Edge on Windows is an ASSUMPTION (A-04). | ARS-25, ARS-26, A-04 |
| 7 | Inline PDF preview inside a sandboxed frame must be re-tested on the school's browsers; fallback is serving PDFs without `sandbox` but still with `default-src 'none'`. | SEC-52 |
| 8 | The numeric date (`dd/mm/yyyy`) and Rupiah money formats come only from owner decision D-09 in `context/`; `docs/08` §9.3 does not list them and no R1/R2 feature in `docs/` uses money. The new repo should decide whether it needs them. | locale-format.md, `decisions.md` D-09 |
| 9 | The task brief for this file listed "auto close session" and "Alpa" as scheduled jobs. In the docs they are **derived at read time** (no job needed); the per-minute job only creates rows, closes emergency mode after 23.59 and drains the queue, and the app must be correct without it. Treat the docs' version as authoritative. | `06` §11.1 butir 3, ARS-37, ARS-56 |
| 10 | The operator PIN is offline-checkable from a hash on the laptop, so a 6-digit PIN is brute-forceable by anyone with access to the browser profile. The docs accept this (PIN is a gate barrier only); a new stack with a stronger device story may revisit. | SEC-21 butir 6, SEC-23 |
