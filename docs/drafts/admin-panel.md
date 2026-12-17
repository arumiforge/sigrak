# Admin panel: structure, navigation, screens and states (draft)

- **Task:** RS-71 part b, plan step 2. Sibling draft: [configuration-model.md](configuration-model.md) (registry,
  levels, resolution, approval and package data). This draft covers what people see and do. Built in RS-73…RS-77, RS-83
  and RS-88; this text describes what was built.
- **Decisions:** D-557…D-567 (texts and terms also D-581, D-583, D-584; message templates D-585; document templates D-586; level name D-582; console shell D-587; context picker D-588; settings editor and per-level edits D-589, D-590; resource pages and logs D-591; Persetujuan inbox D-592; Pengaturan sekolah D-593; console follow-ups D-594), with D-010, D-314, D-338, D-339, D-341, D-343, D-388, D-501, D-505, D-506, D-510, D-550.
- **Skills:** `sigrak-ui`, `sigrak-feedback` (tiers of `docs/fondasi/feedback.md`), `bahasa-indonesia-plain` (EYD V,
  D-471). UI copy below is the Indonesian text in `resources/lang/id` (English keys).
- **Status:** built (RS-77 done, 2026-12-17; RS-88 built, 2026-12-17). The gaps the first decisions left open are
  settled in D-568 and D-569 (owner confirmed) and D-587…D-594; D-589 and D-590 are defaults in force, waiting for the
  owner to confirm; D-593 is confirmed. D-594 (RS-88: schools' scheduled changes on Terjadwal, Usulan saya, the
  Persetujuan gate, a gone or empty scope, the Darurat mail lock) is a default in force, waiting for the owner to
  confirm. Follow-ups are listed in §19.

## 1. Shared names and on-screen labels

The concept names match the sibling draft. The translation tests reject `&` in UI text
(`tests/unit/translations.spec.ts`, `docs/drafts/eyd-rules.md`), so the on-screen label writes "dan".

| Concept (shared name) | On-screen label | Route (D-149) |
|---|---|---|
| registry entry | "pengaturan" (one row in the editor) | — |
| levels Nasional (national level) / Wilayah / Sekolah / Pengguna | "Nasional", "Wilayah", "Sekolah", "Pengguna" (D-582) | — |
| usulan perubahan (change request) | "Usulan perubahan" | — |
| Persetujuan | "Persetujuan" | `/persetujuan`, one usulan `/persetujuan/{usulan}` |
| Ringkasan perubahan | "Ringkasan perubahan" | `/pengaturan/ringkasan` (console), `app.` `/pengaturan-sekolah/ringkasan` |
| Riwayat versi | "Riwayat versi" | `/pengaturan/riwayat`; on a resource page the tab `?tab=riwayat-versi` |
| Log aktivitas | "Log aktivitas" | `/log-aktivitas` |
| Jadwalkan | "Jadwalkan" | — |
| Paket pengaturan | "Paket pengaturan" | `/pengaturan/paket` |
| Sakelar fitur | "Sakelar fitur" | `/sakelar-fitur` |
| Teks dan istilah | "Teks dan istilah" | `/teks-istilah` |
| Templat | "Templat" | `/templat` |
| Peran dan wewenang | "Peran dan wewenang" | `/peran` (kept) |
| Pengaturan sekolah (app.) | "Pengaturan sekolah" | `app.` `/pengaturan-sekolah`, tabs `/pengaturan-sekolah/kop-dan-tanda-tangan`, `/persetujuan`, `/log-pengaturan` |

## 2. Console shell (D-587)

Reuses `inertia/layouts/console_layout.tsx`, `components/shell/*` (dark `.sidebar-console`, collapse with `Mod+B`,
drawer below 1024 px, `PaletteMount`, `FlashToasts`). Parts added by RS-77: staging bar (`staging_bar.tsx`), context
picker (`context_picker.tsx`), "Semua layanan" (`all_services.tsx`), favourites (`console_favorites.tsx`), the
Persetujuan count and the leave guard (`leave_guard.tsx`, §7).

```
1280 px
┌──────────────────────────────────────────────────────────────────────────────┐
│ ▨▨ Staging. Perubahan di sini tidak sampai ke sekolah.    [Paket pengaturan] │ ← staging only
├────────────┬─────────────────────────────────────────────────────────────────┤
│ sigrak     │ [● Nasional ▾] [Cari atau ketik perintah…  Ctrl K]  [✓ 3] [Akun]│ ← top bar (glass)
│ Konsol tim │─────────────────────────────────────────────────────────────────│ ← no colour line (D-588, RS-84)
│ [▦ Semua   │ Pengaturan › Sakelar fitur › Tanya asisten › Pengaturan          │ ← breadcrumbs
│  layanan]  │                                                                 │
│ Ringkasan  │  page                                                           │
│ Persetujuan│                                                                 │
│ ★ Favorit  │                                                                 │
│  …         │                                                                 │
│ ▸ Sekolah  │                                                                 │
│   dan pengg│                                                                 │
│ ▸ …        │                                                                 │
└────────────┴─────────────────────────────────────────────────────────────────┘
```

| Part | Desktop 1280 | Phone 360 |
|---|---|---|
| Sidebar | Always dark (D-505), collapsible to an icon rail; groups collapsible, open state per person | Menu button opens the same list in a dark bottom sheet (exists) |
| Top bar | Context picker, palette field, Persetujuan button with count, account menu | Row 1: menu, wordmark, palette icon, Persetujuan icon with count, account. Row 2: the parent link and the context picker with its full name |
| Staging bar (D-567, D-587) | Full-width bar at the top of every console page, scrolls away with the page, never dismissible, striped background plus the word "Staging" (not colour alone); staff who may open Paket pengaturan get a link to it | Same bar and sentence: "Staging. Perubahan di sini tidak sampai ke sekolah." |
| Breadcrumbs | `crumbsFor`: group › service › record › tab (a resource page sets the record and the tab) | Only the parent link ("‹ Sakelar fitur") |

- **Staging colour (D-569):** the token `--env-staging` (amber family, AA for its text in light and dark) with a
  diagonal stripe, kept apart from the status colours (D-445) and the 8 category hues. The browser tab title starts
  with "[Staging]", also on the first server-drawn page.
- **Persetujuan count (D-587):** in the sidebar and as a button in the top bar. Pemilik sees the number of waiting
  usulan perubahan; other staff see their own waiting ones; above 99 it reads "99+". Shared prop `approvalCount`.
- **Colour line:** the picker's colour shows on its button only (D-588). The 3 px line under the top bar that part b
  built is still drawn; RS-84 removes it.

## 3. Navigation by service groups (D-565, D-569, D-587)

D-565 gives five example groups; the console's Bantuan and Tim sections stay as their own groups (D-569). Planned
pages appear only when built (no "Segera hadir" rows, as D-506). The setting `nav.console_sections` holds the items of
each group; a stored value in the old six-group shape is replaced by this default as a whole (D-587).

| Group (label) | Pages (in menu order) | Planned pages |
|---|---|---|
| (top, no heading) | Ringkasan `/`, Persetujuan `/persetujuan` with its count | — |
| Favorit | the person's pinned services | — |
| Sekolah dan pengguna | Sekolah, Pengguna, Akses awal, Direktori sekolah, Perubahan wilayah, Usulan wilayah, Kalender wilayah, Daftar IP sekolah | Wilayah (resource page per region) |
| Konten dan kurikulum | Kabar, Acara, Cerita Sekolah, Halaman legal, Kurikulum, Bank Praktik Baik | — |
| Bantuan | Permintaan bantuan, Pesan kontak, Sesi bantuan, Bank Masalah, Forum Masalah→Solusi | — |
| Bisnis (hidden while empty) | — | Paket dan harga (D-157, D-158, D-500), Fitur paket (core/add-on, D-211), Pembayaran (D-340), Mitra (D-342) |
| Pengaturan | Pengaturan, Integrasi, Model AI, Tautan komunitas, Sakelar fitur, Teks dan istilah, Templat, Paket pengaturan, Riwayat versi | — |
| Tim dan akses | Staf, Log aktivitas, Peran dan wewenang | — |
| Sistem | Kesehatan sistem, Peta uji coba | — |

- Every item keeps its `ability` filter (`consoleNav`); a group with no visible item is hidden.
- `SettingsTabs` is gone: the Pengaturan parts are sidebar items of the Pengaturan group.
- **Persetujuan:** always on top, never in a group and never a favourite (D-587). It shows only to staff who may open
  Persetujuan (D-594, §9).
- **"Semua layanan":** a button at the top of the sidebar (an icon with a tooltip on the icon rail) and a "Pergi ke"
  command in the palette open a wide panel (desktop) or a full-height sheet (phone): a search field with focus, then
  every service the person may open in group columns, each with its icon box, name and one-line description
  (`nav.console.descriptions.*`), and a star button "Sematkan ke favorit" / "Lepas dari favorit". Esc closes. The
  search also matches the palette keywords (`palette.keywords.*`); no match: "Tidak ada layanan yang cocok dengan
  "…"."
- **Favourites (D-587):** at most 12 per person, stored as `display.console_favorites` in `user_settings` like
  `display.sidebar_collapsed` and saved whole by `PUT /akun/favorit-konsol`. The item's menu has "Naikkan",
  "Turunkan" and "Lepas dari favorit"; drag and drop comes with RS-84. A pin to a page the person can no longer open,
  or behind a switch that is off, is not shown; a failed save puts the list back and says so. Empty: "Sematkan layanan
  yang sering Anda buka dari Semua layanan."

## 4. Command palette sources (D-506, D-565)

The palette of UX-04 (`components/command/*`, server side `app/palette/`) has two more groups. Every result is
filtered on the server by the person's powers and scope; a result they cannot open is never shown. The search sends
the page's `konteks`.

| Group | Source | Example query → result |
|---|---|---|
| Terakhir dibuka | `recent_items` | — |
| Pergi ke | menu items by ability, plus "Semua layanan" | "templat" → Templat |
| Cari (data) | Sekolah (name, NPSN), Pengguna, Staf, Permintaan bantuan, Wilayah (name or Kemendagri code, in scope), Usulan perubahan (by setting label or proposer, only those the person may see on Persetujuan) | an NPSN → that school's detail page; a Wilayah → the Sekolah list in that context; an usulan → its detail (§9) |
| Pengaturan | registry entries the person may view (Pemilik, `settings.view` or the entry's own power): label, key, help text, group | "masa uji coba" → the page that edits it with `?cari=<key>` (the field scrolls into view, highlighted), in the current context; else its history |
| Tindakan | actions the person holds: "Matikan fitur…", "Ganti konteks…", "Buat paket pengaturan", "Buka Persetujuan" (only for staff who may open Persetujuan, D-594) | "matikan fitur" → opens Sakelar fitur |
| Bantuan | shortcuts and help requests (exists; Panduan articles join later) | — |

- An action never applies a change from the palette: it opens the page or the same Ringkasan perubahan as the page
  (D-588).
- The result row of a setting shows its group and its source badge for the context ("Ikut Nasional"). Without a
  usable context (a gone or empty scope, §5) the row names the group only and shows no value or source.
- The Usulan perubahan results follow the same gate as Persetujuan itself (D-594).

## 5. Context picker: Nasional / Wilayah / Sekolah (D-565, D-588, D-594)

```
[● Nasional ▾]         [◆ Kabupaten Kudus ▾]          [■ SDN Jati 1 · NPSN … ▾]
 primary, globe icon    category-4, map icon            category-5, school icon
```

- **Trigger:** icon, colour dot, the level word and the full name; the colour only reinforces the icon and the level
  word in the popover and the screen-reader label ("Konteks: Wilayah, Kabupaten Kudus"). Nasional uses `--primary`,
  Wilayah `--category-4`, Sekolah `--category-5`, on the picker button only; there is no coloured line under the top
  bar (D-588; RS-84 removes the line still drawn).
- **Popover (desktop) / bottom sheet (phone):** search field ("Cari wilayah, sekolah, atau NPSN"), "Nasional", the
  last 5 contexts, then results grouped as Provinsi, Kabupaten/kota, Kecamatan, Sekolah. Staff see only contexts in
  their scope (D-338), whatever their powers: a context is a place, not a power. Staff without an all-schools scope
  have no "Nasional" entry and start in their region or school. The search (`GET /konteks/cari?q=`) answers from two
  characters with at most 5 results per group; no match: "Tidak ada wilayah atau sekolah yang cocok dengan “…”."
- **Persistence:** the context is part of the URL (`?konteks=global`, `?konteks=wilayah-3319`, `?konteks=sekolah-…`)
  so links and the back button keep it; the ids are the console's own (`regions.id`, `schools.id`). Picking saves the
  context (`PUT /akun/konteks-konsol`); the last five per person are kept (`display.console_contexts`), and a page
  opened without `?konteks` uses the last one. Links in the console keep `konteks`; a change of context drops the page
  number and a one-time `?cari=`. A context outside the person's scope is never used: the page falls back to the last valid one, then
  home (D-588): Nasional for staff whose scope reaches every school, else their first region, else their school. A
  form that writes at the context checks the posted context exactly and refuses it when it is
  malformed or out of scope, never falling back (D-589).
- **Scope notice (D-594):** staff whose region or school scope no longer exists (`gone`), or was never set (`empty`),
  have no context to pick. Where the picker would be, the top bar shows a warning button with an icon and the words
  "Cakupan tidak ditemukan" (or "Cakupan belum diatur"); it opens a popover on desktop and a bottom sheet on phone:
  "Wilayah atau sekolah dalam cakupan Anda sudah tidak ada. Minta Admin atau Pemilik memperbarui cakupan Anda." (or
  "Cakupan Anda belum berisi wilayah atau sekolah. Minta Admin atau Pemilik mengatur cakupan Anda.") and "Halaman
  konsol yang lain tetap bisa Anda buka." The pages that follow the context show their title and an empty state with
  the same reason and "Kembali ke ringkasan", never the Nasional values; the server sends them empty lists and the
  context is only a Nasional placeholder (`consoleContext.scope` is `empty` or `gone`). The rest of the console keeps
  working.
- **Pages that follow it:** Sekolah (the list filters to the context: "Menampilkan sekolah di Kabupaten Kudus."),
  Pengaturan, Sakelar fitur (list and feature page), Teks dan istilah, Templat (list and editor). They show the
  effective value for that context and edit at that level where the level exists: Pengaturan at every level (§7),
  Sakelar fitur per target (§11), Teks dan istilah a school's terms at a Sekolah (§13), Templat a Wilayah version
  (§14). Every other console page (Staf, Kesehatan sistem, Log aktivitas and the rest) shows the chip "Sama untuk
  semua konteks" next to the title instead of ignoring the picker silently; the account pages and the Ringkasan
  perubahan, which names its own target, show no chip.
- Changing context on a page with unsaved edits asks first (tier 4: "Perubahan belum disimpan", focus on "Tetap di
  sini"); leaving the page does too (§7).

### Value states every page shows

Built on the existing `SourceBadge` (`components/layers/source_badge.tsx`), extended with the four levels and env.

| State | Badge and control | Copy |
|---|---|---|
| Set at this level | Badge "Diatur di sini"; field editable; "Kembalikan ke nilai turunan" (named after what applies next) | "Kembalikan ke nilai Kabupaten Kudus" |
| Inherited | Badge with the source ("Ikut Nasional", "Ikut Kabupaten Kudus", "Bawaan SIGRAK" for the code default); value shown at full contrast; button "Atur untuk konteks ini" | — |
| Locked from above | Lock icon + badge "Dikunci oleh Provinsi Jawa Tengah"; read-only; link to that level in the editor when the person may open it | "Nilai ini dikunci oleh Provinsi Jawa Tengah. Ubah di tingkat itu." |
| Set by env | Server icon + badge "Diatur di server"; read-only; never editable (D-431) | "Nilai ini diatur di server dan tidak bisa diubah dari konsol." |
| Pemilik only (legal floors, security safeguards, D-557) | Lock icon + badge "Hanya Pemilik"; read-only for others | "Hanya Pemilik yang bisa mengubah pengaturan ini." |
| Level not allowed | Hidden by default; the filter "Tampilkan semua" shows it read-only | "Pengaturan ini tidak bisa diatur di tingkat sekolah." |
| Pending | Chip "Menunggu persetujuan" with the proposed value; read-only until the request ends, except for Pemilik, whose change replaces it (D-589) | "Diusulkan: 30 hari, oleh …, 13 Desember 2026" |
| Scheduled | Chip "Berlaku 13 Juli 2027" with the coming value | — |
| Secret | Masked "••••"; changed on its own page (link), never in logs, history or packages | "Nilai rahasia tidak ditampilkan. Ganti nilainya di halamannya." |
| No power or out of scope | Read-only for this person at this context | "Anda bisa melihat pengaturan ini, tetapi tidak punya wewenang untuk mengubahnya." / "Konteks ini di luar cakupan tugas Anda untuk pengaturan ini." |

## 6. Resource list → detail page (D-565, D-510, D-591)

- **List:** the UX-05 data table (`components/data_table/*`): column filters, sort, saved views ("Tampilan"), column
  settings, multi-select with the bulk bar. Phones show cards and pick saved views only (D-510).
- **Detail:** the shared header (`components/resource/resource_header.tsx`) with icon box, eyebrow (resource type),
  name, status chip and source badge; main actions top right (at most two buttons plus a "Lainnya" menu); then fixed
  tabs (`resource_tabs.tsx`, `motion-tabs` style), each with its own URL `?tab=ringkasan|pengaturan|aktivitas|riwayat-versi`.
  Switching tabs is a visit that keeps the scroll and replaces the history entry; the server loads only the open tab's
  data. The tab also sets the breadcrumb's record › tab.

| Tab | Content |
|---|---|
| Ringkasan | The page's facts and actions as before RS-77 (counts, invitations, members, waiting usulan) |
| Pengaturan | Read-only: the entries a school can hold with their value and source in that school's context, as the §7 editor shows them, and "Ubah di Pengaturan" opening `/pengaturan?konteks=sekolah-<id>`, so settings change in one place only |
| Aktivitas | The activity log component (§10) filtered to this resource; paged with `?halaman=` |
| Riwayat versi | Versions of this resource's configuration (§10) |

Tabs per resource (D-591):

| Resource | Tabs |
|---|---|
| Sekolah | Ringkasan, Pengaturan, Aktivitas, Riwayat versi |
| Staf | Ringkasan, Aktivitas, Riwayat versi (the person's scope versions) |
| Permintaan bantuan | Ringkasan, Aktivitas |

- A tab the person may not open is left out: Aktivitas needs `audit.view`; Pengaturan follows `/pengaturan`
  (`mayOpenSettingsEditor` and the console context); Riwayat versi checks scope per power. An unknown or hidden
  `?tab=` opens Ringkasan.

```
Sekolah › SDN Jati 1                                 [Ubah di Pengaturan] [Lainnya ▾]
■ SEKOLAH  SDN Jati 1   ● Aktif   Ikut Kabupaten Kudus
[Ringkasan] [Pengaturan] [Aktivitas] [Riwayat versi]
```

- Phone: header stacks, actions go into one "Tindakan" button (bottom sheet), tabs scroll sideways; the top bar shows
  only "‹ Sekolah".
- Moved to this shape: `school.tsx`, `staff_member.tsx`, `help_request.tsx`. The curriculum version page keeps its own
  layout with compare and publish (D-317).
- A tab whose data fails to load shows "Bagian ini belum bisa dimuat. Periksa internet, lalu coba lagi." with "Coba
  lagi".

## 7. Settings editor pattern (D-589, D-590)

Used by `/pengaturan` (all registry entries, RS-83), read-only by the Sekolah resource page's Pengaturan tab (§6),
and by "Pengaturan sekolah" in the app (§16, D-593). The shared parts live in `inertia/components/settings_editor/`
(toolbar, group list, phone accordion, setting cards and controls, sticky bar, draft helpers).

```
Pengaturan                                       ● Nasional ▾
[Cari pengaturan…   ] [Grup ▾] [Sumber ▾] [Hanya yang diubah ○] [Tampilkan semua ○]
┌ Grup: Akses awal ──────────────┐ ┌ Masa uji coba (hari)      Ikut Nasional ┐
│ Uji coba                    ●  │ │ [ 14 ]   Bawaan SIGRAK: 7                │
│ Batas masuk                    │ │ Lama uji coba untuk sekolah baru.        │
│ Kuota                          │ │ ↺ Kembalikan ke nilai Nasional           │
└────────────────────────────────┘ └──────────────────────────────────────────┘
                         Sticky bar:  2 perubahan belum disimpan  [Batal] [Tinjau perubahan]
```

- **What it lists:** every registry entry except personal ones that the person may view: Pemilik, `settings.view`,
  or the entry's own staff power. Entries not allowed at the context's level are hidden; the switch "Tampilkan semua"
  shows them read-only. Staff who see an entry only through its own power see the page read-only (sending needs
  `settings.view`) and reach it from the palette or a link; the console menu shows Pengaturan only with
  `settings.view`.
- **Where it writes:** exactly at the console context (§5): Nasional writes the national-level value, a Wilayah the
  value of that region's own layer (provinsi, kabupaten/kota or kecamatan), a Sekolah that school's value. The posted
  context is checked against the person's scope; a malformed or out-of-scope context refuses the whole draft with a
  message, never replaced by a fallback.
- **Grouped:** groups from the registry in a left list (desktop) or an accordion (phone); a dot marks groups with
  unsaved edits.
- **Toolbar:** search "Cari pengaturan…" over label, key and help text; "Grup"; "Sumber" (Semua, Diatur di sini, Ikut
  tingkat di atas, Bawaan SIGRAK, Diatur di server); the switches "Hanya yang diubah" and "Tampilkan semua". The
  palette opens the same page with `?cari=<key>`, which scrolls to the field and highlights it; links keep `konteks`.
- **Per field:** label, help text (one sentence), the control for the type, the source badge (§5), the code default
  ("Bawaan SIGRAK: 30"), a pending or scheduled chip with the proposed value, and the actions of its state:
  - inherited → "Atur untuk konteks ini" opens the control with the value in force; setting it unchanged fixes that
    value at a Wilayah or Sekolah (at Nasional an unchanged default is no change);
  - set here → "Kembalikan ke nilai {name}", named after what applies next ("Kabupaten Kudus", "Nasional" or "Bawaan
    SIGRAK"); after the edit: "Setelah disimpan, nilai {name} yang berlaku di sini.";
  - lockable entries at Nasional and Wilayah (never at Sekolah) → switch "Kunci untuk tingkat di bawah";
  - read-only states show the reason copy of §5 and, where there is one, a link: "Ubah di halamannya" for secrets and
    entries with their own page (integrations, AI models, public site, features; the early-access switch links to
    Sakelar fitur), "Lihat riwayat" for object, map, reference and file values until RS-85 gives them controls.
- **Controls:** switch, whole number, decimal, text, choice, list ("Tambah butir"), colour, date and time of day. Time
  of day is a 24-hour text field showing `HH.MM` that also takes `07:30`, with the hint "Format 24 jam, misalnya
  07.30." and the inline error "Isi jam dengan format 07.30." (D-590); not the browser's time input, which shows AM/PM
  on some systems. No min–max beyond type validity (D-557); a type error is tier 3 inline and blocks "Tinjau
  perubahan".
- **Offers only what would pass:** the page runs the change flow's rights check as a dry run per field (rights, the
  scope of the entry's power, level, lock, Pemilik only), so it never offers an edit that sending would refuse. A field
  with an open request at this context is read-only until it ends ("Sudah ada perubahan yang menunggu persetujuan…"),
  except for Pemilik, whose change replaces the open one.
- **Edits collect, nothing saves per field:** a sticky glass bar "{count} perubahan belum disimpan" with "Batal" and
  "Tinjau perubahan", centred on the content column (also at 1280 px) and readable in dark mode. "Tinjau perubahan"
  sends 1 to 50 items as one draft and opens the Ringkasan perubahan (§8); more than 50 asks to discard some first.
  "Batal" drops the edits with a toast "Perubahan yang belum disimpan sudah dibuang." and "Urungkan".
- **Leaving with unsaved edits:** every editor that collects edits registers them (`useUnsavedEdits`): Pengaturan,
  Sakelar fitur's feature page, Teks dan istilah, the template editor and Pengaturan sekolah. A link or menu visit to
  another page then stops at the tier 4 dialog "Perubahan belum disimpan" ("Jika Anda meninggalkan halaman ini,
  perubahan yang belum ditinjau hilang.") with the focus on "Tetap di sini" and "Tinggalkan tanpa menyimpan" beside
  it; closing or reloading the tab gets the browser's own question. The browser's Back button does not ask: going
  back drops the edits without a question. The context picker asks the same before it
  changes context. One guard (`LeaveGuard`) is mounted in the console shell and in the app shell.
- **Empty:** "Belum ada pengaturan yang bisa Anda lihat di konteks ini. Pilih konteks lain di bagian atas."; with
  filters: "Tidak ada pengaturan yang cocok. Ubah kata pencarian atau saringannya." with "Hapus saringan".
- **Preview** where the registry says so (text, templates, appearance): "Pratinjau" opens the real screen in a side
  sheet or a new tab, for this staff member only.

## 8. Ringkasan perubahan and Jadwalkan (D-560)

A page of its own, `/pengaturan/ringkasan` in the console and `/pengaturan-sekolah/ringkasan` in the app: an editor
posts its draft and the page opens with every change of it. Title "Ringkasan perubahan". "Batal" drops the draft and
goes back to the form.

| Row part | Content |
|---|---|
| What | Setting label and group |
| Where | Level and target ("Wilayah: Kabupaten Kudus") |
| Old → new | "7 hari → 14 hari"; long text as a diff; secrets as "diganti" |
| Who is affected | "Berlaku untuk 128 sekolah dan 2.310 pengguna" |
| When | "Langsung" or "Jadwalkan": date and time picker ("Mulai 13 Juli 2027, 00.00 WIB") |

- Optional note field "Catatan untuk Pemilik" (staff) or "Catatan" (Pemilik); the proposer's note is optional (D-568).
- **Pemilik:** button "Terapkan" (or "Jadwalkan" when a date is set), then a 6-digit TOTP field on the same page
  (D-343, D-561): "Masukkan kode dari aplikasi autentikator". Wrong code: tier 3 inline, input kept. Every apply and
  every approval asks a fresh code; one code covers one bulk action; a code is never accepted twice; no grace period
  (D-568).
- **Other staff:** button "Kirim usulan". The change becomes an usulan perubahan; the field shows "Menunggu
  persetujuan" (tier 0) and a toast says "Perubahan dikirim ke Pemilik." (tier 1).
- **Conflict, open usulan on the same setting and target (D-568, D-589):** one open usulan per setting and target.
  The editors show such a field read-only with the reason ("Sudah ada perubahan yang menunggu persetujuan…") and "Lihat
  usulan"; a second usulan sent anyway is refused at the Ringkasan as already open. The author may "Tarik usulan" and
  send a new one. Pemilik may apply their own value, which closes the waiting usulan as "Diganti perubahan yang lebih
  baru".
- **Scheduled changes:** listed in Persetujuan under "Terjadwal" with "Batalkan jadwal" (§9).

## 9. Persetujuan inbox (D-561, D-592, D-594)

`/persetujuan` (`inertia/pages/console/approvals.tsx`). Pemilik sees every tab; other staff see "Usulan saya" only.
The tab is in the URL: `?tab=menunggu|terjadwal|selesai|usulan-saya`.

- **Who may open it (D-594):** one server rule decides, Pemilik or any of the powers that may look at an usulan
  (`settings.view`, `features.view`, `access.manage`, `texts.manage`, `message_templates.manage`,
  `document_templates.manage`); a disabled account never may. The menu item, the top-bar button, the palette action
  and the usulan search, and every inline "Buka Persetujuan" link follow it. Without it no item or link shows, and the
  inline text reads "Menunggu persetujuan Pemilik".

| Tab | Content |
|---|---|
| Menunggu | Waiting usulan; "Darurat" ones (urgent, such as an emergency switch-off) pinned on top with a "Darurat" chip and icon |
| Terjadwal | Approved, waiting for their start date; for Pemilik also the schools' scheduled changes (D-594) |
| Selesai | The last 50 decided: Berlaku, Ditolak, Ditarik, Diganti perubahan yang lebih baru, Usang, Belum berhasil |
| Usulan saya | The person's own usulan that waited or wait for a decision, newest first, at most 50, with status and the rejection reason; a change that took effect directly (Pemilik's own, or staff with the approval switch off) stays in Selesai and the logs (D-594) |

- **List:** data table on desktop, cards on phone: type (icon + label: Pengaturan, Sakelar fitur, Teks, Templat,
  Peran, Paket, Usulan wilayah, or "Beberapa jenis"), summary, context (Nasional, the Wilayah or Sekolah name, or
  "Beberapa konteks"), author, sent, start date, earlier approval (layer proposals: "Disetujui staf wilayah: …").
  Empty Menunggu: "Tidak ada usulan yang menunggu."
- **Detail:** a 560 px side sheet on desktop (`?usulan=<id>`, also opened by the palette), the page
  `/persetujuan/<id>` on phone and from a direct link such as the Darurat email. It shows the Ringkasan perubahan rows,
  the note, the author and the earlier approval, with "Setujui" and "Tolak". "Tolak" asks a required reason of 1 to 500
  characters (D-568, D-592): "Tulis alasan agar pengusul tahu apa yang perlu diubah." "Setujui" asks the TOTP code.
  The author sees "Tarik usulan" on their own waiting usulan.
- **Bulk:** select rows → glass bulk bar "Setujui 5" / "Tolak 5"; one reason for all rejections, one TOTP code; one
  result toast (tier 1). Results come back per row: failed rows stay selected with the reason at each row (tier 0 error
  style) and the toast says "{count} usulan belum berhasil dan tetap dipilih. Alasannya ada di setiap baris."
- **Changed value (D-592):** when the current value changed after the usulan was sent, approving never closes it: it
  stays waiting, and a tier-5 banner in the detail shows three values: "Saat diusulkan", "Sekarang", "Usulan".
  "Setujui dengan nilai sekarang berubah" approves it over the value Pemilik saw, rebased in the same locked write; if
  the value changed again meanwhile, it stays waiting with the new comparison. A changed usulan is never approved
  through the bulk bar. An usulan that can no longer apply (target gone, scope or registry rule) hides that button and
  says so; other stale causes close it as before.
- **Batalkan jadwal:** on Terjadwal, Pemilik or the proposer cancels a scheduled change after a tier 4 dialog ("Batalkan
  jadwal usulan nomor …?"), with no code; the current values stay.
- **Schools' scheduled changes (D-573, D-594):** Pemilik's Terjadwal also lists the changes schools scheduled in
  Pengaturan sekolah, by start date, at most 100, mixed with the console's own. Each school row carries a "Sekolah" chip
  with the school's name and names the school as the sender, never a school user. A "Sumber" filter (Semua, Konsol,
  Sekolah, with counts; `?sumber=konsol|sekolah`) shows only when there are school rows; a filter with no match says
  "Tidak ada perubahan terjadwal dari konsol." (or "… dari sekolah.") with "Tampilkan semua". "Batalkan jadwal" in the
  detail cancels a school row through the same withdraw route ("Perubahan dari {school} tidak jadi berlaku pada …. Nilai
  yang sekarang dipakai sekolah itu tetap berlaku."); the cancel is logged and the sheet closes. A school row never
  joins the bulk selection. Other staff do not see school rows.
- **Darurat email (D-569, D-592, D-594):** an urgent usulan emails every active Pemilik account once, with the type,
  the proposer's role and a link to the usulan; never a value, a secret or a name. Whether it is urgent is read from
  the flag stored with the usulan, not from the request. An urgent usulan on the same subject from the same proposer
  within 15 minutes, or a fourth one from that proposer in 15 minutes, sends no email; it is still pinned and the hold
  is logged. The brake's lock per proposer waits at most 5 seconds: a proposal that cannot get it in time is refused
  (`urgent_busy`: "Usulan mendesak Anda yang lain sedang diproses. Coba kirim lagi beberapa saat lagi.") and nothing is
  stored; a mail that cannot get it is logged and not sent, and the usulan stays pinned. Console notifications wait
  for R5 (D-505).
- **Notice to Pemilik:** the count in the top bar and sidebar (§2).
- **Phone:** fully usable, since approving is a phone task: card list, detail page, TOTP in a bottom sheet with
  `inputmode="numeric"` and `autocomplete="one-time-code"`; select rows for the bulk bar.

## 10. Activity log and Riwayat versi (D-560, D-565, D-591)

One log component (`inertia/components/activity/activity_log.tsx`) serves the central log and the Aktivitas tabs; the
server side is one query module (`app/staff/activity/`).

- **Central log** `/log-aktivitas` (`audit.view`) stays on the staff activity log, on the data table with saved views
  (table key `console.activity_log`, desktop only) and filters for staff, type of change, data type, level (Nasional,
  Wilayah, Sekolah: the level of a setting change), school and dates. Each row: when, who, what, where, old → new; a
  row opens a side sheet (560 px on desktop, a bottom sheet on phone) with the items of the change, the approver ("Tidak
  perlu persetujuan" when none) and "Buka usulan". A school approver is named only to staff whose scope covers that
  school; others read "Kepala sekolah".
- **Restore:** "Pulihkan" on an item undoes that one change: it restores the key's previous version at the same
  target through the Ringkasan perubahan (Pemilik applies with TOTP, others send an usulan), after the tier 4 dialog
  "Pulihkan “…” untuk …?". It shows only while that change is still the newest at its target and a previous version
  exists (not when the old value was inherited or the default), so a later change is never overwritten unseen. Secrets
  show "Diganti (rahasia tidak ditampilkan)" and no restore.
- **Aktivitas tab:** the same component, filtered to the resource: a school (rows about the school, its invitations,
  help requests and support sessions, and setting changes at that school), a staff member (the account and its
  scopes) or a help request.
- **Riwayat versi tab** (`inertia/components/resource/version_history.tsx`): a version is one change request's rows for
  the resource (a row written without a request is its own version), numbered 1…n oldest first, listed newest first,
  with date, who, approver and change count; the numbers stay stable on long histories. Waiting and scheduled requests
  show on top as "Belum berlaku" without a number. "Bandingkan" picks two versions (side by side on desktop, stacked on
  phone; `?banding=<a>,<b>`) and shows the resource's value after each for every key either touched. "Pulihkan versi
  ini" puts that version's values back through the Ringkasan; it waits while an usulan on the same values is open
  ("Ada usulan untuk pengaturan ini. Selesaikan dulu sebelum memulihkan versi lama."). The log restores one value,
  Riwayat versi a whole version (D-568). Secrets are never shown or restored.
- **Riwayat versi page** `/pengaturan/riwayat` (RS-73) stays for every setting, with `?key=` for one.

## 11. Sakelar fitur (D-559)

- **List:** feature, group, status summary as text and chip ("Aktif untuk semua", "Bertahap 25% sekolah", "Mati
  darurat", "Aktif di 3 wilayah"), plan mapping, last change, waiting chip.
- **Detail, Pengaturan tab:** "Siapa yang mendapat fitur ini" with target blocks: Semua (on/off), Paket (SIGRAK Guru,
  SIGRAK Sekolah, SIGRAK Pengawas; core or add-on, D-211), Jenjang (SD, MI, SMP, MTs), Wilayah, Sekolah (list),
  Bertahap (percentage of schools, slider plus number field). Resolution between targets follows the sibling draft
  (§6.1): emergency Global off, then school, region, level, plan, rollout (stable hash per school), D-568;
  the block shows the result live: "Aktif untuk 412 dari 1.650 sekolah".
- **Emergency:** top-right destructive button "Matikan darurat". Tier 4 dialog, "Batal" focused, Enter does not
  confirm: "Matikan Tanya asisten untuk semua sekolah?". For staff the body adds "Fitur baru mati setelah Pemilik
  menyetujui." and the button reads "Kirim usulan darurat"; for Pemilik it asks the TOTP code and applies at once.
- **Phone:** list and detail readable; on/off and "Matikan darurat" available; target editing works in stacked blocks.

## 12. Peran dan wewenang (D-314, D-338, D-339)

Extends `pages/console/access_matrix.tsx` (read-only matrix today).

- **Matrix:** rows are powers grouped by service group, columns the 11 roles, sticky first column and header;
  checkbox cells with visible labels for screen readers ("Admin: Kelola sekolah"). Edits collect and go through the
  Ringkasan perubahan.
- **Safeguards (shown, not hidden):** for an Admin, their own role columns and the Pemilik column are read-only with a
  lock and the note "Anda tidak bisa mengubah wewenang peran Anda sendiri atau peran Pemilik." The Pemilik column
  always holds every power and nobody edits it, so the owner is never locked out (D-568, D-579).
- **Scopes per person:** on the Staf detail page, Pengaturan tab: roles held, each with region, school list, level
  and field (D-338). Admins see their own detail page read-only.
- **Phone:** read-only, one accordion per role, with the note "Ubah wewenang lebih mudah di laptop."

## 13. Teks dan istilah (D-563, D-581, D-583, D-590)

`admin.` `/teks-istilah`. Opens with `settings.view` or `texts.manage`; only `texts.manage` proposes a change, and
anyone else sees the list and the texts read-only (D-583). Texts have two levels: Nasional for every text, and a
school for its terms. The page follows the console context (§5):

- **Nasional:** every text is edited as below.
- **Sekolah:** the school's terms for its own level are edited for that school (the same keys as the group Istilah in
  Pengaturan sekolah; every term when the school's level is unknown). A note says "Di konteks sekolah, hanya istilah
  yang bisa diubah." Every other text shows the text in force and its source, read-only, with "Teks ini hanya diatur
  di tingkat Nasional."; a term of another level is read-only too.
- **Wilayah:** every text is read-only with "Teks tidak punya tingkat Wilayah. Ubah di tingkat Nasional atau di
  konteks sekolah."
- **Who edits a school's term from the console:** Tim SIGRAK with `texts.manage` reaching that school, waiting for
  Pemilik; Pemilik applies with a fresh code (D-581). A term with an open request at the school is read-only until it
  ends, except for Pemilik; this hold applies only at a Sekolah. At Nasional the row stays editable, and a second
  request on the same key by anyone but Pemilik is refused at the Ringkasan as already open. The posted context is
  checked as in §7: malformed, out of scope or a Wilayah refuses the item, nothing is drafted. Schools still set their
  own terms in Pengaturan sekolah (§16).
- **A school's unused override:** at a Sekolah, the school's own override marked "Tidak dipakai lagi" (the key is gone
  from the lang files, is no longer a term, or is a term of another school level) is listed at that Sekolah. It can
  only be reset there with "Kembalikan ke nilai turunan"; a new value is refused (D-583, D-590).

- **List:** search by the text people see or by key; filters for area (Aplikasi sekolah, Konsol tim, Situs publik,
  Dipakai bersama), text group, "Hanya yang diganti" and "Perlu ditinjau". Each row: key, current text, default text,
  a source badge ("Bawaan" or "Diganti"), "Istilah sekolah" for a term, and the flags "Teks bawaan berubah" or
  "Tidak dipakai lagi". At a Sekolah each row also shows the text in force at the school and its source, and the
  filter "Hanya istilah" narrows the list to terms. Validation messages are never listed (server only).
- **Editor (side sheet):** default text read-only, new text field with a counter to 2,000 characters, placeholders
  shown as chips that must stay ("{nama}"); the EYD V and plain-copy check runs on blur and on save and lists each
  problem under the field (tier 3) with the rule: "Tulis Rp tanpa spasi: Rp75.000." Save is refused until the checks
  pass. "Jadwalkan" sets a start time in WIB. Save opens the Ringkasan perubahan (§8).
- **Preview:** "Lihat di layar asli" keeps the checked draft for this staff member only, for 15 minutes. Console texts
  show on every console page they open, under a banner with "Akhiri pratinjau"; public-site texts open one public page
  through a signed link with the marker "Pratinjau teks, belum berlaku" (sticky while scrolling), not indexed or
  cached, and each link made is logged; app texts preview only in the editor, with placeholders as chips, since staff
  hold no school account (D-583, D-584). A school's term edited at a Sekolah has no "Lihat di layar asli"; the
  editor's checks and placeholders still run, and "Jadwalkan" works as at Nasional (D-590).
- **Reset:** "Kembalikan ke teks bawaan" goes through the summary like any change; it also clears a "Tidak dipakai
  lagi" override. At a Sekolah, "Atur untuk konteks ini" sets the school's term and "Kembalikan ke nilai turunan"
  clears it; the copy names what applies after it: the Nasional text, the Profil Jenjang term or Bawaan SIGRAK. A
  school's own "Tidak dipakai lagi" override is reset only at that Sekolah, and only reset: a new value is refused.
- **Flags:** "Teks bawaan berubah" (the default changed since the override was saved) and "Tidak dipakai lagi" (the
  key is gone); a flagged override is not shown to anyone until it is saved again or reset (D-581).
- **Schools:** only terms the registry marks; in "Pengaturan sekolah", group "Istilah" (§16), or from the console in
  a Sekolah context (above).
- **Phone:** search and edit work; preview opens a new tab.

## 14. Templat (D-564, D-585, D-586, D-590)

`admin.` `/templat`. Opens with `settings.view` or `message_templates.manage`; only `message_templates.manage`
proposes a change, and anyone else sees the list, the bodies and the preview read-only, with the note "Anda bisa
melihat semua templat, tetapi belum bisa mengubahnya." Message templates are set at the national level ("Nasional")
or for one Wilayah through the context picker (§5); schools never edit them. Only a template sent on behalf of one
school (today the school invitation and the help reply) takes a Wilayah version; the others go to a person and are
Nasional only: the row shows "Hanya Nasional", the editor shows no Wilayah context (a Wilayah link opens the Nasional
editor) and notes "Templat ini hanya punya versi Nasional. Pesannya dikirim ke perorangan, bukan atas nama sekolah,
jadi tidak ada versi wilayah."

- **Context:** the editor follows the resolved console context (§5), scope-checked with the usual fallback; it never
  reads a region from the link on its own. A Wilayah opens that region's editor for a template that takes a Wilayah
  version, and the Nasional editor for the others. A Sekolah opens the editor of the level whose version applies to
  that school (its nearest Wilayah holding one, else Nasional) with the note "Templat tidak punya tingkat Sekolah.
  Yang berlaku untuk sekolah ini diatur di {level}."; editing there follows that level's rights. Nasional-only
  templates and the print frame always open at Nasional. Links from the list keep the context, and a save still
  names its exact target and goes through the change flow (D-590).
- **List by kind:** Pesan, Dokumen dan PDF, Konten AI. Pesan (RS-76 part a) and Dokumen dan PDF (part b) work;
  Konten AI shows "Segera hadir" (part c, after P5-04). Import and export templates are not listed (D-150). Pesan lists every
  email and WhatsApp template with search and a filter "Saluran" (Email, WhatsApp). Each row: name, channel, a
  source badge ("Bawaan" or "Nasional"), "Hanya Nasional" or "Diatur sendiri di {count} wilayah" (versions in
  force), "{count} versi wilayah perlu dilihat" (Wilayah versions not used), the flag "Templat bawaan berubah" and
  the date of the last change.
- **Editor (desktop, two panes):** left the template: for an email "Subjek email", "Judul", paragraphs ("Tambah
  paragraf"), "Label tombol" when the mail has a button and "Catatan penutup"; for WhatsApp "Teks pesan". Each text
  has a counter to 2,000 characters. "Sisipkan isian" lists the template's fields as chips with Indonesian labels;
  a field marked "Wajib" must stay. "Berlaku untuk" names the level; "Lihat templat bawaan" shows the code default.
  Right the live preview (email or WhatsApp bubble).
- **Checks:** the EYD V and plain-copy check of §13 runs on blur and on save, plus the field rules: unknown or
  incomplete fields, a removed required field, an email without a paragraph, a line break in "Subjek email",
  "Judul" or "Label tombol", and a web or email address in fixed text (links come only from fields). Each problem
  shows under its field (tier 3); "Lanjut ke ringkasan" is refused until the checks pass.
- **Preview:** "Pratinjau untuk" picks a real record the staff member may view (at most 20); with none, or with
  "Tanpa data", fields show as chips, never invented data (D-568). The preview sends nothing.
- **Saving:** "Lanjut ke ringkasan" opens the Ringkasan perubahan (§8), with "Jadwalkan" in WIB. Every non-Pemilik
  change waits for Pemilik in Persetujuan (§9). Ringkasan, Persetujuan and Riwayat versi name the item "Templat:
  {name}" and show the old and new text per part.
- **Reset:** "Kembalikan ke bawaan" goes through the summary like any change. At the national level the code
  default applies again; for a Wilayah its schools use the Nasional template again.
- **Flag:** "Templat bawaan berubah" (the code default changed since the version was saved); the version is not
  used until it is saved again or reset.
- **Versions:** "Riwayat versi templat ini" opens Riwayat versi (§10) for the template, with compare and restore; a
  restore is a new version through the summary.
- **Dokumen dan PDF (D-586):** the two parts of the shared print frame, "Baris kaki halaman" (`print_frame.footer`)
  and the signature captions (`print_frame.signature`: "Baris tempat dan tanggal" and "Keterangan pengesahan"). Both
  are Nasional only, used on every school's documents; the list notes that each school sets its own letterhead and
  signers in Pengaturan sekolah. The page opens with `settings.view`, `message_templates.manage` or
  `document_templates.manage`; only `document_templates.manage` reaching every school (or Pemilik) proposes a change,
  and anyone else sees "Anda bisa melihat templat dokumen, tetapi belum bisa mengubahnya." The editor works as for
  a message: "Sisipkan isian" (`{nama_sekolah}`, `{tanggal_cetak}`, `{halaman}` (Wajib), `{jumlah_halaman}`; or
  `{tempat}`, `{tanggal}`), the same checks with one line per text, and the summary, approval, reset and versions
  above. The preview is "Pratinjau halaman contoh": the sample page as a PNG made on the server, with text that
  holds no pupil data, sample signers and no letterhead; with loading, "Perbaiki isinya dulu agar halaman contoh
  bisa dibuat." while a check fails, and "Coba lagi" when the page could not be made. One preview per staff
  member at a time; a second, or a full queue, is refused with "Server sedang sibuk membuat contoh halaman. Coba
  lagi beberapa saat lagi." A part whose page does not compile is refused. "Kirim usulan" or "Terapkan" in the
  Ringkasan and an approval compile the page too, one at a time per staff member; a second meanwhile gets the same
  busy message and nothing is sent or decided.
- **Schools:** letterhead and signers in Pengaturan sekolah, tab "Kop dan tanda tangan" (§16). Tim SIGRAK never edits
  them.
- **Phone:** read-only preview and version list, note "Editor templat paling nyaman di laptop."

## 15. Paket pengaturan (D-567)

- **On staging:** "Buat paket": pick what goes in (changes since the last package, whole groups, or chosen
  settings), review the list, download. Secrets never go in; the list says "Rahasia tidak ikut dalam paket."
- **On production:** "Impor paket": upload → check (unknown keys, type errors listed per row, tier 3) → the
  Ringkasan perubahan with differences only, plus "Tidak diterapkan: diatur di server" rows for env values →
  Pemilik applies with TOTP, others send one usulan for the whole package.
- **List:** packages made or imported, with author, date, status and the Persetujuan link.
- **Phone:** list and status; building and importing work best on a laptop (note shown).

## 16. Pengaturan sekolah in the app (D-558, D-562, D-565, D-593)

`app.` `/pengaturan-sekolah`, in the app shell (not the console, D-010), for the school operator and the principal.

- **Tabs (`school_settings_tabs.tsx`):** Pengaturan, Kop dan tanda tangan, Persetujuan (the principal only) and Log
  pengaturan show on all four pages. Each tab is its own page and URL; on a phone the row scrolls sideways and brings
  the current tab into view. The Persetujuan tab carries the principal's count (below).
- **Pengaturan tab, the §7 pattern (D-593):** the school-level registry entries the member may see, including "Ukuran
  kertas cetak" and "Huruf cetak", built from the shared parts in `inertia/components/settings_editor/`.
  - **Toolbar:** "Cari pengaturan…" over label, key and help; "Grup"; "Sumber" (Semua, Diatur sekolah, Ikut tingkat di
    atas, Bawaan SIGRAK, Diatur di server); "Hanya yang diubah". There is no "Tampilkan semua": the page lists only
    entries a school can hold. `?cari=<key>` opens that field's group, scrolls to it and highlights it.
  - **Groups:** registry groups in registry order, only those with a listed setting, in a left list on a laptop and an
    accordion on a phone; a dot marks a group with unsaved edits. Istilah follows the groups as its own section (also
    in the left list).
  - **Per field:** label, help, the control for the type, the source badge ("Diatur sekolah", "Ikut Nasional", "Ikut
    tingkat kabupaten/kota", "Dikunci oleh Nasional", "Bawaan SIGRAK", "Diatur di server"; the school page names the
    level, not the region), "Bawaan SIGRAK: …", and the chip
    "Menunggu kepala sekolah" or "Berlaku …" with "Diusulkan: …" and "Lihat usulan" while a request holds it. An
    inherited value offers "Atur untuk sekolah ini"; the school's own value offers "Ikuti tingkat di atasnya" ("Setelah
    disimpan, sekolah memakai lagi nilai dari tingkat di atasnya."). An operator's field that needs the principal says
    "Perubahan ini perlu persetujuan kepala sekolah."
  - **Read-only reasons:** locked above ("Dikunci oleh Tim SIGRAK atau wilayah. Sekolah tidak bisa mengubahnya."),
    principal only ("Hanya kepala sekolah yang bisa mengubah pengaturan ini."), an open request ("Sudah ada usulan untuk
    pengaturan ini. Tunggu sampai selesai, atau tarik usulannya dulu."). A value the server sets keeps its note: the
    change is stored but does not apply while the server value stays.
  - **Edits collect:** the sticky glass bar "{count} perubahan belum disimpan" with "Batal" and "Tinjau perubahan".
    "Tinjau perubahan" checks the types first, then posts every collected edit as one draft (1 to 50 items) to
    `POST /pengaturan-sekolah/ubah` and opens the Ringkasan of Pengaturan sekolah (`/pengaturan-sekolah/ringkasan`).
    A term saved from the Istilah dialog joins the same draft (below). Nothing saves per field. Leaving with unsaved edits asks first (§7).
  - **Open requests** stay on top ("Usulan dan jadwal") with "Tarik usulan" or "Batalkan jadwal" behind a dialog.
  - **Empty:** "Belum ada pengaturan yang bisa diubah sekolah."; filtered: the §7 copy with "Hapus saringan".
- **Kop dan tanda tangan (D-031, D-586):** `/pengaturan-sekolah/kop-dan-tanda-tangan`, for the operator and the
  principal.
  - **Kop:** the letterhead in force with its size in pixels, or "Belum ada kop. Dokumen dicetak tanpa kop." The
    rules show before the upload: PNG or JPG, 2,000 to 8,000 px wide, 4 to 8 times as wide as high, at most 2 MB;
    printed on the first page of every document, at most 4 cm high. The page checks type, size, width and shape
    before sending, measuring the pixels as the file stores them; the server checks again by the file's content.
    An image saved with a rotation tag is refused ("Gambar ini tersimpan dalam posisi diputar. Simpan ulang gambar
    dalam posisi tegak, lalu pilih lagi."), so the preview and every print show the same image. Each problem says
    what to do ("Potong bagian kosong di atas atau di bawah kop."). At most 10 uploads an hour per account.
  - **Penanda tangan:** 1 to 3 rows, the first always the principal ("Kepala sekolah", title by default "Kepala
    Sekolah"); each row has "Jabatan", "Nama lengkap" and an optional "NIP" (18 digits). "Tambah penanda tangan" adds
    a row up to 3. No signature image: documents are signed by hand after printing.
  - **Pratinjau:** "Lihat pratinjau" makes the sample page with the drafts (or the letterhead and signers in force):
    a heading and two paragraphs of neutral text, the letterhead, the signature block and the footer, in the
    school's paper and font. Nothing is saved and no pupil data shows. One preview per account at a time; a
    busy server refuses it with "Server sedang sibuk membuat contoh halaman. Coba lagi beberapa saat lagi."
  - **Kertas dan huruf:** shown read-only with a link "Ubah kertas dan huruf di tab Pengaturan"; they change there
    without approval.
  - **Saving:** "Lanjut ke ringkasan" per section goes to the Ringkasan of Pengaturan sekolah. The operator's change
    waits for the principal ("Perubahan ini perlu disetujui kepala sekolah."), and the section shows "Menunggu
    persetujuan" until the request is decided or withdrawn; the principal's own change applies after the summary.
    "Kembalikan ke bawaan" removes the letterhead or the school's signers from the next documents; documents already
    made keep theirs. Sending from the Ringkasan and the principal's approval compile the sample page, one at a time
    per account; a second meanwhile, or a busy server, gets "Server sedang sibuk membuat contoh halaman. Coba lagi
    beberapa saat lagi." and nothing is sent or decided. If the stored letterhead image is gone, sending is refused
    with "Gambar kop tidak ditemukan. Unggah ulang gambar kop, lalu lanjutkan."; a waiting request whose image is
    gone fails when it would apply, with the note "Perubahan kop tidak diterapkan karena gambar kopnya
    tidak ditemukan. Unggah ulang gambar kop, lalu usulkan lagi." Ringkasan, Persetujuan and the log show the old
    and new image or signers; the Ringkasan shows an unsent image only while the draft lasts, and the image of a
    refused, withdrawn or failed request is no longer shown, and the log says "Gambar tidak tersedia lagi."
    instead. Saving the Pengaturan tab keeps a letterhead or signers already in the member's draft.
  - **Phone:** complete (D-562): upload, signers, preview and saving.
- **Istilah (D-584, D-593):** a section after the groups, one row per term the registry marks, with the text in force and where it comes from (Istilah
  sekolah, Nasional, Profil Jenjang, Bawaan) and a "Menunggu persetujuan" badge while a request holds it. The editor
  shows the default (the Profil Jenjang term, else the lang file) and the Nasional term read-only, placeholder chips,
  the checks on blur and save, a counter to 2,000 characters, "Lihat di layar asli" and "Kembalikan ke bawaan". A term
  is still edited one at a time in this dialog (a bottom sheet on a phone), but it saves nothing on its own: saving it
  sends the term together with the setting edits already collected in the sticky bar, as one draft of at most 50
  items, and opens the same Ringkasan, so one review covers both. The operator's change waits for the principal (note "Perubahan ini perlu disetujui kepala sekolah."); the principal's
  applies after the summary. The preview keeps the draft term in the member's own session for 15 minutes and shows it
  on every app page that member opens, under a banner with "Akhiri pratinjau"; nobody else sees it.
- **Operator:** ordinary changes apply after the summary; changes the registry marks as important become an usulan
  for the principal: "Perubahan ini perlu disetujui kepala sekolah." The summary's button then reads "Kirim ke kepala
  sekolah". A school without a principal keeps those changes waiting (D-568).
- **Principal (`/persetujuan` on `app.`):** sections Menunggu, Terjadwal and Sudah diputuskan; approves or rejects one
  request at a time. Approving needs no authenticator code (D-343 asks it only of Pemilik and Admin; D-593). The
  rejection note stays optional (D-593; the console requires one, D-592); the form asks for it with the hint "Tulis
  alasannya agar operator tahu apa yang perlu diubah." The principal's own changes apply after the summary. Empty
  Menunggu: "Tidak ada perubahan yang menunggu kepala sekolah."
- **Log pengaturan (`/log-pengaturan`, D-562, D-568):** the last 100 changes that reach the school: its own, and
  Wilayah and Nasional changes; who, what, when, where from, old → new and status. Tim SIGRAK changes show as "Tim
  SIGRAK" with the role, never a name. Support session rows never show (D-341). Empty: "Belum ada perubahan
  pengaturan. Perubahan dari sekolah dan dari Tim SIGRAK akan tercatat di sini."
- **Count (D-569, D-593):** the principal sees the number of changes waiting for them on the Persetujuan tab and on
  the app menu item (Persetujuan, else Pengaturan sekolah), "99+" above 99; other roles see none. Shared prop
  `schoolApprovalCount` on `app.` pages. The bell stays as D-505.
- **Phone:** complete, since school staff use phones: accordion groups, the sticky bar, approvals.

## 17. Screen states

Common to every screen: pages come drawn from the server, so they have no loading state of their own; a part that
loads data after the page is drawn (a resource tab, the log's row sheet, the context search) shows a skeleton of the
final shape (`patterns/skeletons.tsx`) while it loads and an error panel with "Coba lagi" when it fails. No permission
is the standard 403 page ("Anda tidak punya akses"); offline is the tier-5 banner of the shell. RS-77 part e checked
these states on every page below.

| Screen | Empty | Error | Pending approval | Conflict (open usulan exists) |
|---|---|---|---|---|
| Settings editor (`/pengaturan`) | "Belum ada pengaturan yang bisa Anda lihat di konteks ini. Pilih konteks lain di bagian atas."; search: "Tidak ada pengaturan yang cocok dengan “…”." + "Hapus pencarian"; filters: "Tidak ada pengaturan yang cocok. Ubah kata pencarian atau saringannya." + "Hapus saringan" | Sending refused: banner "Perubahan belum terkirim. Periksa hal berikut, lalu coba lagi." with each reason, edits kept | Chip at the field with the proposed value | Field read-only with the reason and "Lihat usulan" (§8) |
| Ringkasan perubahan | — (an editor sends no empty draft) | Save failed: tier-5 banner on the page, draft kept, "Coba lagi" | After sending: back to the editor, chip shows | Refused as already open (§8) |
| Persetujuan | Menunggu: "Tidak ada usulan yang menunggu."; Terjadwal: "Tidak ada perubahan yang terjadwal."; Selesai: "Belum ada usulan yang selesai."; Usulan saya: "Anda belum mengirim usulan. …"; Terjadwal with a Sumber filter: "Tidak ada perubahan terjadwal dari konsol." / "… dari sekolah." + "Tampilkan semua" | Row-level reason on a failed approval; rows stay selected | — | Changed-value banner (§9) |
| Log aktivitas, Aktivitas | "Belum ada aktivitas yang tercatat."; filtered: "Tidak ada aktivitas yang cocok dengan filter ini." + "Hapus filter" | Row sheet or tab: "Bagian ini belum bisa dimuat. Periksa internet, lalu coba lagi." + "Coba lagi" | — | — |
| Riwayat versi | "Belum ada versi yang tercatat."; one version: "Baru ada satu versi." | Tab panel + "Coba lagi" | Waiting or scheduled version marked "Belum berlaku" | Restore blocked while an usulan waits: "Ada usulan untuk pengaturan ini. Selesaikan dulu sebelum memulihkan versi lama." |
| Resource tabs (Pengaturan) | "Belum ada pengaturan sekolah ini yang bisa Anda lihat." | Tab panel + "Coba lagi" | — | — |
| Semua layanan, Favorit | Search: "Tidak ada layanan yang cocok dengan "…"."; Favorit: "Sematkan layanan yang sering Anda buka dari Semua layanan." | A failed favourite save puts the list back: "Favorit belum tersimpan. Periksa sambungan internet, lalu coba lagi." | — | — |
| Context picker | "Tidak ada wilayah atau sekolah yang cocok dengan “…”."; gone or empty scope: the scope notice in its place and an empty state on the context pages (§5) | "Pencarian belum berhasil. Periksa koneksi internet, lalu coba lagi." with "Coba lagi"; too many searches: "Terlalu banyak pencarian dalam waktu singkat. Tunggu sebentar, lalu coba lagi." | — | — |
| Sakelar fitur | "Belum ada fitur dengan sakelar." | Panel + "Coba lagi" | Chip "Menunggu", target view shows current and proposed | Banner, edit disabled |
| Peran dan wewenang | — (always has roles) | Panel + "Coba lagi" | Changed cells outlined with "Menunggu" label | Banner on the matrix |
| Teks dan istilah | "Tidak ada teks yang cocok." | EYD check failed: tier 3 list | Chip at the row | Banner in the editor |
| Templat | "Belum ada templat pesan."; filtered: "Tidak ada templat yang cocok dengan pencarian atau filter ini." + "Hapus filter" | Preview with a record failed: in the preview pane, "Pratinjau dengan data belum bisa dimuat. Isian tampil sebagai kotak dulu." | Chip "Versi menunggu" | Banner in the editor |
| Paket pengaturan | "Belum ada paket." + "Buat paket" (staging) | File check failed: tier 3 list per row | Package usulan in the list | Rows with an open usulan listed as "Dilewati: ada usulan" |
| Pengaturan sekolah | "Belum ada pengaturan yang bisa diubah sekolah."; filters as the settings editor; Persetujuan, Menunggu: "Tidak ada perubahan yang menunggu kepala sekolah."; Log pengaturan: "Belum ada perubahan pengaturan. Perubahan dari sekolah dan dari Tim SIGRAK akan tercatat di sini." | As the settings editor | Chip "Menunggu kepala sekolah" or "Berlaku …" | Field read-only with the reason and "Lihat usulan" |

Values read from env, locked from above, or Pemilik-only are never an error state: they show the read-only badges of §5.

## 18. Feedback map (`sigrak-feedback`)

| Event | Tier and component | Copy |
|---|---|---|
| Field edited (not yet saved) | 0: counter in the sticky bar | "2 perubahan belum disimpan" |
| Edits dropped with "Batal" | 1: toast with "Urungkan" | "Perubahan yang belum disimpan sudah dibuang." |
| Type error | 3: inline + summary | "Isi dengan angka, misalnya 1,5." |
| Pemilik applies | 1: toast | "Perubahan disimpan dan sudah berlaku." |
| Pemilik schedules | 1: toast; chip at the field | "Perubahan disimpan dan akan berlaku pada waktu yang Anda pilih." |
| Staff sends usulan | 0 chip + 1 toast | "Perubahan dikirim ke Pemilik." |
| Operator sends to the principal | 0 chip + 1 toast | "Perubahan dikirim ke kepala sekolah." |
| Urgent usulan refused while the Darurat lock is busy | the refusal banner of §17, edits kept | "Usulan mendesak Anda yang lain sedang diproses. Coba kirim lagi beberapa saat lagi." |
| Wrong TOTP code | 3: inline at the code field | "Kode tidak cocok atau sudah dipakai. Tunggu kode berikutnya, lalu coba lagi." |
| Approve / reject one or many | 1: one toast; failed rows keep the reason (tier 0) | "5 perubahan disetujui dan berlaku." |
| Restore, emergency switch-off, cancel a schedule | 4: dialog, the safe button focused, then summary (cancel: none) | "Pulihkan “14 hari” untuk Kabupaten Kudus?" |
| Leaving (a link, the menu) or changing context with unsaved edits; reload and tab close get the browser's question; the Back button does not ask | 4: dialog, focus on "Tetap di sini" | "Perubahan belum disimpan" |
| Changed value, open usulan conflict | 5: banner in the detail; reason at the field | §8, §9 |
| Staging | 5: bar at the top of the page | "Staging. Perubahan di sini tidak sampai ke sekolah." |
| Pin or unpin a favourite | 0: star fills | — |

No undo toast for applied configuration changes: the server cannot honour an instant undo that skips approval, so
the way back is "Pulihkan" in Riwayat versi or the log (D-568).

## 19. Follow-up tasks

| Task | Sections | State |
|---|---|---|
| RS-73 configuration core (backend for all below) | data behind §5 states, §8, §9, §10, §15 | done |
| RS-74 switches and editable roles | §11, §12 | done |
| RS-75 text and term overrides | §13, school terms in §16 | done |
| RS-76 editable templates | §14, school letterhead in §16 | parts a and b done; AI content templates in part c |
| RS-77 console structure and school settings | §2–§10, §15 UI, §16, §17, §18 | done (2026-12-17) |
| RS-83 console settings editor with per-level edits | §5 states, §7 at every level, §13 school terms, §14 context | done |
| RS-84 drag and drop for Favorit, no colour line under the top bar | §2, §3, §5 | todo |
| RS-85 controls for object, map, reference and file values | §7 read-only fields | todo |
| RS-86 a school's own "Tidak dipakai lagi" terms in Pengaturan sekolah | §16 Istilah | todo |
| RS-87 resource page details: setting names in Riwayat versi rows, units in compare and restore, the school's own invitation days, phone picker focus | §5, §6, §10 | todo |
| RS-88 write-path and access follow-ups (high tier): the Darurat mail read from the stored urgent flag, a lock timeout on its lock, batched current values for the fingerprint, a console list of schools' scheduled changes Pemilik may cancel, Usulan saya without direct changes, one Persetujuan gate for menu, palette and links, a notice for staff whose scope is gone or empty (D-594) | §3, §4, §5, §9, §17, §18 | done (2026-12-17) |
