# RS-76 — Editable templates

- **Phase:** R (side task, before R5, D-566)
- **Status:** in-progress
- **Tier:** high (D-542): a new table with row-level security, who may change which template at which level (permissions), and the Pemilik and principal approval of the change flow.
- **Owner:** — (part b next)
- **Agents and skills:** orchestrator (main session); `database` (migration, RLS, stamp trigger), `backend` (template registry, renderer, change flow, mail and WhatsApp wiring, console controller, tests), `frontend` (console screen), `technical-writer` (doc sync), `qa` and `security` for the review; skills `sigrak-session`, `sigrak-web`, `sigrak-ui`, `sigrak-feedback`, `bahasa-indonesia-plain`, `sigrak-review`
- **Approver:** developer (code, D-541); owner for the defaults marked "owner to confirm"
- **Approving PR:** one per part: a #180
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
| b | **Document and PDF templates:** Typst parts in code with declared editable parts (Tim SIGRAK, Nasional); school letterhead and signatures in Pengaturan sekolah (operator proposes, principal approves), images through storage; Typst compiles on save; a generated document stores its template version | todo | — |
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

## Done when

- [x] Part a: message templates editable, previewed, versioned and approved through the change flow; mails and the WhatsApp link use them; tests, lint and build green; qa and security passed
- [ ] Part b: document and PDF templates
- [ ] Part c: AI content templates (after P5-04)

## Result

- **Part a (#180):** table `template_versions` (RLS: the school role reads Nasional and Wilayah message and document rows and its own document rows, never `ai_content`, and not the creator or change-request columns); `app/configuration/templates/` (registry of 13 message templates with field whitelists, body checks including one-line titles and no addresses in fixed text, resolver Wilayah → Nasional → code default, `template` change items, packages); every mail through a `MailWriter`, the WhatsApp links with prefilled text; console Templat (list, editor, preview, Riwayat versi, reset). Only the school invitation and the help reply take a Wilayah version (D-585). qa: changes needed, all findings fixed; security: pass with notes, all fixed. Defaults for the owner: D-585.

## Next session

Part b (document and PDF templates) on a new branch `rs/rs-76b-<slug>`. Read the part b notes in *Parts* first: school policies on `setting_change_items` and `config_versions` list only setting and text, so part b needs a migration adding `template` there; change items have no `part` column, so encode the part in `subject_key`.
