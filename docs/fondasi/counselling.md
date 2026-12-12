# Guidance, counselling and safe-school modules (F-048, F-050)

> Copied from Fondasi `docs/counselling.md`@`b68fd7f` (D-549). SIGRAK's own copy and a reference (D-548) for RS-47; nothing in it is adopted until RS-47 records a `D-…` decision, and SIGRAK's `D-…` decisions win where they differ. Names such as `struktur-layanan.json` refer to Fondasi data sets; SIGRAK takes them as drafts under RS-69. Competitor names are replaced by neutral labels and the `PR-…` tags that named them are renamed (D-551).

Rules for three catalog features of every Arumi Studios school app (`school-admin.md`):

| ID | Feature | Owner | Levels |
| --- | --- | --- | --- |
| ADM-21 | Bimbingan konseling | guru BK; in SD/MI the guru kelas | SD/MI, SMP/MTs (SMA/SMK later) |
| ADM-40 | Budaya sekolah aman | kepala sekolah | all |
| ADM-41 | Pendampingan guru wali | guru wali | SMP/MTs and up |

This page is the recommended reference for apps that build these features (F-048; a reference, not binding, F-052:
each app adopts and adapts it after an interview with the user). It is distilled from the research map in
`bimbingan-konseling.md` and `data/bimbingan-konseling` (F-047): the reference data `struktur-layanan.json` and the
SKKPD lists (`instrumen.json` IN-001, IN-002), and the `system_implications` of the high- and medium-confidence items,
merged and rewritten. Each rule cites its basis in brackets (`struktur:<key>` points into `struktur-layanan.json`).
Low-confidence items stay notes. Apps also follow `school-data.md` in full, `web-baseline.md`, `ui.md`, `feedback.md`
and `bahasa-indonesia-plain` for every word pupils and parents read.

## 1. Rules for all three modules

### Personal data and access

- **G-01** Counselling notes, safety cases, emotion logs, sociometry answers, problem checklists, special-needs and
  health flags are specific personal data of a child: encrypted at rest, excluded from exports and parent views unless
  a rule below allows it, every read logged in the audit log (`school-data.md`). [PN-09, IN-023, IN-043, IN-044]
- **G-02** Access follows the role matrix in section 2. Nobody gets a case because they are an admin; the kepala
  sekolah sees aggregates and the safety cases they own, not counselling notes. [PR-ai-bk, PR-riliv, PN-13]
- **G-03** Records hold observed facts and agreed steps, never diagnoses or labels ("rawan", "belum mandiri",
  "fixed mindset", "identitas gagal", "abnormal"). Flags produced by data are shown as *perlu perhatian* to the
  responsible teacher only. [RE-BSAN-KM17-2026, IN-002, IN-013, IN-025, IN-028, IN-044, PR-ai-bk]
- **G-04** Printed or PDF case documents show the pupil's initials by default; the full name only when the guru BK
  chooses. Reports for the kepala sekolah, dinas, Pokja or KPAI carry counts and topics, never names.
  [IN-004, IN-010, IN-012, RE-BSAN-KM17-2026]
- **G-05** Retention is set per record type: raw sociometry choices are deleted at the end of the school year (the
  guru BK's summary stays); other records follow the retention table in `school-data.md` after the pupil leaves.
  [IN-013, IN-043]
- **G-06** A pupil's BK history goes to another school or unit only with guardian consent, as a minimal summary, never
  the notes. [PR-ai-bk, PN-02]
- **G-07** Evidence uploads (photos, screenshots, letters) go to private storage with signed, short-lived URLs
  (`storage.md`). Sexual images of a child are never uploaded or stored: record that evidence exists and where it was
  reported (aduankonten.id, the platform, SAPA 129). [PR-al-bk, PR-aduankonten-komdigi]

### Children's accounts and consent

- **G-08** Pupil accounts follow PP 17/2025: before launch, the app runs and documents the risk self-assessment and a
  children's data protection impact assessment; compliance is due by 27 March 2027. [RE-PPTUNAS-PP17-2025]
- **G-09** Keep pupil accounts low-risk: no pupil-to-pupil messaging, no contact with unknown adults, no profiling,
  no ads or ad SDKs anywhere in the product, no engagement mechanics. A pupil can only reach school staff.
  [RE-PPTUNAS-PP17-2025, PR-ak-bk]
- **G-10** Parental consent is recorded for pupil accounts of children under 16 and for any direct digital
  counselling feature for children under 18; the age band is stored and decides which features are on. The parent
  supervision view never shows confidential counselling content; the school records its policy for that.
  [RE-PPTUNAS-PP17-2025, PN-11, PR-akupintar]
- **G-11** NISN or any guessable value is never a password; no default accounts; BK roles use 2FA (`web-baseline.md`).
  [PR-n-ela, PR-am-bk-oss]

### Messages, AI and external services

- **G-12** WhatsApp or e-mail notices say only that something needs attention and link to the app after login; no
  case, point or counselling detail ever leaves the app by message. [PR-sikawan-mtsn1lumajang, PR-sapa129, PR-aj-bk]
- **G-13** AI may help the guru BK draft, summarise or suggest topics; it never talks to pupils about personal
  problems, never receives identifiable counselling data (mask per `ai-assistant.md`), can be switched off by the
  school, is described in the guide pages, and leaves an audit trail when its output enters a record.
  [PN-11, PR-a-poin, PR-ak-bk]
- **G-14** Hotlines, complaint channels, referral services and test providers live in a settings table with a
  "last checked" date and a yearly check, never hard-coded; services close and numbers change. [PR-rencanamu, PR-sapa129]
- **G-15** The app does not call the guru BK a *psikolog* or school instruments *psikotes*. [PR-himpsi-cari-psikolog]

### Light and useful

- **G-16** Tools work on low-end phones and weak connections, with short forms (minutes per pupil). Every form feeds a
  service decision or a report the school already needs; no compliance-only paperwork. [PN-01, PN-14]
- **G-17** Reports and journals are generated from the records already entered (sessions, visits, cases), not typed
  again. [IN-012, IN-011]
- **G-18** Dashboard counts are labelled *kasus yang dilaporkan*, not prevalence; Rapor Pendidikan numbers are never
  shown as a ranking of schools. [PN-05, PG-RAPOR-PENDIDIKAN-IKLIM-KEAMANAN]

## 2. Roles per level

| Role | SD/MI | SMP/MTs | Sees |
| --- | --- | --- | --- |
| Penanggung jawab BK | guru kelas for their class; a guru BK for one SD or a gugus if appointed; the head may give one trained teacher the BK coordinator role | guru BK (about 1:150), koordinator BK if several | ADM-21 records of their pupils, in full |
| Guru wali | — (the guru kelas accompanies) | every subject teacher incl. guru BK, persistent per pupil | own pupils' mentoring notes, status of referrals, early-support notes; never counselling notes |
| Wali kelas | = guru kelas | class manager | non-confidential notes of own class, "mendapat pendampingan BK" status, class aggregates |
| Wakasek kesiswaan | — | coordinates ADM-40 detection and handling | ADM-40 cases assigned to them |
| Kepala sekolah | owns ADM-40; manages the BK programme | same | ADM-40 cases (not those where they are reported), BK aggregates, reports |
| Subject teachers | report and refer | report and refer | what they reported, its status |
| Collaborator (guru PAI, GPK, UKS, external) | named per case | named per case | notes the case owner shares with them |
| Pupil | asks for help, reports, own journals | same | own requests, own reflections, own points and the rulebook |
| Parent | consents, consults, reports | same | invitations, agreed home actions, Check-In/Check-Out goals; no notes |

- **R-01** One person may hold several roles in one school year; assignments (guru BK, wali kelas, guru wali) are
  separate records per school year. [PN-13, PB-05]
- **R-02** In SD/MI the BK features run in **SD mode**: the guru kelas is the default owner, forms are short, and a
  "minta bantuan" path goes to the gugus guru BK (if any) or the kepala sekolah. Nothing assumes a guru BK exists.
  [struktur:penyelenggara, PN-01, PN-02, PG-GURU-BK-JUMLAH-2025, RE-BSAN-P6-2026]
- **R-03** The school's ministry (Kemendikdasmen or Kemenag) is stored with the school, so channels and legal notes
  follow it (section 7). [PR-aman-kemenag]

## 3. ADM-21 Bimbingan konseling

### Programme

- **K-01** Structure from `struktur-layanan.json`: 4 components, 4 fields, strategies, management steps (need analysis,
  planning, delivery, evaluation, reporting, follow-up) and the programme systematics (rasional … anggaran).
  [struktur:komponen_layanan, struktur:bidang_layanan, struktur:sistematika_program, struktur:mekanisme_pengelolaan]
- **K-02** Annual and semester programmes; the time split per component defaults to the official ranges per level
  (SD/MI layanan dasar 45–55 %, SMP/MTs 35–45 %, …) and the school adjusts it from its need assessment. SD mode offers a
  one-page plan of layanan dasar topics per semester. Service types and report formats stay configurable, because
  Permendikbud 111/2014 is being revised. [struktur:alokasi_waktu, PN-02, WB-05]
- **K-03** Need assessment: instrument (versioned) → administration (class, date) → answers → tabulation per item,
  bidang, pupil and class. Default views: share of pupils per item (not share of ticks), mean per bidang, ranking of
  items; the school can choose anonymous mode for sensitive items. Raw answers are seen by the penanggung jawab BK only;
  class aggregates may go to wali kelas and kepala sekolah; pupils are never ranked by number of problems outside the
  guru BK's screen. A tick on a high-risk item (e.g. not safe at home) creates a private follow-up task. A classical
  guidance plan can be generated from the class profile. [IN-003, PN-03, PN-04]
- **K-04** The official start-of-year intake (Deteksi Dini MPLS: parent-filled for SD, pupil-filled for SMP) is
  reproduced without removing questions, with consent text and a notice of who reads it; visible to the roles the
  school names (default wali kelas, guru BK, wakasek kesiswaan; guru kelas in SD); answers that need follow-up become
  tasks; diagnoses are a yes/no field ("ada rekomendasi profesional"), not free text. [PG-MPLS-DETEKSIDINI-2026]

### Services and records

- **K-05** Session plans (RPLBK) with lettered components, aim = SKKPD aspect + stage + operational aim, optional ARKA
  steps and a reflection field, a 7 Jurus BK Hebat tag. Classical sessions are linked to class and date without pupil
  names and can be shared with the head and wali kelas; their anonymous evaluations (IN-007, IN-008) attach to the
  plan, scored with the rule of the level used, never mixed. [IN-001, IN-002, IN-006, IN-007, IN-008, PN-15, PB-04]
- **K-06** One **case** per pupil concern owns all its records on a timeline: counselling sessions (numbered
  automatically, duration feeding workload), consultations, collaboration, conference, home visit, advocacy and
  referral. Access: the case owner and named collaborators for the records shared with them. Group counselling links
  members in the database but prints with pseudonyms; one member never sees another's record.
  [IN-004, IN-010, PN-17]
- **K-07** Each case and each note has a confidentiality level (*biasa*, *terbatas*, *rahasia*); self-harm, sexual
  violence and violence at home are *rahasia* by default. Early support notes by guru kelas, wali kelas or guru wali
  are separate from the guru BK's confidential notes. [PR-ai-bk, WB-04]
- **K-08** Internal referral ("ajukan pendampingan") is one step for any teacher, the guru wali, UKS staff, trained
  pupil first aiders or parents: reason category and observed facts; the referrer sees only the status
  (diterima, ditangani, selesai). Each handover is timestamped. [PN-13, PN-07, PB-06, WB-06]
- **K-09** Tiered support: each support plan has a tier (1, 2, 3) with history, goals, owners, a review 6–8 weeks after
  it starts and escalation when it does not work; the five collaboration indicators are a checklist at the case
  conference; the workflow states are identifikasi → konferensi → tier → intervensi dan monitoring → evaluasi →
  dokumentasi. Tier 3 and safety cases notify the kepala sekolah and open a school-team task. Parent involvement per
  tier follows the module (Tier 2: Check-In/Check-Out goal card, only goal ratings go to parents).
  [struktur:dukungan_bertingkat, IN-030]
- **K-10** Case conference: participants by role, data discussed, decision on tier and strategy as follow-up tasks with
  owner and due date. Home visit: the head's assignment letter, purpose, report, next step; the address comes from the
  pupil record. Parent contacts per case: channel, date, agreed home actions, next check, overdue follow-ups shown.
  [struktur:kegiatan_ekuivalensi, IN-010, PN-17]
- **K-11** External referral (puskesmas first, then psychologists, Puspaga, UPTD PPA): a recorded parent/pupil consent
  step before it can be marked sent; the service as institution and role; the liaison teacher; dates and status. Paid
  services are booked by parents; the school stores "dirujuk ke …" and the date, never the provider's notes. A
  directory of local services per school is kept in the settings table, with each provider's age rule; the guru BK may
  note that a psychologist was checked in the HIMPSI directory. [PG-CKG-SEKOLAH-2025-2026, PB-08, PR-bicarakan,
  PR-halodoc-psikolog, PR-himpsi-cari-psikolog]

### Help, crisis and health

- **K-12** A pupil can ask for help ("aku ingin bicara") or send a private message to the penanggung jawab BK; it shows
  office hours and the expected response time, and says that the school BK is not a 24-hour service. Messages are
  counselling records in the app, never on personal phones. New self-referrals per month are a service indicator.
  [PN-09, PN-10, PR-healing119]
- **K-13** Every pupil and parent help page shows, in this order: immediate danger → 112/110 and 119 (medical); hurt
  yourself → Healing119 (119 ext 8); violence → SAPA 129 (call 129, WhatsApp 08111-129-129); then the school channel.
  Parent pages add KPAI (when the school does not handle a case) and LAPOR! (complaints about services). Commercial
  counselling services and peer *curhat* services are not offered to pupils. [PR-polri-110, PR-healing119, PR-sapa129,
  PR-kpai-pengaduan, PR-lapor-sp4n, PR-kalm, PR-satupersen, PR-ibunda]
- **K-14** High-risk protocol (self-harm, suicide risk, abuse at home, sexual violence): a written checklist starting
  with "apakah ada bahaya sekarang?" → 110/119; then 119 ext 8 or the puskesmas; inform the kepala sekolah and, unless
  that endangers the child, the parents the same day; for violence, the ADM-40 workflow. Only the actions taken are
  recorded; the flag is seen by the guru BK, the head and referral staff, every view logged. Staff pages link Into The
  Light's guide; texts about self-harm follow safe-messaging rules (no method details, always a help number).
  [PN-09, PG-HEALING119, PR-kalm, PR-intothelight, PR-polri-110]
- **K-15** The school never administers or scores clinical screening (CKG questionnaire with the MMYS V.1, SDQ, CDI,
  SCARED): that is the health system, and the app never hosts a copy of a screening questionnaire or a scorer. CKG
  Sekolah (Kepmenkes 770/2025) is run by the puskesmas; the school handles logistics: class lists by level and sex,
  the parent notice with the official SATUSEHAT Mobile or WhatsApp link, the schedule, and the registration and
  questionnaire-completion status the puskesmas reports at H-2 (yes/no per pupil). Results go from the puskesmas to the
  pupil or parent; the app never requests or imports them. A teacher who helps on the day (the juknis allows help for
  SD pupils, and the Kemenkes book lets trained teachers score paper forms) works on the puskesmas' device or forms and
  hands every paper form to the puskesmas; nothing of it is stored in the app. When the puskesmas reports a follow-up
  need or a parent shares one with consent, the app records only the date, "perlu tindak lanjut kesehatan jiwa", the
  referral status and the school's support; never the answers, score or category. Expect about 1 % of SD grades 4–6
  and 7–11 % per SMP grade to need follow-up. [IN-060, IN-044, IN-045, PG-CKG-SEKOLAH-JUKNIS-2025,
  PG-CKG-SEKOLAH-2025-2026, RE-KEMKES-BUKU-SAKU-KESWA-ANAK-2026, PB-08, PN-08]
- **K-15a** CKG follow-up the school does give: mental-health education for every class (*Edukasi Kesehatan Jiwa
  Paket 1*, a classical-guidance topic, never linked to any pupil's result), package 2 sessions for referred pupils
  when the puskesmas asks, and guru BK accompaniment of a referred pupil only after the puskesmas has assessed the
  pupil and handed the case back (date, puskesmas, agreed school support, route back to the puskesmas). Group
  follow-up from the puskesmas' per-school analysis is stored as agreed topics, never as counts small enough to
  identify pupils. Parent information and permission for CKG is recorded per pupil (date, channel).
  [PG-CKG-SEKOLAH-JUKNIS-2025, RE-KEMKES-BUKU-SAKU-KESWA-ANAK-2026, IN-060]

### Development and career

- **K-16** Pupil self-reflection tools from the official modules (gaya belajar checklist, multiple intelligences,
  emotion map, wheel of choice, mindset statements, habit tracker) are reflection, not tests: no scores stored as
  labels, results dated and repeatable, never used to group or place pupils. Emotion journals and habit trackers belong
  to the pupil (private unless the pupil shares an entry); a class check-in is anonymous or private, never projected.
  Each class may build its own wheel of choice. [IN-020, IN-022, IN-023, IN-024, IN-025, IN-026]
- **K-17** Career and further school (mainly grade 9): interest summaries stored as a RIASEC code or profile with the
  instrument, version, source and date (not item answers); a career-plan note owned by the pupil; a multi-year history;
  the recommendation shown to pupil and parents with its reasons as material for discussion, never an automatic
  placement; grade 9 records linked to the chosen school after SPMB. Results are never passed to receiving schools for
  admission. The national talent identification (Permendikdasmen 25/2025, SIMT) is the Ministry's: the app stores the
  returned result and links to it, and labels its own tools as school counselling assessments; achievements are
  recorded in a SIMT-compatible structure. [PN-12, IN-011, IN-021, PB-03, RE-MTM-P25-2025, PR-simt-talenta,
  PR-n-ela, PR-akupintar, WB-07]
- **K-18** Inclusion: a special-needs flag from the inclusion team links to BK planning for those who need it; group
  sessions record adaptations; the GPK can be a collaborator; SD behaviour support plans (target, strategy, visual
  schedule, review date) are visible to the teachers involved. Class acceptance activities are classical guidance.
  [PN-18, PN-19, PB-05, WB-14]
- **K-19** Transition: grade 1 SD and grade 7 SMP get extra attention in the programme; a grade 6 handover note goes to
  the receiving school only with parental consent. [PN-02, PG-KPAI-LAT-2025]
- **K-20** Peer programmes (Sahabat Hebat, Forum Murid, agents of change, peer counsellors, pupil first aiders): roster,
  training, attendance; peers can only press "perlu perhatian" to an adult and never see or write records about
  classmates. Peer nomination results are seen by the guru BK only. [RE-BSAN-KM17-2026, PB-01, PB-02, PB-06]
- **K-21** Sociometry uses positive choices by default; answers are seen by the guru BK only and never shown to
  pupils, a class or parents (G-05 retention). [IN-043]

### Reports and workload

- **K-22** For the kepala sekolah: sessions held, classical guidance per class, referrals, cases by status and tier
  (counts), planned vs delivered, whether classes have scheduled BK time or only empty periods, counsellor load against
  1:150. For the guru BK: rombel served (at least 5 per year unless the school has fewer than 5), journals, semester
  and annual reports from records, equivalence factors as school-editable settings. Anonymous satisfaction and
  evaluation surveys show results only above a minimum group size (5). [struktur:beban_kerja_2025, PN-14, PN-15,
  WB-05, IN-005, IN-009, IN-012, PG-GURU-BK-JUMLAH-2025]

## 4. ADM-40 Budaya sekolah aman

Replaces every TPPK feature in Kemendikdasmen schools: TPPK and Satgas ended on 9 January 2026 (Permendikdasmen
6/2026); TPPK-era cases stay readable and closable, and no TPPK role or assignment is created for new school years.
[RE-BSAN-P6-2026, RE-BSAN-SE3-2026, RE-BEBANKERJA-KM221-2025] Madrasah follow the Kemenag profile in section 7,
which keeps a school team.

- **S-01** Owner: the kepala sekolah, who designates the report receivers (*guru yang ditunjuk*) and, in SMP/MTs, the
  wakasek kesiswaan coordinator. In SD/MI the guru kelas is the main responder for their class; in SMP/MTs the guru BK
  runs psychosocial services and facilitates handling, guru wali and wali kelas contribute. [RE-BSAN-P6-2026]
- **S-02** Channels: pupils, parents and staff can report, from a phone, during or right after breaks; anonymous
  (identity not collected, no IP or device logged) or confidential (identity known to the handler only), explained in
  plain words; accessible (disability), simple for young SD pupils, with "lapor lewat orang dewasa yang kamu
  percaya". Reports go only to the head and the designated teachers. [RE-BSAN-P6-2026, RE-BSAN-KM17-2026,
  PR-lapor-sp4n, PN-07, PG-GERNAS-RANA-2026, IN-031]
- **S-03** First response within 24 hours (recommended by Kepmendikdasmen 17/2026): receipt and first-response times
  recorded, a reminder to the head before the limit, the reporter sees the status. [RE-BSAN-KM17-2026]
- **S-04** Classification: category *pelanggaran tata tertib/kode etik* (school track) or *pelanggaran peraturan
  perundang-undangan* (referral track); the official violation types and relation (guru–murid, sebaya, senior–junior,
  orang dewasa–anak, pihak luar); place (in school, outside, dormitory, online) and time (school hours, outside, school
  activity); the six key questions of Tabel 4.5 as a required Ya/Tidak checklist with notes: any "Ya" forces the
  referral track. *Perundungan daring* and *konten seksual anak* open confidential mode and show the aduankonten.id and
  SAPA 129 steps. [RE-BSAN-KM17-2026, RE-BSAN-P6-2026, PN-05, PR-aduankonten-komdigi]
- **S-05** School track: identifikasi dan klasifikasi → optional temporary separation → first psychological support
  (assign guru BK, guru wali, wali kelas or the guru kelas) → separate interviews (victim, reported person, witnesses) →
  case meeting → optional joint meeting (the victim only if ready) → written agreement signed by the school, victim and
  violator (parents for pupils) → monitoring → closure by the head. Every case has a recovery step for the victim.
  Mediation is not a default where there is a power imbalance; restorative options are disabled for sexual violence
  and serious crimes. Discipline notes follow the restitution steps, not punishment-only records. [RE-BSAN-KM17-2026,
  PN-05, WB-01, IN-027]
- **S-06** Referral track: separate the parties safely, call 110/119 if needed, report to the Pokja coordinator with
  school identity, what/where/when and roles **without pupils' names**, evidence, urgent needs and requested follow-up;
  a contact log (time, Pokja officer, follow-up); a liaison teacher (default guru BK); monthly coordination notes; the
  school keeps responsibility for the pupil's education. Escalations to KPAI or SAPA 129 are recorded with date and
  reference, not content. [RE-BSAN-KM17-2026, RE-BSAN-P6-2026, PR-sapa129, PR-kpai-pengaduan]
- **S-07** A teacher, staff member or the head can be the reported person: such a case is hidden from that person; if
  it is the head, the case bypasses the head and the app shows the Pokja contact. [RE-BSAN-P6-2026, PN-05]
- **S-08** Parents: the victim's parents may be contacted early; in referral cases the reported pupil's parents are
  contacted after consulting the Pokja. Parent meetings are recorded with outcome and next step. [RE-BSAN-KM17-2026,
  PN-07]
- **S-09** Outcomes never suspend or exclude a pupil from education. *Tidak terbukti* triggers: the allegation removed
  from records visible in pupil files, an optional written statement, academic adjustments and psychological support.
  [RE-BSAN-P6-2026, RE-BSAN-KM17-2026]
- **S-10** Pokja directory per regency (SD/SMP) and province (SMA/SMK/SLB): formed or not, decree date, contacts; until
  formed, the education office and the PPPA office. Stored in the settings table (G-14). [RE-BSAN-P6-2026,
  RE-BSAN-SE3-2026]
- **S-11** Prevention records: the school risk register (threats, vulnerabilities, capacities, actions; qualitative
  high/medium/low, no formula without a scale), hot spots by place and time slot, anonymous climate surveys at the
  start and end of the year (a rise can mean more reporting), the anti-bullying agreement as a versioned document.
  [IN-031, PN-07, PB-01, WB-04]
- **S-12** Rules: tata tertib, kode etik and SOPs with decree date, version and a yearly review reminder, written as
  positive discipline with proportional consequences; class agreements (kesepakatan kelas) drafted with pupils with a
  review date. Device-rule breaches (SE 18/2026; in madrasah SE Sekjen Kemenag 19/2026) are rule matters, with
  per-pupil exceptions (disability, medical, transport) of restricted visibility. The Satuan Pendidikan Ramah Anak
  guideline (KemenPPPA 2021) is good practice for tata tertib wording and the complaint flow, not a binding rule; no
  SRA profile per school (F-051). [RE-BSAN-KM17-2026, RE-BSAN-P6-2026, RE-GAWAI-SE18-2026,
  RE-KEMENAG-SE-SEKJEN-19-2026, PG-KEMENPPPA-SRA-2021]
- **S-13** Points (ADM-16) stay a rules matter: a configurable catalogue per school, an append-only ledger (entries
  reversed with reason and author, never deleted), thresholds that **propose** an action (teguran, pembinaan BK, SP,
  panggilan orang tua) for a person to decide, letters as drafts for review; pupils see their own points and the
  rulebook. A BK conversation is never listed as a sanction and counselling notes never feed points. Points are off by
  default in SD/MI. [PR-a-poin, PR-aj-bk, PR-ah-bkpoin, F-047 FS-26]
- **S-14** Work queue for the head and handlers: overdue and no-progress cases (*lewat tenggat*, *perlu tindak
  lanjut*), response times; indicators are reports received, time to first response, cases closed with a recovery
  step and repeat incidents, not a single percentage. [PR-riliv, PN-07, WB-01]
- **S-15** Annual M&E report from the head to the Pokja through the education office: detection activities, rules and
  SOPs, education, roles, parent involvement, counts by category, track, status and recovery support, without names;
  the school may record its Rapor Pendidikan D.4 categories by hand and link its plans to weak indicators.
  [RE-BSAN-P6-2026, RE-BSAN-KM17-2026, PG-RAPOR-PENDIDIKAN-IKLIM-KEAMANAN]

## 5. ADM-41 Pendampingan guru wali

- **W-01** Only for SMP/MTs and up; hidden in SD/MI. MTs: on by default, as in SMP (M-06). [RE-BEBANKERJA-KM221-2025,
  RE-KEMENAG-KMA736-2026]
- **W-02** Each pupil has one guru wali from enrolment to completion (the assignment outlives classes and school years);
  suggested group size = pupils / (subject teachers + guru BK), excluding the head; the head appoints by decree.
  [struktur:guru_wali, RE-BEBANKERJA-KM221-2025]
- **W-03** Mentoring notes (akademik, keterampilan, karakter), coaching notes with an agreed small step and a follow-up
  date, a yearly *rencana pendampingan* and *laporan pendampingan* (strategy, academic development, skills, attitude per
  pupil), exportable as workload evidence (2 JP a week), recorded apart from BK counselling and teaching load.
  [RE-BEBANKERJA-KM221-2025, PN-13, WB-05, WB-06]
- **W-04** An early-warning view per pupil for the guru wali and wali kelas: grade trend, unexplained absences, points,
  teacher observations, shown as *perlu perhatian* with editable thresholds; one step to refer to the guru BK (K-08); the
  guru wali sees what the guru BK shares back, never counselling notes. [WB-06, PR-ai-bk, PN-13, RE-BEBANKERJA-KM221-2025]

## 6. Instruments (F-048)

- **I-01** Apps build only openly published government instruments: the SKKPD lists for SD and SMP (IN-001, IN-002,
  as printed, SD for MI and SMP for MTs), the official formats of the 2016 guides (IN-004 … IN-013), and the tools of the
  7 Jurus BK Hebat modules (IN-020 … IN-031, with the source errors kept in the data and corrected display labels).
- **I-02** Arumi Studios writes its own need-assessment questionnaire (*angket kebutuhan*) in Indonesian, by the four
  bidang and the SKKPD aspects, separate for SD (read aloud or parent-assisted for the lower grades) and SMP, piloted and
  then calibrated (item analysis, reliability) before it is used for decisions. It is the content set
  `angket-kebutuhan-bk` (F-049: three versions, need statements, a safety block only in named mode; status `uji-coba`);
  nothing is copied from AUM, DCM or other owned instruments.
- **I-03** Copyrighted instruments (AUM, DCM, ITP/ATP, SDQ, CDI 2, SCARED, PSC) are not built. A school with the right to
  use one may import its own item bank with a *sumber dan izin* field, or record results as an uploaded external report
  (instrument, version, source, date, consent), never re-scored. [IN-040, IN-042, IN-044, IN-047, IN-048, PN-12]
- **I-04** External tests and apps (MI-Web, Karir Inklusi, AkuPintar, MBTI-style quizzes) receive no pupil data from the
  app; the guru BK may record a result summary the parent agrees to share. [IN-029, PR-akupintar, PR-potensiku]

## 7. Madrasah (MI/MTs) (F-048, F-050, F-051)

Madrasah use the **Kemenag profile** (R-03): Kemenag did not adopt Permendikdasmen 6/2026; after it took effect,
KMA 736/2026 and KMA 943/2026 still credit a violence prevention and handling team in every madrasah, PMA 73/2022 and
its handling guideline KMA 83/2023 set the sexual-violence procedure, and complaints escalate to Kemenag's own Satgas
Anti Kekerasan through AMAN. Since R-23b (2026-11-30) every Kemenag text here is read from the official JDIH Kemenag
copy; the official KMA 736/943 match the scans used before.

- **M-01** ADM-21 in MI/MTs follows the same rules as good practice: Permendikbud 111/2014 covers MI and MTs. The guru
  BK workload is counted in rombel, not pupils: at least 3 rombel per year in one or more madrasah, and at least 2
  rombel per semester when the guru BK holds other additional duties. Assignments may span several madrasah.
  [RE-KEMENAG-KMA736-2026, RE-KEMENAG-KMA943-2026]
- **M-02** ADM-40 in MI/MTs keeps a school team, *tim pencegahan dan penanganan kekerasan*, with the roles koordinator,
  anggota and *satuan tugas perlindungan*, appointed by the kepala madrasah's SK per school year (at least one school
  year) and sized by pupil numbers: MI 3 (0–200), 4 (200–500), 5 (500–1000), 6 (over 1000); MTs 3 (0–50), 4 (50–200),
  5 (200–500), 6 (500–1000), 7 (over 1000). The app warns when the team is smaller than the table and shows the jtm
  credit (koordinator 2, anggota 1, satgas perlindungan 1) for the teacher's SKMT. The kepala madrasah stays the owner;
  the team takes the place of the designated teachers and the wakasek coordinator of S-01. The TPPK closing rule of
  section 4 does not apply to madrasah. The team also joins monitoring of the madrasah's device policy (SE Sekjen
  19/2026 E.1.l names it "Satgas Tim Pencegahan dan Penanganan Kekerasan (TPPK)"). [RE-KEMENAG-KMA736-2026,
  RE-KEMENAG-KMA943-2026, RE-KEMENAG-SE-SEKJEN-19-2026]
- **M-03** Sexual violence in a madrasah follows PMA 73/2022 and its handling guideline KMA 83/2023 (pelaporan,
  pelindungan, pendampingan, penindakan, pemulihan). The madrasah may designate a receiver, an officer or its
  violence prevention team (M-02) as the KMA 83 *petugas atau unit*, which receives and records the report and passes
  it to the kepala and wakil kepala madrasah; with no receiver set, the report goes straight to the kepala madrasah.
  Reports come in person or electronically through the madrasah's official channel (M-05), orally or in writing,
  directly or not, with at least reporter, victim, reported person, form (the 16 forms of PMA 73 Pasal 5(2) as a pick
  list), time and place, identities confidential by default. The head clarifies (separately or jointly) within 1×24
  hours of receipt, a legal deadline of PMA 73, not a recommendation; the clarification ends in a *Berita Acara
  Klarifikasi* (happened or not) signed by the head, the reporter and the reported person. When confirmed, a report to
  the police is a required step. When the head is the reported person, the report goes to the penyelenggara (yayasan),
  the Kankemenag or the Kanwil instead. Case steps: protection (confidentiality, continued schooling or work, also for a
  child perpetrator), *pendampingan* (counselling by the guru BK, the guru pendidikan agama or an external Pendamping,
  health, legal aid, rehabilitation), temporary suspension only for persons over 18, and recovery (physical, mental,
  spiritual, social); when the madrasah lacks the means it works with the police, KPAI, LPSK or UPTD PPA. The
  prevention-and-handling report goes up Kankemenag → Kanwil → Ditjen Pendis without personal data, coordinated by the
  ministry's Satgas Pencegahan dan Penanganan Kekerasan Seksual. [RE-KEMENAG-PMA73-2022, RE-KEMENAG-KMA83-2023,
  RE-KEMENAG-PERLINDUNGAN-MADRASAH]
- **M-04** Other violence in a madrasah (bullying, physical, psychological, online): no Kemenag regulation was found, so
  the team uses the ADM-40 school track (S-04, S-05, S-07 to S-09) as good practice, with the same 24-hour first
  response. Where Kemendikdasmen schools refer to the regional Pokja (S-06, S-10, S-15), madrasah escalate to the
  Satgas Anti Kekerasan of the Kankemenag or Kanwil through AMAN; breaches of law still go to the police or UPTD PPA.
  Madrasah screens keep a visible note that these steps are practice adopted from a Kemendikdasmen regulation; the
  complaint flow page shows the process, the team and its network, as the SRA guideline recommends (S-12).
  [RE-KEMENAG-PERLINDUNGAN-MADRASAH, PG-KEMENAG-AMAN-2026, RE-BSAN-KM17-2026, PG-KEMENPPPA-SRA-2021]
- **M-05** The app's report form is the madrasah's official complaint channel (*saluran pengaduan resmi*, KMA 83/2023)
  and always collects the report itself. Help pages add Kemenag's complaint channel AMAN (aman.kemenag.go.id) next to
  SAPA 129 as external channels and as the escalation route; there is no option to hand reports to AMAN instead (F-051).
  [PR-aman-kemenag, PG-KEMENAG-AMAN-2026, RE-KEMENAG-KMA83-2023]
- **M-06** Guru wali (ADM-41) is on by default in MTs, as in SMP (KMA 736/2026: guru wali for MTs/MA/MAK, 2 jtm); MI
  has none. [RE-KEMENAG-KMA736-2026, RE-KEMENAG-KMA943-2026]
- **M-07** Madrasah may enable optional Islamic guidance content and add the guru PAI as a case collaborator; religious
  practice records (hafalan, ibadah) are a separate module from points, never scored as discipline.
  [PN-10, PN-17, PR-sikawan-mtsn1lumajang]
- **M-08** Madrasah screens use Kemenag's words: *murid*, *kepala madrasah*, *Matamuda* (the orientation week, replacing
  MATSAMA) instead of MPLS. [PG-KEMENAG-MATAMUDA-2026, RE-KEMENAG-KMA736-2026]
- **M-09** The official KMA 736/943 and KMA 83/2023 were read in R-23b (F-051). This section is revised again when a
  Madrasah Ramah Anak juknis, a Kemenag BK guideline or a decree on the Satgas Anti Kekerasan is found (none on JDIH
  Kemenag on 2026-11-30).

## 8. Not rules

The research notes stay evidence: prevalence figures, prices, vendor features and every low-confidence item
(`confidence: low` in the data) are background only. Rules here change when: Permendikbud 111/2014 is replaced (rebuild
`struktur-layanan.json`), Kemenag publishes a BK or safety rule, a Madrasah Ramah Anak juknis or a Satgas decree (section 7), the Ministry publishes its talent
instrument (K-17), or a Pokja practice shows a rule does not work.
