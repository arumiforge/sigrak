# RS-77 — Console structure and school settings

- **Phase:** R (side task, before R5, D-566)
- **Status:** in-progress
- **Tier:** medium (D-542): screens, navigation and read paths on the RS-73 core; no new table with row-level security and no change to who may change what. A part that adds a new write path or changes a permission check is raised to high in its row.
- **Owner:** — (part b next)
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
| b | **Context picker and palette (§4, §5):** shared context resolver (`?konteks=global`, `wilayah-<id>`, `sekolah-<id>`; scope-checked; last context per person in `user_settings`; staff with a region scope start in their region); picker in the top bar with colour, icon and level word, popover or sheet with search, Nasional, the last five and grouped results; the settings, switches, texts and templates pages read it; "Sama untuk semua konteks" chip on pages without levels; unsaved-edits dialog; palette groups "Pengaturan" (registry entries by power, opens the editor with `?cari=`) and "Tindakan" (opens the same Ringkasan, never applies); data search adds Wilayah and Usulan perubahan | todo | — |
| c | **Resource pages and logs (§6, §10):** shared detail header and fixed tabs (`?tab=ringkasan|pengaturan|aktivitas|riwayat-versi`); `school.tsx`, `staff_member.tsx`, `help_request.tsx` move to it; one activity-log component used by the central log and the Aktivitas tabs; central log on the data table with filters who, what, when, school, type and context and saved views; a row opens a side sheet with the diff, approver and usulan link; "Pulihkan" one value through the Ringkasan (secrets show "Diganti (rahasia tidak ditampilkan)" and no restore); Riwayat versi tab with "Bandingkan" and "Pulihkan versi ini" | todo | — |
| d | **Persetujuan inbox (§8, §9):** tabs Menunggu, Terjadwal, Selesai, Usulan saya; item type and name for every subject kind (setting, switch, text, template, role, package, layer proposal); "Darurat" pinned with an email to Pemilik (D-569); stale banner with three values and "Setujui dengan nilai sekarang berubah"; bulk approve and reject with one reason and one code, partial failures kept selected; "Batalkan jadwal"; phone detail page with the code in a bottom sheet. May touch the approval writes: raise to high if it does | todo | — |
| e | **Pengaturan sekolah and closing (§16–§18):** tab row Pengaturan, Kop dan tanda tangan, Persetujuan (principal), Log pengaturan with the principal's count; the §7 editor pattern there (groups, search, accordion on phone, sticky bar); log rows show staff as "Tim SIGRAK" with role; screen states of §17 checked on every page of RS-77; doc sync (`admin-panel.md`, `developer-handbook.md`, `feature-inventory.md`, handbook §4.10 and §5.9, their PDFs); task done | todo | — |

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
3. Review: `qa` on the diff with this file and D-565, D-569, D-505, D-506.

## Part a contract (backend ↔ frontend)

- Shared props on `admin.` pages: `consoleFavorites: string[]` (ordered item keys), `approvalCount: number`, `appEnvironment: string`.
- `navigation.consoleSections` keeps its shape `Record<groupKey, itemKey[]>`; group keys `schools`, `content`, `support`, `business`, `settings`, `team`, `system`; group label key `nav.sections.console.<groupKey>` (frontend checks the existing family and uses it).
- Favourites save: `PUT /akun/favorit-konsol` (route `console.favorites.update`), JSON `{ keys: string[] }` → `204`; refused `422 { errors }` only for a non-array body; unknown or not-permitted keys are dropped silently, at most 12 kept.
- Item description key: `nav.console.descriptions.<itemKey>`.

## Done when

- [x] Part a merged
- [ ] Part b merged
- [ ] Part c merged
- [ ] Part d merged
- [ ] Part e merged, docs synced, task done

## Next session

Part b on a new branch `rs/rs-77-console-structure` from `main`. Start from *Parts* and write the part b plan and contract here first. Carry over from part a:

- The `school_settings.field` labels for the console groups are shared by every object setting; today only `nav.console.sections` has fields with those names (map keys use `options`). A future object setting with such a field needs a setting-scoped field key.
- Not yet seen on screen: the Persetujuan badge with a count (seed data has no waiting usulan) and the phone "‹ parent" link on a record page (comes with part c).
- When the phone menu closes into "Semua layanan", check that the menu drawer does not pull focus back to its trigger (keyboard walk).

## Result

Filled in per part.

- **Part a (PR #183):** console groups of D-569 with Persetujuan on top and its count (`approvalCount`), Favorit per person (`display.console_favorites`, `PUT /akun/favorit-konsol`, at most 12, Naikkan/Turunkan), "Semua layanan" panel and phone sheet with search and star, `SettingsTabs` removed (Pengaturan pages are sidebar items), breadcrumbs group › service, staging bar and "[Staging]" title (SSR too), "Semua layanan" in Pergi ke. Old six-group menu values are replaced by the default. D-587 (default, owner to confirm). qa: pass with notes, nine findings fixed and re-reviewed.
