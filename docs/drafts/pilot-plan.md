# School pilot plan — 90 days in Kudus (RS-66)

- **Status:** draft (RS-66), for the owner's review
- **Decisions:** D-552 (this plan), D-600 (Kehadiran harian at SMPN 1 Dawe), D-018 and D-520 (Kudus is the pilot; SD/MI and SMP/MTs), D-532 (evidence statuses), D-531 (what principal and pengawas see), D-498 (early access), D-459 (region-neutral public site), D-523, D-601…D-616 (attendance), D-537, D-179, D-553 (checks at pilot schools), D-439, D-449 (feedback), D-444 (legal offline), D-550 (no competitor names)
- **Sources:** [`Konteks_SIGRAK_untuk_Agen.md`](../sources/Konteks_SIGRAK_untuk_Agen.md) (pilot, V-01, evidence pilot, attendance pilot, acceptance scripts), [`research-pack-adoption.md`](research-pack-adoption.md), [`alur-sigrak.md`](alur-sigrak.md) §5 (stage 5)
- **Scope rule:** this plan tests features that decisions already settle. It adds no feature. Targets marked *proposed* come from the research and stay proposals until the owner records them in one `D-…` (open question 1).

## 1. What the pilot must show

SIGRAK's claim is that one piece of work moves across roles without being typed again (`alur-sigrak.md` §1). The pilot measures that flow, not a single generator. It answers four questions:

1. Does active time across roles go down, compared with the school's current way (Word, spreadsheets, paper archive, WhatsApp)?
2. Does at least one re-entry of the same data disappear at each school?
3. Is the data right: absent is never zero, team results never become individual evidence, attendance matches what was observed?
4. Do teachers and leaders reuse the results a week or two later?

Interest in adopting or paying is not proven by the pilot. It is tested separately (source: "Kesediaan membeli diuji terpisah"; "Minat bukan bukti").

## 2. Sites

Four schools in Kudus, one per type (D-018, D-520). The research named 1 SD and 1 MI; D-520 adds SMP/MTs. Four sites also match the research target "≥3 of 4 schools".

| Code | Type | School | Main strands |
|---|---|---|---|
| S1 | SD | to be chosen (open question 2) | Three pilot jobs; evidence pilot (if the class II site, open question 5) |
| S2 | MI | to be chosen (open question 2) | Three pilot jobs; Kurikulum Madrasah label; RDM export check |
| S3 | SMP | SMPN 1 Dawe (D-600) | Kehadiran harian, used fully with no paper record once the trial passes; three pilot jobs |
| S4 | MTs | to be chosen (open question 2) | Three pilot jobs; Kemenag line (D-456) |

Per site the pilot needs a principal who agrees in writing, an operator, at least two teachers, and (where a pengawas joins) one pengawas whose sekolah binaan Tim SIGRAK approved (D-309, D-531). SMPN 1 Dawe also needs a guru piket (D-610) and its gate devices (D-605).

Reports use the codes S1–S4. Only SMPN 1 Dawe is named, because D-600 names it.

## 3. What is tested

| Strand | Content | Source |
|---|---|---|
| Job 1 | Prepare one meeting, teach it, fill the journal on the phone | Research "tiga pekerjaan pilot" |
| Job 2 | Mark one test until the file is ready for e-Rapor SD or RDM | Same |
| Job 3 | Hand over a class when a teacher is absent | Same; waits for the design of RS-65 (D-552) |
| Supervision flow | Class notes → supervision → follow-up → pengawas view | Same; D-531, D-533 |
| Kehadiran harian | SMPN 1 Dawe gate attendance (§8) | D-600 |
| Evidence pilot | One class II with two comparable individual checks (§9) | Research; D-532 |
| V-01 | Lesson-preparation interview (§10) | Research; D-552 |
| Acceptance scripts | Fictional test runs (§11) | Research |
| Side checks | IFP unit, STEM pilot status, rapor formats, MI calendar (§12) | D-179, D-553, D-537 |

Pilot schools join production as early-access schools (D-498): the operator registers the school and invites its teachers.

## 4. Timeline

Day 1 is the first school day after every site has signed in and its pupils and classes are imported (D-614). The pilot window comes after the R5 slices it needs (stage 5 in `alur-sigrak.md` §5); the start date is open question 3.

| Phase | Days | What happens |
|---|---|---|
| 0 · Preparation | before day 1 | Agreements signed (§14); STEM status asked (D-537); IFP unit version read (D-179); accounts, classes and pupils set up; gate devices paired at SMPN 1 Dawe; V-01 interview held (§10); baseline sheets ready |
| 1 · Baseline | 1–14 | Observe the current way in 1–2 classes per site: active time, waiting, tool switches, re-entry, print cost. At SMPN 1 Dawe, week 1 observes the old gate and homeroom routine (arrivals per 5 minutes, corrections); gate scans go live in week 2 |
| 2 · First use | 15–42 | Jobs 1 and 2 at every site; the attendance trial finishes by week 4 at SMPN 1 Dawe and, once passed, paper stops (§8); the evidence pilot runs its first check; acceptance scripts 1 and 2 |
| 3 · Steady use | 43–84 | Normal use; the evidence re-check 7–14 days after the first; job 3 once RS-65 is built; supervision flow with principal and pengawas; reuse checks 1–2 weeks after each observed session |
| 4 · Close | 85–90 | Final measures, exit test (§13), report, decision in the Forum Masalah→Solusi (D-439) |

Feedback during all phases goes through the D-439 channels; field notes are stored as `problems.source = field_note` (R2-07). No separate click test or presentation is held (D-449).

## 5. Measures per role

Core measures for every role, from the research:

- **active time:** working, searching, checking
- **waiting time:** signal, other people, processing
- **tool switches** for the same task
- **re-entry** of data that already exists, by kind
- **help and review** needed, with the reason
- **done and accepted** as two separate states ("acceptance not yet checked")

Each measure is taken per task until the result is accepted by the person who receives it, both in the baseline (current way) and with SIGRAK.

| Role | Task measured | Extra measure |
|---|---|---|
| Guru kelas / guru mapel | Topic received → ready to teach → taught → journal filled | Time to ready; plans carried out; warnings found helpful, wrong or ignored; whether the phone is opened in class |
| Guru (marking) | Test marked → scores ready → file handed to the operator | Score differences against manual marking; empty scores turned into zero by mistake |
| Wali kelas | Daily record (schools without gate stations, D-601); recap checked | Unmarked days ("Belum diisi") |
| Guru piket (S3) | Late arrivals, pupils without a card, corrections (D-604) | Pupils on the alternative path |
| Operator | Import, rapor export, attendance recap and export | Rejected rows; rapor format version |
| Kepala sekolah / madrasah | Supervision: evidence read, follow-up set | Leader use of evidence |
| Pengawas | Sekolah binaan view, follow-up completed | Follow-ups closed |
| Bendahara | Cost of attendance devices and cards | Can work out year 1 and three-year cost |

Measurement in the app needs the measurement events of RS-51 (follow-up 2). Until they exist, observers time tasks by hand with the field note sheet.

## 6. Thresholds that unlock claims

A claim enters the public copy only after its threshold is met at the pilot (`alur-sigrak.md` §5). All thresholds are *proposed* (research, "perlu validasi") until open question 1 is settled.

| Claim area | Proposed threshold | Comparator |
|---|---|---|
| Less re-entry | ≥3 of 4 schools remove at least one re-entry of the same data | Baseline of the same school |
| Less time across roles | Median active time across roles down 30%, with no more revisions | Baseline (Word, spreadsheet, paper archive) |
| Attendance saves time | Active time of teachers, guru piket and operator down ≥20% until the recap is checked | Baseline weeks |
| Attendance is correct | Results match observation and every conflict can be traced | Observer's record |
| Learning evidence | ≥80% of present pupils have individual evidence; median recording time ≤5 minutes; 0 team results copied as individual evidence | §9 |
| Rapor compatibility | Claimed only for the e-Rapor SD and RDM versions that passed script 2 | Manual marking |

Rules for every claim:

- An effectiveness claim needs a comparator; a before-and-after figure without one is not used (research: the 40%→92% example "tidak boleh dijanjikan").
- The present-pupil target counts present pupils only. It is a different figure from evidence coverage, which counts all target pupils ("18/24 punya bukti, 3 absen, 3 hadir tanpa bukti").
- Public copy stays region-neutral: Kudus is not named as the pilot (D-459). Pilot schools are not named without consent (open question 9).
- Comparators are described as the school's current way or as neutral labels; no competitor is named (D-550).
- Interest is not proof; an agreed trial date or a confirmed purchase is.

## 7. Supervision flow

The principal and pengawas see per-teacher figures (plans carried out, journal and evidence coverage) and plan-change records; every opening is logged (D-531). Supervision starts from evidence and coaching; Berkas Administrasi fills itself (D-533). The pilot measures whether a follow-up set by the principal is closed and seen by the pengawas, and the time it takes. Pengawas see no pupil-level data; groups under 5 show "<5" (D-437).

## 8. Kehadiran harian at SMPN 1 Dawe

The school starts fresh in SIGRAK; data from the separate Spensada app is not migrated (D-600). The first release's scope applies: gate stations and QR, all of the pack's R1–R3, except the WhatsApp gateway (messages go through `wa.me` links, D-608) and the public page (D-609).

Set-up at the school:

- **Cards:** the school's existing NISN cards during the transition, or new signed QR cards (D-606); the choice is the school's.
- **Daily status source:** the gate scan (D-601).
- **Percentage:** the school's formula; default leaves sakit and izin out (D-603).
- **Roles:** guru piket and wakil kepala (D-610).
- **Fallback:** emergency mode with per-class ticking that works offline (D-604). This is the fallback, not paper.
- **Face attendance:** off for the pilot unless the DPIA and parental consent of D-523 are done (open question 7).
- **Pupil photos:** behind a switch (D-613); off unless the school asks.

Trial (weeks 1–4 of the strand):

1. Week 1: observe the old routine (time per role, arrivals per 5 minutes, corrections, print cost).
2. Weeks 2–4: gate scans live. Test a lost card, a double scan, a network drop, a late arrival, leave corrected after it was sent, and a blocked card scanned offline (D-606).
3. Measure median and P95 waiting time at the gate, rescans, and the number of pupils on the alternative path.

Pass criteria (*proposed*, research): active time of guru piket, wali kelas and operator down ≥20% until the recap is checked; results match observation; every conflict traceable; the operator exports the recap and runs one pupil move or exit cycle.

Once the trial passes, the school uses Kehadiran harian fully, with no paper record in parallel (D-600). Whether a paper record runs during the trial is open question 6.

## 9. Evidence pilot

One class II at an SD or MI site.

1. The teacher calibrates the rubric with the observer first: the statuses Mandiri, Dengan bantuan, Perlu penguatan and Belum teramati, with absen apart (D-532).
2. Two comparable individual checks: same TP, indicator, difficulty and rubric.
3. A re-check 7–14 days later.
4. Game and team scores stay session summaries and never count as evidence (D-532).

Targets (*proposed*): ≥80% of present pupils with individual evidence; median ≤5 minutes to record; 0 team results copied as individual evidence. Empty is never zero, also in exports.

## 10. V-01 lesson-preparation interview

V-01 tests the owner's unmeasured hypothesis: teachers get stuck choosing goals, strategy, order, materials and practice; materials are spread across paper and several apps; teachers want ready activities they can change and class notes that show the next step.

- **Who:** one teacher and one topic the teacher taught recently. The instrument is ready in the research archive; the role is set.
- **When:** phase 0, before day 1, so its findings shape the job 1 observation.
- **Questions:** the first step on receiving a topic; the longest step and what it causes; what the teacher uses; how they know pupils understood; how they use the result after the lesson.
- **Done when:** the sequence from topic received to material used is recorded, with tools, sticking points, an anonymous output, and the teacher's correction of the summary.

Notes are anonymous and kept outside Git (§14).

## 11. Acceptance scripts

Run with fictional data at each site (research "uji penerimaan pilot"):

1. **Curriculum:** 2 teachers use ready templates, 2 use their own version, then swap. Measure preparation, marking and teaching minutes and helpful warnings.
2. **Marking to rapor:** a fictional test with a revised key, double or unclear marks, an essay, 1 absent and 1 make-up pupil, against manual marking. Test e-Rapor SD and RDM separately. Record version, time, score differences, empty scores turned into zero, rejected rows. Script 2 needs absent and make-up states for scores (follow-up 3).
3. **Handover:** an absent teacher on a school event day changes the timetable; plain message against structured handover. Measure time to confirm, material, teaching, note back. Runs only after RS-65 is built.

The research's family script (invitations, permissions, fees) is not run: those features are later candidates under D-555 (D-552).

## 12. Side checks at pilot schools

- **STEM:** ask the Kudus education office whether the pilot schools are STEM pilot schools, so measures are not mixed (D-537).
- **IFP unit:** read the Android and WebView versions on a real Kemendikdasmen unit (D-179); test Excalidraw on it before it is installed (D-553).
- **Rapor formats:** versions, columns and acceptance of e-Rapor SD and RDM at the pilot schools.
- **Calendar:** validate the Kudus MI calendar (research "perlu validasi").
- **Menu name:** whether "Rencana" clashes with RPM in teachers' minds (`alur-sigrak.md` §7).
- **Phone in class:** whether teachers open the phone while teaching; if not, keep the flow short and the print version first (D-534).

## 13. Stop and exit rules

Stop a strand at once, and tell the school, when:

- pupil or teacher data is seen by someone outside the access rules, or leaks; the breach is handled under UU PDP (notice within 3×24 hours, UU 27/2022 Ps 46; legal steps offline, D-444)
- absent is turned into zero, or a team result into individual evidence, in a file that left the school
- attendance results do not match observation and the cause cannot be traced

At SMPN 1 Dawe, a gate failure is handled by emergency mode (D-604), not by stopping. Other stop rules (for example a school's time going up) are open question 8.

At the end of the pilot, per strand (research "pascapilot"):

- continue what is reused and saves time for every role
- simplify where the work moves to the operator or to parents
- turn a school-specific practice into an optional template

Exit test: the operator exports the school's data and runs one move or exit cycle (research criterion). A school that leaves keeps its export; its account then follows the normal plan rules (D-157, D-498). The decision on each strand is taken in the Forum Masalah→Solusi (D-439).

## 14. Data and privacy

- **Real data stays in production:** pilot schools work on production with their own data (D-498); files and backups stay in Indonesia (D-484). Staging and tests use synthetic data only (D-497); acceptance scripts use fictional pupils and tests.
- **UU PDP:** children's data and biometric data are specific personal data (UU 27/2022 Ps 4). Teacher figures seen by principal and pengawas are personal data; the privacy policy and school agreement name this processing (D-531, RS-54). Agreements, the DPIA for face attendance (D-523) and the data-processing terms are handled offline by the developer (D-444).
- **Access:** BK notes stay out of supervision and AI (D-522); leave attachments open only to the roles the school sets, and every opening is logged (D-607); parent numbers are masked (D-608).
- **AI:** no pupil personal data in any AI prompt (D-347).
- **Research records:** field notes, timings and V-01 notes hold no names of pupils, teachers or staff; they are anonymous and kept outside Git (research rule). Pilot reports in the repository hold codes and aggregates only, with counts under 5 shown as "<5" (D-437).
- **Retention:** raw gate scans follow D-616 (two school years by default).

## Open questions

Owner choices not settled by a decision. Each has a recommended option.

1. **Thresholds as a decision.** Adopt the proposed targets in §6, §8 and §9 as one `D-…`? *Recommended:* yes, as written, with the values as console settings (D-557) so they can change after the baseline.
2. **Sites S1, S2, S4.** Which SD, MI and MTs in Kudus, and is an MTs included? *Recommended:* one each, with an MTs, so all four Profil Jenjang lines are tested and the "≥3 of 4 schools" target has four schools.
3. **Start date and readiness.** When does day 1 fall? *Recommended:* the first school day after Kehadiran harian (RS-90…RS-100) and the slices for jobs 1 and 2 are on production; job 3 and the supervision flow join in phase 3.
4. **Kehadiran start.** Kehadiran is the first R5 slice (D-600), likely ready before the other jobs. *Recommended:* SMPN 1 Dawe starts its attendance strand as soon as the slice is live and its results count in the pilot report, rather than waiting for day 1.
5. **Evidence pilot site.** SD or MI for the class II? *Recommended:* the MI, since S1 and S2 then share the load and the MI line gets evidence data.
6. **Paper during the attendance trial.** Does the school keep its paper record during the 2–4 trial weeks? *Recommended:* yes, during the trial only, as the comparator; it stops the day the trial passes (D-600).
7. **Face attendance in the pilot.** *Recommended:* off for the pilot; QR or NISN cards only. Switch on later only after the DPIA and parental consent (D-523).
8. **Further stop rules.** Should a strand also stop when a role's time goes up, for example more than 20% over the baseline after phase 2? *Recommended:* yes, review it in the Forum and simplify or pause the strand.
9. **Naming in public copy.** May pilot schools or teachers be named or quoted in marketing? *Recommended:* only with the school's written consent; Kudus stays unnamed (D-459).
10. **Access cost during the pilot.** Early access is free for one month (D-498). *Recommended:* Tim SIGRAK extends the free period to cover the 90 days for pilot schools and their teachers (D-498 allows extension); willingness to pay is tested separately afterwards.
11. **Who observes.** Who times tasks and writes field notes (Tim Lapangan, Tim Kurikulum & Riset, D-439)? *Recommended:* Tim Kurikulum & Riset (Peneliti) leads; Tim Lapangan supports at the sites.

## Follow-ups

Changes other docs need. Not made in this task.

1. **Decision:** record the thresholds of open question 1 in `docs/agent/decisions/product.md` (one `D-…` for evidence coverage and the present-pupil target, as `research-pack-adoption.md` asks).
2. **RS-51:** add measurement events (time to ready, re-entry, tool switches, evidence coverage, leader use, operator time), so pilot measures come from the app.
3. **P5-08, RS-60:** absent and make-up states for scores, so empty never becomes 0 (acceptance script 2).
4. **RS-65:** the handover design is a prerequisite for job 3 and script 3.
5. **RS-47 / RS-90…RS-100:** acceptance includes the exit test (export plus one move or exit cycle) and the trial cases in §8.
6. **`docs/drafts/alur-sigrak.md` §5:** stage 5 should link this plan and add operator time and the SMP/MTs sites.
7. **`docs/drafts/research-pack-adoption.md`:** mark the rows "evidence pilot", "V-01", "90-day school pilot" as carried by this plan.
8. **`BACKLOG.md`:** a task to run the pilot (phases 0–4), and one to report and decide at the close.
9. **RS-54:** the school agreement for pilot schools names per-teacher visibility and the pilot's measurement.
