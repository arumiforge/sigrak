# RS-77 — Console structure and school settings

- **Phase:** R (side task, before R5, D-566)
- **Status:** done
- **Tier:** medium (D-542): screens, navigation and read paths on the RS-73 core; no new table with row-level security and no change to who may change what. A part that adds a new write path or changes a permission check is raised to high in its row. Part c is high (owner, 2026-12-17: restore and secrets). Part d is high: it changes the approval write (approve over a changed value, per-row results) and sends the Darurat email (D-592).
- **Owner:** — (done)
- **Agents and skills:** orchestrator (main session); `frontend` (shell, panels, pages, component tests), `backend` (shared props, user settings, palette sources, controllers, Japa tests), `technical-writer` (doc sync, last part), `qa` for the review (`security` too for a part raised to high); skills `sigrak-session`, `sigrak-ui`, `sigrak-feedback`, `sigrak-web`, `bahasa-indonesia-plain`, `sigrak-review`
- **Approver:** owner (UI/UX, D-541); developer for the code; owner for the defaults marked "owner to confirm"
- **Approving PR:** one per part (table below)
- **Depends on:** RS-71 part b (done), RS-73 (done), RS-74 (done), RS-75 (done), RS-76 parts a and b (#180, #182)
- **Can run in parallel with:** RS-90…RS-100 (other session; no shared files besides the agent files)
- **Context budget:** large; split into five parts, one per session (D-556). The build and the reviews go to sub-agents.

## Goal

Build `docs/drafts/admin-panel.md` §2–§10, §16–§18 (D-565, D-569) on the RS-73 core: the console grouped by service with "Semua layanan", favourites and breadcrumbs, a context picker every page follows, the palette over settings and actions, resource detail pages with fixed tabs, the central and per-resource logs with restore, the full Persetujuan inbox for Pemilik, and "Pengaturan sekolah" in the app with the same patterns.

## Read first

- `docs/drafts/admin-panel.md` (only the sections of the part)
- `docs/agent/decisions/product.md`: D-501, D-505, D-506, D-510, D-560, D-561, D-562, D-565, D-569, D-582
- `docs/drafts/configuration-model.md` §5 (resolution), §7–§11 for parts b–d
- The code paths named in the part's plan

## Parts

One part per session; each part is its own PR, reviewed by `qa` and merged before the next starts.

| Part | Scope | Status | PR |
|---|---|---|---|
| a | **Shell and navigation (§2, §3):** console groups of D-569 in this order after Ringkasan and Persetujuan: Favorit, Sekolah dan pengguna, Konten dan kurikulum, Bantuan, Bisnis (hidden while empty), Pengaturan, Tim dan akses, Sistem; `SettingsTabs` goes and the Pengaturan pages become sidebar items; Persetujuan item at the top with a count (Pemilik: every waiting usulan; others: their own); "Semua layanan" panel (desktop) and sheet (phone) with search over labels, descriptions and palette keywords, star to pin; favourites per person in `user_settings` with "Naikkan" / "Turunkan"; breadcrumbs group › service › record › tab, phone shows only the parent link; staging bar with `--env-staging` and "[Staging]" in the tab title; the palette's "Pergi ke" gains "Semua layanan" | done | #183 |
| b | **Context picker and palette (§4, §5):** shared context resolver (`?konteks=global`, `wilayah-<id>`, `sekolah-<id>`; scope-checked; last context per person in `user_settings`; staff with a region scope start in their region); picker in the top bar with colour, icon and level word, popover or sheet with search, Nasional, the last five and grouped results; the settings, switches, texts and templates pages read it; "Sama untuk semua konteks" chip on pages without levels; unsaved-edits dialog; palette groups "Pengaturan" (registry entries by power, opens the editor with `?cari=`) and "Tindakan" (opens the same Ringkasan, never applies); data search adds Wilayah and Usulan perubahan | done | #192 |
| c | **Resource pages and logs (§6, §10):** shared detail header and fixed tabs (`?tab=ringkasan|pengaturan|aktivitas|riwayat-versi`); `school.tsx`, `staff_member.tsx`, `help_request.tsx` move to it; one activity-log component used by the central log and the Aktivitas tabs; central log on the data table with filters who, what, when, school, type and context and saved views; a row opens a side sheet with the diff, approver and usulan link; "Pulihkan" one value through the Ringkasan (secrets show "Diganti (rahasia tidak ditampilkan)" and no restore); Riwayat versi tab with "Bandingkan" and "Pulihkan versi ini" | done | #193 |
| d | **Persetujuan inbox (§8, §9):** tabs Menunggu, Terjadwal, Selesai, Usulan saya; item type and name for every subject kind (setting, switch, text, template, role, package, layer proposal); "Darurat" pinned with an email to Pemilik (D-569); stale banner with three values and "Setujui dengan nilai sekarang berubah"; bulk approve and reject with one reason and one code, partial failures kept selected; "Batalkan jadwal"; phone detail page with the code in a bottom sheet. High tier: changes the approval write (D-592) | done | #199 |
| e | **Pengaturan sekolah and closing (§16–§18):** tab row Pengaturan, Kop dan tanda tangan, Persetujuan (principal), Log pengaturan with the principal's count; the §7 editor pattern there (groups, search, accordion on phone, sticky bar); log rows show staff as "Tim SIGRAK" with role; screen states of §17 checked on every page of RS-77; doc sync (`admin-panel.md`, `developer-handbook.md` §4.10 and §5.9, `docs/agent/feature-inventory.md`, the owner's handbook, their PDFs); task done | done | #201 |

## Part a plan

`backend` and `frontend` in parallel on the contract below; files do not overlap.

1. `backend` —
   - Registry: `nav.console_sections` default to the D-569 groups (`schools`, `content`, `support`, `business`, `settings`, `team`, `system`) with the item keys of `admin-panel.md` §3; a stored value with any unknown group key (the old six-group shape) is replaced by the new default as a whole (D-587). Check `app/configuration/registry/appearance.ts` and its tests.
   - Per-person setting `display.console_favorites` (list of console item keys, at most 12, user level, ordinary) next to `display.sidebar_collapsed`, with `PUT /akun/favorit` (or the route family `display.sidebar_collapsed` already uses) taking the whole ordered list; unknown keys dropped on save.
   - Shared props on `admin.`: `consoleFavorites: string[]`, `approvalCount: number` (Pemilik: waiting requests he may decide; other staff: their own waiting ones; cached per request only), `appEnvironment: 'production' | 'staging' | 'development' | 'test'` from `APP_ENV`.
   - Lang: `resources/lang/id/nav.json` group labels (`nav.sections.console.*` or the existing key family) and the item descriptions for "Semua layanan" (`nav.console.descriptions.*`, one plain sentence each, EYD V).
   - Japa tests: section default and old-value fallback, favourites save and validation, the count for Pemilik and for other staff, `appEnvironment`.
2. `frontend` —
   - `inertia/lib/navigation.ts`: the new groups and the Pengaturan items (Pengaturan, Integrasi, Model AI, Tautan komunitas, Sakelar fitur, Teks dan istilah, Templat, Paket pengaturan) as sidebar items; Persetujuan as a top item with a count badge; a "Favorit" group built from `consoleFavorites`; `crumbsFor` extended to group › service › record › tab (record and tab given by the page through the shell state); unit tests.
   - Remove `inertia/components/settings_tabs.tsx` and its uses on the console Pengaturan pages (the app's `school_settings_tabs.tsx` stays).
   - "Semua layanan": button at the top of the sidebar (icon rail: icon only with tooltip) and a palette command; wide panel on desktop, full-height sheet on phone; focus in the search field; group columns with icon box, name, description and a star button "Sematkan ke favorit" / "Lepas dari favorit"; Esc closes; empty search result copy.
   - Favourites: the Favorit group with an item menu "Naikkan", "Turunkan", "Lepas dari favorit"; optimistic save; empty text "Sematkan layanan yang sering Anda buka dari Semua layanan."
   - Staging bar (D-567, D-569): token `--env-staging` in the theme (light and dark, AA), striped, never dismissible, "Staging. Perubahan di sini tidak sampai ke sekolah." with a link to Paket pengaturan for staff who may open it; the document title starts with "[Staging]".
   - Phone: menu sheet shows the same groups; breadcrumbs show only "‹ <parent>".
   - UI strings in `resources/lang/id/nav.json` (and `common.json` if needed); component tests; screenshots at 360 and 1280 px (light and dark for the staging bar).
3. Review: `qa` and `security` on the diff with this file and D-565, D-569, D-505, D-506.

## Part a contract (backend ↔ frontend)

- Shared props on `admin.` pages: `consoleFavorites: string[]` (ordered item keys), `approvalCount: number`, `appEnvironment: string`.
- `navigation.consoleSections` keeps its shape `Record<groupKey, itemKey[]>`; group keys `schools`, `content`, `support`, `business`, `settings`, `team`, `system`; group label key `nav.sections.console.<groupKey>` (frontend checks the existing family and uses it).
- Favourites save: `PUT /akun/favorit-konsol` (route `console.favorites.update`), JSON `{ keys: string[] }` → `204`; refused `422 { errors }` only for a non-array body; unknown or not-permitted keys are dropped silently, at most 12 kept.
- Item description key: `nav.console.descriptions.<itemKey>`.

## Part b plan

Tier medium: reads, screens and one per-person preference (like part a's favourites); no new write path for settings and no change to who may change what. Defaults in D-588 (owner to confirm):

- A console page in a Wilayah or Sekolah context shows the **effective value and its source** for that context; settings and texts stay editable only at Nasional (their writes are unchanged), with the note "Nilai untuk konteks ini. Ubah di tingkat Nasional." Pages that already write per level keep doing so (switch detail targets, template editor `?konteks=wilayah-<id>`). Per-level edits in `/pengaturan` come with the §7 editor, follow-up RS-83 (high tier).
- Context ids are the console's numeric ids (`wilayah-<regions.id>`, `sekolah-<schools.id>`), as the template editor already uses.
- Colours: Nasional `--primary` (globe), Wilayah `--category-4` (map), Sekolah `--category-5` (school), with a 3 px line under the top bar.

`backend` and `frontend` in parallel on the contract below; files do not overlap.

1. `backend` —
   - `app/configuration/shared/console_context.ts`: parse `global`, `wilayah-<id>`, `sekolah-<id>`; resolve the request's context: a valid `?konteks` inside the person's scope wins, else the remembered one if still in scope, else home (staff whose scope reaches every school: Nasional; staff with a region or school scope: their first region, or their school). The scope is the union of the person's role scopes (D-338, `app/staff/access.ts`); a context outside it is never used (falls back silently). Staff without an all-schools scope never get `global`.
   - Per-person setting `display.console_contexts` (user level, ordinary, list of context params, newest first, at most 5) next to `display.console_favorites`; `PUT /akun/konteks-konsol` stores one.
   - Shared prop `consoleContext` on `admin.` pages and the context search endpoint (contract).
   - Pages read it: `/pengaturan` (each field's effective value and source for the context, `contextEditable`), Sakelar fitur list (each switch's effective state for the context), Teks dan istilah list (effective value and source), Templat list (source per template; a Wilayah context links to that level's editor), Sekolah list (filtered to the context's region or school).
   - Palette (`app/palette/`): data groups `regions` (name or Kemendagri code, in scope, opens the Sekolah list in that context) and `setting_changes` (usulan by key label or proposer, only those the person may see on Persetujuan, opens Persetujuan); new group `settings` from the registry: entries the person may view (the entry's staff power or `settings.view`), matched on label, key, help text and group label, `href` the page that edits it (`/pengaturan?cari=<key>` for its fields; other pages by key prefix; else `/pengaturan/riwayat?key=<key>`), carrying the current `konteks`; subtitle the group label and the source badge text for the context.
   - Japa tests: parse, scope fallbacks (region staff, out-of-scope param, no global for scoped staff), remember and the five-item cap, context search in scope, each page's context read, palette groups by power and scope.
2. `frontend` —
   - `inertia/components/shell/context_picker.tsx`: trigger in the top bar (icon, colour dot, full name; label "Konteks: Wilayah, Kabupaten Kudus"), 3 px colour line; popover (desktop) or bottom sheet (phone) with search "Cari wilayah, sekolah, atau NPSN", Nasional (only when allowed), the last five, results grouped Provinsi, Kabupaten/kota, Kecamatan, Sekolah; picking saves (`PUT`) and reloads the page with `?konteks=`; links in the console keep `konteks` (helper in `inertia/lib/console_context.ts`).
   - "Sama untuk semua konteks" chip next to the title on console pages without levels (a list in `console_context.ts` of the pages that follow the context).
   - Unsaved edits: a small registry hook (`useUnsavedEdits`) the settings, texts and template editor pages set while dirty; changing context then asks first (tier 4 dialog "Perubahan belum disimpan", focus on "Tetap di sini").
   - Pages: `/pengaturan` shows `SourceBadge` per field for the context, read-only with the note outside Nasional, `?cari=<key>` scrolls to and highlights the field; Sakelar fitur, Teks dan istilah, Templat and Sekolah lists show the context's state or source.
   - Palette: groups "Pengaturan" (server results) and "Tindakan" (client: "Matikan fitur…" opens Sakelar fitur, "Ganti konteks…" opens the picker, "Buat paket pengaturan", "Buka Persetujuan", each by ability; none applies a change); icons for `regions` and `setting_changes`.
   - UI strings in `resources/lang/id/` (EYD V, "Nasional" per D-582); component and unit tests; screenshots at 360 and 1280 px.
3. Review: `qa` and `security` on the diff with this file and D-565, D-506, D-338, D-582, D-588.

## Part b contract (backend ↔ frontend)

- Shared prop on `admin.` pages: `consoleContext: { param: string; kind: 'global' | 'region' | 'school'; id: number | null; name: string; regionLevel: 'province' | 'regency' | 'district' | null; npsn: string | null; globalAllowed: boolean; recent: ContextOption[] }` where `ContextOption = { param, kind, name, subtitle: string | null, group: 'global' | 'province' | 'regency' | 'district' | 'school' }`; `recent` excludes the current one, at most 5. Nasional's `name` is "Nasional" from lang.
- Context search: `GET /konteks/cari?q=` (route `admin.console.context.search`, palette throttle) → `{ results: ContextOption[] }`, at most 5 per group, only in scope; `q` under 2 characters → `{ results: [] }`.
- Remember: `PUT /akun/konteks-konsol` (route `admin.console.context.update`) JSON `{ konteks: string }` → `204`; `422 { errors }` for a bad format or a context outside the scope.
- `/pengaturan` props: values stay plain; the page gains `sources: Record<settingKey, SourceView>`, `contextEditable: boolean` and `search: string | null` (`?cari`). `SourceView = ({ kind: 'env', name: null } | { kind: 'default' } | { kind: 'value', level, scopeId, scopeName, locked }) & { here: boolean, label: string }`. Rows: switches `contextEnabled`/`contextSource`, texts `contextText`/`contextSource` (page `contextEditable`), templates `contextSource`/`contextHref`; template editor `nationalOnly`.
- Palette search sends the page's `konteks`; response: `SearchResult.group` adds `regions`, `setting_changes`, `settings`; `icon` names `map`, `git-pull-request`, `settings`.
- Pages that follow the context (frontend list): `console/settings`, `console/features`, `console/feature`, `console/texts`, `console/templates`, `console/template_edit`, `console/schools`.

## Part c plan

Tier high (owner, 2026-12-17: restore and secrets): screens and read paths, reviewed by `qa` and `security`. Restore uses the RS-73 routes `POST /pengaturan/riwayat/:version/pulihkan` and `…/perubahan/:request/pulihkan` (Ringkasan, TOTP or usulan) unchanged, so no new write path and no change to who may change what. Decided in D-591 (owner's choice):

- **Tabs per resource:** Sekolah: Ringkasan, Pengaturan, Aktivitas, Riwayat versi. Staf: Ringkasan, Aktivitas, Riwayat versi (its scope versions). Permintaan bantuan: Ringkasan, Aktivitas (no configuration). A tab the person may not open is left out (Aktivitas needs `audit.view`; Riwayat versi and Pengaturan the powers `history()` already asks). An unknown or hidden `?tab=` falls back to Ringkasan.
- **Data per tab:** the server loads only the open tab's data (`tab` prop plus that tab's payload); switching tabs is an Inertia visit with `?tab=` that keeps scroll and replaces history.
- **Pengaturan tab (Sekolah):** read-only (owner, 2026-12-17: one place to change settings): the entries a school can hold with their value and source for `sekolah-<id>`, as the RS-83 §7 editor shows them (`settingsEditor` output), and "Ubah di Pengaturan" → `/pengaturan?konteks=sekolah-<id>`. No editing in the tab, no redirect back to it.
- **A version** in Riwayat versi is one change request (its `config_versions` rows for this resource); rows written without a request are one version each. Numbered 1…n oldest first; waiting or scheduled requests that touch the resource show as "Belum berlaku" without a number. "Bandingkan" shows the resource's values after version A and after version B for every key either touched. "Pulihkan versi ini" puts that version's values back through the existing restore-request route (a single-row version uses restore-version).
- **Central log:** stays on `staff_activity_logs` (`audit.view`). New filters: school (rows whose subject is the school, its help requests and support sessions, and setting changes with a version at that school), type (`subject_type`) and context (Nasional, Wilayah, Sekolah: the level of the change's versions); saved views on table key `console.activity_log`. A `setting_change` row's side sheet lists each item: label, level and target, old → new, approver, the usulan link (`/persetujuan`; selecting it comes with part d) and "Pulihkan" that undoes that change by restoring the key's previous version at that target, hidden when there is none (never for a secret: "Diganti (rahasia tidak ditampilkan)"), behind the tier 4 dialog "Pulihkan nilai … untuk …?".

`backend` and `frontend` in parallel on the contract below; files do not overlap.

1. `backend` —
   - `app/staff/activity/` (new): one query module for the log used by the central page and the Aktivitas tabs (filters, paging, subject names moved out of the controller), the detail for one row, and the resource scopes (school, staff member, help request).
   - `ActivityLogController`: `index` on the module with the new filters; `show` (JSON detail, contract).
   - `app/configuration/resource_history.ts` (new): versions of one resource grouped as above, the compare and the "Belum berlaku" rows, under the same transactions and powers as `consoleHistory`.
   - `SchoolsController.show`, `StaffController.show`, `ConsoleHelpRequestsController.show`: `tab`, `tabs` and the open tab's payload; Ringkasan keeps today's props.
   - Lang: `resources/lang/id/` keys for tab names, filters, type and context labels (EYD V, "Nasional" per D-582).
   - Japa tests: each tab's payload and power gate, the hidden-tab fallback, log filters (school, type, context) and the scope of each resource's Aktivitas, detail with secret masking and `restorable`, version grouping and numbering, compare, "Belum berlaku".
2. `frontend` —
   - `inertia/components/resource/resource_header.tsx` and `resource_tabs.tsx`: icon box, eyebrow, name, status chip, source badge, at most two actions plus "Lainnya"; phone stacks and puts actions in a "Tindakan" bottom sheet; tabs (`motion-tabs` style) scroll sideways on phone; the tab sets the breadcrumb's record › tab (part a shell state).
   - `inertia/components/activity/activity_log.tsx`: the one log component (data table, filters, saved views on the central page only, cards on phone), row side sheet (desktop 560 px, bottom sheet on phone) with the diff, approver, usulan link, "Pulihkan" with the tier 4 dialog; empty and error states of §17.
   - `inertia/components/resource/version_history.tsx`: list, "Bandingkan" (pick two; side by side on desktop, stacked on phone), "Pulihkan versi ini" with the tier 4 dialog; "Baru ada satu versi." and "Belum berlaku".
   - Pages: `console/activity_log.tsx`, `console/school.tsx`, `console/staff_member.tsx`, `console/help_request.tsx` on these components (today's content becomes their Ringkasan).
   - UI strings in `resources/lang/id/` (frontend keys in its own files: `console_resource.json`); component tests; screenshots at 360 and 1280 px of a detail page, the log sheet and the context picker (part b carry-over) against a scratch database, never `.env`'s.
3. Review: `qa` and `security` on the diff with this file and D-565, D-560, D-510, D-582, D-588, D-589, D-591.

## Part c contract (backend ↔ frontend)

- Detail pages (`console/school`, `console/staff_member`, `console/help_request`) add `tab: TabKey` and `tabs: TabKey[]` with `TabKey = 'ringkasan' | 'pengaturan' | 'aktivitas' | 'riwayat-versi'`, plus only the open tab's payload: `activity: ActivityPage` (aktivitas), `versions: VersionHistory` (riwayat-versi), `settings: { groups, fields, editHref: string }` (pengaturan, read-only; `groups` and `fields` as `settingsEditor(staff, exactSchoolContext, lang, { keys })` returns them, keys limited to entries a school can hold; the tab shows values and sources only). Ringkasan keeps today's props; other tabs may omit them except the header facts (`school`, `member`, `request`).
- `ActivityPage = { entries: ActivityEntry[], page: number, lastPage: number, total: number }`; `ActivityEntry = { id, at, staff: string | null, action: string, actionLabel: string, subjectType, subjectId, subjectName: string | null, schoolName: string | null, level: 'global' | 'region' | 'school' | null, summary: string | null, hasDetail: boolean }`. Aktivitas tabs take `?halaman=`.
- Central log `GET /log-aktivitas` props: `filters: { staff: number | null, action: string, from: string, to: string, school: number | null, type: string, context: '' | 'global' | 'region' | 'school' }` (query `staf`, `aksi`, `dari`, `sampai`, `sekolah`, `jenis`, `konteks-log`), `activity: ActivityPage`, `staffOptions`, `actions`, `types: { value, label }[]`, `schoolOptions` comes from `GET /sekolah/cari` (existing palette or picker search; frontend checks which). Saved views: table key `console.activity_log`.
- Row detail: `GET /log-aktivitas/:id` (route `admin.activity_log.show`, `audit.view`) → `{ entry: ActivityEntry, approver: string | null, requestId: number | null, requestHref: string | null, items: { label, target: string, old: string | null, new: string | null, secret: boolean, versionId: number | null, restorable: boolean, restoreHref: string | null }[], details: string | null }`; `restoreHref` is the existing `POST` restore route, `null` when not allowed or a secret.
- `VersionHistory = { versions: { number: number | null, at, staff: string | null, approver: string | null, changeCount: number, state: 'applied' | 'waiting' | 'scheduled', requestId: number | null, versionId: number | null, restoreHref: string | null }[], compare: { a: number, b: number, rows: { label, a: string | null, b: string | null, secret: boolean }[] } | null }`; compare via `?tab=riwayat-versi&banding=<a>,<b>`.

## Part d plan

Tier high (D-592): the approve write changes (an usulan whose value changed is kept waiting, or approved over the new value only with the comparison Pemilik saw), bulk results come back per row, and a Darurat usulan emails Pemilik. Reviewed by `qa` and `security`. Defaults in D-592 (owner confirmed the default).

`backend` and `frontend` in parallel on the contract below; files do not overlap.

1. `backend` —
   - `app/configuration/changes.ts` (`RequestView`, `viewsOf`, `consoleRequests`, `decideAsOwner`): request `kind`, `urgent`, `context`, per item `current` and the request's `fingerprint`; `consoleRequests` orders Menunggu with urgent first, adds the person's own requests as `mine` (every status, newest first, at most 50) and keeps `decided` (Pemilik only, at most 50).
   - Approve: a request with an item whose version moved (`moved`) is neither applied nor closed: result `changed`, it stays `pending_owner`; with its id in `acceptChanged` and the same `fingerprint`, the moved items are rebased to the current version and value inside the same locked transaction, then applied as today. Other stale causes (default hash, scope, registry) keep today's behaviour.
   - `SettingChangesController`: `approve` and `reject` flash `approvalResults` (contract) besides the toast; `GET /persetujuan/:request` (route `admin.approvals.show`) renders `console/approval` (phone detail page; Pemilik any console request, others their own, else 404).
   - Darurat email: after an urgent usulan commits, one mail per active Pemilik account (`app/mails/urgent_approval_mail.ts`, Indonesian, subject "Usulan darurat menunggu persetujuan"), naming the type and the proposer's role and linking to `/persetujuan/<id>`; no values, no secrets, no personal data beyond the role.
   - Lang `resources/lang/id/configuration.json` (or the existing family): type, context and result labels, EYD V, "Nasional" per D-582.
   - Japa tests: kinds, contexts, urgent first, `mine`, `current` with secrets masked, changed kept pending, accept with the right and with a stale fingerprint, bulk mixed results, rejection note required, detail page access, the mail sent once per Pemilik only for urgent and holding no value.
2. `frontend` —
   - `inertia/pages/console/approvals.tsx`: tabs Menunggu, Terjadwal, Selesai, Usulan saya (`?tab=menunggu|terjadwal|selesai|usulan-saya`; staff other than Pemilik see Usulan saya only); data table on desktop (type icon and label, summary, context, author, sent, start date, earlier approval), cards on phone; Darurat rows pinned with chip and icon; select rows → glass bulk bar "Setujui n" / "Tolak n", one reason, one code; failed rows stay selected with the reason at the row; one result toast.
   - Detail: side sheet on desktop (560 px), `console/approval.tsx` page on phone: Ringkasan perubahan rows, note, author, earlier approval; stale banner (tier 5) with "Saat diusulkan", "Sekarang", "Usulan" and the button "Setujui dengan nilai sekarang berubah"; "Tolak" asks a required reason; TOTP field in the sheet, in a bottom sheet on phone (`inputmode="numeric"`, `autocomplete="one-time-code"`); "Tarik usulan" for one's own waiting usulan; "Batalkan jadwal" on Terjadwal with a tier 4 dialog.
   - Palette usulan rows open `/persetujuan/<id>` on phone and select the row on desktop (`?usulan=<id>` opens the sheet).
   - UI strings `resources/lang/id/console_approvals.json`; component tests; screenshots at 360 and 1280 px against a scratch database, never `.env`'s.
3. Review: `qa` and `security` on the diff with this file and D-560, D-561, D-568, D-569, D-582, D-592.

## Part d contract (backend ↔ frontend)

- `RequestView` adds `kind: 'setting' | 'feature' | 'text' | 'template' | 'role' | 'package' | 'layer' | 'mixed'` (layer and package by origin; else the items' subject, `role_power` and `staff_scope` → `role`; several → `mixed`), `urgent: boolean`, `context: { level: 'global' | 'region' | 'school' | 'mixed'; name: string | null }` (`name` the region or school name, "Nasional" from lang for global, null for mixed), `fingerprint: string` (opaque; changes when any item's current version or value changes; sent only for usulan waiting for Pemilik and only to Pemilik, else empty), and per item `current: SettingValue | null` (the value now, masked like `old`, only when `moved`) and `readable: boolean` (false when the server would close rather than apply the item: target gone, scope guard failing, secret no longer opens; the UI then hides "Setujui dengan nilai sekarang berubah").
- `console/approvals` props: `waiting`, `scheduled`, `decided`, `mine: RequestView[]`, `can: { decide, propose }`, `staffId`, `twoFactorEnabled`, `selected: number | null` (`?usulan=`, read leniently: anything but a positive integer is null), `results: ApprovalResult[] | null` (flash). `ApprovalResult = { id: number; status: 'applied' | 'scheduled' | 'rejected' | 'changed' | 'stale' | 'failed' | 'skipped' }`; the text comes from `console_approvals.json` `results.<status>`.
- `POST /persetujuan/setujui` JSON or form `{ ids: number[], code: string, acceptChanged?: { id: number, fingerprint: string }[] }`; `POST /persetujuan/tolak` `{ ids: number[], note: string }` (note required, 1–500); both redirect back to `/persetujuan` with the toast and `results`.
- `GET /persetujuan/:request` → `console/approval` with `{ request: RequestView, can, staffId, twoFactorEnabled, results }`.
- "Tarik usulan" and "Batalkan jadwal": the existing `POST /persetujuan/:request/tarik`.

## Part e plan

Tier medium (D-593): screens and read paths. The school editor sends its edits through the existing draft route `POST /pengaturan-sekolah/ubah` (already 1–50 items), approve and reject keep their routes and checks, and nothing changes who may change what. Much of §16 exists since RS-73 part e, RS-75 part c and RS-76 part b (tabs component, Kop dan tanda tangan, Persetujuan, Log pengaturan with "Tim SIGRAK" by role, D-568); part e closes the gaps. Defaults in D-593 (owner confirmed).

`backend` and `frontend` in parallel on the contract below; files do not overlap. `technical-writer` after both.

1. `backend` —
   - `SchoolSettingsController.index`: add the registry group of each setting and the group list (contract), the code default as text, and `search` from `?cari=`; today's props stay.
   - Shared prop for `app.` pages: `schoolApprovalCount` (principal: requests of the school waiting for the principal; others: 0; lazy, one count query).
   - `ApprovalsController.log`: check that support-session rows never show (D-341) and that staff read "Tim SIGRAK" with their role (D-568); a test for each.
   - Part d carry-over test nits in `tests/**/approvals_inbox.spec.ts`: the `off(key)` helper must not turn `early_access` on; drop the palette assertion on the word "fingerprint".
   - Lang `resources/lang/id/configuration.json` (or the existing family): group labels if missing, EYD V.
   - Japa tests: groups and defaults on the index, `search`, the count for the principal and the operator, the log rules above.
2. `frontend` —
   - `inertia/pages/school/settings.tsx` on the shared §7 editor parts (`inertia/components/settings_editor/`): toolbar with "Cari pengaturan…", "Grup", "Sumber", "Hanya yang diubah"; groups in a left list on desktop and an accordion on phone with a dot for unsaved edits; per field label, help, control, source badge, "Bawaan SIGRAK: …", chip "Menunggu kepala sekolah" or "Terjadwal", the read-only reasons (locked above, set by the server, principal only); edits collect in the sticky glass bar "{count} perubahan belum disimpan" with "Batal" and "Tinjau perubahan", which posts every edit as one draft to `/pengaturan-sekolah/ubah` and opens the existing Ringkasan; `?cari=<key>` scrolls to and highlights; leaving with unsaved edits asks first (`useUnsavedEdits`). Open requests on top and Istilah stay (Istilah as its own group or section after the groups). Empty and filtered states of §7 and §17.
   - `school_settings_tabs.tsx`: on every tab page (Pengaturan, Kop dan tanda tangan, Persetujuan, Log pengaturan); the row scrolls sideways on phone instead of wrapping; the principal's count as a badge on the Persetujuan tab and on the app menu item (`schoolApprovalCount`).
   - `school/approvals.tsx`: empty Menunggu "Tidak ada perubahan yang menunggu kepala sekolah."; the rejection note stays optional (D-593) with a hint; `school/setting_log.tsx`: §17 empty copy.
   - §17 screen states on every RS-77 page (console Pengaturan, Persetujuan, Log aktivitas, resource tabs, Riwayat versi, Semua layanan; the school pages above): skeleton of the final shape, empty and filtered copy, error panel with "Coba lagi" where a page loads data after render; fix the gaps, list what was checked.
   - Carry-overs: the feature detail page registers unsaved edits (`useUnsavedEdits`); phone checks with screenshots at 360 px: bulk bar with "Setujui 12", Persetujuan badge, "‹ parent" link on a record page, drawer focus after a visit from the phone menu.
   - UI strings in `resources/lang/id/` (EYD V, "Nasional" per D-582); component tests; screenshots at 360 and 1280 px against a scratch database, never `.env`'s.
3. `technical-writer` — doc sync: `docs/drafts/admin-panel.md` (§16–§18 as built, RS-77 done), `docs/final/developer-handbook.md`, `docs/final/feature-inventory.md` (console and Persetujuan, D-546), handbook `docs/handbook/` §4.10 and §5.9, their PDFs.
4. Review: `qa` on the diff with this file and D-558, D-562, D-565, D-568, D-582, D-593.

## Part e contract (backend ↔ frontend)

- `school/settings` adds `groups: { key: string; label: string }[]` (registry order, only groups with a listed setting), per setting `group: string` and `defaultText: string | null` (the code default formatted for people, null for none), and `search: string | null` (`?cari=`). Other props unchanged.
- Shared prop on `app.` pages: `schoolApprovalCount: number`.
- The editor posts `{ items: { subject?: 'setting' | 'text', key, value?, clear? }[] }` (1–50) to `POST /pengaturan-sekolah/ubah` as today; the server redirects to `/pengaturan-sekolah/ringkasan`.

## Interview answers (2026-12-16)

| Round | Question | Answer | Decision |
|---|---|---|---|
| 1 | Context used when a page opens without `?konteks` | Last context, then home | D-588 |
| 1 | Settings and texts read-only outside Nasional until RS-83 | No: per-level editing is needed now; RS-83 runs before part c | D-588 |
| 1 | Context colours with a 3 px line under the top bar | Colours and icons kept, no coloured line | D-588, RS-84 |
| 1 | Picker lists every place in scope whatever the powers | Yes | D-588 |
| 2 | Part c session already started | Stopped; RS-83 first, part c resumes after RS-83 merges (PR #193 stays open) | — |
| 2 | Persetujuan on top with its count | Yes | D-587 |
| 2 | Favourites: at most 12, Naikkan/Turunkan only | Add drag and drop (buttons stay) | D-587, RS-84 |
| 2 | Staging bar scrolls away, not dismissible, "[Staging]" title | Yes | D-587 |

Follow-ups: RS-83 (high tier, next), RS-84 (medium tier: drag and drop for favourites, remove the context line).

## Done when

- [x] Part a merged
- [x] Part b merged
- [x] Part c merged
- [x] Part d merged
- [x] Part e merged, docs synced, task done

## Next session

None: the task is done. Carry-overs from parts a–d were settled in part e:

- **Fixed in part e:** the feature detail page's unsaved edits now hold a visit (`LeaveGuard`); the phone bulk bar fits "Setujui 12"; the Persetujuan badge, the "‹ parent" link and drawer focus after a phone-menu visit were checked on screen at 360 px; the `approvals_inbox.spec.ts` nits (`off(key)`, the "fingerprint" word assertion); feature inventory and handbook sync.
- **Moved to RS-88** (high tier, write path or access check): the Darurat mail from the stored `urgent` flag; a `lock_timeout` on the Darurat mail lock; batched current-value reads in `viewsOf`; a console list of schools' scheduled changes (D-573); the owner's Usulan saya without direct changes; "Buka Persetujuan" for a Pemilik without approval powers; a notice for staff whose scope no longer exists.
- **Stay in RS-87 and RS-84:** setting names and units in Riwayat versi, invite days, phone picker focus (RS-87); drag and drop for Favorit and the context colour line, still drawn in `shell_header.tsx` (RS-84).
- **Notes, no task:** the `school_settings.field` labels are shared by every object setting (a future object setting with such a field needs a setting-scoped key); phone record pages show two back links (the shell's "‹ parent" and the page's own) and the bottom-sheet forms indent the code field about 16 px more than the title (shared `ResponsiveDialog`); at 320 px long bottom-nav labels end in an ellipsis; Istilah in Pengaturan sekolah is edited one term at a time in a dialog (its proposal carries the collected setting edits into the same draft), and the school Persetujuan decides one request at a time (D-593 keeps both); the leave guard does not catch the browser Back button (no Inertia event on popstate); older curriculum sign-offs keep the lower-case "pemilik" note in their stored text; a school setting the server refuses comes back as a page toast, not under its field (only Istilah refusals and validation errors are `items.N.*` errors); when a collected setting edit is half done, the Istilah dialog sends nothing and "Perbaiki pengaturan" closes it, so the typed term must be entered again.

## Result

Filled in per part.

- **Part a (PR #183):** console groups of D-569 with Persetujuan on top and its count (`approvalCount`), Favorit per person (`display.console_favorites`, `PUT /akun/favorit-konsol`, at most 12, Naikkan/Turunkan), "Semua layanan" panel and phone sheet with search and star, `SettingsTabs` removed (Pengaturan pages are sidebar items), breadcrumbs group › service, staging bar and "[Staging]" title (SSR too), "Semua layanan" in Pergi ke. Old six-group menu values are replaced by the default. D-587 (default, owner to confirm). qa: pass with notes, nine findings fixed and re-reviewed.
- **Part b (PR #192):** context picker in the top bar (`?konteks=global|wilayah-<id>|sekolah-<id>`, scope-checked, last five per person in `display.console_contexts`, home by scope), Nasional/Wilayah/Sekolah colours and source badges, settings, switches, texts and templates follow the context (read-only outside Nasional, per-level edits in RS-83), schools list filtered to the context, "Sama untuk semua konteks" chip, unsaved-edits dialog, palette groups Pengaturan, Tindakan, Wilayah and Usulan perubahan. D-588 (default, owner to confirm). qa: pass with notes, ten findings fixed and re-reviewed.
- **Part d (PR #199):** Persetujuan inbox with tabs Menunggu, Terjadwal, Selesai (Pemilik, last 50) and Usulan saya (last 50); type and context for every subject kind; Darurat pinned on top and mailed to every active Pemilik (held back for the same subject within 15 minutes and above 3 per proposer); a changed usulan stays waiting with Saat diusulkan, Sekarang and Usulan, and "Setujui dengan nilai sekarang berubah" rebases it under the lock when the fingerprint (versions and current values) still matches; bulk approve and reject with one code or one reason and per-row results; an unreadable usulan cannot be approved; "Batalkan jadwal" through the withdraw route; phone detail page `/persetujuan/<id>`, desktop side sheet `?usulan=`; palette opens the usulan. D-592 (owner confirmed the default). High tier: qa and security passed with notes over six rounds, findings fixed or carried over.
- **Part c (PR #193):** shared resource header and tabs (`?tab=ringkasan|pengaturan|aktivitas|riwayat-versi`) for Sekolah, staff and help requests; one activity-log component for the central log and the Aktivitas tabs, with filters school, type and context, saved views and a side sheet (diff, approver, usulan link); log "Pulihkan" undoes a change through the previous version while it is still the newest; Riwayat versi with stable numbers, "Bandingkan" and "Pulihkan versi ini"; read-only Pengaturan tab with "Ubah di Pengaturan"; secrets never shown or restored; drawer focus trap and return; action labels. D-591 (owner's choice). High tier: qa and security passed with notes, all findings fixed.
- **Part e (PR #201):** Pengaturan sekolah on the shared §7 editor parts (search, Grup, Sumber, Hanya yang diubah, groups as a list or a phone accordion, sticky bar sending one draft of 1–50 items to the existing Ringkasan, `?cari=`, status chips ("Menunggu kepala sekolah", "Menunggu Pemilik", "Terjadwal"), read-only reasons); the tab row on all four school pages, scrolling sideways on a phone, with the principal's count (`schoolApprovalCount`) on the tab, the menu item and the bottom nav; `LeaveGuard` asks before leaving unsaved edits in both shells; typed values on Persetujuan and Log pengaturan; §17 states checked on every RS-77 page; "Pemilik", "Admin" and "Tim SIGRAK" capitalised in copy; docs synced. D-593 (owner confirmed the default). qa: pass with notes at `45792662` and again at `fa8222fc`; every finding fixed (`2ed5342b`, `fa8222fc`, `1beef9c9`, `0d9f3026`, `93652639`) except the render test (no React render harness in the unit setup).
