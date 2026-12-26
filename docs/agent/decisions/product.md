# Decisions — Product

What SIGRAK is and does for its users: scope, users and roles, features and their behaviour, plans and prices, positioning and brand, UI/UX, copy and spelling, the public site, maps, chatbot and Plane integration choices.

Part of the decision log; [`DECISIONS.md`](../DECISIONS.md) is the guide to the area files and keeps *Removed IDs*. Entries in ID order, newest at the bottom; only what applies now, no history notes (D-433).

Format: `D-NNN — Title` · Status (accepted / open) · Date · Decision · Reason.

---

### D-009 — Product scope: content creation + administration from v1
Accepted · 2026-10-30
SIGRAK (working name) is an AI-assisted platform for making teaching content (Guided Generator, Template Engine, AI Provider Engine) and keeps the legacy app's school administration features. Both ship in v1. See `docs/final/product-concept.md`.
Reason: owner's concept message and interview.

### D-010 — Users and access
Accepted · 2026-12-13 · RS-78 (roles and sign-in names)
Roles: teacher (class/subject), principal, school operator, supervisor (read-only over supervised schools), Guru BK, Guru piket and Wakil kepala (D-522, D-610), internal staff (separate console and guard). Students are records, never users (until RS-67, D-554). Staff sign in with an email or a username (D-611). Every page needs login; only login, invitation acceptance, and password reset are reachable without a session. No public pages or share links.
Reason: owner's concept message and interview.

### D-011 — How games reach students
Accepted · 2026-10-30
Present mode inside the teacher's session, plus a standalone offline HTML download (no login, no network calls, teaching content only).
Reason: students are not users and there are no public pages (D-010), but students still need to play.

### D-012 — AI keys are teacher-owned, several per teacher
Accepted · 2026-10-30
Each teacher adds one or more Gemini keys from Google projects they own. Round robin + failover run only within that teacher's keys. No school or platform key. Principals need no key. AI cost is never a SIGRAK cost. Supersedes the optional school fallback key in the legacy app notes.
Reason: owner's concept message and interview. Gemini quota is per project.

### D-014 — v1 templates
Accepted · 2026-10-30
RPM (incl. kokurikuler variant), Bank Soal, LKPD, and Quiz Battle.
Reason: owner's choice. Quiz Battle reuses Bank Soal, so the document-to-game path is proven early.

### D-015 — No AI-generated code in v1
Accepted · 2026-10-30
Games are built only from template runtimes. AI supplies content and allowed config values. Teachers' requests for missing features are logged for the team.
Reason: quality, consistency, and security.

### D-016 — Offline: Di Kelas and the gate
Accepted · 2026-12-13 · RS-78
Attendance, journal, student notes, and observation and rubric results are entered offline in Di Kelas and sync by `client_uuid`. The Di Kelas cache also holds read-only RPM meetings and the Pindai LJK queue (D-289). The gate station queues scans offline (D-522, D-605) and may cache pupil photos (D-613); attendance emergency mode works offline like Di Kelas (D-604). Everything else needs a connection.
Reason: owner's choice. Keeps the PWA scope small; practice and observation often happen without signal.

### D-018 — Market: SD/MI and SMP/MTs, not limited to Kudus
Accepted · 2026-12-13 · RS-64 · owner's choice; level scope per D-520
SD/MI and SMP/MTs anywhere in Indonesia, built in parallel for one joint launch (D-520…D-524). Local content and the school calendar are configurable per region and per school. Kudus is the pilot and supplies the defaults.
Reason: owner's choice. Supersedes "Kudus only" in the rebranding notes.

### D-019 — Validation flow
Accepted · 2026-10-30
Generated content is usable at once. Principal and supervisor can view and comment. Only school-changed or school-added curriculum goes through teacher → principal → supervisor.
Reason: owner kept the legacy app rule.

### D-020 — Fresh build
Accepted · 2026-10-30
No Firebase migration of accounts, RPM, questions, or scores. Teachers are re-invited. Supersedes the staged migration plan in the legacy app notes.
Reason: owner's choice. A new stack and a new data model.

### D-023 — AI keys: Gemini free tier only
Accepted · 2026-10-30 · refines D-012
Teachers' keys are Google Gemini only (Tim SIGRAK's console keys: D-326), and the design targets the free tier: few calls per generation, stable models only, no background pings. Multi-key rotation stays, at the teacher's own risk. Google's API terms forbid circumventing limits, so the second and later keys need explicit consent. No student personal data goes into prompts, because free-tier prompts may be read by Google's reviewers. AI users are adults (teachers) only.
Reason: owner's decision; Gemini API Additional Terms and Google APIs Terms checked 2026-10-30.

### D-024 — No generic generator; one job per content type
Accepted · 2026-10-30
Every content type has its own template, wizard, and queued job (`GenerateRpm`, `GenerateBankSoal`, `GenerateLkpd`, `GenerateQuizBattle`, `GenerateTkaPackage`, plus `ReviseSection`). They share only the runner, the AI gateway, the editor shell, and export. There is no "make anything" generator.
Reason: owner — a generic generator is something teachers can already do in Gemini directly.

### D-025 — Subscriptions are paid outside BOS
Accepted · 2026-10-30
Subscriptions are paid from funds other than BOS. Sales material never presents BOS as a payment source.
Reason: owner's decision.

### D-026 — Exams: Mode Ujian inactive, TKA practice CBT in v1
Accepted · 2026-10-30
The general Bank Soal "Mode Ujian" is switched off for now. v1 adds a TKA practice exam (CBT) for grade 6, modelled on the national TKA SD/MI (Bahasa Indonesia and Matematika, 75 minutes each, the forms PG / PGK MCMA / PGK Kategori, scores 0–100 with the TKA categories). Questions come from a dedicated "Paket Soal TKA" template that follows the Kerangka Asesmen TKA (Perka BSKAP 047/H/AN/2025).
Reason: owner's decision. Timed to be ready before TKA 2027 practice.

### D-027 — TKA exam access: exam cards + proctor token on a separate exam site
Accepted · 2026-10-30 · exception to D-010
Students take the practice exam on a separate exam site (own subdomain and guard) with a per-session exam card (username + password) and a rotating proctor token (TOTP-style, 15 min). Credentials expire when the session closes. The exam site never calls the AI and links nowhere into the app. Students remain records, not users.
Reason: owner's choice. Also keeps Gemini's under-18 restriction away from the student-facing part.

### D-029 — Attendance: daily record, per lesson and QR from the first SMP/MTs release
Accepted · 2026-12-13 · RS-64, RS-78 · owner's decision; per-lesson and QR attendance per D-522, face attendance per D-523, gate attendance per D-600…D-614
One daily attendance status per student: from the homeroom teacher's record, or from the gate scan where the school uses gate stations (D-601). Per-lesson attendance next to the daily record and QR attendance ship in the first SMP/MTs release, open to every level (D-522). Daily and QR attendance are built by the RS-78 build tasks; the per-lesson and face design is RS-47's.
Reason: owner's decision; D-522 brought per-lesson attendance forward.

### D-031 — Letterhead is an uploaded image
Accepted · 2026-10-30
The school uploads a default letterhead image, and a teacher may upload their own, which replaces it on their documents. The layout and logo live in the image. Rules: PNG/JPG, ≥ 2,000 px wide, ratio 4:1–8:1, ≤ 2 MB, printed height ≤ 4 cm, previewed on A4/F4. Word-to-PDF conversion is not needed: a document is one view → one PDF (Berkas Administrasi joins per-part PDFs, D-280), and DOCX is built from SIGRAK's own layouts. A school without an image can make one from its profile (D-284).
Reason: owner — simpler for teachers. Removes per-field letterhead settings.

### D-036 — Student religion is sensitive data
Accepted · 2026-10-30
`students.religion` exists only to group religion classes. It is visible to the class's teachers, the operator, and the principal. It is hidden from supervisors, never sent to the AI, and never shown on the exam site.
Reason: religious belief is sensitive personal data. This follows the privacy rules in D-023.

### D-090 — Mode Contoh is a seeded demo school
Accepted · 2026-10-31
Mode Contoh is a seeded demo school tenant with fictional data only. AI calls are allowed, using the salesperson's own Gemini key under the same key rules as teachers (D-012, D-023).
Reason: owner's decision; a demo shows real generation.

### D-091 — Manual payment, no payment gateway
Accepted · 2026-10-31 · refines D-025
Subscriptions are paid outside the app, for example by bank transfer, and confirmed manually by an admin or the marketing team in the staff console, which then activates the tier. v1 has no automatic payment gateway.
Reason: owner's decision.

### D-092 — Exam capacity target
Accepted · 2026-10-31
One TKA practice session holds one grade 6 class of 10–25 participants. Several schools may run sessions at the same time.
Reason: owner's decision.

### D-093 — The school app is installable
Accepted · 2026-10-31
The school app is a PWA (manifest, icons, service worker) that teachers can install on phone and desktop. What works offline is set by D-016. The exam site is not installable.
Reason: owner's decision.

### D-099 — Spreadsheet tracking file
Accepted · 2026-10-31 · P2-07
`docs/data/ui-copy/key-map.csv` records, per row of the paraphrase spreadsheet, its key or why the row was dropped. It is filled in screen by screen.
Reason: every source string is traceable.

### D-107 — Per-student export file names
Accepted · 2026-10-31 · P2-07 · follows D-023, D-036
Per-student export files are named by class and roster number, never by student name or NISN.
Reason: no personal data in file names.

### D-108 — When to show "WIB"
Accepted · 2026-10-31 · P2-07
"WIB" is shown only for times tied to outside events or other time zones, such as the quota reset and exam windows.
Reason: less noise; all school times are local.

### D-119 — Backup ("cadangan") keys
Accepted · 2026-10-31
A teacher can mark a key as *cadangan*. Backup keys are skipped by round robin and are used only when every normal key is on cooldown, invalid, or has an open circuit. Adding one follows the same consent rule as any extra key (D-023).
Reason: owner's decision.

### D-121 — Exam client font size
Accepted · 2026-10-31
The exam client uses the standard default font size, not a larger one. The A−/A/A+ control stays.
Reason: owner's decision.

### D-124 — Students only receive finished AI content
Accepted · 2026-10-31 · P2-04
AI runs only in teachers' sessions, before an exam or lesson, to prepare questions and material. A TKA package is frozen into `exam_items` before the session. The exam site serves that teacher-checked content and never generates or changes anything with AI while students take the exam. The same holds for downloaded games and *Tayangkan*. This is SIGRAK's answer to Gemini's under-18 clause: students never use or trigger the AI.
Reason: owner's decision.

### D-125 — Two print fonts, chosen by the school
Accepted · 2026-10-31
A school chooses its print font in its print settings: Arial (default) or Times New Roman. They render as the metric-compatible Liberation Sans and Liberation Serif. No other print fonts are offered. Arabic always uses Noto Naskh Arabic. `school_print_settings.font` ∈ {`arial`, `times_new_roman`} is kept. F4 stays 215 × 330 mm.
Reason: owner's decision ("font A").

### D-142 — KBC fields are optional and pre-filled
Accepted · 2026-11-01 · refines D-126
*Tema KBC* and *Materi Insersi* in the MI RPM wizard are optional. The AI pre-fills a suggestion from the CP and the material: one or more Panca Cinta themes plus the values to insert. The teacher may change or clear both fields, and an RPM can be generated without them.
Reason: owner's decision.

### D-149 — Indonesian URLs
Accepted · 2026-11-01
URL paths people see are plain, friendly Indonesian in kebab-case: `/masuk`, `/lupa-kata-sandi`, `/dokumen/{document}/ubah`, `/kunci-ai/{credential}`. Route names, route parameters, controllers, and all other identifiers stay English (`login`, `documents.edit`). Resource verbs are `buat` and `ubah`. Technical paths nobody reads (`/up`, webhooks, built assets) may stay English.
Reason: owner's requirement — users read the address bar, so it should be in their language.

### D-151 — "Templat" in UI copy
Accepted · 2026-11-01
UI copy uses the KBBI spelling "Templat", never "template". Code identifiers stay English (`template_key`, `templates.php`).
Reason: owner's decision; consistent with the other Indonesian terms ("Unduh", "Kunci AI").

### D-152 — Kabar notice when a generation finishes
Accepted · 2026-11-01
When an AI generation finishes, the teacher gets a database notification in *Kabar*, in addition to the live status on the generation page.
Reason: owner's decision; teachers often leave the page before a long generation is done.

### D-153 — Keep the last 5 document revisions, and every approved one
Accepted · 2026-11-01
`document_revisions` keeps the last 5 revisions per document; the daily prune job removes older ones, but never a revision linked to an `approved` `document_approvals` row.
Reason: owner's decision; a verification code must stay checkable after later edits.

### D-154 — Game runtime palette by a designer
Accepted · 2026-11-01
The game runtime palette is a designer task, briefed together with the logo. Until then, games use the design-system tokens.
Reason: owner's decision.

### D-157 — Plans and prices
Accepted · 2026-11-01 · keeps D-025
Students and parents are never part of any payment. Prices are per academic year:
- **Uji coba:** with every feature. Afterwards an unpaid account can only view and download its data. There is no permanent free plan and no watermark.
- **Sigrak Guru:** Rp60.000; Rp50.000 when the teacher's school has Sigrak Sekolah.
- **Sigrak Sekolah:** Rp100.000 for 2 accounts, principal and operator, with their portals. Teachers buy Sigrak Guru themselves; a teacher's paid time stays with the teacher.
Reason: owner's decision.

### D-158 — Add-on features
Accepted · 2026-11-01
Features outside the core are add-ons at Rp50.000 per year each, switched on by a school that has Sigrak Sekolah: Simulasi TKA, Buku Induk and Dapodik sync (import of the Dapodik Excel export: students, rombel, ekstrakurikuler, staff gaji berkala and kepangkatan), Keuangan and Inventaris kelas, Buku Sekolah, Game kelas (Quiz Battle, Tayangkan, Unduh game), and Rapor. More may follow. This list is the starting configuration; Tim SIGRAK sets which features are core or add-ons in the console (D-211).
Reason: owner's decision.

### D-159 — Game kelas trial for teachers
Accepted · 2026-11-01 · exception to D-158
A teacher may try Game kelas (Quiz Battle, Tayangkan, Unduh game) for the trial length set in the console (default 7 days, D-651), once per teacher, even when the school has not switched the add-on on. Every other add-on needs the school. After the trial, an unpaid teacher can still only view and download (D-157).
Reason: owner's decision; lets teachers see games in class before asking the school to buy the add-on.

### D-162 — v1 build order
Accepted · 2026-11-01
The v1 slices are built in the proposed order: foundation, content core, more templates, Di Kelas, Asesmen, portals, business. TKA targets the 2028 TKA season.
Reason: owner's decision.

### D-170 — Jepara and Pati in the directory; school map for marketing
Accepted · 2026-11-03 · P5-03f · owner's choice · extends D-169
The school directory also holds Kabupaten Jepara (772 schools) and Kabupaten Pati (825). The staff console has a read-only page, Sebaran sekolah (`/sebaran-sekolah`), for admin and support. It lists the directory grouped by district (or regency, or level), shows the number of schools and of customers per group, and filters customers or not-yet-customers. For now a customer is a directory school whose NPSN matches a school created in the console; it moves to "has an active subscription" when billing exists (P5-10).
The page also has: a switch to one summary row per group; an Excel download of the rows as filtered on screen; and a link to Peta sekolah (`/peta-sekolah`), a map of schools with a location from the reference site, coloured by customer or not. The Sekolah list shows whether each school matches the directory (Cocok, NPSN kosong, Tidak ada di data referensi), and Sebaran sekolah says how many customers lack an NPSN and so are not counted.
Reason: the team wants to see where SIGRAK is already used around Kudus and which schools to approach next.

### D-171 — Game kelas becomes the IFP learning mode
Accepted · 2026-11-04 · P4-02 · owner's choice · extends D-011, D-158
The Game kelas add-on keeps its name. It grows from Quiz Battle, Tayangkan, and Unduh game into a fullscreen IFP mode that plays a lesson sequence from an RPM meeting (goal, prior-knowledge check, manipulative, team practice, exit ticket, reflection). Design: `docs/final/ifp-classroom.md`.
Reason: free IFP game sites are catalogues with no link to TP, RPM, or results; tying play to the lesson is SIGRAK's difference.

### D-172 — Game kelas keeps a class-level session summary; evidence comes from individuals
Accepted · 2026-12-13 · RS-64 · owner's choice (interview) · refines D-011, follows D-532
Every Game kelas session keeps a summary per item, per team, and per TP (correct share, most chosen wrong option, time), with no student data. It feeds "Perlu diulang", AI follow-up suggestions (from TP and wrong-answer pattern only) and the Jurnal entry. It is session information, never assessment evidence (D-532). After a team activity the playlist offers an **Ambil bukti** step: an observed individual turn, a paper card, or a quick rubric entry; Kartu Jawab answers (D-174) count as individual evidence once the teacher reviews them. The teacher can delete the summary.
Reason: owner's choice; the teacher needs the class picture after the screen closes, while game and team scores do not show what each pupil can do (research pack, D-532).

### D-173 — Kode Tayang and phone remote
Accepted · 2026-11-04 · P4-02 · owner's choice
On the shared IFP the teacher does not type a password. The IFP shows a 6-digit code or QR, the teacher confirms it on their phone, and the IFP gets a present-only session (today's Game kelas items only; no students, documents, or settings) that ends from the phone or after a time limit. The paired phone is the remote and the only place the answer key shows.
Reason: one panel is shared by several classes; a teacher session left open on it is a risk.

### D-174 — Kartu Jawab, last step
Accepted · 2026-11-04 · P4-02 · owner's choice · reuses the Pindai LJK camera code (D-286)
Per-student responses come only from Kartu Jawab: printed numbered cards with sides A–D, scanned with the teacher's phone camera and mapped to the roster on the phone. Names never show on the IFP. It is built after the class-level loop (D-172) is in use.
Reason: owner's choice; most SD/MI classes have no student devices.

### D-175 — Manipulatives and classroom helpers in Sigrak Guru
Accepted · 2026-11-04 · P4-02 · owner's choice · exception to D-158
IFP manipulatives (blok puluhan, garis bilangan, pita pecahan, jam analog, uang rupiah, bangun datar, diagram data, peta, huruf, hijaiyah, aksara Jawa) and classroom helpers (timer, group maker, turn rotation, name picker, blank board) use no AI and are part of Sigrak Guru. Game templates, the playlist, and the learning loop stay in the Game kelas add-on.
Reason: shows the IFP value to every paying teacher, which helps sell the add-on to schools.

### D-176 — Game template roadmap by learning function
Accepted · 2026-11-04 · P4-02 · owner's choice
Later game templates are chosen by learning function: Lomba Tim, Pilah & Kelompokkan, Pasangkan, Urutkan, Papan Petak, Kotak Kejutan, Tiket Keluar, Pemanasan TKA. After Quiz Battle is IFP-ready, the first three are Lomba Tim, Pilah & Kelompokkan, and Pasangkan.
Reason: every template must state what it teaches, not only how it plays.

### D-177 — First Game kelas content packs
Accepted · 2026-11-04 · P4-02 · owner's choice
The first content packs are MI (Al-Qur'an Hadis and Bahasa Arab; Fikih, Akidah Akhlak, and SKI) and Bahasa Jawa with aksara Jawa. The six SD religion packs follow. All are reviewed by Tim Validasi SIGRAK (D-113).
Reason: the benchmarks barely cover MI and local content, and the pilot region is Kudus, Jepara, and Pati.

### D-178 — Game kelas usage report for principal and supervisor
Accepted · 2026-11-04 · P4-02 · owner's choice
The principal and supervisor portals show how often Game kelas runs per class and subject and which TPs were practised. No student data.
Reason: supports supervision and the school's reporting of IFP use.

### D-179 — Reference IFP is the Kemendikdasmen unit
Accepted · 2026-11-04 · P4-02 · owner's choice
Game kelas targets the 75-inch Android 4K multi-touch panel from the Kemendikdasmen digitalisation programme, using its built-in browser. Its Android and WebView versions are checked on a real unit in a pilot school before building.
Reason: almost every SD/MI got this unit in 2025; the exact software version is not published.

### D-180 — Camera and movement activities only when tied to a TP
Accepted · 2026-11-04 · P4-02 · owner's choice
Camera-based and body-movement activities come last and only where the movement is part of the learning and tied to a TP (for example PJOK).
Reason: camera permission and heavy processing are costly; movement as decoration adds no learning.

### D-181 — Weekly offline bundle with the Game kelas core
Accepted · 2026-11-04 · P4-02 · owner's choice · extends D-011
A teacher can download all Game kelas activities for a week as one offline bundle for a USB drive. It ships with the Game kelas core (playlist step), with the same rules as Unduh game: teaching content only, no network calls.
Reason: school connections drop, and the IFP can run without internet.

### D-182 — Invitation links and who invites whom
Accepted · 2026-12-13 · P5-03b, RS-78 · exception to TEN-2
The `invitations` table stores only a SHA-256 hash of the mailed token. A link is valid for 7 days. Sending an invitation again to the same school, email, and role renews the open one with a new token instead of adding a row. In the school app, only the operator invites, and only teachers; the operator also gives the Guru piket, Wakil kepala and Guru BK roles to existing teachers (D-682). Email invitations are one of three ways to create an account, next to a WhatsApp invitation link and a username with an initial password (D-611). Tim SIGRAK invites any role from the staff console, usually the first operator or principal. The data model has no staff inviter, so `invited_by` (users) is nullable and `invited_by_staff_id` (staff_users) records console invitations. The token, compared in constant time, is what authorizes it. An unknown, used, or expired link shows one neutral page. `school_memberships` gets a `public_id`, so the role switch never puts a bigint id in props (DB-11).
Reason: no shared default passwords (an initial password the operator sets must be changed at the first sign-in, D-611), no stored usable tokens, and a link that reveals nothing about other schools.

### D-183 — School account password and email rules
Accepted · 2026-12-13 · P5-03b, RS-78
School account passwords follow D-612: a minimum length Pemilik sets (default 8) and a check against common passwords. (Staff keep 12 characters, from P5-03a.) Failed sign-ins are counted per account (email or username) and IP: 5 failures within a minute block the account from that IP for 5 minutes (Pemilik setting, D-479). A reset request gets the same answer whether or not the email exists. The operator resets the password of a teacher account that belongs to the school alone (with or without an email), and Tim SIGRAK resets any school account from the console, including principals and operators; every reset sends a notice to the account's confirmed email when there is one (D-688). An email on a username account is optional (D-688). The email shown on Akun is read-only, and changing it goes through Tim SIGRAK for now. Accepting an invitation marks the email as verified.
Reason: the email is the invitation address and one of the sign-in names (D-611), so changing it needs a verified flow that v1 does not have yet.

### D-184 — Supervisor accounts come with the supervisor portal
Accepted · 2026-11-07 · P5-03b · owner's choice
How pengawas/korwil accounts are created is decided and built with the supervisor portal (P5-09). Until then, Penugasan pengawas in the staff console assigns existing user accounts only.
Reason: invitations always name a school role; a supervisor has none, and the portal defines what the account needs.

### D-211 — New administration features are core; plan mapping set in the console
Accepted · 2026-12-13 · P4-04, RS-71 · owner's choice
Every feature accepted in P4-04 starts as a core feature. Which features are core and which are add-ons is not fixed in code: Tim SIGRAK sets it per feature in the internal console (admin role, approved by Pemilik, D-561), and the app reads that mapping. The D-158 add-on list becomes the starting configuration, changeable the same way.
Reason: the owner wants to decide packaging later, from real use, without a release.

### D-213 — AI drafts the catatan wali kelas
Accepted · 2026-11-08 · P4-04 · owner's choice
The rapor's catatan wali kelas may be drafted by AI from attendance counts, note types, and per-TP results, under the existing rule that no student name or personal data goes into a prompt (`PromptDataGuard`, D-036). The homeroom teacher edits and approves the draft.
Reason: saves the homeroom teacher time on 20–30 notes per semester, without exposing student data.

### D-214 — Teacher assessment and class features accepted
Accepted · 2026-11-08 · P4-04 · owner's choice
In scope: full 12-component rapor with a Fase A "without numbers" option (H1), kokurikuler assessment per dimensi profil lulusan (A5), remedial and enrichment from per-TP analysis (A1), KKTP per TP (A3), start-of-year diagnostic assessment (A2), semester teacher reflection pre-filled from journals and scores (A4), 7 KAIH tracker with a printable home sheet (A6), item analysis (A7), class agreement and positive-discipline notes (A8), student work portfolio with photos (A10), and effective weeks printed with Prota/Promes (A11).
Reason: these extend the CP → RPM → jurnal → asesmen → rapor chain no competitor covers.

### D-215 — Homeroom features accepted; parent messages as plain WhatsApp links
Accepted · 2026-12-13 · P4-04, RS-78 · owner's choice
In scope: early absence warning (H2), kenaikan kelas meeting sheet and berita acara (H3), grade 6 graduation with SKL and ijazah data (H4), home visits and light health data (H7, H8), and messages to parents (H6). Parent messages are ready text opened in the teacher's own WhatsApp through a plain `wa.me` link: no WhatsApp API, no links into SIGRAK, and a contact log. A fuller parent channel is later; attendance messages follow D-608 (a WhatsApp gateway later, with parents' consent). Health data is sensitive: never sent to AI, visible to the class's teachers, operator, and principal only; leave attachments such as sick notes follow D-607 (Guru BK by default, guru piket and wakil kepala if the school adds them, every opening logged).
Reason: owner's choice; keeps D-010 (no parent accounts, no public links).

### D-216 — Ekstrakurikuler and Pramuka early in v1
Accepted · 2026-11-08 · P4-04 · owner's choice
Ekstrakurikuler records (activities, pembina, members, attendance, rapor description), with Pramuka offered by default, are built early in v1 rather than held with Buku Induk. The Dapodik import of ekstrakurikuler members stays with P4-01 (D-654).
Reason: Permendikdasmen 13/2025 makes kepanduan mandatory to offer, and the rapor needs it.

### D-217 — Principal, operator, and supervisor features
Accepted · 2026-11-08 · P4-04 · owner's choice
In scope: supervisi akademik for Pembelajaran Mendalam (K2), bukti dukung kinerja download for Ruang GTK (K3), pembagian tugas with JTM and an SK (K4), budaya sekolah aman with tata tertib, SOP, and an internal incident log but no public channel (K8), complete student transfers with the 14-working-day Dapodik reminder (O2), school inventory (O4), cross-school recap (P2) and Pembelajaran Mendalam mentoring for supervisors (P1). Penyusun KSP and evaluasi KSP (K1, K6) come after v1 and build on the starter template (D-209). Not needed now: teacher and staff attendance (K9), since schools already have it from staffing systems.
Reason: owner's choice.

### D-218 — e-Rapor SD and RDM export after the Asesmen slice
Accepted · 2026-11-08 · P4-04 · owner's choice
The export in the import layout of e-Rapor SD and RDM (Rapor Digital Madrasah) is built right after slice 6 (Asesmen), not left as an open later item.
Reason: removes double entry, the strongest argument for MI.

### D-219 — No BOS/RKAS reports; student savings recap in scope
Accepted · 2026-11-08 · P4-04 · owner's choice
Reports tied to BOS or RKAS are not in the app. A student savings (tabungan) ledger and recap per class and per school is in scope, next to Keuangan kelas: integer rupiah, deposits and withdrawals per student, printable recap.
Reason: ARKAS and e-RKAM own BOS reporting (see also D-025); savings are common in SD/MI and kept by hand today.

### D-220 — Upcoming and later features
Accepted · 2026-11-08 · P4-04 · owner's choice
Shown as upcoming (future features): parent portal, SPP, MBG log, perpustakaan. Later candidates, not shown: kartu pelajar, persuratan, monthly school report (laporan bulanan), accreditation readiness.
Reason: owner's choice; the parent portal would reopen D-010 when it starts.

### D-221 — Owner samples as starting formats for SK and supervision
Accepted · 2026-11-08 · P4-04 · owner's choice
The SK pembagian tugas lampiran and the supervision instrument start from samples the owner supplies (one SD's SK lampiran and the owner's instrument). They are first drafts: the school or Tim SIGRAK adjusts them as rules change, so they are kept as editable templates, not hard-coded.
Reason: matches what schools already use, while staying adjustable.

### D-222 — All 18 teacher supervision instruments in one go
Accepted · 2026-11-08 · P4-12 · owner's choice
The supervision module ships all 18 instruments of `docs/drafts/teacher-supervision-instruments.md` (S-00…S-17, with the PJOK, religion/MI, Bahasa Inggris, and kelas rangkap variants of S-08) together, as editable templates (D-221). The MI version is a first draft and gets a revised version later.
Reason: owner's choice; schools are supervised on the whole set.

### D-224 — Only the principal observes; instrument scores stay with the principal
Accepted · 2026-12-13 · RS-64 · owner's choice; per-teacher figures per D-531
Only the principal fills observation and review instruments for a teacher; no tim kinerja or appointed teachers. Peer reflection (S-13) stays as a discussion record without scores. The pengawas sees school-level recaps of the supervision instruments (S-16), not the principal's per-teacher scores; per-teacher activity figures (plans carried out, journal and evidence coverage) and plan-change records follow D-531.
Reason: owner's choice; observation scores stay between the teacher and the principal, while D-531 opens activity figures to the pengawas.

### D-225 — Murid feedback as class totals
Accepted · 2026-11-08 · P4-12 · owner's choice
Murid feedback (S-12) is gathered in class on paper or cards, and the teacher enters only the count per answer for the class. No per-murid answers are stored, since murid are not users (D-010).
Reason: Permendikdasmen 1/2026 asks for murid reflection each semester; class totals meet it without student data.

### D-233 — Kode Tayang lives at `/pid` on the app host
Accepted · 2026-11-08 · P4-02 · owner's choice
The Kode Tayang page for Game kelas is at the path `/pid` on the app host (`APP_HOST`), not on a `papan.` subdomain and not at `/papan`. The IFP opens it, shows the code or QR, and runs the present-only session there.
Reason: owner's choice; one hostname less to set up and route.

### D-240 — Teaching assignments: no row means no teacher yet
Accepted · 2026-11-09 · P5-03d · implements D-032 and the data model's `teaching_assignments`
`teaching_assignments.teacher_id` stays `NOT NULL`: a class subject without a row has no teacher yet, and the Kelas page lists every subject from `SubjectsForGrade` (D-230) with its row, if any. When a class gets a homeroom teacher, each class-teacher subject without a row goes to that teacher; guru mapel subjects wait for the operator. A new homeroom teacher takes over the rows the previous one held in that class, and rows the operator gave to others stay; removing the homeroom teacher removes the rows they held. Changing a class's grade drops the rows for subjects the new grade does not take. A row for a subject the school later switches off is kept and shown as "Tidak diajarkan lagi" until the operator clears it. Teachers are picked by their teacher membership's `public_id` (DB-11, D-182) and must be active teachers of the school.
Reason: the data model's "the rest wait for the operator" without a nullable teacher column, and no silent loss of the operator's choices.

### D-241 — Academic years and classes in the operator portal
Accepted · 2026-11-09 · P5-03d · applies DB-11 and D-149
`academic_years` and `classes` get a `public_id` (UUIDv7) for URLs: `/tahun-ajaran/{academicYear}/ubah`, `/kelas/{class}`, `/kelas/{class}/guru-mapel`. A year's name follows its start date (`2026/2027`) and is not typed; a year lasts at most 12 months and does not overlap another year of the school; the form suggests the year after the latest one (1 July to 30 June, semester 2 from 1 January). The "current" year is the one that includes today, else the next one, else the latest. A year with classes cannot be deleted; deleting a class removes its assignments. Class names are free text up to 20 characters, unique per year. Only the operator uses these pages for now; principals and teachers get their views with P5-09 and Kelas Saya.
Reason: DB-11 needs public ids for rows in URLs; deriving the name keeps it in step with the dates.

### D-242 — Copy classes into a new academic year
Accepted · 2026-11-09 · P5-03h · owner's choice
When a new academic year is created, the operator can copy the classes of the previous year. Each class name is copied with the grade moved up one (4A becomes 5A). Homeroom teachers and subject teachers are left empty so they are filled in again. Students move later through Kenaikan in the student slice.
Reason: schools keep the same class set from year to year; teachers change, so assignments are chosen again.

### D-243 — Copy classes: grade 6 is not copied
Accepted · 2026-11-09 · P5-03h · owner's choice, applies D-242
Grade 6 classes are not copied (they graduate). Grade 6 in the new year comes from last year's grade 5.
Reason: there is no grade 7 in SD/MI.

### D-244 — Copy classes: optional new grade 1 classes
Accepted · 2026-11-09 · P5-03h · owner's choice, applies D-242
The copy dialog has a checkbox, on by default, to recreate last year's grade 1 classes with the same names (1A, 1B) for the new intake.
Reason: after the move-up there is no grade 1 left, and most schools open the same grade 1 classes each year.

### D-245 — Copy classes: names without a leading grade number
Accepted · 2026-11-09 · P5-03h · owner's choice, applies D-242
Only a name that starts with the class's grade number gets the new number (`4A`, `4 B`, `4-Umar` → `5A`, `5 B`, `5-Umar`). Other names (`Kelas Merah`) keep their name and move up a grade; the operator can rename them. If two copied names would clash in the new year, the later one gets the new grade added (`Kelas Merah 5`), cut to the 20-character limit (D-241).
Reason: free names carry no grade to change; a clash must not stop the whole copy.

### D-246 — Copy classes only into an empty year
Accepted · 2026-11-09 · P5-03h · owner's choice, applies D-242
Copying works only when the target year has no classes; otherwise it is refused and the copy button is hidden. The source is the school's latest year that starts before the target year.
Reason: a second copy would duplicate or mix classes; refusing keeps it safe to retry.

### D-247 — Timetable: breaks and non-lesson rows are recorded
Accepted · 2026-11-09 · P5-03e · owner's choice, refines the data model's `timetable_slots`
A class timetable has lesson rows and non-lesson rows: Istirahat, Upacara, and Kegiatan (with an optional label such as "Senam" or "Literasi"). `timetable_slots` gets `kind` ∈ {`lesson`,`break`,`ceremony`,`activity`} and `label` (nullable); `subject_id` is set only for lessons and `jp` is 0 for other rows (CHECKs). The operator types the start and end time of each row, so a shorter Friday or Saturday is just other times; `period_no` is the row's place in the day, recomputed from the start times, and never typed.
Reason: the owner wants breaks and ceremonies visible in the timetable.

### D-248 — Timetable: teacher clashes are refused
Accepted · 2026-11-09 · P5-03e · owner's choice
Saving a lesson row is refused when its teacher already has a lesson in another class that overlaps it on the same day; the message names the class and the time. Rows of one class may not overlap either. Picking a guru mapel on the Kelas page is refused the same way when it would make a clash. A clash that comes from a homeroom change is shown as a warning on the Jadwal page until the operator fixes it.
Reason: the teacher's timetable feeds RPM scheduling and Jurnal, so it must be right.

### D-249 — Timetable: the teacher follows the class's teaching assignments
Accepted · 2026-11-09 · P5-03e · owner's choice, refines the data model's `timetable_slots.teacher_id`
A lesson row's teacher is the teacher of that subject in that class (`teaching_assignments`, D-240). The table has no `teacher_id` column: the teacher is read through the assignment, so changing a teacher on the Kelas page changes the timetable with it. A subject without a teacher cannot be put on the timetable; a row whose assignment is cleared later stays and shows "Belum ada guru".
Reason: one place to set teachers; a copied column could drift from the assignments.

### D-250 — Timetable: lesson hours must match the allocation
Accepted · 2026-11-09 · P5-03e · owner's choice
A subject's JP per week on the timetable must equal its allocation for the class (`SubjectsForGrade`, D-230). A row that would put a subject over its allocation is refused; the Jadwal page lists each subject's scheduled and allocated JP and calls the timetable complete only when every allocated subject matches. Subjects without an allocation (optional content) have no cap. 1 JP = 35 minutes (data model); the JP of a row is suggested from its length and the operator may change it (1–4).
Reason: the curriculum allocation is binding; the timetable is filled row by row, so "under" can only be shown, not refused.

### D-251 — Timetable: religion lessons run in parallel
Accepted · 2026-11-09 · P5-03e · owner's choice, refines D-248 and D-250
Lessons of different religion subjects (the six Pendidikan Agama subjects) may share the same time in a class, since students split by religion; any other overlap in a class is still refused, and every teacher is still checked for clashes. A religion subject counts towards "complete" only when it has a teacher in that class; a religion without a teacher is shown as not counted.
Reason: all six religions are in the structure at 3 JP, but a class only teaches the religions of its students, at the same hour.

### D-260 — One conflict checker, rules added per slice
Accepted · 2026-11-09 · P5-03i · owner's choice
`app/Calendar/ConflictChecker` checks every dated item with the same messages. P5-03i covers calendar events and the timetable; supervision schedules and Agenda & Rapat add their rules in P5-09. Refused: an assessment (STS/SAS) on an active joint-leave day. An assessment on a national holiday gives a warning by default; the setting `calendar.exam_on_national_holiday` can switch it to refuse (D-574). Warning only: an event on a Sunday or outside the class's school days, an event at the same time as a meeting (rapat), supervision on a non-effective day.
Reason: one place for clash rules without holding the calendar back until P5-09.

### D-261 — Calendar change impact preview
Accepted · 2026-11-09 · P5-03i, P5-04 · owner's choice
When the operator saves an event and the change would move RPM meetings, they first see the impact ("12 pertemuan RPM di 6 kelas akan bergeser") and confirm. Nothing is shown when there is no impact. Afterwards teachers get the shift preview with Batalkan (D-274). There is no draft calendar table.
Reason: keeps the legacy app's kaldik calon idea without a second calendar.

### D-262 — Draft timetable generator
Accepted · 2026-11-09 · P5-03j · owner's choice
"Susun draf jadwal" for one class or all classes uses the operator's day frame, the JP allocation (D-230), the teaching assignments, and locked slots. Hard limits (D-248…D-251, locked slots untouched) cannot be changed. Soft preferences are on/off switches per school, without numeric weights: at most 2 consecutive JP per subject per day (3 for PJOK), PJOK before 10.00, Matematika and Bahasa Indonesia early, spread over the week, no split across a break. The output is always a draft with a comparison screen and the reasons for JP that could not be placed; every save passes the D-248…D-251 validator. It runs as a `default` queue job (about 10 s per school), with Acak ulang.
Reason: P5-03e (manual) is done; switches are simpler for operators than weights.

### D-264 — Completeness windows
Accepted · 2026-11-09 · P5-07, P5-09 · owner's choice
Windows: Hari ini, Minggu ini, Semester ini. Hari Ini opens on Minggu ini, Pantau Guru on Semester ini. The principal and the supervisor may also pick a free date range for prints and reports; teachers get the fixed windows only.
Reason: a simple teacher view, while leaders still get report periods.

### D-266 — "Siapkan besok"
Accepted · 2026-11-09 · P5-07 · owner's choice
On Hari Ini, tomorrow's slots without an RPM meeting show one button that opens the RPM wizard with class, subject, date, and the next ATP topic filled in. Every missing row links to the screen that fixes it.
Reason: turns the completeness list into the next action.

### D-267 — The journal records a meeting's outcome; "terlaksana sebagian"
Accepted · 2026-11-09 · P5-04, P5-07 · owner's choice, refines the data model's `meetings` and `journals`
`journals.status` ∈ {`done`,`partial`,`not_done`} with `not_done_reason`, `not_done_note`, and `unfinished_experiences` (a subset of memahami, mengaplikasi, merefleksi, for `partial`). `meetings.status` ∈ {`planned`,`done`,`partial`,`not_done`} is derived from the meeting's journal and stores no reason. `not_done` shifts later meetings (D-274). `partial` does not shift: the unfinished experiences become a "Lanjutan" block at the top of the next meeting and in Game kelas, and 3 partials in a row for one class and subject trigger the JP balance (D-269). For completeness, `done` and `partial` count as RPM and journal present; `not_done` with a reason counts as a journal and removes the slot from the RPM target.
Reason: one place records the outcome, so nothing is duplicated, and a partial lesson neither repeats the meeting nor hides the gap.

### D-268 — Not-done reasons are required; lost JP recap
Accepted · 2026-11-09 · P5-07, P5-09 · owner's choice
Marking a journal `not_done` needs a reason: Kegiatan sekolah (`school_event`), Guru bertugas di luar (`teacher_duty`), Murid tidak hadir (`students_absent`), Bencana/cuaca (`disaster_or_weather`), Lainnya (`other`, note required). Pantau Guru shows JP lost per reason ("Bulan ini 12 JP hilang karena kegiatan sekolah").
Reason: the recap feeds the review of the calendar and school programme.

### D-269 — One JP balance before SAS (Neraca JP)
Accepted · 2026-11-09 · P5-04, P5-07 · owner's choice, merges U-02 item 3, U-12 item 2, and B-02 item 2
One calculation per class and subject: remaining ATP JP against available slot JP up to the semester's SAS (the calendar's SAS exam event), recomputed after every shift (journal, calendar, timetable, change of the semester-2 start) and after 3 partials in a row. Results: Pas, Kurang n JP, Ada n JP cadangan. When short, one warning with three actions: padatkan or merge meetings (AI section revision), move the topic to the next semester, or accept with a note that appears in the teacher's semester reflection (A4). With a surplus, the app suggests remedial or pengayaan (A1).
Reason: one warning instead of three for the same problem.

### D-270 — RPM readiness per subject
Accepted · 2026-11-09 · P5-04, P5-07 · owner's choice
`app/Content/Readiness/RpmReadiness` per class and subject: Siap (all slots in the next 10 effective days have a meeting), Segera habis (meetings run out within 4–10), Perlu RPM (an empty slot within 3 effective days, or a past slot without RPM, naming the first empty date), and grey Tidak ada jadwal / Belum ada ATP. Shown in Buat (subject card with ATP progress), Hari Ini (yellow and red only), and Pantau Guru (counts). The defaults 10 and 3 are set by Tim SIGRAK in the console; a school operator may override them for the school, not per teacher.
Reason: central defaults, with room for schools with a different rhythm.

### D-271 — Readiness and JP balance Kabar go to teachers only
Accepted · 2026-11-09 · P5-07 · owner's choice
Teachers get a Monday 06.00 WIB summary ("2 mapel perlu RPM, 1 mapel kurang JP") and an immediate Kabar when a subject turns Perlu RPM or its balance turns Kurang, at most once per subject per day, each with an action button. The principal gets no Kabar for these and sees per-teacher counts in Pantau Guru only.
Reason: nudges the teacher without flooding the principal.

### D-272 — Semester-2 RPMs may be drafted early
Accepted · 2026-11-09 · P5-04 · owner's choice, clarifies `content-engine.md` scheduling
Teachers may create semester-2 RPMs at any time. Their meetings are placed only from `academic_years.even_semester_starts_on`, and Buat shows "Dijadwalkan mulai [tanggal]". When the operator changes that date, semester-2 meetings are rescheduled with the D-274 preview, a Kabar, and a `meeting_schedule_history` version.
Reason: teachers plan in the December break without breaking the data rule.

### D-273 — "Pasang ke jadwal" for RPM lepas jadwal
Accepted · 2026-11-09 · P5-04 · owner's choice
An RPM lepas jadwal (`planned_on` NULL) can be placed on one class's timetable from a start date, with the same preview as a shift. From then on it counts in ATP progress, readiness, the JP balance, and completeness.
Reason: a stand-alone RPM can still join the plan later.

### D-274 — RPM shifts are automatic, shown, and undoable; Promes shows plan vs actual
Accepted · 2026-11-09 · P5-04 · owner's choice (Part B Q1)
Every shift (journal, calendar, timetable change) applies automatically and shows "2 pertemuan bergeser: Pertemuan 3 → Kamis 13/11, …" with Batalkan, which restores the previous `meeting_schedule_history` version. The Promes print gets a second view, Realisasi, built from journals: planned week against actual week per topic.
Reason: the reflow stays, but the teacher sees what moved and can undo it.

### D-275 — RPM copy for a parallel class, without AI
Accepted · 2026-11-09 · P5-04 · owner's choice (Part B Q3)
"Pakai untuk kelas lain" copies an RPM to a parallel class of the same grade and subject with no AI call; its meetings are placed on the target class's timetable. Each copy then lives on its own (edits, journals, shifts).
Reason: a guru mapel teaches the same topic to several classes; this saves quota.

### D-276 — Restore curriculum defaults
Accepted · 2026-11-09 · P5-04 · owner's choice
Kurikulum gets "Pulihkan bawaan" per topic and "Reset semua penyesuaian". Only the principal or operator can use them, with confirmation and an audit log. Old `school_topic_changes` stay as history (marked reverted) and are never deleted. Existing RPMs do not change.
Reason: a safe way back without losing history.

### D-278 — Berkas Administrasi: one semester bundle
Accepted · 2026-11-09 · P5-07 (teacher), P5-09 (principal) · owner's choice, merges usulan-01 U-03 and Part B B-10 (Q6)
The feature is named **Berkas Administrasi** ("Paket" stays for Paket Soal TKA and XP-6 packages). Its home is Dokumen Saya; the principal opens it for one teacher from Pantau Guru; Hari Ini shows a shortcut only near the end of a semester. Profiles: Standar SIGRAK (default; S-01 order, plus S-15 for a wali kelas), Format Kudus (24 components for guru kelas, 18 for guru mapel), and a K3 preset on the same builder. Range: current semester, school year, or free dates, for teachers too. Contents: cover, completeness summary sheet (D-263), contents page, a title page per part, and a NIHIL page for an empty part; BK notes are never included. Output: one merged PDF by default, a ZIP of separate PDFs as an option, no DOCX. Files are kept 7 days, then deleted, and reused while the data is unchanged.
Reason: "Berkas" does not clash with Paket Soal TKA, and one builder serves the teacher, the principal, and K3.

### D-279 — Principal downloads a whole school's Berkas
Accepted · 2026-11-09 · P5-09 · owner's choice
The principal can download every teacher's Berkas Administrasi for a semester as one ZIP with one PDF per teacher, built as a job on the `exports` queue.
Reason: one PDF per teacher avoids a single thousand-page file.

### D-281 — Document approval (pengesahan) with a verification code
Accepted · 2026-11-09 · P5-09 · owner's choice (usulan-01 W-2), keeps D-010
RPM, Prota, Promes, rencana asesmen, and Berkas Administrasi can be sent with **Ajukan pengesahan**; the principal approves or returns them with a note in the Validasi queue (apart from the D-019 curriculum flow). Approval stores a SHA-256 `content_hash` of the canonical revision text and a 10-character code. Prints carry QR, code, and "Disahkan melalui SIGRAK, [tanggal]" only while the active revision equals the approved one; otherwise the status is "Berubah setelah disahkan". For a Berkas the one QR sits in the principal's signature column on the summary sheet. `/verifikasi/{code}` and "Periksa kode pengesahan" work only after login, for that school's members and its assigned supervisor; anyone else gets "Kode tidak ditemukan atau Anda tidak berwenang". Only a principal of that school can revoke an approval. The term is "pengesahan dokumen", never "tanda tangan elektronik".
Reason: internal school proof without a public page and without a legal e-signature claim.

### D-283 — Print rules: cover, margin profiles, landscape, NIHIL
Accepted · 2026-11-09 · P5-04 · owner's choice, refines XP-7 and D-031
A shared black-and-white cover for book-type documents and Berkas: no page number; document year by semester (semester 1 = first year of the school year, semester 2 = second year, annual = current year); optional school logo upload, no bundled government logos; the letterhead goes on the first content page after the cover. `school_print_settings.margin_profiles` holds three school-editable profiles in mm: Buku administrasi 15/12/15/25, Dokumen ajar 20/20/20/20, Lembar tunggal 15/15/15/15, plus a duplex option that mirrors left and right margins on even pages. Tables with 9 or more columns print landscape unless the template says otherwise. An empty table gets one full-width "NIHIL" row.
Reason: owner accepted the four usulan-01 U-15 rules and their defaults.

### D-284 — Automatic letterhead from the school profile
Accepted · 2026-11-09 · P5-04 · owner's choice, extends D-031
A school without a letterhead image can press "Buat kop otomatis": SIGRAK composes a PNG from the logo, name, address, and contact in the school profile and saves it as an ordinary, replaceable letterhead. The letterhead stays an image.
Reason: helps schools with no designed kop while keeping the one-image model.

### D-285 — Completion sound and screen notification
Accepted · 2026-11-09 · P5-04 · owner's choice
When an AI generation finishes or fails, an export or Berkas is ready, or an answer-sheet sync finishes, there is always a toast and a Kabar entry; sound only adds to that. Sound is on by default with the Lembut pattern (three Web Audio patterns: Lembut, Lonceng, Tegas; failure sounds different) and plays only while the tab is visible. A screen notification shows only while the tab is hidden; permission is asked at the first generation. Settings live in Akun > Tampilan and are stored on the server per user.
Reason: information never depends on sound alone, and settings follow the user across devices.

### D-286 — Answer-sheet scanning (Pindai LJK) is core in P5-08
Accepted · 2026-11-09 · P5-08 · owner's choice (usulan-01 W-3)
Pindai LJK is built in the Asesmen slice as its own task. Kartu Jawab (D-174) later reuses its camera and roster-mapping code. The fast score grid (grid cepat) also stays in P5-08.
Reason: summative scores should not wait for the last Game kelas step.

### D-287 — Answer-sheet content and scanned forms
Accepted · 2026-11-09 · P5-08 · owner's choice
The QR holds only the sheet's random `public_id`; the server maps sheet → assessment → student → `layout_version`. Scanned forms: PG (A–D or A–E), PG Kompleks (MCMA), Benar-Salah and PGK Kategori (one B/S row per statement), and Menjodohkan (one bubble row per pair). Isian and Uraian are entered by hand. Scanning runs on the device, and sheet images are never uploaded.
Reason: no guessable student data on paper, and every auto-gradable Bank Soal form is covered.

### D-288 — Answer sheet as paper backup for Simulasi TKA, later
Accepted · 2026-11-09 · after P5-08 · owner's choice
The same answer sheet becomes the paper fallback for Simulasi TKA when a school lacks devices, added after Pindai LJK exists. It is not part of P5-06.
Reason: keeps the slice order.

### D-289 — Offline: read-only RPM meetings and the scan queue
Accepted · 2026-11-09 · P5-07, P5-08 · owner's choice (Part B Q9)
Besides attendance, journal, and student notes, two things work offline. (1) The Di Kelas cache holds today's and tomorrow's RPM meetings, read-only, text only. (2) Pindai LJK: the assessment data (key, roster, sheet map) is downloaded when the scan page opens online; scan results (answers read and confidence, no images) queue on the phone with `client_uuid`; the teacher can review and confirm offline. Confirmed results reach `scores` only after sync, and a Kabar reports sync done or a conflict. Editing, AI, and everything else stay online-only.
Reason: classrooms often lack signal; the PWA scope otherwise stays small.

### D-293 — Bank Soal output: per-item data, six derived prints
Accepted · 2026-11-09 · P5-05 · owner's choice
The AI fills only per-item data (type, stem, options, key, explanation, indicator, `kode_tp`, cognitive level, difficulty). Kisi-kisi, naskah, kunci, pembahasan, indikator, and kartu soal are rendered from that data with no extra AI call and follow item edits.
Reason: always consistent, and cheaper on quota.

### D-294 — Item library across Bank Soal documents
Accepted · 2026-11-09 · P5-05, P5-08 · owner's choice (Part B Q4)
`question_items` indexes every Bank Soal item (document, position, type, `kode_tp`, cognitive level, difficulty, last use, stats) and stays in sync with the document content, which remains the source for rendering. The wizard's "Ambil dari soal saya dulu" fills the composition from matching items and asks the AI only for the gap; recently used items are not skipped but marked "pernah dipakai" with date and class. After an assessment, item analysis (A7) writes real difficulty and discrimination back to the item.
Reason: SD item pools are small; a hard skip would force more AI calls.

### D-295 — Daya serap print and Kelompok belajar
Accepted · 2026-11-09 · P5-08 · owner's choice
"Analisis Daya Serap" is a print layout and search alias of Analisis per TP, not a separate page. Kelompok belajar per TP (perlu bimbingan, cukup, siap pengayaan) can be adjusted by the teacher; the next RPM wizard for that subject offers the group counts as kondisi murid, counts only, never names (PromptDataGuard).
Reason: the familiar print stays, and the result feeds the next lesson.

### D-296 — LKPD blocks for grades 1–3
Accepted · 2026-11-09 · P5-05 · owner's choice (Part B Q10)
A fixed set of LKPD blocks drawn by the renderer, as with TKA figures (D-030, no AI images): `trace` (letters, numbers, Arabic letters for MI), `match_lines`, `cut_and_stick`, `colour_by_rule`, `count_pictures` (bundled pictograms), `fill_table`, `short_answer`. The AI picks blocks and fills text and data; the wizard suggests blocks by phase, Fase A first.
Reason: lower-grade worksheets are mostly visual.

### D-297 — Piket: generated groups with rotation, tasks, and absence marks
Accepted · 2026-11-09 · P5-07 · owner's choice, merges usulan-01 U-07 and Part B B-13.1
*Bagi otomatis* splits the class's active students over its school days (5 or 6), balanced by count and by gender (each difference at most 1); optional rotation every 1, 2, or 4 weeks; optional per-student tasks rotating inside the group, with a list the wali kelas can edit. The result is a draft, editable by drag and drop, then saved and printable. Mutasi keluar removes a student from the group; a new student joins the smallest group and the wali kelas gets a Kabar. A student recorded absent today is only marked "tidak hadir" on today's list, and their task passes to another member of the same group: no substitute from another group, no "owed" duty.
Reason: keeps the roster correct without punishing absence.

### D-298 — Piket on the Game kelas idle screen, school's choice
Accepted · 2026-11-09 · P5-07 · owner's choice
Today's piket group and tasks may show on the Game kelas idle screen when the school switches it on (off by default), with first or short names only.
Reason: the school decides what goes on the shared screen.

### D-299 — Class-cash report may be shared by hand; no money reminders
Accepted · 2026-11-09 · P5-07 · owner's choice, applies D-215 (H6)
The wali kelas may share a class-cash transparency report (income including voluntary contributions, expenses, balance) as `wa.me` text or a print, sent by hand from their own WhatsApp whenever they choose; the app never schedules or reminds. There is no collection template and no per-student money message to parents. The shared report shows totals by default; the wali kelas may choose to include per-student detail.
Reason: transparency to the paguyuban without pressure to pay. Per-student detail kept by the owner on 2026-12-13 (RS-64) against the research advice of totals only.

### D-300 — Voluntary class contributions (sumbangan sukarela)
Accepted · 2026-11-09 · P5-07 · owner's choice (usulan-01 W-4), within D-158 and D-211
Kelas Saya > Keuangan gets *Sumbangan sukarela*: kinds (`class_contribution_kinds`: name, purpose, optional agreed amount per student, period, optional link to meeting minutes) and receipts per student (`class_contributions`), each receipt automatically one `class_finance_entries` income row. The recap shows the total received, the number of contributors, and "sisa dari kesepakatan" only when an agreed amount is set. The words "tunggakan", "kurang bayar", and "belum lunas" are never used in UI, prints, or `lang/id` (tested). It follows the school's Keuangan switch, and switching it on shows a note that mandatory fees are not allowed in public schools.
Reason: matches how classes collect money, in rule-compliant language, with one cash source. Kept by the owner on 2026-12-13 (RS-64) although the research advises no amount per child and totals only in shared reports (Permendikbud 75/2016 Ps 12, Ombudsman); the banned words stay banned.

### D-301 — Student savings follow the student; handover on leaving
Accepted · 2026-11-09 · P5-07, P5-08 · owner's choice, details D-219
The savings book belongs to the student: `savings_entries` (`school_id`, `student_id`, `class_id` at transaction time, `kind` ∈ {`deposit`,`withdrawal`,`closing_withdrawal`}, `amount` bigint > 0, `occurred_on`, `recorded_by`); balance = sum per student per school. When kenaikan is set, the balance moves with the student without a transfer entry, and the old class recap closes with "Saldo dibawa ke kelas [x]". On graduation or mutasi keluar with a balance above 0, the app prepares a berita acara penyerahan tabungan (signed by wali kelas, parent or guardian, and principal) and a closing withdrawal, recorded in `handover_records` (`student_id`, `amount`, `reason` ∈ {`graduation`,`transfer_out`}, `handed_over_on`, `document_id`). Graduation or transfer is not blocked; "Tabungan belum diserahkan" stays in the wali kelas's Kabar until closed. The kenaikan screen shows balance per student and the class total.
Reason: a balance never stays behind in an old class, and handover leaves a paper trail.

### D-302 — Menu name "Kehadiran"
Accepted · 2026-11-09 · P5-07 · owner's choice, changes the `product-concept.md` menu
Di Kelas > Absensi is renamed *Kehadiran* in UI and prints; help search still finds "absensi". Table names stay (`attendance_records`); the URL path follows D-149 (`/kehadiran`).
Reason: matches the rapor term (ketidakhadiran) and the 2025 assessment guide.

### D-303 — Attendance recap per period and early warning
Accepted · 2026-12-13 · P5-07, RS-78 · owner's choice, details D-215 (H2)
Kehadiran has a recap per week, month, and semester (print and Excel, D-150). The percentage uses the school's formula (D-603). The early warning has two triggers, both changeable or switchable off by the school: days without explanation (tanpa keterangan) bring attendance, by the school's formula (D-603), below 90% in a calendar month, and 3 consecutive school days absent without explanation. A flag shows on the wali kelas's Hari Ini and to the principal, with a suggested action (call via H6, home visit H7).
Reason: a percentage rule as the owner prefers, plus a consecutive-days rule that catches a sudden drop.

### D-304 — Kenaikan and mutasi are drafts until set
Accepted · 2026-12-13 · P5-08 (kenaikan), P5-09 (mutasi), RS-78 · owner's choice
Kenaikan (naik, tinggal, lulus) and mutasi (masuk, keluar, pindah rombel) are saved as drafts that can be edited and printed; the kenaikan draft feeds the H3 meeting sheet. Nothing changes (enrolments, piket, savings) until *Tetapkan*, which takes an effective date and recounts attendance from it; the reason "Salah input" removes the pupil from all recaps (D-614). "Tandai semua naik/lulus" works on the draft.
Reason: the decision comes from the dewan guru meeting; a draft avoids moving students by mistake.

### D-306 — Class inventory is the room view of school inventory
Accepted · 2026-11-09 · P5-09 · owner's choice (Part B Q7), refines D-217 (O4)
An inventory item belongs to the school and sits in a room; the wali kelas edits condition and count for their own room. One record, two views. Tim SIGRAK sets in the console whether the room view needs the class add-on (D-158).
Reason: the same item is not typed twice.

### D-307 — Teacher transfer: what moves and what stays
Accepted · 2026-11-09 · P5-09 · owner's choice (Part B Q8)
On Pindah Sekolah the old school keeps attendance, journals, scores, notes, rapor, and a read-only copy of the teacher's documents. The teacher takes copies of their own documents (RPM, Bank Soal, LKPD, games), their AI keys, and their plan. School-specific parts inside a document (letterhead, school name) are replaced on the first export at the new school.
Reason: school data belongs to the school; the teacher's own work goes with them.

### D-308 — Principal supervision (PKKS / supervisi manajerial) in v1
Accepted · 2026-11-09 · P4-08, P5-09 · owner's choice, extends D-221…D-224
The pengawas supervises the principal in v1: a PKKS / supervisi manajerial instrument set filled by the pengawas, plus a Kinerja Kepala Sekolah evidence download (K3 extended to the principal, for Ruang GTK). The instruments are drafted from current rules (principal performance management, Permendikdasmen 26/2025, IA 2024), checked against a local sample if the owner supplies one, and kept as editable templates (D-221). Only the assessed principal and that pengawas see a PKKS result. D-224 still holds for teachers.
Reason: the pengawas portal needs its own supervision duty, and principals need Ruang GTK evidence too.

### D-309 — Pengawas requests sekolah binaan; Tim SIGRAK approves
Accepted · 2026-11-09 · P5-09 · owner's choice, extends D-168 and D-184
A pengawas picks a school (from the NPSN directory or the school list) and requests it as sekolah binaan. Tim SIGRAK approves or rejects in the console, and the principal is notified. Staff can still assign and revoke directly. School data opens only after approval.
Reason: cross-school access stays under Tim SIGRAK's control.

### D-310 — Pusat Tindak Lanjut
Accepted · 2026-11-09 · P5-09 · owner's choice
One follow-up list per role that reads existing records, with no new table: RTL from S-09/S-10, the S-17 programme, pengawas visit follow-ups (P1), PKKS follow-ups, and returned validations, each with status and due date. Teachers see their own, the principal the school's, the pengawas school-level and PKKS items only (D-224).
Reason: follow-ups spread across modules get lost.

### D-311 — Pengingat with read and acted-on status; never "teguran"
Accepted · 2026-11-09 · P5-09 · owner's choice
The word "teguran" is not used. A Pengingat from the principal to a teacher moves Terkirim → Dibaca → Ditindaklanjuti; the teacher marks the last step. The pengawas sends pengingat to the principal, never to teachers. The B-12 limit of one Ingatkan per item per teacher per week applies.
Reason: a supportive tone, while the sender still sees the result.

### D-312 — Suggested scores for S-01 and S-15
Accepted · 2026-11-09 · P5-09 · owner's choice, refines D-222 and D-223
For the S-01 and S-15 checklists, SIGRAK suggests 0 when the data is missing and 1 ("ada, belum diperiksa") when it exists, taken from the completeness service (D-263). The principal raises an item to 2 ("sesuai") or changes it; an item counts toward the total only after the principal confirms it.
Reason: saves the principal's time while the judgment stays with them.

### D-313 — Findings bank per supervision item
Accepted · 2026-11-09 · P5-09 · owner's choice
Each instrument item has ready phrases for strengths, priorities, and RTL, seeded by Tim SIGRAK as editable template data (D-221); a school can add its own. The principal picks a phrase and edits it. No AI.
Reason: faster, more consistent feedback.

### D-314 — Console access is role-based, with an editable matrix
Accepted · 2026-12-13 · RS-71 · owner's choice (interview)
Console access goes through the staff roles of D-339. Every console feature names the powers it needs; which role holds which power is a matrix that Pemilik and Admin edit in the console ("Peran", D-481). Code holds the list of powers and the starting matrix. Safeguards: an Admin never changes their own roles or powers, nor the Pemilik role; every change by anyone other than Pemilik waits for Pemilik's approval (D-561); every change is logged and can be restored (D-560).
Reason: the owner wants SIGRAK configurable with as little hardcoding as possible (D-557).

### D-315 — AI model per purpose set in the console
Accepted · 2026-11-09 · console, with P5-04 · owner's choice
An admin sets the active model and an ordered fallback list per purpose (not per template) in the console. Every change is logged. A test button calls the model with a Tim SIGRAK key, never a teacher's key.
Reason: model names change often; switching should not need a deploy.

### D-316 — Kesehatan Sistem page
Accepted · 2026-11-09 · console, with P5-04 · owner's choice
One page shows queue sizes and failed jobs, free disk, generations per day, AI errors per day, and the last backup time. Alerts stay with the server monitoring.
Reason: one place for staff to see the system's state.

### D-318 — Read-only Arsip Tahun Ajaran; retention set in the console
Accepted · 2026-12-13 · console, school app, RS-71 · owner's choice
A closed academic year becomes read-only: it can be viewed and downloaded but not changed. Retention per data type is set by an admin in the console, starting from the current values (D-118 usage logs 1 month, D-153 last 5 revisions); every change is logged and waits for Pemilik's approval (D-561). Starting floors: rapor, leger, graduation data, and buku induk are never deleted automatically, and supervision and PKKS results are kept at least 5 years. The floors themselves are settings too, changed by Pemilik only (D-557), for example when a regulation changes.
Reason: older years stay available for accreditation.

### D-319 — Targeted Kabar from Tim SIGRAK; kecamatan on schools
Accepted · 2026-11-09 · console · owner's choice, extends D-169
A Kabar from Tim SIGRAK targets all schools, a kabupaten, a kecamatan, a level (SD/MI), and/or roles, with a start and end date. `schools` gets a district (kecamatan) column filled from the NPSN directory, so console lists of schools and users filter and group by kabupaten and kecamatan.
Reason: regional notices reach only the people they concern.

### D-320 — Help-request status
Accepted · 2026-11-09 · console · owner's choice
Minta Bantuan requests have the statuses Baru, Diproses, Selesai, visible to the sender. Staff change the status in the console, and the sender gets a Kabar.
Reason: users see that their request is handled.

### D-321 — "Versi baru tersedia" banner
Accepted · 2026-11-09 · P5-07 · owner's choice
After a new release, the app (PWA, including offline Di Kelas) shows "Versi baru tersedia, muat ulang". The offline queue is synced before the reload.
Reason: prevents stale assets and lost offline data after a deploy.

### D-322 — Legacy app features not carried over
Accepted · 2026-11-09 · P4-13 · from the usulan-01 walk-through, consistent with earlier decisions
Not re-adopted from the legacy app: the free generator and Bahan Tayang, SMP–SMA levels, a mandatory AI key at activation, shared default passwords (an initial password that must be changed at the first sign-in is allowed, D-611), browser-screenshot PDFs (html2canvas/html2pdf), the 15-minute idle logout, exam mode (D-026), public verification pages (D-010, D-281), and the terms siswa, P5, taraf serap, and teguran. Deferred to a later proposal (usulan-02): an AI draft score for S-04 Telaah RPM and "Cocokkan berkas" (comparing an uploaded PDF with an approval).
Reason: these either conflict with existing decisions or the 2025–2026 rules, or need more testing first.

### D-325 — Answer-sheet layout follows the schools' own format
Accepted · 2026-11-09 · P5-08 · owner's choice, refines D-287
The printed LJK looks like the sheet schools already use: a header with Mata Pelajaran, Kelas, Nama, and Nomor; PG items in two columns of letter boxes (A–D, or A–E when used) that the student crosses out; numbered lines for Isian Singkat and Uraian. SIGRAK adds four corner markers and the QR (D-287). The scanner accepts a cross or a filled box; two marks or a scribbled correction are marked yellow for the teacher to check. The other scanned forms (PG Kompleks, Benar-Salah, Menjodohkan) use the same letter-box style. Isian and Uraian take a per-item score that can be above 1 (partial credit), entered in the score grid.
Reason: students and teachers already know this sheet; SD students need no training for bubbles.

### D-329 — LKPD v1 unchanged; patterns come in waves
Accepted · 2026-11-09 · P4-16 · owner's choice (Q1)
The v1 LKPD template (P5-05) stays as decided: the current output plus the D-296 blocks. Its output schema gains only a `pattern` field, so the pattern library (*Bentuk LKPD*) in `docs/drafts/lkpd-exploration.md` can arrive in later waves without a migration.
Reason: keeps v1 on schedule; the patterns need their own schemas, layouts, and seed data.

### D-330 — LKPD QR codes point straight to the third-party URL
Accepted · 2026-11-09 · P4-16 · owner's choice (Q4), keeps D-010
A `qr_link` block encodes the allowlisted third-party URL itself. There is no public SIGRAK redirect route. A dead link on paper is handled by the stored title and description and the printed no-device fallback task, and by a link checker that warns the teacher in the app.
Reason: no new public route; D-010 stays whole.

### D-331 — Interactive LKPD runs online; a student session is planned
Accepted · 2026-11-09 · P4-16 · owner's choice (Q5), opens a later exception to D-010
Interactive LKPD steps (embeds, H5P, self-check) run online, in the teacher's app and in the IFP present session. A student session for working on a device comes later, with its own design task. It is session-scoped like the exam site (D-027): no student accounts, a code or card per session, no student data beyond the session, and no AI facing students (Gemini terms bar users under 18). Until then, answers come back through paper (Pindai LJK, D-286; Kartu Jawab, D-174) or the teacher's checklist.
Reason: owner's choice; the exam site already shows how a session-scoped student access can stay inside the privacy rules.

### D-332 — LKPD Wave 1: nine patterns
Accepted · 2026-11-09 · P4-16 · owner's choice (Q2)
The first patterns after v1 are Detektif Teks, Peta Cerita, Data Kelasku, Etnomatematika, Misi Petualangan, Tiga Jalur, Tiket Keluar, Kotak Terkunci, and Pikir Komputasional Tanpa Komputer. The Kotak Terkunci code is checked on the teacher's sheet, in the app, or on the IFP (online, D-331).
Reason: owner's choice; adds the escape-room pattern and unplugged computational thinking (strong evidence, KKA through kokurikuler, D-452).

### D-333 — Local context profile per school, seed lists first for Kudus, Jepara, Pati
Accepted · 2026-11-09 · P4-16 · owner's choice (Q3)
A school sets a *Konteks Daerah* profile: local language, foods, crafts, places, festivals, occupations, stories, and themes to avoid. Seed lists start with Kudus, Jepara, and Pati and are reviewed by Tim Validasi SIGRAK (D-113). The AI uses only items from the profile and the seed list, and the teacher confirms them. Items unsuitable for children (for example tobacco) are excluded in the seed data.
Reason: local context has the most consistent research support; the AI must not invent local facts.

### D-335 — LKPD school presets stay inside one school
Accepted · 2026-11-09 · P4-16 · owner's choice (Q7)
A teacher can offer an adapted LKPD to the school library; other teachers of the same school start from it without AI. Sharing across schools is not planned.
Reason: no moderation or licence questions across schools.

### D-336 — All LKPD features are core
Accepted · 2026-11-09 · P4-16 · owner's choice (Q8), under D-211
Every LKPD feature (patterns, blocks, local context, school presets, QR, embeds, interactive steps, and the step that continues in Game kelas) starts as a core Sigrak Guru feature. Game kelas templates stay in the Game kelas add-on (D-158, D-175). The console mapping can still change this (D-211).
Reason: owner's choice; the LKPD is a daily teacher tool.

### D-337 — Third-party embeds only where the licence clearly allows it
Accepted · 2026-11-09 · P4-16 · owner's choice (Q9)
A third-party tool (PhET, GeoGebra, Assemblr EDU, others) is embedded only when its licence clearly allows use inside a paid product like SIGRAK. Otherwise SIGRAK shows a link or QR only (D-330). The licence check is recorded in the embed allowlist.
Reason: PhET and GeoGebra restrict commercial use; Assemblr EDU terms are unverified.

### D-338 — Staff powers and scopes editable in the console
Accepted · 2026-12-13 · RS-71 · owner's choice (interview), with D-314
Pemilik and Admin edit what each staff role may do (D-314) and each staff member's scope: region (province, kabupaten, kecamatan) or a named school list, level, and field (subject group or religion). The D-314 safeguards apply; changes are logged.
Reason: the owner wants roles to follow the team without a release (D-557).

### D-339 — Twelve staff roles, all active
Accepted · 2026-11-09 · P4-17 · owner's choice (RQ2)
Staff roles: Pemilik (`owner`), Admin (`admin`), Validator (`validator`), Penyusun Konten (`content`), Kurator Kurikulum (`curriculum`), Support (`support`), Pemasaran (`marketing`), Penjualan (`sales`), Koordinator Wilayah (`regional_lead`), Keuangan (`finance`), Teknis (`engineer`), and Peneliti (`researcher`, from D-439). All are available from the start. A person may hold several roles, each with its own scope (`staff_role_assignments` replaces `staff_users.role`). Prices move from admin to owner. Powers per role: `docs/drafts/internal-roles.md`. A validator never signs off their own work.
Reason: more content, curated data, and a regional sales network need clear, limited powers.

### D-340 — Payments are confirmed by Keuangan or the owner
Accepted · 2026-11-09 · P4-17 · owner's choice (RQ3)
Penjualan records a payment claim; Keuangan confirms it, or the owner while no one holds the Keuangan role.
Reason: the person who records a payment is not the one who confirms it.

### D-341 — Support may view school data under the school MoU
Accepted · 2026-11-09 · P4-17 · owner's choice (RQ4, refined the same day)
Support can open a school's view read-only without a separate grant, because the MoU signed with each school says Tim SIGRAK support helps the school, including viewing its accounts and data. Religion and health data stay hidden (D-036, D-215). No access log is shown to schools. Tim SIGRAK keeps one internal row per support session (staff member, school, start and end time), not per page view.
Reason: many schools will ask for help; the MoU covers access, and a per-session row is small enough to keep.

### D-342 — Partner programme: teacher communities and resellers
Accepted · 2026-11-09 · P4-17 · owner's choice (RQ5)
Partners (*Mitra*) are teacher communities, including KKG and KKM, and resellers. They get a referral code and a partner report, not a console account. Terms and rewards are designed in a later task.
Reason: owner's choice; partners reach schools in their region.

### D-343 — 2FA with an authenticator app (TOTP)
Accepted · 2026-11-09 · P4-17 · owner's choice (RQ6, refined the same day)
Two-factor sign-in uses a 6-digit code from an authenticator app (TOTP, for example 482 913), built with a mature library, not our own engine. It is required for the Pemilik and Admin roles now and optional for other staff. It can later be offered to every account, teachers included, since teachers already know this flow. There are no recovery codes: a user who loses access asks a SIGRAK admin, who resets the 2FA so the user can enrol the authenticator again. Every reset is logged.
Reason: familiar to teachers, standard, and simple to support.

### D-347 — Assessment AI without student data; names read on the device
Accepted · 2026-11-09 · P4-18 · owner's choice (AQ4, refined the same day), keeps D-023
Teacher-side AI makes instruments, tags misconceptions, and drafts feedback from class patterns. Student names on paper are read by text recognition on the teacher's device and matched to the roster there, so the teacher need not check names by hand. The text of an essay answer, without any student data, may be sent to Google AI for scoring help, and the teacher decides the score. Reading handwriting and voice with AI comes later. No student personal data goes to an AI provider (D-023).
Reason: saves teachers' checking time while staying inside the Gemini terms and UU PDP.

### D-348 — GPK is a teacher assignment
Accepted · 2026-12-13 · P4-18, RS-78 · owner's choice (AQ5)
A guru pendamping khusus is a teacher assigned to certain students, not a new school role. School roles are teacher, principal, operator, supervisor, plus Guru BK (D-522) and Guru piket and Wakil kepala (D-610) from the Profil Jenjang.
Reason: keeps school roles simple.

### D-350 — Sensitive assessment results follow the health-data rule
Accepted · 2026-11-09 · P4-18 · owner's choice (AQ7), applies D-215
Social-emotional, special-needs, and interest-or-talent results are visible to the class's teachers (and the assigned GPK), the operator, and the principal only, never sent to AI, and never shown as permanent labels or diagnoses. Supervisors see class or school totals only.
Reason: children's sensitive data and the risk of labelling.

### D-351 — Assessment Wave A scope
Accepted · 2026-11-09 · P4-18 · owner's choice (AQ8)
Wave A: Peta Asesmen data v1 (literacy, numeracy, DPL, readiness domains; purposes; methods), tags on Bank Soal and LKPD, Rubrik Kinerja, Observasi DPL with phone entry, Cek Kesiapan Awal, and misconception tags on distractors. P5-08 (Asesmen v1) is unchanged.
Reason: paper-first, low risk, builds on v1.

### D-352 — SIGRAK's position: grounded in policy, free to innovate
Accepted · 2026-11-09 · P4-21 · owner's choice (PQ1)
SIGRAK's position is *Berpijak pada kebijakan, leluasa berinovasi*. National standards fix the what and the limits (outcomes, structure, minimum document content, child protection). The school and the teacher choose the how. SIGRAK gives them tools for new ways of learning, and every innovation can show which national element it serves (`docs/drafts/policy-innovation-layers.md` §1–§3).
Reason: the 2025–2026 rules lock outcomes and structure, not methods; aligning with them makes innovation applicable and accountable.

### D-358 — Dasar Kebijakan panel and Cek Keselarasan
Accepted · 2026-11-09 · P4-21 · owner's choice (PQ7)
Every document shows a short Dasar Kebijakan panel (CP, TP, DPL, principles, regulation and rule-set version), read from its taxonomy tags. One checker, Cek Keselarasan, returns block, warning, and hint lines by rule strength (D-353) on save and in principal and supervisor review; it never rewrites the teacher's work. Both start with the RPM in P5-04 and grow with each slice.
Reason: makes innovation accountable without slowing teachers.

### D-370 — Reading essay and handwritten answers on the phone
Accepted · 2026-11-10 · owner's choice, extends D-347; built after Pindai LJK in P5-08
The teacher's phone reads handwritten answers (Uraian, Isian) into text. The teacher sees the photo and the text side by side and corrects misread text; the photo never leaves the phone. Only the answer text, without the student's name, goes to the AI with the key or rubric, tagged with a code of **nomor absen + nomor soal** (e.g. `12-3`). The AI suggests a score and feedback; the teacher decides the score (D-347). SIGRAK maps the code back to the student in that class, so the teacher knows whose answer it is when checking again. The absence number is printed on the sheet. Built as a follow-up task after Pindai LJK, once the text-recognition engine has been tested on samples of SD handwriting.
Reason: saves teachers' checking time while keeping photos and names of children off AI services.

### D-380 — One school calendar, kept by the operator; others propose changes
Accepted · 2026-11-11 · P5-03i · owner's choice
Each school has one calendar of its own. Only the operator changes it directly. Wali kelas, guru mapel, and the principal propose a new event, a change, or a deletion (with an optional reason); the operator approves or rejects with an optional note. A proposal is checked by the same rules when sent and again when approved (ConflictChecker, the school year, the class); the D-261 impact preview runs at approval. Class events (`calendar_events.class_id`, D-258) stay.
Reason: one owner keeps the calendar consistent; teachers still bring their class plans in.

### D-381 — Saving a draft timetable replaces the unlocked rows
Accepted · 2026-11-11 · P5-03j · owner's confirmation of D-262
Saving a draft replaces every unlocked row of each class in the draft, after a confirm dialog; locked rows stay.
Reason: as built in P5-03j; the owner confirmed it.

### D-382 — Standard words instead of "absensi"
Accepted · 2026-11-11 · owner's choice, extends D-302 and LOC-35
UI text never uses "absensi". It uses standard Indonesian words such as kehadiran, ketidakhadiran, and hadir. The banned-words test covers it; help search may still find the old word.
Reason: the owner prefers standard spelling (ejaan baku).

### D-383 — SD says "guru kelas", MI says "wali kelas"
Accepted · 2026-11-11 · owner's choice · follows Permendikdasmen 6/2026 Pasal 18(3)
The teacher who holds one class is called *guru kelas* in SD and *wali kelas* in MI, in the UI, prints, and help. The term comes from the Profil Jenjang (`homeroom_teacher_term`, D-356), so code never checks the level. Code, tables, and roles keep the English `homeroom` names; the JTM default of D-212 is unchanged. Docs and decisions written before this keep "wali kelas" as the general term; for SD read it as "guru kelas".
Reason: Permendikdasmen 6/2026 Pasal 18(3) gives SD class duties to the guru kelas and names wali kelas only for SMP/SMA/SMK; madrasah practice keeps wali kelas.

### D-384 — File names in the principal's school-wide Berkas ZIP
Accepted · 2026-11-11 · owner's choice
Each PDF in the ZIP is named by a running number and the teacher's assignment, never the teacher's name: `03-guru-kelas-4a.pdf`, `07-guru-mapel-pjok.pdf` (the D-383 term for the level). The ZIP holds `daftar-isi.pdf`, which lists number, assignment, and teacher name. XP-33 stays without exception.
Reason: the principal can tell the files apart without teacher names in file names.

### D-385 — Pusat Tindak Lanjut for teachers sits in Hari Ini
Accepted · 2026-11-11 · owner's choice
The teacher's own Pusat Tindak Lanjut is in the Hari Ini menu, next to Siapkan besok.
Reason: follow-ups are daily work, seen every time the app opens.

### D-386 — Ekstrakurikuler and Tabungan in Kelas Saya, Arsip Tahun Ajaran in Tahun Ajaran
Accepted · 2026-11-11 · owner's choice
Ekstrakurikuler and Tabungan stay in Kelas Saya (Tabungan inside Keuangan, which a school may turn off). Arsip Tahun Ajaran stays inside the operator's Tahun Ajaran menu.
Reason: the owner accepted the placements written in the final docs.

### D-392 — Priorities: teachers, principals, supervisors; TKA is a low-priority add-on
Accepted · 2026-11-27 · R0 · owner's choice · refines D-162
Teachers, principals and supervisors are fully integrated first: learning, modul ajar/RPM, Bank Soal, LKPD. The TKA exam is a low-priority add-on, not active in every school (D-158). Users have high-end phones; bundle size is not a concern. No native app; installable PWA, Di Kelas offline stays (D-093).
Reason: where schools get daily value.

### D-393 — Chatbot: two modes on the owner's OpenAI-compatible keys
Accepted · 2026-11-27 · R0 · owner's choice · Fondasi F-019 with one exception (D-394)
The chatbot runs on the owner's OpenAI-compatible API keys (rotation with failover, F-019) and has **two modes**: (1) **system Q&A** for every user: how to use the app, curriculum and regulations (RAG with citations), and short in-page suggestions on content pages; (2) the **school chatbot** of D-394. Quick choices and the app's own Q&A come first, AI last. On content pages the assistant gives **short suggestions only**; full documents stay with the teacher's Gemini keys (D-023). Quotas differ **per subscription plan**, with a monthly budget cap; when a limit is hit the chatbot falls back to quick answers and Q&A. Personal data is masked before matching, sending or storing.
Reason: help without shifting content-generation cost to SIGRAK.

### D-394 — School chatbot under the school–parent agreement
Accepted · 2026-11-27 · R0 · owner's choice · app exception to F-019 ("app content only"), follows F-023
A second chatbot mode answers from the school's own data (for example attendance, scores, follow-ups) for school staff, the principal and the supervisor, inside the logged-in app and only where the school holds the agreement with pupils and parents (F-023, `school-data.md`): agreement version stored, permissions per field group, every answer limited to what the asking role may already see, sensitive views audited. Supervisors see aggregates of their schools.
Reason: the owner wants school data reachable through the chatbot under the existing agreement.

### D-395 — Payments: static micro-business QRIS first
Accepted · 2026-11-27 · R0 · owner's choice · keeps D-091, D-340
Stage 1: a static UMI QRIS from the owner's bank, amount with a unique code, manual confirmation by Keuangan or the owner. Stage 2: dynamic QRIS through an aggregator that accepts individual (NIB) merchants.
Reason: the owner is an individual business; cheapest and simplest start.

### D-435 — Public marketing site on the VPS
Accepted · 2026-11-27 · R0-14 · owner's choice · extends D-389 public pages
`sigrak.com` is served by the same app, server-rendered (D-389). grafana.com is a **structure** reference only (mega menu, solution pages, resources, company and legal footer); its design is never copied. Sitemap, Indonesian paths (D-149):
- product: `/`, `/fitur`, `/untuk-guru`, `/untuk-kepala-sekolah`, `/untuk-operator`, `/untuk-pengawas`, `/sd`, `/madrasah`, `/harga`;
- resources: `/kabar`, `/acara`, `/cerita-sekolah`, `/praktik-baik`, `/apa-yang-baru`;
- company: `/tentang`, `/mitra`, `/karier`, `/kontak`, `/bantuan`;
- trust: `/keamanan`, `/kebijakan-ai`, and a link to the Better Stack status page (D-426);
- legal: `/syarat-penggunaan`, `/kebijakan-privasi`, `/perlindungan-data-murid` (a data-processing agreement for schools under UU PDP).
Kabar, Acara, Cerita Sekolah and the legal pages are edited from the admin panel; legal pages carry a version and a "berlaku sejak" date. Product pages live in code with Codex visuals (D-390). Legal drafts need a lawyer's review before launch.
Reason: one codebase and one deploy; no extra vendor for the public site.

### D-437 — Maps with free tools, coarse locations only
Accepted · 2026-11-27 · R0-14 · owner's choice
- Free tools only: MapLibre with Protomaps PMTiles on R2, or a similar free option.
- Pupils are shown at village (desa) level at most; schools at district (kecamatan) level at least. No home points unless formal consent is added later. Data is used under MoUs with schools, dinas and pengawas.
- Outside the school's own view, counts under 5 show as "<5".
- Uses: principals see pupils' home villages; Tim SIGRAK sees usage by school location; SMP teachers' maps wait for the SMP scope (D-396).
Reason: useful pictures for leaders without exposing where a child lives.

### D-438 — HaKI: materials now, filing after the PT exists
Accepted · 2026-11-27 · R0-14 · owner's choice · follows D-360
A PT will be founded, and the SIGRAK trademark has been checked as usable. Creators are people; the PT holds the rights. The history is written without the legacy app's brand (D-360). Materials (philosophy, history, background, guidebook) are prepared now and filed after the PT exists.
Reason: protect the name and the work under the company that will run it.

### D-439 — Problem-to-solution system: three teams and a fortnightly forum
Accepted · 2026-11-27 · R0-14 · owner's choice · extends the internal roles (D-338…D-343)
Three teams for now, open to more:
- **Tim Lapangan** (support, sales, regional lead, marketing) collects and triages feedback into a **Bank Masalah**.
- **Tim Kurikulum & Riset** (validator, content, curriculum curator, plus a new console role **Peneliti**) does root-cause analysis, checks regulations, and keeps a **Bank Praktik Baik** of good practice, student research (PTK, skripsi), seminars and webinars. Researchers are credited (F-034).
- **Tim Produk** (the owner plus the engineer role) prioritises, designs, builds, runs trials and measures.
The teams meet every two weeks in a **Forum Masalah→Solusi**, where the owner decides. The reporter is told when their issue ships.
Reason: every problem from the field has an owner, a cause and an answer back to the person who raised it.

### D-443 — Parents use the public chatbot, which has no AI model
Accepted · 2026-11-27 · R0 · owner's choice ("orang tua masuk chatbot umum … tidak ada lapisan api model untuk menjawab itu")
Parents use the same **public chatbot** as visitors to the public pages. It only points people to the right place: quick choices, guide pages (Panduan) and the frequently asked questions, matched without an AI model. No provider is called, so no question or personal data leaves SIGRAK and nothing counts against an AI budget. Parents get no school chatbot (D-394) and no answers from school data. The AI modes of D-393 (system Q&A with RAG, the school chatbot) stay for signed-in staff only.
Reason: parents need directions, not generated answers; no AI cost and no data sent to providers for people outside the school's staff.

### D-445 — Later decisions win; design-system defaults confirmed
Accepted · 2026-12-13 · R0, RS-71 · owner's choice (interview 2026-11-27)
The docs' reading stands: D-216 wins over D-161 (ekstrakurikuler in v1). The design-system values are confirmed as written: Pengingat Terkirim (grey), Dibaca (info), Ditindaklanjuti (ok); help requests Baru (grey), Diproses (info), Selesai (ok); "Disahkan" (ok) and "Berubah setelah disahkan" (warn); margin profiles of D-283 by template: Buku administrasi for book-type documents and Berkas, Dokumen ajar for RPM, LKPD and question sets, Lembar tunggal for letters and single sheets.
Reason: the owner accepted the defaults the final docs already use.

### D-448 — Logo made by Codex from a brief
Accepted · 2026-11-27 · R0 · owner's choice · follows D-390 and Fondasi `visual-assets.md`
The SIGRAK logo (full colour, single colour, negative, readable at 16 px) is made by Codex from a brief in `ai/`; the owner picks from the results.
Reason: the same visual-asset path as the rest of the app.

### D-453 — Plane integration choices
Accepted · 2026-11-28 · RS-07 · owner's choice (interview 2026-11-28) · refines D-439, D-440; design in `docs/drafts/plane-integration.md`
- Problems sent to Plane carry kabupaten/kota and kecamatan, always (the school name too, D-454), besides the masked text, role and admin link.
- The board gets a tenth column "Tidak dilanjutkan"; the reporter is told when a problem is not pursued, with a reason.
- Triage staff send a problem to the board with "Kirim ke papan" after seeing the masked preview; nothing goes automatically.
- Users have two entries: Minta Bantuan and a separate "Kirim Masukan" for ideas.
- The reporter is told at each stage change they can see, not only at a few key stages.
- If Plane CE refuses webhook URLs on the internal network, SIGRAK polls Plane every 2 minutes and has no inbound endpoint.
- The integration is off on staging by default.
- Nothing from Plane comments comes back into SIGRAK; release notes are written in the SIGRAK console.
Reason: the owner wants fuller regional detail for the teams, an explicit send step, a separate channel for ideas, and steady updates for reporters.

### D-454 — What a problem sent to Plane may carry
Accepted · 2026-11-28 · RS-07 · owner's choice ("sudah ada kesepakatan di luar repo, nama sekolah bisa dikirim, dan penyamaran teks bisa longgar"; "yang tidak dikirim NIK, nomor telepon; NISN dan nama lengkap bisa") · refines D-453 for Plane only
- A problem sent to Plane may carry the school name, besides kabupaten/kota and kecamatan.
- Before sending, only NIK and phone numbers are removed; pupils' full names and NISN may be sent. The agreement covering this is held outside the repository (D-444, D-446). Other channels keep the D-393 masking.
Reason: the teams need to identify the pupil and school to follow up; NIK and phone numbers are not needed for that.

### D-457 — Plane masking also removes KK and NUPTK; UU PDP handling stays offline
Accepted · 2026-11-28 · RS-07 · owner's choice · refines D-454, extends D-444
- KK and NUPTK numbers are removed before sending to Plane, like NIK; NIP is enough to identify staff. This matches the 16-digit rule in the draft.
- UU PDP handling for the Plane board and its data (retention limits, backups, exports, notices) is set by the developer outside the repository under the existing agreement and rules; the repository does not track it.
Reason: the teams do not need KK or NUPTK; data-protection terms are already agreed offline.

### D-459 — Marketing site: sign-up, trial, contact, public wording
Accepted · 2026-11-28 · RS-06 · owner's choice (interview 2026-11-28) · refines D-435
- **Sign-up and trial:** the public CTA goes to `app.sigrak.com/daftar`; a teacher signs up alone (Sigrak Guru). When the school's operator later invites the same email, the account joins the school without losing documents. The trial length is a setting: can be extended when it ends, and can be changed per user or per school (applies to all of the school's teachers). Buttons say "Coba gratis", not "Coba 7 hari".
- **Contact and events:** WhatsApp plus on-site forms (contact for principals and pengawas, Acara registration), protected by Turnstile and rate limits; the privacy policy lists the form data.
- **Public wording:** name Google Gemini so teachers know which key they need; BOS is not mentioned on public pages or in the terms (D-025); the site stays region-neutral (Kudus is not named as the pilot).
- **Panduan** lives on `sigrak.com/panduan`; the Fondasi §12 visitor counter is on and shown in the footer.
Reason: owner's choices for the public site.

### D-460 — Marketing site: legal points offline, parent notice template, chatbot log retention
Accepted · 2026-11-28 · RS-06 · owner's choice (interview 2026-11-28) · extends D-444, D-443
- **Handled offline by the developer (D-444):** the operator named before the PT exists (Q7), the controller for teacher-only schools (Q11), mid-year purchases, refunds and tax (Q13), consent for Cerita Sekolah and Praktik Baik (Q15) and the breach-notice hours (Q16). Their placeholders stay in the legal drafts; agents do not track them.
- **Parent notice template:** SIGRAK gives schools a template notice and agreement for parents for the school chatbot (F-023, D-394).
- **Public chatbot log:** visitors' typed questions are kept for 30 days to improve answers, then deleted; numbers such as NIK and phone numbers are masked before storage (default until the owner says otherwise).
Reason: legal and commercial terms are settled offline; the template and a short log serve schools and answer quality.

### D-461 — Plane integration: remaining small choices
Accepted · 2026-11-28 · RS-07 · owner's choice (interview 2026-11-28) · refines D-453, D-454; design in `docs/drafts/plane-integration.md`
- **Pengawas reports:** the pengawas picks the related Sekolah Binaan (optional, one or more); the school name then goes to Plane with its kecamatan and kabupaten/kota. Without a pick, the kecamatan where most of their Sekolah Binaan are is sent, without a school name.
- **Visible stages:** reporters see all eight stages, including "Menunggu giliran" and "Diuji coba", and are notified at each (D-453).
- **Notifications:** the 10-minute settle window, the single "Kami pelajari lagi" notice when a card leaves Tidak dilanjutkan, and the held not-pursued notice with a daily "Perlu alasan" reminder to the team stay as drafted.
- **Kirim Masukan limits:** idea 20–2,000 characters, benefit up to 1,000, as drafted.
- **Deleted accounts:** when a reporter's account is deleted, the user link is cleared but the school name stays on the Plane card and in later pushes (it belongs to the school, not to the person).
Reason: owner's choices on the points left open after D-453.

### D-469 — R1 owner answers: sign-up confirmation, trial extension, MI subjects, formats, support access, region codes, CPU pool, queue thresholds
Accepted · 2026-11-28 · R1 · owner's choice (interview 2026-11-28) · refines D-459, D-463, D-467
- **Sign-up confirmation:** a self sign-up gets a confirmation mail; the teacher can use the app meanwhile, with a reminder until the email is confirmed (an invitation or reset link also confirms it).
- **Trial extension:** a school-wide extension reopens every teacher's trial counted from today, also for trials that ended long ago.
- **MI subjects:** the MI profile also lists the general SD curriculum (`SIGRAK-SD-2026-R1`) for the general subjects; PAI and Bahasa Arab come from the MI curriculum (KMA 1503/2025).
- **Formats:** money is written `Rp1.234.567` (no space, PUEBI); running text writes the product name "SIGRAK" (D-515).
- **Support access:** support staff (D-341) get a read-only staff database role; changes go through admin.
- **Region codes:** the kecamatan list moves to `docs/data/regions/` as `draft` with its source; agents check it against the current Kepmendagri (D-447) and the owner reviews the flagged items.
- **CPU pool:** use Piscina for the `worker_threads` pool (D-463), pinned exactly and vetted under D-422.
- **Queue-wait alert:** 60 s for the exports queue, 10 s for the others.
Reason: owner's choices on the R1 wave 1–2 questions.

### D-471 — EYD V is the spelling standard for all Indonesian text
Accepted · 2026-11-28 · owner's choice ("masukan https://eyd.netlify.app/ untuk aturan eyd") · extends D-150, D-382 and the design system's UI writing rules
- All Indonesian text SIGRAK produces follows *Ejaan Bahasa Indonesia yang Disempurnakan* Edisi Kelima (EYD V, Badan Pengembangan dan Pembinaan Bahasa): UI copy in `resources/lang/id`, exports and import templates, generated PDFs and documents, AI templates' fixed text, the public site and the Indonesian guides in `docs/server/`.
- Working reference: https://eyd.netlify.app/ (community copy, CC BY-SA 4.0). Where it differs from Badan Bahasa's official publication, the official text wins. A rule summary for SIGRAK lives in `docs/drafts/eyd-rules.md`; mechanical checks run in the translation tests.
- House choices that EYD leaves open stay as decided: money in UI without decimals `Rp1.234.567` (D-469); formal documents and receipts use `Rp1.234.567,00` and the amount in words where EYD requires it; times `14.30` with "WIB" where it matters.
- Owner-supplied material in `docs/sources/` is never corrected (CLAUDE.md).
Reason: one spelling standard for every Indonesian text, checked automatically where possible.

### D-472 — Writing choices next to EYD; local agreements carry over
Accepted · 2026-11-28 · owner's choice (interview 2026-11-28) · refines D-471, D-165, D-466
- **Numeric dates** stay `25/11/2026` in the app and exports (D-165); letters and official documents write the date in full (`25 November 2026`).
- **Terms:** "email" stays (written plainly, not in italics, in the UI); "berkas" replaces "file".
- **Capitals in UI:** menu labels, page titles and buttons are capitalised on the first word only ("Hari ini", "Pengaturan sekolah", "Simpan perubahan"); names of SIGRAK features stay capitalised (Bank Soal, Dokumen Saya).
- **Local agreements:** a school's chosen local agreements are copied into the new school year when it is created; the operator is notified and can stop following them.
Reason: owner's choices.

### D-473 — One UI shell for every page
Accepted · 2026-11-28 · owner's choice ("ya, tambahkan R1-12 kerangka UI") · follows D-389, D-390, D-402, D-434
Every page uses one UI shell (persistent layouts and navigation per area, bottom navigation on phones and sidebar on desktop, Hugeicons Pro mapping, design tokens from the design system, shared patterns, the SPA behaviour of D-389). New pages build on the same patterns.
Reason: one shared shell keeps pages consistent.

### D-474 — UI shell choices from R1-12
Accepted · 2026-11-28 · R1-12 · owner's choice (interview 2026-11-28) · refines D-473
- "Coba AI" (the R0 test page) is not in any menu; it stays reachable by URL for the team.
- Operator's phone bar: Kalender, Kelas, Guru, Jadwal, Lainnya (Tahun ajaran moves under Lainnya).
- Dark mode follows the device for now; a light/dark setting comes later with the sound settings.
- Accepted as built: grouped sidebar headings on desktop, the icon picks (desk for Kelas, medal for Ekstrakurikuler, map pin for Paket daerah, note-edit for Usulan, clock-calendar for Jadwal), input borders darker than card lines for 3:1 contrast, invitation chips "Menunggu" (grey) and "Lewat 7 hari" (warn).
Reason: owner's choices on the R1-12 visual questions.

### D-477 — R2 scope choices
Accepted · 2026-11-28 · R2-00 · owner's choice (interview 2026-11-28) · refines D-340, D-309, D-439, D-319, D-435
- **Payments:** R2 only sets up the Penjualan and Keuangan roles and their scopes; recording payment claims, confirming them (D-340), invoices, receipts, and the sales pipeline are built with prices and plans in the R5 business slice.
- **Sekolah binaan:** the pengawas request and its approval in the console (D-309) are built with the pengawas portal in R5.
- **Bank Masalah:** problems come in two ways: support turns a Minta Bantuan request into a problem with one action, and Tim Lapangan records problems from visits, chats or webinars by hand. The reporter is told when the solution ships.
- **Kabar:** one editor; each Kabar is shown in the app (with the D-319 targets), on `sigrak.com/kabar`, or both.
Reason: owner's choices; each part is built where it can be tested end to end.

### D-481 — R2-01 answers: trial extension limit, fields, "Peran" page
Accepted · 2026-12-13 · R2-01, RS-71 · owner's choice · refines D-338
- Penjualan and Koordinator wilayah may extend a school's trial by at most 14 days per action; an admin can change this limit in the console settings (an `app_settings` value, logged), with no deploy, approved by Pemilik (D-561).
- The field (bidang) list of R2-01 stands: the internal-roles §2 list plus Pendidikan Pancasila, Seni dan Budaya and PJOK.
- The role matrix page is called "Peran" (path `/peran`), not "Hak akses"; it is editable under D-314.
Reason: owner's answers.

### D-482 — R2 owner answers
Accepted · 2026-12-13 · R2 review, RS-71 · owner's choice (interviews 2026-11-28, 2026-12-13) · refines D-341, D-343, D-315, D-326, D-317, D-319, D-435, D-439, D-479, D-466
- **R2 screenshots** reviewed; R2 is done once these answers are applied (task R2-11).
- **Problems (D-439):** Penjualan, Pemasaran and Koordinator wilayah see every problem, not only their area's. When the forum decides "Tidak dilanjutkan", every reporter is told, with the reason. The forum decides only problems that are already analysed.
- **Staff 2FA (D-343):** wrong codes are counted per account. Resetting someone's 2FA also signs them out of every open session. The enrolment page may name example apps (Google Authenticator, Microsoft Authenticator, 2FAS).
- **Integrations and AI (D-431, D-315, D-326):** admin may change integration settings and AI models, as well as the owner; an admin's change waits for Pemilik's approval (D-561). The purpose names stay (Coba AI, Dokumen panjang, Dokumen pendek, Isi permainan, Perbaikan hasil). Tim SIGRAK keeps several test keys per provider (Gemini, OpenAI-compatible, Anthropic); only providers with an adapter can be tested.
- **Curriculum (D-317):** the seven imported curriculum versions are signed off and published now, on the owner's decision. A rolled-back version goes back to draft and needs a new sign-off.
- **Role label:** the console calls the role "Support", not "Dukungan".
- **Schools behind one IP (D-479):** the sign-in limits (600 per minute per IP on the app, 900 per exam session) stay as starting values but become admin settings in the console, logged, approved by Pemilik (D-561). Cloudflare adds no rate limit on sign-in on the Free plan (D-680). Support, Teknis and Admin add a school's IP to the CrowdSec allowlist from the console (logged, with an end date, approved by Pemilik, D-561); the server applies the list automatically.
- **Kabar (D-319, D-435):** Support, Pemasaran, Penjualan and Koordinator wilayah write general and event Kabar only. A Kabar's end date applies in the app; on sigrak.com it stays in the public archive.
- **Legal pages (D-435):** the app shows the version and "berlaku sejak" only and records no acceptance; agreements are handled offline by the developer with the parties concerned.
- **Help requests (D-320, D-341):** the categories stay; a reply email is chosen by staff per reply; the owner may open a school's read-only view directly, without the Support role.
- **Kesehatan sistem:** daily charts cover 30 days; free disk is amber below 20 % and red below 10 %.
- **Layer approvals (D-466):** Koordinator wilayah and Validator with an area scope approve only proposals in their area; admin and owner approve any; every staff approval then waits for Pemilik's final approval (D-561).
- **Console account menu:** non-modal, as built.
Reason: owner's answers on the open questions of R2-01…R2-10.

### D-486 — Staff limited to a school list approve no area proposals
Accepted · 2026-11-28 · R3-00 · owner's choice (interview 2026-11-28)
Penjualan and Koordinator wilayah whose scope is only a named list of schools (no region) cannot approve, return, reject or activate area proposals. A school-list scope is for viewing and helping those schools.
Reason: area changes need a staff member responsible for the area.

### D-493 — Map choices after the RS-14 spike
Accepted · 2026-11-29 · RS-22 · owner's choice (interview 2026-11-29) · refines D-437, D-492
- **Basemap** off by default; the Jawa Tengah OpenStreetMap extract stays a switch.
- **Map files** are served from the public R2 bucket through `peta.sigrak.com` (`MAPS_PUBLIC_BASE_URL`), limited to `maps/`, with long immutable cache headers, CORS for `app.` and `admin.`, and Range. The app route stays for development and as a fallback.
- **Zoom levels:** close up, villages; zoomed out, district and regency boundaries; zoomed out further, regency boundaries only.
- **District totals** stay visible even when one of their villages shows "<5" (the subtraction risk is accepted).
- **Pengawas** see only the masked totals per village ("<5" applies), never pupil-level data.
- **Other provinces:** the owner builds their map files. The console only shows a notice when schools exist in a province that has no map files yet, so the owner knows which archive to build.
Reason: owner's answers to the six open questions of `docs/drafts/maps-spike.md`.

### D-495 — Design tokens follow the shadcn/studio contract, Apple system colours, modern minimal
Accepted · 2026-11-29 · RS-25 · owner's choice (interview 2026-11-29) · keeps D-445, D-494
- **Structure:** the tokens use the shadcn/studio contract (`--background`, `--foreground`, `--card`, `--popover`, `--primary`, `--secondary`, `--muted`, `--accent`, `--destructive`, `--border`, `--input`, `--ring`, `--chart-1…5`, `--sidebar-*`, `--radius`) in OKLCH, plus SIGRAK's status tokens (success, warning, info and their tints). Studio blocks work without class changes. The old names (`--brand`, `--surface`, `--text-muted`, …) are migrated, not kept as aliases.
- **Colours:** taken from Apple's system colour palette (Human Interface Guidelines): system blue as primary, system green/orange/red for status, the system grey scale and label colours for text and surfaces, with Apple's dark variants for dark mode. Where an Apple value fails WCAG AA for its use (for example system blue as small text on white), the nearest passing shade is used and the deviation is listed in `docs/final/design-system.md`. Only the colour values are used, no Apple logos, names or assets.
- **Direction:** modern minimal in the shadcn/studio style: clean surfaces, subtle shadows on cards allowed, studio radius. Status colours stay status-only (D-445).
- **Font:** Plus Jakarta Sans stays.
Reason: one token contract with the studio files (D-494) and a fresher look before real use in January 2027.

### D-498 — Early access: beta testers on production, one free month, sign-up with approval or invitation
Accepted · 2026-11-30 · RS-32 · owner's choice (interview 2026-11-30) · refines D-459 (sign-up and trial), D-481 (trial settings)
- **Early access:** production (`sigrak.com`) opens as early access; its users are beta testers.
- **Who:** schools (the operator registers the school; its teachers join through the operator's invitations) and individual teachers (Sigrak Guru), who can later join their school as today (D-459).
- **How to join:** a public beta sign-up puts the applicant on a waiting list; Admin or Penjualan (within their scope) approve or decline in the console. A special invitation link made by Admin or Penjualan skips the waiting list (single use, expires after 14 days by default).
- **Quota:** a beta quota for schools and for individual teachers, changed in the console settings without a deploy (`app_settings`, logged); defaults 20 schools and 100 teachers. When full, new applicants wait.
- **Free month:** beta access is free with every feature for one full month counted from approval or from accepting the invitation; Tim SIGRAK can extend it like a trial. Afterwards the normal trial (D-459 setting) starts, then the paid plans.
- Applicants and decisions are logged; declined applicants get a plain message and may apply again later.
Reason: owner's plan to open production to a limited group of beta testers first.

### D-500 — Buyers, unclaimed school workspaces, claims and access by plan
Accepted · 2026-11-30 · RS-33 · owner's choice (interview 2026-11-30) · refines D-157 (plans), D-459 and D-469 (sign-up and joining), D-168
Three kinds of buyers: teachers (guru kelas/wali kelas and guru mapel), schools (principal and operator) and pengawas.
- **Teacher buys, school not on SIGRAK:** the teacher picks the school from the directory (NPSN); SIGRAK creates an **unclaimed school workspace** (no operator) and the teacher is its first member. Classes and pupils belong to the workspace, so nothing moves when the school joins; the teacher's documents stay personal and private (D-469).
- **Inside an unclaimed workspace:** every teacher sees only the classes they created or were invited into by that class's creator, so a stranger claiming to teach there sees no pupils. Both guru kelas and guru mapel may create a class they teach and its pupil list.
- **Guru kelas joins later:** they ask to become the class's guru kelas; once the class creator (or, after a claim, the operator) agrees, the guru kelas owns the pupil list and the guru mapel keeps teaching and using it. Duplicate classes are merged by the operator with a merge tool.
- **School claims its workspace:** an operator or principal applies to claim it with the NPSN and proof (SK or letter of assignment); Admin or Penjualan verify. After the claim the operator manages every class and pupil list (Dapodik import matches by NISN or name). Existing teachers are told and stay; their Sigrak Guru stays valid and the school price applies at renewal.
- **Only the school buys (Sigrak Sekolah):** principal and operator get their portals; invited teachers without Sigrak Guru get **free basic access** (sign in, see timetable, calendar, classes and announcements, be monitored by the principal); creating documents and AI need Sigrak Guru after the trial. Schools may later buy **collective teacher licences**; form and price are decided when subscriptions are built.
- **Pengawas buys Sigrak Pengawas** at any time; it is free automatically while at least N of their supervised schools have Sigrak Sekolah (N set by Admin in the console, default 5). For supervised schools not on SIGRAK, the pengawas still fills supervision instruments and visit notes from the directory; they link to the school when it joins.
- **SMP/MTs:** not supported until the joint launch of D-520 (classes are grades 1–6 until D-521). A teacher or school from SMP/MTs is told plainly that SIGRAK for SMP/MTs is coming and is put on an SMP/MTs waiting list.
Reason: owner's answers on who buys and who owns pupil data when a school is not (yet) on SIGRAK.

### D-501 — UI/UX open for a full overhaul: modern first, no old-device exceptions
Accepted · 2026-11-30 · RS-33 · owner's choice (interview 2026-11-30) · keeps D-495 tokens
- The old UI and UX rules are open for a **full overhaul with no limits and no exceptions**. SIGRAK is a modern web app on modern technology; nothing is held back "for old devices". Users move to current devices; SIGRAK is meant as the turning point for teachers as the spearhead of digital education.
- **Use React and shadcn/studio to the full:** maximum motion (page transitions, layout animations, counting numbers, staggered lists, animated studio components and animated backgrounds), command palette and keyboard shortcuts, optimistic UI and autosave with undo, advanced data tables (column filters, sorting, multi-select with bulk actions, saved views, column settings, virtualisation), drag and drop and in-place editing.
- **Allowed now:** icons in soft boxes or circles, soft gradients, glass and blur, eyebrows and badges above headings.
- **Laptops first for complex work:** large-screen work (timetables, tables, documents, planning) is designed for laptops first; phones get a complete experience for what people do on them.
- **Still required (not "old device" limits):** honour `prefers-reduced-motion`, WCAG 2.2 AA contrast, visible focus and keyboard use, plain Indonesian (EYD V), every screen's loading/empty/error/success states, and no information by colour alone.
Reason: owner's direction to maximise the sophistication of the UI with React and shadcn/studio.

### D-502 — Early access refinements: quota, regional invitations, teachers pick a school, Turnstile, WhatsApp, retention
Accepted · 2026-11-30 · RS-32 · owner's choice (2026-11-30) · refines D-498
- **Quota and invitations:** by default an invitation cannot go over the quota; a console setting lets invitations bypass the quota or not.
- **Regional invitations:** an invitation link is limited to a region. Admin may make a link valid for all regions or for one region; Penjualan and Koordinator wilayah only for regions in their scope.
- **Individual teachers pick their school:** the beta application of an individual teacher requires the school (NPSN from the directory); the region comes from the school, so Penjualan of that region can approve and extend the teacher's free month. This matches D-500 (the teacher joins the school's unclaimed workspace).
- **Turnstile:** keys and the on/off switch are set in the console (integration settings, secret stored encrypted); Turnstile also protects the sign-in page.
- **WhatsApp:** the application asks for a WhatsApp number (personal data, consent, masked in lists). SIGRAK community links (a main SIGRAK channel and WhatsApp groups per region, role or other audience) are managed in the console as a flexible list (label, URL, audience, region) and shown only to approved users whose region and role match.
- **Retention:** data of approved applicants (customers) is kept at most 5 years after the account stops being active; declined applicants are deleted 90 days after the decision.
Reason: owner's answers to the RS-32 open questions.

### D-503 — Charts, public pages, motion and shortcut switches, category colours
Accepted · 2026-11-30 · RS-35 · owner's choice (interview 2026-11-30) · refines D-501
- **Charts:** Recharts is the standard for every app dashboard and for charts in teaching content (the shadcn Chart component, themed from `--chart-*`, as the studio blocks use). Apache ECharts is added only for heavy charts Recharts does not cover well (calendar heatmaps, sankey, gauges, thousands of points), loaded only on the pages that need it. Charts in PDFs are drawn by Typst's own plotting. ApexCharts is not used. three.js, react-three-fiber and cobe stay for 3D and globes; MapLibre stays for maps.
- **Public pages:** built in React on Inertia with server-side rendering (for search engines, first paint and share previews), with the most interactive modern techniques: page transitions, scroll animation, 3D hero, an interactive SIGRAK demo on sample data, a price calculator and the command palette.
- **User switches** in Akun → Tampilan: *Animasi* (Ikuti perangkat / Kurangi / Penuh) and *Pintasan keyboard* (on/off, with the list, also opened with `?`).
- **Category colours:** categories (template types, subjects, menu groups) use a fixed palette of 8 category hues from the Apple system colours (light and dark, AA for text); each category keeps the same hue everywhere. With more than 8 categories, the first 7 keep their hue and the rest are neutral, grouped as "Lainnya"; Admin may choose which categories get a hue. Labels always show in headings, legends and filters; in dense lists the label becomes a tooltip and screen-reader text. Every category also has its own Hugeicons icon, which with the label is the main cue; colour reinforces it (never colour alone).
- **Tooltip, popover, hover card:** a tooltip (Radix Tooltip) holds only a short, non-essential hint on hover or keyboard focus (icon-only buttons, shortcuts shown as `kbd`); it never holds controls or the only copy of information, because touch screens do not show it. A popover opens on click or tap for interactive or longer content (small forms, filters, details) and becomes a bottom sheet on phones when wider than about 320 px. A hover card gives rich previews on laptops only (a person, a school, a document) and opens as a popover or sheet on tap.
- **Client-only isolation:** 3D (three.js, react-three-fiber, cobe), MapLibre and canvas charts (ECharts) never render on the server. Under Inertia SSR they sit in a `ClientOnly` wrapper: the server and the first paint show a fixed-size poster (a still image or skeleton of the same aspect ratio, so no layout shift); after hydration the heavy chunk is imported lazily when the block is near the viewport and WebGL is available; reduced motion shows a still frame; an error boundary falls back to the poster; offscreen scenes stop rendering and release GPU resources on unmount. These libraries stay out of the SSR bundle.
Reason: owner's answers on the RS-34 open questions.

### D-504 — Early access answers: Turnstile on instant sign-up, community links by region, WhatsApp on invitations, home-school region
Accepted · 2026-11-30 · RS-36 · owner's choice (2026-11-30) · refines D-502
- **Turnstile on instant sign-up:** wherever a person signs up at once without review, the Turnstile check configured in the console applies as on `/masuk` and the beta application: `/daftar` while early access is off, and the school invitation link (`/undangan/:token`) when it makes an account or signs one in (the early-access invitation already had it). Same setting, same server-side check (before the password), same Indonesian messages.
- **Community links by region:** Admin (and Owner) manage every link: the main channel, links valid everywhere and every region. A Koordinator wilayah manages only the WhatsApp group links (`https://chat.whatsapp.com/…`) of regions inside their scope; others are not found for them, and a scope that is only a school list reaches none. New ability `community_links.manage` (Owner, Admin, Koordinator wilayah) replaces `settings.view`/`settings.manage` on the page; changes are logged as before; the page shows only what the user may edit.
- **WhatsApp on invitations:** the early-access invitation form asks for the invitee's WhatsApp number (required) with the application's field, validation, normalisation (`+628…`), masking and consent text; the console create form takes the number optionally (masked in the list), and the invitee's own number replaces it. Stored on `early_access_invitations.whatsapp`, never logged; cleared 90 days after an unused link was revoked or expired, and for a used link after the approved-applicant period (5 years after the account stops being active). School invitations (D-182, D-459) are unchanged.
- **Home school keeps its original region:** a teacher's home school (`teacher_home_schools`) keeps its original region after the teacher joins a school ("sekolah asal tetap wilayah awal"); joining never changes it, so Penjualan of that region keep reaching the teacher.
Reason: owner's answers on the RS-32 refinement questions.

### D-505 — App shell choices: collapsible sidebar, one notification bell, full-width glass bottom bar, dark console sidebar
Accepted · 2026-11-30 · UX-03 · owner's choice (2026-11-30) · refines D-473, D-474, D-501
- **Sidebar (≥ 1024 px):** can be collapsed to an icon rail (names as tooltips) with a button and `Mod+B`; the choice is stored per person in `user_settings.sidebar_collapsed` (app. and admin.), so it follows the person across devices.
- **Notifications:** one bell in the header of app. with a dropdown that lists unread Kabar and Minta Bantuan requests with unread replies, with "Lihat semua" links to `/kabar` and `/bantuan-saya`. Other kinds join when a notifications table exists (R5); no table now.
- **Bottom navigation (phones):** a full-width glass bar fixed to the bottom edge (safe area kept), solid active icon with a moving indicator; not a floating pill.
- **Console (`admin.`):** same shell structure and components as app., but the console sidebar is always dark (primary colour unchanged) so staff see at once that they are in the console.
Reason: owner's answers on the UX-03 shell questions.

### D-506 — Command palette: recent items, G sequences, console search, Bantuan group
Accepted · 2026-11-30 · UX-04 · owner's choice (interview 2026-11-30) · refines `interaction-patterns.md` (Command palette, Keyboard shortcuts)
- **Terakhir dibuka:** every page and record a person opens counts, from the palette or from normal navigation; the server keeps only the last 8 per person (per school on app.) in `recent_items`, and the person can clear the list.
- **`G` sequences now:** `G` then a letter opens the menus that exist today, per role on app. and per ability on admin., all listed in the `?` sheet. The letters H, D, B, A and K stay reserved on app. for the teacher's five menus (Hari Ini, Di Kelas, Buat, Asesmen, Kelas Saya) when they arrive in R5.
- **Console:** admin. gets the palette too: Pergi ke (menus by ability) and server search over Sekolah, Pengguna, Staf and Permintaan bantuan, each only with the staff member's view ability.
- **Bantuan group:** for now "Minta bantuan" (the query goes into the form) and "Pintasan keyboard"; Panduan articles and "Tanya asisten" join automatically when their features are built (no "Segera hadir" rows).
Reason: owner's answers on the UX-04 open points.

### D-507 — UX-12 owner answers: pricing conditions as open/close rows, plan names, crawlers allowed on sigrak.com
Accepted · 2026-11-30 · UX-12 follow-ups · owner's choice (2026-11-30) · refines D-435, D-469, D-500, D-503
- **Pricing page:** the "Uji coba dan sesudahnya" conditions keep the FAQ-style open/close rows (question-shaped summaries, every answer in the HTML), although `harga.md` asked for no FAQ block.
- **Plan names:** "SIGRAK Guru", "SIGRAK Sekolah" and "SIGRAK Pengawas" on the site, in the app and in documents.
- **Crawlers:** search engines may index the public site on `sigrak.com` now, with `sitemap.xml`; `app.`, `admin.`, `ujian.` and every staging host keep `Disallow: /` and `noindex`.
Reason: owner's answers on the UX-12 open points.

### D-509 — Public-site answers: contact inbox readers and retention, contact details hidden, no /mitra or /karier yet, placeholder icons
Accepted · 2026-12-01 · UX-12b, UX-12c · owner's choice (2026-12-01) · refines D-435, D-503, D-507
- **Contact inbox:** messages from `/kontak` are read in the console ("Pesan kontak") by staff with `help_requests.manage` (Owner, Admin, Support); Penjualan gets no access for now. A message is deleted 180 days after it is marked answered, or 365 days after it arrived when never marked.
- **Contact details:** Tim SIGRAK's WhatsApp number, email and service hours stay hidden on the footer, `/kontak` and `/tentang` until the owner supplies them; they are then set as console settings, never in the repository.
- **Pages without content:** `/mitra` and `/karier` stay hidden (no link, no page) until the partner programme and openings exist.
- **Placeholders:** the generated favicon set and `og:image` (brand gradient with a lowercase "s") are used until Codex briefs 004 and 005 are delivered.
Reason: owner's answers on the UX-12b and UX-12c open points.

### D-510 — Data table answers: Arsipkan with Urungkan on Acara and Cerita Sekolah, in-place editing waits for R5, phones pick saved views only
Accepted · 2026-12-01 · UX-05 · owner's choice (2026-12-01) · refines `interaction-patterns.md` (Data tables, In-place editing) and D-501
- **Arsip instead of deleting:** the console lists of Acara and Cerita Sekolah get a bulk **"Arsipkan"** action with one **"Urungkan"** toast (tier 2) instead of permanent deletion. Archived items leave the console list and sigrak.com (list and detail pages) and keep their status; "Urungkan", or the **Arsip** view (`/acara/arsip`, `/cerita-sekolah/arsip`) with **"Pulihkan"**, brings them back as they were. Stored as `archived_at` and `archived_by_staff_id` on `events` and `stories`; archive and restore are all or nothing, need `events.manage` / `stories.manage`, are logged per item and count against a per-account limit for bulk actions. Kabar keeps "Hapus draf".
- **In-place cell editing** is built with the first R5 page that has single-value fields (grades, attendance), not before.
- **Saved views on phones:** people choose saved table views on phones but do not save new ones; saving stays on laptops.
Reason: owner's answers to the UX-05 open questions.

### D-515 — Logo: direction C "goresan bertekanan", lower case wordmark
Accepted · 2026-12-07 · RS-16 · owner's choice (2026-12-07)
- **Direction:** round 1 of Codex brief 004 delivered three directions (A centang kapur, B langkah bertingkat, C goresan bertekanan). The owner picked **C**: two chalk strokes, each heavier where the chalk lands and lighter where it lifts.
- **Case:** the wordmark is lower case **sigrak** (Plus Jakarta Sans 700, outlined). The product name in running text stays "SIGRAK".
- **Round 2** of brief 004 makes the final set from C in lower case, with the mark as an isometric solid (D-516); the round-1 files of C are kept in `ai/prompts/ref/004-arah-c/` as the reference.
Reason: owner's pick from the round-1 sheet.

### D-516 — Visual style: 3D isometric vector illustration (SVG) instead of gouache paintings
Accepted · 2026-12-07 · owner's choice (2026-12-07) · refines D-390 and D-501; SIGRAK change to F-011 (`docs/fondasi/visual-assets.md`)
- **Scope:** every Codex illustration (login, empty states, share images, home page, role and level pages), the logo mark and the loaders are drawn as **3D isometric vector illustrations**: true isometric (30°), flat fills in three tones per solid, no outlines, scenes as cut-away dioramas on a slab. The wordmark and the favicon below 24 px stay flat for legibility. The skeleton shimmer stays flat.
- **People stay:** small isometric figures of the fixed cast (`ai/style-guide.md` §3, §7), simple faces; the respect rules on religion, dress, disability and places are unchanged.
- **Format:** SVG with a fixed palette and one accent object in `#0068DB` (the one place an asset carries the brand blue), one file for light and dark pages, budgets per area in `ai/style-guide.md` §6; share images add JPG and WebP exports for `og:image`. `ai/tools/check_assets.py` checks `kind: isometric`.
- **The first deliveries** (gouache paintings, PRs #79, #81, #83, #84, #85; line loaders #80) were closed unmerged and their branches deleted; briefs 001–009 keep their content and only change style.
Reason: the owner wants the whole visual identity in a modern 3D isometric look, consistent with D-501.

### D-518 — No disabilities or assistive devices in illustrations
Accepted · 2026-12-07 · owner's rule (2026-12-07) · refines D-516 (its "respect rules … disability" part); SIGRAK change to F-011 (`docs/fondasi/visual-assets.md`)
- No image made for SIGRAK (illustrations, the isometric kit, share images, heroes) shows a disability or an assistive device: no wheelchairs, hearing aids, white canes, crutches or low-vision glasses. Reading glasses on a cord are an ordinary accessory.
- The cast keeps six pupils in the four ordinary poses: `MURID-4` is a boy with short wavy hair, `MURID-5` a boy with a short crew cut (`ai/style-guide.md` §3, brief 010). Briefs 002, 006, 008 and 009 and the jobs in `ai/JOBS.md` no longer use a wheelchair or a hearing aid; `ai/tools/check_assets.py` rejects kit files for them.
- Diversity in images stays: regions, skin tones, faces, religions and dress. Accessibility of the app itself (D-445, `docs/fondasi/ui.md`) is not affected.
Reason: owner's rule for the repository: disability does not need to be shown in visuals.

### D-520 — SIGRAK covers SD/MI and SMP/MTs, built in parallel in one system
Accepted · 2026-12-07 · RS-44 · owner's choice (interview 2026-12-07) · extends D-356
- **Levels:** SIGRAK serves SD, MI, SMP and MTs. SMP and MTs come together, as SD and MI did: one core, one Profil Jenjang each (Kemendikdasmen and Kemenag lines, D-456). The upper bound is SMP/MTs: SMA, MA and SMK are not planned; the design does not close the door.
- **Parallel, starting now:** every R5 slice (content core, templates, Di Kelas, assessment, portals, business, chatbot, TKA) is built for all four levels at once; there is no second code path or separate SMP phase. SMP/MTs curriculum data is prepared ahead of the slices (D-524).
- **One release:** SD/MI v1 and SMP/MTs launch together; the SD/MI release waits for SMP/MTs.
- **One system, one database, one brand:** `app.sigrak.com` for every level (D-396 stays for domains); one PostgreSQL with the tenancy of R1-01. Levels differ only through the Profil Jenjang, the console's core/add-on mapping (D-211) and school settings; code never branches on the level (D-356). High-volume tables (attendance scans) are partitioned and sensitive data (face embeddings, counselling) sits in its own tables with stricter access, not in another database.
- **Public site:** `sigrak.com` adds `/smp` and `/mts` next to `/sd` and `/madrasah` (MI); no new domain or sub-brand.
- **Waiting list:** the SMP/MTs waiting list of D-500 stays until launch; SMP/MTs schools are not turned away from it.
Reason: the owner wants SIGRAK's direction clear now, not only SD/MI; one system keeps one codebase, one login and shared reference data.

### D-522 — Level features in the first SMP/MTs release, open to every level
Accepted · 2026-12-13 · RS-44, RS-78 · owner's choice · extends D-029, D-211, D-356
- **In the first release:** Kehadiran by QR (signed QR on the pupil card or, during a transition, the old NISN card, D-606; scanned by a paired gate device, D-605; offline-first and sent in batches like D-016), Kehadiran per lesson next to the daily record of D-029, poin tata tertib (violations and recognition, linked to Budaya Sekolah Aman, K8, and to BK), Bimbingan Konseling, and face attendance (D-523).
- **Every level:** the features are general; the SMP/MTs profiles switch them on by default, and SD/MI schools may switch them on through school settings or add-ons (D-211). UI words follow D-382 (kehadiran, not absensi).
- **BK access:** a Guru BK role (from the Profil Jenjang). Counselling records are read by the responsible Guru BK and the principal only; the homeroom teacher or other teachers see only a summary the Guru BK shares for that case. Every read is in the audit log. Pengawas and SIGRAK staff never see the content (counts and status at most). Counselling data never goes into an AI prompt (D-036).
Reason: SMP/MTs schools expect these features; keeping them general avoids level checks in code.

### D-523 — Face attendance: on-device matching with strict safeguards
Accepted · 2026-12-07 · RS-44 · owner's choice (against the proposal to defer it) · extends D-522, D-484
Face attendance ships in the first SMP/MTs release. Pupils' face data is biometric data of children, specific personal data under UU PDP (UU 27/2022), so:
- **On the device:** a school's gate tablet or phone matches faces in the browser; only the pupil id and time go to the server. The server stores encrypted embeddings per school, never photos, with its own key; liveness detection is required.
- **Before any school can switch it on:** a DPIA is done before release (checked offline by the developer, D-444); explicit parental consent per pupil (pupils without consent are not enrolled); QR or the duty teacher is always available as the alternative; embeddings are deleted automatically when a pupil leaves, graduates or consent is withdrawn.
- Data stays in Indonesia (D-484) and never reaches an AI provider.
- **Also (RS-64, 2026-12-13):** the teacher confirms or corrects a face the device rejects; cheap non-biometric paths sit next to QR: a USB scanner that types into the web page and 1D barcodes on existing OSIS/OSIM cards. This departs from the research order (web list → card → RFID → face last), by the owner's choice.
Reason: the owner wants the feature at launch; these rules keep the risk within UU PDP.

### D-525 — Illustrations: size the slab to the subject
Accepted · 2026-12-07 · RS-44 · owner's choice · refines D-516, D-517
Across the Codex illustration jobs (J-04 to J-12 and later), the subject (people and the objects of the story, without slab and shadows) fills at least 55 % of the image's width or height, the drawing is centred, and the slab is sized to the subject instead of filling the frame with empty floor. One scale per image; a standing adult stays 11 grid units of the kit. Contact shadows fit each object and fall down-right. The kit's tea glass is drawn at about 0.55 until the kit is fixed. Recorded in the shared rules of `ai/JOBS.md`.
Reason: the first deliveries drew people 30–85 px tall at their real size, too small to read.

### D-526 — Positioning: SIGRAK is a school working framework (Alur SIGRAK)
Accepted · 2026-12-08 · RS-49 · owner's choice (interview 2026-12-08) · extends D-352
SIGRAK is positioned as a **kerangka kerja sekolah**: "Kerangka kerja guru dan sekolah: satu alur dari rencana, kelas, asesmen, sampai supervisi." It is a workflow layer on top of the national curriculum, never a replacement for it (D-352 stays: national policy fixes the what, the school and teacher choose the how). The public site may say "kerangka kerja" openly. The flow is called **Alur SIGRAK** (product name in capitals, D-469). No programming terms, framework names or software metaphors appear anywhere in the repository (UI, public site, guides, product and developer docs, HaKI material, decks); the owner's blueprint in `docs/sources/` is the only exception and stays as received. Scope stays SD/MI and SMP/MTs (D-520); the blueprint's PAUD–SMA/SMK mention does not apply.
Reason: research shows SIGRAK's value is the hand-over between roles, not one module; AI content alone competes with free tools (`docs/sources/Konteks_SIGRAK_untuk_Agen.md`, bab 00–03).

### D-527 — Brand line and the place of AI content
Accepted · 2026-12-08 · RS-49 · owner's choice (interview 2026-12-08)
- **Tagline:** "Alur kerja guru, dari kelas sampai laporan." **Promise:** "Administrasi lahir dari mengajar, bukan dari formulir."
- **"Prompt":** not used on the public site or in the app; the translation test has no exception for it. AI is described as help that drafts, which the teacher checks.
- **AI content** (RPM, Bank Soal, LKPD, Quiz Battle, Paket Soal TKA) is not a pillar of its own: it is the tool of the Perencanaan stage, and what it makes flows on to the class, evidence and journal. The rules of D-024 (one template per content type, no generic generator, teachers never write prompts) stay.
- **Public site:** changed now, before launch, once the product docs are updated (RS-52).
Reason: owner's choice; the promise names the flow, not the AI.

### D-528 — Alur SIGRAK: four stages, principles, laws and guardrails
Accepted · 2026-12-08 · RS-49 · owner's choice (interview 2026-12-08) · reorders the principles in `product-concept.md`
- **Stages** (labels people see): Perencanaan · Pembelajaran di Kelas · Asesmen · Refleksi & Tindak Lanjut.
- **Core principles:** administration is a by-product of teaching; collaboration rests on the same learning evidence for every role; people keep the final say over AI and automation.
- **Three laws:** the teacher always has an official way out of the plan (D-530); the system never replaces the teacher's pedagogical judgement; once the teacher serves forms more than pupils, the feature has failed.
- **Five guardrails:** no double entry; neither too rigid nor too abstract; principal and pengawas inside the loop; light on Monday's first lesson; people keep control over AI and the way out.
- The laws and guardrails are a required checklist in every R5 design draft and every feature PR (PR template and `sigrak-ui` checklist, RS-50).
Reason: owner's choice; one shared test for every feature.

### D-529 — Teacher menu follows the stages; Hari Ini becomes the home page
Accepted · 2026-12-08 · RS-49 · owner's choice (interview 2026-12-08)
Menu: Rencana · Di Kelas · Asesmen · Refleksi · Kelas Saya (5-item bottom nav kept). "Rencana" holds the template gallery, Kurikulum and Kokurikuler; Dokumen Saya stays in the account menu. Hari Ini (today's timetable, pending entries, Siapkan besok) is the home page after sign-in, not a menu item. Refleksi holds: Pusat Tindak Lanjut, the history of plan changes and the shifts the system made, the teacher's semester reflection with coaching notes from principal and pengawas, and Neraca JP with progress (TP not yet taught, remaining effective meetings).
Reason: owner's choice; the menu shows the flow.

### D-530 — "Ubah rencana": the teacher's official way out
Accepted · 2026-12-08 · RS-49 · owner's choice (interview 2026-12-08) · extends D-267
The teacher may leave the day's plan at once, without asking (a class conflict, a lively discussion, a power cut, missing prerequisites). Afterwards a button "Ubah rencana hari ini" records it in at most 60 seconds: one tag and a short note; it works offline and on paper. The meeting gets the status "Rencana diubah" (`meetings.status` adds `changed`; the journal keeps D-267's outcome); it is never counted as late, red or missing in any report. The system shifts the following meetings automatically and the teacher can undo the shift. Tags: a fixed SIGRAK list (Dinamika sosial-emosional, Eksplorasi bermakna, Kendala infrastruktur, Penguatan prasyarat, Kegiatan sekolah mendadak, Lainnya) plus tags a school adds; SIGRAK tags can be summed across schools. A pattern that repeats in one class, subject or school is shown to principal and pengawas as a need for support (facilities, prerequisites, counselling), never as a sanction.
Reason: owner's choice; without an official way out the flow turns into a cage.

### D-531 — What principal and pengawas see; audit of access to teacher data
Accepted · 2026-12-08 · RS-49 · owner's choice (interview 2026-12-08) · extends D-309; departs from the research proposal "pengawas only with the school's permission"
The principal and the pengawas see per-teacher figures (plans carried out, journal and evidence coverage) and each teacher's plan-change records. A pengawas sees only sekolah binaan approved by Tim SIGRAK (D-309); no further permission from the school is asked. Every opening of per-teacher data by a principal or pengawas is written to the audit log. Pupil data rules do not change: BK notes stay out of supervision and AI, groups under 5 show "<5" outside the school's own view (D-437), pengawas see no pupil-level data. No Dinas role for now; the principal can export a summary of facility needs for the dinas. Teacher performance data is personal data under UU PDP: the privacy policy and the school agreement must name this processing and its basis (RS-54).
Reason: owner's choice.

### D-533 — Supervision centres on evidence and coaching; Berkas Administrasi fills itself
Accepted · 2026-12-08 · RS-49 · owner's choice (interview 2026-12-08) · feeds P4-08 and P5-09
Berkas Administrasi stays but is filled from the flow (RPM, journal, evidence, assessment) without uploads or retyping. The supervision home of principal and pengawas shows learning evidence, plan-change records and coaching follow-up first; the file checklist is secondary.
Reason: owner's choice; supervision reads the same evidence the teacher already recorded.

### D-534 — Offline and multigrade classes in the first release; no foundation layer
Accepted · 2026-12-08 · RS-49 · owner's choice (interview 2026-12-08) · refines D-392 scope; D-456 unchanged
- **Offline:** Di Kelas, the journal and "Ubah rencana" work offline with a print version, syncing when a signal returns.
- **Multigrade:** one timetable slot or session can cover several rombel; one RPM holds a TP per rombel; attendance, evidence and journal stay per rombel.
- **Foundations (yayasan):** no layer or role of their own; a foundation's rules and content are entered as the school's rules (D-456 keeps national → region → school).
- **Build order:** R5 keeps D-392's order (content core first).
Reason: owner's choices.

### D-536 — AI drafts: the teacher confirms the check; optional AI rule per task
Accepted · 2026-12-10 · RS-55 · owner's choice (Q1, Q2 of `docs/drafts/policy-scan-2026-12.md`) · from the SKB of seven ministers on digital technology and AI (12 Mar 2026); extends D-527
- An AI draft (RPM, Bank Soal, LKPD, Quiz Battle) becomes a final document only after the teacher ticks "Sudah saya periksa". The tick and its time are stored with the document.
- Assessment plans and LKPD may carry an optional "Aturan AI" label (Zona Merah, Kuning, Hijau), marked "Contoh" and naming the SKB as its source; it is never required.
Reason: the SKB says teachers "wajib memverifikasi" AI output and must state an AI policy for each task; the zone model is only an example there.

### D-550 — Ideas from other platforms, in SIGRAK's own form, without references
Accepted · 2026-12-13 · RS-64 · owner's choice (interview)
Research on other learning platforms and competing products is idea research: what already exists is adapted and improved by SIGRAK and becomes SIGRAK's own idea. Ideas, mechanics and flows may be used; text is rewritten, names, art and assets are made new, items are written by SIGRAK, nothing is copied as is. SIGRAK's docs, data and features record no references to direct competitors, products that do what SIGRAK does (school administration and attendance, teacher journals, counselling apps, school suites, IFP content and game portals, AI lesson and module generators): no names, no links, no source trail; where one must be told apart, it gets a neutral label (kind plus letter, as in the research archive). General tools teachers use (quiz, activity, simulation, coding, 3D, AR and VR, class platforms, reading and offline libraries, typing, answer-sheet scanning) keep their names and official links. Market notes describe what is common in the market, price ranges and the gaps SIGRAK fills, without naming direct competitors (RS-10).
Reason: the owner wants the best ideas in SIGRAK as SIGRAK's ideas and no references to competitors; naming the general tools teachers already know keeps the docs clear.

### D-552 — Follow-ups from the research pack
Accepted · 2026-12-13 · RS-64 · owner's choice (interview)
- **Class handover when a teacher is absent** (research pilot job 3): a design task with an owner interview, tied to the timetable and the journal, also covering a teacher who accompanies pupils to a competition (RS-65).
- **School pilot plan:** a written plan for the 90-day pilot (Kudus; SD/MI and SMP/MTs; per-role time, thresholds that unlock marketing claims, the evidence pilot, the V-01 interview) (RS-66).
- **Later candidates** under D-555: competitions and activities (POPDA, MAPSI, OMI), family invitations and permissions, private non-academic development notes (using D-532 statuses), and collaborative content across schools with credits, licences and an AI-use log.
- D-531 (pengawas sees per-teacher figures) and D-523 stay, by the owner's choice against the research proposals.
Reason: owner's answers in the RS-64 interview.

### D-553 — Drawing boards and Peta konsep
Accepted · 2026-12-13 · RS-64 · owner's choice (interview) · extends D-175; evaluation in `docs/drafts/excalidraw-evaluation.md`
- **Blank board (D-175, Sigrak Guru):** on the IFP a board built by SIGRAK (large buttons, 2–4 team zones, grid and lined backgrounds, light); on the teacher's laptop the board uses Excalidraw.
- **Peta konsep** (ideas joined by labelled arrows, for the *Merefleksi* step in class and on the teacher's laptop) is a new feature in the Game kelas add-on, built on Excalidraw in R5 together with or after the Game kelas core.
- **Excalidraw** (MIT) is installed only from the first patch release (x.1) of its next stable version (D-412), after a test on the Kemendikdasmen IFP unit at a pilot school; pinned, fonts self-hosted, embeds, library, text-to-diagram and collaboration switched off. No live drawing together; one board belongs to one teacher.
- **Saving:** on the IFP nothing is kept when the session ends unless the teacher taps "Simpan ke pertemuan hari ini" on the paired phone; on the laptop a Peta konsep is saved with its meeting.
- **Photos** may be placed on a board: they pass the safe-upload rules, are stored in Indonesia (IDCloudHost, D-484) and are deleted at the end of the school year; the drawing itself stays.
- **Print:** a saved board goes into the meeting's journal attachment PDF as a PNG with an Indonesian caption (D-450).
- **Language:** SIGRAK completes Excalidraw's Indonesian strings to EYD V and sends the fixes upstream.
Reason: owner's answers in the RS-64 interview.

### D-554 — Pupil and parent accounts when a feature needs them
Accepted · 2026-12-13 · RS-64 · owner's choice (interview) · opens a review of D-010, D-027, D-225
SIGRAK may give pupils and their parents access when a feature needs it, to make SIGRAK more useful. Pupil and parents form one role, **Murid & orang tua**: one account per pupil, made by the school and used together by the pupil and the parents; for a child, the parent's consent comes first (UU PDP). Until the review task (RS-67) has checked security, UU PDP and PP 17/2025 on children's accounts and the designs that rely on D-010, D-027 and D-225, those decisions stay in force and no feature uses the new role.
Reason: the owner wants features that need pupils and parents to be possible.

### D-555 — Open feature intake; Tim Kurikulum & Riset decides what continues
Accepted · 2026-12-13 · RS-64 · owner's choice (interview) · extends D-439, D-220
SIGRAK is open to any feature idea. Ideas go into a candidate list; Tim Kurikulum & Riset (D-439) assesses each candidate and decides whether it continues to design. Candidates on 2026-12-13: typing practice (Fondasi ADM-39), the BK need questionnaire filled by pupils, pupil and parent channels for BK and Budaya sekolah aman, BOSP/ARKAS components (reopens D-219 if continued), and the D-552 research candidates. A candidate that touches pupil or parent accounts waits for RS-67 (D-554).
Reason: the owner wants an open product with a separate team that filters.

### D-557 — Configuration first: almost nothing hardcoded
Accepted · 2026-12-13 · RS-71 · owner's choice (interview) · extends D-431, D-211
SIGRAK is configured from the admin panel, with as little hardcoding as possible: feature switches, on-screen text, limits and numbers, templates, roles and other settings. Only encryption, the server secrets of D-431 and the server tuning that stays in env (for example queue concurrency, R1-10) stay locked in code and env; env still wins over the panel where both exist (D-431). Legal floors (for example UU PDP retention, D-318, and consent rules) and security safeguards (the 2FA requirement for Admin and other roles, D-343, and the approval rule of D-561; Pemilik always has 2FA, D-568) are settings that only Pemilik changes. Code holds the default of every setting and its type; one registry lists each setting with its key, type, default, allowed levels (D-558), who may change it and whether it shows a preview. Limits and numbers (upload sizes, AI quotas per teacher or school, sign-in attempts, trial length and the like) are all in the panel without business min–max ranges; only type validity is checked (a number stays a number). A new feature names its settings in the registry instead of fixed values.
Reason: the owner wants SIGRAK very flexible without releases.

### D-558 — Who changes settings, and at which level
Accepted · 2026-12-13 · RS-71 · owner's choice (interview) · extends D-456, D-466
A setting may hold a value at four levels: global, region (per the layer model of D-456 and D-466), school and user. The nearest level that sets a value wins unless a higher level locked it; each setting names the levels it allows. Who changes: Tim SIGRAK staff the global and regional values within their role and scope (D-314, D-338); the school operator the school's values; the principal approves the operator's important school changes (the registry marks which); teachers and other users their personal preferences only.
Reason: the owner chose tiered change rights that follow the existing layers.

### D-559 — Feature switches
Accepted · 2026-12-13 · RS-71 · owner's choice (interview) · extends D-211, D-520
Every feature has an on/off switch in the panel. A switch can target the whole of SIGRAK (including an emergency switch-off), a plan (with the core/add-on mapping of D-211), a level (SD, MI, SMP, MTs), a region, single schools, or a gradual rollout to part of the schools. Switching follows D-561: there is no emergency exception, so a switch-off by staff other than Pemilik also waits for Pemilik's approval.
Reason: the owner wants features controlled from the panel, with Pemilik as the final approver.

### D-560 — Change safety for every setting
Accepted · 2026-12-13 · RS-71 · owner's choice (interview)
Every change made in the panel (staff console and school settings) shows a summary before it is saved (old → new, who is affected), keeps a version history from which any earlier version can be restored, can be previewed where the result is visible (text, templates, appearance), and can be scheduled to take effect on a date (for example the start of a semester). Every change goes into the audit log with the old and new value (never a secret, D-431).
Reason: with almost everything configurable (D-557), mistakes must be visible before saving and reversible after.

### D-561 — Pemilik approves every staff change
Accepted · 2026-12-13 · RS-71 · owner's choice (interview) · extends D-482
Every configuration change made in the console by staff other than Pemilik (settings, switches, texts, templates, limits, roles, powers and scopes, integrations and AI models) is a proposal that takes effect only when Pemilik approves it; Pemilik is the highest approver. Pemilik's own changes take effect at once after the change summary and a fresh 2FA code. There is no emergency exception (D-559). Flows with their own approval keep them (curriculum publishing D-317, data review D-547, payments D-340); layer proposals (D-456, D-466, D-486) are approved by the area staff first and then wait for Pemilik's final approval before they apply. In a school, the principal approves the operator's important changes (D-558).
Reason: the owner wants one final approver for everything staff change.

### D-562 — Schools see their own settings log
Accepted · 2026-12-13 · RS-71 · owner's choice (interview) · alongside D-341
The school operator and the principal see the log of their school's settings changes (who changed what and when, old → new), including changes Tim SIGRAK made for that school. The support access log stays hidden from schools (D-341).
Reason: schools should know what changed in their settings.

### D-563 — UI text and terms editable in the panel
Accepted · 2026-12-13 · RS-71 · owner's choice (interview) · extends D-080, D-097, D-471
The files in `resources/lang/id` stay the default text. Tim SIGRAK may replace any UI text in the panel; schools may replace the terms the registry marks (for example the name for "Wali kelas" or for an activity). On save, the EYD V and plain-copy checks of the translation tests run on the new text and reject what breaks them; every replacement has a preview on the real screen and a reset to the default.
Reason: the owner wants on-screen text changeable without a release, without giving up EYD V.

### D-564 — Editable templates
Accepted · 2026-12-13 · RS-71 · owner's choice (interview) · extends D-013, D-024, D-215, D-283
Editable in the panel, with preview, history and the D-563 checks: message templates (email, WhatsApp text, Kabar) with automatic fields; document and PDF templates (letterhead and signatures by the school, layout parts and fixed text by Tim SIGRAK); AI content templates (D-013, Tim SIGRAK only; teachers still write no prompts). Import and export templates stay in code, because imports read the same headings back (D-150).
Reason: owner's choice.

### D-565 — Admin panel structure
Accepted · 2026-12-13 · RS-71 · owner's choice (interview) · extends D-505, D-506, D-510, D-550
The console adapts the patterns of mature large consoles in SIGRAK's own form, without references (D-550):
- **Navigation:** a sidebar by service group (for example Sekolah dan pengguna, Konten dan kurikulum, Bisnis, Pengaturan, Sistem), a searchable "Semua layanan" menu, pinned favourite services, breadcrumbs.
- **Search:** the command palette (D-506) finds pages, data, settings and actions (for example "masa uji coba" opens that setting, an NPSN opens the school, "matikan fitur" runs the action), filtered by the person's powers.
- **Context:** a picker in the top bar always shows the active context (the national level, a region or a school) with a colour marker; every page follows it.
- **Resources:** a table with filters and saved views (D-510); a row opens a detail page with fixed tabs Ringkasan, Pengaturan, Aktivitas, Riwayat versi, the main actions top right.
- **Logs:** one central activity log filtered by who, what, when, school and type, plus an Aktivitas tab per resource; each row shows old → new and a restore button (D-560).
- **Schools:** school settings stay in the app (not the staff console, D-010) as "Pengaturan sekolah", with the same patterns: groups, search, summary before save, history and principal approval.
Reason: the panel will grow very large; these patterns are proven for consoles with many services.

### D-566 — Configuration and the panel come before R5
Accepted · 2026-12-13 · RS-71 · owner's choice (interview) · keeps the R5 order of D-547
The whole configuration system and the panel of D-557…D-565 are built before R5: the registry and levels, feature switches, history, restore and scheduling, Pemilik approval, logs, editable roles, text and templates, and the new console structure. R5 (starting with RS-62 and P5-04) begins after them, and every R5 feature is built configuration-first.
Reason: the owner wants the base in place before features are built on it.

### D-568 — Configuration model gaps
Accepted · 2026-12-14 · RS-71 part b · fills gaps in and refines D-557…D-567, `docs/drafts/configuration-model.md` §19 · owner confirmed the default (RS-101 interview)
- **Region:** Wilayah values apply at all three region layers, kecamatan included.
- **Pemilik 2FA:** Pemilik always has 2FA as a code rule (D-561 needs it); the 2FA setting of D-557 covers the other roles. A fresh code is asked for Pemilik's own changes and for each approval (one per bulk approval).
- **Type checks:** "no min–max ranges" (D-557) still keeps structural types: counts that must be at least 1 (sign-in attempts) and lists that must not be empty (AI models); the AI model maximum of 5 is dropped.
- **Switches:** fixed evaluation order (emergency national-level off, then school, region, level, plan, rollout); rollout by a stable hash per school; switching off keeps data and lets running jobs finish.
- **School approvals:** the principal's own changes apply after the summary without TOTP; staff changes to a school skip the principal; a school without a principal keeps the operator's important changes waiting.
- **Requests:** an usulan never expires or applies itself; one open usulan per setting and target; Pemilik's own change closes a waiting one as "Diganti oleh Pemilik"; a rejection needs a reason, the proposer's note is optional; an usulan whose base value changed meanwhile needs an explicit "Setujui" on the new comparison.
- **History:** secrets are not versioned and a restore keeps the current secret; restore is a new change through the same flow, with no undo toast; the activity log restores one value, "Riwayat versi" a whole version.
- **Safeguards:** the Pemilik role cannot lose the powers needed to approve and to change roles (lock-out floor); nobody edits the Pemilik column; D-339 and D-340 stay code checks.
- **Texts and templates:** overrides of a changed or removed lang key are flagged, not applied; message templates may vary by Wilayah; template preview uses a real record the staff member may view.
- **School log:** shows Wilayah and national-level changes that reach the school, with staff shown as "Tim SIGRAK" plus role.
Reason: the interview left these open; the drafts need a safe rule for each until the owner confirms.

### D-569 — Admin panel gaps
Accepted · 2026-12-14 · RS-71 part b · fills gaps in D-565, `docs/drafts/admin-panel.md` · owner confirmed the default (RS-101 interview)
- **Groups:** the five groups of D-565 plus Bantuan and "Tim dan akses", and "Persetujuan" at the top of the sidebar. On-screen labels use "dan", never "&", because the translation tests reject it.
- **Colours:** a new token `--env-staging` (amber) for the staging bar; the context picker marks the national level with `--primary`, Wilayah with `--category-4`, Sekolah with `--category-5`.
- **State:** the active context lives in the URL (`?konteks=…`); favourites are stored per person in `user_settings`.
- **Notices:** a count on the "Persetujuan" item and on the principal's tab; email to Pemilik only for an usulan marked "Darurat".
Reason: the interview left these open; the drafts need a safe rule for each until the owner confirms.

### D-570 — Settings inventory defaults
Accepted · 2026-12-14 · RS-72 · fills gaps in D-557, D-558, D-568, `docs/drafts/settings-inventory.md` · owner confirmed the default (RS-101 interview)
- **Types:** the registry adds durations in seconds, minutes, hours, months and years, time of day, weekday, day of month, size in MB, rupiah amounts, scores 0–100, colours, files, integer choices and references to regions and subjects; a field `appliesOn` marks values read only at server start ("Berlaku setelah server dimulai ulang"); colour settings pass a WCAG AA contrast check on save.
- **Powers:** new `prices.manage` and `system_health.manage`; public-site flags and links use `features.manage`.
- **No business ranges (D-557):** list-size caps (chatbot keys, team keys, models per purpose), timetable form bounds and the 365-day trial cap are dropped; only structural checks stay; text length caps that protect a database column stay in code.
- **Security values:** session lifetimes and similar values are global and Pemilik-only, with no school level; Pemilik always has 2FA (D-568) and `security.two_factor_roles` covers the other roles. Turnstile, the global face-attendance switch and the payment QRIS image are Pemilik-only.
- **Where values live:** help categories stay in code (D-320) with editable labels; lesson minutes and homeroom JTM stay in the Profil Jenjang; role-to-kind and status-transition mappings join the power matrix (RS-74); console list caps become paging (RS-77); AI queue locks derive from the timeouts in code; TKA result levels follow the curriculum publishing flow (D-317).
- **Single entries:** one `locale.timezone` (global, Pemilik-only, Asia/Jakarta, D-165) read by every module; one `privacy.small_count_limit` (Pemilik-only, locked, D-437) read by the server and the map legend; one `lists.page_size` with a user level; toast and undo durations global with a user level; trial length global and per school (D-459); retention periods other than legal floors use `settings.manage` with Pemilik's approval.
- **Unset values:** quotas and amounts no decision fixes ship as "no cap" or the current code value, listed for the owner to set before launch; teacher AI quotas default to no cap (own keys, D-023); every feature, self sign-up and help requests included, gets a switch (D-559); prices in UI text come from the price settings.
Reason: the inventory raised these points; the build tasks RS-73…RS-77 need a safe rule for each until the owner confirms.

### D-571 — Change flow defaults
Accepted · 2026-12-14 · RS-73 part b · fills gaps in D-561, D-568, `docs/drafts/configuration-model.md` §7, §8 · owner confirmed the default (RS-101 interview)
- **Approval switch:** `approvals.staff_changes_need_owner` (global, Pemilik-only) is on by default: a change by any other staff member waits in Persetujuan until Pemilik approves it. Off, staff with the right power apply their own changes at once; Pemilik-only settings stay Pemilik's either way.
- **Codes:** Pemilik's change and Pemilik's approval each need one fresh authenticator code per batch; a rejection needs none. A code period that was used once (also for signing in) never counts again.
- **Draft:** what a settings form sends is held in the session as a draft until Ringkasan perubahan is confirmed or cancelled; nothing is written before.
- **Pemilik wins:** Pemilik's own change to a setting closes any waiting request on the same setting and target as superseded.
- **Technical ceiling:** day counts (trial length, Tambah hari, beta extension) accept 1 to 100,000 days, a type limit that stops nonsense, not a business range (D-557).
- **School values:** members of a school read only their school's own trial length (`trial.default_days` at school level, never secrets); a school's trial length moved from `schools.trial_days` to the school level of `trial.default_days`. The console's trial actions ("Atur lama", "Ikut bawaan") write that level directly under the D-459 trial powers, without the approval switch, as before; the old column stays unused for one release (§5). Demo and staging seeders write through the change flow's server path, recorded in the version history.
Reason: the change flow needs a safe rule for each point now; the owner can turn the switch off or change any of these later.

### D-572 — Integrations and AI models as settings
Accepted · 2026-12-14 · RS-73 part c · fills gaps in D-557, D-559, D-560, `docs/drafts/configuration-model.md` §5 · owner confirmed the default (RS-101 interview)
- **AI models per purpose:** `ai.purpose.<purpose>.models` holds the active model and its fallbacks with no upper limit; the old maximum of five goes, as a business range (D-559). At least one model stays, as a type rule.
- **Integrations:** mail, chatbot, storage, Turnstile and Tim SIGRAK's test keys are one setting per field, global only, changed through the change flow like any other setting (Pemilik with a fresh code, other staff wait in Persetujuan). A list of keys (chatbot keys, test keys) is one secret setting, stored encrypted whole.
- **Secrets:** shown only as "set" plus the last four characters; Ringkasan perubahan, Persetujuan, the version history and the staff log say only "Diganti" or "Dihapus". Only the full staff database role can read the encrypted column; the app's school role and read-only support cannot.
- **Env:** an integration set in the server's env still wins over the console, exactly as before.
Reason: D-557 puts every value in the registry; the five-model cap was a business range with no rule behind it, and secrets need one safe path for every integration.

### D-573 — History, restore, schedule, school log and layer approval
Accepted · 2026-12-14 · RS-73 part d · fills gaps in D-560, D-562, D-568, D-571, `docs/drafts/configuration-model.md` §7.1, §9, §10, §11.2 · owner confirmed the default (RS-101 interview)
- **Schedule:** a change may carry a start time (WIB), which must lie in the future and at most 12 months ahead. Approved before it, the change waits as "Terjadwal" and a job applies it within a minute of the start; approved after it, it applies at once. The proposer or Pemilik may cancel a scheduled change until it applies, and the cancel is logged. A scheduled change still blocks a second proposal on the same setting and target; Pemilik's own change supersedes it.
- **Restore:** "Pulihkan" brings back one version, or every version one change wrote, as a new proposal through the same Ringkasan and approval; it writes a new version and never edits history. A secret is never restored (the current secret stays). A setting that no longer exists, or whose type or levels no longer take the old value, cannot be restored. Restoring the current value is "no change".
- **School log:** operators and principals see their school's own changes, national-level and Wilayah changes on their school's chain for settings a school can hold (never secret or Pemilik-only ones), and the operator changes the principal rejected. Tim SIGRAK shows by role, never by name; school users by name. The database lets a school read national-level and Wilayah history rows without secret markers (like current values); the chain and key filter is applied in the app.
- **Layer proposals:** with the approval switch on (D-571), a calendar layer proposal approved in its area waits for Pemilik in Persetujuan, also when Pemilik approved it in the area; Pemilik's approval (fresh code) applies it, a rejection returns nothing. If the change no longer passes its rules at that moment, the request fails and the proposal goes back to its proposer. Switch off: the area approval applies at once, as before. Server seeders apply directly.
- **Apply time:** the job re-checks a scheduled change before applying it (rules, base version, and for a change nobody approved, the proposer's account, powers and area); one that no longer passes fails and stays in the log.
Reason: §9, §10 and §11.2 leave these details open; each needs one safe rule now, and the owner can change any of them later.

### D-574 — Area settings: what is wired, what waits
Accepted · 2026-12-14 · RS-73 part e · fills gaps in D-557, D-570, D-573, `docs/drafts/settings-inventory.md` · owner's choice (RS-101 interview): an exam on a national holiday warns by default
- **Not in the registry yet:** `storage.private.s3.*` stays env only (personal data, D-484); `storage.{private,public}.driver` waits for an "auto" value so existing installs keep their bucket; `display.category_hues` and `maps.count_colours` wait for a fixed list to key them on and colours that pass the contrast check; `staff.scope_levels` and `staff.scope_fields` go to RS-74. `theme.tokens` is stored and checked for contrast but not yet written into the page (the server page template reads it in part f).
- **Partial readers:** `locale.timezone` is read by the scheduler, the public site and new code; the other readers follow when their module is touched. `lists.page_size` applies where lists show 50 today; other list sizes go to RS-77. `currentSchoolYear()` keeps a 1 July start until the school-year matching is designed; calendar and Tahun Ajaran fallbacks read the start-date settings.
- **When values apply:** job times within 10 minutes (the scheduler's sync); the upload limit and other `appliesOn: 'restart'` values at the next server start; a changed rate-limit window applies to new counters, and counters already running keep their old window.
- **School changes:** an operator proposes through Ringkasan; the change applies at once, goes to the principal, or waits as Terjadwal (start time at most 12 months ahead, as for staff). The proposer withdraws a waiting or scheduled change; the active principal and Pemilik (D-573) may also cancel any scheduled change of the school ("Batalkan jadwal"), and the log names who cancelled (Pemilik as Tim SIGRAK). "Pulihkan" for schools comes later.
- **Gemini address:** `integrations.gemini.base_url` is Pemilik-only and takes only an https address on googleapis.com; a bad stored value falls back to the default, so teachers' keys never go elsewhere. `ip_allowlist.max_days` is Pemilik-only too.
- **Exam on a holiday:** `calendar.exam_on_national_holiday` warns (default) or refuses (D-260).
Reason: each of these needs a safe rule now so the readers can move to `settings.get`; the owner can change any of them later.

### D-600 — Kehadiran harian from Spensada: place, schedule, scope and plan
Accepted · 2026-12-13 · RS-78 · owner's choice (interview) · `docs/drafts/spensada-mapping.md`
- **Place:** the Spensada pack (`docs/sources/spensada/`) becomes SIGRAK's Kehadiran harian module for every school, with gate stations and QR scans; SMPN 1 Dawe is the first school. The separate Spensada app is not continued, and its data is not migrated: the school starts fresh in SIGRAK.
- **Schedule:** the first R5 slice after the configuration tasks (D-566), before RS-62 and P5-04; it needs RS-45 for grades 7–9. The build tasks are RS-90…RS-100 in `BACKLOG.md`.
- **Scope:** all of the pack's R1–R3 in the first release, except the WhatsApp gateway (D-608) and the public page (D-609), which come later.
- **Plan:** gate attendance is in the base plan; pupil photos, the flyer and later the WhatsApp gateway may be add-ons. Which features are core and which are add-ons stays changeable from the console (D-559).
- **Brand:** the PRIMA name and logo are dropped; the school uploads its own logo in its profile (D-031).
- **Pilot:** part of the 90-day Kudus pilot (RS-66, D-552); the school uses it fully once the trial passes, with no paper record in parallel.
Reason: one attendance module for all schools instead of a second app; the first school can start at once.

### D-601 — Daily status: source, statuses and other attendance kinds
Accepted · 2026-12-13 · RS-78, RS-90 · owner's choice (interview) · changes D-029, D-522; extends D-523
- **Source:** a school setting (D-557) says what makes the daily status: the gate scan (default when QR is on) or the wali kelas's daily record (D-029). A change of source applies from a date the school picks; earlier dates keep the source they had and are not recounted.
- **Wali kelas record:** the wali kelas picks from the same six statuses as the gate. By default a pupil the wali kelas has not marked by the closing time (the check-out close) counts as Hadir; the school may turn this off, and then the day stays "Belum diisi" until the wali kelas fills it. A "Belum diisi" day is left out of the percentage and shown as its own column in recaps. Before the closing time an unmarked pupil shows "Belum diisi" with the time it will count as Hadir; the wali kelas gets one in-app reminder before the closing time (default 60 minutes, a school setting) while pupils are unmarked. Leave and corrections apply with the same priority as at the gate.
- **Statuses:** Hadir, Terlambat, Izin, Sakit, Dispensasi and Alpa, with "Belum hadir" as a temporary state of today. Alpa shows as "Tanpa keterangan"; the school may rename labels (D-563). Priority as in the pack: approved leave, then correction, then check-in, then nothing.
- **Face:** face attendance (D-523) is one gate scan method, like QR, a USB scanner or a barcode card.
- **Per lesson:** attendance per lesson (D-522) stays separate. It never changes the daily status; when it contradicts it (absent from class but Hadir at the gate, or the reverse) the pupil gets the "Perlu diperiksa" mark.
- **Split with RS-47:** daily and QR attendance are built by the RS-78 build tasks; RS-47 keeps per-lesson attendance, face attendance, poin tata tertib and BK.
Reason: schools without gate stations keep the homeroom record; the gate gives one daily truth for schools that have one.

### D-602 — School days and gate times
Accepted · 2026-12-13 · RS-78, RS-90 · owner's choice (interview) · extends D-380, D-259
- **Calendar:** attendance days come from SIGRAK's layered calendar (D-380, D-456) plus holidays that cover one grade or one class, combined with the school's weekly gate pattern (a school setting, D-558). The pattern may differ per grade. The gap between semesters is a calendar holiday.
- **Exam, event and "Tanpa pelajaran" days** are attendance days; the school may mark one event "Tidak wajib hadir". D-259's effective days stay as they are.
- **Gate times:** check-in and check-out windows, the late limit, closing times and the backdating limit are school settings (D-557) with the pack's values as defaults. Rules per weekday, a special schedule for a date, and a substitute school day are kept from the pack; a special schedule covers the whole school or one grade.
- **Today's change:** a change to today's times takes effect at once, needs a reason, is logged, and notifies the principal.
- **Recount:** a change in any calendar layer or gate rule recounts the statuses of the dates it touches.
Reason: one calendar for every module; each school keeps its own gate hours.

### D-603 — Attendance percentage
Accepted · 2026-12-13 · RS-78 · owner's choice (interview) · changes D-303
The formula is a school setting (D-557). Default: days not "Tanpa keterangan" ÷ school days, so sick and leave days do not lower the percentage. Recaps, the early warning (D-303) and exports use the school's formula and print which one applies.
Reason: schools count differently; the default matches the early warning, which leaves out sakit and izin.

### D-604 — Manual entry, corrections and emergency mode
Accepted · 2026-12-13 · RS-78, RS-90 · owner's choice (interview)
- **Manual entry:** the guru piket (D-610) records a late arrival or a pupil without a card, with a reason, as in the pack.
- **Corrections:** a school setting decides the flow: default, a reason is enough; the school may require the principal's approval, and then a waiting correction has no effect until it is approved, like waiting leave. A correction is never overwritten by a later scan or sync. Every change goes into the attendance log.
- **Emergency mode:** as in the pack, the school switches on emergency mode when the stations fail; teachers tick attendance per class, and it works offline like Di Kelas (D-016). Alpa is not set while emergency mode is on.
Reason: keeps the pack's safety net and lets each school choose how strict corrections are.

### D-605 — Gate stations
Accepted · 2026-12-13 · RS-78 · owner's choice (interview)
A gate device joins a school by a pairing code: the staff member confirms on their own phone, and the device gets a scan-only session. It can be revoked from the school settings; how long a pairing lasts is a school setting, an exception to the global session values of D-570 because a station is a school device, not a person's sign-in. A device holds no staff account and opens no other page. The server recalculates every status from the scan time and its own rules; the device's answer is only feedback.
Reason: no staff password on a shared tablet; a lost device is cut off at once.

### D-606 — Pupil cards
Accepted · 2026-12-13 · RS-78, RS-90 · owner's choice (interview) · changes D-522
The school chooses the card per school: a signed QR (default, D-522), or the old cards with the NISN during a transition. A lost card can be blocked in both modes; a new signed card makes the old one invalid. A scan of a blocked card that reaches the server late, from a device that was offline, counts when it was made before the block; a later one is not used and is marked "Perlu diperiksa" for the guru piket. Card printing is part of the module.
Reason: SMPN 1 Dawe already has printed cards; signed QR is safer for new cards.

### D-607 — Leave, sick notes and attachments
Accepted · 2026-12-13 · RS-78 · owner's choice (interview) · extends D-554
- **Entry:** at first, staff enter izin, sakit and dispensasi; there are no pupil accounts. Once RS-67 allows it, the "Murid & orang tua" account (D-554) may send requests, signing in with a username that is not the NISN.
- **Attachments:** who opens a leave attachment is a school setting. Strict default: wali kelas, operator, principal and Guru BK; the school may add guru piket and wakil kepala. Every opening is logged. Files are private and stored in Indonesia (D-484).
Reason: leave stays the school's decision; sick notes are health data.

### D-608 — Messages to parents: wa.me now, gateway later
Accepted · 2026-12-13 · RS-78 · owner's choice (interview) · extends D-215
In the first release the module builds message lists (absent today, late, no check-out) that staff send through plain `wa.me` links (D-215). A WhatsApp gateway comes later as an integration in the panel, switchable per school (D-559), and sends only to parents who agreed. The parent number is stored as `+628…`, masked in lists and never logged.
Reason: no outside service before the pilot; parents' consent before automatic messages.

### D-609 — Public attendance page later
Accepted · 2026-12-13 · RS-78 · owner's choice (interview) · keeps D-010
Attendance is seen inside the app only for now. A public page with school totals only (no names, small counts hidden, D-437) may come later behind a switch (D-559).
Reason: D-010 has no public pages; school totals can come once the switch exists.

### D-610 — School roles Guru piket and Wakil kepala
Accepted · 2026-12-13 · RS-78 · owner's choice (interview) · changes D-348
Two new school roles come from the Profil Jenjang: Guru piket and Wakil kepala. Their default powers follow the pack's permission matrix (`docs/sources/spensada/docs/02-user-roles-and-permissions.md`); the school may change them in the power matrix (D-559, RS-74). "Piket" for pupils' duty rosters (D-297) stays a separate term.
Reason: SMP gates need a duty teacher, and deputies read the recaps.

### D-611 — Ways to create a staff account
Accepted · 2026-12-13 · RS-78 · owner's choice (interview) · changes D-182, D-010
Three ways: an email invitation (D-182), an invitation link sent through WhatsApp, and a username with an initial password. A school setting lists the allowed ways (default all three); the operator picks one for each account. An initial password must be changed at the first sign-in. Username sign-in works for every school role, principal and operator included. Pupils stay records (D-010) until RS-67.
Reason: not every teacher reads email; the school chooses what works.

### D-612 — Sessions and passwords for school accounts
Accepted · 2026-12-13 · RS-78 · owner's choice (interview) · changes D-183, values for D-570
- **Sessions:** school staff are signed out after 8 hours without activity and after 7 days at most; the console after 60 minutes. Gate devices follow their pairing (D-605). These are the defaults of the global, Pemilik-only session settings (D-570).
- **Passwords:** a minimum length that Pemilik sets (default 8) and a check against common passwords; no rule on letters and digits.
Reason: teachers sign in once a working day; common-password checks protect better than composition rules.

### D-613 — Pupil photos
Accepted · 2026-12-13 · RS-78 · owner's choice (interview) · separate from D-523
Photos are allowed behind a switch (D-559). They are stored in Indonesia (D-484), resized and stripped of metadata, and shown only to staff who may see the pupil. A gate device may cache them only for a while and encrypted. They are deleted when the pupil leaves. They are never used for face matching, and face data (D-523) never comes from them.
Reason: the gate screen shows the face for a visual check; children's data needs these limits.

### D-614 — Pupil data in the module: import, leaving, custom columns, wali kelas history
Accepted · 2026-12-13 · RS-78 · owner's choice (interview) · extends D-304
- **Import:** a SIGRAK Excel import that adds and updates pupils (D-150), built in this module; Dapodik (P4-01) comes later.
- **Leaving:** the D-304 draft and *Tetapkan* flow with an effective date, recounting from that date. A new reason "Salah input" removes the pupil from all recaps. Enrolments carry start and end dates so class lists per date work.
- **Custom columns:** the school adds its own pupil columns (text, number, date, choice) in its settings. Religion, health and other sensitive data stay built-in columns with their rules (D-036, D-215). Tim SIGRAK controls the switch and the maximum number of columns, which may differ per school. Default: on, at most 5.
- **Wali kelas history:** a school setting; by default a wali kelas sees a pupil's attendance only for the time the pupil is in their class.
Reason: the school's own data first; sensitive data stays under SIGRAK's rules.

### D-616 — Attendance: raw scans kept for two school years
Accepted · 2026-12-13 · RS-90 · owner's choice (interview) · extends D-615
Raw gate scans (`attendance_scans`, every scan including duplicates and rejected-for-review ones) are kept for two school years after the school year they fall in. The period is a school setting (D-557) with this default. Since monthly partitions hold every school, a monthly job deletes each school's rows past its own period (row-level security scope, in batches), and a whole partition is dropped only once it is past the longest period any school has set; the oldest month a school can still see follows its own period. Daily statuses, corrections, leave and the attendance log are kept as long as the pupil's record (D-215), not by this setting.
Reason: enough to settle a dispute from the year before; the pack kept everything until the school set a policy, which schools forget.

### D-617 — Attendance screens and settings list
Accepted · 2026-12-13 · RS-90 · developer's choice, from D-557, D-601…D-616
- **Settings:** every attendance value of the Spensada pack is a registry entry with the pack's value as default (`docs/drafts/attendance-design.md` §12). Values the pack fixed (clock tolerance 2 minutes, emergency auto-end 23.59, station sync timing) become global settings that only Pemilik changes; school values follow D-558, with an important operator change going to the principal (for example the status source, card mode, backdating limit, correction approval or retention). Pemilik approves the global values. The weekly gate pattern, special schedules and today's change stay versioned school data in their own tables; the registry holds only the pattern a new school starts with. Feature switches use the `features.` prefix, as in the registry code; `features.attendance_daily` (on by default) switches the module itself, and `attendance.start_date` defaults to the day it is switched on.
- **Wali kelas closing time:** in wali kelas mode the day closes at the check-out close of that date; the check-in close plays no part, so an unmarked pupil is never Alpa in that mode. Emergency mode (D-604) exists only in gate mode.
- **Screens:** one attendance area at `/kehadiran` with the powers of §11.1 as the default roles (D-610); Guru BK keeps the pack's rights (manual entry, corrections and leave for all pupils within the backdating limit, recap and log); Wakil kepala gets the pack's read-only Pimpinan view, Kepala sekolah adds correction approvals and the notices of D-602 and D-604; the gate station runs at `/gerbang`.
- **Proposed default for the owner:** at most 10 active gate stations per school (the pack has no cap). Tim SIGRAK sets a school's value (`settings.manage`, Pemilik approves); the school does not.
Reason: D-557 asks for every value in the registry; the pack's screens and powers stay recognisable for SMPN 1 Dawe.

### D-619 — An empty staff level scope keeps meaning every level
Accepted · 2026-12-13 · RS-45 follow-up · owner's choice (interview)
- A Tim Validasi, Tim Konten, Tim Kurikulum or Peneliti assignment whose levels are left empty covers every level in `school_levels`, SMP and MTs included once they are offered (`app/staff/access.ts`, `app/publishing/announcement_rules.ts`). No migration narrows existing assignments to SD/MI.
- Before SMP/MTs are offered, the owner reviews the assignments that will gain them: on each server, `SELECT role, count(*) FROM staff_role_assignments WHERE role IN ('validator','content','curriculum','researcher') AND cardinality(levels) = 0 GROUP BY role;`, and narrows any that should stay SD/MI in the staff console.
Reason: owner's answer; the staff form already says "Kosongkan untuk semua jenjang".

### D-576 — Feature switch defaults
Accepted · 2026-12-14 · RS-74 part a · owner confirmed the default · fills gaps in D-211, D-559, D-568, `docs/drafts/configuration-model.md` §6
- **Plans before subscriptions:** plan codes are `guru`, `sekolah` and `pengawas` (admin-panel.md §11). Until R5 records a school's plan and add-ons (D-477), the plan cap of §6.1 step 6 is not applied: every school counts as holding every plan and add-on, as today. A plan target (on/off for a plan) already works for schools whose plan is known.
- **Core or add-on:** each feature's mapping (D-211) is one setting, `features.plan_mapping` (global, `features.manage`, through the change flow); features not listed are core. It starts empty because none of the D-158 add-ons has a switch yet; each D-158 add-on is entered as such when its R5 slice adds its switch.
- **Several levels:** a school with more than one level (for example SD and MI, `school_levels`) takes the level step's answer as off when any of its levels has an explicit off, else on when any has an explicit on.
- **No school:** for a teacher without a school, the school, region and level steps are skipped and the rollout hashes on the person (§6.2).
- **Moved settings:** `features.early_access` moves from a boolean setting to a switch; its stored national-level value becomes the national target, and its env (`EARLY_ACCESS`) still wins as the hard-off or hard-on of step 1. Self sign-up, help requests and the map trial page get switches that start on, as they behave today.
- **Power:** switch changes need `features.manage` (Pemilik and Admin today); `features.view` shows them. Pemilik's change applies with a fresh code; everyone else's waits for Pemilik, also when `approvals.staff_changes_need_owner` is off (D-559 has no exception for switches). School-level switches are set by staff only for now; a principal's own switch for the school (inventory: help requests) comes with Pengaturan sekolah in RS-77.
- **Locks:** a national-level off is always a lock (D-568). A locked national-level on, or a locked region target, also stops every target below it, the school's own target included, as a locked setting does (§4.3); an unlocked national-level on is only the default.
- **Plan mapping like a switch:** `features.plan_mapping` changes wait for Pemilik like switch changes, whatever `approvals.staff_changes_need_owner` says, and only staff whose `features.manage` reaches every school may propose them. Switch targets that reach every school (national level, plan, rollout) need such a power too; a level target needs the level in the power's area, and a region target a power without a level limit.
- **Database error:** without the database, a switch answers with its last known value in that process, else the code default; an emergency off is therefore not fail-closed for a process that starts during an outage.
Reason: part a needs one safe rule for each of these so code can ask `features.enabled`; the owner can change any of them later.

### D-577 — Sakelar fitur screen, emergency off and public-site flags
Accepted · 2026-12-14 · RS-74 part b · owner confirmed the default · fills gaps in D-559, D-575, D-576, `docs/drafts/admin-panel.md` §11
- **Screen:** "Sakelar fitur" at `/sakelar-fitur` (list) and `/sakelar-fitur/<nama-fitur>` (detail), in the console menu for staff with `features.view`; edits need `features.manage` and go through Ringkasan perubahan like every switch change. The live count counts active schools only, with the plan cap left out until R5 records plans (D-576). Pemilik and staff whose `features.view` reaches every school see national totals; other staff see counts for their own area only, and draft targets outside it are dropped. The count is limited per account by `limits.feature_count_per_account` (60 a minute, D-479) and cached per switch stamp for the detail page.
- **Powers on Ringkasan, Persetujuan and Pulihkan:** each item is checked by its subject. Settings need `settings.view` to view and send (each change is checked again against its own power), and `settings.manage` to restore. Switches need `features.view` to view and `features.manage` to send or restore. `site.*` settings accept either. Pemilik may always act. Staff with only feature powers can open Persetujuan and withdraw their own usulan. A package export leaves out switch targets unless the exporter is Pemilik or holds `features.view`, and only exports targets within both export areas.
- **Matikan darurat:** a national-level off with a lock. Pemilik types a fresh code in the dialog and it applies at once; other staff send it as an urgent usulan that waits for Pemilik. It is the same change item as any national-level off, so history and Pulihkan work as usual.
- **Packages:** switch targets travel in setting packages like settings (D-575): the target's scope as a stable code (plan code, level code, Kemendagri region code, NPSN), the state or percent and the lock. The format version stays 1; an item without a subject is a setting.
- **Public-site flags:** `site.shipped` ("Segera hadir" per feature named on the site) and `site.links` (which navbar and footer links show) are two global settings on the "Situs publik" tab of Sakelar fitur, changed with `features.manage` and waiting for Pemilik like switches. A link shows only when it is set to show and its page exists in this release.
- **Menus and the palette:** an item behind a switch is hidden when the switch is off for the person's school or the person; the palette lists the same items.
Reason: part b needs one safe rule for each of these to ship the screen; the owner can change any of them later.

### D-578 — Editable power matrix, safeguards and one region rule
Accepted · 2026-12-14 · RS-74 part c · fills gaps in D-314, D-561, D-568 *Safeguards*, D-575, D-576, D-577, `docs/drafts/configuration-model.md` §13 · owner's choice (RS-101 interview): only Pemilik edits the power matrix
- **Matrix as data:** `role_powers` holds one row per role and power with granted yes or no, seeded from the code matrix; a power added in code later starts with its code default until someone changes it. "Kembalikan ke matriks awal" proposes the code matrix. A change applies on the next request.
- **Pemilik column:** fixed in code and not stored: Pemilik holds every power except recording a payment (D-340), so no matrix edit can lock the owner out. At least one active Pemilik with 2FA always remains: disabling, removing the role from, or resetting the 2FA of the last one is refused.
- **Who edits:** only Pemilik (power `access.manage`, which no other role holds by default); Pemilik confirms with a fresh code. Pemilik may later grant `access.manage` to another role through the matrix. Nobody but Pemilik changes a role they hold themselves, and "Lihat Peran" (`access.view`) stays with every role.
- **Separation of duties:** D-339 and D-340 stay code checks that no matrix edit can turn off.
- **Reach and pages:** Opening Ringkasan or Persetujuan for role-power items needs `access.manage`; Riwayat versi of role powers needs `access.view`. An usulan whose proposer has meanwhile gained the role it changes fails at apply. "Kembalikan ke matriks awal" by a non-Pemilik skips the roles they hold and says how many cells were skipped.
- **New powers:** `access.manage` (Pemilik only, see *Who edits*); `texts.manage`, `message_templates.manage` and `document_templates.manage` for Pemilik and Admin (used from RS-75 and RS-76). Kabar kinds become four powers (general, event, curriculum, maintenance) with today's holders. Problem status moves already name powers; the school roles that edit or propose area layers are school roles, outside the staff matrix, and stay in code.
- **Packages:** role powers travel in setting packages like switches; export checks each entry's own view power (a setting its group's view power, a switch `features.view`, a role power `access.view`).
- **One region rule:** a staff member may set a Wilayah value or a switch target for a region when a grant of the power without a level limit has no area, or names that region or one above it (a kabupaten grant reaches its kecamatan). Settings and switches follow the same rule.
- **History of public-site flags:** Riwayat versi filtered to a `site.*` setting opens with `features.view` as well as `settings.view`.
Reason: part c needs one safe rule for each of these to make the matrix editable; the owner can change any of them later.

### D-579 — Only Pemilik grants the Pemilik role
Accepted · 2026-12-14 · RS-74 part c, security review · fills gaps in D-578, D-340 · owner confirmed the default (RS-101 interview)
- Granting or removing the `owner` role, and disabling a Pemilik account, sending it a password link or resetting its 2FA, need the actor to be Pemilik, in code, whatever the matrix says. `staff.manage_high` stays an editable cell for the other high roles (D-578), but holding it never lets a non-Pemilik create a Pemilik.
- Seeded `role_powers` rows override `POWERS`: taking a seeded power away from a role later needs a forward migration or an usulan, not only a code change (noted in `app/staff/powers.ts`).
- Jobs that check staff powers outside a request refresh the matrix first (`powerMatrix.check()`).
- The D-340 payment checks (the recorder never confirms) and their test that grants the conflicting power through the matrix belong to the payments task (P5-10 *Done when*).
Reason: the security review of part c found that an editable `staff.manage_high` would let a matrix change hand out Pemilik; a code rule is the smallest safe fix and keeps the matrix editable.

### D-580 — Staff scopes through the change flow
Accepted · 2026-12-14 · RS-74 part d · fills gaps in D-338, D-574, D-578, `docs/drafts/configuration-model.md` §13 · owner confirmed the default (2026-12-14), with the rights of D-578 as confirmed
- **Item:** changing the scope of one role a staff member holds is a change item `staff_scope` with key `<staff id>:<role>` at national level; its value is the whole cleaned scope (regions, schools, levels, fields). Applying it writes the assignment and bumps its `scope_version`; versions, audit, Riwayat versi, Pulihkan (while the assignment exists) and Jadwalkan work as for role powers.
- **Rights:** Pemilik, or a role Pemilik has granted `access.manage` (D-578; no role but Pemilik holds it by default). Every non-Pemilik change waits for Pemilik. Refused on propose, apply and schedule: one's own assignments, a Pemilik's assignments unless the proposer is Pemilik (D-579), an account with a high role without `staff.manage_high`, and a role the person no longer holds.
- **Grants and removals:** granting a role (with its starting scope) and removing one stay direct actions under `staff.manage`, logged, as in R2-01. Making them usulan too is follow-up task RS-80, for the owner to pick.
- **Settings:** `staff.scope_levels` (Pemilik only, default SD and MI, the levels a scope may name; the owner adds SMP and MTs with the joint launch, after the D-619 review) and `staff.scope_fields` (`access.manage`, waits for Pemilik, default every field in code, a subset of the code list because each field has a label and a meaning). A level or field taken off the list stays on the assignments that already hold it, also when their scope is edited; it is no longer offered for new choices.
- **History:** Riwayat versi for a staff scope opens with `staff.view`, since it names people; Pulihkan needs `access.manage`. The levels the scope editor offers come from `staff.scope_levels`, no longer from the offered levels.
- **Never widened:** a requested level, field, region or school that is not allowed (not offered and not already held, or no longer existing) is refused on grant, create, Ringkasan and usulan, never dropped, since an empty list means "every". At apply the scope is cleaned again; if it no longer matches what Pemilik approved, the usulan closes as out of date and nothing is written.
- **Early access:** the role's own scope rule decides, with no fixed list of unscoped roles: Pemilik reaches every region; an Admin with an area reaches only that area.
- **Packages:** staff scopes never travel, since staff accounts differ between staging and production; an import item with this subject is refused as unknown.
Reason: scopes are powers too (D-314); the smallest safe rule is the one already used for the power matrix.

### D-581 — Text and term overrides: storage, checks and approval
Accepted · 2026-12-14 · RS-75 part a · owner accepted the defaults 2026-12-15 · fills gaps in D-558, D-563, D-568, `docs/drafts/configuration-model.md` §14, §16
- **Item:** an override is a change item `text` with the lang key as key, at national or school level; its value is the new text, and clearing it is the reset ("Kembalikan ke bawaan"). Versions, audit, Riwayat versi, Pulihkan and Jadwalkan work as for settings. Stored in `text_overrides` with the sha256 of the lang-file text at save.
- **Rights:** national-level overrides of any key with `texts.manage`; every non-Pemilik change waits for Pemilik (D-561). At school level only keys the registry marks `term` (to start `common.terms.homeroom_teacher.*`; term keys live under `common.terms.`, which row-level security also requires for school rows); the operator's change waits for the principal (a term changes what every user of the school reads), the principal's applies at once. Tim SIGRAK may set a school's term for that school within their scope, waiting for Pemilik.
- **Checks:** one module (`app/services/i18n/copy_checks.ts`) holds the EYD V and plain-copy rules that the translation tests run; the save path runs it on propose, approve and apply and refuses a failing text with the rule's message. The `{placeholders}` must be exactly the default's set.
- **Changed defaults:** an override whose stored hash differs from the current lang-file text is "Teks bawaan berubah", one whose key is gone is "Tidak dipakai lagi"; neither is applied until it is saved again (D-568).
- **Delivery:** overrides are merged into the Inertia `messages` prop on the server (school terms over global overrides over the file), cached per `texts` stamp, instead of a separate bundle the browser refetches (§16); the prop is sent on every page already, so no second request or browser cache is needed. Server-side text (mail, PDF) reads the same merged messages.
- **Details:** a non-Pemilik text change always waits for Pemilik, also with the approval switch off; a national-level text needs `texts.manage` reaching every school; a school-level text is a term key for everyone, Pemilik included. Texts are trimmed with uniform line endings and at most 2,000 characters. Refusals `unknown_text`, `not_term` and `copy_check` (each failing rule with its message). A text that fails the checks at Pemilik's approval closes the request as `failed` with a note; a principal's approval in that case is refused. A term resolves as school override → national override → the Profil Jenjang term → lang file, so a school's term also replaces the profile's word on every page. Texts with control, invisible or right-to-left characters are refused, and the server helper's output is plain text its caller escapes. App pages merge the signed-in member's school terms; other areas get national-level overrides only. Other processes see a change within 30 seconds; on a read error outside a request's database transaction the last loaded overrides stay and a warning is logged; inside one (school terms on app pages) the error ends the request, since the transaction is already aborted.
Reason: the smallest rule that reuses the change flow, keeps EYD V enforced and never shows text written for an older default.

### D-582 — The top configuration level is called "Nasional"
Accepted · 2026-12-15 · RS-82 · owner's choice (chat 2026-12-15) · renames the level label of D-557…D-581 and `docs/drafts/configuration-model.md`
The top level of settings, feature targets, texts and the context picker is called "Nasional" in everything people read: UI copy, Indonesian docs and PDFs, the console. English docs and decisions call it the "national level". It was "Global". Descriptions such as "Semua sekolah" stay where they explain the level. Code identifiers, DB values (`level = 'global'`, `target_kind = 'global'`) and lang keys keep `global`, so no migration is needed. The context picker keeps its globe icon.
Reason: SIGRAK serves Indonesian schools on the Indonesian curriculum; "global" reads as worldwide, "nasional" says what the level covers.

### D-583 — Teks dan istilah console: preview, reading rights and packages
Accepted · 2026-12-15 · RS-75 part b · owner confirmed (chat 2026-12-15) · fills gaps in D-563, D-575, D-581, `docs/drafts/admin-panel.md` §13, `docs/drafts/configuration-model.md` §8
- **Reading:** the screen opens with `settings.view` or `texts.manage`; only `texts.manage` proposes. No new power (D-578).
- **Preview:** "Lihat di layar asli" keeps the draft (checks passed) for the previewing staff member only, for 15 minutes. Console texts show on every console page that staff member opens, under a banner with "Akhiri pratinjau"; public-site texts show on one public page through a signed 15-minute link, not indexed or cached; the link works for whoever holds it (the public site has no staff session) and stops once its maker loses `texts.manage`. A page opened with the link shows a "Pratinjau teks, belum berlaku" marker, and each link made is recorded in the staff activity log (staff member, keys, page; no text values). One preview holds at most 50 texts; the check and preview routes have a per-account limit (D-479). App texts preview only in the editor (placeholders as chips), since staff hold no school account; the support view is not used for this.
- **Removed keys:** an override flagged "Tidak dipakai lagi" can still be reset (cleared) through the change flow; keys of server-only namespaces (`validation`) are never overridable.
- **Stale defaults:** the `text` change item stores the hash of the default it was written against; if the lang-file text changes while the request waits, apply closes it as `failed` with a note, like a failing copy check.
- **Packages:** national-level text overrides travel in setting packages (key, value, default hash); school terms never do. An imported text whose default differs from the target's is listed as skipped.
Reason: a real-screen preview where staff can see the screen without borrowing a school account, and no text written for an older default slips through.

### D-650 — Retention of public-site form data
Accepted · 2026-12-14 · RS-06, RS-101 · owner's choice (interview 2026-12-14)
Contact-form messages are kept 12 months after the reply, Acara registrations 12 months after the event, and the IP data used for form rate limits 24 hours; then they are deleted (privacy policy §7).
Reason: enough for follow-up with schools and the next year's events, no longer than needed under UU PDP.

### D-651 — Trial lengths are console settings
Accepted · 2026-12-14 · RS-06, RS-101, RS-81, RS-111 · owner's choice (interviews 2026-12-14, 2026-12-15 and 2026-12-18) · refines D-159
The Game kelas trial of D-159 becomes a console setting (`trial.game_kelas_teacher_days`) with a default of 7 days (still once per teacher). The default school trial at sign-up (`trial.default_days`) is 30 days. Public pages name no fixed number for the school trial; where they name the Game kelas trial length, they read it from the setting instead of fixed copy. A trial stores only its start; its end follows the current setting, so a changed default also applies to trials already running on it, and a default trial that ended within the new length opens again (owner's choice, interview 2026-12-18).
Reason: both can change without a release (D-557); 30 days covers one cycle of lesson plans and assessment.

### D-654 — Buku Induk and Dapodik sync in v1
Accepted · 2026-12-14 · P4-01, RS-101 · owner's choice (interview 2026-12-14) · replaces D-161, keeps D-158
Buku Induk, file-based Dapodik sync and KGB and kepangkatan history are in v1, as the add-on of D-158. They are built in R5 right after the pupil data task RS-91, on the design draft `docs/drafts/buku-induk-dapodik.md` (P4-01). Homeroom teachers may view their own pupils' Buku Induk pages read-only, without NIK. SIGRAK uses its own Buku Induk layout; no local office requires one.
Reason: schools need the master record from the start, and it shares the pupil and class tables of RS-91.

### D-584 — School terms in Pengaturan sekolah, their preview and text in mail
Accepted · 2026-12-15 · RS-75 part c · owner confirmed (chat 2026-12-15) · fills gaps in D-563, D-581, D-583, `docs/drafts/admin-panel.md` §16
- **Istilah:** Pengaturan sekolah shows a group "Istilah" with the registry's terms for the school's own level (all of them only when the level is unknown): the text in force and where it comes from (school, Nasional, Profil Jenjang, default). The operator's change waits for the principal; the principal's applies after the Ringkasan perubahan. Reset is "Kembalikan ke bawaan".
- **Preview:** "Lihat di layar asli" keeps the draft term in the member's own session for 15 minutes and shows it on every app page that member opens, under a banner with "Akhiri pratinjau"; nobody else sees it, and exports, PDFs, mail and saved data never use it. It is offered only to a member who can open a page showing the term (today the operator, through Kelas). Same checks and per-account limit as the console (D-583).
- **Mail and PDF:** mail text comes from the same merged messages (`texts.translatorFor`) and is escaped by the mail template; numbers are formatted as the lang file formats them. PDFs built with Typst escape the text with one shared helper; no Typst PDF exists yet, so the first one uses it.
- **Console notes:** Riwayat versi for a staff member who holds both `settings.view` and `texts.manage` uses the wider scope; preview links are logged with subject `text`; the public-site preview marker stays visible while scrolling.
Reason: the school edits its terms where it already edits its settings, sees them on its own screens before they apply, and mail never shows text the pages would not.

### D-585 — Message templates: shape, fields, levels and the parts of RS-76
Accepted · 2026-12-16 · RS-76 part a · owner's choice (interview) · fills gaps in D-564, D-568, D-581, `docs/drafts/configuration-model.md` §15, `docs/drafts/admin-panel.md` §14
- **What is a message template:** every transactional email (subject, heading, paragraphs, button label, closing notes; the layout stays in code) and every WhatsApp text SIGRAK prefills (today the "Hubungi lewat WhatsApp" reply). Kabar has no automatic text yet, so its templates come with the first one; the kind is listed.
- **Fields:** `{nama_field}` from a whitelist in code per template, shown with Indonesian labels; an unknown or malformed field is refused, and a field the message needs (the button link) cannot be removed. Fixed text runs the D-563 copy checks, at most 2,000 characters per text; the subject, heading and button label are one line each, and fixed text holds no web or email address (links come only from fields, so an edited template cannot point people elsewhere).
- **Levels:** Nasional and Wilayah (D-568); a mail to a school uses its region's template, else the Nasional one, else the code default. Only templates sent on behalf of one school take a Wilayah version (today the school invitation and the help reply); the others go to a person, not a school, and take Nasional only, so the editor offers no Wilayah context for them and a Wilayah target is refused on propose, apply, restore and package import. The code default is built from the lang keys through `texts.translatorFor`, so a text override still shows until a template version exists. Tim SIGRAK only, with `message_templates.manage` reaching the target; every non-Pemilik change waits for Pemilik (D-561).
- **Versions:** every save is an immutable `template_versions` row; reset clears back to the code default; a template whose code default changed while a request waited fails at apply, as for texts (D-583).
- **Preview:** for a real record the staff member may view, picked in "Pratinjau untuk"; with none, fields show as chips (D-568).
- **Parts:** RS-76 is split into a (message templates and the shared template core), b (document and PDF templates) and c (AI content templates). Part c waits for the content core P5-04, since no AI content template exists yet.
Reason: the smallest rule that reuses the RS-75 text pattern and the change flow, without inventing templates for messages SIGRAK does not send yet.

### D-586 — Document and PDF templates: print frame, letterhead, signers and versions
Accepted · 2026-12-16 · RS-76 part b · owner's choice (interview) · fills gaps in D-564, D-031, D-125, D-283, D-450, `docs/drafts/configuration-model.md` §15, `docs/drafts/admin-panel.md` §14, §16
- **What is a document template:** one shared Typst print frame in code that every SIGRAK PDF uses (paper, font, letterhead on the first content page, signature block, footer with page numbers). SIGRAK generates no document yet, so part b builds the frame and its settings; each document of R5 (P5-04 onwards) adds its own Typst body on top of it. The panel never edits Typst source: an editable part is plain text with `{nama_field}` fields from a whitelist, like a message template (D-585), and values reach Typst only as strings in a JSON data file, never spliced into source.
- **Nasional parts (Tim SIGRAK, `document_templates.manage`):** the frame's footer line and the signature block captions (the place and date line and the "Mengetahui," caption). Nasional only, no Wilayah versions; every non-Pemilik change waits for Pemilik (D-561). The copy checks, the 2,000-character limit, one line per text and no web or email address in fixed text apply as in D-585.
- **School parts (Pengaturan sekolah, tab "Kop dan tanda tangan"):** the letterhead image (D-031: PNG or JPG checked by its content, at least 2,000 px wide, ratio 4:1 to 8:1, at most 2 MB, printed at most 4 cm high; also at most 8,000 px wide, so Typst never decodes a huge image) and the signers: the principal (title, prefilled "Kepala Sekolah" and editable, since no school term for the head exists yet; name; optional NIP of 18 digits) and up to two more signers (title, name, optional NIP). A signer name follows the account-form rule (2 to 150 characters, one line), not the stricter character set of the web baseline, because names carry academic titles with commas. No scanned signature images: documents are signed by hand after printing, so SIGRAK never stores a signature that could be reused. The operator proposes and the principal approves; the principal's own change applies after the summary (`schoolApproval = principal`, D-568). Tim SIGRAK does not edit a school's letterhead or signers. Document templates do not travel in setting packages. The automatic letterhead (D-284) and a teacher's own letterhead stay with P5-04.
- **Print settings:** paper (A4 or F4, default A4) and font (Arial or Times New Roman, default Arial, D-125) become school-level registry settings the operator changes without approval; the margin profiles and duplex of D-283 come with the first document that uses them (P5-04).
- **Storage:** the letterhead image is stored through the storage service under a purpose without personal data on the private disk, under the school's own prefix, read back only by the school's own members and the renderer; a replaced image stays as long as a version names it. Metadata is stripped before it is stored (PNG text, time, EXIF and ICC profile chunks; JPEG APP1–APP13, APP15 and comments), so no location or device data reaches a printed PDF; an image whose EXIF orientation says it is rotated or mirrored is refused (`image_rotated`), so the preview, the stored file and every print show the same pixels. The pixels are stripped, not re-encoded as the web baseline asks, until a server-side image library arrives with P5-04; only the school's own operator and principal can fetch the file, and Typst renders only the pixels. Uploading a letterhead has its own limit of 10 an hour per account. Tim SIGRAK does not see a school's letterhead or signer versions in the console history; the school's own log shows them. The image route serves a letterhead only while a version or an open request names it, or the member's own unsent draft (for the Ringkasan); once a request closes, an image no version names is no longer served and the log shows "Gambar tidak tersedia lagi.". An upload is never deleted when a member replaces a draft (another member's draft may share the file); a daily prune removes letterhead files no version and no open request names once they are more than a day old, past the two-hour draft lifetime. One account runs at most one compile check and one preview at a time (a second gets `compile_busy`), the Ringkasan confirm shares the per-account limit of the text checks, a letterhead file that is gone is refused as `letterhead_missing` on a proposal and closes a request as `failed` at apply, and proposals and applies go ahead of previews in the queue.
- **Compile on save:** every proposal and every apply compiles a sample page (the frame with the draft parts and a sample body, no real pupil data) with the pinned Typst CLI and fonts (D-450), with no package downloads, a 15-second limit and at most two compiles at once per process (one in the `web` role, since one compile with an 8,000 px letterhead peaks near 150 MB); a failed compile refuses the change. Compiles never run inside a database transaction: the page is read in a short transaction and compiled after it, and an apply takes its compile results before its locking transaction (a change applied by another request in that short gap is not compiled again; each part was compiled on its own, so the risk is accepted). A compile waits at most 20 seconds for a slot and is refused at once when eight are waiting; a busy server answers `compile_busy` (try again later), never `compile_failed`, and leaves a request open. The preview is that sample page as a PNG made on the server; the browser compiler (WASM) comes with the first document preview in P5-04. Check and preview share the per-account limit of the text checks.
- **Retention:** the signers' names and NIPs stay in the template versions and the change history for as long as the school's account exists, since a reprint needs the version its document names; they go with the school's data when the account is deleted.
- **Versions in documents:** every save is an immutable `template_versions` row (kind `document`); a generated document stores the version ids of the frame parts, the letterhead and the signers it was made with (`template_stamp`), and a reprint uses those versions, never the current ones. A part still at the code default is stamped with the default's hash; if that default changed since, the reprint uses the current default and the change is logged. The renderer takes such a stamp; the documents of R5 store it.
Reason: the smallest frame that reuses the D-585 template core and the change flow, keeps Typst source out of the panel (no injection path), and leaves document bodies to the slices that build them.

### D-587 — Console shell details: groups, favourites, Persetujuan count and staging bar
Accepted · 2026-12-16 · RS-77 part a · owner's choice (interview) · fills gaps in D-565, D-569, `docs/drafts/admin-panel.md` §2, §3
- **Groups:** the sidebar shows Ringkasan and Persetujuan on top, then Favorit, Sekolah dan pengguna, Konten dan kurikulum, Bantuan, Bisnis (hidden while it has no built page), Pengaturan, Tim dan akses, Sistem. Riwayat versi sits in Pengaturan after the eight settings pages. A stored menu value in the old six-group shape is replaced by the new default as a whole, so no page stays in an old group.
- **Persetujuan:** always on top, never in a group and never a favourite. Its count, in the sidebar and as a button in the top bar, is the number of waiting console usulan: every one for Pemilik, the person's own for other staff; above 99 it shows "99+".
- **Favourites:** at most 12 per person (`display.console_favorites`); reordered by drag and drop in the Favorit group, with "Naikkan" and "Turunkan" in the item's menu for keyboard and phone (RS-84); a pin to a page the person can no longer open, or one behind a switch that is off, is not shown; a failed save puts the list back and says so in the Favorit group.
- **Staging bar:** at the top of every console page, scrolls away with the page, never dismissible; the tab title starts with "[Staging]".
Reason: D-569 and the draft leave these open; each is the smallest rule that keeps the menu predictable.

### D-588 — Console context picker: ids, colours, scope and what a page does outside Nasional
Accepted · 2026-12-16 · RS-77 part b · owner's choice (interview) · fills gaps in D-565, `docs/drafts/admin-panel.md` §4, §5
- **URL:** `?konteks=global`, `wilayah-<id>` or `sekolah-<id>` with the console's own ids, as the template editor already uses; the last five per person are kept (`display.console_contexts`), and a page opened without `?konteks` uses the last one.
- **Scope:** only contexts inside the person's role scopes (D-338); a context outside them is never used and the page falls back to the last valid one, then home: Nasional for staff whose scope reaches every school, else their first region or their school. Staff without an all-schools scope never see Nasional. The picker lists the places in scope whatever the person's powers (a context is a place, not a power; school names and NPSN are public); what a page shows still follows its own power.
- **Colours:** Nasional `--primary` with a globe, Wilayah `--category-4` with a map, Sekolah `--category-5` with a school, on the picker button only, with the level word; no coloured line under the top bar (RS-84 removes it).
- **Outside Nasional:** settings and texts show the effective value and its source for the context, read-only, with "Nilai untuk konteks ini. Ubah di tingkat Nasional."; pages that already write per level (switch targets, the template editor for a Wilayah) keep doing so. Settings and texts must be editable per level: the §7 editor with per-level edits (RS-83, high tier) runs next, before RS-77 part c, and replaces this read-only state.
- **Palette:** a setting opens the page that edits it with `?cari=<key>` (else its history), in the current context; an action opens the page or the Ringkasan, never applies a change.
Reason: the draft proposed these as defaults and the owner confirmed them, except that per-level editing is needed now and the coloured line is dropped.

### D-657 — School pilot: sites, start, claim thresholds and pilot rules
Accepted · 2026-12-15 · RS-66 · owner's choice (interview) · extends D-552, D-600; plan in `docs/drafts/pilot-plan.md`
- **Sites:** eight schools in Kudus: four SD, one MI, two SMP (SMPN 1 Dawe is one) and one MTs. The other schools are coded in the repository, never named; SMPN 1 Dawe is named because D-600 names it.
- **Start:** day 1 is the first school day after every feature the pilot tests is live on production. Kehadiran harian at SMPN 1 Dawe starts as soon as its slice is live, and its results count in the pilot report.
- **Claim thresholds:** the plan's thresholds are adopted now as console settings (D-557), changeable after the baseline: ≥6 of 8 schools remove at least one re-entry of the same data; median active time across roles down 30% with no more revisions; attendance active time of teachers, guru piket and operator down ≥20% until the recap is checked, with results matching observation; ≥80% of present pupils with individual evidence, median recording ≤5 minutes, 0 team results copied as individual; rapor compatibility claimed only for the versions that pass the test. A claim needs a comparator.
- **Evidence pilot:** one class II at one of the SD sites.
- **Attendance trial:** the school's paper record runs during the 2–4 trial weeks as comparator and backup and stops the day the trial passes; no paper record after that (D-600).
- **Face attendance:** may be used in the pilot from the start. The owner arranged parental consent and the privacy and legal documents offline; pupils without consent are not enrolled and QR stays available (D-523).
- **Stop rule:** when a role's active time rises more than 20% over its baseline, the fortnightly Forum (D-439) decides whether that strand is simplified or paused; the other strands and schools go on.
- **Public copy:** pilot schools and teachers are never named or quoted by name, with or without consent; Kudus is not named (D-459).
- **Cost:** free for pilot schools and their teachers for the whole pilot; Tim SIGRAK extends the D-498 free period. Willingness to pay is tested separately afterwards.
- **Observers:** Tim Kurikulum & Riset leads measuring and field notes so the method is the same at every school; Tim Lapangan supports at the sites.
Reason: owner's answers in the RS-66 interview.

### D-669 — Launch values for quotas, caps and prices
Accepted · 2026-12-15 · RS-103 · owner's choice (interview) · fills D-570 *Unset values*; sheet `docs/drafts/owner-review/RS-103-quotas-prices.md`
- **Prices per school year, SMP/MTs (D-524):** SIGRAK Guru Rp120,000; SIGRAK Guru when the school has SIGRAK Sekolah Rp100,000; SIGRAK Sekolah Rp2,000,000. **SIGRAK Pengawas (D-507):** Rp240,000. They are the code defaults of `prices.*`; Pemilik changes them in the console at any time.
- **Chatbot (D-393):** questions per person per month: Guru 100, Sekolah 300, Pengawas 200, trial 20 (`chatbot.quota.per_plan`); monthly cost cap Rp1,000,000 (`chatbot.monthly_budget_cap`), after which the chatbot falls back to quick choices and built-in Q&A until the next month. Answer length and the Gemini thinking budget stay at the provider default until the chatbot is tested.
- **Teacher AI:** `ai.daily_limit_per_key` stays 20 per key per model, re-checked in AI Studio before launch with a row for each active fallback model; `ai.max_active_generations_per_user` 2; `ai.gateway.max_attempts_per_step` 4; `ai.quota.per_teacher_month` and `ai.quota.per_school_month` are built as settings with no cap by default (D-023).
- **Other:** `uploads.request_max_mb` 20; `timetable.kept_drafts` 10.
- **Caps still in code:** the chatbot key cap (10), team keys per provider (10), lessons per day (12) and breaks per day (3) are removed, leaving structural checks only (D-570). Saved table views per person per table (20), evidence links (10) and credited staff (10) per problem report, and good-practice authors (10) become settings with those defaults; a good practice with more authors than the cap is refused with a message instead of being cut silently.
Reason: D-570 left these values for the owner before launch; the owner set them in the RS-103 interview.

### D-589 — Console settings editor: what it lists, where it writes, what it edits
Accepted · 2026-12-16 · RS-83 · default, owner to confirm · fills gaps in D-558, D-565, D-588, `docs/drafts/admin-panel.md` §5, §7
- **Lists:** `/pengaturan` shows every registry entry with a level other than the personal one that the person may view (Pemilik, `settings.view`, or the entry's own staff power), grouped by registry group, searchable by label, key and help. Entries not allowed at the context's level are hidden; "Tampilkan semua" shows them read-only.
- **Writes at the context, exactly:** Nasional writes the national value, a Wilayah the value of that region's own layer (provinsi, kabupaten/kota or kecamatan), a Sekolah that school's value. The posted context is checked against the person's scope and never replaced by a fallback: a malformed or out-of-scope context refuses the whole draft. Every item still goes through the change flow (rights, scope of the entry's power, type, lock; Pemilik's code or Pemilik's approval, D-561).
- **Per field:** "Atur untuk konteks ini" on an inherited value, "Kembalikan ke nilai turunan" on a value set here (removes it, the level above applies), "Kunci untuk tingkat di bawah" for lockable entries at Nasional and Wilayah (never at Sekolah). Edits collect in a sticky bar and go to one Ringkasan perubahan; nothing saves per field. The page offers only what the change flow would accept (the same rule, run as a dry run). Setting an inherited value unchanged fixes it at a Wilayah or Sekolah; at Nasional, an unchanged default is no change. This holds in the console editor only: the school app and package imports keep treating an inherited value as no change (D-575). A field with an open request at this context is read-only until that request ends, except for Pemilik, whose change replaces the open one. Staff set values below a lock held above are refused when drafted, proposed and applied (a lock set while a change waits fails it), with no exemption for package imports or restores; clearing one is allowed. Staff who may view an entry only through its own power see the page read-only (sending needs `settings.view`) and reach it through the palette or links; the console menu shows Pengaturan only with `settings.view`.
- **Edited here:** simple types, choices and lists of them. Secrets and the entries of their own pages (integrations, AI models, public-site and feature entries) show their value and a link to that page; object, map, reference and file values are read-only with a link to their history until a follow-up gives them controls (RS-85). The early-access switch is a feature and links to Sakelar fitur.
- **Texts:** a Sekolah context edits that school's terms (D-581: Tim SIGRAK within scope, waiting for Pemilik); other texts, and every text in a Wilayah context, stay national only, with a note (texts have no region level). The template editor follows the resolved console context.
Reason: the owner wants per-level edits now (D-588); these are the smallest rules that reuse the change flow's levels and checks without a new table.

### D-590 — Texts at a Sekolah context, the template editor's context and the 24-hour time control
Accepted · 2026-12-16 · RS-83 part b · default, owner to confirm · fills gaps in D-581, D-584, D-588, D-589, `docs/drafts/admin-panel.md` §7, §13
- **Which texts a Sekolah edits:** in a Sekolah context Teks dan istilah edits that school's terms for its own level (the same keys as the group Istilah in Pengaturan sekolah, `termKeysForLevel`; all terms when the level is unknown). Every other text shows the text in force and its source, read-only, with "Teks ini hanya diatur di tingkat Nasional."; in a Wilayah context every text is read-only with "Teks tidak punya tingkat Wilayah. Ubah di tingkat Nasional atau di konteks sekolah." A filter "Hanya istilah" narrows the list.
- **Write:** the posted context is checked exactly as in the settings editor (D-589): malformed, out of scope or a Wilayah refuses the item, no fallback. Rights and approval are D-581's (`texts.manage` within scope, Pemilik's approval for anyone else). A term with an open request at the school is read-only until it ends, except for Pemilik. "Kembalikan ke nilai turunan" clears the school's term; the copy names what applies after it (Nasional, Profil Jenjang or Bawaan SIGRAK).
- **Preview:** a school term edited in the console has no "Lihat di layar asli" (staff hold no school account, D-583); the editor's checks and placeholders still run. Scheduling works as at Nasional.
- **Template editor:** it reads the resolved console context (scope-checked, with the usual fallback) instead of parsing `konteks` itself. A Wilayah context opens that region's editor for a regional template; a Sekolah context opens the editor of the level whose version applies to that school (its nearest Wilayah holding one, else Nasional), with "Templat tidak punya tingkat Sekolah. Yang berlaku untuk sekolah ini diatur di <tingkat>." and editing there as that level's rights allow; a template sent to a person and the print frame stay Nasional only. A write still names its exact target and goes through the change flow.
- **Time of day:** settings of type time are edited in a 24-hour text field "HH.MM" (Indonesian format, `07.30`), which also takes `07:30`, instead of the browser's time input, which shows AM/PM on some systems.
Reason: the smallest rules that give the console the per-level texts D-589 promised, reuse the school's own term list and the change flow, and close the template editor's own unchecked context parsing.

### D-591 — Console resource pages, activity log and Riwayat versi: tabs, versions and restore
Accepted · 2026-12-17 · RS-77 part c · owner's choice · fills gaps in D-565, D-560, `docs/drafts/admin-panel.md` §6, §10
- **Tabs:** Sekolah has Ringkasan, Pengaturan, Aktivitas and Riwayat versi; a staff member Ringkasan, Aktivitas and Riwayat versi (scope versions); a help request Ringkasan and Aktivitas. A tab the person may not open is left out; an unknown `?tab=` opens Ringkasan.
- **Pengaturan tab:** read-only: the entries a school can hold with their value and source in that school's context (as the §7 editor, D-589, shows them), and "Ubah di Pengaturan" opening `/pengaturan?konteks=sekolah-<id>`, so settings are changed in one place only (owner, 2026-12-17).
- **A version** is one change request's rows for the resource (a row without a request is its own version), numbered oldest first; waiting and scheduled requests show as "Belum berlaku". "Pulihkan versi ini" puts that version's values back through the Ringkasan; "Pulihkan" in the log undoes that one change: it restores the key's previous version at the same target, and is offered only while that change is still the newest at its target and a previous version exists (not when the old value was inherited or the default), so a later change is never overwritten unseen. Version numbers stay stable on long histories. Secrets are never shown or restored.
- **Who sees it:** the Pengaturan tab follows `/pengaturan` (D-589): `mayOpenSettingsEditor` and the console context, which use the union of the person's role scopes; it is read-only and every write is checked per power in the change flow. Riwayat versi checks scope per power. The log names a school approver only to staff whose scope covers that school; others see "Kepala sekolah".
- **Central log:** stays the staff activity log, with filters for school, type and context (the level of a setting change) and saved views.
- **Tier:** part c is high tier (owner, 2026-12-17): restore and secret masking need the `security` review as well as `qa`.
Reason: the draft leaves these open; restore reuses the RS-73 routes and the Pengaturan tab stays read-only, so part c adds no new write path, but restore and secrets make it high tier.

### D-592 — Persetujuan inbox: types, changed values, bulk results and Darurat email
Accepted · 2026-12-17 · RS-77 part d · owner confirmed the default · fills gaps in D-561, D-568, D-569, `docs/drafts/admin-panel.md` §8, §9
- **Changed values:** an usulan whose current value changed after it was sent is never closed by approving it: it stays waiting and shows "Saat diusulkan", "Sekarang" and "Usulan". "Setujui dengan nilai sekarang berubah" approves it over the value Pemilik saw (the request is rebased to that version in the same locked write); if the value changed again meanwhile, it stays waiting and shows the new comparison. A changed usulan is never approved through the bulk bar: it comes back as a failed row with the reason, and the server refuses a changed-value approval sent with more than one usulan. An usulan whose value changed also blocks a new usulan on the same key (`already_open`) until Pemilik decides. When a value changed and a default changed too, it comes back as changed rather than closed. Other reasons an usulan can no longer apply (a changed default, scope or registry rule) keep closing it as before.
- **Bulk:** one code for an approval batch, one reason for a rejection batch; results come back per row, failed rows stay selected with their reason.
- **Rejection reason:** required in the console too (D-568), 1–500 characters.
- **Types:** Pengaturan, Sakelar fitur, Teks, Templat, Peran (role powers and staff scopes), Paket, Usulan wilayah, and "Beberapa jenis" for an usulan with items of several kinds. Context: Nasional, the Wilayah or Sekolah name, or "Beberapa konteks".
- **Darurat:** an urgent usulan is pinned on top of Menunggu and emails every active Pemilik account once, with the type, the proposer's role and a link to the usulan; never a value or a secret. An urgent usulan on the same subject (same keys or switch) that the same proposer sent earlier in the last 15 minutes, withdrawn ones included, holds the new email back: the usulan is still pinned and the hold is logged. A send-withdraw loop cannot flood the inbox, and an emergency on another subject still emails. After 3 urgent usulan from one proposer in 15 minutes (held and withdrawn ones included), further ones send no email; they stay pinned and the hold is logged.
- **Batalkan jadwal:** Pemilik or the proposer cancels a scheduled change through the existing withdraw route after a confirmation dialog, with no code: the current values stay.
- **Usulan saya:** every console usulan of the person, newest first, at most 50; Selesai shows the last 50 decided.
- **Phone:** a detail page `/persetujuan/<id>`; desktop opens the same in a side sheet (`?usulan=<id>`); a direct link, such as the Darurat email, opens the full page on desktop too.
- **Tier:** part d is high (approval write and email).
Reason: the draft leaves these open; closing a changed usulan on approve lost the proposal, and a Pemilik approving on the phone needs per-row results and a pinned emergency.

### D-593 — Pengaturan sekolah on the console editor pattern
Accepted · 2026-12-17 · RS-77 part e · owner confirmed the default · fills gaps in D-558, D-562, D-565, `docs/drafts/admin-panel.md` §16–§18
- **Editor:** the Pengaturan tab uses the §7 pattern of the console: search, group and source filters, "Hanya yang diubah", groups in a left list on a laptop and an accordion on a phone, and a sticky bar that collects every edit into one draft (1–50 items) sent to the existing Ringkasan of Pengaturan sekolah. The operator's important changes still wait for the principal; nothing saves per field. Istilah stays one term at a time in a dialog; saving a term joins the setting edits already collected into the same draft (the dialog says so).
- **Persetujuan:** the school principal decides one request at a time; bulk approve and reject stay in the console (D-592).
- **Tabs:** Pengaturan, Kop dan tanda tangan, Persetujuan (the principal only) and Log pengaturan show on all four pages; on a phone the row scrolls sideways.
- **Count:** the principal sees the number of changes waiting for them on the Persetujuan tab and the app menu item; the bell stays as D-505.
- **Rejection note:** stays optional for the principal (the console requires one, D-592); the form asks for it with a hint so the operator knows why. A school rejection keeps its route and checks.
- **No code for the principal:** approving needs no authenticator code (D-343 asks it only of Pemilik and Admin).
- **Log:** Tim SIGRAK changes show as "Tim SIGRAK" with the role, never a name (D-568); support session rows never show (D-341).
- **Tier:** part e is medium: no new write path and no change to who may change what.
Reason: the school pages were built before the console editor and still edit one field at a time in a dialog; school staff use phones and expect the same pattern as the console.

### D-594 — Console follow-ups: schools' scheduled changes, Usulan saya, the Persetujuan gate and a gone scope
Accepted · 2026-12-17 · RS-88 · owner confirmed the default · fills gaps in D-573, D-588, D-592, `docs/drafts/admin-panel.md` §5, §9
- **Schools' scheduled changes:** Pemilik sees the schools' scheduled changes on the Terjadwal tab of Persetujuan, with a "Sumber" filter (Semua, Konsol, Sekolah) and a "Sekolah" chip naming the school; "Batalkan jadwal" cancels one through the existing withdraw route and the cancel is logged (D-573). School rows never join a bulk selection. Other staff do not see them. Pemilik sees the school's reason and item values, as for any usulan, without a support session (D-341, D-573); viewing is not logged, the cancel is.
- **Usulan saya:** lists only changes that waited or wait for a decision; a change that took effect directly (Pemilik's own, or staff with the approval switch off) stays in Selesai and the logs. This holds for every staff member. Older rows written before RS-88 carry no direct flag: Pemilik's are recognised because the decision came at the moment of the request, while a staff member's older direct changes may still show until they drop out of the newest 50; no data migration.
- **Persetujuan gate:** one server value decides whether a staff member may open Persetujuan (Pemilik, or any of the powers that may look at it); the menu, the header, the palette and the inline "Buka Persetujuan" links all follow it. Without it no item or link shows, and the inline text reads "Menunggu persetujuan Pemilik".
- **Gone or empty scope:** staff whose region or school scope no longer exists, or was never set, get a notice where the context picker would be and an empty state on the context pages, never the Nasional values: "Wilayah atau sekolah dalam cakupan Anda sudah tidak ada. Minta Admin atau Pemilik memperbarui cakupan Anda." The rest of the console keeps working.
- **Darurat mail:** decided from the stored `urgent` flag; the mail lock waits at most 5 seconds. A proposal that cannot get it in time is refused with a plain "try again" message, and a mail that cannot get it is logged and not sent (the usulan stays pinned, D-592).
- **Tier:** high (a write path, email and access checks).
Reason: RS-77 left these gaps; each needs one safe rule, and the owner can change any of them later.

### D-677 — Staff password reset from the server
Accepted · 2026-12-18 · RS-123 · owner's choice (conversation 2026-12-18) · refines D-343, D-482
- **Command:** `node ace staff:reset-password --email <email>`, run on the server by the owner, like `staff:reset-2fa`. It is the way back for a Pemilik who forgot the password while no other Pemilik can sign in (`staff:create-owner` refuses while an active owner exists, and only an owner may send an owner's set-password link).
- **What it does:** issues a new set-password link the same way the console's resend does (earlier links stop working) and mails it to the account. When mail fails it prints the link once, with its expiry, so the owner can pass it on.
- **Refuses:** unknown emails and disabled accounts, changing nothing.
- **Audit:** logged with no staff member as actor, like `staff:reset-2fa`; the link and its token never go into logs or the audit entry.
- **Tier:** high (sign-in and access recovery).
Reason: server access already proves the owner's control, and a mailed or once-printed link keeps the password itself out of the terminal.

### D-678 — A password set through a link ends the account's other sessions
Accepted · 2026-12-18 · RS-125 · owner's choice (interview 2026-12-18) · refines D-343, D-482, D-677
- When a staff member sets a password through a set-password link (an invitation, the console's resend, or `staff:reset-password`), every open session of that account ends, as a 2FA reset already does (D-482). The link page opens only for signed-out visitors, so no session of the account survives; the person signs in with the new password, as before. The change is logged as `staff.password_set`, without the link or its token.
- **Tier:** high (sign-in and sessions).
Reason: a link is used when the old password is lost or may be known to someone else; ending the other sessions closes any session opened with it.

### D-679 — The terms page states the Game kelas trial length in each published version
Accepted · 2026-12-18 · RS-111 · owner's choice (interview 2026-12-18) · refines D-651, D-159
- The Syarat Penggunaan text is versioned and edited by staff in the console. Its Game kelas trial length (`[lama uji coba Game kelas]` in the draft, §5.2) is written into each version when it is published, from the console setting `trial.game_kelas_teacher_days`; the app does not fill it when the page is shown.
- When the setting changes, staff publish a new version of the terms. `/harga`, `/harga/hitung` and `/untuk-guru` read the setting directly (RS-111).
Reason: a published legal version stays exactly as it was agreed to.

### D-688 — Username accounts, WhatsApp invitation links and password recovery
Accepted · 2026-12-19 · RS-92 · owner's choice (interview 2026-12-19) · refines D-611, D-182, D-183
- **Usernames:** unique across SIGRAK, so the one sign-in page keeps a single field (email or username). The app suggests a username from the person's name; it can be changed.
- **Username with an initial password:** the operator enters the name, the username and, optionally, an email. The app makes a random, easy-to-read initial password, shown once to the operator to copy or print; the operator never types one. It must be changed at the first sign-in (D-611).
- **WhatsApp invitation link:** the operator enters the name and WhatsApp number and sends the link from their own WhatsApp (`wa.me`, as D-608). Opening the link, the person picks a username (suggested, editable) and sets their own password.
- **Email on username accounts:** optional; the person can then sign in with either.
- **Forgotten passwords:** a person with a confirmed email can use "Lupa kata sandi". The operator can also reset a teacher account whose every active membership is in the school and holds no principal or operator role, with or without an email, with a new initial password or a new WhatsApp link. Tim SIGRAK resets any school account from the console (principals and operators included), with the same two results. Every reset ends the account's sessions, is logged, is shown to the principal as D-693 sets, and sends a notice (who reset it and when) to the account's confirmed email when there is one (owner's choice, interview 2026-12-19, after the security review).
- **Console:** Tim SIGRAK creates the first principal and operator accounts with the same three ways; the school's allowed-ways setting applies there too.
- **WhatsApp numbers kept briefly (UU PDP):** an invitation's number is cleared when the link is used and the row is deleted when it is cancelled; a WhatsApp invitation that is never used is deleted 7 days after it expires. The period is a global setting only Pemilik changes (owner's choice, interview 2026-12-19, after the security review).
Reason: teachers without email can still get an account, and no one types or shares a fixed password.

### D-682 — Guru piket, Wakil kepala and Guru BK are fixed roles the operator gives
Accepted · 2026-12-19 · RS-92 · owner's choice (interview 2026-12-19) · refines D-610, D-522, D-182
- Guru piket is a fixed role, not tied to a duty day: the operator gives it to every teacher on the duty rota. A daily duty schedule may come later as its own task.
- The operator gives and removes the Guru piket, Wakil kepala and Guru BK roles for teachers who already have an account; each change is logged and the principal is notified (D-691). While the active base role is teacher, an account's rights are that role's together with its added roles' (D-690).
Reason: schools rotate duty often, so a fixed role keeps the first release simple, and the operator already manages teacher accounts.

### D-686 — Pupil import: matching, class placement, preview, empty cells
Accepted · 2026-12-19 · RS-91 · owner's choice (interview 2026-12-19) · refines D-614, D-150
- **Same pupil:** a row updates an existing pupil when its NISN matches; without an NISN match, when its NIS matches; without either, when the name (ignoring letter case and extra spaces) and the birth date both match. Otherwise the row adds a new pupil. A row whose keys point at two different pupils, or whose name and birth date match more than one pupil, is refused with its reason. NIS is unique within a school.
- **Class:** the "Kelas" column places a pupil in a class of the current school year only when the pupil has no class in that year yet. Moving class goes through the pupil page or the D-304 draft, never through the import; a different class in the file is reported and left alone.
- **Wrong rows:** the operator first sees a preview: how many rows add, how many update, and each wrong row with its reason. *Simpan* then saves the correct rows and skips the wrong ones.
- **Empty cells:** an empty cell leaves the stored value unchanged; clearing a value is done on the pupil page.
Reason: schools import repeatedly from their own sheets; a typo must not move or wipe pupils, and a few wrong rows must not hold up the rest.

### D-690 — School roles as membership rows, a school power matrix and availability per level
Accepted · 2026-12-19 · RS-92 part b · owner's choice (interview 2026-12-19) for the rules; the developer's design (`docs/drafts/school-role-powers.md`) for the storage · refines D-610, D-682, D-522, D-559
- **Roles:** Guru piket, Wakil kepala and Guru BK are added roles, one `school_memberships` row each, given only to an account with an active Guru membership in the same school and ended with it. They are not choices in the role switch: principal, operator and teacher stay base roles picked through the switch, with no merged view. Wali kelas comes from the homeroom assignment and is never stored. A request's rights are its active base role's; while that role is teacher, the account's added roles and Wali kelas in that school join it.
- **Matrix:** school powers are a catalogue in code; each cell holds a scope (none, counts, today, own class, all within the backdating limit, all dates), with the defaults of `docs/drafts/attendance-design.md` §11.1. Wakil kepala gets §11.1 only. A school changes a cell through the change flow: the operator proposes, the principal approves. Only changed cells are stored; every other cell follows the code default. A check needs the power's feature switch on and one of the request's roles with a scope that covers the target.
- **Locked in code:** the principal and operator columns, giving roles and managing accounts, and access to counselling content (only the responsible Guru BK and the principal, D-522). No matrix edit changes them. A national default matrix that Tim SIGRAK edits comes later as its own task.
- **Availability per level:** every Profil Jenjang (SD, MI, SMP, MTs) lists the three added roles with a default availability. SMP and MTs turn all three on. SD and MI turn on only Guru piket; Wakil kepala and Guru BK are listed but off. Each added role's availability is a feature switch (D-559), so Tim SIGRAK can turn it on for one school, several schools or a whole level, and the role then works in full. A role whose switch is off cannot be given; existing holders keep their rows, but the role grants nothing while it is off. Adding the role lists to the signed SD and MI profiles is a small edit under this decision, with no new data review.
Reason: one row per role reuses the membership history, row-level security and the change flow; untouched cells keep following the code default while most powers ship before their screens; SD and MI schools rarely have a Wakil kepala or Guru BK, but some do.

### D-691 — Giving school roles: log, principal's notice and limits
Accepted · 2026-12-19 · RS-92 part b · owner's choice (interview 2026-12-19) · refines D-682, D-182, D-688
- Giving or removing Guru piket, Wakil kepala or Guru BK writes a log row the school can read and an entry in the staff audit log.
- The principal is notified on Persetujuan only: a "Perubahan peran dan kata sandi" list, counted in the header badge until read. No email for role changes.
- The operator cannot give an added role to themselves; Tim SIGRAK gives it from the console at the school's request.
- An operator's password reset of a Guru BK account stays allowed: the principal sees it on Persetujuan like every other reset (D-693), and the Guru BK's confirmed email gets the usual reset notice (D-688).
Reason: a log and a notice keep role changes visible without new mail; refusing self-grants stops anyone raising their own rights.

### D-693 — The principal sees password resets; role changes and resets are kept 30 days
Accepted · 2026-12-24 · RS-92 part b2 · owner's choice (conversation 2026-12-24) for the first three rules; the developer's design for the storage · refines D-691, D-688
- **Every operator reset:** the principal sees each password reset the operator does, for any account and with either result (initial password or WhatsApp link), in the same Persetujuan list as the role changes, counted in the header badge until read.
- **Console resets of a Guru BK:** when Tim SIGRAK resets an account that holds or once held Guru BK, the principal of each school where it did sees the reset, shown as "Tim SIGRAK", never by name (D-568).
- **Kept 30 days:** a row of `school_role_events` (role changes and resets) is deleted 30 days after it was written, read or unread, by a daily job.
- **Content:** a row says who, what and when; it never holds the password, the link or the WhatsApp number. Operator and principal read the same rows on Log pengaturan, which never shows whether the principal has read them.
- **Deleting (developer's design):** neither the app role nor the staff role may delete these rows. The job calls one database function that takes no arguments and deletes only rows older than 30 days. The period is therefore fixed in the database, not a panel setting: a setting would let anyone who can change it empty the log early.
Reason: an account can be reset before it receives a role with access to pupil data, so listing only Guru BK resets left a gap; a short, fixed period keeps personal data no longer than the principal needs it (UU PDP).

### D-695 — Pupil drafts now: entering, leaving, moving class and "Salah input"; the principal sets them
Accepted · 2026-12-26 · RS-91 part c1 · owner's choice (interview 2026-12-26) · refines D-304, D-614
- **Kinds now:** entering (also a pupil who left before), leaving, and moving class. Naik, tinggal and lulus stay with P5-08; the letters of mutasi stay with P5-09. Both use the same draft table.
- **Who:** the operator makes, edits, submits and deletes a draft; the principal presses *Tetapkan* or returns the draft with a note, and the operator then corrects and submits it again or deletes it. Two people are always involved: an account that submitted a draft cannot set it, also after switching role. A school where one account holds both roles needs a second operator account.
- **An entry that has not started** (a pupil set to enter on a later day who does not come) is cancelled with a leaving draft too; the older history stays. The Excel import (D-687) gives such a pupil no class (`left_school`), and neither one whose approved entry starts later.
- **"Salah input"** on the pupil page is such a draft too and waits for the principal.
- **A new pupil** is imported first without a class, then gets an entering draft. A form for one new pupil, and correcting or clearing the fields other than NISN and NIS (D-686), come with RS-91 part c2.
Reason: one rule for every change that moves a pupil on or off the rolls, checked by a second person.

### D-696 — Retention of pupil data and of its change log; permanent deletion
Accepted · 2026-12-26 · RS-91 part c1 · owner's choice (interview 2026-12-26) · UU PDP, keeps D-318
- **Left pupils** are kept 5 years from their last day, a setting per school. After that the pupil appears under "Boleh dihapus"; nothing is deleted by itself, so the floors of D-318 (graduation data, Buku Induk) hold.
- **Earlier deletion** is allowed for a pupil whose enrolments were all cancelled as "Salah input", a pupil who left and whose parent asks for it, and a pupil who never had a class. A parent's request does not cover a pupil who ever graduated, also after entering again: that record waits for the retention period.
- **Who:** the operator proposes with one of these reasons, the principal approves; the two are different accounts (D-695).
- **Change log:** a `student_data_logs` row is deleted 2 years after it was written, by a daily job, and earlier with the pupil's record. The period is a global setting, never below 1 year. The row that records a deletion holds no personal data and stays.
Reason: UU PDP asks for a stated period, while a person, not a timer, decides over school records; the log holds old values of sensitive fields, so it lives shorter than the record.
