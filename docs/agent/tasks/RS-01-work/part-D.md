### D-441 — Agents never check repository visibility
Accepted · 2026-11-27 · R0-14 · owner's choice ("buat juga aturan ini diterapkan … biar tidak dobel kerja")
`arumiforge/sigrak` is private, set and kept by the owner. Agents never check repository visibility (no GitHub API visibility calls, no anonymous clone or `ls-remote` tests) and never ask the owner to confirm it, unless the owner asks for a check. Licensed files follow their own rules (Hugeicons Pro and shadcn/studio Pro, D-402, D-434).
Reason: the check was repeated in every session and only cost time.

### D-442 — Cloud sessions use the container's full capacity
Accepted · 2026-11-27 · owner's choice ("maksimalkan resource dan worker di cloudsesion claude, karena biasanya resource sangat lega dan hampir banyak tidak terpakai")
A Claude cloud session container (measured 2026-11-27: 4 vCPU, about 15 GB RAM, about 59 GB free disk) mostly sits idle. Agents in cloud sessions use it fully:
- Independent commands run at the same time: lint, typecheck, format check and tests as parallel tool calls in one message; long installs, builds and PDF renders in the background while other work goes on.
- Work that splits into independent parts (separate files, separate checks, separate research questions) runs as parallel sub-agents started in one message, not one after another. Each sub-agent still gets only its task file or a narrow brief (D-006, `WORKFLOW.md`).
- Tools get their parallel options where they are safe (`tsc` projects side by side, `pnpm -r --parallel`, `xargs -P "$(nproc)"`, Japa/Vite defaults left on).
Limits: two agents never edit the same file; one test run at a time against `sigrak_test` (the runner migrates and truncates it); sub-agents cost tokens, so they are used for real independent work, not for single lookups; a session started outside the cloud (a laptop) keeps to its machine's limits.
Reason: CPU, memory and disk in the cloud container are already paid for and mostly unused; running work side by side shortens sessions.

### D-443 — Parents use the public chatbot, which has no AI model
Accepted · 2026-11-27 · R0 · owner's choice ("orang tua masuk chatbot umum … tidak ada lapisan api model untuk menjawab itu") · closes the open point of D-394, narrows D-393
Parents use the same **public chatbot** as visitors to the public pages. It only points people to the right place: quick choices, guide pages (Panduan) and the frequently asked questions, matched without an AI model. No provider is called, so no question or personal data leaves SIGRAK and nothing counts against an AI budget. Parents get no school chatbot (D-394) and no answers from school data. The AI modes of D-393 (system Q&A with RAG, the school chatbot) stay for signed-in staff only.
Reason: parents need directions, not generated answers; no AI cost and no data sent to providers for people outside the school's staff.

### D-444 — Legal checks are handled offline by the developer
Accepted · 2026-11-27 · R0 · owner's choice ("urusan legal ditangani pengembang dengan pihak terkait secara offline")
Legal checks (for example encrypted backups stored abroad, the legal pages and data-processing agreement before launch, HaKI filing) are handled by the developer with the relevant parties outside the repository. Agents do not list them as open decisions or wait on them; they keep drafts ready and record an outcome only when the owner reports one.
Reason: these talks happen offline; tracking them in the repository only repeats an open item that agents cannot move.

### D-445 — Later decisions win; design-system defaults confirmed
Accepted · 2026-11-27 · R0 · owner's choice (interview 2026-11-27) · closes two P4-24 questions
The docs' reading stands: D-339 wins over D-314 (eleven staff roles, not three) and over D-315 (the owner, not an admin, sets AI models); D-216 wins over D-161 (ekstrakurikuler in v1). The design-system values are confirmed as written: Pengingat Terkirim (grey), Dibaca (info), Ditindaklanjuti (ok); help requests Baru (grey), Diproses (info), Selesai (ok); "Disahkan" (ok) and "Berubah setelah disahkan" (warn); margin profiles of D-283 by template: Buku administrasi for book-type documents and Berkas, Dokumen ajar for RPM, LKPD and question sets, Lembar tunggal for letters and single sheets.
Reason: the owner accepted the defaults the final docs already use.

### D-446 — AI providers, data agreements and brand checks come from the developer
Accepted · 2026-11-27 · R0 · owner's choice ("MoU data dan model sudah ditangani pengembang di luar repo") · extends D-444, closes the "school chatbot data processors" point of `docs/drafts/fondasi-uptake.md`
Which AI providers and models may receive school data for the school chatbot (D-394), and under which data-processing agreements, is settled by the developer outside the repository. The system uses the providers and models the developer configures; masking personal data before sending stays (D-393). The trademark check of "Sigrak" in PDKI and any backup name are handled offline the same way and are no longer tracked here.
Reason: agreements with providers and the trademark office are offline work; the code only needs the configured providers.

### D-447 — Agents pre-check draft data before human validation
Accepted · 2026-11-27 · R0 · owner's choice · refines D-113
Draft data sets (CP, taxonomy and regulation registry, regulation extracts, calendars) are first checked by agents against their official sources: every item is compared, and doubtful items are flagged with the reason and the source location. People (the owner, later a validation team) review only the flagged items, then the set moves from `draft` to `active`. Calendar defaults listed in `docs/drafts/open-questions.md` stay in use until that review.
Reason: shortens human review to the items that need judgement.

### D-448 — Logo made by Codex from a brief
Accepted · 2026-11-27 · R0 · owner's choice · follows D-390 and Fondasi `visual-assets.md`
The SIGRAK logo (full colour, single colour, negative, readable at 16 px) is made by Codex from a brief in `ai/`; the owner picks from the results.
Reason: the same visual-asset path as the rest of the app.

### D-449 — No separate teacher click test or principal presentation
Accepted · 2026-11-27 · R0 · owner's choice · closes two product-concept questions
The five-tab click-prototype test with teachers and the short presentation to principals and supervisors are dropped. Teacher and school feedback is gathered during the pilot through the feedback channels (D-439).
Reason: the owner prefers feedback from real use.

### D-450 — Typst is the PDF engine, with three conditions
Accepted · 2026-11-27 · R0-07 · owner's choice ("setuju D-399, pakai Typst dengan syarat itu") · settles D-399 (spike passed, `docs/drafts/typst-spike.md`) · pruned 2026-12-07: Gotenberg fallback (superseded by D-478)
Typst produces SIGRAK's PDFs: the CLI on `worker-exports` for final files, the WASM compiler (typst.ts) for browser previews. Conditions:
- Font files are pinned in the image and the preview bundle (Liberation 2.1.5, Noto Naskh Arabic 2.021, New Computer Modern Math from typst-assets); system fonts are never used, because Ubuntu's Noto Naskh 2.004 draws the end-of-ayah sign wrongly.
- Formulas are stored as LaTeX and converted to Typst (tex2typst plus the spike's fixes); column arithmetic gets its own block, not a LaTeX array.
- The WASM compiler (about 10 MB compressed plus fonts) loads only on preview pages and is cached; previews show a short loading state on the first visit.
Every printable keeps A4 as default and F4 (F-020).
Reason: the spike met the D-399 tests (Arabic shaping and harakat, low-end render times, math, letterhead) with server renders of 50–120 ms.

### D-451 — AI job runtime from the R0-06 spike
Accepted · 2026-11-27 · R0-06 · team decision from the spike (`docs/agent/tasks/R0-06-spike-ai-job-sse.md`) · refines D-388
- Worker process roles run as `node ace queue:work <ai|exports|default>` (`worker-ai`, `worker-exports`, `worker-default`). A generation runs one step per job and queues the next.
- The `ai` worker uses a 15 s lock and a 5 s stalled check, so a crashed worker's step resumes in about 17 s. On SIGTERM a worker finishes running steps for up to 8 s, then returns them to the queue; containers get a stop grace period of at least 10 s.
- Generation progress goes over Transmit on `users/<token>/generations`, where the token is an HMAC of the user id with the app key (users have no public id); only that user may subscribe.
- New provider error class `empty_reply` (a reply without text, for example a thinking model that used up its output budget) fails over to the next key, as Fondasi `ai-assistant.md` describes; `docs/final/ai-provider-engine.md` gets this row when it is next edited.
- Data model: `generations.runs` (run number, part of the queue job id) and `generations.error_meta`; `template_key` has no foreign key until `template_versions` exists.
- pnpm `allowBuilds` keeps `msgpackr-extract` off; BullMQ uses msgpackr's JavaScript fallback.
Reason: measured in the spike: progress reaches the page in a median 6 ms (p95 12 ms), and neither a graceful nor a hard worker restart lost or repeated a step.

### D-452 — Data decisions from the RS-15 pre-check
Accepted · 2026-11-28 · RS-15 · owner's choice (interview 2026-11-28) · supersedes D-208; refines D-210, D-216; reports in `docs/drafts/data-precheck/`
- **CP text:** the official CP text of Kepka BSKAP 046/2025 (and its amendments) is stored per subject, phase and element and is the reference. Each topic links to its element; the existing per-topic text stays as a teacher-friendly explanation labelled "ringkasan SIGRAK", never shown as the official CP.
- **KKA:** Koding dan Kecerdasan Artifisial follows Permendikdasmen 13/2025: an optional subject in grades 5–6 (72 and 64 JP a year). Each school chooses to run it as a regular subject or through kokurikuler (Kepmendikdasmen 127/P/2025). Supersedes D-208.
- **Kepanduan:** Pramuka is set up by default; a school may replace it with another kepanduan, but one must stay (Permendikdasmen 13/2025 Pasal 22 ayat (2)).
- **Kokurikuler themes:** "Gaya Hidup Berkelanjutan" is offered again, as in Panduan Kokurikuler 2025.
- **Supervision:** the two "telaah" instruments (administrasi, perencanaan) are optional SIGRAK instruments, sourced to the regional sample and SIGRAK's own set, not to Perdirjen GTK 7607/2023.
- **MI profile:** includes Asesmen Nasional for final-year pupils (Permendikdasmen 9/2026 Pasal 5–6), next to TKA and AKMI.
- **Content outside the decrees** (PAI tajwid items, Bahasa Inggris topics for grades 1–2, older PJOK element names, content in a later phase): left in the data unchanged but marked "di luar CP" with the reason, for later review.
- Smaller corrections listed in the reports (quote wording, article references, stale notes, fokus→TP links, unannotated harakat changes) are fixed; every set stays `draft` until the owner signs it off (D-447).
Reason: align the data with the 2025–2026 rules where the pre-check found SIGRAK deviating, while keeping teacher-friendly summaries.

### D-453 — Plane integration choices
Accepted · 2026-11-28 · RS-07 · owner's choice (interview 2026-11-28) · refines D-439, D-440; design in `docs/drafts/plane-integration.md` · pruned 2026-12-07: note that D-393 masking applies to Plane text (superseded by D-454 and D-455)
- Problems sent to Plane carry kabupaten/kota and kecamatan, always, besides the masked text, role and admin link.
- The board gets a tenth column "Tidak dilanjutkan"; the reporter is told when a problem is not pursued, with a reason.
- Triage staff send a problem to the board with "Kirim ke papan" after seeing the masked preview; nothing goes automatically.
- Users have two entries: Minta Bantuan and a separate "Kirim Masukan" for ideas.
- The reporter is told at each stage change they can see, not only at a few key stages.
- If Plane CE refuses webhook URLs on the internal network, SIGRAK polls Plane every 2 minutes and has no inbound endpoint.
- The integration is off on staging by default.
- Nothing from Plane comments comes back into SIGRAK; release notes are written in the SIGRAK console.
Reason: the owner wants fuller regional detail for the teams, an explicit send step, a separate channel for ideas, and steady updates for reporters.

### D-454 — School names may go to Plane; lighter text masking
Accepted · 2026-11-28 · RS-07 · owner's choice ("sudah ada kesepakatan di luar repo, nama sekolah bisa dikirim, dan penyamaran teks bisa longgar") · amends the first point of D-453 and narrows D-393 masking for the Plane integration only; agreement held outside the repository (D-444, D-446) · pruned 2026-12-07: default masking list (superseded by D-455)
- A problem sent to Plane may carry the school name, besides kabupaten/kota and kecamatan.
- Text masking before sending to Plane is a lighter pass.
Reason: the teams work better with the school named, and the agreement covering this exists offline.

### D-455 — Plane masking: only NIK and phone numbers are removed
Accepted · 2026-11-28 · RS-07 · owner's choice ("yang tidak dikirim NIK, nomor telepon; NISN dan nama lengkap bisa") · settles the default left open in D-454
Before a problem is sent to Plane, NIK and phone numbers are removed. Pupils' full names and NISN may be sent, as may the school name (D-454). The agreement covering this is held outside the repository (D-444, D-446). Other channels keep the D-393 masking.
Reason: the teams need to identify the pupil and school to follow up; NIK and phone numbers are not needed for that.

### D-456 — One layer model for national, regional and school rules
Accepted · 2026-11-28 · owner's choice (discussion 2026-11-28) · extends D-354, D-378, D-380
- **One model for every kind of data** that varies in the field: calendars, extracurricular and kokurikuler catalogs, muatan lokal, supervision instruments, document formats, and later domains the same way.
- **Layers:** national → province → kabupaten/kota → kecamatan → school. Kecamatan is the only layer between kabupaten/kota and the school (no separate gugus/KKG layer). Every item records its line (Kemendikdasmen or Kemenag) next to its layer.
- **National stays:** what is set nationally is never changed or removed by a lower layer, and nobody proposes removing it. A lower layer may add its own items and may choose not to use a national item that is not mandatory (hide it for its region or school). Mandatory national items (for example the official CP text, national holidays, TKA and AN dates, at least one kepanduan) always apply.
- **Lower layers store only their differences** (additions and items not used), so changes in a higher layer flow down.
- **Official regional rules** (a province or kabupaten calendar, a regional decree) apply automatically to the schools in that region. **Local agreements** (for example a kecamatan agreement) are opt-in per school.
- **Proposals:** school users propose for their school (the operator approves, D-380). The team proposes additions or changes for kecamatan, kabupaten/kota and province; the regional lead (Koordinator Wilayah) or a validator approves, with evidence attached for official rules.
- A school's region comes from its NPSN/Dapodik data; users do not pick a region freely, they pick the optional local packages they follow.
- Every value shown names its source and layer.
Reason: rules in the field differ by province, kabupaten/kota, kecamatan and school; national rules must stay intact while regions and schools add what they need.

### D-457 — Plane masking also removes KK and NUPTK; UU PDP handling stays offline
Accepted · 2026-11-28 · RS-07 · owner's choice · refines D-455, extends D-444
- KK and NUPTK numbers are removed before sending to Plane, like NIK; NIP is enough to identify staff. This matches the 16-digit rule in the draft.
- UU PDP handling for the Plane board and its data (retention limits, backups, exports, notices) is set by the developer outside the repository under the existing agreement and rules; the repository does not track it.
Reason: the teams do not need KK or NUPTK; data-protection terms are already agreed offline.

### D-458 — Curriculum data choices: Tata Boga, Seni dan Budaya, MTK Fase C, CP start year
Accepted · 2026-11-28 · owner's choice (interview 2026-11-28) · RS-15 flags 16 and 17, open curriculum points of the 2026-11-28 handoff; refines D-234, D-452
- **Keterampilan Tata Boga (muatan lokal):** SIGRAK sets no JP target. The school sets the JP for this muatan lokal; the data keeps the topic order and TP/ATP, and the existing JP numbers stay only as a marked SIGRAK suggestion ("perkiraan SIGRAK"), never as a target.
- **Seni dan Budaya:** one art branch per pupil, as in Permendikdasmen 13/2025: each branch (Seni Musik, Seni Rupa, Seni Tari, Seni Teater) gets its own full allocation track (108 JP a year, 96 in grade 6); the school picks the branch per class. Tari and Teater have no topics yet and are recorded as a data gap.
- **Matematika Fase C:** the "Rasio" topic moves to the Aljabar element, following CP 046/2025; the team checks whether Aljabar needs more topics (patterns, unknown values) during curation (P4-29).
- **CP umum start year:** the CP of Kepka BSKAP 046/H/KR/2025 applies from school year 2025/2026 (`applies_from_school_year`).
Reason: follow 13/2025 and the official CP where SIGRAK's data deviated; muatan lokal JP is a school matter.

### D-459 — Marketing site: sign-up, trial, contact, public wording
Accepted · 2026-11-28 · RS-06 · owner's choice (interview 2026-11-28) · answers Q1–Q6, Q8–Q10 of `docs/drafts/marketing-site/README.md`; refines D-435
- **Sign-up and trial:** the public CTA goes to `app.sigrak.com/daftar`; a teacher signs up alone (Sigrak Guru). When the school's operator later invites the same email, the account joins the school without losing documents. The trial length is not fixed at 7 days: it is a setting, can be extended when it ends, and can be changed per user or per school (applies to all of the school's teachers). Buttons say "Coba gratis", not "Coba 7 hari".
- **Contact and events:** WhatsApp plus on-site forms (contact for principals and pengawas, Acara registration), protected by Turnstile and rate limits; the privacy policy lists the form data.
- **Public wording:** keep "tanpa menulis prompt" (D-017) on the public site; name Google Gemini so teachers know which key they need; BOS is not mentioned on public pages or in the terms (D-025); the site stays region-neutral (Kudus is not named as the pilot).
- **Panduan** lives on `sigrak.com/panduan`; the Fondasi §12 visitor counter is on and shown in the footer.
Reason: owner's choices for the public site.

### D-460 — Marketing site: legal points offline, parent notice template, chatbot log retention
Accepted · 2026-11-28 · RS-06 · owner's choice (interview 2026-11-28) · answers Q7, Q11–Q16 of `docs/drafts/marketing-site/README.md`; extends D-444, D-443
- **Handled offline by the developer (D-444):** the operator named before the PT exists (Q7), the controller for teacher-only schools (Q11), mid-year purchases, refunds and tax (Q13), consent for Cerita Sekolah and Praktik Baik (Q15) and the breach-notice hours (Q16). Their placeholders stay in the legal drafts; agents do not track them.
- **Parent notice template:** SIGRAK gives schools a template notice and agreement for parents for the school chatbot (F-023, D-394).
- **Public chatbot log:** visitors' typed questions are kept for 30 days to improve answers, then deleted; numbers such as NIK and phone numbers are masked before storage (default until the owner says otherwise).
Reason: legal and commercial terms are settled offline; the template and a short log serve schools and answer quality.

### D-461 — Plane integration: remaining small choices
Accepted · 2026-11-28 · RS-07 · owner's choice (interview 2026-11-28) · refines D-453…D-455; design in `docs/drafts/plane-integration.md`
- **Pengawas reports:** the pengawas picks the related Sekolah Binaan (optional, one or more); the school name then goes to Plane with its kecamatan and kabupaten/kota. Without a pick, the kecamatan where most of their Sekolah Binaan are is sent, without a school name.
- **Visible stages:** reporters see all eight stages, including "Menunggu giliran" and "Diuji coba", and are notified at each (D-453).
- **Notifications:** the 10-minute settle window, the single "Kami pelajari lagi" notice when a card leaves Tidak dilanjutkan, and the held not-pursued notice with a daily "Perlu alasan" reminder to the team stay as drafted.
- **Kirim Masukan limits:** idea 20–2,000 characters, benefit up to 1,000, as drafted.
- **Deleted accounts:** when a reporter's account is deleted, the user link is cleared but the school name stays on the Plane card and in later pushes (it belongs to the school, not to the person).
Reason: owner's choices on the points left open after D-453.

### D-463 — CPU-heavy work runs in a worker_threads pool
Accepted · 2026-11-28 · RS-19 · owner's choice (interview 2026-11-28) · refines D-388, D-415, D-451
CPU-heavy jobs on `worker-exports` (large Excel builds and imports, image processing, leger and similar) run in a `worker_threads` pool inside the worker process, sized to the container's CPU limit minus one (at least one thread), so the event loop stays free for queue locks and heartbeats. Child processes are not used for this. Replica counts per role and `UV_THREADPOOL_SIZE` are proposed from the R0-08 numbers in `docs/drafts/r0-gate.md` and set in R3.
Reason: keeps the BullMQ lock renewals and progress events on time while heavy work runs, with lower start-up and memory cost than child processes.

### D-464 — Seni dan Budaya tracks: JP rescaling in P4-30, Tari and Teater selectable without topics
Accepted · 2026-11-28 · owner's choice (interview 2026-11-28) · follows D-458
- The existing Seni Musik and Seni Rupa topics keep their JP for now, marked "JP belum disesuaikan"; P4-30 rescales JP, weeks and fokus estimates to the 54 JP semester tracks.
- Seni Tari and Seni Teater tracks are imported and a school may choose them although they have no topics yet; teachers then write their own topics until SIGRAK adds them.
Reason: rescaling belongs to curation; schools that teach dance or theatre should not wait for SIGRAK's topics.

### D-465 — Operations guides: maintenance window, logs, status page, incident levels
Accepted · 2026-11-28 · RS-09 · owner's choice (interview 2026-11-28) · fills owner placeholders in `docs/server/jadwal-perawatan.md`, `runbook-insiden.md`, `halaman-status.md`; follows D-432
- **Maintenance window:** Saturday 21.00–23.00 WIB, announced on the status page two days ahead.
- **Maintenance log and incident notes:** one "Ops" project in `sigrak-plane` (D-440), one card per maintenance or incident, never with secrets or personal data.
- **Status page:** outage texts link only to `/bantuan`; no email subscription on the status page.
- **Incident levels:** the proposed levels become the rule: Berat at once at any hour; Sedang within 1 hour during school days and hours; Ringan the next working day.
- The list of Better Stack accounts allowed to post reports is kept by the owner outside the repository (no names or emails here).
Reason: owner's choices for the RS-09 placeholders.

### D-466 — Layer model details from the RS-18 draft
Accepted · 2026-11-28 · RS-18 · owner's choice (interview 2026-11-28) · accepts all 14 defaults of `docs/drafts/regional-layers.md`; refines D-456; supersedes D-256 (copy model for region calendars) and the cross-region opt-in of D-327 · pruned 2026-12-07: "starting with Jawa Tengah" for regions (superseded by D-492)
- **Calendars:** official regional changes apply directly; the operator gets an impact notice and teachers get the D-274 shift preview (replaces the D-256 copy). Official regional calendar dates are mandatory for the region's schools, except the school's own STS/SAS. A school may hide only non-mandatory items of an official provincial or kabupaten package. The Jawa Tengah calendar also applies to MI (line `all`) until a Kanwil Kemenag calendar exists; a Kemenag package then wins for MI.
- **Regions:** keyed by Kemendagri codes, with the Kemendikdasmen/Dapodik codes stored alongside. A region change from a directory re-import applies after staff accept it, from the next day or the next school year (staff choose).
- **Kecamatan** has only local agreements, never official rules. A local agreement needs a document (photo or PDF) checked by the approver.
- **Labels:** SIGRAK's own defaults are labelled "Bawaan SIGRAK", not "Nasional".
- **Muatan lokal and Kudus material:** Bahasa Jawa is a default per kabupaten (Kudus, Jepara, Pati) until a provincial rule is registered. The Kudus supervision instruments and the Format Kudus Berkas are local agreements (opt-in) until a Dinas document is supplied. No cross-region opt-in: the team proposes a variant per region with evidence.
- **Who chooses:** the operator chooses the school's local agreements and the principal is notified. School users do not propose kecamatan or kabupaten items; they use Kirim Masukan and the team proposes.
Reason: the owner accepted the draft's defaults.

### D-467 — R0-08 load results: AI concurrency, starting sizes, measuring again
Accepted · 2026-11-28 · R0-08 · owner's choice (interview 2026-11-28) · results in `docs/drafts/r0-gate.md`; refines D-415, D-451, D-463 · pruned 2026-12-07: R1 gate waiting on R0-06 review (superseded by D-468)
- `worker-ai` concurrency is a per-environment setting, starting at 50 jobs per process with two processes (restarts never stop all AI work), plus an alert when jobs wait too long in the queue. Replaces the "about 20" of D-415.
- The sizing proposals in `docs/drafts/r0-gate.md` §6 (`UV_THREADPOOL_SIZE` 4 for web, heap limits, replicas per role) are the starting values for R3.
- Load is measured again twice: with the first real R1 content page and row-level security, and on the VPS behind nginx and the tunnel in R3.
Reason: the spike met every target except AI queue wait, which is a setting.

### D-468 — R0 gate passed: R0-06 accepted, R1 starts
Accepted · 2026-11-28 · R0 gate · owner's choice ("R0-06 sudah saya review, setujui dan mulai R1") · confirms D-451; closes R0-06 and R0-08 (`docs/drafts/r0-gate.md`)
- R0-06 is accepted as built; D-451 is no longer only a team decision.
- R1 (foundation) starts on the phase R stack, split into R1-01…R1-11 in `docs/agent/tasks/` (`R1-00-foundation-plan.md` has the order). Work runs in waves: tenancy, Indonesian copy base, curriculum and runtime settings first, in parallel; then auth, layers, school year, calendar, timetable; the load re-measure of D-467 last.
- Parallel R1 tasks keep apart: each owns its module folder, its own route file under `start/routes/`, its own migration timestamp block, and its own test database (`sigrak_test_<task>`) and Redis database numbers when tests run side by side (D-442).
Reason: the spikes met the gate and the owner approved R1.

### D-469 — R1 owner answers: sign-up confirmation, trial extension, MI subjects, formats, support access, region codes, CPU pool, queue thresholds
Accepted · 2026-11-28 · R1 · owner's choice (interview 2026-11-28) · answers open questions of R1-01…R1-05 and R1-10; refines D-459, D-463, D-467
- **Sign-up confirmation:** a self sign-up gets a confirmation mail; the teacher can use the app meanwhile, with a reminder until the email is confirmed (an invitation or reset link also confirms it).
- **Trial extension:** a school-wide extension reopens every teacher's trial counted from today, also for trials that ended long ago.
- **MI subjects:** the MI profile also lists the general SD curriculum (`SIGRAK-SD-2026-R1`) for the general subjects; PAI and Bahasa Arab come from the MI curriculum (KMA 1503/2025).
- **Formats:** money is written `Rp1.234.567` (no space, PUEBI); UI copy writes the product name "SIGRAK" until the logo is chosen (D-462).
- **Support access:** support staff (D-341) get a read-only staff database role; changes go through admin.
- **Region codes:** the kecamatan list moves to `docs/data/regions/` as `draft` with its source; agents check it against the current Kepmendagri (D-447) and the owner reviews the flagged items.
- **CPU pool:** use Piscina for the `worker_threads` pool (D-463), pinned exactly and vetted under D-422.
- **Queue-wait alert:** 60 s for the exports queue, 10 s for the others.
Reason: owner's choices on the R1 wave 1–2 questions.

### D-470 — R1 team decisions from waves 1–2
Accepted · 2026-11-28 · R1 · team decisions recorded in the Results of R1-01…R1-05 and R1-10 (full text there)
- **Tenancy (R1-01):** migrations run as the owner; the app runs as a member of the non-owner role `sigrak_app`; staff pass the school rules only with `SET LOCAL ROLE sigrak_staff` (support: the read-only role of D-469). Each tenant transaction sets `app.school_id` and `app.user_id` with `SET LOCAL`; no school in context means no rows. Modules move onto tenant transactions one by one (R1-05 memberships, R1-08 calendars); production runs on the app login from R3.
- **Curriculum (R1-03):** one allocations table for official yearly rows and SIGRAK semester targets; official CP elements in their own table; rule sets of one profile domain run side by side unless joined by `supersedes`; resolver cache per process, 10 minutes.
- **Regions (R1-04):** the region tree replaces the old text columns; only migrations, seeders and the import write regions and the directory; a school missing from a later fetch is marked removed, never deleted; a rejected region change is not asked again for the same move; "next school year" means the coming 1 July until R1-06 stores school years.
- **Accounts (R1-05):** joining a school moves nothing: a teacher's earlier personal work stays theirs and stays private; the longest trial (default, school or person) wins; invitations are opened through a narrow database function returning only the school id; all mail goes through the `default` queue; console powers until the D-339 roles exist: admin all, support read-mostly, content none.
- **Runtime (R1-10):** queue numbers on the internal-only `/healthz/queues`; out-of-range settings are clamped with a warning, non-numbers stop the boot.
Reason: keep the build choices of R1 findable in the decision log.

### D-471 — EYD V is the spelling standard for all Indonesian text
Accepted · 2026-11-28 · owner's choice ("masukan https://eyd.netlify.app/ untuk aturan eyd") · extends D-150, D-382 and the design system's UI writing rules
- All Indonesian text SIGRAK produces follows *Ejaan Bahasa Indonesia yang Disempurnakan* Edisi Kelima (EYD V, Badan Pengembangan dan Pembinaan Bahasa): UI copy in `resources/lang/id`, exports and import templates, generated PDFs and documents, AI templates' fixed text, the public site and the Indonesian guides in `docs/server/`.
- Working reference: https://eyd.netlify.app/ (community copy, CC BY-SA 4.0). Where it differs from Badan Bahasa's official publication, the official text wins. A rule summary for SIGRAK lives in `docs/drafts/eyd-rules.md`; mechanical checks run in the translation tests.
- House choices that EYD leaves open stay as decided: money in UI without decimals `Rp1.234.567` (D-469); formal documents and receipts use `Rp1.234.567,00` and the amount in words where EYD requires it; times `14.30` with "WIB" where it matters.
- Owner-supplied material in `docs/sources/` is never corrected (CLAUDE.md).
Reason: one spelling standard for every Indonesian text, checked automatically where possible.

### D-472 — Writing choices next to EYD; local agreements carry over
Accepted · 2026-11-28 · owner's choice (interview 2026-11-28) · refines D-471, D-165, D-466; answers open questions of `docs/drafts/eyd-rules.md` and R1-07
- **Numeric dates** stay `25/11/2026` in the app and exports (D-165); letters and official documents write the date in full (`25 November 2026`).
- **Terms:** "email" stays (written plainly, not in italics, in the UI); "berkas" replaces "file".
- **Capitals in UI:** menu labels, page titles and buttons are capitalised on the first word only ("Hari ini", "Pengaturan sekolah", "Simpan perubahan"); names of SIGRAK features stay capitalised (Bank Soal, Dokumen Saya).
- **Local agreements:** a school's chosen local agreements are copied into the new school year when it is created; the operator is notified and can stop following them.
Reason: owner's choices.

### D-473 — R1 gets a UI shell task (R1-12)
Accepted · 2026-11-28 · owner's choice ("ya, tambahkan R1-12 kerangka UI") · extends D-468; follows D-389, D-390, D-402, D-434
R1 adds R1-12: one UI shell for every page (persistent layouts and navigation per area, bottom navigation on phones and sidebar on desktop, Hugeicons Pro mapping, design tokens from the design system, shared patterns, the SPA behaviour of D-389), with the R1 pages moved onto it. It runs after R1-08 and R1-09 merge, next to R1-11; R5 builds on the same patterns. The logo stays out of scope until the owner picks one (RS-16, D-462).
Reason: the R1 tasks built working pages but no shared shell; doing it once in R1 keeps later pages consistent.

### D-474 — UI shell choices from R1-12
Accepted · 2026-11-28 · R1-12 · owner's choice (interview 2026-11-28) · refines D-473
- Until the logo is chosen (D-462), the header shows the text "SIGRAK" in the brand colour.
- "Coba AI" (the R0 test page) is not in any menu; it stays reachable by URL for the team.
- Operator's phone bar: Kalender, Kelas, Guru, Jadwal, Lainnya (Tahun ajaran moves under Lainnya).
- Dark mode follows the device for now; a light/dark setting comes later with the sound settings.
- Accepted as built: grouped sidebar headings on desktop, the icon picks (desk for Kelas, medal for Ekstrakurikuler, map pin for Paket daerah, note-edit for Usulan, clock-calendar for Jadwal), input borders darker than card lines for 3:1 contrast, invitation chips "Menunggu" (grey) and "Lewat 7 hari" (warn).
Reason: owner's choices on the R1-12 visual questions.

### D-475 — Page screenshots are kept in the repository
Accepted · 2026-11-28 · owner's choice ("simpan screenshot di repo") · changes the screenshot rule of R1-12 (D-473)
Screenshot sets that the owner reviews are kept in `docs/screenshots/<phase>/` (R1: `docs/screenshots/r1/`, with a README index) as well as in the PR summary. They are retaken when the shell changes visibly; old sets are replaced, not piled up.
Reason: the owner wants to see the screenshots in the repository; files in a cloud session's scratchpad are lost when the session ends.

### D-476 — R1 accepted; R2 starts
Accepted · 2026-11-28 · owner's choice ("R1-11 diterima, screenshot sudah saya review, mulai R2") · closes R1 (D-468); accepts D-467 with the R1 re-measure
The R1 load re-measure passes D-467 (about 1,350 active teachers per web process, no change to D-415), the R1-12 screenshot set is reviewed, and R1 is done. R2 (staff console on `admin.`) starts, split in `docs/agent/tasks/R2-00-console-plan.md`. Team follow-ups carried from R1-11: the AI generation service moves onto tenant transactions before R3 switches production to the app login; the timetable read path gets its own task before R5.
Reason: owner's approval.

### D-477 — R2 scope choices
Accepted · 2026-11-28 · R2-00 · owner's choice (interview 2026-11-28) · refines D-340, D-309, D-439, D-319, D-435
- **Payments:** R2 only sets up the Penjualan and Keuangan roles and their scopes; recording payment claims, confirming them (D-340), invoices, receipts, and the sales pipeline are built with prices and plans in the R5 business slice.
- **Sekolah binaan:** the pengawas request and its approval in the console (D-309) are built with the pengawas portal in R5.
- **Bank Masalah:** problems come in two ways: support turns a Minta Bantuan request into a problem with one action, and Tim Lapangan records problems from visits, chats or webinars by hand. The reporter is told when the solution ships.
- **Kabar:** one editor; each Kabar is shown in the app (with the D-319 targets), on `sigrak.com/kabar`, or both.
Reason: owner's choices; each part is built where it can be tested end to end.

### D-478 — Gotenberg is removed
Accepted · 2026-11-28 · owner's choice ("Gotenberg hapus saja") · supersedes the fallback part of D-450 and what was left of D-028, D-052, D-059, D-073
Typst is the only PDF engine. No Gotenberg service, image, env keys or code path is planned or built. Arabic text in PDFs prints correctly but cannot be copied or searched (R0-07); if a searchable Arabic PDF is ever required, that needs a new decision.
Reason: one engine, one less container and attack surface on the VPS.

### D-479 — Schools behind one public IP
Accepted · 2026-11-28 · owner's choice · refines D-183, Fondasi web-baseline §1; applies D-417, D-427
A computer lab of 40–300 pupils usually reaches the internet through one public IP (school NAT), so:
- The app reads the real client IP: nginx takes it from `CF-Connecting-IP` and the app trusts only the nginx hop (`trustProxy`); without this every user would share one IP.
- Failed sign-ins are counted per account and IP (D-183). Limits keyed on IP alone are flood brakes sized for 300 people at once (for example 600 sign-ins per minute per IP); the exam site keys its limits on the exam session, not the IP.
- Cloudflare rate-limit and WAF rules, nginx `limit_req`/`limit_conn` and CrowdSec are tuned so a school's shared IP is never blocked for normal use; sessions are never bound to an IP.
- A k6 check signs in 300 pupils from one IP within a minute without errors.
Reason: a whole lab signing in at the start of a lesson or exam must not be mistaken for an attack.

### D-480 — Two Redis containers: state and cache
Accepted · 2026-11-28 · owner's choice · refines D-415 (one `redis` 8 with AOF)
- `redis` keeps state: BullMQ queues, sessions, rate limits and Transmit, with `maxmemory-policy noeviction` and AOF (BullMQ requires noeviction).
- `redis-cache` keeps only caches that can be rebuilt (resolver and page caches): `allkeys-lru`, a memory cap, no AOF or RDB.
- The app has separate connections (`main`/queue and `cache`); losing `redis-cache` slows pages but loses no data. Staging uses the same layout with its own instances or prefixes.
Reason: a growing cache can never make the queue or sessions fail.

### D-481 — R2-01 answers: trial extension limit, fields, "Peran" page
Accepted · 2026-11-28 · R2-01 · owner's choice · refines D-338, D-314
- Penjualan and Koordinator wilayah may extend a school's trial by at most 14 days per action; an admin can change this limit in the console settings (an `app_settings` value, logged), with no deploy.
- The field (bidang) list of R2-01 stands: the internal-roles §2 list plus Pendidikan Pancasila, Seni dan Budaya and PJOK.
- The read-only role matrix page is called "Peran" (path `/peran`), not "Hak akses"; D-314's rule (fixed roles, read-only matrix) is unchanged.
Reason: owner's answers.

### D-482 — R2 owner answers
Accepted · 2026-11-28 · R2 review · owner's choice (interview 2026-11-28) · refines D-341, D-343, D-315, D-326, D-317, D-319, D-435, D-439, D-479, D-466
- **R2 screenshots** reviewed; R2 is done once these answers are applied (task R2-11).
- **Problems (D-439):** Penjualan, Pemasaran and Koordinator wilayah see every problem, not only their area's. When the forum decides "Tidak dilanjutkan", every reporter is told, with the reason. The forum decides only problems that are already analysed.
- **Staff 2FA (D-343):** wrong codes are counted per account. Resetting someone's 2FA also signs them out of every open session. The enrolment page may name example apps (Google Authenticator, Microsoft Authenticator, 2FAS).
- **Integrations and AI (D-431, D-315, D-326):** admin may change integration settings and AI models, as well as the owner. The purpose names stay (Coba AI, Dokumen panjang, Dokumen pendek, Isi permainan, Perbaikan hasil). Tim SIGRAK keeps several test keys per provider (Gemini, OpenAI-compatible, Anthropic); only providers with an adapter can be tested.
- **Curriculum (D-317):** the seven imported curriculum versions are signed off and published now, on the owner's decision. A rolled-back version goes back to draft and needs a new sign-off.
- **Role label:** the console calls the role "Support", not "Dukungan".
- **Schools behind one IP (D-479):** the sign-in limits (600 per minute per IP on the app, 900 per exam session) stay as starting values but become admin settings in the console, logged. The Cloudflare rate-limit rule uses a Managed Challenge, not a block. Support, Teknis and Admin add a school's IP to the CrowdSec allowlist from the console (logged, with an end date); the server applies the list automatically.
- **Kabar (D-319, D-435):** Support, Pemasaran, Penjualan and Koordinator wilayah write general and event Kabar only. A Kabar's end date applies in the app; on sigrak.com it stays in the public archive.
- **Legal pages (D-435):** the app shows the version and "berlaku sejak" only and records no acceptance; agreements are handled offline by the developer with the parties concerned.
- **Help requests (D-320, D-341):** the categories stay; a reply email is chosen by staff per reply; the owner may open a school's read-only view directly, without the Support role.
- **Kesehatan sistem:** daily charts cover 30 days; free disk is amber below 20 % and red below 10 %.
- **Layer approvals (D-466):** Koordinator wilayah and Validator with an area scope approve only proposals in their area; admin and owner approve any.
- **Console account menu:** non-modal, as built.
Reason: owner's answers on the open questions of R2-01…R2-10.

### D-483 — Deploys are manual
Accepted · 2026-11-28 · R3-00 · owner's choice (interview 2026-11-28) · refines D-417, D-415
CI builds the image on every merge to `main`, scans it (Trivy) and pushes it to GHCR, and nothing more. The owner deploys staging and production by hand on the server with `deploy/server/deploy.sh <env> <tag>` (backup → migrate → rolling update); production runs an image that already ran on staging. No CI service token reaches the servers.
Reason: owner's choice; the fewest credentials outside the servers.

### D-484 — Object storage: IDCloudHost for production, R2 for non-personal files, B2 for staging
Accepted · 2026-11-28 · R3-00 · owner's choice (interview 2026-11-28) · supersedes the storage part of D-400 and the off-site part of D-404; refines D-430
- **IDCloudHost Object Storage (Indonesia) is the main production store:** encrypted backups (pgBackRest base and WAL, restic) and files that carry pupils' personal data (evidence, imports, exports with names), which no longer live on the VPS disk. Data stays in Indonesia.
- **Cloudflare R2:** non-personal files only (public Kabar images and other public or generated assets without personal data), and the monthly encrypted second copy of the production backups (alongside the owner's own disk).
- **Staging:** Backblaze B2 for its files and backups; R2 stays a possible alternative. The code is S3-neutral; the provider is only `stack.env`.
- Bucket locks follow D-430 where the provider supports them; the R3-05 guide records what IDCloudHost offers.
Reason: personal data stays in Indonesia on a local provider; a second provider protects against losing one account.

### D-485 — First server trial on the production VPS
Accepted · 2026-11-28 · R3-00 · owner's choice (interview 2026-11-28) · amends D-413 and D-416 (trial on the standby first)
The first run of the setup flow and the stack is on the production VPS, which has no users yet; the owner runs the guide and pastes the `check.sh`/`check-app` output into a session. The standby VPS follows later with the same flow; until it exists the monthly restore drill uses a temporary PostgreSQL container on the production VPS (D-430).
Reason: the production VPS is still empty, so a trial there carries no risk to users.

### D-486 — Staff limited to a school list approve no area proposals
Accepted · 2026-11-28 · R3-00 · owner's choice (interview 2026-11-28) · confirms R2-11 (D-482 area-scoped approvals)
Penjualan and Koordinator wilayah whose scope is only a named list of schools (no region) cannot approve, return, reject or activate area proposals. A school-list scope is for viewing and helping those schools.
Reason: area changes need a staff member responsible for the area.

### D-487 — R3 wave 1 answers: CrowdSec to Cloudflare, staging domain, GlitchTip access, Renovate commits
Accepted · 2026-11-29 · R3 · owner's choice (interview 2026-11-29) · refines D-427, D-425, D-428, D-148
- **CrowdSec to Cloudflare (D-427):** no official bouncer. CrowdSec runs as a pinned container; a small timer script copies its bans into one Cloudflare IP list (`sigrak_crowdsec`), and one WAF custom rule answers that list with a Managed Challenge. The classic bouncer calls a retired Cloudflare API and the Workers bouncer runs on every request, beyond the free plan.
- **Staging hostnames:** staging gets its own domain (`app.`, `admin.`, `ujian.` under a separate staging domain the owner registers in Cloudflare), so the app's host scheme stays unchanged.
- **GlitchTip (D-425):** stays in the owner-only "SIGRAK ops" Access application; the owner forwards errors to developers when needed.
- **Renovate (D-428, D-148):** Renovate commits under the owner's GitHub no-reply address, which `commit-policy` accepts; the owner-only author rule stays.
Reason: owner's answers to the questions in the R3-02, R3-06 and R3-07 Results.

### D-489 — The app login is the default database connection
Accepted · 2026-11-29 · R3-12 · team decision after the owner's RLS and PgBouncer questions · applies D-429, D-476
Web, exam, workers and the scheduler connect as `sigrak_app_user` (no BYPASSRLS) by default; the owner login is a named `owner` connection used only by migrations, seeders and the reference-data imports. The app-side `school_id` filter stays; RLS is the second wall. Three tests keep it so: the suite runs as the app login, a route sweep calls every parameterised `app.` GET route with another school's record (403/404 required, new routes must be classified), and a static guard refuses raw queries on RLS tables outside a transaction and any owner-connection use in `app/`.
Reason: a query that skips the app filter must still be stopped by the database.

### D-490 — SIGRAK keeps its own copies of what it takes from Fondasi
Accepted · 2026-11-29 · owner's rule (interview 2026-11-29) · refines D-401, D-408, D-416, D-421
Fondasi was the starting point, but SIGRAK copies what it needs into this repository and keeps its own copies: the server layer A scripts (`setup.sh`, `check.sh`, templates) in `deploy/server/base/`, the skills SIGRAK follows in `.claude/skills/`, and the Fondasi reference docs it relies on in `docs/fondasi/`. No server, script, test, agent workflow or document needs the Fondasi repository to work; the server no longer clones Fondasi (`/opt/apps/_fondasi` and the `github-fondasi` deploy key go). Fondasi is opened only when a developer asks to check it for updates (`docs/agent/fondasi-check.md`), and anything taken then comes in as a copy through a normal PR. `F-…` rules still apply unless a `D-…` decision records an exception.
- **SIGRAK may change its copies** (owner, 2026-11-29): the copied rules, skills, docs and scripts are adjusted to SIGRAK's conditions in this repository, never in Fondasi. Each copy names its source and lists its SIGRAK changes; a change that alters a rule's meaning gets a `D-…` decision. `docs/fondasi/decisions.md` stays the record of what Fondasi decided, and SIGRAK's `D-…` decisions win where they differ. An update check compares Fondasi with the copies and never overwrites SIGRAK's changes.
Reason: the app must stand on its own; a change in the shared repository never reaches SIGRAK unreviewed.

### D-491 — Recorded exceptions to the copied Fondasi rules
Accepted · 2026-11-29 · R3-13 · team decision under D-490
- **Storage settings:** two disks with their own variables, `STORAGE_PRIVATE_*` (personal data, IDCloudHost) and `STORAGE_PUBLIC_*` (non-personal, R2), instead of Fondasi's single `STORAGE_DRIVER`/`STORAGE_S3_*` set (D-484, R3-08).
- **Layout and hosts:** SIGRAK keeps `docs/agent/` (CONTEXT, PROGRESS, DECISIONS, WORKFLOW, tasks) instead of `docs/progress.md`/`docs/decisions.md`, and the staff console on `admin.` next to `app.` and `ujian.` (D-388, D-425).
- The full list of SIGRAK changes to the copies lives in `docs/fondasi/README.md`.
Reason: D-490 asks that every adaptation of a copied rule be named.

### D-492 — Regions down to villages for all of Indonesia; postal codes; maps Jawa Tengah first
Accepted · 2026-11-29 · RS-21 · owner's choice (interview 2026-11-29) · refines D-169, D-170, D-437; applies D-490
- The `regions` table gets a village (desa/kelurahan) level and the importer goes down to villages.
- The import covers all of Indonesia from SIGRAK's copy of Fondasi's `wilayah` set in `docs/data/wilayah/` (38 provinces, 514 regencies, 7,285 districts, 83,762 villages; about 650 KB gzipped), so schools from any province find their address without a new import. SIGRAK's own `docs/data/regions/` keeps the SIGRAK-specific fields on top.
- Postal codes per village come from SIGRAK's copy of Fondasi's `kodepos` set in `docs/data/kodepos/`.
- Maps (RS-14) show Jawa Tengah only for now, matching the boundary data copied in RS-20.
Reason: village addresses and the D-437 maps need the village level; the national list is small enough to keep whole.

### D-493 — Map choices after the RS-14 spike
Accepted · 2026-11-29 · RS-22 · owner's choice (interview 2026-11-29) · refines D-437, D-492
- **Basemap** off by default; the Jawa Tengah OpenStreetMap extract stays a switch.
- **Map files** are served from the public R2 bucket through `peta.sigrak.com` (`MAPS_PUBLIC_BASE_URL`), limited to `maps/`, with long immutable cache headers, CORS for `app.` and `admin.`, and Range. The app route stays for development and as a fallback.
- **Zoom levels:** close up, villages; zoomed out, district and regency boundaries; zoomed out further, regency boundaries only.
- **District totals** stay visible even when one of their villages shows "<5" (the subtraction risk is accepted).
- **Pengawas** see only the masked totals per village ("<5" applies), never pupil-level data; this replaces the wider D-437 wording.
- **Other provinces:** the owner builds their map files. The console only shows a notice when schools exist in a province that has no map files yet, so the owner knows which archive to build.
Reason: owner's answers to the six open questions of `docs/drafts/maps-spike.md`.

### D-494 — shadcn/studio Pro files kept whole in the repository; used from the start
Accepted · 2026-11-29 · RS-23 · owner's choice (2026-11-29) · amends D-434
- The owner's shadcn/studio Pro files are kept in `vendor/shadcnstudio/` exactly as received (all packages: `ss-blocks`, `ss-components`, `shadcn-studio`, `ss-themes`), as the provider's agreement allows for the file version.
- No CLI registry and no licence key or account email in env or CI: for team security the licence stays outside the repository. This replaces the registry wording of D-434.
- The app uses only the `radix` variants. A component or block is copied from `vendor/` into `inertia/` and adapted there (SIGRAK tokens, Indonesian copy via `resources/lang/id`, Hugeicons Pro via `inertia/components/icon.tsx`, Fondasi `ui.md`); `vendor/` itself is never edited, imported directly, linted, type-checked or scanned by Tailwind.
- Studio is the starting point from now on: the existing base shadcn/ui components are replaced by their studio `radix` versions, and new screens start from a studio block when one fits.
- The demo data in the files (made-up names, emails and keys) stays as received; it never reaches the app, and the made-up keys have a narrow gitleaks allowlist.
Reason: owner's agreement with the provider and team security; one source of components from the start.

### D-495 — Design tokens follow the shadcn/studio contract, Apple system colours, modern minimal
Accepted · 2026-11-29 · RS-25 · owner's choice (interview 2026-11-29) · replaces the colour and direction parts of D-263 and design-system.md "Direction"; keeps D-445, D-494 · pruned 2026-12-07: sigrak-ui "never" list (no gradients, glow, glass, tinted icon circles) (superseded by D-501)
- **Structure:** the tokens use the shadcn/studio contract (`--background`, `--foreground`, `--card`, `--popover`, `--primary`, `--secondary`, `--muted`, `--accent`, `--destructive`, `--border`, `--input`, `--ring`, `--chart-1…5`, `--sidebar-*`, `--radius`) in OKLCH, plus SIGRAK's status tokens (success, warning, info and their tints). Studio blocks work without class changes. The old names (`--brand`, `--surface`, `--text-muted`, …) are migrated, not kept as aliases.
- **Colours:** taken from Apple's system colour palette (Human Interface Guidelines): system blue as primary, system green/orange/red for status, the system grey scale and label colours for text and surfaces, with Apple's dark variants for dark mode. Where an Apple value fails WCAG AA for its use (for example system blue as small text on white), the nearest passing shade is used and the deviation is listed in `docs/final/design-system.md`. Only the colour values are used, no Apple logos, names or assets.
- **Direction:** modern minimal in the shadcn/studio style, replacing the "teacher's workbook" concept: clean surfaces, subtle shadows on cards allowed, studio radius. Status colours stay status-only (D-445).
- **Font:** Plus Jakarta Sans stays.
Reason: one token contract with the studio files (D-494) and a fresher look before real use in January 2027.

### D-496 — New production VPS spec, public IPv4 with SSH only through the Tunnel, server benchmark
Accepted · 2026-11-30 · RS-29 · owner's choice (interview 2026-11-30) · updates D-087/D-413 sizing; amends the NAT notes of the server guides
- **Spec (as sold):** 8 cores AMD EPYC (third generation, "v3"), 24 GB RAM, 300 GB SSD, 10 Gbps port, one public IPv4. The real values are verified on the server before R3-10 with the benchmark below, and the report is pasted into a session.
- **Public IPv4:** SIGRAK still enters only through Cloudflare Tunnel; nothing listens publicly. Port 22 is closed in the host firewall once SSH through Cloudflare Access is proven; the provider's VNC console is the emergency way in. `setup.sh` gets an option to close SSH from outside.
- **Benchmark (`deploy/server/bench.sh`):** read-only towards the system and the apps; installs fio, sysbench, stress-ng, iperf3 and similar tools temporarily and removes them at the end; full run of about 20–30 minutes (8 GB disk test file, deleted afterwards). Measures CPU model, cores/threads and steal time against the spec, RAM size and bandwidth, single- and multi-core speed, disk sequential and random 4k/8k/64k read and write with IOPS and latency, and network to servers in Indonesia, to Cloudflare and GitHub Container Registry, and to Singapore. The report carries no IP addresses, hostnames or secrets.
Reason: the owner changed the VPS; the numbers decide the next sizing and the R3-10 trial.

### D-497 — Balloon blocked during the trial; staging on its own VPS at sigrak.web.id
Accepted · 2026-11-30 · RS-29 · owner's choice (2026-11-30) · amends D-496 (balloon default) and D-487 (staging domain), replaces staging-on-the-production-VPS
- **Balloon:** during the trial the guest refuses memory ballooning by default (`virtio_balloon` blacklisted by `sigrak-setup.sh`); the owner decides after a few days of the periodic host-resource check whether to keep it. Reversible with `BLOCK_BALLOON=0`.
- **Domains:** production `sigrak.com`; staging `sigrak.web.id` (bought by the owner).
- **Staging server:** staging runs on its own VPS, not as a second stack on the production VPS. `sigrak-setup.sh` prepares one environment per server.
- **Staging data:** staging holds only synthetic sample data that looks like a busy SIGRAK (many schools, roles and records across every feature), so no real data is ever copied to staging.
Reason: owner's choices; a separate staging server keeps trials away from production resources.

### D-498 — Early access: beta testers on production, one free month, sign-up with approval or invitation
Accepted · 2026-11-30 · RS-32 · owner's choice (interview 2026-11-30) · refines D-459 (sign-up and trial), D-481 (trial settings)
- **Early access:** production (`sigrak.com`) opens as early access; its users are beta testers.
- **Who:** schools (the operator registers the school; its teachers join through the operator's invitations) and individual teachers (Sigrak Guru), who can later join their school as today (D-459).
- **How to join:** a public beta sign-up puts the applicant on a waiting list; Admin or Penjualan (within their scope) approve or decline in the console. A special invitation link made by Admin or Penjualan skips the waiting list (single use, expires after 14 days by default).
- **Quota:** a beta quota for schools and for individual teachers, changed in the console settings without a deploy (`app_settings`, logged); defaults 20 schools and 100 teachers. When full, new applicants wait.
- **Free month:** beta access is free with every feature for one full month counted from approval or from accepting the invitation; Tim SIGRAK can extend it like a trial. Afterwards the normal trial (D-459 setting) starts, then the paid plans.
- Applicants and decisions are logged; declined applicants get a plain message and may apply again later.
Reason: owner's plan to open production to a limited group of beta testers first.

### D-499 — PostgreSQL 18 for production now; 19 after 19.x matures
Accepted · 2026-11-30 · RS-30 · owner's choice (2026-11-30); supersedes D-488 and the PostgreSQL part of D-412
Production starts on the newest PostgreSQL 18 minor (18.7 on 2026-11-30, image `pgvector/pgvector:0.8.7-pg18-bookworm` pinned by digest), not on 19: 19.1 will not be out before the early-access beta with real users, and D-412 keeps x.0 releases out of production. RS-30 measured that nothing in SIGRAK needs 19: all 70 migrations, the seeders and the 633 tests pass on 18, as do the pgBackRest test and the failover rehearsal. Renovate brings 18.x minors through digest PRs and never proposes 19. The move to 19 is a planned task once 19.x has matured (at least 19.2, pgvector and pgBackRest packages for it) and before 18 leaves support (November 2030): `pg_upgrade --link` inside one upgrade container with both majors (about 2–5 minutes of downtime for SIGRAK's few GB; planner statistics carry over), then `pgbackrest stanza-upgrade` and a new full backup; dump/restore (5–30 minutes) is the fallback, logical replication only if the database grows too large for the window. Runbook: `docs/drafts/postgres-major-upgrade.md`; rehearsed locally and on staging first.
Reason: real users get a mature release now; the one extra major upgrade is short at SIGRAK's size and is planned, not forced.

### D-500 — Buyers, unclaimed school workspaces, claims and access by plan
Accepted · 2026-11-30 · RS-33 · owner's choice (interview 2026-11-30) · refines D-157 (plans), D-459 and D-469 (sign-up and joining), D-168; replaces Sigrak Binaan's "not sold"
Three kinds of buyers: teachers (guru kelas/wali kelas and guru mapel), schools (principal and operator) and pengawas.
- **Teacher buys, school not on SIGRAK:** the teacher picks the school from the directory (NPSN); SIGRAK creates an **unclaimed school workspace** (no operator) and the teacher is its first member. Classes and pupils belong to the workspace, so nothing moves when the school joins; the teacher's documents stay personal and private (D-469).
- **Inside an unclaimed workspace:** every teacher sees only the classes they created or were invited into by that class's creator, so a stranger claiming to teach there sees no pupils. Both guru kelas and guru mapel may create a class they teach and its pupil list.
- **Guru kelas joins later:** they ask to become the class's guru kelas; once the class creator (or, after a claim, the operator) agrees, the guru kelas owns the pupil list and the guru mapel keeps teaching and using it. Duplicate classes are merged by the operator with a merge tool.
- **School claims its workspace:** an operator or principal applies to claim it with the NPSN and proof (SK or letter of assignment); Admin or Penjualan verify. After the claim the operator manages every class and pupil list (Dapodik import matches by NISN or name). Existing teachers are told and stay; their Sigrak Guru stays valid and the school price applies at renewal.
- **Only the school buys (Sigrak Sekolah):** principal and operator get their portals; invited teachers without Sigrak Guru get **free basic access** (sign in, see timetable, calendar, classes and announcements, be monitored by the principal); creating documents and AI need Sigrak Guru after the trial. Schools may later buy **collective teacher licences**; form and price are decided when subscriptions are built.
- **Pengawas buys Sigrak Pengawas** at any time; it is free automatically while at least N of their supervised schools have Sigrak Sekolah (N set by Admin in the console, default 5). For supervised schools not on SIGRAK, the pengawas still fills supervision instruments and visit notes from the directory; they link to the school when it joins.
- **SMP/MTs:** not supported yet (classes are grades 1–6, curriculum and Profil Jenjang cover SD/MI, D-396). A teacher or school from SMP/MTs is told plainly that SIGRAK for SMP/MTs is coming and is put on an SMP/MTs waiting list.
Reason: owner's answers on who buys and who owns pupil data when a school is not (yet) on SIGRAK.

### D-501 — UI/UX open for a full overhaul: modern first, no old-device exceptions
Accepted · 2026-11-30 · RS-33 · owner's choice (interview 2026-11-30) · replaces the restrictive parts of design-system.md "Direction", the copied Fondasi ui.md "Never" table and the low-end-phone performance limits; keeps D-495 tokens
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
Accepted · 2026-11-30 · RS-35 · owner's choice (interview 2026-11-30) · refines D-501; replaces ApexCharts in D-033
- **Charts:** Recharts is the standard for every app dashboard and for charts in teaching content (the shadcn Chart component, themed from `--chart-*`, as the studio blocks use). Apache ECharts is added only for heavy charts Recharts does not cover well (calendar heatmaps, sankey, gauges, thousands of points), loaded only on the pages that need it. Charts in PDFs are drawn by Typst's own plotting. ApexCharts is no longer used. three.js, react-three-fiber and cobe stay for 3D and globes; MapLibre stays for maps.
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

### D-507 — UX-12 owner answers: brand-line test exceptions, pricing conditions as open/close rows, plan names, crawlers allowed on sigrak.com
Accepted · 2026-11-30 · UX-12 follow-ups · owner's choice (2026-11-30) · refines D-435, D-469, D-500, D-503
- **Translation test:** the UX-12 exceptions stay: "prompt" is allowed only in the two brand-promise keys (D-017, D-459) and the brand line "lebih sigrak" is exempt from the product-name spelling check; everywhere else the strict rules apply.
- **Pricing page:** the "Uji coba dan sesudahnya" conditions keep the FAQ-style open/close rows (question-shaped summaries, every answer in the HTML), although `harga.md` asked for no FAQ block.
- **Plan names:** "SIGRAK Guru", "SIGRAK Sekolah" and "SIGRAK Pengawas" (the former "Sigrak Binaan") on the site, in the app and in documents.
- **Crawlers:** search engines may index the public site on `sigrak.com` now, with `sitemap.xml`; `app.`, `admin.`, `ujian.` and every staging host keep `Disallow: /` and `noindex`.
Reason: owner's answers on the UX-12 open points.

### D-508 — Memory budget for sigrak-1; sigrak-ops watches production only; no sigrak-ops on the staging VPS
Accepted · 2026-11-30 · RS-39 · sizing within the task, accepted by the owner (2026-12-01) with the staging VPS spec and staging errors in logs only · follows D-496 and D-497; narrows D-403/D-426 ("sigrak-ops on every VPS") to the production servers
- **Budget:** on `sigrak-1` (24 GB, about 23 GiB visible) the memory limits of production, `sigrak-ops` and CrowdSec add up to at most 21 GiB (now 20.5 GiB: production 16.2, `sigrak-ops` 3.8, CrowdSec 0.5); the rest is for the OS, Docker and page cache. Production services get memory reservations (5.1 GiB in all), `sigrak-ops` none, so the kernel takes memory from monitoring first. `deploy/test/rehearsal.sh budget` checks the sum and that every reservation is below its limit; table in `docs/server/compose-and-processes.md` ("Memori").
- **PostgreSQL:** 6 GB limit, and `production.conf` is pgtune "Web application" for that share (6 GB, 4 cores, SSD, 100 connections: `shared_buffers` 1.5 GB, `effective_cache_size` 4.5 GB), because page cache counts against the container's limit. The limit and the file change together. PgBouncer unchanged (60 server connections at most).
- **Ops:** `sigrak-ops` on `sigrak-1` lists production targets only (Netdata, PgHero, Uptime Kuma). The staging VPS runs no `sigrak-ops`: staging's `SENTRY_DSN` stays empty (errors in container logs), `check-app` is its health check and skips GlitchTip there. Monitoring on the staging VPS later is a new decision.
- **Staging:** the staging VPS is 8 vCPU / 8 GB (owner, 2026-12-01). `compose.staging.yaml` keeps limits of about 5.3 GiB with PostgreSQL 1.5 GB on 4 cores (`staging.conf`); `check-app` expects 8 GB RAM on a staging server. Staging errors stay in the container logs only (owner, 2026-12-01): no GlitchTip route and no monitoring stack on staging.
- The numbers are checked again with the R3-10 load test and a few weeks of Netdata data.
Reason: the old limits were made for 12 vCPU / 32 GB with staging beside production; on 24 GB their sum with `sigrak-ops` passed the RAM.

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

### D-511 — Server base layer without SPMB names
Accepted · 2026-12-01 · RS-40 · owner's choice (2026-12-01) · refines D-490
- The base layer (`deploy/server/base/setup.sh`, `check.sh`) names its config files `*sigrak-base*`: `/etc/apt/apt.conf.d/52sigrak-base-unattended-upgrades`, `/etc/sysctl.d/60-sigrak-base.conf`, `/etc/systemd/journald.conf.d/60-sigrak-base.conf`, `/etc/ssh/sshd_config.d/00-sigrak-base.conf`. The `-base` part keeps them apart from layer B's `*-sigrak*` files written by `sigrak-setup.sh`.
- `check.sh` reads `APPS_ROOT` only (the `SPMB_ROOT` alias is gone); comments cite F-002 instead of SPMB's decision numbers.
- No server carries the old names: SIGRAK runs only on the new `sigrak-1`, prepared after this change, so nothing migrates old files.
Reason: the names came from the first servers of another app; SIGRAK has its own server now.

### D-512 — Production server: names kept, public IPv4 used like NAT
Accepted · 2026-12-01 · RS-41 · owner's choice (2026-12-01) · refines D-496, D-425
- **Names stay:** the production VPS is `sigrak-1` (`SERVER_NAME`, hostname), reached at `ssh-sigrak-1.sigrak.com` and `konsol-sigrak-1.sigrak.com`. `setup.sh` now defaults Cockpit to `konsol-$SERVER_NAME.$DOMAIN` and prints `ssh-<label>` in its next steps, so `CONSOLE_HOST` no longer needs to be given.
- **Public IPv4 takes no inbound traffic:** the server is treated like one behind NAT. Its public IPv4 stays for outgoing connections only (GitHub and ghcr.io have no IPv6, so removing it would break deploys); every app, admin and SSH path goes through Cloudflare Tunnel. Closing SSH from outside (`CLOSE_SSH=1`) is required once SSH through the tunnel is proven, not optional; the provider's VNC console stays the emergency way in. A Cloudflare-proxied public origin was weighed and not chosen: it opens port 443 for about 1 ms and half a core of savings.
- The server runs on `Asia/Jakarta` (`setup.sh`).
Reason: owner's answers after the server benchmark; the tunnel-only design of D-496 is kept with no exception for SSH.

### D-513 — IDCloudHost Object Storage: COMPLIANCE lock, checksums only when required
Accepted · 2026-12-02 · R3-10 · owner's test on `sigrak-1` (2026-12-02) · refines D-430, D-484
- **Tested on IDCloudHost** (owner, from `sigrak-1`): Object Lock and versioning work, but only on a bucket created through the API with `--object-lock-enabled-for-bucket`; a bucket made in the panel cannot get a lock later. Lifecycle (noncurrent versions after 31 days) works. Region `us-east-1` is accepted.
- **Keys are per account:** the panel's Storage access keys have no per-bucket choice, so every key reaches every bucket. Two keys stay separate anyway (`sigrak-1-backup`, `sigrak-1-app`) so each can be revoked alone.
- **COMPLIANCE, not GOVERNANCE, on the production backup bucket:** an account key deleted a GOVERNANCE-locked version with `--bypass-governance-retention`, so GOVERNANCE gives no protection against a leaked key there. The default retention is COMPLIANCE 30 days; prune and expire still work (delete markers), lifecycle removes noncurrent versions after 31 days. Staging on B2 keeps GOVERNANCE: B2 application keys get no `bypassGovernance` unless asked for.
- **Checksums only when required:** since AWS SDK JS v3 (early 2025) and aws-cli 2.23, uploads carry a CRC32 trailer in a chunked body; IDCloudHost's Ceph refuses it (`MissingContentLength`) and wants `Content-MD5` for lifecycle rules. The app's S3 disks set `requestChecksumCalculation` and `responseChecksumValidation` to `WHEN_REQUIRED` (`app/services/storage/storage.ts`), which R2 and B2 accept too. The guide's `aws s3api` commands use aws-cli 2.22.35. pgBackRest and restic use their own S3 clients and are not affected.
Reason: D-430 wants backups to survive a leaked key or a compromised server, and the test showed the GOVERNANCE lock does not do that on IDCloudHost; the checksum default blocked every upload of the app's private disk.

### D-514 — Lynis findings on sigrak-1: what is applied, what is left on purpose
Accepted · 2026-12-02 · R3-10 · team decision from the first audit (index 60, 1 warning, 32 suggestions) · refines D-427
- **Applied by `sigrak-setup.sh`:** `/etc/ssh/sshd_config.d/10-sigrak.conf` (no TCP, agent or X11 forwarding, `LogLevel VERBOSE`, `MaxAuthTries 3`, `ClientAliveInterval 300` with `ClientAliveCountMax 2`), checked with `sshd -t` and reloaded, never restarted; `/etc/modprobe.d/60-sigrak-hardening.conf` stops `dccp`, `sctp`, `rds`, `tipc` and `usb-storage` from loading.
- **Left on purpose** (they come back in every audit; the list with reasons is in `docs/server/jadwal-perawatan.md`): fail2ban (CrowdSec and closed SSH), SSH port and key-only root login, `MaxSessions 2` and `TCPKeepAlive no` (Bitvise opens terminal and SFTP on one connection), a GRUB password (it would block the VNC emergency path), password ageing and strength rules (key-only logins), separate partitions, extra apt helper packages, process accounting, a file-integrity tool and a malware scanner (auditd and Trivy cover the need), remote logging until `sigrak-ops`, and legal banners.
- **Followed up at every audit:** warnings (the first one was PKGS-7392, vulnerable packages: `apt upgrade` at a quiet hour), KRNL-6000 and FILE-7524.
Reason: the server takes no inbound traffic and SSH only comes through the tunnel (D-496, D-512), so many generic suggestions add nothing; writing the choices down keeps later audits short.

### D-515 — Logo: direction C "goresan bertekanan", lower case wordmark
Accepted · 2026-12-07 · RS-16 · owner's choice (2026-12-07) · settles D-448 and D-462
- **Direction:** round 1 of Codex brief 004 delivered three directions (A centang kapur, B langkah bertingkat, C goresan bertekanan). The owner picked **C**: two chalk strokes, each heavier where the chalk lands and lighter where it lifts.
- **Case:** the wordmark is lower case **sigrak** (Plus Jakarta Sans 700, outlined). The product name in running text stays "SIGRAK".
- **Round 2** of brief 004 makes the final set from C in lower case, with the mark as an isometric solid (D-516); the round-1 files of C are kept in `ai/prompts/ref/004-arah-c/` as the reference. PR #82 (round 1) was closed after the pick.
Reason: owner's pick from the round-1 sheet.

### D-516 — Visual style: 3D isometric vector illustration (SVG) instead of gouache paintings
Accepted · 2026-12-07 · owner's choice (2026-12-07) · refines D-390 and D-501; SIGRAK change to F-011 (`docs/fondasi/visual-assets.md`)
- **Scope:** every Codex illustration (login, empty states, share images, home page, role and level pages), the logo mark and the loaders are drawn as **3D isometric vector illustrations**: true isometric (30°), flat fills in three tones per solid, no outlines, scenes as cut-away dioramas on a slab. The wordmark and the favicon below 24 px stay flat for legibility. The skeleton shimmer stays flat.
- **People stay:** small isometric figures of the fixed cast (`ai/style-guide.md` §3, §7), simple faces; the respect rules on religion, dress, disability and places are unchanged.
- **Format:** SVG with a fixed palette and one accent object in `#0068DB` (the one place an asset carries the brand blue), one file for light and dark pages, budgets per area in `ai/style-guide.md` §6; share images add JPG and WebP exports for `og:image`. `ai/tools/check_assets.py` checks `kind: isometric`.
- **The first deliveries** (gouache paintings, PRs #79, #81, #83, #84, #85; line loaders #80) were closed unmerged and their branches deleted; briefs 001–009 keep their content and only change style.
Reason: the owner wants the whole visual identity in a modern 3D isometric look, consistent with D-501.

### D-517 — Codex works from a job list in the repository; one fixed starter prompt
Accepted · 2026-12-07 · owner's choice (2026-12-07) · refines D-390; SIGRAK change to F-011 (`docs/fondasi/visual-assets.md`)
- **`ai/JOBS.md`** holds Codex's work, written out in full by Claude: one job per pull request, in order, each with its brief(s), steps, files, checks, commit message and pull request title, and a status (`waiting` with **Needs**, `ready`, `delivered`, `fix` with a **Fixes** list, `done`).
- **One starter prompt** for every run (`ai/README.md`): it only tells Codex to read `AGENTS.md` and do the next job in `ai/JOBS.md`. Fixes are written into the job on `main`, so the same prompt makes Codex fix its open pull request.
- **Shared isometric kit first:** brief 010 (`ai/generated/kit/`: grid helper, palette, the cast in every pose, props) is built before the illustration jobs, which compose their images from it with scripts kept in `ai/generated/src/<batch>/`.
- `ai/tools/check_assets.py` also checks the kit (`kind: kit`) and the logo's round-2 set (`kind: logo`).
Reason: the owner wants Codex's work prepared in detail in the repository so a run only needs a short prompt; a shared kit keeps the people and furniture the same in every isometric image (D-516).
