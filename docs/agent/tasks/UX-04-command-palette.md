# UX-04 — Command palette and shortcuts

- **Status:** in-progress
- **Owner:** `ux/ux-04-command-palette`
- **Depends on:** UX-01 (motion, `user_settings.keyboard_shortcuts`), UX-02 (base components incl. `kbd`); mounts in the shell that UX-03 rewrites (runs at the same time)
- **Plan:** [`ui-overhaul-plan.md` § UX-04](../../drafts/ui-overhaul-plan.md#ux-04--command-palette-and-shortcuts) · behaviour: [`interaction-patterns.md`](../../final/interaction-patterns.md#command-palette) · decision: D-505

## Goal

The command palette (`Mod+K`) and the keyboard shortcuts of `interaction-patterns.md` on app. and admin., built as self-contained pieces so UX-03 can move the trigger and the mount into its new header.

## Scope

1. **Packages:** `cmdk` 1.1.1, `@tanstack/react-query` 5.108.4, pinned, in `THIRD_PARTY_NOTICES.md`.
2. **Server search** `GET /cari?q=` on app. and admin.: JSON, permission-scoped on the server, tenant transaction on app., a staff ability per source on admin., at most 5 results per group, rate-limited per account, `no-store`.
   - app.: Kelas and Guru (operator), Kalender entries of the school (members of a school), Kabar the user may read.
   - admin.: Sekolah (`schools.view`), Pengguna (`users.view`), Staf (`staff.view`), Permintaan bantuan (`help_requests.view`).
   - Indonesian synonyms and old terms on the client for pages and commands (`palette.json` keywords).
3. **Recent items** (Terakhir dibuka, D-505): every page and record a person opens (palette or normal navigation), the last 8 per person (per school on app.), table `recent_items`; `GET /terakhir-dibuka`, `POST /terakhir-dibuka`, `POST /terakhir-dibuka/hapus`.
4. **Palette UI:** studio `command` on cmdk; dialog at the top third (glass, elevation 5) on laptops, full-height Vaul sheet on phones; groups Pergi ke, Buat, Cari, Terakhir dibuka, Bantuan, Perintah halaman; empty and no-result states; icon boxes and shortcut hints.
5. **`inertia/lib/shortcuts.ts`:** one registry (global and page shortcuts, `G` sequences, clash check in development), the `?` sheet, `/` (page search) and `C` (page create) hooks, single-key shortcuts off with the *Pintasan keyboard* switch, never in text fields or IME.
6. **Akun > Tampilan:** the *Pintasan keyboard* switch row with the list.
7. **Shell:** only a trigger button in the header and one mount in `app_layout.tsx` and `console_layout.tsx`.

Out of scope: Panduan articles and "Tanya asisten" (their slices; hook points ready, D-505), `Mod+Enter` side sheets (no target supports them yet), data-table keys (UX-05), autosave `Mod+S` (UX-06).

## Result

(filled at the end)
