# RS-75 — UI text and term overrides

- **Phase:** R (side task, before R5, D-566)
- **Status:** in-progress
- **Tier:** high (D-542): a new table with row-level security, who may change which text at which level (permissions), and the Pemilik and principal approval of the change flow. The backlog row said medium; raised because the work touches permissions and RLS.
- **Owner:** rs/rs-75-ui-text-overrides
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
| a | **Text core:** table `text_overrides` with RLS and the `texts` stamps (§17, §16); the shared copy checker `app/services/i18n/copy_checks.ts` that the EYD and translation tests and the save path both call; registry of term keys (`term` mark); the `texts` service (overrides per scope, flagged when the default changed or the key is gone, cached on the stamp); `text` change items through the RS-73 flow (propose, Pemilik apply with fresh TOTP, `pending_owner`, operator → principal for school terms, conflicts, versions, audit, restore, schedule, reset as clearing); overrides applied in the Inertia `messages` prop and in server-side translations. No screens yet; tests drive the services | in-progress | claim PR |
| b | **Console "Teks dan istilah":** list and search by key and area, edit with the checks shown inline, preview on the real screen (§8), "Kembalikan ke bawaan", flagged overrides ("Teks bawaan berubah", "Tidak dipakai lagi"); text items named on Persetujuan, Ringkasan and Riwayat versi; texts travel in setting packages (D-575). From part a: store the default's hash on the `text` change item so a default changed while a request waits is caught at apply; text entries in the school log (`schoolLog`); a packages test for skipped text items; copy-check refusal tested at Pemilik's approval; Riwayat versi accepts `subject=text` and `historyHref` sends it; Ringkasan perubahan handles text items (today `itemsOf` would throw on a restored text); the form caps a text at 2,000 characters before the copy checks; text entries in the school log before part c ships; the hidden-character rule also refuses blank-looking characters (`\p{Co}`, `\p{Cn}`, U+034F, U+115F, U+1160, U+3164, U+FFA0, U+2800) and the message is checked with `bahasa-indonesia-plain`; tests for the term on `/jadwal-saya` and for `termFor` refusing another school's transaction | todo | — |
| c | **School terms and closing:** "Istilah" in Pengaturan sekolah in the app (operator proposes, principal approves, school log), doc sync of `data-model.md`, `developer-handbook.md` and their PDFs, handbook entries. From part a: mailers and Typst PDFs read texts through `texts.translatorFor` and escape its output for their format, with `{count}` formatted as `i18n.t` does | todo | — |

## Part a plan (D-581)

1. `database` — migration `text_overrides` (§17): `id`, `lang_key` text, `school_id` FK null (null = global), `value` text, `default_hash` text (sha256 of the lang-file text at save), `version` int, `change_request_id` FK, `updated_by_staff_id`, `updated_by_user_id`, timestamps; unique (`lang_key`, `school_id`) nulls not distinct. RLS like `setting_values`: the school role reads global rows and its own school's rows; writes only through the apply path, as for school-level `setting_values`. A statement trigger bumps the `texts` stamp (global rows) and `texts:school:<id>` (school rows) through `config_bump_stamp`. `setting_change_items.subject_kind` and `config_versions.subject_kind` accept `text`. Grants and the read-only support role as for `setting_values`.
2. `backend` — `app/services/i18n/copy_checks.ts` with the rules of `tests/unit/eyd.spec.ts` and `translations.spec.ts` (the tests then call it), returning rule ids with an Indonesian message key; placeholder sets must equal the default's. `app/configuration/texts.ts`: term registry (`common.terms.homeroom_teacher.*` to start), resolved overrides per scope cached on the stamps, status `active` / `default_changed` / `orphaned` (only `active` applies), `text` subject in `changes.ts` and `history.ts` (key = lang key, target Global or school; value string, clear = reset), rights: `texts.manage` for Global; school operator only term keys at their own school (principal approval), principal applies directly. The `messages` prop merges the overrides for the request's school; a server helper does the same for mail and PDF text. Tests of §18 Texts, RLS, cache, change flow.
3. Review: `qa` and `security` on the diff.

## Done when

- [ ] Part a: table, RLS, stamps, copy checker shared with the tests, texts service, change flow for texts, overrides applied; tests; review; CI green.
- [ ] Part b: console screen with checks, preview, reset, flags; packages.
- [ ] Part c: school terms in the app; doc sync.

## Result

Filled in on finish.
