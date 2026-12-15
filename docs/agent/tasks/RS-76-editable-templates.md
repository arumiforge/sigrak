# RS-76 — Editable templates

- **Phase:** R (side task, before R5, D-566)
- **Status:** in-progress
- **Tier:** high (D-542): a new table with row-level security, who may change which template at which level (permissions), and the Pemilik and principal approval of the change flow.
- **Owner:** — (part c waits for P5-04)
- **Agents and skills:** orchestrator (main session); `database` (migration, RLS, stamp trigger), `backend` (template registry, renderer, change flow, mail and WhatsApp wiring, console controller, tests), `frontend` (console screen), `technical-writer` (doc sync), `qa` and `security` for the review; skills `sigrak-session`, `sigrak-web`, `sigrak-ui`, `sigrak-feedback`, `bahasa-indonesia-plain`, `sigrak-review`
- **Approver:** developer (code, D-541); owner for the defaults marked "owner to confirm"
- **Approving PR:** one per part: a #180, b #182
- **Depends on:** RS-73 (done), RS-75 (done, #179)
- **Can run in parallel with:** RS-90…RS-100 (other session; no shared files besides the agent files)
- **Context budget:** large; split into parts, one per template kind, one session each (D-556). The build and the reviews go to sub-agents.

## Goal

Build `docs/drafts/configuration-model.md` §15 and `docs/drafts/admin-panel.md` §14 on the RS-73 core and the RS-75 text pattern: templates editable in the panel with automatic fields from a code whitelist, preview, immutable versions (`template_versions`), the D-563 copy checks, and every change through the RS-73 change flow (D-560, D-561, D-558). Import and export templates stay in code (D-150).

## Read first

- `docs/agent/tasks/RS-75-ui-text-overrides.md` (*Parts*, plans as the pattern for a new subject kind and its console)
- `docs/agent/decisions/product.md`: D-560, D-561, D-564, D-568 (Texts and templates), D-571, D-573, D-581, D-582, D-583, D-584, D-585
- `docs/agent/decisions/stack.md`: D-013
- `docs/drafts/configuration-model.md` §8, §14, §15, §16, §17 (`template_versions`)
- `docs/drafts/admin-panel.md` §14 (Templat)

## Parts

One part per session; each part is its own PR, reviewed by `qa` and `security` and merged before the next starts.

| Part | Scope | Status | PR |
|---|---|---|---|
| a | **Template core and message templates:** table `template_versions` with RLS and the `templates` stamp; `template` change items through the RS-73 flow; a code registry of message templates (every transactional email; WhatsApp texts) with the field whitelist per template; renderer with checks (unknown fields refused, D-563 copy checks on fixed text); mails and the WhatsApp link read the active version (Wilayah over Nasional over the code default); console "Templat" (list by kind, editor with "Sisipkan isian", preview for a real record or chips, Riwayat versi, reset) | done | #180 |
| b | **Document and PDF templates:** Typst parts in code with declared editable parts (Tim SIGRAK, Nasional); school letterhead and signatures in Pengaturan sekolah (operator proposes, principal approves), images through storage; Typst compiles on save; a generated document stores its template version | done | #182 |
| c | **AI content templates (D-013):** prompt-instruction overrides as immutable versions, Tim SIGRAK only (`templates.*`); waits for the content core P5-04, since no content template exists yet (D-585); first decide how the planned AI-content columns of `data-model.md` (Content: `code_ref`, `first_used_at`, FK from `generations`) map onto the shared `template_versions` table | todo (after P5-04) | — |

## Part a plan (D-585)

`database` first (the backend tests need its migration), then `backend` and `frontend` in parallel on the contract below; files do not overlap. `technical-writer` last.

1. `database` — migration `template_versions` (§17): `id`, `template_kind` (`message`, `document`, `ai_content`), `template_key`, `part` (text, null for a whole message), `school_id` FK null, `region_id` FK null (at most one of them set; both null = Nasional), `version` int, `body` jsonb, `status` (`active`, `retired`), `default_hash` text, `change_request_id` FK, `created_by_staff_id`, `created_by_user_id`, timestamps; at most one `active` row per (`template_kind`, `template_key`, `part`, `school_id`, `region_id`) (partial unique index, nulls not distinct). RLS like `text_overrides`: the school role reads Nasional and Wilayah rows and its own school's rows; writes only through the apply path. A statement trigger bumps the `templates` stamp through `config_bump_stamp` (and `templates:school:<id>` for school rows, used in part b). `setting_change_items.subject_kind` and `config_versions.subject_kind` already accept `template` (check; add if not); `staff_activity_logs.subject_type` accepts `template` (check). Grants and the read-only support role as for `text_overrides`. Regenerate `database/schema.ts`.
2. `backend` — `app/configuration/templates/` : registry of message templates in code (key, channel `email` / `whatsapp`, fields whitelist with Indonesian labels and a sample-free description, default body built from the current lang keys through `texts.translatorFor`, so a text override still shows until a template version exists), body shape per channel (email: `subject`, `heading`, `paragraphs[]`, `actionLabel`, `footnotes[]`; WhatsApp: `text`), field syntax `{nama_field}` (unknown or malformed fields refused, required fields such as the action link must stay), the copy checks of `copy_checks.ts` on every fixed text, 2,000 characters per text; resolver (Wilayah of the recipient's school → Nasional → code default) cached on the `templates` stamp like `texts.ts`; `template` subject in `changes.ts` and `history.ts` (key = template key, target Nasional or a Wilayah; value = body, clear = reset to the code default) with `message_templates.manage` reaching the target, every non-Pemilik change waiting for Pemilik; default hash stored and checked at apply as for texts (default changed while waiting → `failed`); packages carry Nasional message templates. Mails (`app/mails/*`) build their content through the resolver; the WhatsApp reply link (`whatsAppUrl`) gets the template's text as `?text=`. Console controller `app/controllers/staff/templates_controller.ts` and routes (`/templat`, read with `settings.view` or `message_templates.manage`; change with `message_templates.manage`): list, detail with body, fields, versions; `POST /templat/periksa` (checks), `POST /templat/pratinjau` (render for a real record the staff member may view, picked by id, else fields as chips), `POST /templat` (propose, redirect to Ringkasan). Ringkasan, Persetujuan and Riwayat versi name template items. Lang strings in `resources/lang/id/configuration.json` under `configuration.templates.*`. Tests.
3. `frontend` — `inertia/pages/console/templates.tsx` (list by kind, Pesan only in part a; Dokumen dan PDF and Konten AI shown as "Segera hadir" or hidden), the two-pane editor with "Sisipkan isian" chips, inline checks on blur and save, live preview, "Pratinjau untuk", Riwayat versi link, "Kembalikan ke bawaan", Jadwalkan, phone read-only with the note "Editor templat paling nyaman di laptop."; template items named on Persetujuan, Ringkasan and Riwayat versi; nav entry under Pengaturan; UI strings in a new `resources/lang/id/templates.json`; component tests; screenshots at 360 and 1280 px.
4. `technical-writer` — `configuration-model.md` §15, `admin-panel.md` §14, `data-model.md`, `developer-handbook.md` and their Indonesian PDFs.
5. Review: `qa` and `security` on the diff.

## Part a contract (backend ↔ frontend)

Body shape: email `{ subject, heading, paragraphs: string[], actionLabel: string | null, footnotes: string[] }`; WhatsApp `{ text }`. A field is written `{nama_field}`. Segments (for chips and preview): `Array<{ type: 'text', value } | { type: 'field', name, label, filled?: string }>`.

- `GET /templat` (route `console.templates.index`) → page `console/templates`: `kinds` `[{ kind: 'message' | 'document' | 'ai_content', available: boolean }]` (only `message` available in part a); `rows` `[{ key, channel: 'email' | 'whatsapp', nameKey, descriptionKey, source: 'default' | 'national', regionOverrides: number, status: 'active' | 'default_changed' | null, updatedAt }]`; `filters` `{ q, channel }`; `can.manage`.
- `GET /templat/:key` (`?konteks=` as the console context picker; Nasional or a Wilayah) → page `console/template_edit`: `template` `{ key, channel, nameKey, descriptionKey, fields: [{ name, label, required }], defaultBody, currentBody, source: 'default' | 'national' | 'region', status, version | null, startsAt | null }`; `target` `{ level: 'global' | 'province' | 'regency' | 'district', regionId | null, regionName | null }`; `previewRecords` `[{ id, label }]` (real records the staff member may view, at most 20, empty when none); `historyHref`; `can.manage`.
- `POST /templat/periksa` (JSON `{ key, body }`) → `{ problems: [{ path, rule, message }] }` (`path` like `subject`, `paragraphs.1`, `text`).
- `POST /templat/pratinjau` (JSON `{ key, body, recordId? }`) → `{ preview: { [path]: Segment[] }, withRecord: boolean }`; refused 422 `{ problems }`.
- `POST /templat` (form `{ key, level, region_id?, body` (JSON string) `| reset=1, starts_at? }`) → redirect to Ringkasan perubahan like `texts_controller`; refusals as field errors.
- Change items: `subjectKind: 'template'`, `subjectKey` = template key; Ringkasan, Persetujuan and Riwayat versi get `templateName` (lang key) and the old and new body for a diff per path.

## Part b plan (D-586)

`database` and `devops` first, in parallel (the backend tests need the migration and a Typst CLI in CI); then `backend` and `frontend` in parallel on the contract below; files do not overlap. `technical-writer` last.

1. `database` — migration: the school policies on `setting_change_items` and `config_versions` accept `subject_kind = 'template'` for the school's own rows (`level = 'school'`, `school_id = app_school_id()`, `subject_key IN ('school_letterhead', 'school_signers')`) next to `setting` and `text`; `staff_activity_logs` and the school activity log accept template rows if their CHECKs list subjects (check). `template_versions` needs no new column (school `document` rows are already written under the app role). Down migration restores the old policies. Regenerate `database/schema.ts` if it lists policies (it lists columns only; check).
2. `devops` — `ci.yml`: install the Typst CLI 0.15.1 pinned by sha256 (as the `Dockerfile`) and `fonts-liberation` in the test job; set `TYPST_FONT_PATHS` to the Liberation folder with `TYPST_IGNORE_SYSTEM_FONTS=true` and `TYPST_IGNORE_EMBEDDED_FONTS=true` as in the image. Check the image sets the same variables for the `web` role (the compile on save runs in `web`). `.claude/cloud/setup.sh` installs the pinned version too.
3. `backend` —
   - `resources/typst/frame.typ` (the shared print frame: paper A4 or F4 (215 × 330 mm), font Liberation Sans or Serif, letterhead image at most 4 cm high on the first page, signature block from the signers, footer line with page numbers) and `resources/typst/sample.typ` (a sample page: heading and two paragraphs of neutral text, a two-column signature block, no pupil data). Every text and value is read from `data.json` (`json("data.json")`) and placed as a string, never spliced into source.
   - `app/services/documents/typst_compiler.ts`: writes a fresh temp folder (`main.typ`, `frame.typ`, `data.json`, the letterhead image copied in), runs `typst compile --root <tmp> --format pdf|png --ppi 110` with the pinned font settings from the environment, no package downloads, a 15-second limit (kill on timeout), at most two compiles at once per process, the temp folder removed afterwards; returns the bytes or a refusal `compile_failed` (the Typst message is logged, not shown).
   - `app/configuration/templates/documents.ts` (registry of document templates): `print_frame` with parts `footer` (`{ text }`, fields `{nama_sekolah}`, `{tanggal_cetak}`, `{halaman}`, `{jumlah_halaman}`; `{halaman}` required) and `signature` (`{ placeDate, acknowledgement }`, fields `{tempat}`, `{tanggal}`), Nasional only, defaults from lang keys through `texts.translatorFor`; school templates `school_letterhead` (`{ file: { path, sha256, mime, width, height, bytes } }`) and `school_signers` (`{ signers: [{ role: 'principal' | 'other', title, name, nip | null }] }`, 1 to 3, the first the principal; title one line with the copy checks, name per the `sigrak-web` name rules, NIP 18 digits or empty). Body checks reuse `body.ts` (fields, copy checks, 2,000 characters, one line, no addresses). Change items: `subject_kind 'template'`, `subject_key` = `print_frame.footer`, `print_frame.signature`, `school_letterhead` or `school_signers` (the part is encoded in the key); target Nasional for the frame, the school for the school templates; default hash as in part a.
   - Resolver: `documentTemplates(schoolId, { stamp? })` → the frame parts (Nasional version or default), letterhead and signers (school version or none), with the version ids as the `template_stamp` `{ print_frame.footer: id | 'default:<hash>', … }`; with a stamp it loads exactly those versions (a reprint). Cached on the `templates` and `templates:school:<id>` stamps.
   - Change flow: `template` items for a school in `changes.ts` and `history.ts`: the operator proposes, the principal approves, the principal's own change applies after the summary (`schoolApproval = principal`); the Nasional frame parts with `document_templates.manage` reaching every school, every non-Pemilik change waiting for Pemilik; every propose and apply compiles the sample page and refuses on failure.
   - Letterhead upload: storage purpose `letterhead` (`personalData: false`, `publicRead: false`, private disk); the file is checked by its content (PNG or JPEG signature, dimensions read from the header), D-031 rules, stored under a name from its sha256 at propose time; an image route for the school's own members; a daily prune removes letterhead files no version and no open request names, more than a day old; replacing a draft never deletes a file.
   - Registry settings `print.paper` (`a4`, `f4`, default `a4`) and `print.font` (`arial`, `times_new_roman`, default `arial`) at levels `global` and `school`, ordinary (no approval), in the `settings` group of the Pengaturan tab.
   - Console: the Templat list's "Dokumen dan PDF" kind becomes available with the frame parts; `GET /templat/:key` accepts the part keys; `POST /templat/periksa`, `/templat/pratinjau` and `/templat` take document bodies; the preview of a document part is the sample page as PNG.
   - School: routes and controller for "Kop dan tanda tangan" in Pengaturan sekolah (contract below); Ringkasan, Menunggu persetujuan, Aktivitas and Riwayat versi name template items.
   - Lang strings in `resources/lang/id/configuration.json` (`configuration.templates.documents.*`) and the Typst texts in `resources/lang/id/print.json`. Japa tests: compiler (success, a broken source, timeout), body rules, upload checks (wrong type by content, too narrow, wrong ratio, too big), change flow (operator waits for principal, principal applies, a staff proposal to a school refused, Nasional frame part waits for Pemilik), RLS (a school reads and writes only its own rows and items), stamp and reprint, prune.
4. `frontend` — console `templates.tsx` and `template_edit.tsx`: the "Dokumen dan PDF" kind with the frame parts, an editor for `{ text }` and `{ placeDate, acknowledgement }` with "Sisipkan isian", checks on blur and save, and the PNG preview of the sample page (loading and error states); school page `inertia/pages/school/settings_print.tsx` (tab "Kop dan tanda tangan" in Pengaturan sekolah): letterhead upload with the rules shown before upload, client-side checks of type, size and ratio, the current letterhead, "Kembalikan ke bawaan" (no letterhead); signers editor (1 to 3 rows, the principal first, NIP optional); "Pratinjau" with the sample page; "Lanjut ke ringkasan"; the "Menunggu persetujuan" badge and the operator note "Perubahan ini perlu disetujui kepala sekolah."; complete on phone (D-562). UI strings in `resources/lang/id/templates.json` and `resources/lang/id/school_settings.json` (check the existing file names). Component tests; screenshots at 360 and 1280 px.
5. `technical-writer` — `configuration-model.md` §15 (a new §15.2 Document templates), `admin-panel.md` §14 and §16, `data-model.md` (`school_print_settings` and `letterheads` now as settings and `template_versions` rows, D-586), `developer-handbook.md` (Typst compile service) and their Indonesian PDFs.
6. Review: `qa` and `security` on the diff.

## Part b contract (backend ↔ frontend)

Document body shapes: `print_frame.footer` `{ text }`; `print_frame.signature` `{ placeDate, acknowledgement }`; `school_signers` `{ signers: Array<{ role: 'principal' | 'other', title, name, nip: string | null }> }`; `school_letterhead` is a file, sent as multipart.

Console (Tim SIGRAK):
- `GET /templat` → `kinds` has `document` with `available: true`; `rows` with `kind: 'document'` carry `{ key: 'print_frame.footer' | 'print_frame.signature', kind, channel: null, nameKey, descriptionKey, source, regionOverrides: 0, status, updatedAt }`; `filters.kind` (`message` default, `document`).
- `GET /templat/:key` with a document key → `template` `{ key, kind: 'document', channel: null, nameKey, descriptionKey, fields, defaultBody, currentBody, source, status, version, startsAt }`, `target` Nasional only, `previewRecords` `[]`.
- `POST /templat/periksa` → as part a.
- `POST /templat/pratinjau` with a document key → `{ image: 'data:image/png;base64,…', withRecord: false }`; refused 422 `{ problems }` (including `compile_failed`).
- `POST /templat` → as part a.

School (Pengaturan sekolah, operator and principal):
- `GET /pengaturan-sekolah/kop-dan-tanda-tangan` (route `school_settings.print`) → page `school/settings_print`: `letterhead` `{ imageUrl, width, height, version, updatedAt } | null`, `signers` `{ signers, version | null }`, `pending` `{ letterhead: boolean, signers: boolean }`, `headTitle` (the school's term for the head, the default title of the principal row), `rules` `{ minWidth: 2000, maxWidth: 8000, minRatio: 4, maxRatio: 8, maxBytes: 2097152, types: ['image/png', 'image/jpeg'] }`, `print` `{ paper, font }` (read-only here; changed in the Pengaturan tab), `can` `{ propose, approve }`.
- `POST /pengaturan-sekolah/kop-dan-tanda-tangan/pratinjau` (multipart: optional `letterhead` file, optional `signers` JSON string) → `{ image }` or 422 `{ problems: [{ path, rule, message }] }`.
- `POST /pengaturan-sekolah/kop` (multipart `letterhead` file, or `reset=1`) → redirect to the Ringkasan of Pengaturan sekolah; refusals as field errors on `letterhead`.
- `POST /pengaturan-sekolah/penanda-tangan` (form `signers` JSON string, or `reset=1`) → redirect to the Ringkasan; refusals as field errors (`signers.0.name`, …).
- `GET /pengaturan-sekolah/kop/:sha256/gambar` → the image of a letterhead version or of a waiting request of the member's own school (`private, no-store`).
- Ringkasan, Menunggu persetujuan, Aktivitas and Riwayat versi: template items carry `templateName` (lang key), and for signers the old and new rows, for the letterhead the old and new image URLs.

## Interview answers (2026-12-16)

| Round | Question | Answer | Decision |
|---|---|---|---|
| 3 | Message fields from a whitelist, no web or email address in fixed text | Yes | D-585 |
| 3 | Wilayah versions only for messages sent for one school | Yes | D-585 |
| 3 | No stored signature images; school sets letterhead and signers (operator proposes, principal approves) | Yes | D-586 |
| 3 | Paper and font set by the operator without approval | Yes | D-586 |

## Done when

- [x] Part a: message templates editable, previewed, versioned and approved through the change flow; mails and the WhatsApp link use them; tests, lint and build green; qa and security passed
- [x] Part b: document and PDF templates: one Typst print frame with Nasional text parts, school letterhead and signers through the change flow, compile on save, server preview, template stamp; tests, lint and build green; qa and security passed with notes
- [ ] Part c: AI content templates (after P5-04)

## Result

- **Part a (#180):** table `template_versions` (RLS: the school role reads Nasional and Wilayah message and document rows and its own document rows, never `ai_content`, and not the creator or change-request columns); `app/configuration/templates/` (registry of 13 message templates with field whitelists, body checks including one-line titles and no addresses in fixed text, resolver Wilayah → Nasional → code default, `template` change items, packages); every mail through a `MailWriter`, the WhatsApp links with prefilled text; console Templat (list, editor, preview, Riwayat versi, reset). Only the school invitation and the help reply take a Wilayah version (D-585). qa: changes needed, all findings fixed; security: pass with notes, all fixed. Defaults for the owner: D-585.

- **Part b (#182):** `app/configuration/templates/documents.ts`, `document_store.ts`, `document_resolver.ts` (frame parts `print_frame.footer` and `print_frame.signature`, Nasional only; school `school_letterhead` and `school_signers`; `template_stamp` for reprints); `app/services/documents/` (Typst compiler with an allow-listed env, 15 s kill, one compile in `web`, two lanes with checks ahead of previews, one check and one preview per account, `compile_busy` and `compile_failed`; sample page; letterhead checks by content, EXIF rotation refused, metadata and ICC profile stripped, private disk under the school's prefix, daily prune); `resources/typst/`; RLS migrations `1766200000001` and `1766300000001`; school page Kop dan tanda tangan and console Dokumen dan PDF; paper and font as school settings; CI installs Typst 0.15.1. Five review rounds: qa and security findings fixed. Defaults for the owner: D-586. Follow-up for P5-04: a zoomed crop of the edited part under the preview page (the 8 pt footer is hard to read at preview size), re-encode letterheads once an image library arrives, persist stamps only from a successful national read, re-check a file's age just before the prune deletes it.

## Next session

Part b is done (#182). Part c (AI content templates) waits for P5-04; start it when P5-04 is merged.
