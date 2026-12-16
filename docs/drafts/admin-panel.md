# Admin panel: structure, navigation, screens and states (draft)

- **Task:** RS-71 part b, plan step 2. Sibling draft: [configuration-model.md](configuration-model.md) (registry,
  levels, resolution, approval and package data). This draft covers what people see and do.
- **Decisions:** D-557…D-567 (texts and terms also D-581, D-583, D-584; message templates D-585; document templates D-586; level name D-582; context picker D-588; settings editor and per-level edits D-589, D-590), with D-010, D-314, D-338, D-339, D-341, D-343, D-388, D-501, D-505, D-506, D-510, D-550.
- **Skills:** `sigrak-ui`, `sigrak-feedback` (tiers of `docs/fondasi/feedback.md`), `bahasa-indonesia-plain` (EYD V,
  D-471). UI copy below is the proposed Indonesian text; it goes into `resources/lang/id` with English keys.
- **Status:** draft for the owner (UI/UX) and `qa`. Items marked *proposed default, owner to confirm* fill gaps the
  decisions leave open; they are recorded as D-568 and D-569.

## 1. Shared names and on-screen labels

The concept names match the sibling draft. The translation tests reject `&` in UI text
(`tests/unit/translations.spec.ts`, `docs/drafts/eyd-rules.md`), so the on-screen label writes "dan".

| Concept (shared name) | On-screen label | Route (D-149) |
|---|---|---|
| registry entry | "pengaturan" (one row in the editor) | — |
| levels Nasional (national level) / Wilayah / Sekolah / Pengguna | "Nasional", "Wilayah", "Sekolah", "Pengguna" (D-582) | — |
| usulan perubahan (change request) | "Usulan perubahan" | — |
| Persetujuan | "Persetujuan" | `/persetujuan` |
| Ringkasan perubahan | "Ringkasan perubahan" | sheet, no route |
| Riwayat versi | "Riwayat versi" | tab `?tab=riwayat-versi` |
| Jadwalkan | "Jadwalkan" | — |
| Paket pengaturan | "Paket pengaturan" | `/paket-pengaturan` |
| Sakelar fitur | "Sakelar fitur" | `/sakelar-fitur` |
| Teks dan istilah | "Teks dan istilah" | `/teks-istilah` |
| Templat | "Templat" | `/templat` |
| Peran dan wewenang | "Peran dan wewenang" | `/peran` (kept) |
| Pengaturan sekolah (app.) | "Pengaturan sekolah" | `app.` `/pengaturan-sekolah` |

## 2. Console shell

Reuses `inertia/layouts/console_layout.tsx`, `components/shell/*` (dark `.sidebar-console`, collapse with `Mod+B`,
drawer below 1024 px, `PaletteMount`, `FlashToasts`). New parts: staging bar, context picker, "Semua layanan",
favourites, Persetujuan count.

```
1280 px
┌──────────────────────────────────────────────────────────────────────────────┐
│ ▨▨ Staging. Perubahan di sini tidak sampai ke sekolah.    [Paket pengaturan] │ ← staging only
├────────────┬─────────────────────────────────────────────────────────────────┤
│ sigrak     │ [● Nasional ▾] [Cari atau ketik perintah…  Ctrl K]  [✓ 3] [Akun]│ ← top bar (glass)
│ Konsol tim │─────────────────────────────────────────────────────────────────│ ← 3 px line in context colour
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
| Top bar | Context picker, palette field, Persetujuan button with count, account menu | Row 1: menu, wordmark, palette icon, Persetujuan icon with count, account. Row 2: the context chip full width |
| Staging bar (D-567) | Full-width bar above everything, never dismissible, striped background plus the word "Staging" (not colour alone) | Same bar and sentence: "Staging. Perubahan di sini tidak sampai ke sekolah." |
| Breadcrumbs | `crumbsFor` extended: group › service › record › tab | Only the parent link ("‹ Sakelar fitur") |

- **Staging colour:** *proposed default, owner to confirm:* a new token `--env-staging` (amber family, AA for its text
  in light and dark) with a diagonal stripe, kept apart from the status colours (D-445) and the 8 category hues. The
  browser tab title starts with "[Staging]".
- **Persetujuan count:** Pemilik sees the number of waiting usulan perubahan; other staff see their own waiting ones.

## 3. Navigation by service groups (D-565)

*Proposed default, owner to confirm.* D-565 gives five example groups; the console already has Bantuan and Tim
sections, which stay as their own groups. Planned pages appear only when built (no "Segera hadir" rows, as D-506).

| Group (label) | Existing pages | Planned pages |
|---|---|---|
| (top, no heading) | Ringkasan `/` | Persetujuan `/persetujuan` |
| Favorit | the person's pinned services | — |
| Sekolah dan pengguna | Sekolah, Pengguna, Akses awal, Direktori sekolah, Perubahan wilayah, Usulan wilayah, Kalender wilayah, Daftar IP sekolah | Wilayah (resource page per region) |
| Konten dan kurikulum | Kabar, Acara, Cerita Sekolah, Halaman legal, Kurikulum, Bank Praktik Baik | — |
| Bantuan | Permintaan bantuan, Pesan kontak, Sesi bantuan, Bank Masalah, Forum Masalah→Solusi | — |
| Bisnis | — | Paket dan harga (D-157, D-158, D-500), Fitur paket (core/add-on, D-211), Pembayaran (D-340), Mitra (D-342) |
| Pengaturan | Pengaturan (Umum becomes the full editor), Integrasi, Model AI, Tautan komunitas | Sakelar fitur, Teks dan istilah, Templat, Paket pengaturan |
| Tim dan akses | Staf, Peran (renamed "Peran dan wewenang"), Log aktivitas | — |
| Sistem | Kesehatan sistem, Peta uji coba | — |

- Every item keeps its `ability` filter (`consoleNav`); a group with no visible item is hidden.
- `SettingsTabs` goes: the four Pengaturan parts become sidebar items of the Pengaturan group.
- **"Semua layanan":** a button at the top of the sidebar (and a palette command) opens a wide panel (desktop) or a
  full-height sheet (phone): a search field with focus, then every service the person may open in group columns, each
  with its icon box, name and one-line description, and a star button "Sematkan ke favorit" / "Lepas dari favorit".
  Esc closes. The search also matches the palette keywords (`palette.keywords.*`).
- **Favourites:** pinned services show under "Favorit" in the order the person drags them (keyboard: "Naikkan" /
  "Turunkan" in the item's menu). Stored per person in `user_settings` like `sidebar_collapsed` (*proposed default*).
  Empty: "Sematkan layanan yang sering Anda buka dari Semua layanan."

## 4. Command palette sources (D-506, D-565)

The palette of UX-04 (`components/command/*`) gains two groups. Every result is filtered on the server by the
person's powers and scope; a result they cannot open is never shown.

| Group | Source | Example query → result |
|---|---|---|
| Terakhir dibuka | `recent_items` (exists) | — |
| Pergi ke | menu items by ability (exists) plus "Semua layanan" | "templat" → Templat |
| Cari (data) | Sekolah (name, NPSN), Pengguna, Staf, Permintaan bantuan (exist); add Wilayah and Usulan perubahan | an NPSN → that school's detail page |
| Pengaturan (new) | registry entries: label, key, synonyms, group | "masa uji coba" → the setting, opened in the editor with the field highlighted, in the current context |
| Tindakan (new) | actions the person holds: "Matikan fitur…", "Ganti konteks…", "Buat paket pengaturan", "Buka Persetujuan" | "matikan fitur" → picks a feature, then opens its Ringkasan perubahan |
| Bantuan | exists | — |

- An action never applies a change from the palette: it opens the same Ringkasan perubahan as the page.
- The result row of a setting shows its group and current source badge ("Ikut Nasional").

## 5. Context picker: Nasional / Wilayah / Sekolah (D-565, D-588)

```
[● Nasional ▾]         [◆ Kabupaten Kudus ▾]          [■ SDN Jati 1 · NPSN … ▾]
 primary, globe icon    category-4, map icon            category-5, school icon
```

- **Trigger:** icon, colour dot, the level word and the full name; the colour only reinforces the icon and the level
  word in the popover and the screen-reader label ("Konteks: Wilayah, Kabupaten Kudus"). Nasional uses `--primary`,
  Wilayah `--category-4`, Sekolah `--category-5`, on the picker button only; there is no coloured line under the top
  bar (D-588).
- **Popover (desktop) / bottom sheet (phone):** search field ("Cari wilayah, sekolah, atau NPSN"), "Nasional", the
  last 5 contexts, then results grouped as Provinsi, Kabupaten/kota, Kecamatan, Sekolah. Staff see only contexts in
  their scope (D-338), whatever their powers: a context is a place, not a power. Staff without an all-schools scope
  have no "Nasional" entry and start in their region or school.
- **Persistence:** the context is part of the URL (`?konteks=global`, `?konteks=wilayah-3319`, `?konteks=sekolah-…`)
  so links and the back button keep it; the last five per person are kept, and a page opened without `?konteks` uses
  the last one. A context outside the person's scope is never used: the page falls back to the last valid one, then
  home (D-588). A form that writes at the context checks the posted context exactly and refuses it when it is
  malformed or out of scope, never falling back (D-589).
- **Every page follows it:** lists filter to the context (Sekolah in Kabupaten Kudus); settings, switches, texts and
  templates show the effective value for that context and edit at that level where the level exists: Pengaturan at
  every level (§7), Teks dan istilah a school's terms at a Sekolah (§13), Templat a Wilayah version (§14). Pages
  without levels (Staf, Kesehatan sistem, Log aktivitas unless filtered) show the chip "Sama untuk semua konteks" next
  to the title instead of ignoring the picker silently.
- Changing context on a page with unsaved edits asks first (tier 4: "Perubahan belum disimpan", focus on "Tetap di
  sini").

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

## 6. Resource list → detail page (D-565, D-510)

- **List:** the UX-05 data table (`components/data_table/*`): column filters, sort, saved views ("Tampilan"), column
  settings, multi-select with the bulk bar. Phones show cards and pick saved views only (D-510).
- **Detail:** page header with icon box, name, eyebrow (resource type), status chip and source badge; main actions
  top right (at most two buttons plus a "Lainnya" menu); then fixed tabs (`motion-tabs`), each with its own URL
  (`?tab=`):

| Tab | Content |
|---|---|
| Ringkasan | Key facts, counts (count-up), what applies now in the current context, waiting usulan |
| Pengaturan | The settings editor (§7) filtered to this resource |
| Aktivitas | The activity log component (§10) filtered to this resource |
| Riwayat versi | Versions of this resource's configuration (§10) |

```
Sekolah › SDN Jati 1                                   [Ubah pengaturan] [Lainnya ▾]
■ SEKOLAH  SDN Jati 1   ● Aktif   Ikut Kabupaten Kudus
[Ringkasan] [Pengaturan] [Aktivitas] [Riwayat versi]
```

- Phone: header stacks, actions go into one "Tindakan" button (bottom sheet), tabs scroll sideways.
- Existing detail pages (`school.tsx`, `staff_member.tsx`, `help_request.tsx`, curriculum `version.tsx`) move to this
  shape in RS-77; curriculum keeps its own compare and publish (D-317).

## 7. Settings editor pattern (D-589, D-590)

Used by `/pengaturan` (all registry entries, RS-83), every Pengaturan tab and "Pengaturan sekolah".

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
  Leaving or changing context with unsaved edits asks first (tier 4). Every console editor that collects edits does the
  same, Sakelar fitur's feature page included.
- **Empty:** "Belum ada pengaturan yang bisa Anda lihat di konteks ini. Pilih konteks lain di bagian atas."; with
  filters: "Tidak ada pengaturan yang cocok. Ubah kata pencarian atau saringannya." with "Hapus saringan".
- **Preview** where the registry says so (text, templates, appearance): "Pratinjau" opens the real screen in a side
  sheet or a new tab, for this staff member only.

## 8. Ringkasan perubahan and Jadwalkan (D-560)

A side sheet on desktop (560 px), a full-height bottom sheet on phones. Title "Ringkasan perubahan".

| Row part | Content |
|---|---|
| What | Setting label and group |
| Where | Level and target ("Wilayah: Kabupaten Kudus") |
| Old → new | "7 hari → 14 hari"; long text as a diff; secrets as "diganti" |
| Who is affected | "Berlaku untuk 128 sekolah dan 2.310 pengguna" |
| When | "Langsung" or "Jadwalkan": date and time picker ("Mulai 13 Juli 2027, 00.00 WIB") |

- Optional note field "Catatan untuk Pemilik" (staff) or "Catatan" (Pemilik); *proposed default: optional* (D-568).
- **Pemilik:** button "Terapkan" (or "Jadwalkan" when a date is set), then a 6-digit TOTP field in the same sheet
  (D-343, D-561): "Masukkan kode dari aplikasi autentikator". Wrong code: tier 3 inline, input kept. *Proposed default,
  owner to confirm:* every apply or approval asks a new code; one code covers one bulk action; no grace period.
- **Other staff:** button "Kirim usulan". The change becomes an usulan perubahan; the field shows "Menunggu
  persetujuan" (tier 0) and a toast says "Usulan dikirim ke Pemilik." (tier 1).
- **Conflict, pending usulan on the same setting and target:** the row shows a tier-5 banner inside the sheet:
  "Sudah ada usulan untuk pengaturan ini dari …, 12 Desember 2026." with "Lihat usulan". *Proposed default, owner to
  confirm:* one open usulan per setting and target; staff cannot send a second one; the author may "Tarik usulan" and
  send a new one; Pemilik may apply their own value, which closes the waiting usulan as "Diganti oleh Pemilik" and tells
  the author.
- **Scheduled changes:** listed in Persetujuan under "Terjadwal" with "Batalkan jadwal" (itself a change through the
  same summary).

## 9. Persetujuan inbox (D-561)

`/persetujuan`. Pemilik sees every usulan; other staff see the tab "Usulan saya" only.

| Tab | Content |
|---|---|
| Menunggu | Waiting usulan; "Darurat" ones (emergency switch-off) pinned on top with a "Darurat" chip and icon |
| Terjadwal | Approved, waiting for their start date |
| Selesai | Diterapkan, Ditolak, Ditarik, Diganti oleh Pemilik |
| Usulan saya | The person's own usulan with status and the rejection reason |

- **List:** data table: type (icon + label: Pengaturan, Sakelar fitur, Teks, Templat, Peran, Paket, Usulan wilayah),
  summary, context, author, sent, start date, earlier approval (layer proposals: "Disetujui staf wilayah: …").
- **Detail (side sheet on desktop, page on phone):** the Ringkasan perubahan rows, the note, the author, previews.
  Buttons "Setujui" and "Tolak". "Tolak" asks a reason (*proposed default: required*): "Tulis alasan agar pengusul
  tahu apa yang perlu diubah." Then the TOTP field.
- **Bulk:** select rows → glass bulk bar "Setujui 5" / "Tolak 5"; one reason for all rejections, one TOTP code; one
  result toast (tier 1) "5 usulan disetujui." Partial failure: the failed rows stay selected with the reason at each
  row (tier 0 error style).
- **Stale usulan:** when the current value changed after the usulan was sent, a tier-5 banner in the detail shows
  three values: "Saat diusulkan", "Sekarang", "Usulan"; approving needs the explicit button "Setujui dengan nilai
  sekarang berubah" (*proposed default*, D-568).
- **Notice to Pemilik:** the count in the top bar and sidebar. *Proposed default, owner to confirm:* an email to
  Pemilik for "Darurat" usulan, since console notifications wait for R5 (D-505).
- **Phone:** fully usable, since approving is a phone task: card list, detail page, TOTP in a bottom sheet with
  `inputmode="numeric"` and `autocomplete="one-time-code"`; bulk via "Pilih" mode.

## 10. Activity log and Riwayat versi (D-560, D-565)

- **Central log** `/log-aktivitas` (exists: staff, action, from, to filters, pagination) moves to the data table with
  saved views and adds filters for school, type and context. Each row: when, who, what, where, old → new; a row opens
  a side sheet with the full diff, approver and the usulan link.
- **Restore:** "Pulihkan" on a row puts the old value back for that one setting; it opens the Ringkasan perubahan
  prefilled (Pemilik applies with TOTP, others send an usulan). Rows for secrets show "Diganti (rahasia tidak
  ditampilkan)" and no restore.
- **Aktivitas tab:** the same component, filtered to the resource.
- **Riwayat versi tab:** numbered versions of the resource's whole configuration (version, date, who, approver,
  change count). "Bandingkan" picks two versions (side-by-side on desktop, stacked on phone); "Pulihkan versi ini"
  restores the whole set through the summary. *Proposed default:* the log restores one value, Riwayat versi a whole
  version (D-568).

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
  lock and the note "Anda tidak bisa mengubah wewenang peran Anda sendiri atau peran Pemilik." *Proposed default,
  owner to confirm:* the Pemilik column always holds every power and nobody edits it, to avoid locking the owner out.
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

## 16. Pengaturan sekolah in the app (D-558, D-562, D-565)

`app.` `/pengaturan-sekolah`, in the app shell (not the console, D-010), for the school operator and the principal.

- **Tabs:** Pengaturan (the §7 editor for school-level registry entries, including "Istilah", "Ukuran kertas cetak"
  and "Huruf cetak"), Kop dan tanda tangan, Persetujuan (the principal only), Log pengaturan (the school settings
  log). Each tab is its own page; on a phone the row scrolls sideways.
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
- **Istilah (D-584):** one row per term the registry marks, with the text in force and where it comes from (Istilah
  sekolah, Nasional, Profil Jenjang, Bawaan) and a "Menunggu persetujuan" badge while a request holds it. The editor
  shows the default (the Profil Jenjang term, else the lang file) and the Nasional term read-only, placeholder chips,
  the checks on blur and save, a counter to 2,000 characters, "Lihat di layar asli" and "Kembalikan ke bawaan". The
  operator's change waits for the principal (note "Perubahan ini perlu disetujui kepala sekolah."); the principal's
  applies after the summary. The preview keeps the draft term in the member's own session for 15 minutes and shows it
  on every app page that member opens, under a banner with "Akhiri pratinjau"; nobody else sees it.
- **Operator:** ordinary changes apply after the summary; changes the registry marks as important become an usulan
  for the principal: "Perubahan ini perlu disetujui kepala sekolah."
- **Principal:** approves or rejects in "Menunggu persetujuan" with a reason on rejection; *proposed default:* no TOTP
  for the principal (D-343 requires it only for Pemilik and Admin); the principal's own changes apply after the
  summary.
- **Inherited and locked values:** as §5 ("Ikut Kabupaten Kudus", "Dikunci oleh …").
- **Aktivitas:** who, what, when, old → new, including Tim SIGRAK changes for the school. *Proposed default, owner to
  confirm:* staff appear as "Tim SIGRAK" with their role, not their name. Support session rows never show (D-341).
- **Notice:** a count on the menu item and the tab for the principal (*proposed default*; the bell stays as D-505).
- **Phone:** complete, since school staff use phones: accordion groups, single-field edits, approvals.

## 17. Screen states

Common to every screen: loading is a skeleton of the final shape (`patterns/skeletons.tsx`); no permission is the
standard 403 page with "Minta akses ke Admin" text; offline is the tier-5 banner of the shell.

| Screen | Empty | Error | Pending approval | Conflict (open usulan exists) |
|---|---|---|---|---|
| Settings editor | Search with no result: "Tidak ada pengaturan yang cocok dengan \"…\"." + "Hapus pencarian" | Load failed: inline panel "Pengaturan belum bisa dimuat." + "Coba lagi" | Chip at the field, value read-only for others | Field read-only, banner with "Lihat usulan" (§8) |
| Ringkasan perubahan | — (button disabled with no edits) | Save failed: tier-5 banner in the sheet, edits kept, "Coba lagi" | After sending: closes, chip shows | Banner per row (§8) |
| Persetujuan | "Tidak ada usulan yang menunggu." | Row-level reason on failed approval | — | Stale banner (§9) |
| Log aktivitas, Aktivitas | "Belum ada perubahan." / filtered: "Tidak ada aktivitas dengan filter ini." + "Hapus filter" | Panel + "Coba lagi" | Rows of usulan show "Menunggu" | — |
| Riwayat versi | "Baru ada satu versi." | Panel + "Coba lagi" | Waiting version marked "Belum berlaku" | Restore blocked while an usulan waits: "Ada usulan untuk pengaturan ini. Selesaikan dulu." |
| Sakelar fitur | "Belum ada fitur dengan sakelar." | Panel + "Coba lagi" | Chip "Menunggu", target view shows current and proposed | Banner, edit disabled |
| Peran dan wewenang | — (always has roles) | Panel + "Coba lagi" | Changed cells outlined with "Menunggu" label | Banner on the matrix |
| Teks dan istilah | "Tidak ada teks yang cocok." | EYD check failed: tier 3 list | Chip at the row | Banner in the editor |
| Templat | "Belum ada templat pesan."; filtered: "Tidak ada templat yang cocok dengan pencarian atau filter ini." + "Hapus filter" | Preview with a record failed: in the preview pane, "Pratinjau dengan data belum bisa dimuat. Isian tampil sebagai kotak dulu." | Chip "Versi menunggu" | Banner in the editor |
| Paket pengaturan | "Belum ada paket." + "Buat paket" (staging) | File check failed: tier 3 list per row | Package usulan in the list | Rows with an open usulan listed as "Dilewati: ada usulan" |
| Pengaturan sekolah | As settings editor; tab Menunggu: "Tidak ada perubahan yang menunggu kepala sekolah." | As settings editor | Chip "Menunggu kepala sekolah" | Banner with "Lihat usulan" |

Values read from env, locked from above, or Pemilik-only are never an error state: they show the read-only badges of §5.

## 18. Feedback map (`sigrak-feedback`)

| Event | Tier and component | Copy |
|---|---|---|
| Field edited (not yet saved) | 0: counter in the sticky bar | "2 perubahan belum disimpan" |
| Type error | 3: inline + summary | "Isi dengan angka, misalnya 30." |
| Pemilik applies | 1: toast with "Lihat riwayat" | "Perubahan diterapkan." |
| Pemilik schedules | 1: toast; chip at the field | "Perubahan dijadwalkan mulai 13 Juli 2027." |
| Staff sends usulan | 0 chip + 1 toast | "Usulan dikirim ke Pemilik." |
| Wrong TOTP code | 3: inline in the sheet | "Kode tidak cocok. Coba kode yang baru muncul." |
| Approve / reject one or many | 1: one toast | "5 usulan disetujui." |
| Restore, emergency switch-off | 4: dialog, "Batal" focused, then summary | "Pulihkan nilai 14 hari untuk Kabupaten Kudus?" |
| Context change with unsaved edits | 4: dialog | "Perubahan belum disimpan. Pindah konteks?" |
| Stale usulan, open usulan conflict | 5: banner in the sheet or form | §8, §9 |
| Staging | 5: fixed bar | "Staging. Perubahan di sini tidak sampai ke sekolah." |
| Pin or unpin a favourite | 0: star fills | — |

No undo toast for applied configuration changes: the server cannot honour an instant undo that skips approval, so
the way back is "Pulihkan" in Riwayat versi or the log (*proposed default*).

## 19. Follow-up tasks

| Task | Sections |
|---|---|
| RS-73 configuration core (backend for all below) | data behind §5 states, §8, §9, §10, §15 |
| RS-74 switches and editable roles | §11, §12 |
| RS-75 text and term overrides | §13, school terms in §16 |
| RS-76 editable templates | §14, school letterhead in §16 |
| RS-77 console structure and school settings | §2–§10, §15 UI, §16, §17, §18 |
| RS-83 console settings editor with per-level edits | §5 states, §7 at every level, §13 school terms, §14 context |
| RS-85 controls for object, map, reference and file values | §7 read-only fields |
