# RS-36 — Early access: owner's answers on the RS-32 refinement questions (D-504)

Status: done · Branch: `rs/rs-36-early-access-answers` · Depends on: RS-32

## Goal

Apply the owner's answers to the open RS-32 (D-502) questions: Turnstile on every instant sign-up, regional community links managed by the Koordinator wilayah and Admin, a WhatsApp field on the invitation forms, and the home-school region after joining a school.

## Read first

`docs/agent/DECISIONS.md` D-498, D-502, D-504 · `docs/agent/tasks/RS-32-beta-access.md` · `docs/drafts/early-access.md`.

## Result

Decision: D-504. Design updated in `docs/drafts/early-access.md` (D-504 changes marked); privacy-policy draft (`docs/drafts/marketing-site/legal/kebijakan-privasi.md`) and the access matrix in `docs/drafts/internal-roles.md` updated. No `docs/final/` page or in-app guide describes these features yet.

- **Turnstile on instant sign-up.** `/daftar` while early access is off (`app/controllers/school/sign_up_controller.ts`) and the school invitation link `/undangan/:token` in the modes that make an account or sign one in (`app/controllers/school/invitation_controller.ts`; not when a signed-in user joins) run `turnstileProblem` first, the same console/env setting and messages as `/masuk` and the beta application. Pages `auth/sign_up` and `auth/invitation` show the widget. The early-access invitation already had it.
- **Community links by region.** New ability `community_links.manage` (Owner, Admin, Koordinator wilayah; label in `staff.json`, matrix test updated) replaces `settings.view`/`settings.manage` on `/pengaturan/tautan-komunitas`. Admin: every link. Koordinator wilayah: only `https://chat.whatsapp.com/…` links whose region lies inside their scope; list, region picker and change/remove are scoped server-side (`app/publishing/community_links.ts`, `applyLinkScope`; out-of-scope links are 404, a missing or outside region and a non-group URL are field errors, a school-list-only scope is 403). Changes keep their `community_link.*` log rows. Menu item "Tautan komunitas" under Sistem; the page shows only the links the user may edit and the scoped hints. The region-scope helpers in `app/early_access/access.ts` / `places.ts` now take `RegionBoundAbility`.
- **WhatsApp on invitations.** Migration `1764820000001_early_access_invitation_whatsapp.ts` (`early_access_invitations.whatsapp`, `+628…` check). Console create form: optional number (same validator, masked `0812-****-7890` in the list). Invitation form: required number (same field and rule as the application), consent text names it (`consent_before_invitation`); the invitee's number replaces the staff note. Never logged. Retention (`app/early_access/retention.ts`): number and staff note of an unused link cleared 90 days after revocation or expiry; a used link follows the approved-applicant rule. School invitations (D-182, D-459) unchanged.
- **Home school keeps its region.** No code path changes `teacher_home_schools` when a teacher joins a school (only provisioning writes it); a test covers joining a school in another kabupaten: the home school stays, Penjualan of both regions reach the teacher.

**Tests.** `tests/functional/early_access/`: community links (Koordinator wilayah sees only own-region links, region picker scoped, add/change/remove logged, refused outside the region / without a region / non-group URL, other links 404, school-list-only 403); Turnstile on `/daftar` (missing, empty, bad, unreachable, good) and on school invitation links (new account and existing account; a failed check is not a wrong password); WhatsApp on invitations (console validation, normalisation, masking, not logged; invitee required and invalid numbers refused; retention); home-school region after joining. `tests/unit/staff_powers.spec.ts` updated.

**Checks.** `pnpm lint`, `pnpm typecheck`, `pnpm exec prettier --check .`, full `node ace test` on its own database and Redis: 715 passed (`tests/functional/early_access/` now 67 tests, was 56).

**Open.** None of the RS-32 questions remain. Container note from RS-32 (shared Redis `MISCONF`) still applies; this task used its own database and Redis.
