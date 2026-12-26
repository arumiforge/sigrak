# RS-62 — Console Validator and data review flow

- **Phase:** R5
- **Status:** in-progress (part a ready in #243, part b next)
- **Tier:** high (permissions, curriculum data and academic rules, D-542)
- **Owner:** pw/busy-carson-bzfye6
- **Agents and skills:** `system-analyst`, `database`, `backend`, `qa`, `security`; `sigrak-session`, `sigrak-interview`, `sigrak-review`
- **Approver:** owner (product rules); Developer (database, backend, security)
- **Approving PR:** #243
- **Depends on:** RS-45, RS-58, RS-59, RS-73…RS-77
- **Can run in parallel with:** RS-91 (part b2 owns `inertia/lib/navigation.ts`; part b here waits for its merge)
- **Context budget:** medium per part; main session up to 200K, sub-agents up to 150K

## Goal

Give Tim Validasi SIGRAK a console role and a data review flow: they re-check the data the owner signed off (D-547) and record their verdict as `Tim Validasi SIGRAK` with its date (D-112).

- **Part a:** interview, specification, role, data and service.
- **Part b:** console pages, after RS-91 part b2 is in `main`.

## Read first

- `docs/agent/decisions/process.md`: D-541, D-542, D-547
- `docs/agent/decisions/domain.md`: D-112, D-113, D-364, D-447, D-700…D-706
- `docs/agent/decisions/product.md`: D-314, D-317, D-338, D-339
- `docs/drafts/internal-roles.md` §2, §3, §5
- `app/curriculum/console/review.ts`, `app/staff/`

## Interview answers

| Round | Question | Answer | Decision |
|---|---|---|---|
| 1 | Which data is reviewed first | All data at once, taxonomy, regulations and profiles included | D-700 |
| 1 | Portion of one curriculum decision | Per subject per phase | D-700 |
| 1 | Data outside the Validator's scope | May decide everything; the scope only sorts the list | D-701 |
| 1 | Validators needed | One, configurable | D-701 |
| 2 | Rejection of data in use | Stays in use, Pemilik decides | D-702 |
| 2 | What a fix request holds | Remarks and proposed text; Tim SIGRAK corrects the file | D-702 |
| 2 | Who activates new data | Pemilik or Kurator Kurikulum; current holders for calendars and catalogs | D-703 |
| 2 | Order for new data | Pemilik or Validator, whichever first; the re-check stays on the list | D-703 |
| 3 | Partly approved version | May be activated; only approved portions are used | D-703 |
| 3 | Checklist | Required to approve | D-702 |
| 3 | Dividing the work | Validators take reviews themselves; Pemilik or Admin releases | D-701 |
| 3 | Reminders | Console home only | D-702 |
| 4 | `docs/data/taxonomy` missing from the production build | Add it to `adonisrc.ts` in this PR | — |
| 4 | Validator's `layers.approve` also activates calendars | Remove calendar activation only, in a follow-up | D-701 |
| 4 | TKA frameworks and region list | Not reviewed for now | D-700 |
| 4 | Corrected data in use | Waits for approval of the new content | D-703 |
| 5 | Rollback of MI's or MTs's JP version | SD and SMP approvals stay | D-704 |
| 5 | Stopped calendar can be activated again | Refuse it in this PR, small change in `app/calendar` | D-702 |
| 5 | Publishing a partly approved JP version | Not until each portion is checked (P5-04) | D-705 |
| 6 | Import of a small change by somebody who approved the version | Only their approvals of the changed portions end | D-706 |

## Output (part a)

- `docs/drafts/data-validation-flow.md`
- `database/migrations/1766800000001…3`, `database/schema.ts`, `tests/rls_tables.ts`, `docs/final/data-model.md` (new table rows)
- `app/staff/`, `app/curriculum/`, routes, `resources/lang/id`, tests; `adonisrc.ts` (one word) and `app/calendar` (a stopped package cannot be activated), both with the owner's go-ahead

Not touched: `inertia/`, `docs/data/`, `app/students`, `app/problems`, `app/integrations`, `app/timetable`.

## Done when

- [x] Owner's answers recorded as decisions before any code
- [x] Specification with flow, states, powers, edge cases and acceptance tests
- [x] Migration, read rights and data model rows
- [x] Service, routes, texts and tests
- [ ] `qa` and `security` reports in the PR body

## Next session

**Part b, the console pages.** Tier high. Agents: `ui-ux`, `frontend`, `backend` (page responses only), `qa`, `security`. RS-91 part b2 is in `main`, so `inertia/lib/navigation.ts` is free; check the open PRs first. Do not re-read the interview or §5 to §11 of the specification unless something is unclear.

1. Pages from `docs/drafts/data-validation-flow.md` §12 to §15: list `/tinjauan-data`, detail, dialogs and toasts, menu entry, and the counts of `waitingWork(staff)` on the console home. The GET routes answer JSON today; swap in `inertia.render`.
2. The version page: use "x dari y bagian" and the refusals `use_data_review`, `nothing_approved`, `jp_not_fully_approved` and `out_of_sync`. Remove the sign-off dialog, its `sign_off_*` texts and the unused `curriculum_signoff` label in `console.json`. `can.blocked` does not name the reason a version cannot be published yet; add it.
3. Show clearly:
   - a hint under every free-text field not to name teachers or pupils (§10);
   - "Hentikan pemakaian" on kinds that features do not check yet only records Pemilik's decision (§16, RS-152);
   - "Pakai lagi" that leaves the package a draft (`package` in the answer of `resume`);
   - a verdict that no longer counts because its author prepared the data (the detail page still marks it as current);
   - the part kind `cp_entry` and the reasons `other_party` and `not_approved`.
4. Screenshots at 360 and 1280 px, tests, then the reviews.

Starter prompt for the owner to paste:

```text
Jalankan skill sigrak-session, lalu kerjakan RS-62 bagian b (docs/agent/tasks/RS-62-console-validator.md, "Next session"). Tier tinggi.
Batas konteks (D-556): sesi utama 200K, sub-agent 150K. Bacaan berat dikerjakan sub-agent yang hanya mengembalikan kesimpulan.
Lanjutkan dari "Next session"; jangan membaca ulang bagian yang sudah selesai.
Sebelum selesai: gabungkan origin/main terbaru, jalankan lint, typecheck, tes, dan build. Jangan merge tanpa permintaan saya. Tanpa atribusi AI. Balas dalam bahasa Indonesia.
```

## Result

**Part a** (#243): the Validator role with `data_review.view`, `data_review.decide` and `data_review.release`; 133 review portions with content fingerprints and rounds; two separate approvals; stop and resume; publishing by portion; `data-review:sync`; setting `data_review.validator_approvals`. Decisions D-700…D-706. Follow-ups: RS-150 (must be done before anyone gets the Validator role in production), RS-151, RS-152.

- After deploy: run the migrations, then `node ace data-review:sync` once. Name the person who prepared a file with `--by` (and `--portion` for unchanged files), so they cannot approve it (D-339). The first sync runs without `--by`, which would name that person on every new portion. A change imported without a name counts for every recorded importer of that version, and the deploy role in `bin/role` imports without one (RS-152); until then a Validator should not import curriculum files with `--by`.
- One portion that is out of sync blocks publishing of its version.
- Pemilik's approvals that come from the files name no person, so the own-data and other-party checks cannot apply to them.
