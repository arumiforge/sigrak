# RS-75 — UI text and term overrides

- **Phase:** R (side task, before R5, D-566)
- **Status:** in-progress
- **Tier:** high (D-542): a new table with row-level security, who may change which text at which level (permissions), and the Pemilik and principal approval of the change flow. The backlog row said medium; raised because the work touches permissions and RLS.
- **Owner:** rs/rs-75c-school-terms (part c; part a #174, part b #176)
- **Agents and skills:** orchestrator (main session); `database` (migration, RLS, stamp trigger), `backend` (copy checker, texts service, change flow, tests), `frontend` (parts b, c), `technical-writer` (doc sync, part c), `qa` and `security` for the review; skills `sigrak-session`, `sigrak-web` (permissions, audit), `sigrak-ui` and `bahasa-indonesia-plain` (parts b, c), `sigrak-review`
- **Approver:** developer (code, D-541); owner for the defaults marked "owner to confirm"
- **Approving PR:** one per part (below)
- **Depends on:** RS-73 (done), RS-74 (done, #160)
- **Can run in parallel with:** RS-90…RS-100 (other session; no shared files besides the agent files)
- **Context budget:** large; split into three parts, one session each (D-556). The build and the reviews go to sub-agents.

## Goal

Build `docs/drafts/configuration-model.md` §14 on the RS-73 core: overrides on top of `resources/lang/id` (school term override → global override → lang file), the EYD V and plain-copy checks of the translation tests run on save, preview on the real screen, reset to the default, and school-replaceable terms marked in the registry. Every change goes through the RS-73 change flow (D-560, D-561, D-558).

## Read first

- `docs/agent/tasks/RS-73-configuration-core.md` (*Parts*), `docs/agent/tasks/RS-74-switches-roles.md` (*Parts*, part a plan as the pattern for a new subject kind)
- `docs/agent/decisions/product.md`: D-558, D-561, D-563, D-568 (Texts and templates), D-571, D-581
- `docs/drafts/configuration-model.md` §14, §16, §17 (`text_overrides`), §18 (Texts)
- `docs/drafts/admin-panel.md`: the Teks dan istilah screen (parts b, c, by excerpt)

## Parts

One part per session; each part is its own PR, reviewed by `qa` and `security` and merged before the next starts.

| Part | Scope | Status | PR |
|---|---|---|---|
| a | **Text core:** table `text_overrides` with RLS and the `texts` stamps (§17, §16); the shared copy checker `app/services/i18n/copy_checks.ts` that the EYD and translation tests and the save path both call; registry of term keys (`term` mark); the `texts` service (overrides per scope, flagged when the default changed or the key is gone, cached on the stamp); `text` change items through the RS-73 flow (propose, Pemilik apply with fresh TOTP, `pending_owner`, operator → principal for school terms, conflicts, versions, audit, restore, schedule, reset as clearing); overrides applied in the Inertia `messages` prop and in server-side translations. No screens yet; tests drive the services | done | #174 |
| b | **Console "Teks dan istilah":** list and search by key and area, edit with the checks shown inline, preview on the real screen (§8), "Kembalikan ke bawaan", flagged overrides ("Teks bawaan berubah", "Tidak dipakai lagi"); text items named on Persetujuan, Ringkasan and Riwayat versi; texts travel in setting packages (D-575). From part a: store the default's hash on the `text` change item so a default changed while a request waits is caught at apply; text entries in the school log (`schoolLog`) before part c ships; a packages test for skipped text items; Riwayat versi accepts `subject=text` and `historyHref` sends it; Ringkasan perubahan handles text items (today `itemsOf` would throw on a restored text); the form caps a text at 2,000 characters before the copy checks; the hidden-character rule also refuses blank-looking characters (`\p{Co}`, `\p{Cn}`, U+034F, U+115F, U+1160, U+3164, U+FFA0, U+2800) and variation selectors (U+FE00–U+FE0F, U+E0100–U+E01EF) and the message is checked with `bahasa-indonesia-plain`; tests for the term on `/kelas-saya/jadwal` and for `termFor` refusing another school's transaction | done | #176 |
| c | **School terms and closing:** "Istilah" in Pengaturan sekolah in the app (operator proposes, principal approves, school log), doc sync of `data-model.md`, `developer-handbook.md` and their PDFs, handbook entries. From part a: mailers and Typst PDFs read texts through `texts.translatorFor` and escape its output for their format, with `{count}` formatted as `i18n.t` does | in-progress | — |

## Part a plan (D-581)

1. `database` — migration `text_overrides` (§17): `id`, `lang_key` text, `school_id` FK null (null = global), `value` text, `default_hash` text (sha256 of the lang-file text at save), `version` int, `change_request_id` FK, `updated_by_staff_id`, `updated_by_user_id`, timestamps; unique (`lang_key`, `school_id`) nulls not distinct. RLS like `setting_values`: the school role reads global rows and its own school's rows; writes only through the apply path, as for school-level `setting_values`. A statement trigger bumps the `texts` stamp (global rows) and `texts:school:<id>` (school rows) through `config_bump_stamp`. `setting_change_items.subject_kind` and `config_versions.subject_kind` accept `text`. Grants and the read-only support role as for `setting_values`.
2. `backend` — `app/services/i18n/copy_checks.ts` with the rules of `tests/unit/eyd.spec.ts` and `translations.spec.ts` (the tests then call it), returning rule ids with an Indonesian message key; placeholder sets must equal the default's. `app/configuration/texts.ts`: term registry (`common.terms.homeroom_teacher.*` to start), resolved overrides per scope cached on the stamps, status `active` / `default_changed` / `orphaned` (only `active` applies), `text` subject in `changes.ts` and `history.ts` (key = lang key, target Global or school; value string, clear = reset), rights: `texts.manage` for Global; school operator only term keys at their own school (principal approval), principal applies directly. The `messages` prop merges the overrides for the request's school; a server helper does the same for mail and PDF text. Tests of §18 Texts, RLS, cache, change flow.
3. Review: `qa` and `security` on the diff.

## Part b plan (D-583)

Backend and frontend run in parallel on the contract below; files do not overlap.

1. `backend` — console controller `app/controllers/staff/texts_controller.ts` and routes in `start/routes/console.ts` (`/teks-istilah`, `settings.view` or `texts.manage` to read (no new power, D-578), `texts.manage` to change):
   - `GET /teks-istilah` → page `console/texts`: props `rows` (paginated, 50 a page: `key`, `area` (`app` / `admin` / `site` / `shared`, from the namespace), `namespace`, `defaultText`, `globalText` or null, `status` (`active` / `default_changed` / `orphaned` / null), `isTerm`, `placeholders`), `filters` (`q` matches key or text, `area`, `namespace`, `overridden` boolean, `flagged` boolean), `areas` and `namespaces` for the filter lists, `can.manage`, orphaned overrides listed too (key gone, text kept).
   - `POST /teks-istilah/periksa` (JSON) → `{ problems: [{ rule, message }] }` from `textCopyProblems` plus the length cap (2,000) and placeholder set; used on blur.
   - `POST /teks-istilah` → proposes one `text` item (key, value or null for reset, optional `starts_at`) through the RS-73 flow and redirects to the Ringkasan perubahan like `features_controller` does; refusals come back as field errors with the rule messages.
   - `POST /teks-istilah/pratinjau` and `POST /teks-istilah/pratinjau/akhiri` → preview (D-583): the draft (key → text, checks passed) is kept in the staff member's own session for 15 minutes and merged over the messages of every console page this staff member opens, with the shared `textPreview` prop (`{ keys, expiresAt }`) for a banner; for `site` keys a signed, 15-minute, staff-bound preview token in the query (`?pratinjau-teks=`) shows that one public page with the draft, `noindex`, nothing cached; `app` keys preview only in the editor (the text with placeholders as chips), since staff hold no school account. The response gives `previewUrl`: console keys → the console page whose route loads the key's namespace (first parameterless GET route, else the console home); site keys → the matching public page, else `/`.
   - Follow-ups from part a: store the default's hash on the `text` change item and refuse at apply when the default changed while the request waited (`default_changed` refusal, request `failed` with a note); text entries in `schoolLog`; Riwayat versi accepts `subject=text` and `historyHref` sends it; Ringkasan perubahan (`itemsOf`) handles text items, restored ones included; 2,000-character cap before the copy checks; hidden-character rule extended (`\p{Co}`, `\p{Cn}`, U+034F, U+115F, U+1160, U+3164, U+FFA0, U+2800, U+FE00–U+FE0F, U+E0100–U+E01EF) with its message checked by `bahasa-indonesia-plain`; packages test for skipped text items and texts travelling in packages (D-575: key, level Global only, value, default hash; school terms do not travel); tests for the term on `/kelas-saya/jadwal` and for `termFor` refusing another school's transaction; functional tests for every route above, the preview session and token (expiry, other staff, tampering) and the rights.
   - Translation strings in `resources/lang/id/configuration.json` under `configuration.texts.*` (server messages) — backend owns this file in part b.
   - As built: the list pages with `page`, `lastPage`, `total`; query keys `q`, `area`, `namespace`, `overridden=1`, `flagged=1`, `page`; `/periksa` answers 200 with an `unknown_text` problem for an unknown key; several messages on one field are joined; the preview answers `{ previewUrl, textPreview }` (`textPreview` null for site and app keys) and a refused preview 422 `{ problems }`; the Ringkasan gets the draft's start time as `startsAt`.
2. `frontend` — `inertia/pages/console/texts.tsx` (list, search, filters, "Hanya yang diganti", "Perlu ditinjau" chips for "Teks bawaan berubah" / "Tidak dipakai lagi", side-sheet editor with default text read-only, placeholder chips, inline problems on blur and save, counter to 2,000, "Lihat di layar asli", "Kembalikan ke teks bawaan", Jadwalkan), the preview banner in the console layout, text items named on Persetujuan, Ringkasan and Riwayat versi (existing components in `inertia/components/configuration/`), the nav entry under Pengaturan; UI strings in a new `resources/lang/id/texts.json`; component tests; screenshots at 360 and 1280 px. Skills `sigrak-ui`, `sigrak-feedback`, `bahasa-indonesia-plain`.
3. Review: `qa` and `security` on the diff.

## Part c plan (D-584)

`database` first (the backend tests need its migration), then `backend` and `frontend` in parallel on the contract below; files do not overlap. `technical-writer` last, on the merged result.

1. `database` — migration: `staff_activity_logs.subject_type` accepts `text`; regenerate `database/schema.ts` (it lacks `TextOverrideSchema`, `defaultHash`).
2. `backend` — app routes in `start/routes/auth.ts`, `school_settings_controller.ts` (operator and principal):
   - `GET /pengaturan-sekolah` gains prop `terms`: one row per registry term key (`termKeys()`): `key`, `defaultText` (Profil Jenjang term, else lang file), `nationalText` (national override or null), `schoolText` (the school's override or null), `inForce`, `status` of the school override, `placeholders`, `pendingRequestId` (an open request holding this key, or null); and `can.proposeTerms`, `termsNeedPrincipal` (true for the operator).
   - `POST /pengaturan-sekolah/ubah` items take an optional `subject: 'setting' | 'text'` (default `setting`); a `text` item is `{ subject: 'text', key, value }` or `{ subject: 'text', key, clear: true }` at the member's own school. Refusals as field errors with the rule messages.
   - `POST /pengaturan-sekolah/istilah/periksa` (JSON) → `{ problems }` like the console's `/teks-istilah/periksa`, same per-account limit.
   - `POST /pengaturan-sekolah/istilah/pratinjau` and `/pratinjau/akhiri`: the draft term kept in this member's own session for 15 minutes (same rules as D-583) and merged over the `messages` of every app page this member opens, with the shared `textPreview` prop (`{ keys, expiresAt }`) on app pages; answers `{ previewUrl, textPreview }` (`previewUrl` = `/kelas-saya/jadwal` when the member may open it, else `/beranda` or the app home); a refused preview 422 `{ problems }`.
   - Ringkasan (`summary`) and the school Persetujuan carry text items (label, old → new, reset).
   - Mail: every mailer takes its strings from `texts.translatorFor(schoolId | null)` (the caller awaits it and passes the translate function); Edge `{{ }}` escapes; numbers in `{count}`-style values are formatted as `i18n.t` formats them. No Typst PDF exists yet: add `app/services/i18n/typst_text.ts` (`typstText(value)` escapes Typst markup) with unit tests for the first PDF to use.
   - Part b notes: `historyPowerOf` takes the wider of `settings.view` and `texts.manage` scopes; preview links logged under subject `text`.
   - Strings in `resources/lang/id/configuration.json` (`configuration.texts.*`) and `settings.json` as needed — backend owns the lang JSON files except `texts.json`.
3. `frontend` — `inertia/pages/school/settings.tsx`: group "Istilah" (term rows, editor with default read-only, placeholder chips, checks on blur, counter to 2,000, "Lihat di layar asli", "Kembalikan ke bawaan", note "Perubahan ini perlu disetujui kepala sekolah." for the operator, pending badge); text items on `school/setting_change_summary.tsx` and `school/approvals.tsx`; the preview banner in the app layout with "Akhiri pratinjau"; part b notes: check "Jadwalkan" in Chromium with `locale: 'id-ID'` and fix if needed, keep the site marker visible (sticky). UI strings in `resources/lang/id/texts.json`. Screenshots at 360 and 1280 px. New copy says "Nasional" for the top level (D-582).
4. `technical-writer` — `docs/drafts/data-model.md`, `docs/developer-handbook.md` (or where it lives) and their PDFs, `docs/agent/feature-inventory.md`; the orchestrator updates `docs/handbook/`.
5. Review: `qa` and `security` on the diff.

## Done when

- [x] Part a: table, RLS, stamps, copy checker shared with the tests, texts service, change flow for texts, overrides applied; tests; review; CI green.
- [x] Part b: console screen with checks, preview, reset, flags; packages.
- [ ] Part c: school terms in the app; doc sync.

## Result

- **Part b (PR #176, D-583):** console "Teks dan istilah" (`/teks-istilah`: list, search, filters, editor with server checks on blur, reset, flags "Teks bawaan berubah" and "Tidak dipakai lagi"); preview (console session with banner; signed 15-minute site link with a "Pratinjau teks, belum berlaku" marker and an activity-log entry `text.preview_link`); per-account limit `limits.text_checks_per_account`; default hash on `text` change items, checked at apply; text items on Ringkasan, Persetujuan and Riwayat versi; Global texts in setting packages; all part a follow-ups. qa and security passed with notes; the notes are fixed in the same PR. No component-test setup exists for `.tsx` pages, so `texts.tsx` is covered by unit tests of its helpers and the functional tests.
- **Notes for part c:** check the "Jadwalkan" date field's format in a real browser (headless Chromium shows `mm/dd/yyyy`); the site marker scrolls away with the page (decide whether it stays); Riwayat versi uses the `texts.manage` scope first when a staff member holds both powers (`historyPowerOf`), consider the wider one; the activity log files preview links under subject `setting` (a `text` subject needs a migration); regenerate `database/schema.ts` (it lacks `TextOverrideSchema` and `defaultHash`).
- Final result filled in when part c finishes.
