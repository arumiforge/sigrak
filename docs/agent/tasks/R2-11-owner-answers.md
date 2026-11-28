# R2-11 — Apply the R2 owner answers (D-482)

- **Phase:** R2
- **Status:** in-progress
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
