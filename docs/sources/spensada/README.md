# Spensada handoff pack

This pack hands over everything Spensada is meant to do (goals, concepts,
rules and features) to another repository that already has a fuller
school-ecosystem concept and its **own tech stack and design system**. It
says **what** to build and **why**, without tying any of it to Spensada's
stack. The detailed source of truth is the original spec in `docs/`
(Indonesian), which is included; every statement in this pack cites the
`docs/` ID it comes from.

**The package is self-contained.** Everything a reader needs is in this
folder: the pack, the full spec, the project notes it cites, a read-only
snapshot of the code and tests already built, and the school's logo files.
Nobody needs access to the Spensada repository.

Written 2026-12, from Spensada `main` after FASE-03 L03-04 (see `04-implementation-status.md`).

## 1. Spensada in one page

**What it is.** A daily student attendance system for one Indonesian junior
high school (SMP 1 Dawe, Kudus, about 500–1,000 students). Students scan the
QR code on their existing student card (it holds only the NISN, the national
student number) at gate laptops called scan stations (kiosk). From those scans
the system derives each student's daily status, gives staff a live view and
recaps, and later notifies parents. It replaces paper, spreadsheets and
WhatsApp as the single trusted record of attendance (docs/00 §1–§3).

**Problems it solves** (docs/00 §2): manual roll calls are slow and easy to
fake; data is spread over three places; recaps are manual; leave and sick
notes sent over WhatsApp leave no trace; lateness and absence are noticed too
late, by the school and by parents.

**Users** (docs/00 §4, docs/02):

| Actor | What they do |
|---|---|
| Admin | Accounts, master data, time rules, school calendar, settings. All students. |
| Staff (by role) | Wali kelas (homeroom teacher, own class), guru piket (duty teacher, today, all students), guru BK (counselor, all students), pimpinan (school leaders, read-only). Every staff member has the base "Staf" role. |
| Students | Own attendance history, leave/sick requests. Mobile-first. |
| Scan station | One locked-down account per gate laptop: loads data, records scans, syncs. |
| Parents | Not users. They receive WhatsApp messages (R2). |
| Public | Announcements and today's school-wide totals, never names (R3). |

**Four areas** (docs/00 §5): scan station (offline-first; shows photo, name
and class instantly; syncs automatically), staff panel, student portal, public
page.

**Core rules** (docs/05; details in `01-domain-concepts.md`):

- Two scan windows per day, check-in and check-out; the scan time decides
  which one. After the late cut-off minute: Terlambat (late). Check-out before
  dismissal: "pulang lebih awal" (left early) event, status unchanged.
- Daily status: Hadir, Terlambat, Izin, Sakit, Dispensasi, Alpa (present, late,
  leave, sick, official dispensation, absent without reason); "Belum hadir"
  (not yet arrived) is temporary.
- Priority: approved leave/sick/dispensation > staff correction > scan or
  manual check-in > Alpa after check-in closes.
- Status is always recomputable from its sources, so a late-syncing scan fixes
  an Alpa automatically.
- Calendar: weekly pattern, special schedules, holidays for all / one grade /
  one class. No Alpa on a day that is not a school day for that student.
- Placement in classes has date ranges, so recaps survive class changes.
- Backdating limit of 7 days for non-admin staff; every change is logged.
- Emergency mode when no station works: nobody becomes Alpa; per-class entry.
- Recap: attendance % = (Hadir + Terlambat + Dispensasi) ÷ school days;
  absence = Sakit + Izin + Alpa (as on the report card).
- Parent messages (R2) are delayed until stations have synced, and held
  entirely when too few students checked in (protection against outages).

**Releases** (docs/00 §6): R1 core attendance; R2 WhatsApp, exports, flyer;
R3 timetable (information only), announcements, public page, card printing.
Out of scope: attendance per lesson, staff attendance, public lookup by NISN.

## 2. What is in this package

| Path | Content | Read when |
|---|---|---|
| `README.md` | This overview and how to use the package. | First. |
| `01-domain-concepts.md` | Glossary, roles and data scope, entity model, all business rules, recalculation and logging concepts. | Before mapping anything. |
| `02-features.md` | Every feature (FS-*) by area and release: purpose, actors, flow, edge cases, acceptance-criteria IDs; reports, import and export. | When mapping and planning features. |
| `03-quality-requirements.md` | Stack-neutral requirements behind the original technical choices: offline stations, clock correctness, sync, recalculation, security and privacy, validation and message tone, Indonesian formats, capacity. | When designing the target implementation. |
| `04-implementation-status.md` | What Spensada built and tested, logic worth porting as algorithms, what is only specified, lessons learned. | To avoid redoing solved problems. |
| `05-decisions-and-open-questions.md` | Settled product decisions (with reasons), decisions that do not carry over, unconfirmed assumptions, open questions. | Before re-opening any rule. |
| `06-mapping-template.md` | Worksheet: each Spensada concept and feature → target equivalent (EXISTS / EXTEND / NEW / CONFLICT / DROP). | Filled in **in the target repo**. |
| `docs/` | The full original spec, `00`–`15` (Indonesian, about 14,700 lines). Every ID cited in the pack is defined here. | For detail behind any cited ID. |
| `context/` | Spensada project notes cited by the pack: owner decisions D-01–D-10 (`decisions.md`), Indonesian format table (`locale-format.md`), UI words and URL slugs (`glossary.md`), last progress and open questions (`progress.md`). | When the pack cites `context/…` or a `D-` ID. |
| `reference/` | Read-only snapshot of the Spensada code and tests (another stack). See `reference/README.md`. | To check an edge case, or to reuse test cases and data. |
| `assets/` | School logo, emblem and icons. See `assets/README.md`. | When setting school branding defaults. |

**Not carried over, on purpose:**

- **Tech stack.** The target repo uses its own. Where Spensada's architecture
  encodes a real requirement (offline stations, clock checks, idempotent sync),
  that requirement is restated in `03-quality-requirements.md`.
- **UI design system.** The target repo has its own design; `docs/08` visuals,
  colors, components and CSS do not carry over. Worth keeping: every daily
  status is shown with color + icon + short letter + text, never color alone
  (docs/08 §4.2, UI-12), and the Indonesian writing tone for screen text
  (`03-quality-requirements.md` §5).
- **Code as code.** Not portable across stacks. `04-implementation-status.md`
  describes the logic as algorithms, and `reference/` holds the old code and
  tests only as evidence for edge cases and as reusable test data.

## 3. How to use it in the target repo

1. **Unzip** the package into the target repo as one folder, for example
   `docs/spensada/`. Keep the inner layout as it is, because the pack links
   to `docs/NN`, `context/…` and `reference/…` relative to this folder.
   `docs/08` and its HTML sample describe Spensada's design system; they
   stay for reference only.
2. **Read** this README, then `01` and `05`, then skim `02`.
3. **Map.** Fill in `06-mapping-template.md` with the target repo's code and
   docs open. Shared master data (school, school years, classes, students,
   staff, accounts) most likely exists already, so map it first.
4. **Resolve conflicts with the owner.** Every `CONFLICT` row goes to the
   owner as a one-line question with both rules and their IDs. Do not pick a
   side silently.
5. **Plan.** Write an adaptation plan in the target repo's own format. A
   sensible order: master data gaps → calendar and time rules → daily status
   engine with recalculation → scan station and sync → manual attendance,
   correction, emergency mode → leave → dashboard and recaps → R2 → R3.
6. **Build** with the target stack and design system, keeping Spensada IDs
   (`FS-…`, `BR-…`, `AC-…`) in issues, commits or docs so each rule traces
   back to `docs/`. Use the acceptance criteria (`AC-*` in docs/04) and the
   test cases in `reference/tests/` (above all `reference/tests/kasus/format.json`)
   as test cases.
7. The `reference/` folder must never be copied into the target code base;
   it is evidence, not source.

### Ready-to-use prompt for the target repo's AI

Replace `docs/spensada/` with the folder you unzipped into.

```text
Read docs/spensada/README.md, then 01-domain-concepts.md and
05-decisions-and-open-questions.md in the same folder, and skim
02-features.md. The original spec (Indonesian) is in docs/spensada/docs/;
follow the IDs cited in the pack when you need detail. docs/spensada/reference/
is a read-only snapshot of the old code (another stack): use it only to check
edge cases or reuse test cases, never copy it.

Task: fill in docs/spensada/06-mapping-template.md for THIS repository.
For each row, find the equivalent in this repository's code and docs and set
Fit to EXISTS, EXTEND, NEW, CONFLICT or DROP, with a short note. Do not change
any code. Then list every CONFLICT as a one-line question for the owner, and
propose a build order. This repository's stack, design system and conventions
win; Spensada's attendance rules win unless the owner decides otherwise.
```

## 4. Language and conventions

- The pack is in English. `docs/` is in Indonesian and is not translated; any
  AI reader can read it directly.
- Users are Indonesian school staff and students, so **screen text stays
  Indonesian**. Domain words appear in Indonesian with an English gloss, e.g.
  rombel (class; screen label "Kelas"). User-facing messages are quoted in
  Indonesian exactly as `docs/` gives them.
- Staff are addressed as "Anda", students as "kamu" (docs/08 §8). Dates,
  numbers and money follow Indonesian formats (`03-quality-requirements.md`).
- Each `docs/` item carries a label: CONFIRMED (fact), DECISION (agreed with
  the owner), RECOMMENDATION (analyst proposal used as the working default),
  ASSUMPTION, OPEN QUESTION (OQ-xx). Treat DECISION as settled and
  RECOMMENDATION as changeable.

## 5. ID legend

All IDs are stable and searchable in `docs/`.

| Prefix | Meaning | Defined in |
|---|---|---|
| T-, A-, R-, OQ- | Goals, assumptions, risks, open questions | docs/00 |
| FR-, NFR- | Functional and non-functional requirements | docs/01 |
| HA- | Access rights (permission matrix) | docs/02 |
| UF- | User flows | docs/03 |
| FS-, AC- | Feature specs and their acceptance criteria | docs/04 |
| BR- | Business rules (KAL calendar, JAM time, SCN scan, STS status, KOR correction, IZN leave, MUN backdating, DRT emergency, WA WhatsApp, REK recap) | docs/05 |
| DB- | Database rules | docs/06 |
| ARS- | Architecture decisions | docs/07 |
| UI- | UI/UX rules (design system: mostly not carried over) | docs/08 |
| HAL-, RT- | Pages and routing rules | docs/09 |
| EP-, API- | Endpoints and API rules | docs/10 |
| VAL-, GAL- | Validation rules and error handling | docs/11 |
| SEC- | Security and privacy requirements | docs/12 |
| IM-, LP-, IE- | Import, reports, import/export formats | docs/13 |
| RM-, UC-, GL- | Roadmap, trial checks, go-live steps | docs/14 |
| FASE-, L- | Implementation phases and their steps | docs/15 |
| D- | Owner decisions made outside `docs/` | `context/decisions.md`, summarized in `05` |
