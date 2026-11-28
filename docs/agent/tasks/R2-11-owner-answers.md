# R2-11 — Apply the R2 owner answers (D-482)

- **Phase:** R2
- **Status:** review
- **Owner:** r2/r2-11-owner-answers
- **Depends on:** R2-01…R2-10 (merged); D-482
- **Can run in parallel with:** —

## Goal

Apply every point of D-482 to the console and app, so R2 can close.

## Read first

- `CLAUDE.md`, `docs/agent/CONTEXT.md`, decision D-482 (and the decisions it refines), the Results of R2-01…R2-10 for the modules each point touches
- `app/staff/` (abilities, powers, scope), `app/problems/`, `app/staff/two_factor.ts` and staff sessions, `app/integrations/`, `app/curriculum/console/`, `app/accounts/` limits and `start/limiter.ts`, `app/publishing/`, `app/help/`, `app/system_health/`, `app/layers/` proposals, `docs/server/sekolah-satu-ip.md`

## Output

- Problems: forum decision "Tidak dilanjutkan" requires a reason and tells every reporter (one reply on their help request, request set to Selesai); field roles read all problems (check, adjust if scoped).
- 2FA reset signs the person out of every open session (for example a per-staff `sessions_valid_after` checked on each request); the enrolment page names example apps.
- Powers: admin gets `integrations.manage` and `ai_models.manage` (edit `app/staff/powers.ts` and the Peran matrix follows).
- AI test keys: several keys per provider (Gemini, OpenAI-compatible, Anthropic) in the integration settings; test button only for providers with an adapter.
- Curriculum: an idempotent ace command that signs off and publishes the seven imported versions on the owner's decision D-482 (recorded in the sign-off note, no staff id), run by the demo seeder and documented for deploy; rollback stays → draft.
- "Support" label everywhere in UI copy and docs where "Dukungan" was used for the role.
- Limits: 600/900 (D-479) become logged admin settings on `/pengaturan`, read by the limiters with a short cache.
- IP allowlist: a console page (Support, Teknis, Admin) to add a school IP or range with a reason and end date, logged; an internal endpoint or export the server reads; `deploy/server/` script (and `docs/server/sekolah-satu-ip.md`, Indonesian) that syncs it to the CrowdSec allowlist on a timer; Cloudflare guidance changed to Managed Challenge.
- Kabar: public sigrak.com pages ignore the end date (archive); app keeps it.
- Help: the owner may start a support session without the Support role.
- Kesehatan sistem: 30-day charts; disk amber < 20 %, red < 10 %.
- Layer approvals limited to the approver's area scope for Koordinator wilayah and Validator; admin and owner any.
- Tests for each point; screenshots of changed pages replace the matching ones in `docs/screenshots/r2/` (same names).

## Done when

- [ ] Tests (own database `sigrak_test_r211`), lint, typecheck, format check pass
- [ ] Result filled, open questions listed

## Result

Branch `r2/r2-11-work` (from `r2/r2-11-owner-answers` at 3e37325; that branch was checked out in the main worktree). Migrations `1764590000001_add_sessions_valid_after_to_staff_users` and `1764590000002_create_ip_allowlist_entries_table`; `database/schema.ts` regenerated from `sigrak_schema_r211`. Full suite: 545 tests, all pass in the last run. One earlier run had a single failure in `topic counts index`, a check that depends on the query planner; it failed the same way on the base commit 3e37325 in this container (532/533) and passes alone. Lint, both typechecks, `prettier --check .` and `node ace build` pass.

### Built, point by point (D-482)

- **Problems:** a forum "Tidak dilanjutkan" needs a reason (validator `requiredWhen`, service refusal `reason_required`, the form labels the note "Alasan tidak dilanjutkan" and makes it required). Every reporter gets a reply on their help request with the reason, and the request goes to Selesai (`help_request.problem_declined`, `problem.reporters_notified`). Reading Bank Masalah was already open to every role with `problems.view`; a test now proves that area-scoped Pemasaran, Penjualan and Koordinator wilayah list problems outside their area. The forum still decides only analysed problems.
- **2FA:** `staff_users.sessions_valid_after`. A reset (console or `staff:reset-2fa`) sets it, each session stores its sign-in time (`app/staff/staff_sessions.ts`), and the auth middleware signs older sessions out with a plain message. The enrolment page already named Google Authenticator, Microsoft Authenticator and 2FAS. The reset dialog now says the person is signed out too.
- **Powers:** admin gets `integrations.manage` and `ai_models.manage` (the Peran matrix follows `powers.ts`). Copy changed to "pemilik dan admin".
- **AI test keys:** `ai_team_key` holds a list of keys per provider (Gemini, OpenAI-compatible with a base URL, Anthropic), up to 10 per provider. Each key can be added and removed, all logged. A "Uji" button appears only for providers with an adapter (Gemini). The model test tries the Gemini keys in order and moves on when a key is out of quota or invalid. The single key of R2-03 (`geminiKey`) reads as the first Gemini key.
- **Curriculum:** `node ace curriculum:publish-imported` (`app/curriculum/console/owner_decision.ts`) signs off and publishes the seven imported versions. The sign-off note names D-482 and no staff member is recorded. The command is idempotent. A version that was ever published or rolled back stays as it is (rollback stays → draft until a new console sign-off). The demo seeder imports the curriculum and runs it. Deploy step in `docs/server/compose-and-processes.md`; README commands.
- **Support label:** the remaining "Dukungan" for the role (a code comment, a demo comment, a test name) now says Support. UI copy already said Support.
- **Limits:** 600/900 are app settings on `/pengaturan` ("Batas masuk dari satu IP", 60–20,000). Owner and admin change them (`settings.manage`), and each change is logged (`setting.updated`, labels in the log). `loginIpThrottle` and the exam brake read them with a 30-second in-process cache.
- **IP allowlist:** new ability `ip_allowlist.manage` (Support, Teknis, Admin, owner). Console page `/daftar-ip-sekolah` (menu Sistem) adds an IP or range (at most /24 for IPv4 and /48 for IPv6; private ranges and duplicates refused) with school name, reason and end date (at most 366 days), and can end an entry early. Every change is logged (subject `ip_allowlist`). The export is `node ace ip-allowlist:export` (CrowdSec YAML, or `--plain`), with addresses only. The server side is `deploy/server/sigrak-ip-allowlist-sync.sh` plus a systemd service and timer (every 5 minutes; installs only valid, changed output, then reloads CrowdSec). `docs/server/sekolah-satu-ip.md` (Indonesian) now covers the console list, timer install and checks, the console limits, and Cloudflare **Managed Challenge** instead of Block. `jadwal-perawatan.md` was updated too.
- **Kabar:** sigrak.com ignores the end date, so ended Kabar stay in the public list and page; the app keeps it. The form hint says so.
- **Help:** the owner holds `support_sessions.start` and may open a school's read-only view without the Support role.
- **Kesehatan sistem:** 30 days of daily numbers; disk amber below 20 %, red below 10 %.
- **Layer approvals:** `approvalRegions` and `canApproveInRegion` in `app/layers/access.ts`. Koordinator wilayah and Validator with an area approve, return, reject and activate area calendars only for their region or a region below it. Owner, admin and Validator without an area reach any area, and national packages need an unlimited approver. The Usulan wilayah page hides the decision form outside the scope and shows a note.
- **Tests:** new `tests/functional/staff/ip_allowlist.spec.ts` (5), `tests/functional/curriculum/owner_decision.spec.ts` (1), and new tests in problems (decline notice), integrations (keys per provider, legacy key), ai_models (key handover), shared_ip (limits as settings), layers (scoped approvals). Updated tests for 2FA reset, powers, support sessions, publishing pages and system health.
- **Screenshots:** retook `settings`, `integrations`, `ai-models`, `system-health`, `home-owner` (360/1280, light/dark) and added `ip-allowlist` in `docs/screenshots/r2/`, with the README updated. Demo data now has invented AI test keys and two allowlist entries (RFC 5737 addresses).

### Deviations

- The IP list is read through an ace export run by the host timer (`docker compose exec`), not an HTTP endpoint, so there is no token to manage.
- Allowlist entries name the school in words (no `school_id`): a school may not have an account yet. The table has no RLS (Tim SIGRAK data, like `integration_settings`).
- "Daily charts" on Kesehatan sistem are the daily table; only its range changed (no new chart).
- Screenshots: only the changed pages were retaken, and they are not losslessly optimised. The other pages' sidebars miss the new "Daftar IP sekolah" item.
- The decline notice does not use `problem_reports.notified_at` (kept for the release notice), so a declined problem that is reopened and released later still tells its reporters.

### Open questions

- **Team:** the `topic counts index` test depends on the query planner and sometimes fails in a full run here (also on the base commit). Should it pin the plan more strictly or accept either topics index?
- **Owner:** may Penjualan and Koordinator wilayah limited to named schools only (no region) approve anything? Now they approve no area change.
- **Team:** the sign-in limit cache is per process (30 s). Is that enough, or should a change clear it across processes through Redis?
- **Team (R3):** check the sync script against the real `deploy/compose.yaml` paths (`/opt/apps/sigrak/{src,production}`) when R3 writes them.
