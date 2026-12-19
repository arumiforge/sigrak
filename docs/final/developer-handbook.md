# SIGRAK Developer Handbook

- **Status:** final (owner request 2026-11-09, D-361)
- **Last updated:** 2026-12-18 (RS-132: §9.4 all server alerts go to Slack, D-426); 2026-12-17 (RS-88: §4.10 the Persetujuan gate, schools' scheduled changes on Terjadwal, Usulan saya and a gone or empty scope, §5.9 the approvals gate, the context scope, batched current values and the Darurat mail lock, D-594, confirmed by the owner); 2026-12-17 (RS-77: §4.10 the console structure, resource pages, logs and the Persetujuan inbox, §5.9 the console building blocks and Pengaturan sekolah on the editor pattern, D-587, D-591…D-593); 2026-12-16 (RS-83: §4.10 the settings editor and per-level edits in the console context, §5.9 school terms in a Sekolah context and the template editor's context, D-588…D-590); 2026-12-15 (RS-76 part b: §5.5 the Typst compile service, §5.9 document templates as built, §8.5 the print frame, D-586); 2026-12-15 (RS-76 part a: §5.9 gains message templates as built, §8.1 how mail takes them, D-585); 2026-12-15 (RS-75: §5.9 gains texts and terms as built, §8.1 and §8.5 how overrides reach pages, mail and PDFs, D-581…D-584); 2026-12-14 (RS-74: §5.9 gains feature switches, the power matrix and staff scopes as built, D-576…D-580); 2026-12-14 (RS-73: §5.9 brought to the built configuration core, D-570…D-575); 2026-12-13 (RS-60: removed IDs and old-stack wording, build status moved to the feature inventory, D-546); 2026-12-13 (configuration first and editable staff powers, D-314, D-338, D-557, D-561; Game kelas summary is session information, never evidence, D-172 and D-532; third-party ideas, D-550); 2026-11-30 (libraries per D-503, studio files per D-494, interaction patterns linked); 2026-11-29 (RS-26: look is modern minimal with system blue, D-495); 2026-11-28 (D-452: CP per element, KKA, kepanduan, AN for MI; earlier: shadcn/studio Pro and Hugeicons Pro styles, D-434; R0-03: old stack removed, new stack D-388…D-409; Bahasa Inggris transition D-410)
- **Audience:** every new developer or agent who joins SIGRAK, before they read any other document. The Indonesian PDF of this handbook, `docs/pdf/developer-handbook.pdf`, is the one complete reading for a new developer (D-361).
- **Indonesian PDF:** [`docs/pdf/developer-handbook.pdf`](../pdf/developer-handbook.pdf), translated in [`docs/pdf/src/developer-handbook.md`](../pdf/src/developer-handbook.md)

## How to read this handbook

This handbook tells the whole SIGRAK story in one place: what the product is, who uses it, which national rules it stands on, how a school year flows through the app from the first invitation to the last report card, how the code is put together, how AI is kept safe, how exports and the server work, and how the team and its agents work. It is a narrative. It does **not** replace the detailed documents. Each chapter ends with, or points to, the detailed doc and the decision IDs (`D-NNN` in the decision log; [`docs/agent/DECISIONS.md`](../agent/DECISIONS.md) says which area file holds each) that hold the exact rules.

This handbook describes the product rules. The real state of each feature (implementation, verification, requirement) is in the [feature inventory](../agent/feature-inventory.md) (D-546). **Later** (*Nanti*) marks a feature accepted for the future or shown as "upcoming"; it is not part of v1.

Some rules to keep in mind while reading:

- **Later decisions win.** The final docs in `docs/final/` were approved on 2026-10-31 and updated in places since. Many decisions after that date (D-203 onward, and especially D-253…D-367) are not yet applied to every final doc. Where a final doc and a later decision differ, this handbook follows the later decision and says so. The list of known differences is in [chapter 12](#12-decision-map).
- **Nothing here is new.** This handbook only retells what the final docs, the accepted drafts, the decisions, and the code already say. If something is not in those sources, it is not in SIGRAK.
- **Names.** The owner's previous product is always called "the legacy app" in English and "aplikasi lama" in Indonesian (D-360).
- **Research.** Before you research a regulation, a study, or a vendor, read [`docs/final/research-digest.md`](research-digest.md) first, and add what you find to it afterwards (D-362).

Contents:

1. What SIGRAK is and its position
2. Users, roles, and access
3. The policy foundation
4. The end-to-end flow
5. Architecture
6. Data model tour
7. AI layer and child data protection
8. Exports, localization, and UI writing
9. Infrastructure and operations
10. How we work
11. Roadmap
12. Decision map
13. Glossary
14. Where to read more

## 1. What SIGRAK is and its position

### 1.1 The product in one paragraph

SIGRAK (a working name, D-009, D-069; the PDKI trademark check is handled outside the repository, D-446) is a web app for teachers and school leaders in Indonesian primary schools: **SD** (Sekolah Dasar, under the Ministry of Primary and Secondary Education, Kemendikdasmen) and **MI** (Madrasah Ibtidaiyah, under the Ministry of Religious Affairs, Kemenag), grades 1–6. It does three jobs, and all three are part of v1 (D-009, D-026):

1. **AI-assisted teaching content.** Teachers make lesson plans (RPM), question banks (Bank Soal), worksheets (LKPD), classroom games (Quiz Battle, growing into Game kelas), and TKA practice packages. They choose a template and answer pedagogical questions. They never write a prompt (D-024).
2. **School administration.** Attendance, the teaching journal, student notes, assessment and report cards, class data, and portals for the principal, the school operator, and the supervisor (pengawas). Most of these features come from the legacy app, rebuilt on a new stack with a new data model (D-020).
3. **A TKA practice exam (CBT).** A computer-based practice exam for grade 6 that works like the national Tes Kemampuan Akademik. Students take it on a separate exam site with a one-session exam card and a proctor token (D-026, D-027, D-089).

### 1.2 Who pays

Only teachers and schools pay. Students and parents never pay and never see a price (D-157). Prices are per academic year (July–June):

| Plan | For | Price per year |
|---|---|---|
| Uji coba (trial) | One teacher, every feature, for a trial length set in the console, 30 days by default (`trial.default_days`; D-459, D-570, D-651) | Free |
| Sigrak Guru | One teacher, all teacher features | Rp60.000, or Rp50.000 when the school has Sigrak Sekolah |
| Sigrak Sekolah | Two accounts (principal, operator) with their portals | Rp100.000 |
| Add-on | One extra feature for a school with Sigrak Sekolah | Rp50.000 each |
| Sigrak Binaan | Supervisor portal; not sold, opens free once 5 or more supervised schools have Sigrak Sekolah | Free |

After the trial, an unpaid account can only view and download its data. There is no permanent free plan and no watermark (D-157, XP-13). The starting add-ons are Simulasi TKA, Buku Induk and Dapodik sync, Keuangan and Inventaris kelas, Buku Sekolah, Game kelas, and Rapor (D-158). The Buku Induk add-on, with file-based Dapodik sync and KGB and kepangkatan history, is in v1 and is built in R5 right after the pupil data task RS-91, on the design in [`buku-induk-dapodik.md`](../drafts/buku-induk-dapodik.md). Homeroom teachers may view their own pupils' Buku Induk pages read-only, without NIK. SIGRAK uses its own Buku Induk layout (D-654). A teacher may try Game kelas once, even without the school add-on (D-159); the trial length is a console setting, 7 days by default (D-651). Which features are core and which are add-ons is **not fixed in code**: Tim SIGRAK sets the mapping per feature in the internal console, and the D-158 list is only the starting configuration (D-211).

Three business rules matter to developers:

- **AI is never a SIGRAK cost.** Each teacher brings their own Gemini free-tier keys (D-012, D-023).
- **School subscriptions are paid from funds other than BOS** (the national school operating grant). Sales material never presents BOS as a payment source (D-025).
- **Payment is manual.** A school or teacher pays outside the app, for example by bank transfer. Penjualan (sales) records the claim and Keuangan (finance), or the owner while nobody holds that role, confirms it in the console. There is no payment gateway in v1 (D-091, D-340).

### 1.3 Principles

The product concept lists seven principles in priority order ([`product-concept.md`](product-concept.md#positioning-and-principles)):

1. Teachers answer questions they understand pedagogically, never prompts.
2. Developers build the structure; AI fills the content.
3. The teacher stays the author. Every AI result is editable, and any one section can be revised alone.
4. Data the system already has is never asked for again (class and subject from the timetable, JP and dates from the curriculum and calendar).
5. It works on a cheap phone with weak signal where it matters (Di Kelas offline, offline game files).
6. School data belongs to the school; AI keys and AI usage belong to the teacher. Student personal data never goes to the AI.
7. Only build what Gemini alone cannot give: structure, curriculum data, school formats, or classroom delivery.

The brand line is "Alur kerja guru, dari kelas sampai laporan." and the promise is "Administrasi lahir dari mengajar, bukan dari formulir." (D-527). The values are Cekatan, Jelas, Bisa diandalkan, Membumi, and Menghormati guru.

### 1.4 The position: *Berpijak pada kebijakan, leluasa berinovasi*

On 2026-11-09 the owner fixed SIGRAK's position as *Berpijak pada kebijakan, leluasa berinovasi* ("grounded in policy, free to innovate", D-352):

- **National standards fix the *what* and the limits:** graduate outcomes, learning outcomes (CP), the learning load (JP), the minimum content of a lesson plan and a report card, and child protection.
- **The school and the teacher choose the *how*:** the school curriculum (KSP), TP and ATP, KKTP, methods, media, instruments, themes, and schedule.
- **SIGRAK gives them tools** for new ways of learning, and every innovation can show which national element it serves.

The research behind this (P4-21) found that the 2025–2026 rules lock outcomes, structure, and reporting, but not methods. Standar Proses (Permendikdasmen 1/2026) only sets the *minimum content* of a planning document, and the ATP and lesson-plan templates in the official guides are explicitly examples. So following national policy closely does not narrow innovation; it shows where the walls are. [Chapter 3](#3-the-policy-foundation) explains how this becomes code.

### 1.5 What SIGRAK is not

- **Not a general AI chat or "make anything" generator.** There is no free generator and no "Buat bebas" (D-024). A teacher can already get that from Gemini.
- **Not a student app.** Students are records, never users. There are no student accounts, no parent accounts, and no public pages or share links (D-010). The only student-facing surface is the TKA exam site, with session-scoped cards (D-027).
- **Not an AI that reads children.** No student personal data goes to an AI provider, and the AI never reads children's handwriting or voice in v1 (D-023, D-347).
- **Not a finance or BOS system.** BOS and RKAS reports belong to the government apps (ARKAS, e-RKAM) and are out of scope (D-219, D-328).
- **Not a presentation tool.** There is no slide feature ("Bahan Tayang" was dropped, D-033).
- **Not an official exam.** Simulasi TKA is a practice simulation; its scores are estimates (D-089).
- **Not a copy of the legacy app.** Several legacy features are deliberately not carried over: the free generator and Bahan Tayang, SMP–SMA levels, a mandatory AI key at activation, default passwords, browser-screenshot PDFs, the 15-minute idle logout, exam mode, public verification pages, and the old terms *siswa*, *P5*, *taraf serap*, and *teguran* (D-322).
- **Not SMP/MTs yet.** Grades 7–12 stay hidden until their curriculum data exists (D-018).

Market: SD/MI anywhere in Indonesia (D-018). Kudus is the pilot and supplies the defaults; the first region data covers Kudus, Jepara, and Pati in Jawa Tengah (D-170, D-257, D-323).

Read more: [`product-concept.md`](product-concept.md), [`docs/drafts/policy-innovation-layers.md`](../drafts/policy-innovation-layers.md) §1, D-009, D-024, D-025, D-157…D-159, D-211, D-322, D-352, D-459, D-527.

## 2. Users, roles, and access

### 2.1 School roles

School users are people in a school. They sign in to the school app at `app.sigrak.com`. A user has **no role column**: roles come from memberships (`school_memberships`), so one person can be teacher and operator at the same time, or principal at one school and teacher at another (D-010, data model).

| Role | Who | Main jobs |
|---|---|---|
| Guru kelas (wali kelas) | Homeroom teacher of one class | Class subjects, content, daily attendance, journal, assessment, rapor, class data |
| Guru mapel | Teacher of one special subject across classes | Content reused across classes, journal, notes, and assessment for their subject |
| Kepala sekolah | Principal | Completeness, validation, supervision, school programmes, print settings, subscription |
| Operator sekolah | School administrative staff | Academic year, classes, inviting teachers, timetable, calendar, school profile |
| Pengawas / korwil | Supervisor of several schools | Read-only view of supervised schools, final curriculum validation, supervision reports |

Teaching defaults (D-032, D-228): in SD, PJOK, Muatan Lokal (Bahasa Jawa), Bahasa Inggris, and the Pendidikan Agama subjects go to a guru mapel; every other subject goes to the homeroom teacher. In MI, the Kemenag subjects (Al-Qur'an Hadis, Akidah Akhlak, Fikih, SKI) and Bahasa Arab also default to a guru mapel. The operator can reassign any subject of any class. A guru pendamping khusus (GPK) is **not** a role; it is a teacher assigned to certain students (D-348). A principal, operator, or supervisor who also teaches keeps the teacher menus and switches to their portal with the role switch.

The supervisor is a special case. A pengawas has **no school membership**. Their reach comes from `supervisor_assignments`, read by `user_id` across schools and not scoped to a "current school" (D-122, D-168). They see school-level totals and never student-level rows (D-224, D-350). Supervisor accounts are created with the supervisor portal in P5-09 (D-184); in the designed flow a pengawas requests a school as *sekolah binaan*, Tim SIGRAK approves in the console, and the principal is notified (D-309).

### 2.2 Students, exam participants, and parents

- **Students (murid) are records.** A student has a name, NISN, gender, birth date, religion, enrollments, attendance, notes, and scores, all managed by teachers. Students never log in to the app (D-010). The UI calls them *murid*, following Permendikdasmen 1/2026 (D-210).
- **Exam participants are not a role.** For a TKA practice session, each student gets a session-scoped exam card (username and password) and needs the proctor's rotating token. The credentials stop working when the session closes, and the participant lives in `exam_participants`, not in `users` (D-027).
- **Parents have no account.** Teachers send prepared messages through their own WhatsApp with a plain `wa.me` link (D-215). A parent portal is shown only as "upcoming" (D-220).
- A **student session for interactive LKPD** is planned later, session-scoped like the exam site (D-331). It is not in v1.

### 2.3 Internal staff (Tim SIGRAK)

Staff use a separate console at `admin.sigrak.com` (rebuilt on the new stack in phase R2), with their own table (`staff_users`), their own guard (`staff`), and Cloudflare Access in front. A school account can never become staff (D-010, D-048, D-088).

- **Before the twelve roles existed:** three staff roles, `admin` (all powers), `support` (read-mostly), and `content` (no console powers) (D-470). A command-line task makes the first admin on a server.
- **Staff roles:** twelve roles, all active from the start (D-339): Pemilik (`owner`), Admin (`admin`), Validator (`validator`, Tim Validasi SIGRAK), Penyusun Konten (`content`), Kurator Kurikulum (`curriculum`), Support (`support`), Pemasaran (`marketing`), Penjualan (`sales`), Koordinator Wilayah (`regional_lead`), Keuangan (`finance`), Teknis (`engineer`), and Peneliti (`researcher`). A person may hold several roles, each with its own scope, so `staff_role_assignments` replaces `staff_users.role`. Prices and AI models move from admin to owner.
- **Powers and scopes are editable.** Code holds the list of powers and the starting matrix; Pemilik and Admin edit which role holds which power on the "Peran" page (`/peran`), and each person's scope per role on the staff detail page: region (province, kabupaten, kecamatan) or a named school list, level, and field (subject group or religion) (D-314, D-338, D-481, D-578, D-580). Safeguards: nobody changes their own roles or scopes, Pemilik included; nobody but Pemilik changes the powers of a role they hold; Pemilik's column is fixed in code; only Pemilik grants or removes the Pemilik role or acts on a Pemilik account (D-579); at least one active Pemilik with 2FA always remains; every change by anyone other than Pemilik waits for Pemilik's approval (D-561); every change is logged and can be restored (D-560). How it is built: [section 5.9](#59-configuration-first). Details: [`configuration-model.md`](../drafts/configuration-model.md) §13.
- **Separation of duty.** A validator never signs off their own work (D-339). The person who records a payment is not the one who confirms it (D-340).
- **Support access** to a school's view is read-only, covered by the MoU each school signs, with religion and health data hidden; Tim SIGRAK keeps one internal row per support session, not per page view, and no log is shown to schools (D-341). This replaces the school-granted, time-limited access first proposed in `docs/drafts/internal-roles.md` §4.
- **Two-factor sign-in** uses an authenticator app (TOTP). It is required for Pemilik and Admin and optional for other staff; there are no recovery codes, and an admin resets a lost 2FA, with every reset logged (D-343).
- **Partners** (*Mitra*: teacher communities such as KKG and KKM, and resellers) get a referral code and a partner report, not a console account. Terms and rewards come in a later task (D-342).

### 2.4 Guards and hosts

One codebase serves three hostnames, each with its own guard and its own host-only session cookie (D-048, D-069, D-164):

| Host | Serves | Guard (table) |
|---|---|---|
| `app.sigrak.com` | School app | `web` (`users`) |
| `ujian.sigrak.com` | TKA exam site | `exam` (`exam_participants`) |
| `admin.sigrak.com` | Staff console and operations views | `staff` (`staff_users`) |

The hostnames come from `APP_HOST`, `EXAM_HOST`, and `ADMIN_HOST`, so staging, on its own domain `sigrak.web.id`, runs the same build (D-164, D-497). Locally they are `app.`, `ujian.`, and `admin.sigrak.localhost`.

### 2.5 Login-only

Every page needs a session. The only school-app routes open without one are sign-in (`/masuk`), password reset (`/lupa-kata-sandi`, `/kata-sandi-baru/{token}`), and invitation acceptance (`/undangan/{invitation}`) (D-010). A test fails when another route is left open. The one technical exception is the health check route, which shows no data. The pengesahan verification page `/verifikasi/{code}` also needs login and works only for that school's members and its assigned supervisor (D-281). There are no public pages, no share links, and no public redirect routes; an LKPD QR code points straight to an allowlisted third-party URL (D-330).

### 2.6 Visibility of sensitive data

| Data | Visible to | Never |
|---|---|---|
| Student religion | The class's teachers, operator, principal | Supervisors, AI prompts, exam site, offline cache (D-036, D-051) |
| Health data | The class's teachers, operator, principal | AI, supervisors (D-215) |
| Social-emotional, special-needs, interest results | The class's teachers and assigned GPK, operator, principal | AI, permanent labels; supervisors see totals only (D-350) |
| BK (counselling) notes | Author, homeroom teacher, principal | Berkas, supervisor views, AI (data model; Part B B-09) |
| Teacher supervision results | The teacher and the principal | Pengawas, who sees school recaps only (D-224) |
| PKKS result | The assessed principal and that pengawas | Everyone else (D-308) |
| Teacher AI keys | Only the owner's generations use them; others see status only | Browser props, logs (D-012, D-023) |

Read more: [`product-concept.md`](product-concept.md#roles), [`data-model.md`](data-model.md#tenancy-and-access), [`docs/drafts/internal-roles.md`](../drafts/internal-roles.md), D-010, D-027, D-036, D-048, D-122, D-168, D-182…D-184, D-215, D-224, D-309, D-338…D-343, D-348, D-350, D-470.

## 3. The policy foundation

SIGRAK's position (D-352) only works if the app knows which national rules apply, how strong each one is, and which version was in force when a document was made. This chapter explains the model the owner accepted on 2026-11-09 (D-352…D-359). The state of each piece is in the [feature inventory](../agent/feature-inventory.md) (D-546).

### 3.1 Layers L0–L6

Every rule in SIGRAK belongs to a layer that says who set it. A higher layer bounds a lower one, never the other way. A lower layer may always go *beyond* a floor (more assessment than the minimum, more report content than required) unless a cap says otherwise (D-353; `policy-innovation-layers.md` §2).

| Layer | Who sets it | Examples | In SIGRAK |
|---|---|---|---|
| L0 Law | DPR, President | UU 20/2003 Sisdiknas, PP 57/2021 | Reference only |
| L1 Binding national standards | Minister (Kemendikdasmen; Kemenag for madrasah) | SKL, Standar Isi, Standar Proses, Standar Penilaian, Kurikulum (12/2024 as amended by 13/2025), KMA 1503/2025 | Locked, versioned, edited by staff after Tim Validasi review |
| L2 National references | Kepmen, Kepala BSKAP/BKPDM, Dirjen Pendis, official guides | CP decrees, Pembelajaran Mendalam (126/P/2025), KKA (127/P/2025), the 2025 guides, KMA 512/2026 (KBC), TKA framework | CP text is binding; guide rules carry their own strength, many only "contoh" |
| L3 Region | Pemda, Dinas, Kanwil, Kemenag kabupaten | Muatan lokal, provincial school calendar, regional supervision forms | `region_subjects`, region calendars, regional variants |
| L4 School | Principal | KSP, TP/ATP choice, KKTP approach, promotion criteria, enabled subjects | `school_subjects`, school curriculum changes, presets, overrides |
| L5 Teacher and class | Teacher | RPM, methods, media, LKPD, instruments, games, class agreement | Every content template |
| L6 SIGRAK innovation | SIGRAK | Game kelas, Pindai LJK, AI-assisted templates, Peta Asesmen, Konteks Daerah | Must name the L1/L2 element it serves; may never contradict an L1 mandatory rule |

### 3.2 Rule strength and how the app reacts

Every rule carries a strength (`force`), and the strength alone decides the app's behaviour (D-353). The vocabulary extends the `force` tags already present in the regulation data of P4-03 (D-203).

| Strength | Meaning | App behaviour |
|---|---|---|
| `mandatory` | Must be done exactly | **Block** (cannot save) |
| `minimum` | A floor; more is allowed | **Warn** below the floor |
| `maximum` | A cap; less is allowed | **Warn** above the cap |
| `recommended` | The guide advises it | **Hint**, default on |
| `not_recommended` | The guide advises against it | **Hint**, still allowed |
| `example` | A model only | A **default** labelled "Contoh" that can be replaced |
| `school_discretion` | The school decides | Free, set by principal or operator |
| `teacher_discretion` | The teacher decides | Free, set by the teacher |
| `free` | No rule | Free |

The app blocks only clear L1/L2 mandatory rules. Examples already in the decisions: a school cannot switch off a compulsory subject (`mandatory`, D-230); a formative score can never become a rapor grade (`mandatory`, D-205, D-290); the SD muatan lokal cap of 72 JP per year warns but does not block (`maximum`, D-232); written tests in Fase A are allowed with a hint (`not_recommended`, D-206). This keeps SIGRAK a guardrail, not a gate: a school that innovates is never stopped, it only sees how its choice relates to the rule. Form fields and defaults carry the labels "Wajib", "Disarankan", "Contoh", or "Bebas" so teachers can see which parts come from a rule.

### 3.3 Versioned rule sets and the policy profile per school year

Rules change every year, so they are data with effective dates, not code constants (D-354).

**Target model:**

- `regulations`: one row per legal document, with kind, number, issuer, ministry, issue, promulgation, and effective dates, status (draft, in force, amended, revoked), source file with SHA-256, and a verification level (official copy, mirror, secondary).
- `regulation_relations`: amends, revokes, implements, references (for example Permendikdasmen 13/2025 *amends* Permendikbudristek 12/2024; Permendikdasmen 1/2026 *revokes* Permendikbudristek 16/2022).
- `rule_sets`: a versioned package of rules for one domain (structure and JP, CP, TP/ATP defaults, assessment and rapor, kokurikuler, ekstrakurikuler, calendar, JTM workload, supervision, TKA, taxonomy), with `applies_from_school_year`, level and region scope, a transition (phase-in by grade), and `supersedes_id`.
- `rules`: the single rules inside a rule set, each with key, strength, value, and source reference.
- `curriculum_versions` becomes the curriculum kind of rule set **by adding columns**, not by rebuilding it.

**The policy in force** is resolved from three inputs: school year, level, and region. For each domain, the active rule set whose school-year range covers that year wins. Two rules follow from this:

- **Documents remember their rule set.** An RPM, an assessment plan, or a rapor stores the rule-set codes it was made under, the same way a document stores its template version. A rule change never silently changes an existing document.
- **Rules follow the school year.** A rule published mid-year applies from the next school year unless the regulation itself sets an earlier date. Example: a structure rule published during 2026/2027 is listed in the 2027/2028 structure rule set, and 2026/2027 keeps the old one. (SD/MI Bahasa Inggris uses the date its regulation sets: in grades 3–6 it is elective by school readiness until 2026/2027 and compulsory from 2027/2028, Permendikbudristek 12/2024 Pasal 33 huruf a; grades 1–2 stay optional; D-410.)

**First step of the model:** `curriculum_versions` with `code`, `name`, `status` (draft, active, retired), `meta`, `imported_at`, and since P5-03k `effective_on`, `applies_from_school_year`, and `supersedes_id`. The version in force comes from `PolicyProfileResolver` reading the Profil Jenjang files in `docs/data/profiles/` (D-378); before P5-03k it was a config pointer, `allocation_versions` (`sd` → `STRUKTUR-SD-PERMENDIKDASMEN-13-2025`, `mi` → `ALOKASI-MI-KMA-1503-2025`, D-230).

**The minimum before P5-04 (D-355):** `curriculum_versions` gets `effective_on`, `applies_from_school_year`, and `supersedes_id`; a policy-profile resolver replaces the `allocation_versions` pointer with no change in behaviour; and the Profil Jenjang data exists. The reason: the first RPM ever made must already record its rule set. The full `regulations` and `rules` tables, a console for every domain, and *Kabar Regulasi* (a notice to schools when a new rule set is published, with the affected documents) come with P5-09 or their own slice.

The workflow for a new regulation is: watch the official channels (JDIH sites, peraturan.go.id, the curriculum and Kemenag sites); capture the PDF in `docs/sources/` with SHA-256 and a verification level; draft the rule set with page references (Kurator Kurikulum); review by Tim Validasi (D-113); publish through the curriculum console with compare, impact report, and roll back (D-317); tell schools through Kabar Regulasi.

### 3.4 Profil Jenjang: SD and MI as data over one core

SD and MI follow the same national standards and differ in a few domains. SIGRAK keeps one codebase with a shared core, and each level (`sd`, `mi`) has a versioned **Profil Jenjang** record (D-356):

| Setting | SD | MI |
|---|---|---|
| Ministry | Kemendikdasmen | Kemenag (Ditjen Pendis) |
| Structure and JP | Permendikdasmen 13/2025 | KMA 1503/2025, up to 6 extra JP per week |
| Religion subjects | Six Pendidikan Agama subjects | Al-Qur'an Hadis, Akidah Akhlak, Fikih, SKI, plus Bahasa Arab |
| Character frameworks | 8 DPL, 7 KAIH | 8 DPL, 7 KAIH, KBC / Panca Cinta |
| Wali kelas JTM default | 2 | 6 (D-212) |
| RPM extra fields | — | Tema KBC, Materi Insersi (D-126) |
| Rapor export target | e-Rapor SD | RDM (D-218) |
| External assessment | AN, TKA | AN, TKA, AKMI (D-452) |
| Data of record | Dapodik | EMIS |

Code reads the profile; it **never** branches on `level == mi`. A new level (SDLB, or later SMP/MTs) becomes a new profile, not a new code branch. Today the level lives in `schools.level` ∈ {`sd`, `mi`} and decides the subject set and allocation; the profile record itself is due before P5-04.

### 3.5 Master taxonomy

One master taxonomy names every concept once, with a stable code, an Indonesian label, a parent, a level scope, a source, a strength, a status, and a version, plus crosswalks between versions (for example Profil Pelajar Pancasila → 8 DPL, P5 → kokurikuler, RPP/Modul Ajar → RPM, peserta didik → murid) (D-357). It lives as reviewed JSON in `docs/data/taxonomy/` (`status: draft` until Tim Validasi review) and has eight facets:

| Facet | Contents |
|---|---|
| A Policy | Regulation kinds, standards, rule strengths, layers |
| B Curriculum structure | Level, phase, grade, semester, learning type, subject kind, subject, CP element, CP, TP, ATP, topic, fokus |
| C Profile and character | 8 DPL, 7 KAIH, Panca Cinta, safe school culture |
| D Learning | 3 principles, 3 experiences, 4 framework parts, practices, modes, media |
| E Assessment | Peta Asesmen: domains, purposes, methods, media, scoring (D-344) |
| F Content | Content types, LKPD patterns, game templates, question types |
| G Context | Province, regency, local context, local languages, muatan lokal |
| H Administration | School and staff roles, documents, performance indicators, supervision instruments |

Lists are closed only where a rule fixes them (8 DPL, 3 principles, phases); open lists (methods, media, local context) let a school add its own items. The seed data is task P4-22, which joins the Peta Asesmen dataset and the SIGRAK catalogs in `docs/data/catalogs/` (P4-15, D-367) instead of duplicating them. **Status: Designed; the seed data is not written yet.**

### 3.6 Dasar Kebijakan panel and Cek Keselarasan

Two features make innovation accountable without slowing teachers (D-358):

- **Dasar Kebijakan panel.** Every document shows a short panel: the CP and TP it serves, the DPL and principles it touches, and the regulation and rule-set version it follows. The data comes from the taxonomy tags the template fills.
- **Cek Keselarasan.** One checker reads the rule strengths and returns block, warning, and hint lines. It runs on save and in the principal's and supervisor's review. It **never rewrites** the teacher's work.

Both start with the RPM in P5-04 and grow with each slice.

### 3.7 Kurikulum Berbasis Cinta (KBC) and KMA 512/2026

Keputusan Menteri Agama No. 512 Tahun 2026 (Pedoman Kurikulum Berbasis Cinta, set and in force on 31 March 2026) is the KBC source. It replaces SK Dirjen Pendis 6077/2025, which stays useful for its example lessons (D-359). The KMA keeps the five Panca Cinta themes (cinta Tuhan, cinta diri dan sesama manusia, cinta lingkungan, cinta ilmu, cinta tanah air) and adds six nilai dasar (spiritual, personal, sosial, ekologis, kebangsaan, intelektual), six principles, 12 suggested methods, 10 assessment instruments, and three levels of practice (merintis, berkembang, mekar).

What it means for SIGRAK:

- KBC is **not a subject** and changes no JP. Results are reported through Akhlak or Budi Pekerti and the attitude notes, never as labels or rankings.
- For MI, the RPM wizard adds two optional fields, *Tema KBC* and *Materi Insersi*. The AI pre-fills a suggestion from the CP and the material; the teacher may change or clear both (D-126, D-142). It comes with P5-04.
- KMA 512/2026 also covers religion teachers in general schools, SD included. SD religion teachers do not see the KBC fields (Tema KBC, Materi Insersi, nilai dasar) by default; a SIGRAK admin can switch them on as a Profil Jenjang or console setting (D-368).

### 3.8 Where innovation is wide open

Inside the walls, SIGRAK gives the most room: methods and models (PjBL, inquiry, game-based, outdoor), organisation (thematic, block), media and mode (paper, IFP, phone-free class, licensed AR/VR embeds), assessment beyond the minimum (rubrics, observation, portfolio, readiness checks), any kokurikuler theme, local context, the weekly spread of yearly JP, and AI help through templates. The only fixed edges are L1 mandatory rules, the child data rules (D-023, D-347, D-350), no permanent labels on children, licences (D-337), and the rule that the teacher decides while AI only suggests.

Read more: [`docs/drafts/policy-innovation-layers.md`](../drafts/policy-innovation-layers.md), [`religious-education.md`](religious-education.md#mi-kurikulum-berbasis-cinta-kbc), [`docs/data/regulations/README.md`](../data/regulations/README.md), D-203, D-210, D-230, D-232, D-352…D-359.

## 4. The end-to-end flow

This chapter follows one school through one school year. Each section names who does the step, the screens and URLs where they are known (paths people see are plain Indonesian, D-149), the data touched, the rules that apply, the decisions, and the build status.

```
Tim SIGRAK creates school ─► invites first operator/principal
        │
        ▼
Operator: year ─► classes ─► teachers ─► subjects ─► timetable ─► calendar
        │
        ▼
Curriculum (imported once, versioned) feeds every wizard
        │
        ▼
Teacher: Buat (RPM, Bank Soal, LKPD, games, TKA package)
        │
        ▼
Di Kelas: attendance, journal from RPM, notes, observation (offline)
        │
        ▼
Asesmen: plan, scores, per-TP analysis, remedial ─► leger ─► rapor
        │
        ▼
Portals: principal and pengawas see the same data, validate, supervise
```

### 4.1 Onboarding: school directory, invitations, first accounts, role switch

**Who:** Tim SIGRAK (console), then the operator, then teachers.

**Steps.**

1. **The school directory.** Tim SIGRAK keeps a reference table of SD and MI from the Kemendikdasmen reference site, `school_directory_entries` (NPSN, name, level, address, village, district, region). It holds Kabupaten Kudus (570 schools), Jepara (772), and Pati (825), fetched by hand with `scripts/school-directory/fetch.cjs` and loaded with the school-directory import, idempotent by NPSN (D-169, D-170). Directory rows are not tenants.
2. **Creating the tenant.** Staff create the school in the console (Sekolah, `/sekolah` on the admin host). Typing a known NPSN fills the empty fields from the directory. One school is one tenant; `schools.level` is `sd` or `mi`, and each school belongs to a region (`regions`: province, regency).
3. **The first operator or principal.** Staff invite the first operator or principal from the console (Undangan, `/undangan`). In the school app, only the operator invites, and only teachers (D-182).
4. **Invitation mail and acceptance.** The `invitations` table stores only a SHA-256 hash of the mailed token. A link is valid for 7 days. Re-inviting the same school, email, and role renews the open invitation with a new token. The invitee opens `/undangan/{invitation}?token=…`, sets a password, and gets a membership. An unknown, used, or expired link shows one neutral page that reveals nothing. Accepting marks the email as verified (D-182, D-183).
5. **Sign-in and accounts.** `/masuk` (sign-in), `POST /keluar` (sign-out), `/lupa-kata-sandi` and `/kata-sandi-baru/{token}` (reset), `/akun` (profile and password at `/akun/kata-sandi`). School passwords need at least 8 characters with letters and numbers; after 5 failed sign-ins per email and IP there is a 1-minute wait; loose per-IP limits allow a whole school behind one IP. A reset request gets the same answer whether or not the email exists. The email is read-only on Akun; changing it goes through Tim SIGRAK for now (D-183). Mail goes through Gmail SMTP, transactional only (D-110).
6. **Teachers.** The operator opens Guru (`/guru`), invites teachers, and can resend (`kirim-ulang`) or cancel an invitation.
7. **Role switch.** A user with several memberships switches with `PUT /ganti-peran`. The chosen membership is kept in the session; `SetSchoolContext` reads it (or the user's oldest active membership) and runs before route model binding, so a school-scoped `{model}` from another school is a 404. Memberships carry a `public_id`, so no bigint id ever reaches a prop (D-182, DB-11).
8. **Supervisor assignments.** Staff assign existing user accounts to schools in Penugasan pengawas (`/penugasan-pengawas`). Creating pengawas accounts and the request-and-approve flow come with P5-09 (D-184, D-309).

**Data:** `regions`, `schools`, `school_directory_entries`, `users` (with `nip`), `school_memberships`, `supervisor_assignments`, `staff_users`, `invitations`.

**Rules:** one active principal per school (a unique index on a generated column); every school-owned table is scoped by the school scope, fail-closed; the invitation lookup is one of the few places that reads without the school scope, because the token itself authorizes it.

The console gets a district (kecamatan) column on `schools` for targeted Kabar and filters (D-319); a 3-step onboarding shown once after sign-up (class, timetable, students) is in the product concept; *Pindah Sekolah* (teacher transfer, approved by the target school) keeps attendance, journals, scores, notes, rapor, and a read-only copy of documents at the old school, while the teacher takes copies of their own documents, AI keys, and plan (D-307).

**Features in this section:** tenancy core, sign-in, reset, invitations, Akun, role switch, console pages for regions, schools, staff, memberships, invitations, supervisor assignments, the school directory, Sebaran sekolah (`/sebaran-sekolah`) with Excel download, Peta sekolah (`/peta-sekolah`, a bundled Leaflet map), pengawas accounts and requests (P5-09), teacher transfer, 3-step onboarding, kecamatan targeting, and 2FA for staff. Their state is in the [feature inventory](../agent/feature-inventory.md).

### 4.2 School year setup: years, classes, assignments, subjects, timetable, calendar

**Who:** the operator. Principals and teachers get read views later.

**Academic year (Tahun Ajaran, `/tahun-ajaran`).** A year's name follows its start date (`2026/2027`) and is never typed. It lasts at most 12 months, does not overlap another year of the school, and has an even-semester start date (`even_semester_starts_on`). The form suggests 1 July to 30 June, with semester 2 from 1 January. The "current" year is the one that includes today, else the next, else the latest. A year with classes cannot be deleted (D-241).

**Classes (Kelas, `/kelas`).** A class has a grade (1–6), a free-text name of up to 20 characters unique per year, and an optional homeroom teacher. Its model is `SchoolClass` because `Class` is a reserved word. URLs use `public_id`: `/kelas/{class}`, `/kelas/{class}/ubah` (D-241).

**Copy classes.** When a new year is empty, the operator can copy the previous year's classes one grade up (`POST /tahun-ajaran/{academicYear}/salin-kelas`). Teachers are left empty; students move later through Kenaikan. Grade 6 is not copied; a checkbox (on by default) recreates last year's grade 1 classes; a name that starts with its grade number gets the new number (`4A` → `5A`), other names keep their name; a clash adds the grade; copying into a year that already has classes is refused (D-242…D-246).

**Subjects of a class.** A class takes the compulsory subjects with an intrakurikuler allocation for its grade in the level's structure version, plus the region's local content unless the school switches it off, plus anything the school switches on. Optional content (Bahasa Inggris and IPAS in grades 1–2, Tata Boga, Seni Suara Daerah) is off by default and stays out of the rapor unless `in_report` is set. A compulsory subject cannot be switched off. Bahasa Inggris in grades 3–6 is elective by school readiness until 2026/2027, so a school may switch it off; it becomes compulsory from 2027/2028 (`subjects.transition`, D-410). This logic lives in one subjects-per-grade rule in the curriculum module (D-204, D-230, D-231). The operator page that switches school subjects on and off, and the muatan lokal cap warning (D-232), are not built yet.

**Teaching assignments (`/kelas/{class}/guru-mapel`).** `teaching_assignments.teacher_id` is `NOT NULL`: a class subject without a row simply has no teacher yet. When a class gets a homeroom teacher, every class-teacher subject without a row goes to them; guru mapel subjects wait for the operator. A new homeroom teacher takes over the rows the previous one held; changing a class's grade drops rows the new grade does not take; a row for a subject the school later switches off is shown as "Tidak diajarkan lagi" (D-240).

**Timetable (Jadwal).** The operator fills `/kelas/{class}/jadwal`; teachers see Kelas Saya > Jadwal at `/kelas-saya/jadwal`. Rules (D-247…D-251):

- Rows are lessons or non-lesson rows: Istirahat, Upacara, Kegiatan (with an optional label such as "Senam"). Non-lesson rows have no subject and 0 JP.
- The operator types start and end times; `period_no` is computed from them.
- The teacher of a lesson is read through the class's teaching assignment; there is **no `teacher_id` column** on `timetable_slots`. A subject without a teacher cannot be scheduled.
- A teacher clash with another class is refused, naming the class and time. Rows of one class may not overlap, except that the six religion subjects may run in parallel.
- A subject's weekly JP must equal its allocation. Over the allocation is refused; under is shown, and the timetable is "complete" only when everything matches. 1 JP = 35 minutes.

**Calendar (Kaldik).** At `/kalender` for every role (D-253…D-261, D-323, D-380, D-456, D-466), with console pages Libur nasional and Kalender wilayah:

- `national_holidays` is one central read-only table (national holidays and cuti bersama, with decree and a provisional flag), merged into every calendar view and updated by Tim SIGRAK each year after the SKB; an import command loads it, after an online check of the official SKB and Tim Validasi sign-off (D-253, D-254). Cuti bersama counts as a holiday by default (D-255).
- Tim SIGRAK builds region reference calendars. For Kudus, Pati, and Jepara this is one Jawa Tengah calendar from the provincial guide's 6-day dates (D-257, D-323). The school calendar builds on the region calendar and stores only its own differences, so region changes flow down (D-456). The operator adds school events; an approved official regional change applies to the region's schools, and the operator gets an impact notice (D-466).
- `calendar_events.class_id` makes an event apply to one class only (D-258).
- The calendar module's effective-days counter counts effective days and weeks per class. Acceptance check: a 6-day SD/MI in Jawa Tengah 2026/2027 has 254 effective days (134 + 120) (D-259, D-323).
- One conflict checker gives one set of clash messages (D-260). An exam on a national holiday warns by default; the setting `calendar.exam_on_national_holiday` can make it refuse (D-574); an impact preview ("12 pertemuan RPM di 6 kelas akan bergeser") appears before a change moves RPM meetings (D-261).

**Draft timetable generator (P5-03j, D-262).** At `/jadwal/susun-draf`: "Susun draf jadwal" for one class or all, from the day frame, allocations, assignments, and locked slots. Hard limits cannot be changed; soft preferences are on/off switches per school (no numeric weights). The output is always a draft with a comparison screen. It runs on the `default` queue.

**Data:** `academic_years`, `classes`, `teaching_assignments`, `timetable_slots` (with `is_locked`), `timetable_settings`, `timetable_drafts`, `school_subjects`, `region_subjects`, `calendars`, `calendar_events`, `national_holidays`. Calendar data files: `docs/data/calendar/` (draft until Tim Validasi signs off).

**Features in this section:** academic years, classes, copy classes, teaching assignments, the timetable with all its checks, the school-subject switches page and muatan lokal warning, the calendar (P5-03i), and the draft timetable generator (P5-03j). Their state is in the [feature inventory](../agent/feature-inventory.md).

### 4.3 Curriculum: data, import, versions, overrides, validation

**Who:** Tim SIGRAK (data, import, console), Tim Validasi SIGRAK (review), the school (changes), the principal and pengawas (validation).

**The data files.** All curriculum data lives in the repo as JSON in `docs/data/curriculum/` and `docs/data/regulations/`, each with provenance and `status: draft` until Tim Validasi review (D-113, D-203):

| File | Content |
|---|---|
| `subjects.json` | Subject catalogue: codes, kinds, default teacher, religion, level, aliases, regional defaults (D-227) |
| `curriculum-structure-permendikdasmen-13-2025.json` | SD structure and JP, including kokurikuler |
| `mi-allocation-kma-1503-2025.json` | MI structure and JP (verified, D-038) |
| `cp-pendidikan-agama-sd-bkpdm-020-2026.json` | CP for six SD religions |
| `cp-pai-bahasa-arab-mi-sk-dirjen-9941-2025.json` | CP for the MI Kemenag subjects and Bahasa Arab |
| `sigrak-sd-2026-r1-umum.json` | SIGRAK SD topics for the general subjects, PAI, muatan lokal, and KKA: 432 topics, 1,372 TP, 2,021 fokus, 12 subjects |
| `sigrak-sd-2026-r1-agama.json` | SIGRAK SD topics for the five other religions: 300 topics |
| `sigrak-mi-2026-r1.json` | SIGRAK MI topics for the five Kemenag subjects: 224 topics |
| `crosswalk-legacy-2026.json` | Team only, never imported: old codes to SIGRAK codes (D-365) |

**The shape.** A subject has topics (materi pokok, the ATP rows) per grade and semester, with JP, weeks, and references. Each topic has fokus items and learning objectives (TP). `focus_item_objectives` links fokus to TP and is filled by a data task. CP-only versions store the official CP text per subject, phase and element in `learning_outcomes` (D-226); it is the reference and, from D-452, covers the general subjects too (Kepka BSKAP 046/2025 and its amendments). Each topic links to its element; the topic's own CP text is a teacher-friendly summary labelled "ringkasan SIGRAK", never shown as the official CP. Content outside the decrees stays in the data with an `outside_cp` mark and the reason, for later review (D-452). `subject_allocations` holds JP per subject, grade, and learning type (intrakurikuler or kokurikuler).

**The import.** With no file named, the curriculum import loads the configured list of files in order. Rules (D-229): each file is one transaction; rows are matched by `code` and never deleted; a new version is `draft` and an import never changes an existing version's status; mismatches (JP sums against each subject's semester targets, phase vs grade, fokus–TP links outside the topic) are reported and do not stop the import unless `--strict` is given. Topics come only from SIGRAK files (D-363); the legacy app format is refused, and old codes stay in the crosswalk (D-365). Files that share a version each answer for their own subjects. The D-234 Tata Boga trim is in the data; the source-overrides list is empty but kept for a future owner-approved fix (D-366). KKA (grades 5–6) is an optional subject that each school runs as a regular subject or through kokurikuler (D-452).

**Versions in v1.** `SIGRAK-SD-2026-R1`, `SIGRAK-MI-2026-R1` (topics, one version per level and year, D-363), `CP-PABP-BKPDM-020-2026`, `CP-PAI-BA-MADRASAH-9941-2025`, `STRUKTUR-SD-PERMENDIKDASMEN-13-2025`, `ALOKASI-MI-KMA-1503-2025` (data model). The SD allocation comes only from the official structure (D-366).

**Curation per subject (D-364).** Each subject in a SIGRAK file has `curation.status` ∈ {`converted`, `in_review`, `curated`} with reviewer and date; only `curated` subjects are active for teachers (enforced from P5-04). The general SD subjects start as `converted`, the religion drafts as `in_review`. Curation tasks P4-29…P4-31 follow a checklist: CP matches the official decree, TP cover the CP, ATP order and JP match the structure, fokus linked to TP, known issues closed, references recorded. The versioning additions of D-355 come before P5-04 ([section 3.3](#33-versioned-rule-sets-and-the-policy-profile-per-school-year)).

**The CP → TP → ATP → fokus chain in the app.** In every wizard the chain is pick-only: Kelas → Mata pelajaran → Semester → Materi pokok (ATP) → Fokus → TP, all read from the data (content engine, wizard rule 4). Teachers never type CP or JP.

**School overrides.** A school can use the defaults, adjust a topic, or add its own (`school_topic_changes`, with `base_topic_id` NULL for a new topic). Only these changes go through validation: guru → kepala sekolah → pengawas, recorded append-only in `curriculum_validations`, and every return carries a note (D-019). Default curriculum used as-is never enters the queue. "Pulihkan bawaan" per topic and "Reset semua penyesuaian" let the principal or operator restore defaults with confirmation and an audit log; old changes stay as history and existing RPMs do not change (D-276).

**Tim Validasi SIGRAK.** Curated data (curriculum, religion data, catalogs, seed lists, content packs) is reviewed and signed off by Tim Validasi SIGRAK, recorded as such with the review date, not by individual teacher names (D-112, D-113). With D-339 the Validator becomes a tracked console role.

**The curriculum console (D-317).** Staff compare a draft version with the active one, publish, roll back, and see an impact report (schools and RPMs affected). A JP audit flags RPMs whose JP no longer match the latest ATP; the teacher gets a Kabar and decides. There is no AI draft from Buku Guru (SIBI licence). With D-354 the console extends to every rule-set domain.

**Religion.** SD offers six religion subjects (D-034), each 3 JP per week (D-141). MI teaches the Kemenag subjects instead of one PAI subject (D-035, D-146). `students.religion` exists only to group religion classes and is sensitive (D-036). Pendidikan Kepercayaan is not in v1 (D-037); the special-education CP is in scope for inclusive schools and still to be transcribed (D-155).

**Features in this section:** curriculum tables, `learning_outcomes`, the import command, the subject catalogue, `SubjectsForGrade`, the SIGRAK R1 dataset with per-subject curation status (P4-28), versioning columns and resolver (D-355), school topic changes and validation (P5-09), the curriculum console (D-317), and Kabar Regulasi. Their state is in the [feature inventory](../agent/feature-inventory.md). **Data still draft:** every curriculum and regulation file awaits Tim Validasi review.

Read more: [`data-model.md`](data-model.md#curriculum), [`religious-education.md`](religious-education.md), [`docs/data/curriculum/README.md`](../data/curriculum/README.md), [`docs/drafts/curriculum-source-check-2026.md`](../drafts/curriculum-source-check-2026.md), D-019, D-020, D-113, D-204, D-226…D-234, D-276, D-317, D-363…D-366, D-452.

### 4.4 AI content creation: keys, templates, wizards, documents, exports

**Who:** teachers (and a principal who makes content). Tim SIGRAK tunes templates in the console.

**Step 0: Kunci AI Saya.** The first time a teacher uses an AI feature, SIGRAK asks for a Gemini key (D-012, D-023). The teacher pastes the key and types a project label; the server makes a tiny test generation and saves the key only if it passes. A duplicate key is refused by fingerprint. A key from a project that already has a key gets a warning that it shares the quota. The second and later keys need a consent tick, because rotating several free projects may break Google's terms and the risk is the teacher's. A key can be marked *cadangan* (backup) and is used only when every normal key is unavailable (D-119). The page shows each key's status, cooldowns, and requests left today (D-128). Principals need no key unless they make content. Details are in [chapter 7](#7-ai-layer-and-child-data-protection).

**One template per content type.** There is no generic generator (D-024). Each content type has its own template class, wizard, queued job, and renderers, and they share only the pipeline, the AI gateway, the editor shell, and export. A template has nine parts: metadata, wizard configuration, input schema, prompt instructions, output schema, design, validation rules, renderers, and version. Definitions live in code; the database holds a registry (`templates`) and immutable `template_versions`, and staff can override prompt wording in the console, which creates a new version without a deploy (D-013).

**Wizard rules.** Ask only what a teacher knows pedagogically (class, subject, topic, goal, students' condition, duration, difficulty, number of items, learning model, assessment type). Never ask what the system knows (JP, meetings, CP, phase, TP codes, school identity, dates). At most 4 steps, each with defaults, and "Biarkan otomatis" where AI can choose. One optional note of up to 300 characters goes into the prompt as delimited *data*, with the hint "Jangan tulis nama atau data pribadi siswa".

**The pipeline.**

```
Wizard answers
  -> SpecificationBuilder (validate, enrich from DB)
  -> Specification (stored, immutable)
  -> for each step: PromptBuilder -> AIGateway -> OutputValidator
       invalid? -> OutputRepairer (fixes, then at most 1 AI repair)
  -> Document saved: content JSON + template key + version
```

Data fields (identity, CP, TP codes, meetings, minutes, references) are merged from the database after generation; AI output for them is ignored. Large templates run in steps (for RPM: design, meetings in batches, assessment), all on the same pinned key. Each content type has its own job: `GenerateRpm`, `GenerateBankSoal`, `GenerateLkpd`, `GenerateQuizBattle`, `GenerateTkaPackage`, plus `ReviseSection`. The page shows "Langkah 2 dari 4"; the teacher can leave and gets a Kabar notice when it is done (D-152), with a toast, and a sound and a screen notification depending on the teacher's settings (D-285).

**Editing.** The preview is a structured editor per section, never raw JSON, and AI text is always escaped. "Perbaiki bagian ini" revises one section (*sederhanakan*, *buat diferensiasi*, *sesuaikan untuk siswa berkebutuhan khusus*, *perpanjang*, *perpendek*) and shows old and new side by side. Each save or revision keeps the previous content; the last 5 revisions are kept (D-153), and a revision linked to an approval is never pruned (D-153).

**RPM.** The wizard steps are *Kapan* (start date, or "RPM lepas jadwal"), *Apa* (materi pokok and fokus; JP and meetings are computed and locked), *Cara* (learning model per meeting, or automatic), *Periksa*. Sections follow the official deep-learning frame: Identifikasi, Desain Pembelajaran, Pengalaman Belajar (per meeting, with Memahami, Mengaplikasi, Merefleksi and the principles berkesadaran, bermakna, menggembirakan), Asesmen, plus attachments and continuity. The 8 dimensi profil lulusan (DPL1…DPL8) are a fixed set. MI adds the optional KBC fields ([section 3.7](#37-kurikulum-berbasis-cinta-kbc-and-kma-5122026)). A **kokurikuler variant** has its own schema following Panduan Kokurikuler 2025, with the forms Lintas Disiplin, Gerakan 7 KAIH (the seventh habit is "Tidur Cepat", D-207), and Cara Lainnya; KKA runs here when the school chooses kokurikuler for it, or as a regular subject in grades 5–6 (D-452). The annual kokurikuler JP target comes from `subject_allocations` (D-277).

**RPM scheduling (P5-04, designed in detail by D-267…D-275).** Meetings are placed on the class timetable from the start date. A journal outcome drives the schedule: `not_done` shifts later meetings; `partial` does not shift but carries the unfinished experiences into a "Lanjutan" block of the next meeting (D-267). Every shift is applied automatically, shown ("2 pertemuan bergeser…"), and undoable with Batalkan, and the Promes print gains a Realisasi view (D-274). Semester-2 RPMs can be drafted early and are placed from the even-semester start (D-272). An RPM lepas jadwal can later be placed with "Pasang ke jadwal" (D-273). "Pakai untuk kelas lain" copies an RPM to a parallel class with no AI call (D-275). One JP balance per class and subject before SAS (*Neraca JP*: Pas, Kurang n JP, Ada n JP cadangan) replaces several warnings (D-269). RPM readiness per subject (Siap, Segera habis, Perlu RPM) uses defaults of 10 and 3 effective days set in the console (D-270), with a Monday summary Kabar to teachers only (D-271).

**Bank Soal.** The wizard covers scope (Penilaian Harian, STS/SAS, Ujian Sekolah), composition per type (PG, PG Kompleks, PGK Kategori, Benar-Salah, Menjodohkan, Isian, Uraian), difficulty and cognitive mix, and timing. In Fase A a note recommends observation and performance, but written items are never blocked (D-206). The AI fills only per-item data; kisi-kisi, naskah, kunci, pembahasan, indikator, and kartu soal are rendered from it with no extra AI call (D-293). `question_items` indexes every item across documents; "Ambil dari soal saya dulu" reuses matching items and asks the AI only for the gap, and recently used items are marked "pernah dipakai" (D-294). Distractors may carry misconception tags (D-351).

**LKPD.** v1 is the current LKPD (title, goal, instructions, steps, table, questions, reflection) plus a fixed block set for grades 1–3 drawn by the renderer: `trace`, `match_lines`, `cut_and_stick`, `colour_by_rule`, `count_pictures`, `fill_table`, `short_answer` (D-296). The output schema gains only a `pattern` field, so the pattern library (*Bentuk LKPD*) arrives in waves without a migration (D-329). Wave 1 has nine patterns: Detektif Teks, Peta Cerita, Data Kelasku, Etnomatematika, Misi Petualangan, Tiga Jalur, Tiket Keluar, Kotak Terkunci, Pikir Komputasional Tanpa Komputer (D-332). Later waves add numeracy, literacy, game, and hybrid blocks, a school *Konteks Daerah* profile with reviewed seed lists for Kudus, Jepara, and Pati, so the AI never invents local facts (D-333), school presets shared inside one school only (D-335), QR links straight to allowlisted third-party URLs (D-330), embeds only with a clear licence (D-337), and a self-hosted H5P player and 3D viewer (D-334). Every LKPD feature is core (D-336). Interactive steps run online in the teacher's app or the IFP session (D-331).

**Quiz Battle and Game kelas.** Quiz Battle uses a saved Bank Soal set (auto-gradable types) or new questions, with teams or individual play, timer, points, and rounds. The vanilla JS runtime owns layout, controls, scoring, and animation; the AI only supplies content and allowed config values; no AI-written code (D-011, D-015). Two ways to reach students:

- *Tayangkan*: a fullscreen route in the teacher's session.
- *Unduh game*: a single offline HTML file with inlined runtime, content as escaped JSON, and a CSP that blocks all network access. It holds teaching content only.

Game kelas (an add-on, D-171) grows this into an IFP learning mode: a playlist from one RPM meeting (goal, prior-knowledge check, manipulative, team practice, exit ticket, reflection). It keeps a class-level summary per item, team, and TP with no student data (D-172). The summary is session information, never assessment evidence: it feeds "Perlu diulang", AI follow-up ideas from the TP and wrong-answer pattern, and the journal. After a team game the playlist offers an *Ambil bukti* step (an observed individual turn, a paper card, or a quick rubric entry); that evidence, and Kartu Jawab answers, reach Asesmen once the teacher reviews them (D-532). Ideas and mechanics from other platforms may be used, but text, names, art, and items are SIGRAK's own (D-550). On the shared panel the teacher pairs their phone with a 6-digit *Kode Tayang* at `/pid` on the app host instead of typing a password (D-173, D-233). New templates follow learning functions: Lomba Tim, Pilah & Kelompokkan, Pasangkan first (D-176). Manipulatives and classroom helpers are part of Sigrak Guru (D-175). A weekly offline bundle ships with the Game kelas core (D-181). Kartu Jawab (printed A–D cards scanned on the phone) comes last (D-174). The reference device is the Kemendikdasmen 75-inch Android IFP; its WebView version must be checked on a real unit (D-179).

**Paket Soal TKA.** A practice package for Bahasa Indonesia (reading only) or Matematika, 30 items by default, in the three TKA forms: PG, PGK MCMA, PGK Kategori, with AN literasi and numerasi competencies offered too (D-111). Stimulus visuals are never AI images: tables and charts are structured data, plane shapes come from a bundled figure set, and cube stacks are height maps drawn with three.js with keys computed by code (D-030). PGK Kategori uses the label pairs Benar/Salah, Sesuai/Tidak Sesuai, Setuju/Tidak Setuju (D-045). It feeds Simulasi TKA ([section 4.8](#48-tka-practice-exam)).

**New assessment templates (D-346).** Rubrik Kinerja, Observasi DPL, Cek Kesiapan Awal, Akomodasi Murid, and self and peer assessment cards, each its own small template (see [section 4.6](#46-assessment)).

**Dokumen Saya.** Every result is a document in Dokumen Saya (account menu) with its template version, revisions, validation status, comments from the principal and pengawas, and exports. Generated content is usable at once; principal and supervisor can view and comment (D-019). RPM, Prota, Promes, rencana asesmen, and Berkas can also be sent for *pengesahan* ([section 4.9](#49-portals-principal-operator-supervisor)).

**Exports.** PDF through the PDF engine (Typst, D-450), DOCX, Excel, and the game HTML through the game exporter, all from the content JSON and never from a screenshot. *Buka di Canva* downloads the file and opens canva.com (level 1). Details are in [chapter 8](#8-exports-localization-and-ui-writing).

**Slices:** P5-04 (content core: AI provider engine, template engine, RPM, Dokumen Saya, PDF/DOCX export) and P5-05 (Bank Soal, LKPD, Quiz Battle). Each feature's state is in the [feature inventory](../agent/feature-inventory.md). Game kelas beyond Quiz Battle, the LKPD waves, and the assessment templates are **Later** waves after v1.

### 4.5 In class: Di Kelas, offline sync, attendance, journal, observation, class tools

**Who:** teachers on a phone, mostly during or right after a lesson.

**Hari Ini** is the teacher's home: today's schedule, what still needs filling, this week's progress, and Kabar. It shows readiness warnings (yellow and red only) and, for tomorrow's slots without an RPM meeting, a "Siapkan besok" button that opens the RPM wizard pre-filled (D-266).

**Di Kelas** holds the daily records:

- **Kehadiran (attendance).** Daily, one record per student per day, taken by the homeroom teacher; everyone starts as present and the teacher taps the absentees (D-029). The menu is named *Kehadiran* (path `/kehadiran`), not *Absensi* (D-302). Recaps per week, month, and semester print and export to Excel. An early warning flags a student when unexplained absences bring attendance below 90% in a calendar month, or after 3 consecutive school days absent without explanation; both thresholds are school settings (D-303).
- **Jurnal.** Filled from the RPM meeting: the teacher marks the outcome `done`, `partial` (with the unfinished experiences), or `not_done` (with a required reason: Kegiatan sekolah, Guru bertugas di luar, Murid tidak hadir, Bencana/cuaca, Lainnya). The meeting status is derived from the journal (D-267, D-268).
- **Catatan Siswa.** One form for anecdotal, counselling (BK), and achievement notes; BK notes have restricted visibility. One-tap tags and "masuk rapor" for achievements (Part B B-09).
- **Observation and rubric entry** for the new instruments: a tap per indicator level per student (D-016).

**Offline.** The school app is an installable PWA (D-093). Offline work is limited on purpose:

| Works offline | Decision |
|---|---|
| Kehadiran, Jurnal, Catatan Siswa | D-016 |
| Today's and tomorrow's RPM meetings, read-only, text only | D-289 |
| Pindai LJK scan queue (answers and confidence, no images) | D-289 |
| Observation and rubric entry | D-016 |

Everything else (editing, AI, exports) needs a connection.

```
Phone (online) caches the Di Kelas shell and today's data
Phone (offline) saves rows in IndexedDB with a client_uuid
Phone (back online) sends the queue: POST /sync (session + CSRF)
Server upserts by client_uuid (repeats are no-ops), checks policy
```

Sync uses the normal web session and CSRF token, not an API token. Queued rows survive an expired session until the next sign-in. Cached student data is cleared on logout and never includes religion (D-051). Last write wins per row, with the device time kept in `recorded_at_device`. After a release, the app shows "Versi baru tersedia, muat ulang" and syncs the offline queue before reloading (D-321).

**Completeness.** One completeness service produces slot rows (teacher, class, subject, date, item, state ∈ done, missing, not due, excused) for RPM, Jurnal, Kehadiran, teacher reflection, Prota/Promes/assessment plan, diagnostic assessment, and kokurikuler JP. Every screen and every role reads the same rows (D-263). Windows are Hari ini, Minggu ini, Semester ini (D-264). A Monday job writes weekly `progress_snapshots` for trends (D-265).

**Kelas Saya** holds class data: Murid (with transfers and Kenaikan), Jadwal, Piket, Keuangan, Inventaris.

- **Piket:** *Bagi otomatis* splits active students over the class's school days, balanced by count and gender, with optional rotation and per-student tasks; an absent student's task passes to a groupmate (D-297). The school may show today's group on the Game kelas idle screen (D-298).
- **Keuangan kelas** (school may switch it off): income and expenses in integer rupiah; *Sumbangan sukarela* records voluntary contributions, and the words "tunggakan", "kurang bayar", and "belum lunas" never appear (D-300). The wali kelas may share a transparency report by hand through WhatsApp; the app never sends money reminders (D-299).
- **Tabungan (savings):** a ledger per student that follows the student across classes; on graduation or leaving, the app prepares a handover record (D-219, D-301).
- **Inventaris:** a room view of the school's inventory; the wali kelas edits their own room (D-306).
- **Other homeroom features** accepted in P4-04: class agreement and positive discipline notes, 7 KAIH tracker with a printable home sheet, home visits, light health data, parent messages as plain `wa.me` text with a contact log, ekstrakurikuler and Pramuka records early in v1 (D-214…D-216).

**Berkas Administrasi.** A semester bundle in Dokumen Saya: cover, completeness summary, contents, title pages, and NIHIL pages for empty parts, as one merged PDF (a PDF merge, the one exception to "no merge") or a ZIP. Profiles: Standar SIGRAK, Format Kudus, and a K3 preset. Files are kept 7 days. BK notes are never included (D-278, D-280).

**Slices:** Kelas Saya > Jadwal comes with the timetable; everything else in this section is slice P5-07 (Di Kelas with offline sync, Jurnal from RPM), plus parts of P5-04 and P5-08. Each feature's state is in the [feature inventory](../agent/feature-inventory.md).

Read more: [`content-engine.md`](content-engine.md), [`ifp-classroom.md`](ifp-classroom.md), [`docs/drafts/lkpd-exploration.md`](../drafts/lkpd-exploration.md), [`docs/drafts/legacy-upgrade-01.md`](../drafts/legacy-upgrade-01.md), [`docs/drafts/administration-features.md`](../drafts/administration-features.md), D-011…D-016, D-024, D-029, D-171…D-181, D-263…D-278, D-289, D-293…D-303, D-329…D-337.

### 4.6 Assessment

**Who:** teachers (guru kelas and guru mapel) for their own subjects; the principal sets school-wide assessment settings.

**Plan and assessments.** *Rencana Penilaian* (`assessment_plans`) lists the assessments per class, subject, and semester. An assessment (`assessments`) is formative, summative (per lingkup materi), STS, or SAS. When it uses a Bank Soal document, the items are **copied** into `assessment_items` as a frozen snapshot with `kode_tp`, cognitive level, and maximum score, so later edits to the document never change a past score (architecture: "data that crosses a boundary is a snapshot"). Scores go into `scores` per item and student, `decimal(5,2)`. A fast score grid (*grid cepat*) is part of P5-08 (D-286).

**KKTP and per-TP analysis.** The KKTP approach (description, rubric, interval, or percentage) is the school's choice, with a numeric threshold set per school when used (D-214 A3; strength `school_discretion`). Analysis per TP is automatic. "Analisis Daya Serap" is a print layout and search alias of the per-TP analysis, not a separate page. *Kelompok belajar* per TP (perlu bimbingan, cukup, siap pengayaan) can be adjusted by the teacher, and the next RPM wizard offers the group **counts** (never names) as the students' condition (D-295). Item analysis writes real difficulty and discrimination back to `question_items` (D-214 A7, D-294).

**Remedial and enrichment.** Planned from the per-TP analysis (D-214 A1). A remedial score replaces the lingkup materi score, capped at the KKTP by default (a school may remove the cap); the pre-remedial score is kept (D-291). A JP surplus before SAS suggests remedial or enrichment (D-269).

**Diagnostic and reflection.** A start-of-year diagnostic assessment with short prerequisite items and a non-cognitive checklist (D-214 A2); a teacher reflection at least once a semester, pre-filled from journals and scores (D-214 A4); the murid feedback asked by Standar Proses is gathered on paper and stored as class totals only (D-225).

**Pindai LJK (answer-sheet scanning).** Core in P5-08 (D-286). The printed sheet looks like the sheet schools already use: header with Mata Pelajaran, Kelas, Nama, Nomor; letter boxes the student crosses out; numbered lines for Isian and Uraian; four corner markers and a QR that holds only the sheet's random `public_id` (D-287, D-325). Scanned forms: PG, PG Kompleks, Benar-Salah and PGK Kategori, Menjodohkan. Isian and Uraian are entered by hand with partial credit. No AI reads student answers, and sheet images are never uploaded (D-287). The scan queue works offline and reaches `scores` only after sync and teacher confirmation (D-289). The same camera code later serves Kartu Jawab (D-174) and a paper fallback for Simulasi TKA (D-288, after P5-08).

**Where the bubbles are read.** In the browser on the teacher's phone, with a JavaScript OMR library; only the answers read and their confidence go to the server (D-369, which replaces the "OMR on SIGRAK's own server" wording of D-347). **Handwritten answers** (Uraian, Isian) come after Pindai LJK: the phone reads them into text, the teacher corrects the text beside the photo (which never leaves the phone), and only the text, tagged with a nomor absen + nomor soal code such as `12-3`, goes to the AI with the key or rubric. The AI suggests a score and feedback; the teacher decides (D-370).

**Peta Asesmen and the new instruments (D-344…D-351).** The owner's *Master Assessment Landscape* becomes one curated dataset in `docs/data/assessment/` (domains, purposes, methods, media, scoring, uses), reviewed by Tim Validasi, plus tags on every instrument (D-344). Its design is its own task, P4-19 (D-345). New templates: Rubrik Kinerja (practice, demonstration, project, product, MI ibadah practice), Observasi DPL (behaviour indicators observed several times, shown as trends), Cek Kesiapan Awal (a profile, not a score), Akomodasi Murid, and self and peer assessment cards (D-346). A guided "five questions" wizard in Asesmen (*Apa yang diukur? Untuk apa? Bagaimana? Bukti apa? Tindak lanjutnya apa?*) picks from the taxonomy. Wave A covers the dataset v1, tags on Bank Soal and LKPD, Rubrik Kinerja, Observasi DPL with phone entry, Cek Kesiapan Awal, and misconception tags on distractors (D-351). P5-08 itself is unchanged.

**Sensitive data and AI.** Teacher-side AI makes instruments, tags misconceptions, and drafts feedback from class patterns. Student names on paper are read by text recognition on the teacher's device and matched to the roster there. The text of an essay answer, **without any student data**, may be sent to Google AI for scoring help, and the teacher decides the score. Reading handwriting and voice with AI comes later (D-347). Social-emotional, special-needs, and interest results follow the health-data rule: the class's teachers (and assigned GPK), operator, and principal only; never to AI; never permanent labels or diagnoses; supervisors see totals only (D-350). Not planned: IRT/Rasch per school, adaptive engines, prediction models on children, AI on children's input, copies of national surveys (`assessment-landscape.md` §6–§7).

**Slices:** P5-08 for the core; P4-19 and Wave A for the landscape. Each feature's state is in the [feature inventory](../agent/feature-inventory.md).

### 4.7 Report cards and exports

**Who:** guru mapel and wali kelas (grades, descriptions, notes), the principal (sign-off), the operator (exports).

**The 12-component rapor.** Following Panduan Pembelajaran dan Asesmen 2025, the rapor has twelve minimum components: identity, school, class, semester, subject, score, competency description, kokurikuler description, ekstrakurikuler, absences, catatan wali kelas, and parent response (D-210, D-214 H1). Fase A may report without numbers (`report_cards.numeric_grades = false`).

**Grades.** A subject's rapor grade is the weighted mean of the summative lingkup materi average, STS, and SAS, by default 50/25/25, set per school in Pengaturan Asesmen. A component not held is dropped and the rest normalised. **A formative assessment can never be a component**; this is a server check with a test (D-205, D-290).

**Descriptions.** The competency description per subject is drafted from the highest and lowest TP achievement in the formative results (D-205). The AI draft sends only per-TP mastery levels for an anonymous "Murid A"; the real name is merged in after generation on the server (`ai-provider-engine.md`, privacy rule 2). The catatan wali kelas may also be drafted by AI from attendance counts, note types, and per-TP results, never names or personal data, and the homeroom teacher edits and approves it (D-213).

**Kokurikuler and ekstrakurikuler.** Kokurikuler is assessed on the 8 DPL; the rapor gets a description of dimensions strengthened and still developing (D-210, D-214 A5). Ekstrakurikuler records (activities, pembina, members, attendance, rapor description), with Pramuka offered by default (a school may replace it with another kepanduan, but one must stay, D-452), are built early in v1 (D-216); `report_extracurriculars` holds the rapor rows (D-205).

**Leger and sign-off.** Each guru mapel confirms their subject's grades, the wali kelas confirms the class leger, then the principal signs off and the leger locks. Rapor prints and exports always come from the locked version. Only the principal can unlock, with a logged reason. "Cek kesiapan rapor" checks the 12 components per student and warns but does not block (D-292).

**Exports.** v1 exports report-card data in SIGRAK's own Excel layout (D-144). The export in the import layout of **e-Rapor SD** and **RDM** (Rapor Digital Madrasah) is built right after slice 6 (Asesmen), since it removes double entry (D-218). Files for those systems follow the system's own spec (XP-24). Per-student files are named by class and roster number, never by name or NISN (D-107, XP-32).

**Kenaikan and kelulusan.** Kenaikan (naik, tinggal, lulus) and mutasi (masuk, keluar, pindah rombel) are drafts that can be edited and printed until *Tetapkan*; the kenaikan draft feeds the dewan guru meeting sheet and berita acara (D-215 H3, D-304). Grade 6 graduation covers SKL and ijazah data (D-215 H4). Savings balances follow the student; on graduation or leaving, a handover record is prepared (D-301).

**Slices:** P5-08, then the e-Rapor/RDM export task P4-10. Each feature's state is in the [feature inventory](../agent/feature-inventory.md).

### 4.8 TKA practice exam

**Who:** a teacher or the operator creates a session; the teacher proctors; grade 6 students take it on the exam site; the principal sees results.

**What it is.** A practice simulation of the national Tes Kemampuan Akademik for SD/MI, for drill. It does not have to match the official TKA exactly; the official framework (`docs/data/tka/kerangka-tka-sd.json`, Perka BSKAP 047/H/AN/2025) is a reference for item style, not a compliance target. Duration (75 minutes), item count (30), category limits, and scoring are practice defaults that teachers can change (D-089). It is the *Simulasi TKA* add-on (D-158). The target is the 2028 TKA season (D-162). The UI never says "TKA" alone, always "Simulasi TKA" (design system).

**The flow.**

1. **Siapkan soal.** Make a *Paket Soal TKA* with its template ([section 4.4](#44-ai-content-creation-keys-templates-wizards-documents-exports)), then check and edit it.
2. **Buat sesi.** Pick the package, the grade 6 class, date, time window, and duration. One session is one class of 10–25 participants (D-092). The package is **frozen** into `exam_items` when the session is scheduled; later edits never change a running exam (D-124).
3. **Kartu login.** The system prints one card per student (name, class, session, username, password), several per page, through the `exports` queue. Credentials work only for that session.
4. **Jalankan.** The proctor opens the session and reads out the current token: 6 characters derived from the session secret and the current 15-minute window (TOTP-style), so tokens are never stored (D-027). Students sign in on `ujian.sigrak.com` with username, password, and token. The proctor watches progress, can reset a stuck participant's login, or extend time for one participant; both are logged in `exam_events`.
5. **The exam client.** A plain TKA-like screen: question area, number grid, *ragu-ragu* flag, timer, A−/A/A+ font control at the standard default size (D-121). Item and option order is shuffled per participant, with stimulus groups kept together. Every answer autosaves with a sequence number (idempotent), so a reconnect resumes where it stopped. Time is enforced by the server; the client timer only displays it. No AI calls, no links into the app, nothing beyond the participant's own exam (D-027).
6. **Hasil.** Score 0–100 per subject, with partial credit for PGK forms, normalised and labelled as a practice estimate (D-030, D-042). Teachers and students see four levels: Istimewa, Baik, Memadai, Kurang. `exam_results` and exports store the official category (Baik, Memadai, Kurang) and the Istimewa predicate (95,00 or more) separately, matching the SHTKA (D-371, completing D-041 and D-042). The UI notes that these are practice results. Per-competency and per-item analysis, Excel and PDF export, and an optional copy into Asesmen.

**Integrity and capacity.** Exam-site login throttling is keyed by session and username, not by IP, because a whole class shares one school IP; Cloudflare rules allow bursts of 30–40 logins from one IP (D-054). Passwords are encrypted so cards can be reprinted, and purged 30 days after the session closes. The exam site is not installable as a PWA (D-093).

**Why students may use it.** Gemini's terms bar services likely to be used by people under 18. SIGRAK's answer: AI runs only in teachers' sessions *before* the exam to prepare questions; students receive finished, teacher-checked content and never use or trigger AI (D-124).

**Slices:** P5-06. Each feature's state is in the [feature inventory](../agent/feature-inventory.md).

Read more: [`content-engine.md`](content-engine.md#tka-practice-exam-cbt), [`docs/drafts/assessment-landscape.md`](../drafts/assessment-landscape.md), [`docs/drafts/administration-features.md`](../drafts/administration-features.md), D-026, D-027, D-030, D-041…D-047, D-089, D-092, D-111, D-124, D-144, D-205, D-213…D-218, D-286…D-295, D-301, D-304, D-344…D-351.

### 4.9 Portals: principal, operator, supervisor

**Who:** the principal, the operator, and the pengawas, through the role switch. All three read the same data the teachers produce, through the same services, so every role sees the same numbers (`legacy-upgrade-01.md` §1, rule P1).

**Portal sections** (product concept):

| Portal | Sections |
|---|---|
| Kepala Sekolah | Ringkasan, Pantau Guru, Validasi, Supervisi, Program Sekolah, Agenda & Rapat, Buku Sekolah, Data Sekolah, Pengaturan Sekolah (cetak, langganan) |
| Operator Sekolah | Tahun Ajaran, Kelas, Guru (undang), Jadwal, Kaldik, Profil Sekolah |
| Pengawas | Sekolah Binaan, Pantau (read-only), Validasi, Supervisi, Laporan Kepengawasan |

Later decisions add Pusat Tindak Lanjut, Arsip Tahun Ajaran, and PKKS for the pengawas (`legacy-upgrade-01.md` §4).

**Watching completeness.** *Ringkasan* and *Pantau Guru* read the completeness service (D-263) with the window Semester ini by default; principal and pengawas may also pick a free date range for prints (D-264). Pantau Guru shows readiness counts per teacher (D-270), lost JP per not-done reason (D-268), and trends from the weekly snapshots (D-265). The principal gets no readiness Kabar; teachers do (D-271). The supervisor and the console see school totals only.

**Reminders and follow-up.** A *Pengingat* from the principal to a teacher moves Terkirim → Dibaca → Ditindaklanjuti; the pengawas sends pengingat to the principal, never to teachers; at most one per item per teacher per week; the word "teguran" is never used (D-311). *Pusat Tindak Lanjut* is one follow-up list per role that reads existing records (RTL from supervision, the school programme, pengawas visits, PKKS, returned validations), with no new table (D-310).

**Validation and comments.** Two separate flows:

- **Curriculum validation (D-019).** Only school-changed or school-added curriculum goes guru → kepala sekolah → pengawas, with a note on every return.
- **Pengesahan dokumen (D-281).** RPM, Prota, Promes, rencana asesmen, and Berkas Administrasi can be sent with *Ajukan pengesahan*. The principal approves or returns them in the Validasi queue. Approval stores a SHA-256 hash of the revision and a 10-character code; prints carry a QR, the code, and "Disahkan melalui SIGRAK, [tanggal]" only while the active revision equals the approved one. `/verifikasi/{code}` works only after login, for the school's members and its assigned supervisor. Only the principal can revoke. The term is "pengesahan dokumen", never "tanda tangan elektronik". Approved revisions are never pruned (D-153).

Principal and supervisor can comment on any document (`document_comments`).

**Supervision instruments.** The principal supervises teachers with 18 instruments, S-00…S-17, shipped together as editable templates (D-221, D-222): the programme and schedule, document reviews (CP–TP–ATP, Prota/Promes, RPM, assessment, analysis and follow-up, kokurikuler), the observation cycle (pre-observation, observation, post-observation, RTL monitoring), reflections, murid feedback, the wali kelas administration check, and the school recap and follow-up programme. Scales: classroom observation uses the 3 Ruang GTK levels (Belum dilakukan, Dilakukan tetapi belum efektif, Dilakukan dan efektif); document reviews use 1–4 with descriptors; checklists keep 0/1/2; final bands 91–100 Sangat Baik, 81–90 Baik, 71–80 Cukup, below 71 Kurang (D-223). Only the principal observes; the pengawas sees school recaps only (D-224). For S-01 and S-15 SIGRAK suggests scores from the completeness data, and an item counts only after the principal confirms it (D-312). A findings bank of ready phrases per item, editable, no AI (D-313). The Kudus instrument set is a regional variant (D-327).

**Principal supervision (PKKS).** The pengawas supervises the principal in v1 with a PKKS / supervisi manajerial instrument set drafted from current rules, kept as templates with regional variants (D-308, D-324). Items SIGRAK does not produce (dokumen pendirian, RKAS, SPJ BOS, letters, guest book) are scored by hand with an optional evidence upload; items backed by SIGRAK data get a suggested score the pengawas confirms (D-328). A *Kinerja Kepala Sekolah* evidence download serves Ruang GTK (D-308).

**Other principal and operator features (D-217).** Supervisi akademik for Pembelajaran Mendalam; bukti dukung kinerja download for Ruang GTK; pembagian tugas with JTM and an SK generated from SIGRAK data (wali kelas JTM 2 in SD and 6 in MI by default, D-212); budaya sekolah aman with tata tertib, SOP, and an internal incident log (no public channel); complete student transfers with the 14-working-day Dapodik reminder; school inventory; a cross-school recap and Pembelajaran Mendalam mentoring for pengawas; the starter KSP template (D-209). The principal can download every teacher's Berkas Administrasi for a semester as one ZIP (D-279). Game kelas usage per class and subject appears for principal and pengawas (D-178). Penyusun and evaluasi KSP come after v1.

**Arsip Tahun Ajaran.** A closed academic year becomes read-only: viewable and downloadable, not changeable. Rapor, leger, graduation data, and buku induk are never deleted automatically; supervision and PKKS results are kept at least 5 years (D-318).

**Slices:** the operator's Guru, Tahun Ajaran, Kelas, and Jadwal pages come with the foundation; everything else is P5-09, with P4-08 for the per-item descriptors. Kaldik is P5-03i. Each feature's state is in the [feature inventory](../agent/feature-inventory.md).

### 4.10 Internal console and business

**Who:** Tim SIGRAK.

**The console.** The staff console at the root of `admin.sigrak.com`, sign-in at `/masuk`, behind the `staff` guard and Cloudflare Access; operations views sit behind the same guard on the same host (D-048, D-164). Phase R2 rebuilds it on the new stack. Pemilik and Admin edit staff powers on the "Peran" page and staff scopes on the staff detail page; Admin's changes wait for Pemilik's approval (D-314, D-481, D-561, D-578, D-580). Feature switches are on "Sakelar fitur" (`/sakelar-fitur`, D-577), texts and terms on "Teks dan istilah" (`/teks-istilah`, D-583).

**Console context and per-level edits.** The context picker in the top bar sets where a page looks and writes: Nasional (the national level), one Wilayah or one Sekolah, kept in the URL as `?konteks=global`, `wilayah-<id>` or `sekolah-<id>`. Staff see only contexts inside their role scopes; a page falls back to the last valid context, while a form that writes checks the posted context exactly and refuses a malformed or out-of-scope one (D-588, D-589). Staff whose region or school scope is gone or was never set get a notice in place of the picker and an empty state on the pages that follow the context, never the Nasional values; the rest of the console keeps working (D-594). "Pengaturan" (`/pengaturan`) lists every setting the person may view, grouped and searchable, with its value and source at the context. Edits ("Atur untuk konteks ini", "Kembalikan ke nilai turunan", "Kunci untuk tingkat di bawah" at Nasional and Wilayah) collect in a sticky bar and go to one Ringkasan perubahan; the page offers only what the change flow would accept. In a Sekolah context "Teks dan istilah" edits that school's terms; texts have no Wilayah level. The template editor opens the level whose version applies to the context (D-590).

**Console structure (D-565, D-569, D-587).** The sidebar shows Ringkasan and Persetujuan on top, then Favorit and the service groups Sekolah dan pengguna, Konten dan kurikulum, Bantuan, Bisnis (hidden while empty), Pengaturan, Tim dan akses and Sistem; the settings pages are sidebar items of Pengaturan. Persetujuan carries a count, in the sidebar and the top bar: every waiting usulan for Pemilik, the person's own for other staff. "Semua layanan" lists every service the person may open with a search and a star to pin it; Favorit holds at most 12 pins per person. Breadcrumbs read group › service › record › tab; a phone shows only the parent link. On staging a striped bar at the top of every page says "Staging. Perubahan di sini tidak sampai ke sekolah." and the tab title starts with "[Staging]". The palette adds Wilayah and Usulan perubahan to data search, a "Pengaturan" group over the registry (opening the page that edits the setting) and a "Tindakan" group that opens pages and never applies a change.

**Resource pages and logs (D-560, D-591).** The detail pages of a school, a staff member and a help request share one header and fixed tabs (`?tab=`): Ringkasan, Pengaturan (school only, read-only, with "Ubah di Pengaturan"), Aktivitas and Riwayat versi; a tab the person may not open is left out. The central Log aktivitas (`/log-aktivitas`, `audit.view`) filters by staff, type of change, data type, level, school and date, keeps saved views, and opens each row in a side sheet with the items, the approver and the usulan. "Pulihkan" there undoes one change while it is still the newest at its target; "Pulihkan versi ini" in Riwayat versi puts a whole version back. Both go through the Ringkasan; secrets are never shown or restored.

**Persetujuan inbox (D-561, D-568, D-592, D-594).** `/persetujuan` has the tabs Menunggu, Terjadwal, Selesai and Usulan saya; staff other than Pemilik see only Usulan saya. One rule decides who may open it, Pemilik or any power that may look at an usulan; the menu, the top bar, the palette and every inline link follow it, and without it the inline text reads "Menunggu persetujuan Pemilik". Each usulan shows its type, context, author and dates. Usulan saya lists only changes that waited or wait for a decision, not those that took effect directly. A Darurat usulan is pinned on top and emails every active Pemilik once, with no value in the mail; whether it is urgent is read from the stored usulan, and a proposal that cannot get the mail lock within 5 seconds is refused with "try again". Pemilik approves or rejects one or many with one code or one required reason, and each row gets its own result. An usulan whose value changed since it was sent stays waiting with three values; "Setujui dengan nilai sekarang berubah" approves it over the value Pemilik saw. "Batalkan jadwal" cancels a scheduled change. Pemilik's Terjadwal also lists the schools' scheduled changes, with a "Sumber" filter and a "Sekolah" chip, and may cancel them; they never join a bulk action. On a phone each usulan opens as a page (`/persetujuan/<id>`), on a laptop as a side sheet.

| Console feature | Decision |
|---|---|
| Wilayah, Sekolah, Akun staf | P5-03a, D-339 |
| Anggota sekolah, Undangan, Penugasan pengawas | P5-03b |
| School directory, Sebaran sekolah, Peta sekolah | D-169, D-170 |
| Template registry and prompt overrides | D-013 |
| AI model per purpose with ordered fallbacks, logged | D-315 |
| Kesehatan Sistem (queues, failed jobs, disk, generations, AI errors, last backup) | D-316 |
| Curriculum console: compare, publish, roll back, impact, JP audit | D-317 |
| Retention settings per data type, logged | D-318 |
| Targeted Kabar (all, kabupaten, kecamatan, level, roles) | D-319 |
| Minta Bantuan with Baru, Diproses, Selesai | D-320 |
| National holidays and region calendars | D-253, D-466 |
| Pengawas requests for sekolah binaan | D-309 |
| Plan mapping core/add-on per feature (`features.plan_mapping`) | D-211, D-576 |
| Sakelar fitur, Matikan darurat, public-site flags | D-559, D-576, D-577 |
| Editable power matrix (Peran) and staff scopes through the change flow | D-578…D-580 |
| Service groups, Favorit, "Semua layanan", Persetujuan count, staging bar | D-565, D-569, D-587 |
| Palette over settings and actions, Wilayah and Usulan perubahan | D-506, D-588 |
| Context picker (Nasional, Wilayah, Sekolah) and Pengaturan: every setting edited at the console context, with resets and locks | D-588, D-589 |
| Resource pages with tabs, central Log aktivitas with restore, Riwayat versi with compare | D-560, D-591 |
| Persetujuan inbox: tabs, Darurat email, changed values, bulk results; one gate for menu, palette and links, schools' scheduled changes | D-561, D-568, D-592, D-594 |
| Teks dan istilah: national-level text overrides with checks, preview and reset; a school's terms in a Sekolah context | D-563, D-581…D-583, D-590 |
| Templat: message templates per national level or Wilayah, with fields, preview and versions; the editor follows the console context | D-564, D-585, D-590 |
| Twelve staff roles with scopes, 2FA | D-338…D-343 |

**AI providers for staff.** Besides Gemini, the AI module gets two adapters for console use: an OpenAI-compatible adapter (base URL, key, model; covers OpenAI, OpenRouter, DeepSeek) and an adapter for one further commercial model provider's own API. An admin can test keys of these providers and pick them as model or fallback per purpose, with every change logged. **Teacher keys stay Gemini only** (D-023). Before a purpose that runs on teachers' generations uses a Tim SIGRAK key from another provider, the owner decides who pays (D-326). Tests of model settings always use a Tim SIGRAK key, never a teacher's key (D-315).

**Support.** Support views a school's data read-only under the school MoU, religion and health hidden, one internal row per support session (D-341). The help-request status is visible to the sender (D-320).

**Trial, subscriptions, add-ons.** `subscriptions` has exactly one owner (a school, a user, or a supervisor) and a plan ∈ {`trial`, `game_trial`, `teacher`, `school`, `cluster`}; `school_addons` holds a school's add-ons per academic year and needs an active school subscription (data model). A small entitlement check reads both before a feature, a generation, or an export is used (architecture). After the trial an account can only view and download (D-157). The feature-to-plan mapping comes from the console (D-211).

**Manual payment.** Penjualan records a payment claim; Keuangan, or the owner, confirms it, and the tier is activated (D-091, D-340). No payment gateway in v1.

**Mode Contoh.** A seeded demo school with fictional data only, for sales demos. AI calls are allowed with the salesperson's own Gemini key under the same key rules as teachers (D-090). Demo data lives only in factories and a demo seeder that never runs in production (DB-14).

**Partners.** Referral codes and partner reports for teacher communities and resellers, designed in a later task (D-342).

**Slices:** P5-10 (trial, subscriptions, add-ons, manual payment, Mode Contoh) and the console features, many of them alongside P5-04 and P5-09. Each feature's state, including the first-admin command and the three starting staff roles, is in the [feature inventory](../agent/feature-inventory.md).

Read more: [`product-concept.md`](product-concept.md#navigation), [`docs/drafts/teacher-supervision-instruments.md`](../drafts/teacher-supervision-instruments.md), [`docs/drafts/administration-features.md`](../drafts/administration-features.md), [`docs/drafts/internal-roles.md`](../drafts/internal-roles.md), [`docs/drafts/legacy-upgrade-01.md`](../drafts/legacy-upgrade-01.md), D-019, D-090, D-091, D-157…D-159, D-209…D-212, D-217, D-221…D-224, D-263…D-271, D-278…D-281, D-308…D-328, D-338…D-343, D-459.

## 5. Architecture

### 5.1 The stack after the overhaul

SIGRAK is rebuilt in phase R (D-388…D-421). The product rules in this handbook stay; only the stack changes. The first build was removed from the repository and nothing is ported from it; every part is built fresh on the new stack (D-407, D-411). The new app is built at the repository root, starting with the R0-05 skeleton.

| Part | Choice | Decision |
|---|---|---|
| Backend | AdonisJS 7, Node 26 LTS, TypeScript strict, one modular monolith | D-388 |
| Process roles | One image: `web` (`app.` + `admin.`), `exam` (`ujian.`), `worker-ai`, `worker-exports`, `worker-default`, `scheduler` | D-388 |
| Queues, realtime | BullMQ on Redis; server-sent events through Transmit for AI progress and chatbot streaming | D-388 |
| Database | PostgreSQL 18 with pgvector and JSONB; row-level security as a second tenancy wall | D-398, D-412 |
| Frontend | React 19 + Inertia, React Compiler; no SSR for the app; the public site (sigrak.com), sign-in and error pages render on the server with Inertia SSR (`config/inertia.ts`, `inertia/ssr.tsx`, bundle in `build/ssr`), heavy 3D/map/canvas blocks only inside `ClientOnly` | D-389, D-503 |
| UI | Tailwind 4 + shadcn/ui (Radix), Motion, Sonner, Vaul, cmdk, TanStack Table + Virtual, Recharts; shadcn/studio Pro blocks (`radix` variants, only those the app uses, restyled); Hugeicons Pro (Rounded Stroke and Rounded Solid) | D-390, D-402, D-434, D-494, D-503 |
| PDF | Typst (CLI on the server, WASM for browser previews); A4 default and F4 | D-450, D-478 |
| Tests | Japa, run by GitHub Actions on every PR to `main` | D-084, D-388 |
| Server | nginx, Docker and `cloudflared` on Ubuntu 26.04; staging on its own VPS; cold standby; guides in `docs/server/` | D-391, D-413…D-419, D-497 |
| Versions | Latest LTS or stable, pinned exactly; app releases in CalVer `YYYY.M.PATCH` | D-412, D-420 |

The app serves three front ends on three hostnames, each with its own guard ([section 2.4](#24-guards-and-hosts)). The only outside services the server calls are the Gemini API on teachers' keys, the owner's OpenAI-compatible API for the chatbot (D-393), and the mail server.

### 5.2 Front ends

- **School app:** React pages through Inertia, TypeScript strict, Tailwind tokens and shadcn/ui components. It must feel like an SPA: persistent layouts, prefetch, deferred props with skeletons, optimistic updates with undo, view transitions (D-389). UI text comes from `lang/id` through one `t()` helper (D-080, D-097).
- **Exam client:** its own entry on `ujian.`, its own guard, sharing no bundle with the school app (D-027, D-048). It is a low-priority add-on (D-392).
- **Staff console:** on `admin.`, rebuilt in R2 with the twelve roles and scopes (D-338…D-343), in the brand colour (design system).
- **Game runtime:** vanilla JS and CSS per game template, typed with JSDoc and `// @ts-check`, playable standalone and offline (D-011).
- **Libraries:** three.js, react-three-fiber and cobe (3D and globes), KaTeX, Recharts (with Apache ECharts lazily for heavy charts only), Motion, cmdk, dnd-kit, TanStack Table and Virtual, Hugeicons Pro, Plus Jakarta Sans, and an Arabic font, all pinned to exact versions and bundled, never from a CDN; heavy ones are lazy-loaded, and 3D, maps and canvas charts render only on the client (D-033, D-083, D-402, D-503, SV-11; [client-only blocks](design-system.md#client-only-blocks)). PDF charts use Typst's own plotting. shadcn/studio Pro files are kept whole in `vendor/shadcnstudio/`; only the `radix` variants the app uses are copied into `inertia/` and adapted there, with no CLI and the licence kept outside the repository, and each is listed in `THIRD_PARTY_NOTICES.md`; icons come only through `inertia/components/icon.tsx` (D-494, [design system](design-system.md#stack-mapping)). Shared behaviour (command palette, shortcuts, optimistic updates, autosave, tables, drag and drop) follows [interaction patterns](interaction-patterns.md).

### 5.3 Module boundaries

```
AI          Gemini only: keys, selection, errors, privacy guard,
            usage logs. Knows nothing about education.
Content     Templates, generation pipeline, export.
            Knows nothing about Gemini.
Tenancy     School context, school scope, memberships, invitations
Curriculum  Import, versions, subjects per grade, school changes
Classroom   Di Kelas: attendance, journal, notes, offline sync
Exam        TKA sessions, snapshot, cards, token, scoring
Calendar    Effective days, conflict checker
Progress    Completeness ledger, progress report
Console     Staff console only
```

Exam and Classroom never depend on AI; Content uses AI only through one gateway (D-027, D-116); the staff console passes the school rules only through its own database role (D-470). The folder layout of the new app comes with the R0-05 skeleton and the R4 architecture doc.

### 5.4 Queues and the scheduler

- Three queues, each with its own worker role: `ai` (generation), `exports` (PDF, DOCX, Excel, game HTML, Berkas), `default` (mail, notifications, scoring, imports, the draft timetable). Long AI calls never block exports or mail (D-388).
- A generation runs one step per job and queues the next; a crashed worker's step resumes in about 17 seconds, and a worker restart neither loses nor repeats a step (D-451). Progress reaches the browser through server-sent events.
- Worker timeouts sit above the longest AI client timeout (180 s for long RPM steps).
- The `scheduler` role runs scheduled work: the stuck-step sweeper, revision and usage-log pruning, exam housekeeping, export cache cleanup, and later the weekly completeness snapshot and the Monday Kabar (D-265, D-271).
- Cache, sessions, queues, and AI state are kept apart, so clearing the cache never wipes sessions, jobs, or key cooldowns (D-053). Queues and sessions live in a Redis that never evicts; caches that can be rebuilt live in a separate Redis (D-480).
- Long AI queue waits raise an alert (D-467).

### 5.5 PDF engine

Typst renders every PDF: the CLI on `worker-exports` for final files (until the first document preview of P5-04 also in `web`, for the sample page of the document templates), and the WASM compiler in the browser for previews, loaded only on preview pages. Fonts are pinned, never taken from the system; formulas are stored as LaTeX and converted to Typst; Arabic for MI prints correctly but cannot be copied or searched (D-450, D-478). A PDF is built from content JSON, never from a screenshot, with every asset bundled and no network access while rendering. Only Berkas Administrasi merges PDFs (D-280).

**The compile service (D-586).** `compileTypst` (`app/services/documents/typst_compiler.ts`) is the one way the server runs Typst. Each compile gets a fresh temporary folder with `main.typ`, the sources it imports (`frame.typ`), `data.json` and the image files it reads (the letterhead), and runs `typst compile --root <folder> --format pdf|png main.typ -` (PNG at 110 ppi, first page only). The child process gets only `PATH`, `HOME`, `TMPDIR` and the `TYPST_*` variables (the font settings and package paths) from the environment, so no secret of the app reaches it. The binary is `TYPST_BIN` when set (an optional variable of `start/env.ts`), else `typst` on the path. The image and CI set `TYPST_FONT_PATHS` to the pinned fonts with `TYPST_IGNORE_SYSTEM_FONTS=true` and `TYPST_IGNORE_EMBEDDED_FONTS=true`; CI installs the same Typst release (0.15.1, checked by sha256) and Liberation fonts as the `Dockerfile`, and `.claude/cloud/setup.sh` does the same for cloud sessions. A source that imports a package (`@preview/…`) is refused before Typst runs, so nothing is downloaded. A compile is killed after 15 seconds and its folder is removed afterwards. One compile runs at a time in the `web` role (`APP_ROLE=web`, containers of 640 MB) and two at once in the other roles; the others wait for a slot, at most 20 seconds each, in two lanes: the compile checks of proposals and applies go ahead of every waiting preview. A check is refused at once when eight checks already wait; a preview when eight compiles wait in all, so previews never take the places a check may wait in. A compile names its account (`account`, `staff_<id>` or `school_user_<id>`; a preview also sets `preview: true`): one account has at most one compile check and one preview running or waiting, and a second of the same kind gets `compile_busy` at once. A proposal compiles for its proposer and a decision for its decider; the scheduled job names no account. `typstQueue()` reports the running compiles and both lanes. Measured peak for one compile of the sample page with an 8000 × 2000 px letterhead: about 147 MB for an RGBA PNG as a PDF and 109 MB as the PNG preview; 76 MB and 96 MB for a JPEG. A full queue or a wait that runs out returns the refusal `compile_busy` ("try again later"), which never closes a request (§5.9); any other failure returns `compile_failed`. Only Typst's first diagnostic goes to the log (the first non-empty line of its output, cut to 300 characters, `firstDiagnostic`), never to the page. Never compile inside a database transaction, since a compile can hold a connection and row locks for seconds: read what the page needs in a short transaction and compile after it ends (§5.9). Besides `worker-exports`, the `web` role compiles too, until the first document preview of P5-04: the sample page that checks and previews a document template (§5.9, D-450).

**The print frame.** `resources/typst/frame.typ` is the shared frame of every SIGRAK document: paper (A4, or F4 at 215 × 330 mm), font, the letterhead across the text width at the top of the first page and at most 4 cm high, the footer line with page numbers and the signature block (one signer on the right; two side by side with the principal on the left; three with the principal centred below). A document's source imports it and starts with `#show: framed.with(data)`. Every text and value comes from `data.json` (`json("data.json")`) and is set as plain text, never spliced into source; the footer's `{halaman}` and `{jumlah_halaman}` are filled by Typst, every other field before. `resources/typst/sample.typ` is the sample page (a heading, two paragraphs of neutral text and the signature block, no pupil data); `app/services/documents/sample_page.ts` builds its data and `frame_state.ts` the frame of a school from its document templates and print settings.

### 5.6 PWA and offline

The school app is an installable PWA (manifest, icons, service worker). The exam site is not installable (D-093). The service worker caches the Di Kelas shell; IndexedDB holds today's data and the offline queue, synced by `client_uuid` through the web session and CSRF (D-016, D-051, D-289). A "Versi baru tersedia" banner reloads after syncing (D-321). Details are in [section 4.5](#45-in-class-di-kelas-offline-sync-attendance-journal-observation-class-tools).

### 5.7 File storage

Files holding pupils' personal data (evidence, imports, exports with names) live in IDCloudHost Object Storage in Indonesia, not on the VPS disk; the encrypted backups go there too. Cloudflare R2 holds only files without personal data and the monthly encrypted second copy of the backups; staging uses Backblaze B2. The code works with any S3-compatible store (D-484). Exports are cached in `document_exports` by content hash and served through an authorized route, never a public URL. Storage use is bounded by retention settings (D-318) and the 7-day Berkas file life (D-278); portfolio photo limits are still to be designed.

### 5.8 Security boundaries in short

Three guards with separate tables and host-only cookies; login-only; fail-closed tenancy with a school scope in the app and row-level security in the database (D-398), policies on every action, and an IDOR test per resource; roles from memberships; sensitive data rules ([section 2.6](#26-visibility-of-sensitive-data)); write-only AI keys; prompt privacy; AI output rendered as text only; exam isolation; no-network game files; PDF rendering without network access; Cloudflare WAF and no public IP. The full table comes with the R4 architecture doc.

### 5.9 Configuration first

SIGRAK is configured from the panel with as little hardcoding as possible (D-557). Every setting is an entry in one registry in code with its key, type, code default, allowed levels, who may change it and whether it has a preview. A value may be set globally, per region, per school or per user; the nearest level wins unless a higher level locked it (D-558). Staff changes other than Pemilik's are proposals that Pemilik approves (D-561); every change has a summary, a version history and restore (D-560). Only encryption, server secrets and server tuning stay in code and env, and env wins where both exist (D-431). Legal floors and security safeguards are settings only Pemilik changes; Pemilik always has 2FA (D-568). RS-73 built the core for settings, RS-74 feature switches, the power matrix and staff scopes on it, and RS-75 texts and terms; templates (RS-76) and the full screens (RS-77) follow, all before R5 (D-566).

**Where things live.**

- **Registry:** one file per area in `app/configuration/registry/` (`schools_users`, `content_curriculum`, `business`, `settings`, `appearance`, `system`, `integrations`, `ai`), joined in `registry.ts`. An entry is a `SettingEntry` (`types.ts`): `key`, `type`, `default`, `levels`, `lockable`, `changeBy`, `ownerOnly`, `schoolApproval`, `preview`, `group`, and where needed `env`, `appliesOn`, `contrastPairs`, `cacheTtl`, `allowed`. Types check structure only, never a business range (D-557, D-570). A boot check stops the app on a broken entry (duplicate key, a default that does not fit its type, a secret with a default, a colour without contrast pairs).
- **Labels:** `resources/lang/id/setting_labels/<file>.json`, one file per registry file, nested by key with `label` and `help`, served as `settings.<key>.label`.
- **Values:** the tables in [`data-model.md`](data-model.md), section "Configuration".

**Reading a setting.**

- `settings.get(key, context)` returns the value in force: the env var when the entry names one and it is set, else the nearest level on the chain (person, school, Wilayah, national) unless a level above locked it, else the code default. The context names `schoolId`, `userId` or `staffUserId` (and `chain` or `client` when the caller has them).
- `settings.getMany([...keys], context)` reads several keys of one context with one stamps query; use it where a page reads more than one.
- `settings.getSecret(key)` decrypts a secret-bearing entry inside a staff transaction. `get` refuses those entries; a page shows only `hintOf()` from `app/integrations/store.ts` ("set" and the last four). Never put a secret in props or a log.
- Values are cached per process for 30 s (`cacheTtl` per entry) and checked against `config_stamps`; a failed read keeps the last good value. A check that must not switch off silently passes `failClosed` (Turnstile).
- An entry with `appliesOn: 'restart'` is read once at server start (session lifetimes, the upload limit); a change applies at the next restart (D-574).
- The theme reaches the first paint from the server page (`resources/views/inertia_layout.edge`): `app/configuration/shared/theme.ts` writes only the `theme.tokens` values that differ from `tokens.css` (none for the default theme), and the person's `light` or `dark` class lands on `<html>` (D-575).

**Changing a setting.** Nothing writes `setting_values` directly, except a person's own preferences (`settings.setForPerson`).

1. A console form calls `draftChange()` (`app/controllers/staff/setting_changes_controller.ts`). The settings editor (`/pengaturan`, `app/configuration/settings_editor.ts`) sends all its edits as one draft at the exact target of the console context; it runs the rights check as a dry run (`changeRefusal` in `changes.ts`) so it never offers an edit that propose would refuse (D-589). The change is kept as a session draft, and Ringkasan perubahan opens (`/pengaturan/ringkasan`): old → new, who is affected, an optional start time.
2. `app/configuration/changes.ts` picks the route. Pemilik applies at once with a fresh 2FA code (one code per batch, never accepted twice). Other staff send an usulan to Persetujuan (`/persetujuan`) while `approvals.staff_changes_need_owner` is on (D-571). Pemilik approves it there with a fresh code or rejects it with a note.
3. In a school, Pengaturan sekolah (`/pengaturan-sekolah`) uses the same editor: every edit goes into one draft, posted to `POST /pengaturan-sekolah/ubah` (1 to 50 items), and its Ringkasan opens at `/pengaturan-sekolah/ringkasan`. The principal applies at once without a 2FA code; the operator's entries marked `schoolApproval: 'principal'` wait on the school's Persetujuan (`/persetujuan`), where the principal decides each request (D-593).
4. An approved change with a start time waits as "Terjadwal"; the minute job `apply-scheduled-setting-changes` re-checks and applies it (D-573).
5. Each applied item writes a `config_versions` row and an audit row with old → new. Riwayat versi (`/pengaturan/riwayat`) restores a version as a new usulan. Schools read their own log at `/log-pengaturan` (D-562).

Seeders and server code use `applyFromServer`, which is recorded in the history too.

**Packages (D-575).** Settings tried on staging reach production as a signed file, on the console page Paket pengaturan (`/pengaturan/paket`; rules in `app/configuration/packages.ts`).

- **Export** (`/pengaturan/paket/ekspor`, power `config_packages.export`) is refused on production. The staff member picks stored national-level, Wilayah and school values; anyone but Pemilik sees only national-level values and those inside their power's area. Secrets, entries with an env name and person-level values never travel; scopes travel as Kemendagri region codes and NPSN. The JSON file carries a SHA-256 checksum of its items and an HMAC-SHA256 signature under `CONFIG_PACKAGE_KEY`, which must be the same value of at least 32 characters on both servers; without it, export and import are refused.
- **Import** (`/pengaturan/paket/impor`, power `config_packages.import`) refuses the whole file when it is over 1 MB or 500 items, has another format version, or was changed or signed with another key. Each item is then checked as if the importer had made the change by hand: type and rules, locks, and the importer's own powers and area. Items that fail, unknown keys, keys that may not travel, scopes not found (region codes match only active regions) and values equal to production's are listed as skipped, never guessed. A refused file, or one whose items are all skipped, stores no row.
- The rest opens the Ringkasan as one usulan (`origin = package`). Pemilik confirms their own import with a fresh 2FA code; anyone else's waits for Pemilik whatever `approvals.staff_changes_need_owner` says. Both directions are kept in `setting_packages` and the staff log.

**Feature switches (D-559, D-576, D-577).** A switch turns a feature on or off for all of SIGRAK, a plan, a level, a region, a school, or a share of schools (gradual rollout).

- **Entries:** `app/configuration/features/entries.ts` lists each switch (`features.<name>`): its group, code default, allowed targets, optional `env` (wins both ways, D-431) or `envOff`, and its D-158 add-on if it is one. `features/registry.ts` checks the list at boot like the settings registry. Labels are `label` and `help` in `resources/lang/id/features.json`.
- **Reading:** code asks `features.enabled(key, context)` (`app/configuration/features/service.ts`) and never reads `feature_targets` itself; `features.evaluate` also says which step decided. `features.of(ctx)` gives a request's context (the active school or the signed-in person) and remembers each answer for the request. `requireFeature(ctx, key)` (`features/http.ts`) answers 404 when the switch is off, as if the page did not exist. Menus, the account menu and the palette hide items behind an off switch through the shared `features` prop.
- **Order (§6.1):** the pure evaluator `features/evaluate.ts` runs env, a national-level off, a locked region, school, region (kecamatan first), level, plan, rollout, then a national-level on or the code default. The plan cap applies after every step; until R5 records plans every school holds every add-on (D-576). A rollout hashes the feature and the school (a teacher without a school: the person) with SHA-256, so a school keeps its answer as the percent grows.
- **Cache:** targets are cached per process and checked against the `features` stamp; a database error keeps the last answer, else the code default.
- **Changing:** a target change is a change item `subject_kind = feature` through the same Ringkasan, Persetujuan, history, Pulihkan and schedule as settings. Switch changes need `features.manage`; everyone but Pemilik waits for Pemilik, whatever `approvals.staff_changes_need_owner` says. "Matikan darurat" is a locked national-level off: Pemilik applies it with a fresh code, others send an urgent usulan. Switch targets travel in setting packages with stable codes (plan, level, Kemendagri region code, NPSN).
- **Adding a switch:** add the entry to `entries.ts` (key of at most 80 characters, the narrowest targets), its `label` and `help` in plain Indonesian, a `requireFeature` or `features.enabled` check where the feature starts, the `feature` field on its menu item when it has one, and a test of both answers.

**The power matrix (D-314, D-578, D-579).** Which role holds which power is data in `role_powers`, edited on "Peran" (`/peran`).

- **Reading:** `roleHas` (`app/staff/powers.ts`), and `staffCan` (`app/staff/access.ts`) through it, read the stored cell, else the code default in `POWERS`. `app/staff/power_matrix.ts` keeps the matrix in memory and reloads it only when the `powers` stamp moved, so a change applies on the next request. Code outside a request (a job, a command) that checks staff powers calls `powerMatrix.check()` first, or loads the staff member with `loadStaffAccess`.
- **Changing:** a cell change is a change item `subject_kind = role_power`, key `<role>:<ability>` (`app/configuration/role_powers.ts`). It needs `access.manage` reaching every school, or Pemilik; everyone but Pemilik waits for Pemilik. Refused on propose, apply and schedule: Pemilik's column, removing `access.view` from a role, and a non-Pemilik changing a role they hold. "Kembalikan ke matriks awal" proposes the code matrix; for a non-Pemilik it skips the roles they hold. Role powers travel in setting packages; an export includes them only for Pemilik or staff with `access.view`.
- **Fixed in code:** Pemilik holds every power except recording a payment; only Pemilik grants or removes the Pemilik role, or disables, resets or sends a password link to a Pemilik account; the last active Pemilik with 2FA is never disabled or loses the role or the 2FA; D-339 and D-340 stay code checks.
- **Adding a power:** add it to `app/staff/abilities.ts` and give its starting holders in `POWERS`. It starts with that default for every role until someone changes it on Peran. Taking a seeded power away from a role later needs a forward migration or an usulan, not only a code change (D-579).

**Staff scopes (D-580).** The scope of one role a person holds (regions, schools, levels, fields) is a change item `subject_kind = staff_scope`, key `<staff id>:<role>`, value the whole cleaned scope (`app/configuration/staff_scopes.ts`).

- The scope dialog on the staff detail page drafts the change and opens Ringkasan, like any other change; the page shows a waiting usulan and a locked edit with its reason.
- Rights: Pemilik, or `access.manage` reaching every school; everyone but Pemilik waits for Pemilik. Refused on propose, apply and schedule: one's own assignments, a Pemilik's assignments unless the proposer is Pemilik, an account with a high role without `staff.manage_high`, and a role the person no longer holds.
- Applying writes the assignment and bumps `staff_role_assignments.scope_version`; a draft on an older version is refused as out of date. History opens with `staff.view`; Pulihkan needs `access.manage` and works while the assignment exists.
- `staff.scope_levels` (Pemilik only, default SD and MI) and `staff.scope_fields` (`access.manage`, default every field in code) decide which levels and fields a scope may name. A value taken off a list stays on the assignments that hold it.
- Granting and removing a role stay direct actions under `staff.manage`. Staff scopes never travel in setting packages.

**Texts and terms (D-563, D-581…D-584).** A text in `resources/lang/id` can be replaced without a release: at the national level for any key, or at one school for a term the registry marks. The code is in `app/configuration/`: `texts.ts` (term registry, status, the `texts` service), `text_console.ts` (the console list), `text_preview.ts` (console and public-site preview) and `school_terms.ts` (Istilah in Pengaturan sekolah and the school preview); the checks are in `app/services/i18n/copy_checks.ts`.

- **Resolution:** a term resolves as the school's override → the national-level override → the Profil Jenjang term → the lang file; any other text as the national-level override → the lang file. Only an `active` override applies: one whose stored `default_hash` no longer matches the lang file is "Teks bawaan berubah", one whose key is gone is "Tidak dipakai lagi", and both wait until someone saves them again or resets them. Keys of server-only namespaces (`validation`) are never overridden.
- **Terms:** `TERM_REGISTRY` in `texts.ts` lists key prefixes under `common.terms.` (to start `common.terms.homeroom_teacher.`); `termKeys()` gives every term key. Copy never hard-codes a term; it takes it as a parameter (`levelTermParams`, `app/services/i18n/level_terms.ts`). Server code that needs a school's term calls `texts.termFor(schoolId, key, profileTerm)`. To make a new key replaceable by schools, put it under `common.terms.` and add its prefix to `TERM_REGISTRY`; row-level security refuses school rows outside `common.terms.`.
- **Delivery:** `messagesWithTexts` (`app/middleware/translations_middleware.ts`) merges the overrides into the Inertia `messages` prop on the server, so the browser needs no second request or cache. App pages get the signed-in member's school terms; the console and the public site get national-level overrides only. The overrides are cached per process on the `texts` and `texts:school:<id>` stamps (30 s, then one stamps query); a change on this process clears the cache at once. A read error outside a database transaction keeps the last overrides with a warning; inside one the error ends the request.
- **Copy checker:** `checkCopy` holds the EYD V and plain-copy rules. `tests/unit/eyd.spec.ts` and `translations.spec.ts` run it over the lang files, and the change flow runs it on propose, approve and apply. Each problem names its rule and a message key `configuration.copy_checks.<rule>`. A text also keeps exactly the default's `{placeholders}`, has at most 2,000 characters after trimming, and holds no control, invisible or right-to-left characters. Add a new rule to this module, so lang files and overrides follow it together.
- **Changing:** a text is a change item `subject_kind = text`: key the lang key, target the national level or a school, value the new text, or `clear` for "Kembalikan ke bawaan". It runs through `changes.ts` with the same Ringkasan, Persetujuan, versions, Riwayat versi (`subject=text`), Pulihkan, Jadwalkan and school log as settings. A national-level text needs `texts.manage` reaching every school; everyone but Pemilik waits for Pemilik, also when `approvals.staff_changes_need_owner` is off. At a school only term keys are allowed, apart from resetting the school's own override marked "Tidak dipakai lagi" (key gone from the lang files, no longer a term, or a term of another school level): it is listed at that school and only cleared there, and a new value for it is refused. The operator's change waits for the principal, the principal's applies after the Ringkasan, and Tim SIGRAK may set a school's term within their scope, waiting for Pemilik. Refusals are `unknown_text`, `not_term` and `copy_check` (with each failing rule). The item stores the default's hash; if the lang file changed while the request waited, apply closes it as `failed` with a note. National-level texts travel in setting packages; school terms never do.
- **Screens:** the console page Teks dan istilah (`/teks-istilah`) opens with `settings.view` or `texts.manage` and proposes with `texts.manage`; schools edit their terms one at a time in a dialog in the Istilah section of Pengaturan sekolah (`/pengaturan-sekolah`), and saving a term sends it with the setting edits already collected as one draft to the same Ringkasan (D-593).
- **Console context (D-590):** the page follows the console context. At Nasional every text is edited. At a Sekolah only that school's terms for its own level are edited (`termKeysForLevel(termKeys(), level)` in `school_terms.ts`, every term when the level is unknown); each row carries `contextEditable` and a `contextReason` (`national_only`, `no_region_level`, `other_level`, `pending`, `no_power`, `out_of_scope`), the school's own text and status, and `parentText`/`parentSource`, what applies after "Kembalikan ke nilai turunan" (national-level override, Profil Jenjang term or lang file). `POST /teks-istilah` and `/teks-istilah/periksa` take an optional `konteks`: absent or `global` is the national level; otherwise it is checked exactly (`exactConsoleContext`), and malformed, out of scope or a Wilayah is refused with nothing drafted. A school item needs a term of that school's level (`not_term` otherwise); `value: null` clears it. A school's own override marked "Tidak dipakai lagi" (key gone from the lang files, no longer a term, or a term of another school level) is listed as a row at that Sekolah (`schoolStatus: 'orphaned'`, `defaultText: null` when the key is gone); its row allows only "Kembalikan ke nilai turunan", and a new value is refused. The open-request hold applies only at a Sekolah: a term with an open request at the school is read-only and refused for anyone but Pemilik (`contextReason: 'pending'`). At Nasional `contextReason` is only `no_power` or null; the row stays editable, and a second request on the same key by anyone but Pemilik is refused as already open at the Ringkasan (`already_open`). `/teks-istilah/pratinjau` refuses a non-national context (`no_preview`), since staff hold no school account. At a Wilayah every text is read-only: texts have no region level. Both check a draft on blur (`/teks-istilah/periksa`, `/pengaturan-sekolah/istilah/periksa`) under the per-account limit `limits.text_checks_per_account`.
- **Preview:** "Lihat di layar asli" stores a checked draft for 15 minutes and at most 50 texts; nothing is written to the texts tables. Console keys show on every console page the staff member opens, under a banner fed by the shared `textPreview` prop. Public-site keys get a signed 15-minute link (`?pratinjau-teks=`) to one page, not indexed or cached, and each link made is logged as `text.preview_link` (subject `text`). App keys preview in the console editor only. At a school, the draft term sits in the member's own session, bound to the member and the school, and shows on every app page that member opens there while they are still operator or principal; `withTermDrafts` lets `texts.termFor` see it on that member's requests only.
- **Mail:** every mailer takes its strings from `await texts.translatorFor(schoolId)` (or `null` outside a school) and passes the translate function on; a mail with a message template takes its content from `messageTemplates.writerFor` (below), which uses the same translate function. Its output is plain text that may come from a school or from users: write it with Edge's escaping `{{ }}`, never as raw HTML. `{count}`-style values are written as `i18n.t` writes them; format dates and amounts before passing them.
- **PDFs:** a document takes its strings from `texts.translatorFor` like mail and hands them to Typst in `data.json`, set as plain text by the print frame (§5.5). Never splice a value into Typst source; where a text must be written into markup, escape it with `typstText(value)` (`app/services/i18n/typst_text.ts`).

**Message templates (D-564, D-585).** Tim SIGRAK can rewrite every transactional email and every prefilled WhatsApp text without a release, at the national level or, for a template sent on behalf of one school, for one Wilayah. The code is in `app/configuration/templates/`: `registry.ts` (the templates, their fields and code defaults), `body.ts` (body shape, field rules, checks, preview and render), `resolver.ts` (the `messageTemplates` service), `store.ts` (`template_versions`) and `flow.ts` (the change item); the console is `app/controllers/staff/templates_controller.ts`.

- **Registry:** each template has a key (`email.password_reset`, `whatsapp.contact_reply`), a channel (`email` or `whatsapp`), its fields (the whitelist, with those a body must keep), whether the mail has a button, whether it is `regional` (sent on behalf of one school, so it takes a Wilayah version: today the school invitation and the help reply; every other template is national-level only), where "Pratinjau untuk" finds real records, and a code default built from the lang file with each field written `{nama_field}`. Names and field labels live in `resources/lang/id/configuration.json` under `configuration.templates.*`.
- **Body:** an email is `{ subject, heading, paragraphs[], actionLabel, footnotes[] }` (1 to 12 paragraphs, up to 6 notes, a button label exactly when the mail has a button); a WhatsApp text is `{ text }`. The layout and the button link stay in code.
- **Checks:** only whitelisted, well-formed fields; required fields kept; no empty text; at most 2,000 characters per text; the subject, heading and button label on one line (`line_break`); no web or email address in fixed text, since links come only from fields (`address_in_text`); and `checkCopy` on every fixed text. They run in the editor, on propose and on apply.
- **Resolution:** `messageTemplates.writerFor(schoolId)` gives a writer whose `content(key, values, actionUrl)` renders a mail and `whatsAppText(key, values)` a WhatsApp text. A school's mail uses the version of its nearest Wilayah (kecamatan, kabupaten/kota, provinsi), else the national-level one, else the code default; `writerFor(null)` (early access, staff, Tim SIGRAK), the WhatsApp replies and every template that is not `regional` use the national level, else the default; a Wilayah row of such a template is skipped. The resolver reads the columns the app role may read (`DELIVERY_COLUMNS`). Only `active` versions whose `default_hash` matches the code default count; one whose default changed is "Templat bawaan berubah" and the next level applies. The code default goes through `texts.translatorFor`, so text overrides still show while no version exists.
- **Cache:** every active national-level and Wilayah version is cached per process on the `templates` stamp (30 s, then one stamps query); an apply on this process clears it. A read error outside a transaction keeps the last versions with a warning; inside one it ends the request.
- **Changing:** a change item `subject_kind = template`: key the template key, target the national level or one Wilayah, value the body, or `clear` for "Kembalikan ke bawaan". It runs through `changes.ts` with Ringkasan, Persetujuan, Riwayat versi (`subject=template`), Pulihkan and Jadwalkan. Only Tim SIGRAK proposes: Pemilik, or `message_templates.manage` reaching every school (national level) or the Wilayah; everyone else waits for Pemilik. A Wilayah target of a template that is not `regional` is refused (`level_not_allowed`) on propose, apply, restore and package import. The editor reads the resolved console context (`consoleContextOf`, scope-checked) instead of parsing `konteks` itself: a Wilayah opens that region's editor for a `regional` template and the national-level editor for the others; a Sekolah opens the level whose version applies to that school (nearest Wilayah holding one, else the national level) with `schoolNote`; the print frame stays national (D-590). Refusals are `unknown_template`, `level_not_allowed`, `no_power`, `out_of_scope` and `copy_check` with the problems by path. Apply saves the next immutable version (retiring the active one) or retires it for a reset; a code default that changed while the request waited fails the request.
- **Screens:** the console page Templat (`/templat`) opens with `settings.view` or `message_templates.manage` and proposes with `message_templates.manage`. The editor checks on blur (`/templat/periksa`) and previews (`/templat/pratinjau`) under the per-account limit of the text checks; the preview renders for a real record the staff member may view, else shows fields as chips, and sends nothing.
- **Adding a message:** add its definition to `registry.ts` (key, channel, fields, default from lang keys), its name and field labels, and build the mail with `writer.content(key, values, url)` instead of reading lang keys directly. Changing a default's lang text or its fields changes its hash: stored versions then show "Templat bawaan berubah" and stop applying until someone saves them again or resets them, so mention it in the release notes.
- **Packages:** national-level versions travel with their body, default hash and base version, exported by staff who read Templat; Wilayah versions and versions flagged "Templat bawaan berubah" never travel. On import a template whose default differs from production's is skipped (`default_changed`); the rest is checked like a change on Templat.
- **Not yet:** AI content templates come with RS-76 part c, after P5-04.

**Document templates (D-586).** The parts of the shared print frame that Tim SIGRAK words, and each school's letterhead and signers, change without a release. The code is in `app/configuration/templates/`: `documents.ts` (the four templates, their bodies, fields and checks), `document_store.ts` (their rows in `template_versions`) and `document_resolver.ts` (the `documentTemplates` service); the frame and the compiler are in `app/services/documents/` and `resources/typst/` (§5.5); the school page is `app/controllers/school/school_print_controller.ts`.

- **Templates:** `print_frame.footer` (`{ text }`; fields `{nama_sekolah}`, `{tanggal_cetak}`, `{halaman}` required, `{jumlah_halaman}`) and `print_frame.signature` (`{ placeDate, acknowledgement }`; fields `{tempat}`, `{tanggal}`), national level only, with code defaults from `configuration.templates.documents.defaults.*`; `school_letterhead` (`{ file: { path, sha256, mime, width, height, bytes } }`) and `school_signers` (`{ signers: [{ role, title, name, nip }] }`), one school each, with no default: no version means no letterhead or signers. The frame parts are stored as `template_key` `print_frame` with their `part`.
- **Checks:** the frame parts run the message-template checks with one line per text. The letterhead is checked by its content (PNG or JPEG by the first bytes, width and height from the header): 2,000 to 8,000 px wide (the upper bound, `image_too_wide`, keeps Typst's memory in check), ratio 4:1 to 8:1, at most 2 MB (D-031). The school page shows the 8,000 px maximum with the other rules (`rules.maxWidth`) and checks it in the browser too. The browser reads width and height from the file's own header (PNG `IHDR`, JPEG the first frame header; `storedSizeOf` in `inertia/components/configuration/print_draft.ts`): the stored pixels, with no EXIF orientation applied, so its numbers match the server's. Signers: 1 to 3, the principal first and only first, title and name on one line of at most 150 characters (a name at least 2, without braces), NIP 18 digits or none; the principal row's default title is "Kepala Sekolah" (`print.signers.principal_position` in `print.json`). No signature image is ever stored.
- **Changing:** a change item `subject_kind = template` with the part in the key. A frame part: national level only, proposed by Pemilik or `document_templates.manage` reaching every school, everyone else waits for Pemilik. A school template: its own school only, proposed by its operator or principal and never by staff; the operator's change waits for the principal, the principal's applies after the Ringkasan. Every proposal and every apply compiles the sample page as a PDF with the changes laid over what is in force, never inside a database transaction: a proposal first refuses a template with an open item on the same target (`already_open`, unless a Pemilik change supersedes it), reads the page in a short transaction, compiles it and only then opens its write transaction; an apply compiles each request's page before the transaction that locks and writes it and takes the verdicts in. A failure refuses the proposal (`compile_failed`) or closes the request at apply as `failed`. A letterhead whose stored file cannot be read is `letterhead_missing` (`frameStateOf`): a proposal is refused with it ("upload it again"), and at apply the request closes as `failed` with its own note (`configuration.failed_note.letterhead_missing`). A busy compiler (`compile_busy`) changes nothing: a proposal or a decision is refused before anything is written and the request stays open, and a scheduled request waits for the job's next run. An apply compiles only the requests in the status the decision or the job acts on (`pending_principal`, `pending_owner`, `scheduled`), so a closed request costs no compile. A letterhead or signers sent to the Ringkasan joins the member's draft next to the settings and terms already in it, replacing only an earlier input of the same template; saving the Pengaturan tab keeps them in the draft (`putSchoolDraft`). The console's Riwayat versi (`subject=template`) leaves out the school letterhead and signer versions; the school's own log shows them. Row-level security lets a school write `template` items only for its own `school_letterhead` and `school_signers` (`1766200000001`), and read and write versions only of those two templates with no part (`1766300000001`). Document templates never travel in setting packages.
- **Letterhead files:** an upload over 2 MB is refused by its size before it is read. Before it is hashed and stored, the image loses its metadata: a PNG keeps only the chunks IHDR, PLTE, IDAT, IEND, tRNS, gAMA, cHRM and sRGB (text, time, EXIF and the ICC profile `iCCP` go); a JPEG drops APP1–APP13, APP15 and COM (APP0 and APP14 stay). An image whose EXIF orientation is anything but 1 (rotated or mirrored) is refused (`image_rotated`): Typst would apply the tag and the stripped file would not, so refusing it keeps the preview, the stored file and every print the same. An image whose chunks or segments do not add up is refused (`image_unreadable`). A preview compiles the stripped bytes, as they will be stored. The file is stored when the member moves on to the Ringkasan, under the storage purpose `letterhead` (no personal data, private disk), named by the file's sha256 under the school's own prefix `letterheads/s<schoolId>/`; a `school_letterhead` body naming any other path is refused as `invalid_value` on proposal and on apply. `/pengaturan-sekolah/kop/:sha256/gambar` serves an image to the school's own members only, for a file a version or a waiting request of the school names, or the member's own unsent draft while it lasts (the Ringkasan shows it; an expired draft gets 404), with `Cache-Control: private, no-store` and an inline file name. An image only a closed request names (refused, withdrawn or failed) gets 404; the school's log then shows "Gambar tidak tersedia lagi." in its place. A new upload or a reset that replaces a member's earlier unproposed upload never deletes that file, since another member's draft may name the same file. The daily `letterhead-prune` job deletes letterhead files more than a day old that no version and no open request names: uploads never proposed and images of closed requests. A day is well past the two-hour draft lifetime, so no live draft loses its image.
- **Print settings:** `print.paper` (`a4`, `f4`) and `print.font` (`arial`, `times_new_roman`) are ordinary registry settings at the national and school levels in the `settings` group; read them with `printOptionsOf(schoolId)`. The fonts print as Liberation Sans and Liberation Serif.
- **Resolution and reprints:** `documentTemplates.forSchool(schoolId)` gives the frame parts (the active national-level version whose default has not changed, else the code default through `texts.translatorFor`), the school's letterhead and signers, and the `template_stamp` that names them (a version id, `default:<hash>` or `none` per key). A generated PDF stores that stamp; `forSchool(schoolId, { stamp })` loads exactly those versions, so a reprint looks like the first print, and never takes a version of another key or another school. Cached per process on the `templates` and `templates:school:<id>` stamps (30 s, then one stamps query). When the read fails outside a school transaction, the versions this process read last are used with a warning; with no national versions or none of that school cached, the error stands, so a stamp never names a default or `none` nobody read.
- **Screens:** Templat (`/templat`, kind Dokumen dan PDF) reads with `settings.view`, `message_templates.manage` or `document_templates.manage` and proposes with `document_templates.manage`; its preview (`/templat/pratinjau`) returns the sample page as a PNG. The school's tab Kop dan tanda tangan (`/pengaturan-sekolah/kop-dan-tanda-tangan`) previews with `…/pratinjau` and proposes with `POST /pengaturan-sekolah/kop` (an image or `reset`) and `POST /pengaturan-sekolah/penanda-tangan` (the signers as JSON or `reset`). Both previews read the page in a short transaction and compile after it ends. The previews and the signers proposal take the per-account limit of the text checks, and so do the routes that may compile the sample page: the confirm of both Ringkasan (`POST /pengaturan/ringkasan` and `POST /pengaturan-sekolah/ringkasan`) and the principal's approve and reject routes (`/persetujuan/:request/setujui` and `…/tolak`); the letterhead upload, which stores a file, has its own limit of 10 an hour per account (`letterheadUploadThrottle`).
- **Adding a document (P5-04 onwards):** write its Typst body on top of `frame.typ`, put every text in its `data.json`, build the frame from `documentTemplates.forSchool` and `printOptionsOf`, and store the `template_stamp` with the PDF.

The model is in [`configuration-model.md`](../drafts/configuration-model.md) §14 and §15, the screens in [`admin-panel.md`](../drafts/admin-panel.md) §13, §14 and §16, and the table in [`data-model.md`](data-model.md).

**Console building blocks (D-587, D-591…D-594).** New console and school-settings pages reuse these parts instead of drawing their own.

- **Console context:** `app/configuration/shared/console_context.ts` reads `?konteks=global|wilayah-<id>|sekolah-<id>`, checks it against the staff member's scope (`resolveConsoleContext`, `consoleContextOf`) and shares it as the `consoleContext` prop. The last five are kept in `display.console_contexts` (`PUT /akun/konteks-konsol`); the picker searches with `GET /konteks/cari?q=`. On the client, `inertia/lib/console_context.ts` lists the pages that follow the context (`CONTEXT_PAGES`) and carries the parameter on links (`withContext`, `carriedContext`); a console page outside the list shows the chip "Sama untuk semua konteks". When no place in scope is usable, the context is only a Nasional placeholder and `consoleContext.scope` (also `ResolvedContext.scope`) is `empty` (no area set) or `gone` (every region and school gone) instead of `ok` (D-594). A page or search that reads values at the context checks `contextUsable(context)` first and sends empty lists otherwise; `globalAllowed` stays false.
- **Shell:** `inertia/components/shell/` holds the sidebar, `all_services.tsx` ("Semua layanan"), `console_favorites.tsx` (Favorit, at most 12 in `display.console_favorites`, saved by `PUT /akun/favorit-konsol`), `context_picker.tsx`, `scope_notice.tsx` (the notice in place of the picker and the empty page for a gone or empty scope) and `staging_bar.tsx`. The service order is `CONSOLE_SECTION_DEFAULTS` in `app/staff/navigation.ts`. The shared props `approvalCount` (console) and `schoolApprovalCount` (app, principal only, `waitingSchoolRequestCount` in `changes.ts`) feed the Persetujuan counts; the shared prop `mayOpenApprovals` (console) decides whether Persetujuan shows in the menu, the top bar and the palette, and whether inline links show (`useMayOpenApprovals`, `inertia/lib/use_approvals_gate.ts`).
- **Resource pages:** `app/staff/activity/tabs.ts` names the tabs (`TAB_KEYS`), picks the open one from `?tab=` (`openTab`) and leaves out a tab the person may not open. The client parts are in `inertia/components/resource/`: `resource_header.tsx`, `resource_tabs.tsx`, `resource_panels.tsx`, `resource_settings.tsx` (the read-only Pengaturan tab, rules in `app/configuration/resource_settings.ts`), `version_history.tsx` and `restore_dialog.tsx`. Riwayat versi data comes from `app/configuration/resource_history.ts` (the newest 100 versions, `?banding=` to compare two).
- **Activity log:** `app/staff/activity/log.ts` builds both the central Log aktivitas and the Aktivitas tab (`activityPage`, `activityDetail`); `subjects.ts` turns stored ids into names. The client shows them with one component, `inertia/components/activity/activity_log.tsx`, and `activity_filters.tsx`. A new resource adds its kind to `ActivityResource` and its tab list instead of a new log screen.
- **Persetujuan:** `app/controllers/staff/setting_changes_controller.ts` serves `/persetujuan` (tabs), `/persetujuan/:request` (one usulan on a phone or from a link), bulk approve and reject, and `/persetujuan/:request/tarik` (withdraw an usulan or cancel a schedule, a school's scheduled change included); the queries and the checks are in `changes.ts`.
  - **Gate:** `app/configuration/shared/approvals_gate.ts` holds the one rule (D-594). `mayOpenApprovals(staff)` is true for Pemilik or a staff member holding any of `APPROVAL_POWERS` (`settings.view`, `features.view`, `access.manage`, `texts.manage`, `message_templates.manage`, `document_templates.manage`), false for a disabled account. The server's Persetujuan check (`draftStaff(ctx, 'look')`), the shared prop `mayOpenApprovals` and the palette's usulan search all call it; a guard test keeps `APPROVAL_POWERS` equal to the kinds' `look` powers (`LOOK_POWERS`) and Pemilik's column holding every one. A new kind of usulan adds its look power in both places.
  - **Lists:** `consoleRequests(staff)` reads the tabs. Pemilik's `scheduled` also holds the schools' scheduled changes (`origin: 'school'`, with `school: { id, name }`, by `starts_at`, at most `SCHOOL_SCHEDULED_LIMIT` = 100); no other staff member gets them. `mine` leaves out changes that took effect directly: `summary.direct` is written at insert on the `owner_confirm` and `apply` routes, and older rows count as direct when `owner_decided_at = created_at`.
  - **Current values:** `viewsOf` reads every open item's current value through `itemsNow`, in batches, one query per table (settings, texts, role powers, staff scopes) instead of a few queries per item. A switch's value still comes from the row its version read gives, and a template's body is still read per item (`templateNow`), only when its value is wanted. Each entry equals what `itemNow` returns, so the fingerprint of a list matches the one `rebaseMoved` hashes on approve. Fingerprints are made only for Pemilik's Menunggu; `mine` takes them from there.
  - **Darurat email:** `app/configuration/urgent_approval.ts` sends it. The insert returns the stored `urgent` flag and the mail goes only when it is true. No mail when an urgent usulan on the same subject came in the last 15 minutes, or when the proposer already sent 3 in that window; the usulan is still pinned either way. `lockUrgentMail` waits at most `URGENT_MAIL_LOCK_TIMEOUT` (`'5s'`, set as `lock_timeout` for the lock only, then put back). Past it Postgres raises SQLSTATE 55P03 (`isLockTimeout`): `propose` refuses with `urgent_busy` (`configuration.refused.urgent_busy`), and the mail path logs and sends nothing.
- **Settings editor:** `inertia/components/settings_editor/` is shared by the console Pengaturan page and Pengaturan sekolah. `editor_parts.tsx` holds the toolbar (search and filter), the group list, the group sections and the search highlight; `setting_card.tsx` and `setting_control.tsx` draw one field (`school_setting_card.tsx` adds the school's badges and actions); `edits_bar.tsx` is the sticky bar with the count, "Batal" and "Tinjau perubahan"; `settings_draft.ts` and `school_draft.ts` keep the draft. A page with its own form takes these parts rather than copying them.
- **Unsaved edits:** a page that holds edits calls `useUnsavedEdits(isDirty)` (`inertia/lib/unsaved_edits.ts`). `LeaveGuard` (`inertia/components/shell/leave_guard.tsx`), mounted once in the console and the app layouts, then asks "Perubahan belum disimpan" before an in-app visit that leaves the page (a link or a menu item, `visitLeavesPage`), and the browser asks before a reload or a closed tab. The browser's Back button does not ask; the edits are lost there. Changing only the search or the filter on the same page does not ask.

**Adding a setting.**

1. Add the entry to its area's registry file: a dotted snake_case key, the narrowest type, the levels, the staff power or `ownerOnly`. Add `env` only when the server must be able to override the value.
2. Add its `label` and `help` to `resources/lang/id/setting_labels/<file>.json`, in plain Indonesian (EYD V).
3. Read it with `settings.get` or `settings.getMany` where the fixed value was; keep no copy in a constant.
4. Add a test that the default reaches the reader and a changed value takes effect (`tests/functional/configuration/`). `tests/unit/configuration.spec.ts` already checks the label and the boot rules.

The model is in [`configuration-model.md`](../drafts/configuration-model.md) (switches §6, powers and scopes §13); the list of settings is in [`settings-inventory.md`](../drafts/settings-inventory.md); the tables are in [`data-model.md`](data-model.md).

Read more: the detailed stack docs (architecture, server setup, coding standards, export and localization, monitoring, local setup) are rewritten for the new stack in phase R4. Decisions: D-048…D-054, D-080…D-083, D-093, D-164, D-388…D-391, D-398, D-402, D-450, D-451, D-478, D-480, D-484.

## 6. Data model tour

This chapter explains the shape. Column lists are in [`data-model.md`](data-model.md); the new stack's migrations are the truth for what is built (D-411).

### 6.1 Conventions that shape every table

- English, plural snake_case tables; singular PascalCase models.
- `bigint` primary keys for joins. Rows exposed in URLs or props also get a `public_id` (UUIDv7), and the bigint id never appears in a URL or prop (DB-11).
- Every foreign key is declared and indexed with an explicit `ON DELETE`.
- Fixed sets are a `varchar` plus a `CHECK (col IN (…))` generated from one enum in code.
- Money is integer rupiah (`bigint`); scores are `decimal(5,2)`.
- Times are stored and shown in WIB: the app and the database session use `Asia/Jakarta`; the server OS stays UTC (D-165).
- **No soft deletes.** Hard delete after a confirmation that names the item; lifecycles use an explicit `status`.
- JSON only for template-defined content and imported reference blobs, never for queryable fields.
- Every school-owned table has `school_id NOT NULL`, indexed, first in composite indexes.
- Migrations are forward-only; `down()` is optional (D-085).

### 6.2 The main groups and how they connect

```
regions ─< schools ─< school_memberships >─ users
                  └─< invitations
users ─< supervisor_assignments >─ schools      (no school scope)
schools ─< academic_years ─< classes ─< teaching_assignments
classes ─< timetable_slots          classes ─< enrollments >─ students
curriculum_versions ─< topics ─< focus_items / learning_objectives
curriculum_versions ─< subject_allocations, learning_outcomes
subjects ─< region_subjects, school_subjects, topics
users ─< ai_credentials ;  users ─< generations ─< generation_steps
generations ─> documents ─< revisions, comments, exports, meetings
meetings ─< journals ;  assessments ─< assessment_items ─< scores
documents (tka_package) ─> exam_sessions ─< exam_items, participants
```

- **Accounts and schools.** `regions`, `schools`, `users` (no role column), `school_memberships` (role ∈ principal, operator, teacher; one active principal per school), `supervisor_assignments`, `staff_users`, `invitations` (token hash, `invited_by` or `invited_by_staff_id`), and the reference table `school_directory_entries`.
- **School year.** `academic_years`, `classes`, `teaching_assignments` (unique class and subject; `teacher_id NOT NULL`), `timetable_slots` (kind lesson, break, ceremony, activity; teacher through the assignment).
- **Students.** `students` (a record, never an account; `religion` sensitive) and `enrollments` (one active enrollment per student per year; covers transfers and promotion).
- **Curriculum.** `curriculum_versions`, `subjects`, `subject_allocations`, `learning_outcomes`, `topics`, `focus_items`, `learning_objectives`, `focus_item_objectives`, `region_subjects`, `school_subjects`, `school_topic_changes`, `curriculum_validations`.
- **Calendar and meetings.** `calendars`, `calendar_events` (with `class_id`), `national_holidays`, `meetings` (status derived from the journal), `meeting_schedule_history`.
- **Content.** `templates`, `template_versions` (immutable once used), `generations` (unique user and client token), `generation_steps` (output written once by compare-and-set), `documents`, `document_revisions`, `document_comments`, `document_exports`, `template_feature_requests`; later `question_items`, `document_approvals`.
- **AI.** `ai_credentials` (no `school_id`: keys belong to the teacher), `ai_credential_cooldowns`, `ai_usage_logs` (no key, no prompt text).
- **Administration.** `journals`, `attendance_records`, `student_notes`, `assessment_plans`, `assessments`, `assessment_items`, `scores`, `report_descriptions`, `report_cards`, `report_extracurriculars`, `class_finance_entries`, inventory, rosters, Kabar, Pengingat, supervisions, school books and programmes, `subscriptions`, `school_addons`. Print settings, the letterhead and the signers are registry settings and `template_versions` rows (D-586).
- **Exam.** `exam_sessions`, `exam_items` (frozen snapshot), `exam_participants`, `exam_answers` (upsert only when `client_seq` is higher), `exam_results`, `exam_events` (append-only).

**Snapshots across boundaries.** Bank Soal items are copied into `assessment_items`; a TKA package is copied into `exam_items`; a generation stores its specification and step outputs. Later edits to a source never change a running exam or a past score.

### 6.3 Tables added by later decisions

`legacy-upgrade-01.md` §4 listed what to add to `data-model.md`; P4-24 added it on 2026-11-10. The main ones: `national_holidays`, `progress_snapshots`, `document_approvals`, a Berkas job record, `answer_sheets`, `sheet_scans`, `question_items`, `savings_entries`, `handover_records`, `class_contribution_kinds`, `class_contributions`, leger state with confirmations and an unlock log, retention and AI-model settings with logs, staff announcements with targets, help-request status; new columns such as `calendar_events.class_id`, `journals.status` with `partial` and the not-done reason, the print margin profiles (now a print setting, D-586), `schools.district`, a request status on `supervisor_assignments`, and a closed flag on `academic_years`. Internal roles add `staff_role_assignments` (D-339). The configuration tables (D-557…D-584) are listed in `data-model.md`, section "Configuration": values, change requests and items, versions, stamps, packages, `feature_targets`, `role_powers` and `text_overrides`.

### 6.4 Versioning tables, now and planned

| Area | Now | Planned |
|---|---|---|
| Curriculum and rules | `curriculum_versions` (code, status, meta); config pointer for allocations | `effective_on`, `applies_from_school_year`, `supersedes_id` before P5-04 (D-355); then `regulations`, `regulation_relations`, `rule_sets`, `rules` (D-354) |
| Subjects | Shared by all schools, not versioned | `since_rule_set`, `retired_in_rule_set` (`policy-innovation-layers.md` §6.2) |
| Templates | — | `template_versions`, immutable once used (D-013) |
| Documents | — | Store template version and rule-set codes; `document_revisions` (last 5, approved kept) |
| Meetings | — | `meeting_schedule_history` for undo (D-274) |
| Levels | `schools.level` | Versioned Profil Jenjang (D-356) |
| Taxonomy | — | `docs/data/taxonomy/` codes with `since` and `retired_in` (D-357) |

Read more: [`data-model.md`](data-model.md), [`docs/drafts/legacy-upgrade-01.md`](../drafts/legacy-upgrade-01.md) §4, D-085, D-165, D-182, D-226, D-240, D-241, D-247…D-249, D-354…D-357, D-398.

## 7. AI layer and child data protection

### 7.1 The rules in one list

1. **Gemini free tier only, teacher-owned keys.** Each teacher adds one or more keys from Google projects they own. There is no school or platform key, and AI cost is never a SIGRAK cost (D-012, D-023).
2. **Adults only.** AI users are teachers. Students never use or trigger the AI, and the exam site, Tayangkan, and downloaded games serve only finished, teacher-checked content (D-027, D-124).
3. **No student personal data in any prompt:** no names, NISN, birth dates, attendance, notes, religion, health data, or individual scores tied to an identity. A prompt data guard in the AI module checks every request built from school data (D-023, D-036, D-215, D-347, D-350).
4. **Templates, not prompts.** Teachers answer pedagogical questions; instructions come only from the template; teacher notes and curriculum text go into delimited data blocks; output is accepted only through schema validation (D-024).
5. **The teacher decides.** AI suggests; every result is editable; AI never scores a child on its own (D-347).

### 7.2 Keys and rotation

- **Storage.** The secret is encrypted at rest; a fingerprint (HMAC-SHA256) detects duplicates; only the last four characters are shown. Keys are write-only: never in page props, never in logs, decrypted only in the key manager and the Gemini client, sent only as the `x-goog-api-key` header, never in a URL.
- **Quotas are per Google project and per model,** and the daily quota resets at midnight Pacific (14:00 or 15:00 WIB). Two keys from one project share one quota.
- **Consent.** The second and later keys need an explicit consent tick, because rotating several free projects may count as circumventing limits; the risk is the teacher's. SIGRAK never creates projects or keys for teachers (D-023).
- **Selection.** Round robin over the teacher's usable keys, filtered by state and per-model cooldown, with a sticky key per generation, failover on failover-class errors, a circuit breaker per key, and backup keys last (D-119). At most 2 running generations per teacher.
- **Daily counter.** SIGRAK counts each key's requests per model per day in Redis and skips a key at its limit until the reset; *Kunci AI Saya* and the wizard show "sekitar N RPM lagi hari ini" (D-128). A per-minute 429 that still arrives gets a 60-second cooldown. A daily 429 cools the key on that model until midnight Pacific and follows the model chain (D-684).
- **Errors** are classified once (rate limited per minute or per day, bad request, project unavailable, key invalid, model unavailable, transient, timeout, blocked, malformed output), and each class has one action. At most 4 attempts and 5 minutes per step.
- **Duplicates.** Gemini has no idempotency key, so a timeout retries once on the same key before failing over, every attempt is logged, a step's output is accepted exactly once, and double clicks are stopped by a client token.

### 7.3 Free tier and models

Every purpose uses one automatic model chain, set by Tim SIGRAK in the console: `gemini-helium` first, then `gemini-3.8-flash`, then `gemini-3.5-flash-lite` as the last fallback (D-117, D-684). Teachers never pick a model. A daily limit on a key moves to the teacher's next key on the same model; the step moves to the next model only when that model's daily quota is used up on every usable key. A per-minute 429 waits out its cooldown and never changes the model. Free-tier limits, checked on 2026-12-19, apply per project and per model:

- Helium and 3.8 Flash: 5 requests per minute, 250,000 tokens per minute, and 20 requests per day.
- 3.5 Flash-Lite: 15 requests per minute, 250,000 tokens per minute, and 500 requests per day.

Templates name a **purpose** (for example `document_long`, `repair`), never a model. The app config holds the starting purpose-to-model map; an admin sets the active model and an ordered fallback list per purpose in the console, logged (D-315). No `temperature`, `top_p`, or `top_k` is sent. Generations use as few calls as possible: no background pings, no automatic regeneration, stable models only.

### 7.4 Where student-related AI is allowed

| Use | Allowed input |
|---|---|
| Rapor description draft | Per-TP mastery levels for an anonymous "Murid A"; the name is merged on the server afterwards |
| Catatan wali kelas draft | Attendance counts, note types, per-TP results; no name or personal data (D-213) |
| Next RPM after analysis | Group counts per TP, never names (D-295) |
| Game kelas follow-up | TP and wrong-answer pattern of the class (D-172) |
| Essay scoring help | The essay text only, without any student data; the teacher decides the score (D-347) |
| Misconception tags | Made when the distractor is written, before any student answers |

Names on paper are read on the teacher's device, never by an AI provider (D-347). Reading handwriting or voice with AI is later.

### 7.5 Usage and visibility

`ai_usage_logs` has one row per attempt (user, school, key id, generation, step, model, purpose, outcome, tokens, latency), never the key and never the prompt or response text. Detail rows are kept 1 month, then pruned; monthly aggregates stay (D-118). The teacher sees each key's status and recent failures; the principal sees per-teacher totals only; Tim SIGRAK sees errors by class and template in the console.

### 7.6 Console providers

Console-only adapters for an OpenAI-compatible API and one more commercial provider exist for Tim SIGRAK's own work (D-326). They never change the teacher's key model. See [section 4.10](#410-internal-console-and-business).

**Slices:** P5-04. Each feature's state is in the [feature inventory](../agent/feature-inventory.md).

Read more: [`ai-provider-engine.md`](ai-provider-engine.md), D-012, D-023, D-024, D-036, D-116…D-119, D-124, D-128, D-152, D-213, D-315, D-326, D-347, D-350, D-451.

## 8. Exports, localization, and UI writing

### 8.1 Indonesian UI through `lang/id`

- All user-visible text lives in the `lang/id` translation files, one file per area, with English keys that name the meaning (`journals.saved`). There are no string literals in code or templates, and there is no `lang/en`; locale and fallback are both `id` (TR-1…TR-8).
- `common`, `nav`, `terms`, and `enums` are always shared. A page adds only the files it needs; server-only files (`export`, `mail`, `notifications`, `validation`) never reach the browser (D-097). The front end reads text through one `t('key', params)` helper (D-080).
- The glossary of standard terms lives in the `terms` file, and a test rejects banned old terms in any value (D-098).
- The lang files are the defaults. Tim SIGRAK may replace a text at the national level, and a school may replace a term the registry marks; the server merges these overrides into the `messages` prop, and mail reads them through `texts.translatorFor`, inside the message template in force ([section 5.9](#59-configuration-first), D-581, D-585). Every text, in a file or an override, passes the same copy checker (`app/services/i18n/copy_checks.ts`).
- Validation messages are written in SIGRAK's voice. Database notifications store a key and parameters, so copy changes reach old notifications (D-102).
- The language files are written fresh on the new stack; nothing is carried over from the removed build (D-411).

### 8.2 UI writing

SIGRAK speaks like a quick, polite fellow teacher (design system):

- Verbs on buttons ("Buat RPM", "Simpan jurnal", "Unduh PDF", "Tayangkan").
- Sentence case, no ALL-CAPS.
- One term per thing.
- Errors say what happened and what to do, with technical detail behind "Lihat detail".
- A delete confirmation names the item and the consequence.
- "Anda" for every role.
- No emoji, and no "cerdas", "canggih", or "AI" as decoration.
- **Never ask for a prompt.**

Fixed terms include *Unduh* (never Download), *Buat* (never Generate), *Templat* (KBBI spelling, D-151), *Kunci AI*, *Kop*, *Kabar*, *Pengingat*, *Simulasi TKA*, *Kartu login*, *Dokumen Saya*, *RPM lepas jadwal*. Later decisions add *Kehadiran* (D-302), *murid* (D-210), *Berkas Administrasi*, *pengesahan dokumen*, *Sumbangan sukarela*, and the banned words *tunggakan*, *kurang bayar*, *belum lunas*, *teguran*, and *tanda tangan elektronik* (D-281, D-300, D-311).

The look is modern minimal in the shadcn/studio style (D-495): clean surfaces, one blue primary colour (Apple system blue), thin lines, Plus Jakarta Sans, Hugeicons Pro icons with text (D-402), tokens as CSS custom properties mapped into Tailwind. Every screen is checked at 360 px and 1280 px wide; tables become card lists below 640 px; touch targets are at least 44 px; status is never colour alone (SV-8…SV-10). Copy comes from the paraphrase spreadsheet of 1,499 legacy strings, tracked row by row in `docs/data/ui-copy/key-map.csv` (D-099).

### 8.3 URLs

Paths people see are plain Indonesian in kebab-case (`/masuk`, `/lupa-kata-sandi`, `/dokumen/{document}/ubah`, `/kunci-ai/{credential}`); resource verbs are `buat` and `ubah`; route names, parameters, and code stay English (`login`, `documents.edit`). Technical paths nobody reads (`/up`, built assets) may stay English (D-149).

### 8.4 Dates, numbers, money

All formatting goes through one Indonesian formatting helper on the server and one in the browser, which share one API and one set of test fixtures (XP-26):

| Value | Output |
|---|---|
| Date | `31/10/2026` |
| Date in prose | `31 Oktober 2026` |
| Time | `14.00` ("WIB" only for outside events such as the quota reset and exam windows, D-108) |
| Number | `1.234.567,89` |
| Rupiah | `Rp1.234.567` (no space, no decimals, not built by ICU, D-104) |
| Score | `76,67` |

### 8.5 PDF, DOCX, Excel, CSV

- **Common (XP-1…XP-5).** Rendered from content JSON or query data, never a screenshot; on the `exports` queue when it may take more than about 2 seconds; every label from the `export` translation file; never more data than the user can see in the app; religion only for those allowed to see it.
- **PDF (Typst, D-450).** One template per PDF. Paper A4 (default) or F4 (215 × 330 mm, D-125). Every PDF uses the shared print frame (§5.5). The letterhead is **one uploaded image** (the school's, or later the teacher's own), placed at the top of the first page, at most 4 cm high (D-031); "Buat kop otomatis" (D-284) and the teacher's letterhead come with P5-04. Print font Arial or Times New Roman, rendered as Liberation Sans or Serif; Arabic in Noto Naskh Arabic; math in New Computer Modern Math (D-125, D-450). Page numbers in the footer line Tim SIGRAK words (by default "Halaman X dari Y"); signers as text from the school's signers, signed by hand after printing; headings repeat on each page; no watermark. Text comes from `texts.translatorFor`, so overrides and school terms print too, and reaches Typst as plain text in `data.json` (D-584, D-586). Each PDF stores its `template_stamp`, so a reprint looks like the first print. Print rules: a shared black-and-white cover for book-type documents, three school-editable margin profiles plus a duplex option, landscape for tables with 9 or more columns, and a "NIHIL" row for empty tables (D-283).
- **DOCX.** SIGRAK's own layout per template, built in code; letterhead in the first-page header; `id-ID` language; Word heading styles; no uploaded Word templates (XP-15…XP-19).
- **Excel.** Indonesian headings and sheet names; real cell types (numbers, Excel dates, "Ya"/"Tidak"); NISN, NIP, and NPSN as text; a separate "Info" sheet; protection against formula injection (XP-20…XP-23).
- **CSV.** `;` separator, UTF-8 with BOM, CRLF, comma decimals; XLSX is the default (D-103).
- **Imports read back what exports write.** Headings match regardless of case, extra spaces, a trailing `*` or `:`, or column order; old heading labels stay valid forever as aliases; Indonesian values ("Hadir", "Ya", `dd/mm/yyyy`, comma decimals) are read back to English database values (D-150).
- **File names.** `<kind>-<context>-<date>.<ext>`, at most 80 characters, no student or teacher names (`rapor-kelas-6a-no-07-semester-1.pdf`) (D-107, XP-31…XP-34).
- **Arabic and RTL.** `dir="auto"` and `<bdi>` for mixed text, separate RTL blocks for `arabic_passages`, RTL runs in DOCX, RTL reading order in Excel (LOC-32…XP-38).

Each feature's state in this chapter is in the [feature inventory](../agent/feature-inventory.md); most of it lands with P5-04 onward.

Read more: [`design-system.md`](design-system.md); the export and localization doc for the new stack comes in phase R4. Decisions: D-031, D-097…D-108, D-125, D-149…D-151, D-280, D-283, D-284.

## 9. Infrastructure and operations

### 9.1 Production

| Item | Choice | Decision |
|---|---|---|
| Server | Production VPS, 8 cores AMD EPYC Milan / 24 GB RAM / SSD 300 GB, Ubuntu 26.04, everything in Docker; staging on its own VPS (`sigrak.web.id`) | D-391, D-413, D-496, D-497 |
| Network | One public IPv4, but traffic only through Cloudflare Tunnel (`cloudflared`), one tunnel per VPS; SSH port closed from outside | D-088, D-391, D-496 |
| App | One image with process roles ([section 5.1](#51-the-stack-after-the-overhaul)) | D-388 |
| Database | PostgreSQL 18, WAL archiving to R2 for point-in-time recovery | D-398 |
| Cache, queues | Redis with BullMQ | D-388 |
| Errors | Self-hosted GlitchTip, personal data scrubbed before sending | D-403 |
| Domains | `sigrak.com` marketing (separate), `app.`, `ujian.`, `admin.` | D-069, D-396 |
| Mail | Gmail SMTP with an App Password, transactional only | D-110 |
| Notifications | Web Push for the PWA; no Firebase | D-397 |

**Cloudflare Tunnel.** The VPS takes no inbound traffic on its public IPv4, which serves outgoing connections only (D-496, D-512). The tunnel routes the app hostnames and SSH to local services. SSH and `admin.` sit behind Cloudflare Access. The real client IP comes from `CF-Connecting-IP`, trusted only from the tunnel. Authenticated HTML is never cached by Cloudflare (D-088).

**Secrets and deploys.** Secrets follow the Fondasi app contract: `stack.env` on the server plus the password manager, never in git (F-005). After deploys that bring new reference data, run the curriculum and school-directory imports. The deploy steps are written in R3 and R4.

### 9.2 Staging

Staging runs on its own VPS at `sigrak.web.id`, not on the production VPS, with its own tunnel and synthetic sample data only (D-088, D-497).

### 9.3 Backups and recovery

- Local backups keep 7 days; encrypted off-site backups in IDCloudHost Object Storage keep 30 days; once a month an encrypted copy also goes to Cloudflare R2 and to the owner's own disk (D-404, D-484).
- At most five minutes of data may be lost (RPO ≤ 5 min, through WAL archiving) and service must be back within one hour (RTO ≤ 1 h) (D-405).
- A **cold standby VPS** of the same spec is restored from backups with Fondasi `setup.sh` and `check.sh`; hostnames move between tunnels on failover (D-391). Recovery is rehearsed on a schedule (R3 runbook).
- Encryption keys stay in the password manager, never in a backup.

### 9.4 Monitoring

- Errors go to GlitchTip on the VPS (D-403).
- Better Stack runs the outside uptime checks, the status page, and heartbeats as the dead man's switch; Uptime Kuma and Netdata watch the VPS from inside; all server alerts go to Slack (D-426). Server alerts go to the owner only (D-129).
- The console's *Kesehatan Sistem* page will show queues, failed jobs, disk, generations, AI errors, and the last backup; alerts stay with the server monitoring (D-316).

**Status:** R3 (infrastructure per Fondasi: Compose per environment, `cloudflared`, object storage, backups, GlitchTip, monitoring, recovery runbook and standby VPS) is planned. The owner set the server mail keys on 2026-11-07.

### 9.5 Local development

The local setup for the new stack comes with the R0-05 skeleton and the R4 local-setup doc. Local hosts stay `app.`, `ujian.`, and `admin.sigrak.localhost` (D-164). Before a push, run the same checks CI runs ([section 10.5](#105-coding-standards-tests-and-ci)).

Read more: the server setup, monitoring, and local setup docs for the new stack come in phase R4. Decisions: D-069, D-088, D-110, D-129, D-133, D-391, D-396…D-398, D-403…D-405, D-426, D-484, D-496, D-497, D-508, D-512.

## 10. How we work

### 10.1 Phases and tasks

Work is split into **phases** (`P0`, `P1`, …) and each phase into **tasks** (`P5-03`, `P5-03e`, …), small enough for one agent or session, with clear inputs, outputs, and dependencies. Tasks without mutual dependencies run in parallel, as sub-agents or separate sessions; two tasks never edit the same file. Each task has a file in `docs/agent/tasks/` (from `docs/templates/TASK.md`) (D-006, `WORKFLOW.md`).

| Phase | Content | Status |
|---|---|---|
| P0 | Repository conventions | Done |
| P1 | Product concept docs | Done |
| P2 | Data and technical docs | Done |
| P3 | Final docs and Indonesian PDFs, PDF build script | Done |
| P4 | Add-on and follow-up designs | Some done, others todo or on hold |
| P5 | v1 build | P5-01 done; P5-03 open for P5-03i and P5-03j; the rest todo |

### 10.2 The agent files

- The repository rules file at the root is the entry point and holds the hard rules. `docs/agent/CONTEXT.md` is the stack and convention summary, with the long form in `context-details.md`. Read these two, then `PROGRESS.md`, then your task file.
- `docs/agent/PROGRESS.md` lists active work only: the current phase, tasks in progress, in review, blocked and the next few, owners, and up to five short handoff notes, newest first. Every other open task is in `docs/agent/BACKLOG.md`.
- The decision log is five area files in `docs/agent/decisions/` (product, domain, stack, operations, process), one entry per decision (`D-NNN`, status, date, decision, reason). It holds only what applies now: a changed decision is rewritten in place or replaced, with no history notes (D-433). `docs/agent/DECISIONS.md` is the guide to the files and maps removed IDs to their successors. Open only the area a choice touches and search it by ID or keyword (D-545).
- `docs/agent/WORKFLOW.md` describes claiming, splitting, and finishing tasks.

**Task lifecycle.** List the open PRs (an open PR is a claim) → claim with an early PR that moves the task's row to `PROGRESS.md` as `in-progress` with your owner label → work, reading only what the task lists → record new decisions in their area file (and `CONTEXT.md` if the stack or a convention changes) → review by risk tier (D-542) → in the same PR set the task to `done`, fill the task file's Result, delete its row, add a handoff note; the owner's merge approves it (D-544) → after the merge, delete the task branch. A blocked task is marked `blocked` with the reason. Shared files get small, line-level edits only.

### 10.3 Docs pipeline

| Stage | Folder | Language |
|---|---|---|
| Draft | `docs/drafts/` | English |
| Final | `docs/final/` (approved by the owner, moved with `git mv`) | English |
| PDF | `docs/pdf/` | Indonesian |

The Indonesian translation of each final doc is committed in `docs/pdf/src/<name>.md` (D-156). When a final doc changes, translate only the changed lines and rebuild with `node scripts/docs-pdf/build.cjs <name>` (Pandoc, then headless Chromium through Playwright, A4, footer "Halaman X dari Y"). The build fails on any table or code block wider than the page; `node scripts/docs-pdf/check.cjs` lists leftover English prose. Keep code blocks, identifiers, commands, paths, decision IDs, URLs, and Indonesian or Arabic terms unchanged. Owner material in `docs/sources/` is kept as received (with the D-360 brand exception). This handbook is updated when a phase ends or a major decision changes the flow (D-361).

### 10.4 Branches, identity, attribution

- **One branch: `main`.** A task may use a short-lived branch named `<phase>/<task-id>-<slug>`; once merged, it is deleted on the remote and locally. Between tasks the remote holds only `main` (D-148).
- **Owner identity.** Every commit is authored and committed as `Arumi Studios <arumiforge@gmail.com>`; a session-start hook in the repository sets this each session. Check `git config user.email` before the first commit (D-148).
- **No AI attribution anywhere** (D-001): no co-author or session lines in commits, nothing in PR titles or descriptions, comments, code, or docs. This rule overrides any built-in attribution habit of a tool or agent.
- **Legacy brand.** Never name the owner's previous app; write "the legacy app" or "aplikasi lama" (D-360).
- **Language policy.** Repo markdown, code identifiers, tables, branches, and commits in English; URLs in Indonesian; UI text, exports, and generated PDFs in Indonesian; owner sources as received.

### 10.5 Coding standards, tests, and CI

The coding standards for the new stack are written in phase R4. These rules hold whatever the stack:

- **Code.** TypeScript strict on the server and in the browser; enums for fixed sets; validation and an authorization policy on every action; thin controllers that call one action; settings read from config, never straight from the environment; no N+1 queries.
- **Database.** One table per migration; never edit a migration on `main`; migrations are forward-only (D-085); `CHECK` constraints from enums; no soft deletes; seeders for reference data are idempotent upserts.
- **Tenancy.** Every school-owned record goes through the school scope (an architecture test fails otherwise), with row-level security as the second wall (D-398); the scope is bypassed only in the staff console and in jobs or commands that name the school, each with a comment; a foreign `public_id` gives 404, not 403; one IDOR test per resource and action.
- **Front end.** Pages per route, props built server-side (never a whole record), `public_id`s only, user and AI text never rendered as HTML, Tailwind tokens only, no CDN.
- **Tests.** Japa (D-388) against the real database engine, not SQLite (D-398). No real AI calls and no stray outgoing HTTP; recorded Gemini fixtures; the PDF engine faked in CI. Factories produce valid rows within one school; fake Indonesian names, never real people's data. A bug fix comes with a failing test.
- **CI.** GitHub Actions on every push and pull request to `main` (D-084): dependency audit, lint, type check, tests, and the build. A PR merges only when green. The exact jobs come with the R0-05 skeleton.
- **Commits and PRs.** English, imperative, subject at most 72 characters; one task per branch and PR; the PR says what changed, why (task and decision IDs), how it was tested, with phone and laptop screenshots for UI; never commit `.env`, keys, real student data, dumps, or build output.
- **Dependencies.** Lock files committed; exact pins for output-affecting front-end libraries; Docker images pinned to a tag; a new dependency needs a reason, its licence, and its maintenance state.

### 10.6 Research digest rule

Before any research (a regulation, a field or journal study, a benchmark, a vendor's terms), check [`docs/final/research-digest.md`](research-digest.md). Use a listed finding and follow its link; re-check only when it is old, marked secondary or unverified, or touches money, law, or a vendor's terms. After researching, add the findings there in the same shape (source, date checked, verification level, finding, implication, decisions, repo doc) and put the detail in the task's draft (D-362).

Read more: [`docs/agent/WORKFLOW.md`](../agent/WORKFLOW.md), [`docs/agent/PROGRESS.md`](../agent/PROGRESS.md), [`scripts/docs-pdf/README.md`](../../scripts/docs-pdf/README.md), D-001, D-002, D-006, D-080…D-085, D-148, D-149, D-156, D-360…D-362, D-388.

## 11. Roadmap

**Phase R comes first.** Since 2026-11-27 the overhaul (D-388…D-410) is active, with a feature freeze of about 8–12 weeks (D-406). R0 holds the decisions, the Fondasi setup, this doc cleanup, the Bahasa Inggris transition, and the spikes (skeleton, AI job with server-sent events, Typst, a light load test). R1 rebuilds the foundation, R2 the staff console, R3 the infrastructure, R4 writes the new stack docs and updates this handbook, and R5 rebuilds the Phase 5 slices in the D-392 order. The Phase 4 and Phase 5 tables below record the plan as it stood before phase R; data and doc tasks that need no code go on during the freeze. The live status is in [`docs/agent/PROGRESS.md`](../agent/PROGRESS.md); each feature's state is in the [feature inventory](../agent/feature-inventory.md) (D-546).

### 11.1 Phase 4: open design and data tasks

| Task | Content | Status | Depends on |
|---|---|---|---|
| P4-01 | Buku Induk, Dapodik sync, KGB and kepangkatan history: design, then the R5 build | Todo, in v1 (D-654) | RS-91, RS-105 |
| P4-05 | Final docs and glossary for the 2025–2026 rules ("murid", 12-component rapor, ekskul, JTM) + PDFs | Review (done together in P4-24) | D-210…D-221 |
| P4-06 | Design: assessment and rapor extensions | Todo | P4-05 |
| P4-07 | Design: class and homeroom extensions | Todo | D-214…D-219 |
| P4-08 | Design: principal, operator, supervisor administration (per-item descriptors) | Todo | P4-12 |
| P4-09 | Design: console mapping of core vs add-on | Todo | D-211 |
| P4-10 | Design: e-Rapor SD and RDM export | Todo | D-218, P5-08 |
| P4-11 | Design: Penyusun KSP and evaluasi KSP (after v1) | Todo | D-209, D-217 |
| P4-13 | Legacy app upgrade decisions | Review | D-251 |
| P4-14 | Apply the legacy upgrade to `docs/final/` + PDFs | Review (done together in P4-24) | P4-13 |
| P4-29 | Curate SD core subjects (PP, BIN, MTK, IPAS) | Todo | P4-23 |
| P4-30 | Curate the other SD subjects (SB, PJOK, BIG, BJW, KTB, SSD, KKA) | Todo | P4-23 |
| P4-31 | Curate the religion subjects, SD and MI | Todo | P4-23 |
| P4-19 | Design: assessment landscape (Peta Asesmen, tags, wizard, Wave A) | Todo | D-344…D-351 |
| P4-20 | Apply D-329…D-351 to `docs/final/` + PDFs | Review (done together in P4-24) | P4-16…P4-18 |
| P4-22 | Taxonomy seed and regulation registry in `docs/data/taxonomy/` | Todo | P4-21 |
| P4-23 | Get and extract missing regulations, verify KMA 512/2026 | Todo | — |
| P4-24 | Apply the policy foundation to `docs/final/` + PDFs | Review (done together in P4-24) | P4-21 |

Done in Phase 4: P4-02 (Game kelas), P4-03 and P4-03b (official documents), P4-04 (administration features), P4-12 (supervision instruments), P4-16 (LKPD), P4-17 (internal roles), P4-18 (assessment landscape), P4-21 (policy foundation), P4-25 (this handbook), P4-26 (research digest), P4-27 (legacy brand removal), P4-28 (SIGRAK curriculum dataset), P4-15 (SIGRAK catalogs).

The doc-update tasks P4-05, P4-14, P4-20, and P4-24 ran as one task (P4-24, 2026-11-10) and closed the gaps between the final docs and later decisions (§12.1).

### 11.2 Phase 5: the v1 slices in order

The owner confirmed the order (D-162): foundation, content core, more templates, TKA, Di Kelas, Asesmen, portals, business, after the scaffold and the server.

| Slice | Content | Status | Depends on |
|---|---|---|---|
| P5-01 | Project scaffold and CI | Done | — |
| P5-02 | Server, staging, and monitoring setup | Todo | — |
| P5-03 | Foundation: auth, invitations, schools and roles, years and classes, curriculum import, timetable, school directory, copy classes | Done except P5-03i, P5-03j | P5-01 |
| P5-03i | Calendar (D-253…D-261, D-323) | Todo | P5-03e |
| P5-03j | Draft timetable generator (D-262) | Todo | P5-03i |
| P5-04 | Content core: AI provider engine, template engine, RPM, Dokumen Saya, PDF/DOCX export | Todo | P5-03 incl. P5-03i, D-355 minimum |
| P5-05 | Bank Soal, LKPD, Quiz Battle | Todo | P5-04 |
| P5-06 | TKA: package, exam site, sessions, cards, token, results (2028 season) | Todo | P5-05 |
| P5-07 | Di Kelas with offline sync, Jurnal from RPM | Todo | P5-03 (and P5-04 for the RPM flow) |
| P5-08 | Asesmen: plan, scores, per-TP analysis, rapor, Pindai LJK | Todo | P5-05 |
| — | e-Rapor SD and RDM export, right after P5-08 | Todo | P5-08 (D-218) |
| P5-09 | Portals: principal, operator, supervisor; validation and comments | Todo | P5-03 |
| P5-10 | Business: trial, subscriptions, add-ons, manual payment, Mode Contoh | Todo | P5-03 |

```
P5-01 ─► P5-03 (a…h done) ─► P5-03i ─► P5-03j
                         │        │
                         │        └─► D-355 minimum ─► P5-04 ─► P5-05
                         │                                       │
                         │                     P5-06 ◄───────────┤
                         │                     P5-08 ◄───────────┘
                         │                       └─► e-Rapor / RDM export
                         ├─► P5-07 (needs P5-04 for RPM-driven journal)
                         ├─► P5-09
                         └─► P5-10
P5-02 runs in parallel with all of it.
```

### 11.3 What to build next

Done on 2026-11-11: P5-03i (calendar), P5-03j (draft timetable), the D-355 versioning minimum and the Profil Jenjang data (P5-03k, P5-03l), P4-22 (taxonomy seed, in Tim Validasi review), and P4-23 (six of the ten missing regulations; four wait for the owner, P4-32).

1. **P5-04, the content core** (rebuilt in R5 after the foundation), with the decisions added by P4-13 (D-267, D-269, D-270, D-272…D-277, D-283…D-285) and the console parts D-315 and D-316, plus the Dasar Kebijakan panel and the first Cek Keselarasan rules on the RPM (D-358).
2. In parallel, data and doc work that unblocks later slices: the curriculum curation P4-29…P4-31, the four missing regulation PDFs (P4-32), and Tim Validasi review of the catalogs, taxonomy, calendar, and regulation data. Open owner questions are collected in `docs/drafts/open-questions.md`.

Additions by slice from the legacy upgrade are listed in `legacy-upgrade-01.md` §5: P5-05 gets D-293, D-294, D-296; P5-07 gets D-263…D-271 (teacher side), D-278, D-280, D-289, D-297…D-303, D-321; P5-08 gets D-286…D-292, D-295, D-301, D-304; P5-09 gets the portal views and D-279, D-281, D-304 (mutasi), D-306…D-313; the console gets D-314 and D-317…D-320.

Read more: [`docs/agent/PROGRESS.md`](../agent/PROGRESS.md), [`docs/agent/tasks/P5-03-foundation.md`](../agent/tasks/P5-03-foundation.md), [`docs/drafts/legacy-upgrade-01.md`](../drafts/legacy-upgrade-01.md) §5, D-162, D-355, D-406.

## 12. Decision map

Decisions live in the area files of [`docs/agent/decisions/`](../agent/decisions/); [`docs/agent/DECISIONS.md`](../agent/DECISIONS.md) says which file holds what. The ranges below group them by topic. D-185…D-202 are unused and D-235…D-239 are reserved.

| Range | Topic | In one line |
|---|---|---|
| D-001…D-006 | Repository rules | No AI attribution, language policy, core stack, docs pipeline |
| D-009…D-037 | Product foundation | Scope, users, games, teacher keys, templates, exams, documents, religion |
| D-038…D-047 | Curriculum and TKA data | MI allocation, MI CP shape, TKA categories, forms, scoring |
| D-048…D-054 | Architecture | One codebase, three hosts and guards, modules, jobs, Redis, exam limits |
| D-065…D-070 | Server | Backups, domain, VPS provider |
| D-080…D-085 | Code and CI | Translations, exact pins, CI, forward-only migrations |
| D-088…D-093 | Owner choices | Tunnel, TKA as practice, Mode Contoh, manual payment, PWA |
| D-097…D-110 | Localization and print | Translation groups, glossary, CSV, rupiah, fonts, F4, file names, mail |
| D-111…D-128 | Data review and AI | AN competencies, Tim Validasi, storage, model, backup keys, approvals, KBC, daily counter |
| D-129…D-147 | Monitoring and religion data | Healthchecks.io, thresholds, religion and MI TP/ATP versions |
| D-148…D-156 | Repo identity and docs | Only `main`, owner author, Indonesian URLs, imports, Templat, revisions, translations |
| D-157…D-162 | Business and order | Prices, add-ons, trials, v1 build order (Buku Induk: D-654) |
| D-164…D-170 | Scaffold and foundation | Hosts from env, WIB, supervisor scope, school directory |
| D-171…D-181 | Game kelas | IFP mode, class results, Kode Tayang, Kartu Jawab, templates, content packs |
| D-182…D-184 | Auth | Invitations, passwords, supervisor accounts later |
| D-203…D-209 | Official 2025 documents | Regulation data, optional content, rapor rows, Fase A, 7 KAIH, KKA, KSP |
| D-210…D-221 | Administration features | Follow 2025–2026 rules, core features, JTM, rapor, homeroom, portals |
| D-222…D-225 | Teacher supervision | 18 instruments, scales, principal-only observation, murid feedback |
| D-226…D-234 | Curriculum import | CP table, subjects, import rules, class subjects, muatan lokal, Kode Tayang path |
| D-240…D-251 | School year and timetable | Assignments, years, classes, copy classes, timetable rules |
| D-253…D-262 | Calendar | Holidays, region calendars, class events, effective days, conflicts, draft timetable |
| D-263…D-277 | Completeness and RPM flow | One completeness service, journal outcomes, JP balance, readiness, shifts |
| D-278…D-285 | Berkas and print | Berkas Administrasi, merge, pengesahan, print rules, kop otomatis, sound |
| D-286…D-296 | Assessment and rapor | Pindai LJK, offline scope, weights, remedial, leger lock, Bank Soal, LKPD blocks |
| D-297…D-307 | Kelas Saya | Piket, class cash, contributions, savings, Kehadiran, drafts, catalogs, transfer |
| D-308…D-313 | Supervision portals | PKKS, sekolah binaan requests, follow-up, Pengingat, suggested scores |
| D-314…D-321 | Console | Editable role matrix, AI model per purpose, system health, curriculum console, retention |
| D-322…D-328 | Legacy upgrade wrap-up | Not carried over, Jawa Tengah calendar, regional instruments, LJK layout, console adapters |
| D-329…D-337 | LKPD | Patterns in waves, QR, student session later, Wave 1, local context, embeds |
| D-338…D-343 | Internal roles | Editable powers and scopes, twelve roles, payments, support access, partners, 2FA |
| D-344…D-351 | Assessment landscape | Peta Asesmen, instruments, AI without student data, GPK, offline, Wave A |
| D-352…D-359 | Policy foundation | Position, rule strength, versioning, Profil Jenjang, taxonomy, panel, KMA 512 |
| D-360…D-362 | Repository and docs | Legacy brand removed, this handbook, research digest |
| D-363…D-367 | SIGRAK curriculum and catalogs | One curriculum format, curation per subject, crosswalk, SD allocation from the structure, catalogs |
| D-368…D-371 | Owner answers 2026-11-10 | KBC for SD off by default, OMR in the browser, handwritten answers on the phone, TKA four levels |
| D-388…D-421 | Phase R overhaul | AdonisJS 7, React 19 + Inertia, PostgreSQL 19 (D-412), Ubuntu 26.04 (D-413), nginx and Compose (D-414, D-415), server access and tmux (D-416…D-419), CalVer (D-420), VPS with staging and cold standby, chatbot, Typst, backups, Fondasi, old stack removed, Bahasa Inggris transition |

### 12.1 Where final docs and later decisions differ

None at present. The docs consolidation task P4-24 (which absorbed P4-05, P4-14, and P4-20) applied every later decision to the final docs on 2026-11-10, including the earlier list in this section; its checklist is in [`docs/agent/tasks/P4-24-final-docs-sync.md`](../agent/tasks/P4-24-final-docs-sync.md). The inconsistency about where answer sheets are read was settled by D-369 (in the teacher's browser). When a new decision changes a final doc, update that doc and its PDF in the same task; list any gap left open here.

## 13. Glossary

Indonesian education and product terms used in this handbook and in the code comments. "SIGRAK" marks a product term.

| Term | Meaning |
|---|---|
| AKM | Asesmen Kompetensi Minimum, the literacy and numeracy part of AN |
| AKMI | Asesmen Kompetensi Madrasah Indonesia (Kemenag); its 2026 status is unverified |
| AN | Asesmen Nasional, a national system survey, not a student score |
| ATP | Alur Tujuan Pembelajaran: the ordered flow of TP; in the data, topics (materi pokok) |
| Berkas Administrasi | SIGRAK: the semester bundle of a teacher's documents (D-278) |
| BK | Bimbingan dan Konseling (counselling); BK notes are restricted |
| BOS | Bantuan Operasional Sekolah, the school operating grant; never a payment source for SIGRAK |
| CP | Capaian Pembelajaran: learning outcomes per subject and phase, set nationally |
| Cuti bersama | Joint leave days set by the SKB; a holiday by default (D-255) |
| Dapodik | Kemendikdasmen's school data system of record for SD |
| DPL | Dimensi Profil Lulusan: the 8 graduate profile dimensions (DPL1…DPL8) |
| e-Rapor SD | The government report-card app for SD; SIGRAK exports to its import layout |
| EMIS | Kemenag's data system of record for madrasah |
| Fase | Phase: A (grades 1–2), B (3–4), C (5–6) |
| Fokus (materi) | A focus item inside a topic, usually one per week |
| GPK | Guru Pendamping Khusus; in SIGRAK a teacher assignment, not a role (D-348) |
| Guru kelas | Class teacher who teaches the class subjects of one class |
| Guru mapel | Subject teacher of one special subject across classes |
| IFP | Interactive Flat Panel, the classroom touch screen |
| JP | Jam Pelajaran: one lesson period, 35 minutes in SD/MI |
| JTM | Jam Tatap Muka: a teacher's weekly workload unit |
| Kabar | SIGRAK: the in-app inbox for news and notifications |
| Kaldik | Kalender pendidikan, the school calendar |
| KAIH | Gerakan 7 Kebiasaan Anak Indonesia Hebat: seven habits, the seventh "Tidur Cepat" |
| KBC | Kurikulum Berbasis Cinta (KMA 512/2026), value education in madrasah |
| Kenaikan | Promotion to the next grade, decided by the school |
| KKA | Koding dan Kecerdasan Artifisial; an optional subject in grades 5–6, run as a regular subject or through kokurikuler (D-452) |
| KKG / KKM | Teacher working groups (Kelompok Kerja Guru / Madrasah) |
| KKTP | Kriteria Ketercapaian Tujuan Pembelajaran: criteria for reaching a TP |
| Kokurikuler | Co-curricular learning that strengthens the DPL; replaced P5 |
| Kop | Letterhead; in SIGRAK one uploaded image |
| Korwil | Koordinator wilayah, a regional supervisor role in schools |
| KSP | Kurikulum Satuan Pendidikan: the school's own curriculum, set by the principal |
| Leger | The class grade ledger behind the rapor |
| LJK | Lembar Jawaban Komputer, the answer sheet; *Pindai LJK* scans it |
| LKPD | Lembar Kerja Peserta Didik: student worksheet |
| MI | Madrasah Ibtidaiyah: Islamic primary school under Kemenag |
| Muatan lokal | Local content subject (for example Bahasa Jawa) |
| Murid | Student; the current official UI term (D-210) |
| Mutasi | Student transfer in or out, or between rombel |
| NISN, NIP, NPSN | National student number, civil-servant number, school number |
| Operator | School staff member who administers school data |
| Panca Cinta | The five love themes of KBC |
| Pembelajaran Mendalam | Deep learning: principles berkesadaran, bermakna, menggembirakan; experiences memahami, mengaplikasi, merefleksi |
| Pengawas | School supervisor who oversees several schools |
| Pengesahan dokumen | SIGRAK: the principal's internal approval of a document, with a code (D-281) |
| PG, PGK MCMA, PGK Kategori | Multiple choice; complex multiple choice; true/false per statement |
| PKKS | Penilaian Kinerja Kepala Sekolah: principal supervision by the pengawas |
| Prota, Promes | Yearly and semester programmes |
| Rapor | Report card |
| RDM | Rapor Digital Madrasah, Kemenag's report-card app |
| Rombel | Rombongan belajar, a class group in Dapodik |
| RPM | SIGRAK's lesson plan (Rencana Pembelajaran Mendalam), replacing RPP/modul ajar |
| RTL | Rencana Tindak Lanjut: follow-up plan after supervision |
| Ruang GTK | The national teacher and staff performance platform |
| SAS, STS | End-of-semester and mid-semester summative assessments |
| SD | Sekolah Dasar: primary school under Kemendikdasmen |
| Simulasi TKA | SIGRAK: the TKA practice exam |
| SKB | Joint ministerial decree on holidays and cuti bersama |
| SKL | Standar Kompetensi Lulusan: graduate standards |
| Tayangkan | SIGRAK: present mode on a projector or IFP |
| Tim Validasi SIGRAK | SIGRAK's review team that signs off curated data (D-113) |
| TKA | Tes Kemampuan Akademik: the national academic test for grade 6 |
| TP | Tujuan Pembelajaran: learning objective |
| Wali kelas | Homeroom teacher of a class |

## 14. Where to read more

**Final docs** (English in `docs/final/`, Indonesian PDFs in `docs/pdf/`):

| Doc | Read it for |
|---|---|
| [`product-concept.md`](product-concept.md) | Product, roles, navigation, flows, plans, feature status |
| [`content-engine.md`](content-engine.md) | Templates, wizards, pipeline, RPM, Bank Soal, LKPD, games, TKA, export |
| [`ai-provider-engine.md`](ai-provider-engine.md) | Keys, selection, errors, duplicates, privacy, usage logs |
| [`data-model.md`](data-model.md) | Tables, keys, invariants, tenancy |
| [`design-system.md`](design-system.md) | Tokens, motion, components, charts, voice, terms |
| [`interaction-patterns.md`](interaction-patterns.md) | Command palette, shortcuts, optimistic updates, autosave, tables, drag and drop |
| [`religious-education.md`](religious-education.md) | Six SD religions, MI subjects, KBC |
| [`ifp-classroom.md`](ifp-classroom.md) | Game kelas and the IFP |
| [`research-digest.md`](research-digest.md) | Every research finding so far; check before researching (D-362) |

The stack docs (architecture, server setup, coding standards, export and localization, monitoring, local setup) were removed with the old stack and are rewritten for the new stack in phase R4 (D-407).

**Key drafts** (design detail behind the final docs; their accepted parts are in the final docs):

| Draft | Content |
|---|---|
| [`policy-innovation-layers.md`](../drafts/policy-innovation-layers.md) | Layers, rule strength, versioning, Profil Jenjang, taxonomy (D-352…D-359) |
| [`legacy-upgrade-01.md`](../drafts/legacy-upgrade-01.md) | Legacy app upgrade map to D-253…D-328, doc and task changes |
| [`administration-features.md`](../drafts/administration-features.md) | 2025–2026 rules and administration features (D-210…D-221) |
| [`teacher-supervision-instruments.md`](../drafts/teacher-supervision-instruments.md) | The 18 supervision instruments (D-222…D-225) |
| [`assessment-landscape.md`](../drafts/assessment-landscape.md) | Peta Asesmen and new instruments (D-344…D-351) |
| [`lkpd-exploration.md`](../drafts/lkpd-exploration.md) | LKPD patterns, blocks, local context (D-329…D-337) |
| [`internal-roles.md`](../drafts/internal-roles.md) | Staff roles, scopes, matrix (D-338…D-343) |
| [`dokumen-resmi-sd-mi.md`](../drafts/dokumen-resmi-sd-mi.md) | What the official 2025 documents change (D-203…D-209) |
| [`buku-induk-dapodik.md`](../drafts/buku-induk-dapodik.md) | Buku Induk and Dapodik sync, in v1, built in R5 (D-654) |
| [`curriculum-source-check-2026.md`](../drafts/curriculum-source-check-2026.md) | Findings on the legacy curriculum source files (history) |
| [`open-questions.md`](../drafts/open-questions.md) | Remaining owner questions |

**Data:** [`docs/data/curriculum/README.md`](../data/curriculum/README.md) (curriculum files and provenance), [`docs/data/regulations/README.md`](../data/regulations/README.md) (official 2025 rules as data), [`docs/data/catalogs/README.md`](../data/catalogs/README.md) (SIGRAK catalogs, D-367), `docs/data/schools/` (school directory), `docs/data/tka/` (TKA framework). Planned: `docs/data/taxonomy/`, `docs/data/assessment/`, `docs/data/catalogs/`.

**Agent files:** [`CONTEXT.md`](../agent/CONTEXT.md), [`PROGRESS.md`](../agent/PROGRESS.md), [`feature-inventory.md`](../agent/feature-inventory.md) (each feature's implementation, verification, and requirement state, D-546), [`BACKLOG.md`](../agent/BACKLOG.md), [`DECISIONS.md`](../agent/DECISIONS.md) with [`decisions/`](../agent/decisions/), [`WORKFLOW.md`](../agent/WORKFLOW.md), and the task files in [`docs/agent/tasks/`](../agent/tasks/).
