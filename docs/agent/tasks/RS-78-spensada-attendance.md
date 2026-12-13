# RS-78 — Spensada attendance adaptation

- **Phase:** R (side task)
- **Status:** done
- **Tier:** medium (D-542): docs and decisions only; each build task sets its own tier
- **Owner:** rs/rs-78-spensada-adaptation
- **Agents and skills:** orchestrator (main session); `Explore` / `general-purpose` sub-agents for the pack reading and the mapping, `qa` for the review; skills `sigrak-session`, `sigrak-interview`
- **Approver:** owner (product, scope, release, D-541)
- **Approving PR:** #133
- **Depends on:** — (uses D-557…D-567 from RS-71 part a)
- **Can run in parallel with:** RS-71 part b, RS-72…RS-77 (that series uses D-568…D-599 and RS-79…RS-89; this task uses D-600 and up and RS-90 and up)
- **Context budget:** large (D-556), kept under 300K by giving all pack reading to sub-agents that return conclusions only; hand-off at about 200K (*Next session* below)

## Goal

Spensada is the owner's daily student attendance app for one SMP (QR scan at gate stations, leave and sick requests, recaps, WhatsApp notices). Adapt it into SIGRAK: map every concept and feature against SIGRAK, settle every conflict, decision, assumption and open question with the owner, and turn the result into SIGRAK decisions and ordered build tasks. No code changes in this task.

## Read first

- `docs/agent/CONTEXT.md`
- `docs/sources/spensada/README.md`, `01-domain-concepts.md`, `05-decisions-and-open-questions.md`, `02-features.md` (by sub-agents only), `06-mapping-template.md`
- `docs/agent/decisions/product.md`: D-339 (roles), D-522, D-523 (attendance by level), D-554 (pupil accounts), D-557…D-567 (configuration first)
- `docs/agent/decisions/domain.md`: D-456 (layer model)

Rules: `docs/sources/spensada/` stays as received; `reference/` is evidence only and is never copied into code.

## Output

- `docs/drafts/spensada-mapping.md`: the filled worksheet (EXISTS / EXTEND / NEW / CONFLICT / DROP)
- `D-600…` entries in `docs/agent/decisions/<area>.md`, counts in `DECISIONS.md`
- The interview table below
- Build tasks `RS-90…` in `BACKLOG.md`, in the pack's order adapted to SIGRAK
- `.github/gitleaks.toml`: allow the two made-up CSRF tokens in the owner's pack (one path, two exact values), so the secret scan passes

## Parts

1. **Mapping** — sub-agents read the pack and SIGRAK's docs and decisions and fill the worksheet; they return the conflicts and open points only.
2. **Interview** — `sigrak-interview` rounds until nothing is open: every CONFLICT, every Spensada decision that does not fit SIGRAK, every assumption and open question, scope and release placement, school rules that become settings (D-557).
3. **Record** — decisions, interview table, build tasks.
4. **Review** — `qa` (medium tier), CI green, merge `origin/main`; the owner merges.

## Done when

- [x] `docs/drafts/spensada-mapping.md` complete, every row with a fit
- [x] Every conflict and open point answered by the owner and recorded as a decision
- [x] Build tasks in `BACKLOG.md`
- [x] `qa` review in the PR body, CI green

## Interview answers

| Round | Question | Answer | Decision |
|---|---|---|---|
| R1 | Where Spensada lives | Kehadiran module in SIGRAK for every school, SMPN 1 Dawe first; separate app not continued | D-600 |
| R1 | When | First R5 slice after the configuration tasks, before RS-62 and P5-04 | D-600 |
| R1 | Source of the daily status | School setting; gate scan by default when QR is on | D-601 |
| R1 | Statuses | Six statuses; Alpa shown as "Tanpa keterangan", renamable | D-601 |
| R2 | Guru piket and wakil kepala | New school roles from the Profil Jenjang, powers adjustable; pupils' "piket" stays separate | D-610, D-348 |
| R2 | Gate devices | Pairing code confirmed on a staff phone, scan-only, revocable, lifetime as a setting | D-605 |
| R2 | Cards | Per school: signed QR by default, old NISN cards in a transition, blocking in both | D-606, D-522 |
| R2 | Pupil accounts | None at first, staff enter leave; requests after RS-67 with a username that is not the NISN | D-607 |
| R3 | WhatsApp | wa.me first; gateway later as a panel integration, per school, with parents' consent | D-608, D-215 |
| R3 | School days | Layered calendar plus grade and class holidays and the weekly gate pattern, per grade | D-602 |
| R3 | Exam and event days | Attendance days; an event may be "Tidak wajib hadir"; D-259 unchanged | D-602 |
| R3 | Corrections | School setting; reason only by default, principal approval optional | D-604 |
| R4 | Percentage formula | School setting | D-603, D-303 |
| R4 | Face and per-lesson attendance | Face is a gate scan method; per lesson stays separate and only marks "Perlu diperiksa" | D-601, D-029 |
| R4 | Emergency mode | As in Spensada, per-class ticking, offline like Di Kelas | D-604 |
| R4 | Public page | In the app only; school totals later behind a switch | D-609 |
| R5 | Default formula | Sick and leave do not lower the percentage | D-603 |
| R5 | Pupil photos | Behind a switch, stored in Indonesia, temporary encrypted device cache, deleted on leaving, separate from face data | D-613 |
| R5 | Pupil import | SIGRAK Excel import that adds and updates; Dapodik later | D-614 |
| R5 | Migration from the Spensada app | Not needed; start fresh | D-600 |
| R6 | Release scope | All of R1–R3 at once | D-600 |
| R6 | Leave attachments | School-set access, strict default, every opening logged | D-607 |
| R6 | Staff accounts | Email invitation, WhatsApp invitation link and username with password, all available | D-611, D-182 |
| R6 | Today's schedule change | At once with a reason, logged, principal notified | D-602 |
| R7 | Scope check | Everything in the first release except the WhatsApp gateway and the public page | D-600 |
| R7 | Who picks the account method | School setting of allowed methods (default all three), operator picks per account, initial password changed at first sign-in | D-611 |
| R7 | Username sign-in scope | Every school role, principal and operator included | D-611, D-010 |
| R8 | Sessions | School staff 8 hours idle, at most 7 days; console 60 minutes | D-612 |
| R8 | Pupil leaving | D-304 draft with an effective date and recount; new reason "Salah input" | D-614, D-304 |
| R8 | Wali kelas history | School setting, default only while the pupil is in their class | D-614 |
| R8 | PRIMA brand | Dropped; the school uploads its own logo | D-600 |
| R9 | Custom pupil columns | School adds text, number, date and choice columns; sensitive data stays built-in; Tim SIGRAK sets the switch and a limit, per school if needed | D-614 |
| R9 | Plan | Gate attendance in the base plan; photos, flyer, gateway may be add-ons; changeable from the console | D-600 |
| R9 | RS-47 | Daily and QR attendance move to RS-90…; RS-47 keeps per lesson, face, poin and BK | D-601 |
| R9 | Pilot | Part of the 90-day Kudus pilot; full use after it passes; no paper record in parallel | D-600 |
| R10 | Custom columns default | On, at most 5 | D-614 |
| R10 | Default powers of the new roles | The pack's permission matrix | D-610 |
| R10 | Passwords | Minimum length set by Pemilik (default 8) and a common-password check; no letters-and-digits rule | D-612, D-183 |

## Result

- Mapping: `docs/drafts/spensada-mapping.md` (EXISTS 7, EXTEND 28, NEW 34, CONFLICT 15, DROP 0).
- Ten interview rounds; every conflict and open point answered. Decisions D-600…D-614; rewritten in place: D-010, D-016, D-029, D-182, D-183, D-215, D-303, D-304, D-322, D-348, D-522.
- Settled by SIGRAK rules without asking: CSV with `;` (D-103), file names (D-107), the semester gap as a calendar holiday (D-380), the pack's thresholds as school settings with its values as defaults (D-557).
- Build tasks RS-90…RS-100 in `BACKLOG.md`; RS-47 keeps per-lesson attendance only; the pilot note is on RS-66.
- Design gaps left for RS-90: dated enrolments, the scan table's unique key with partitioning (D-520), grades 7–9 (RS-45), the Jawa Tengah SMP/MTs calendar data (RS-93).
