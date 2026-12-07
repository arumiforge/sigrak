### D-331 — Interactive LKPD runs online; a student session is planned
Accepted · 2026-11-09 · P4-16 · owner's choice (Q5), opens a later exception to D-010
Interactive LKPD steps (embeds, H5P, self-check) run online, in the teacher's app and in the IFP present session. A student session for working on a device comes later, with its own design task. It is session-scoped like the exam site (D-027): no student accounts, a code or card per session, no student data beyond the session, and no AI facing students (Gemini terms bar users under 18). Until then, answers come back through paper (Pindai LJK, D-286; Kartu Jawab, D-174) or the teacher's checklist.
Reason: owner's choice; the exam site already shows how a session-scoped student access can stay inside the privacy rules.

### D-332 — LKPD Wave 1: nine patterns
Accepted · 2026-11-09 · P4-16 · owner's choice (Q2)
The first patterns after v1 are Detektif Teks, Peta Cerita, Data Kelasku, Etnomatematika, Misi Petualangan, Tiga Jalur, Tiket Keluar, Kotak Terkunci, and Pikir Komputasional Tanpa Komputer. The Kotak Terkunci code is checked on the teacher's sheet, in the app, or on the IFP (online, D-331).
Reason: owner's choice; adds the escape-room pattern and unplugged computational thinking (strong evidence, KKA through kokurikuler, D-208).

### D-333 — Local context profile per school, seed lists first for Kudus, Jepara, Pati
Accepted · 2026-11-09 · P4-16 · owner's choice (Q3)
A school sets a *Konteks Daerah* profile: local language, foods, crafts, places, festivals, occupations, stories, and themes to avoid. Seed lists start with Kudus, Jepara, and Pati and are reviewed by Tim Validasi SIGRAK (D-113). The AI uses only items from the profile and the seed list, and the teacher confirms them. Items unsuitable for children (for example tobacco) are excluded in the seed data.
Reason: local context has the most consistent research support; the AI must not invent local facts.

### D-334 — Self-hosted H5P player and 3D/AR viewer
Accepted · 2026-11-09 · P4-16 · owner's choice (Q6), within D-033
Wave 3 bundles `h5p-standalone` (MIT, not the GPL H5P PHP library) and Google `model-viewer` (Apache-2.0), with a curated library of CC-BY 3D models and H5P packages on local disk (D-114). No student account and no third party at view time.
Reason: AR and interactive content without building an engine and without sending students to outside services.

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

### D-338 — Staff powers fixed in code, scopes editable
Accepted · 2026-11-09 · P4-17 · owner's choice (RQ1), keeps D-314
What each staff role may do stays in code. The admin edits only each staff member's scope: region (province, kabupaten, kecamatan) or a named school list, level (SD/MI), and field (subject group or religion). Scope changes are logged.
Reason: fixed powers are testable and safe; scopes change with the team.

### D-339 — Eleven staff roles, all active
Accepted · 2026-11-09 · P4-17 · owner's choice (RQ2), amends D-167 · pruned 2026-12-07: AI models moving to the owner only (superseded by D-482)
Staff roles: Pemilik (`owner`), Admin (`admin`), Validator (`validator`), Penyusun Konten (`content`), Kurator Kurikulum (`curriculum`), Support (`support`), Pemasaran (`marketing`), Penjualan (`sales`), Koordinator Wilayah (`regional_lead`), Keuangan (`finance`), Teknis (`engineer`). All are available from the start. A person may hold several roles, each with its own scope (`staff_role_assignments` replaces `staff_users.role`). Prices move from admin to owner. Powers per role: `docs/drafts/internal-roles.md`. A validator never signs off their own work.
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
Accepted · 2026-11-09 · P4-17 · owner's choice (RQ6, refined the same day) · pruned 2026-12-07: the Laravel Fortify library (superseded by D-411 / old stack)
Two-factor sign-in uses a 6-digit code from an authenticator app (TOTP, for example 482 913), built with a mature library, not our own engine. It is required for the Pemilik and Admin roles now and optional for other staff. It can later be offered to every account, teachers included, since teachers already know this flow. There are no recovery codes: a user who loses access asks a SIGRAK admin, who resets the 2FA so the user can enrol the authenticator again. Every reset is logged.
Reason: familiar to teachers, standard, and simple to support.

### D-344 — Peta Asesmen is one curated dataset
Accepted · 2026-11-09 · P4-18 · owner's choice (AQ1)
The assessment taxonomy (domains, purposes, methods, media, scoring, uses) lives in `docs/data/assessment/` with `status: draft` until Tim Validasi review, plus `docs/drafts/assessment-landscape.md`. The owner's MAP-01…MAP-08 codes are kept as section references, not separate documents. Every instrument carries its tags.
Reason: one source; tags let one instrument serve several purposes.

### D-345 — Assessment landscape design is its own task
Accepted · 2026-11-09 · P4-18 · owner's choice (AQ2)
The assessment landscape gets its own design task (P4-19), separate from P4-06 (assessment and rapor extensions). The two link where they meet (diagnostic, item analysis, rapor).
Reason: owner's choice; the landscape is wider than the rapor extensions.

### D-346 — New assessment instrument templates
Accepted · 2026-11-09 · P4-18 · owner's choice (AQ3), follows D-024
New templates, one per kind: Rubrik Kinerja (practice, demonstration, project, product, MI ibadah practice), Observasi DPL (behaviour indicators per dimensi profil lulusan, observed several times, shown as trends), Cek Kesiapan Awal (grade 1 and new students; result is a profile, not a score), Akomodasi Murid (per-student accommodations), and self and peer assessment cards.
Reason: covers what written tests cannot measure.

### D-347 — Assessment AI without student data; names read on the device
Accepted · 2026-11-09 · P4-18 · owner's choice (AQ4, refined the same day), keeps D-023 · pruned 2026-12-07: OMR on SIGRAK's own server (superseded by D-369)
Teacher-side AI makes instruments, tags misconceptions, and drafts feedback from class patterns. Student names on paper are read by text recognition on the teacher's device and matched to the roster there, so the teacher need not check names by hand. The text of an essay answer, without any student data, may be sent to Google AI for scoring help, and the teacher decides the score. Reading handwriting and voice with AI comes later. No student personal data goes to an AI provider (D-023).
Reason: saves teachers' checking time while staying inside the Gemini terms and UU PDP.

### D-348 — GPK is a teacher assignment
Accepted · 2026-11-09 · P4-18 · owner's choice (AQ5)
A guru pendamping khusus is a teacher assigned to certain students, not a new school role. School roles stay teacher, principal, operator, supervisor.
Reason: keeps school roles simple.

### D-349 — Observation and rubric entry works offline
Accepted · 2026-11-09 · P4-18 · owner's choice (AQ6), amends D-016
Observation and rubric results are entered on the phone in Di Kelas offline and sync by `client_uuid`, like attendance.
Reason: practice and observation often happen outside the classroom without signal.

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

### D-353 — Rule strength decides how the app reacts
Accepted · 2026-11-09 · P4-21 · owner's choice (PQ2), extends the `force` tags of D-203
Every rule carries a strength: `mandatory`, `minimum`, `maximum`, `recommended`, `not_recommended`, `example`, `school_discretion`, `teacher_discretion`, `free`. The app blocks only clear L1/L2 mandatory rules, warns below a minimum or above a maximum (as D-232), shows a hint for recommended and not recommended (as D-206), and leaves the rest free. Defaults that are only examples are labelled "Contoh". Layers L0–L6 follow §2 of the P4-21 draft.
Reason: a guardrail, not a gate; schools that innovate are never stopped.

### D-354 — Regulations and rule sets are versioned data
Accepted · 2026-11-09 · P4-21 · owner's choice (PQ3), extends D-229 and D-317
Target model: `regulations` (legal documents with issue, promulgation, and effective dates, status, verification level), `regulation_relations` (amends, revokes, implements, references), `rule_sets` (a versioned package per domain with `applies_from_school_year`, level and region scope, transition, supersedes), and `rules` (key, strength, value, source reference). `curriculum_versions` becomes the curriculum kind of rule set by adding columns. The policy in force is resolved from school year, level, and region. A document stores the rule-set codes it was made under and never changes silently. Rules published mid-year apply from the next school year unless the regulation says otherwise.
Reason: rules change every year; schools and documents must stay traceable.

### D-355 — Minimal versioning before P5-04
Accepted · 2026-11-09 · P4-21 · owner's choice (PQ4) · pruned 2026-12-07: the `config/curriculum.php` pointer it replaced (old stack)
Before P5-04 (content core): `curriculum_versions` gets `effective_on`, `applies_from_school_year`, and `supersedes_id`; a policy-profile resolver exists (D-230 behaviour unchanged); the Profil Jenjang data (D-356) exists. The full `regulations` and `rules` tables, the console for every domain, and Kabar Regulasi come with P5-09 or their own slice.
Reason: an RPM must record its rule set from the first one made.

### D-356 — Profil Jenjang: SD and MI as data over one core
Accepted · 2026-11-09 · P4-21 · owner's choice (PQ5)
One codebase with a shared core. Each level (`sd`, `mi`) has a versioned Profil Jenjang record: ministry, rule-set codes per domain, character frameworks on (MI adds KBC), RPM extra fields, rapor export target (e-Rapor or RDM), wali kelas JTM defaults (D-212), external assessments. Code reads the profile and never branches on `level == mi`. New levels become new profiles.
Reason: SD and MI share the national standards and differ in a few domains; data keeps that cheap and safe.

### D-357 — Master taxonomy
Accepted · 2026-11-09 · P4-21 · owner's choice (PQ6)
One master taxonomy in `docs/data/taxonomy/` (`status: draft` until Tim Validasi review, D-113) with facets A Policy, B Curriculum structure, C Profile and character, D Learning, E Assessment (Peta Asesmen, D-344), F Content, G Context, H Administration. Each node has a stable code, Indonesian label, parent, level scope, source, strength, status, and version, plus crosswalks between versions (e.g. Profil Pelajar Pancasila → 8 DPL, P5 → kokurikuler). Closed lists only where a rule fixes them; schools may add local items to open lists. Seed data is task P4-22; it joins the legacy app catalogs (P4-15) instead of duplicating them.
Reason: one name and code per concept lets features tag content and show which standard an innovation serves.

### D-358 — Dasar Kebijakan panel and Cek Keselarasan
Accepted · 2026-11-09 · P4-21 · owner's choice (PQ7)
Every document shows a short Dasar Kebijakan panel (CP, TP, DPL, principles, regulation and rule-set version), read from its taxonomy tags. One checker, Cek Keselarasan, returns block, warning, and hint lines by rule strength (D-353) on save and in principal and supervisor review; it never rewrites the teacher's work. Both start with the RPM in P5-04 and grow with each slice.
Reason: makes innovation accountable without slowing teachers.

### D-359 — KMA 512/2026 is the KBC source
Accepted · 2026-11-09 · P4-21 · owner's choice (PQ8), updates the source of D-126 · pruned 2026-12-07: the open question on KBC fields for SD (answered by D-368)
Keputusan Menteri Agama No. 512 Tahun 2026 (Pedoman Kurikulum Berbasis Cinta, set 31 March 2026, in force on that date; official PDF supplied by the owner, `docs/sources/KMA_No_512_Tahun_2026_Pedoman_Kurikulum_Berbasis_Cinta.pdf`) replaces SK Dirjen Pendis 6077/2025 as the KBC source. It keeps Panca Cinta (cinta Tuhan, cinta diri dan sesama manusia, cinta lingkungan, cinta ilmu, cinta tanah air) and adds six nilai dasar (spiritual, personal, sosial, ekologis, kebangsaan, intelektual), six principles, 12 suggested methods, 10 assessment instruments, and three levels of practice (merintis, berkembang, mekar). KBC is not a subject; results are reported through Akhlak or Budi Pekerti and the attitude notes, never as labels or rankings. D-126 stays as it is (MI only). The KMA also covers religion teachers in general schools, SD included.
Reason: the official KMA supersedes the Dirjen guide.

### D-360 — The repository drops the legacy brand
Accepted · 2026-11-09 · owner's choice · pruned 2026-12-07: the Laravel file example (old stack)
Current files no longer name the owner's previous app. English text says "the legacy app"; Indonesian text says "aplikasi lama"; curriculum data notes say "SIGRAK". Files with the old name were renamed (e.g. `docs/drafts/legacy-upgrade-01.md`). As an exception to "kept as received", owner sources in `docs/sources/` may be renamed and edited for the brand only; the old functionality PDF is kept under a new name with its content unchanged. Git history is not rewritten. Decision entries before this one keep their meaning; their wording was updated in place for the brand only.
Reason: the owner wants the repository focused on the new brand.

### D-361 — Developer handbook
Accepted · 2026-11-09 · owner's choice
`docs/final/developer-handbook.md` tells the whole SIGRAK process end to end for developers (position, users, policy layers, the flow from school setup to rapor and portals, architecture, data, AI, exports, operations, way of working, decision map, glossary), marking what is built and what is still design. Its Indonesian PDF, `docs/pdf/developer-handbook.pdf`, is the one complete reading for a new developer. Update it when a phase ends or a major decision changes the flow.
Reason: the owner wants one complete reading for developers.

### D-362 — Research digest
Accepted · 2026-11-09 · owner's choice
`docs/final/research-digest.md` (with its Indonesian PDF) collects every research finding so far: regulations, field and journal studies, benchmarks, technical research, with source, date checked, verification level, implication, and related decisions. Before new research, check it; after research, add the findings to it.
Reason: avoid repeating research across sessions.

### D-363 — One SIGRAK curriculum format
Accepted · 2026-11-09 · P4-28 · owner's choice (interview 2026-11-09), supersedes "one version per CP set" of D-139/D-145 for topics
All topics, TP, ATP, and fokus use the D-140 shape in SIGRAK files, one version per level and year: `SIGRAK-SD-2026-R1` (`sigrak-sd-2026-r1-umum.json`, `sigrak-sd-2026-r1-agama.json`) and `SIGRAK-MI-2026-R1` (`sigrak-mi-2026-r1.json`). Codes: topic `SIGRAK-SD-2026-R1-PP-K1-01`, TP `…-TP01`, fokus `…-FM01`. Official CP versions and structure versions stay separate. The importer reads only the SIGRAK format and refuses the legacy app format. Earlier decision entries and archived drafts keep old version codes as history; active docs, code, and data use the new names.
Reason: one curriculum view curated by SIGRAK, with nothing that looks like the legacy app.

### D-364 — Curation per subject
Accepted · 2026-11-09 · P4-28 · owner's choice
Each subject in a SIGRAK file has `curation.status` ∈ {`converted`, `in_review`, `curated`} with `since`, `reviewed_by`, `reviewed_on`, and `note`; the import keeps it in the version's file meta. Only `curated` subjects are active for teachers (enforced from P5-04). Checklist: CP matches the official decree; TP cover the CP; ATP order and JP match Permendikdasmen 13/2025 or KMA 1503/2025; fokus linked to TP; known issues closed; references recorded. Tasks P4-29…P4-31.
Reason: subjects can go live one by one as they are checked, instead of waiting for the whole dataset.

### D-365 — Old codes only in a crosswalk
Accepted · 2026-11-09 · P4-28 · owner's choice · pruned 2026-12-07: the Laravel migration on `topics` (old stack)
`docs/data/curriculum/crosswalk-legacy-2026.json` maps old topic, TP, and fokus codes (legacy IDs, aliases, earlier draft codes) to SIGRAK codes, with retired IDs. It is for the team and never imported.
Reason: old codes stay traceable without leaking into the product.

### D-366 — SD allocation only from the official structure
Accepted · 2026-11-09 · P4-28 · owner's choice, refines D-234 · pruned 2026-12-07: the Tata Boga JP trim (superseded by D-458) and `SourceOverrides` (old stack)
The legacy SD allocation file is removed; `subject_allocations` for SD come only from Permendikdasmen 13/2025. Semester JP targets the topics are checked against live in the SIGRAK files (`subjects[].allocations`); weekly distribution stays a default until the school calendar computes it (P5-03i).
Reason: one source of truth for allocation, and data fixes live in the data.

### D-367 — SIGRAK catalogs
Accepted · 2026-11-09 · P4-15 · owner's choice, refines D-305
The usulan-01 catalogs are curated into `docs/data/catalogs/` (`cocurricular-themes.json`, `extracurriculars.json`, `class-inventory.json`, `form-options.json`, `admin-document-components.json`) with English keys, Indonesian labels, `SIGRAK-KAT-…` codes, `source_ref`, and `status: draft` (D-113). Print/progress rules and holidays are not catalogs (D-280…D-283, D-263, P5-03i).
Reason: one reviewed place for the option lists, under SIGRAK names.

### D-368 — KBC fields for SD are off by default, admin can switch them on
Accepted · 2026-11-10 · owner's choice, answers the open question of D-359
SD religion teachers do not see the KBC fields (Tema KBC, Materi Insersi, nilai dasar) by default. A SIGRAK admin can switch them on when needed, as a Profil Jenjang (D-356) or console setting. D-126 stays: KBC fields for every MI subject.
Reason: KMA 512/2026 covers SD religion teachers, but SD schools follow Kemendikdasmen; keep it optional.

### D-369 — Answer sheets are read in the teacher's browser; only results go to the server
Accepted · 2026-11-10 · owner's choice, confirms D-287 and D-289, replaces the "OMR on SIGRAK's own server" wording of D-347
Pindai LJK reads the bubbles in the browser on the teacher's phone with a JavaScript OMR library. Only the answers read and their confidence go to the server; sheet photos are not uploaded. The offline queue of D-289 stays.
Reason: saves server resources, and mature OMR engines exist for JavaScript (and PHP).

### D-370 — Reading essay and handwritten answers on the phone
Accepted · 2026-11-10 · owner's choice, extends D-347; built after Pindai LJK in P5-08
The teacher's phone reads handwritten answers (Uraian, Isian) into text. The teacher sees the photo and the text side by side and corrects misread text; the photo never leaves the phone. Only the answer text, without the student's name, goes to the AI with the key or rubric, tagged with a code of **nomor absen + nomor soal** (e.g. `12-3`). The AI suggests a score and feedback; the teacher decides the score (D-347). SIGRAK maps the code back to the student in that class, so the teacher knows whose answer it is when checking again. The absence number is printed on the sheet. Built as a follow-up task after Pindai LJK, once the text-recognition engine has been tested on samples of SD handwriting.
Reason: saves teachers' checking time while keeping photos and names of children off AI services.

### D-371 — TKA results: four levels shown, official category and predicate stored
Accepted · 2026-11-10 · owner's choice, completes D-041 and D-120
Teachers and students see four levels: Istimewa, Baik, Memadai, Kurang. Data and exports store the official category (Baik, Memadai, Kurang) plus the Istimewa predicate for scores of 95,00 or more (Kepmendikdasmen 56/2026), so they match the SHTKA. The scale is 0–100. Level texts: Istimewa, the top predicate; Baik, good command of the tested competencies; Memadai, basic command with material to improve; Kurang, needs further improvement. SIGRAK results are practice results; the UI notes that official TKA results (SHTKA) complement and validate rapor scores in jalur prestasi and SPMB. `exam_results` stores category and predicate separately.
Reason: the owner's four-level view, kept consistent with the 2026 decree.

### D-372 — P4-13 closed
Accepted · 2026-11-10 · owner's confirmation
The legacy app upgrade decisions (P4-13, D-252…D-328) are done. Applying them to the final docs stays in the docs consolidation task.
Reason: owner confirmed.

### D-378 — Profil Jenjang lives in versioned data files; the resolver picks rule sets per school year
Accepted · 2026-11-11 · P5-03k, P5-03l · implements D-355 and D-356 · pruned 2026-12-07: the PHP class name and the `config/curriculum.php` note (old stack)
The Profil Jenjang is `docs/data/profiles/<level>.json`; each file holds versions with `applies_from_school_year`. A database table and console editing come with the full rule-set model (P5-09). `curriculum:import` copies each rule set's `effective_on`, `applies_from_school_year`, and predecessor onto `curriculum_versions`. `PolicyProfileResolver` picks, per domain, the listed version that is not retired and has started by the school year (a province entry beats a national one); when none has started it uses the earliest listed one; results are cached per school year and refreshed by every import.
Reason: data first, with no second source to drift; a table can come once the console edits profiles.

### D-379 — STS and SAS days are not effective days
Accepted · 2026-11-11 · P5-03i · owner's choice, confirms D-259
Days of an STS or SAS (`exam` events) count as non-effective days, as D-259 says, even where a provincial kaldik counts assessment weeks as effective. The Jawa Tengah reference calendar keeps its SAS windows as notes; a school enters its own STS and SAS dates, and its effective days drop accordingly.
Reason: no lessons run on assessment days, so they cannot hold RPM meetings.

### D-380 — One school calendar, kept by the operator; others propose changes
Accepted · 2026-11-11 · P5-03i · owner's choice, replaces the wali kelas edits of D-258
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
Accepted · 2026-11-11 · owner's choice · settles D-279 against XP-33
Each PDF in the ZIP is named by a running number and the teacher's assignment, never the teacher's name: `03-guru-kelas-4a.pdf`, `07-guru-mapel-pjok.pdf` (the D-383 term for the level). The ZIP holds `daftar-isi.pdf`, which lists number, assignment, and teacher name. XP-33 stays without exception.
Reason: the principal can tell the files apart without teacher names in file names.

### D-385 — Pusat Tindak Lanjut for teachers sits in Hari Ini
Accepted · 2026-11-11 · owner's choice · confirms the P4-24 placement of D-310
The teacher's own Pusat Tindak Lanjut is in the Hari Ini menu, next to Siapkan besok.
Reason: follow-ups are daily work, seen every time the app opens.

### D-386 — Ekstrakurikuler and Tabungan in Kelas Saya, Arsip Tahun Ajaran in Tahun Ajaran
Accepted · 2026-11-11 · owner's choice · confirms the P4-24 placements of D-216, D-219, D-301, D-318
Ekstrakurikuler and Tabungan stay in Kelas Saya (Tabungan inside Keuangan, which a school may turn off). Arsip Tahun Ajaran stays inside the operator's Tahun Ajaran menu.
Reason: the owner accepted the placements written in the final docs.

### D-388 — Total overhaul: AdonisJS 7 modular monolith
Accepted · 2026-11-27 · R0 · owner's choice · supersedes the Laravel stack (D-028 engines, D-074 Pest, D-094 exam client) and P5-01 · pruned 2026-12-07: Node 24 LTS (superseded by D-412)
The app is rebuilt on **AdonisJS 7** (TypeScript strict) as a **modular monolith**: one repository, one image, process roles `web` (`app.` + `admin.`), `exam` (`ujian.`), `worker-ai`, `worker-exports`, `worker-default`, `scheduler`. Queues on **BullMQ** (Redis); server-sent events through **Transmit** for AI progress and chatbot streaming. Tests in **Japa**. NestJS is dropped (no mobile app, no public API). Product rules in `docs/final/` (product, content engine, data model, AI layer, design) stay; only the stack changes.
Reason: one language from server to browser, strong conventions for a monolith with Inertia, cheaper realtime and queues than the Laravel setup.

### D-389 — Frontend: React 19 + Inertia, no SSR for the app
Accepted · 2026-11-27 · R0 · owner's choice · supersedes D-008, D-075, D-076
**React 19 + Inertia** (AdonisJS adapter), React Compiler, TypeScript strict. The app has **no SSR**; public pages (login, privacy, terms, contact, `/panduan`) are server-rendered HTML (Edge or per-page SSR). The app must feel like an SPA: persistent layouts, prefetch, deferred props with skeletons, optimistic updates with undo, view transitions.
Reason: owner's preference; SSR adds server load without benefit behind a login.

### D-390 — UI kit and design direction
Accepted · 2026-11-27 · R0 · owner's choice · replaces TailAdmin · pruned 2026-12-07: "soft motion" (superseded by D-501)
Tailwind 4 + shadcn/ui (Radix) + Motion, Sonner, Vaul, cmdk, TanStack Table + Virtual; TanStack Query only for chatbot and search; no TanStack Start. Design follows Fondasi `ui.md` and `feedback.md` (F-010, F-014, F-022) with a **rich identity**: Codex-made illustrations and assets (SD/MI teachers and pupils, madrasah, Bhinneka, real classrooms); every page works before decoration loads. Codex is the main helper for visual assets (F-011): `ai/` holds the queue, `CODEX.md` and `style-guide.md`; Claude writes briefs, Codex delivers PRs, Claude reviews and installs.
Reason: owner's choice (K12, K14).

### D-391 — Server: one VPS, plus a cold standby
Accepted · 2026-11-27 · R0 · owner's choice · supersedes D-087, D-096 (size); provider of D-070 not yet re-decided and the Docker-only-for-Gotenberg rule of D-028 · pruned 2026-12-07: size, Ubuntu 24.04, NAT without public IP, staging on the same VPS, Fondasi scripts (superseded by D-413, D-496, D-497, D-512, D-490)
Production VPS, everything in Docker, `cloudflared` (D-088 stays). A **cold standby VPS** of the same spec is restored from backups with `setup.sh`/`check.sh`; one tunnel per VPS, hostnames move between tunnels on failover (F-004, F-008). Secrets follow the Fondasi app contract: `stack.env` on the server plus the password manager, never in git (F-005).
Reason: a standby that can be rebuilt from backups covers provider failure.

### D-392 — Priorities: teachers, principals, supervisors; TKA is a low-priority add-on
Accepted · 2026-11-27 · R0 · owner's choice · refines D-162
Teachers, principals and supervisors are fully integrated first: learning, modul ajar/RPM, Bank Soal, LKPD. The TKA exam is a low-priority add-on, not active in every school (D-158). Users have high-end phones; bundle size is not a concern. No native app; installable PWA, Di Kelas offline stays (D-093).
Reason: where schools get daily value.

### D-393 — Chatbot: two modes on the owner's OpenAI-compatible keys
Accepted · 2026-11-27 · R0 · owner's choice · Fondasi F-019 with one exception (D-394)
The chatbot runs on the owner's OpenAI-compatible API keys (rotation with failover, F-019) and has **two modes**: (1) **system Q&A** for every user: how to use the app, curriculum and regulations (RAG with citations), and short in-page suggestions on content pages; (2) the **school chatbot** of D-394. Quick choices and the app's own Q&A come first, AI last. On content pages the assistant gives **short suggestions only**; full documents stay with the teacher's Gemini keys (D-023). Quotas differ **per subscription plan**, with a monthly budget cap; when a limit is hit the chatbot falls back to quick answers and Q&A. Personal data is masked before matching, sending or storing.
Reason: help without shifting content-generation cost to SIGRAK.

### D-394 — School chatbot under the school–parent agreement
Accepted · 2026-11-27 · R0 · owner's choice · app exception to F-019 ("app content only"), follows F-023 · pruned 2026-12-07: the open point on parents (closed by D-443)
A second chatbot mode answers from the school's own data (for example attendance, scores, follow-ups) for school staff, the principal and the supervisor, inside the logged-in app and only where the school holds the agreement with pupils and parents (F-023, `school-data.md`): agreement version stored, permissions per field group, every answer limited to what the asking role may already see, sensitive views audited. Supervisors see aggregates of their schools.
Reason: the owner wants school data reachable through the chatbot under the existing agreement.

### D-395 — Payments: static micro-business QRIS first
Accepted · 2026-11-27 · R0 · owner's choice · keeps D-091, D-340
Stage 1: a static UMI QRIS from the owner's bank, amount with a unique code, manual confirmation by Keuangan or the owner. Stage 2: dynamic QRIS through an aggregator that accepts individual (NIB) merchants.
Reason: the owner is an individual business; cheapest and simplest start.

### D-396 — Domains: one app for all levels; SMP/MTs later
Accepted · 2026-11-27 · R0 · owner's choice · extends D-069 · pruned 2026-12-07: `sigrak.com` as a separate Framer site (superseded by D-435)
`app.sigrak.com` is one app for all levels; `ujian.` and `admin.` stay; no per-level subdomains. The first development scope is **SD/MI only**. SMP/MTs comes later with many different features; its scope is decided only after the SD/MI work is finished (owner, relayed by the discussion session, 2026-11-27). The multi-level design through Profil Jenjang (D-356) stays, but phase R plans no SMP-specific work.
Reason: one codebase and one login for every level.

### D-397 — No Firebase
Accepted · 2026-11-27 · R0 · owner's choice
Notifications use Web Push for the PWA; FCM only if a real need appears.
Reason: no native app; fewer vendors.

### D-398 — PostgreSQL 18 replaces MySQL
Accepted · 2026-11-27 · R0 · owner's choice · supersedes D-007 · pruned 2026-12-07: WAL archive target R2 (superseded by D-484); the "version superseded by D-412" marker (D-499 returned to PostgreSQL 18)
PostgreSQL 18 with pgvector (chatbot RAG), JSONB, and row-level security as a second tenancy wall next to the app's checks. Continuous WAL archiving (pgBackRest or WAL-G) for point-in-time recovery.
Reason: vectors, JSON and recovery in one database.

### D-401 — Reference data: SIGRAK keeps its own copies; Fondasi checked on request
Accepted · 2026-11-27 · R0 · owner's choice · app exception to F-003
SIGRAK adapts Fondasi but keeps its **own copies and adjustments** of reference data in `docs/data/` (curriculum, calendars, regions, schools, TKA framework). No automatic `fondasi-sync`. When a developer asks, an agent checks Fondasi for newer data and decisions with `docs/agent/fondasi-check.md` and brings the changes in as a normal reviewed change; `docs/drafts/fondasi-uptake.md` records what was taken.
Reason: SIGRAK's curated data has its own codes and fixes; updates stay deliberate.

### D-402 — Icons: Hugeicons Pro under the owner's licence
Accepted · 2026-11-27 · R0 · owner's choice · app exception to F-010 (Lucide)
The app uses Hugeicons Pro. The owner uploads the licensed files to the repository once it is private; any licence key goes to `stack.env` or a CI secret, never into git. Icons are bundled and self-hosted (F-018).
Reason: the owner holds a Pro licence and prefers its style.

### D-403 — Error tracking: GlitchTip on the VPS
Accepted · 2026-11-27 · R0 · owner's choice
Errors go to a self-hosted GlitchTip (Sentry-compatible SDKs) on the VPS, with personal data scrubbed before sending.
Reason: error data stays on our server.

### D-404 — Backups: 7 days local
Accepted · 2026-11-27 · R0 · owner's choice · app exception to Fondasi's 14-day local retention · pruned 2026-12-07: the off-site part: 30 days on R2, monthly copies to the owner's disk and B2; the 200 GB size (superseded by D-484, D-496)
Local backups keep 7 days on the SSD.
Reason: SSD space.

### D-405 — Recovery targets: RPO ≤ 5 minutes, RTO ≤ 1 hour
Accepted · 2026-11-27 · R0 · owner's choice
At most five minutes of data may be lost and service must be back within one hour on the standby VPS. Recovery is rehearsed on a schedule (R3 runbook).
Reason: schools work on live data during lessons.

### D-406 — Feature freeze during the overhaul
Accepted · 2026-11-27 · R0 · owner's choice · pauses D-162 slices P5-02…P5-10
From 2026-11-27, for about 8–12 weeks, no new features. Phase R replaces Phase 5's Laravel work; the slices are rebuilt on the new stack after R1. Docs and data tasks that do not depend on code (curation P4-29…P4-31, Tim Validasi reviews) continue.
Reason: avoid building twice.

### D-407 — Old stack removed from the repository root
Accepted · 2026-11-27 · R0 · owner's choice ("ganti langsung di akar", "hapus semua tentang laravel dan stack lama") · pruned 2026-12-07: the `laravel-final` tag note (superseded by D-423) and "decision history kept as written" (superseded by D-433)
The Laravel app, its config, CI, and the stack-specific final docs (architecture, server setup, coding standards, server monitoring, local setup, export and localization) and their PDFs are deleted. The new app is built at the repository root. Stack mentions in the remaining final docs are cleaned in R0-03; new stack docs come in R4.
Reason: one coherent `main`; nothing was ever deployed.

### D-408 — Adopt Fondasi
Accepted · 2026-11-27 · R0 · owner's choice · Fondasi F-016 at commit bc9e391
SIGRAK adopts Fondasi through `fondasi-adopt`: audit in `docs/fondasi-audit.md`, base setup (pointer block in `CLAUDE.md`, `AGENTS.md`, commit-msg hook, commit-policy workflow, `ai/`) in R0-02. Fondasi decisions apply unless this log records an exception (D-394, D-401, D-402, D-404).
Reason: shared rules for server, storage, UI, feedback and AI across Arumi Studios apps.

### D-409 — Repositories private; the SK sample anonymised in place
Accepted · 2026-11-27 · R0 · owner's choice · pruned 2026-12-07: "Git history is not rewritten" and its reason (superseded by D-423)
The owner makes the SIGRAK repository (now `arumiforge/sigrak`) and `arumiforge/fondasi` private on GitHub. `docs/sources/Contoh_SK_Pembagian_Tugas_SD_Semester_Genap_2025_2026.pdf` is replaced by an anonymised copy: names become "Nama Kepala Sekolah" / "Nama Pegawai N", NIPs "(disamarkan)", signature and stamp removed, metadata cleared. Owner-supplied sources may be edited to remove personal data (extends D-360).
Reason: no personal data in the repository.

### D-410 — SD/MI Bahasa Inggris follows Fondasi F-031
Accepted · 2026-11-27 · R0 · owner's choice · supersedes D-387
For SD/MI grades 3–6, Bahasa Inggris follows the transition of Permendikbudristek 12/2024 Pasal 33 huruf a, as Fondasi `mapel` records it: elective by school readiness until 2026/2027, compulsory from 2027/2028. Grades 1–2 stay optional. Curriculum data and docs are updated in R0-04.
Reason: owner's choice to follow the shared data set.

### D-411 — Nothing is ported from the Laravel build; everything starts on the new stack
Accepted · 2026-11-27 · R0-10 · owner's choice ("hapus semua terkait legacy app, mulai semua dari stack baru"; "legacy" means the Laravel build) · refines D-407 · pruned 2026-12-07: "this log stays as history" (superseded by D-433)
No code, migrations, language files, tests, configuration or file paths are carried over from the removed Laravel build. Every part of the new app is written fresh on the D-388…D-405 stack, from the product rules in `docs/final/`, this log and Fondasi. Tag `laravel-final` is no longer a reference for any task. SIGRAK product content stays, including the legacy app decisions D-252…D-328; it is reviewed or reworked step by step in later R tasks. Laravel-era technical decisions are marked superseded by this decision; their stack-neutral rules are kept where the marker says so. Finished task files stay as history.
Reason: one clean start on the new stack, without old code steering the new design.

### D-412 — Version policy: latest LTS or stable, pinned exactly
Accepted · 2026-11-27 · R0-11 · owner's choice ("setuju, pakai Node 26 dan PostgreSQL 19"; "setuju semua") · supersedes the Node part of D-388 and the version in D-398 · pruned 2026-12-07: PostgreSQL 19 (superseded by D-499); the Dependabot option (superseded by D-428)
Node 26 LTS instead of 24. Always the latest LTS or stable release, never Current, odd, alpha or beta; an x.0 release only in development. Versions are pinned exactly (lock files, image tags) and updated through Renovate PRs: patches monthly, majors reviewed yearly; move to a new LTS within 6 months of its release. Checked 2026-11-27: Node 26.13 (`node:26-slim`), pgBackRest 2.60, nginx 1.30 stable (alpine), Redis 8.8 (Valkey 9 is the BSD fallback if licensing ever matters), BullMQ 6.7, Docker Engine + Compose v2 from Docker's repository; cloudflared, Typst and GlitchTip at their latest stable releases, pinned.
Reason: longest support windows and fewer forced upgrades after launch.

### D-413 — Ubuntu 26.04 LTS on the production and standby VPS
Accepted · 2026-11-27 · R0-11 · owner's choice ("setuju pakai Ubuntu 26.04") · supersedes D-086 and the Ubuntu 24.04 part of D-391 · pruned 2026-12-07: the image check, the trial on the standby and the Fondasi script gap (superseded by D-424, D-485, D-490)
Both servers are fresh, so they start on Ubuntu 26.04 LTS (support to 2031; 26.04.1 is out). PostgreSQL's apt repository, Docker and cloudflared serve it. SIGRAK's own server notes cover the 26.04 specifics.
Reason: a new server should not start on an LTS that has two fewer years of support.

### D-414 — nginx in front of the app
Accepted · 2026-11-27 · R0-11 · owner's choice ("tetap nginx", after comparing Caddy, Traefik, HAProxy, Angie and no proxy)
One small nginx 1.30 stable (alpine) container per environment, the only published port, on `127.0.0.1` per the Fondasi app contract. Path: Cloudflare → `cloudflared` → nginx → AdonisJS. nginx serves hashed static assets with an immutable cache and gzip/brotli (F-018), routes `app.`/`admin.` to the web role and `ujian.` to the exam role, turns buffering off for SSE locations, restores the real IP from `CF-Connecting-IP`, sets body-size limits and timeouts, and shows a maintenance page. TLS ends at Cloudflare. The config is built in R3.
Reason: proven, small, and good at static files and long-lived connections.

### D-415 — Docker Compose layout and use of the cores
Accepted · 2026-11-27 · R0-11 · owner's choice ("setuju semua"; details in `docs/server/compose-and-processes.md`) · pruned 2026-12-07: 12 cores, pg19 and R2 for WAL, worker-ai size, staging on the same VPS (superseded by D-496, D-499, D-484, D-467, D-497)
One `deploy/compose.yaml` for production and staging (projects `sigrak-production` and `sigrak-staging`). Services: nginx (the only published port), `web`, `exam`, `worker-ai`, `worker-exports`, `worker-default`, `scheduler`, a one-off `migrate`, `postgres` (pgvector, pgBackRest WAL archiving) and `redis` 8 with AOF. GlitchTip and monitoring run in a separate `sigrak-ops` project. Every service is non-root, has a healthcheck, logs capped at 10 MB × 5, and a pinned image. Images are tagged with the 12-character commit hash on GHCR; staging gets an image first, then the same image goes to production; web replicas roll. Multi-core comes from replicas, one Node process per container, no PM2 or cluster mode. Starting split: web 4, exam 1–3, worker-exports 2, worker-default 1, scheduler 1, about 4 cores left for PostgreSQL. So the app keeps no state in process memory (Redis instead), Transmit uses its Redis transport, exactly one scheduler runs, and each container sets `--max-old-space-size` and `UV_THREADPOOL_SIZE`.
Reason: Node uses one core per process; replicas use the whole VPS without a process manager inside containers.

### D-416 — Server setup flow
Accepted · 2026-11-27 · R0-11 · owner's choice ("setuju semua"; `docs/server/server-setup-flow.md`) · pruned 2026-12-07: Fondasi as the script source and the trial on the standby (superseded by D-490, D-485)
`check.sh` → `setup.sh` → SIGRAK's `deploy/server/sigrak-setup.sh` (idempotent; creates `stack.env` with random secrets only when missing and never prints them) → `deploy/server/check-app` (read-only, under 120 s, checks backups younger than 26 h and WAL lag under 5 min).
Reason: a repeatable setup that the standby can follow in a disaster.

### D-417 — Server access: SSH keys and Cloudflare Access
Accepted · 2026-11-27 · R0-11 · owner's choice ("setuju semua"; `docs/server/first-ssh-access.md`, `bitvise.md`, `ssh-key.md`, `cloudflare-access.md`) · refines D-088 · pruned 2026-12-07: the CI deploy service token (superseded by D-483)
SSH: a written procedure for the first password-only access, then Bitvise with Ed25519 keys, one person one key; the key list lives in the password manager, not in the repository. Cloudflare Zero Trust with One-time PIN (Google optional). Access applications `Server sigrak` (ssh and console hosts, 12-hour session), `SIGRAK admin` (`admin.`) and `SIGRAK staging`, managed through Access groups.
Reason: no open ports, a clear list of who can reach the servers.

### D-418 — Terminal safety with tmux on the servers
Accepted · 2026-11-27 · R0-11 · owner's choice ("setuju"; `docs/server/terminal-safety.md`)
tmux is installed on the production, standby and staging hosts. Risky long work runs inside a named tmux session (`tmux new -s restore-2026-12-01`): migrations, restores, failover, PostgreSQL major upgrades, image builds. App processes never run in tmux; they stay in Docker Compose with restart policies. No secrets on screen or in shell history (`stack.env`, `HISTCONTROL=ignorespace`, a limited tmux `history-limit`). Idle shells log out (`TMOUT` about 15 minutes outside tmux); root sessions are closed when done. One person, one account; no shared root tmux sessions. Server setup provisions a simple `~/.tmux.conf` that shows the session name and the host label (main, standby, staging). Optional on laptops.
Reason: SSH through Cloudflare Access can drop; work must survive it without risking the wrong server.

### D-419 — Server guides in Indonesian
Accepted · 2026-11-27 · R0-11 · owner's choice ("panduan … gunakan bahasa indonesia"; "perintah bash dan hasil output pakai bahasa inggris saja") · exception to the English rule for repository Markdown
Guides in `docs/server/` are written in Indonesian. Bash commands, script messages and command output stay in English. Other technical docs stay in English. `CLAUDE.md` records the exception.
Reason: the owner works through these guides on the servers.

### D-420 — App versions follow CalVer
Accepted · 2026-11-27 · R0-11 · owner's choice ("pakai CalVer")
Format `YYYY.M.PATCH`: `2027.1.0` for the first release in January 2027, `2027.1.1` for a fix, `2027.2.0` for the next month's release. Git tag `v2027.1.0`; the Docker image carries the version plus the 12-character commit hash. The version shows in the app footer and in `/healthz`. Two changelogs: `CHANGELOG.md` (English, technical, per release, from Conventional Commits) and an Indonesian in-app "Apa yang baru" page in plain words for teachers and principals, listing only what they notice. Curriculum data keeps its own versions (`SIGRAK-SD-2026-R1`). release-please has no native CalVer, so a small release workflow (a GitHub Action that works out the next version from the date and the last tag, writes the CHANGELOG section and opens a release PR) is built in R3.
Reason: schools think in dates and school years; a date says how current a release is.

### D-421 — Fondasi changes are the owner's own work
Accepted · 2026-11-27 · R0-11 · owner's choice ("fondasi akan dikerjakan sendiri nanti, kita fokus menyesuaikan kebutuhan untuk repo ini")
SIGRAK sessions do not plan or request Fondasi changes. Gaps found while working (for example `setup.sh`/`check.sh` and Ubuntu 26.04) are noted in `docs/drafts/fondasi-uptake.md` for the owner; SIGRAK builds what it needs in this repository. Never writing to Fondasi from this repository (D-408) stays.
Reason: the owner maintains Fondasi separately.

### D-422 — pnpm replaces npm
Accepted · 2026-11-27 · R0-12 · owner's choice ("setuju, pakai pnpm"; "pnpm ok") · refines D-412
The app uses pnpm, pinned exactly through `"packageManager": "pnpm@12.23.0"` in `package.json`; `pnpm-lock.yaml` replaces `package-lock.json`. `pnpm-workspace.yaml` holds the supply-chain settings: `allowBuilds` lists every package with an install script and only those set to true may run it (none today; `@swc/core` is denied and works without its script), and `minimumReleaseAge: 1440` makes a new version wait one day after publication before it is installed (the owner allowed 1–3 days; one day keeps the current lock file valid and can be raised later). CI installs with `pnpm/action-setup` and `pnpm install --frozen-lockfile`; the R3 Dockerfile uses `pnpm fetch` plus an offline install for layer caching. The cloud setup script installs the pinned pnpm and runs `pnpm install --frozen-lockfile`.
Reason: a strict, disk-efficient install and control over install scripts and brand-new releases.

### D-423 — Repository moves to `arumiforge/sigrak` with a clean history
Accepted · 2026-11-27 · R0-13 · owner's choice (interview 2026-11-27, "selebihnya semua usulan saya terima") · refines D-409 and D-407
SIGRAK lives in the private repository `arumiforge/sigrak`. Its first commit is an exact copy of the previous repository's `main` at `4bce398`, without the old git history, so the non-anonymised SK sample that D-409 left in history is not carried over. Every reference uses the name "sigrak": cloud setup script (finds its own repository root), deploy key alias `github-sigrak`, image `ghcr.io/arumiforge/sigrak`, and CI keeps `owner/repo` in one variable. The old history, including tag `laravel-final` (D-407), stays only in the previous repository, which the owner has made private. ProUI is dropped (D-434). Work keeps the D-148 flow: short-lived branch, PR into `main`, branch deleted after merge.
Reason: a private repository with no personal data anywhere in its history.

### D-424 — Ubuntu Pro (free personal) on production and standby
Accepted · 2026-11-27 · R0-14 · owner's choice · refines D-413
Both VPS are attached to the free personal Ubuntu Pro subscription for Livepatch and ESM. The token lives only in the password manager and is used with `sudo pro attach` on each machine; it never goes into git or `stack.env`. The VPS provider offers Ubuntu 26.04 LTS, which closes the open check in D-413.
Reason: kernel patches without reboots and security fixes for universe packages, at no cost.

### D-425 — Ops panels: Portainer CE, one-level hostnames, one Access application
Accepted · 2026-11-27 · R0-14 · owner's choice · refines D-415, D-417
- **Portainer CE** runs bound to `127.0.0.1` and is reached through the tunnel at `portainer.sigrak.com`, for the owner group only. It is used to view containers, restart them and read logs; deploys stay in Compose and CI. Dozzle and lazydocker are not installed. Risk accepted and recorded: Portainer needs the Docker socket, which is root-equivalent, so Access, the owner-only group and keeping Portainer up to date are the controls.
- **Ops hostnames are one level deep** (`portainer.sigrak.com`, not `portainer.ops.sigrak.com`): Universal SSL covers `*.sigrak.com` only.
- **One Access application, "SIGRAK ops"**, covers Portainer, Netdata, PgHero, Backrest, Uptime Kuma, GlitchTip and Plane. It sits next to `Server sigrak`, `SIGRAK admin` and `SIGRAK staging` (D-417).
Reason: one place to see and restart containers without SSH; one policy to manage instead of seven.

### D-426 — Monitoring and alerts
Accepted · 2026-11-27 · R0-14 · owner's choice · refines D-403
- **Better Stack (free plan: 10 monitors, 10 heartbeats, 1 status page, 3-minute checks)** for external uptime, the status page for schools at `status.sigrak.com`, and heartbeats as the dead man's switch for backups, WAL archiving, restore drills and `check-app`. It replaces the Healthchecks.io proposal. Its alerts go to Slack (the owner sets that up).
- **Uptime Kuma** on the VPS for internal checks only (no public status page).
- **A Telegram bot** for Uptime Kuma and Netdata alerts. It needs no server process: only outgoing HTTPS when an alert fires.
- **GlitchTip** has no native Telegram, so it alerts to Slack by webhook.
- **Netdata now**: local only, telemetry off, retention capped. **Prometheus + Grafana later**, when needed (about 1.5–2.5 GB RAM and 0.5–1 core on one VPS).
Reason: an outside monitor survives a dead VPS; a heartbeat catches jobs that silently stop; one light dashboard is enough for one VPS.

### D-427 — Server hardening and terminal tools
Accepted · 2026-11-27 · R0-14 · owner's choice · pruned 2026-12-07: the Cloudflare bouncer (superseded by D-487)
- CrowdSec reading nginx logs.
- Cloudflare WAF custom rules and rate limits, `/masuk` first; the Free plan has few rules, so they are spent where attacks land.
- Lynis audit every quarter, results compared with the last run.
- auditd with focused rules: sudo, `/etc`, SSH keys, Docker socket use.
- needrestart and chrony: R3 checks whether Ubuntu 26.04 ships them by default, then configures them.
- Terminal tools from `sigrak-setup.sh`: btop, ncdu, jq, chrony, zram.
AIDE, AppArmor profiles and rootless Docker are not adopted now.
Reason: cheap layers that stop common attacks early and leave a trail when something happens.

### D-428 — Supply chain: Renovate, Trivy, gitleaks, pinned Actions
Accepted · 2026-11-27 · R0-14 · owner's choice · refines D-412
Renovate (not Dependabot) opens the version PRs of D-412. Trivy scans images and dependencies in CI. gitleaks runs in CI and as a local hook. GitHub Actions are pinned to commit SHAs (Renovate updates them). Branch protection is skipped for now: on a private repository it needs a paid GitHub plan.
Reason: updates arrive as reviewable PRs, and secrets or known holes stop before they reach `main` or production.

### D-429 — Database: PgBouncer, query insight, tuning; Cloudflare caching
Accepted · 2026-11-27 · R0-14 · owner's choice · refines D-398, D-415 · pruned 2026-12-07: the 32 GB figure (superseded by D-496, D-508)
- **PgBouncer** in transaction pooling between the app containers and PostgreSQL. **R1 design constraint:** the RLS tenant context is set with `SET LOCAL` inside each transaction, never per session or connection, because pooled connections are shared.
- **pg_stat_statements** with **PgHero** behind "SIGRAK ops" (D-425).
- PostgreSQL is tuned with pgtune for its share of the VPS (about 4 cores and the RAM left after the app, D-415).
- Cloudflare Cache Rules and Tiered Cache for static assets.
Reason: many replicas keep the connection count small; slow queries are found before teachers notice.

### D-430 — Backups: Backrest, bucket locks, monthly restore drill
Accepted · 2026-11-27 · R0-14 · owner's choice · refines D-404, D-405
- **Backrest** (restic UI) behind "SIGRAK ops".
- **Object Lock or bucket locks** on the backup buckets, with lock periods matched to the restic prune and pgBackRest expiry schedules so that pruning never fails on a locked object.
- **Monthly automated restore drill**; tooling and guide are built in R3. Until the standby VPS exists, the drill restores into a throwaway PostgreSQL container on the same VPS, checks the data, and removes the container. Each drill pings a Better Stack heartbeat (D-426).
Reason: a backup that is never restored is not proven; locked backups survive a leaked key or ransomware.

### D-431 — Mail and integration settings
Accepted · 2026-11-27 · R0-14 · owner's choice · refines D-110, follows Fondasi F-005
- Mail goes through Gmail SMTP from an `@gmail.com` address for now; the mailer code is provider-neutral, so a transactional provider is a settings change.
- Settings follow F-005: when `MAIL_*` in env is empty, the admin panel holds the values, stored encrypted and audited.
- **General rule:** integrations are configured in the central admin panel, with as little env editing on the server as possible. Core secrets (database, `APP_KEY`, backup keys) stay in env.
- DNS for `sigrak.com` while no mail is sent from the domain: SPF `v=spf1 -all` and DMARC `p=reject`. If Cloudflare Email Routing is turned on, its MX and SPF records must be reconciled with these.
Reason: no cost now, easy change later; nobody can send mail that looks like it comes from `sigrak.com`.

### D-432 — Operations docs in Indonesian
Accepted · 2026-11-27 · R0-14 · owner's choice · follows D-419
`docs/server/` gets three Indonesian guides: an incident runbook ("situs mati", "disk penuh", "database lambat", "kunci bocor"), a routine maintenance schedule (monthly: restore drill, SSH keys and Access groups; quarterly: Lynis; yearly: major versions), and how the status page for schools works. They are also published on the notes site (D-436).
Reason: steps written down before they are needed.

### D-433 — Decision log pruning until the first production release
Accepted · 2026-11-27 · R0-14 · owner's choice · changes the append-only rule of this log until release
Until the first production release (CalVer `2027.x.0`, D-420), this log is pruned in separate sessions: superseded entries are deleted, and partly superseded ones are rewritten to keep only what still applies. Before pruning, the repository is tagged (for example `decisions-before-prune`). Removed IDs are never reused. References in `docs/final/`, task files and the handbook are fixed in the same work. From the first production release the log is append-only again. `PROGRESS.md` is slimmed too: the Phase 0–5 tables move to `docs/agent/archive/`.
Reason: agents read a short log of what applies now instead of 400 entries of history; the tag keeps the history.

### D-434 — UI kits: shadcn/studio Pro, Hugeicons Pro styles, Impeccable review
Accepted · 2026-11-27 · R0-14 · owner's choice · refines D-390, D-402; ProUI dropped · pruned 2026-12-07: the licence key in env/CI and the CLI registry (superseded by D-494)
- The D-390 stack stays (Tailwind 4, shadcn/ui on Radix, Motion, Sonner, Vaul, cmdk, TanStack Table/Virtual).
- **shadcn/studio Pro replaces ProUI.** Only its `radix` variants, and only the blocks and components the app uses, restyled to SIGRAK's identity and Fondasi `ui.md` (no generic template look).
- **Hugeicons Pro** from the owner's files: only the Rounded Stroke and Rounded Solid styles; `.DS_Store` removed and file names normalised; the zip and the licence file never go into the repository; `THIRD_PARTY_NOTICES.md` names the licence holder.
- No Aceternity.
- **Impeccable** (pbakaus/impeccable) is not installed wholesale. A sub-session reviews it and moves useful checks into SIGRAK's UI rules; gaps in Fondasi go to `docs/drafts/fondasi-uptake.md` (D-421).
Reason: licensed parts the owner already holds, kept small and made SIGRAK's own.

### D-435 — Public marketing site on the VPS
Accepted · 2026-11-27 · R0-14 · owner's choice · supersedes the Framer part of D-396; extends D-389 public pages
`sigrak.com` is served by the same app, server-rendered (D-389). grafana.com is a **structure** reference only (mega menu, solution pages, resources, company and legal footer); its design is never copied. Sitemap, Indonesian paths (D-149):
- product: `/`, `/fitur`, `/untuk-guru`, `/untuk-kepala-sekolah`, `/untuk-operator`, `/untuk-pengawas`, `/sd`, `/madrasah`, `/harga`;
- resources: `/kabar`, `/acara`, `/cerita-sekolah`, `/praktik-baik`, `/apa-yang-baru`;
- company: `/tentang`, `/mitra`, `/karier`, `/kontak`, `/bantuan`;
- trust: `/keamanan`, `/kebijakan-ai`, and a link to the Better Stack status page (D-426);
- legal: `/syarat-penggunaan`, `/kebijakan-privasi`, `/perlindungan-data-murid` (a data-processing agreement for schools under UU PDP).
Kabar, Acara, Cerita Sekolah and the legal pages are edited from the admin panel; legal pages carry a version and a "berlaku sejak" date. Product pages live in code with Codex visuals (D-390). Legal drafts need a lawyer's review before launch.
Reason: one codebase and one deploy; no extra vendor for the public site.

### D-436 — Private notes site `note.sigrak.com`
Accepted · 2026-11-27 · R0-14 · owner's choice · the one exception to "everything on the VPS"
A private site at `note.sigrak.com` (temporarily on `*.workers.dev`) holds the owner's handbook, the `docs/server/` guides, the incident runbook and a new fundamentals handbook for the owner. It is Cloudflare Workers static assets in the Worker `sigrak-note` (the owner created it by hand; the wrangler config uses exactly `name = "sigrak-note"`), deployed by a GitHub Action with wrangler on changes to `main`, using the secrets `CLOUDFLARE_API_TOKEN` (Workers Scripts: Edit) and `CLOUDFLARE_ACCOUNT_ID`. Cloudflare Access must be on for `workers.dev` **and preview URLs** before the first deploy; without it the content is briefly public.
Reason: the runbook must stay readable when the VPS is down.

### D-437 — Maps with free tools, coarse locations only
Accepted · 2026-11-27 · R0-14 · owner's choice · pruned 2026-12-07: pengawas seeing home villages and the boundary-data bullet (superseded by D-493, D-492)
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

### D-440 — Kanban: Plane CE, self-hosted and switchable
Accepted · 2026-11-27 · R0-14 · owner's choice · follows D-393 masking, D-439 · pruned 2026-12-07: "no personal data (the chatbot's masker)" (superseded by D-454, D-455, D-457)
- Plane CE runs as its own Compose project `sigrak-plane`, capped at about 4 GB, at `plane.sigrak.com` behind "SIGRAK ops" (D-425), and is backed up.
- It must be possible to switch it off completely (`docker compose down`, nothing left running, data kept or exported); the owner tries it first.
- Integration: SIGRAK has no public API and gets none. A SIGRAK worker calls the Plane API with masked text: role, district and a link to the admin record. Plane webhooks go to one signed endpoint on the internal network only, which updates the status in SIGRAK and notifies the reporter (D-439).
- Columns: Masuk → Ditelaah → Akar masalah → Antre prioritas → Dirancang → Dibangun → Uji coba → Rilis → Dievaluasi.
Reason: the D-439 flow needs a board; self-hosting keeps the data with us and the off switch keeps the trial cheap.
