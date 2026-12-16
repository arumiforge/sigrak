# RS-83 — Console settings editor with per-level edits

- **Phase:** R (side task, before R5, D-566)
- **Status:** in-progress
- **Tier:** high (D-542): a new write path (settings at Wilayah and Sekolah targets from the console, locks, resets) on the RS-73 change flow
- **Owner:** rs/rs-83-console-settings-editor
- **Agents and skills:** orchestrator (main session); `backend` (editor read model, write endpoint, rights dry-run, Japa tests), `frontend` (the §7 editor page, controls, sticky bar, component tests), `technical-writer` (doc sync, part b), `qa` and `security` for the review; skills `sigrak-session`, `sigrak-ui`, `sigrak-feedback`, `sigrak-web`, `bahasa-indonesia-plain`, `sigrak-review`
- **Approver:** owner (UI/UX and the defaults marked "owner to confirm", D-541); developer for the code
- **Approving PR:** one per part (table below)
- **Depends on:** RS-77 part b (#192, done)
- **Can run in parallel with:** RS-90…RS-100 (other session; no shared files besides the agent files). RS-77 part c waits on PR #193 until this task merges (D-588).
- **Context budget:** large; split into two parts, one per session (D-556). The build and the reviews go to sub-agents.

## Goal

Build `docs/drafts/admin-panel.md` §7 with the value states of §5: `/pengaturan` lists every registry entry the person may view, grouped and searchable, and edits it at the level of the console context (Nasional, Wilayah or Sekolah) through the change flow, with "Atur untuk konteks ini", "Kembalikan ke nilai turunan" and locks (D-588, D-589). Texts follow for school terms in a Sekolah context (part b).

## Read first

- `docs/drafts/admin-panel.md` §5 (value states), §7, §8
- `docs/drafts/configuration-model.md` §3.1, §4, §7
- `docs/agent/decisions/product.md`: D-557, D-558, D-560, D-561, D-565, D-581, D-582, D-588, D-589
- `docs/agent/tasks/RS-77-console-structure.md` (*Part b contract*, *Next session*)
- The code paths named in the part's plan

## Parts

| Part | Scope | Status | PR |
|---|---|---|---|
| a | **Settings editor (§7, §5):** `/pengaturan` becomes the registry editor for the console context; per-field state, rights dry-run, edits collected and sent as one draft to the Ringkasan; per-level set, reset and lock; old per-field routes go | done | #195 |
| b | **Texts per level and closing:** Teks dan istilah edits school terms in a Sekolah context (set and reset through the change flow, D-581), other texts and every Wilayah context read-only with their note; the template editor reads the resolved console context instead of its own `konteks`; the feature detail page registers unsaved edits; doc sync (`admin-panel.md` §5, §7, §13, `configuration-model.md`, `developer-handbook.md`, handbook §4.10, their PDFs); task done | todo | — |

## Part a plan

Defaults in D-589 (owner to confirm). `backend` and `frontend` in parallel on the contract below; files do not overlap.

1. `backend` —
   - `app/configuration/settings_editor.ts` (new): builds the editor's fields for a staff member and a resolved console context. Lists every registry entry with a level other than `user` that the person may view (Pemilik, `settings.view`, or the entry's staff power; reuse `mayViewEntry` from `app/palette/console_context_search.ts` by moving it next to the registry). For each: effective value and source at the context (`settings.resolveMany` with `settingContextOf`), code default, the value row at this exact target (set here, locked), the lock above, env, open change request on the same key and target (pending or scheduled), and whether this person may change it here.
   - The context's target: Nasional → `{ level: 'global' }`; Wilayah → the region's own layer (`province`, `regency`, `district`) with its id; Sekolah → `{ level: 'school', schoolId }`.
   - Rights dry-run: export from `app/configuration/changes.ts` a non-throwing `changeRefusal(proposer, entry, target, item)` that runs `structuralRefusal` and the body of `checkRight` and returns the refusal or null; `checkRight` calls it. The editor uses it so the page never offers what propose would refuse.
   - Edited here (D-589): simple types except `file` and `secret`, `enum`, fractional seconds, and `list`/`non_empty_list` of those. Read-only with a link: secrets and entries of a dedicated page (integrations, AI models, `site.*`, `features.*`; the same map as `settingPathFor` in the palette, moved to a shared helper), `object`, `map`, `ref` and `file` (link to `/pengaturan/riwayat?key=`).
   - `SettingsController.show` renders the editor props; `update` takes the whole draft (contract). The posted `konteks` is parsed and checked against the person's scope; a context that is malformed, out of scope or not the one it names is refused with a flash, never replaced by a fallback. Items become `ChangeInput`s at that target and go through `draftChange` with return path `/pengaturan?konteks=<param>`.
   - Remove the per-field routes (`settings.sign_in_limit`, `settings.extend_limit`, `settings.early_access`, `settings.early_access_quota`, `settings.invitations_bypass`) and their validators when nothing else uses them; check `inertia/` and tests for callers and tell `frontend` through the report. The early-access switch is a feature: its row links to Sakelar fitur. The quota usage goes into the quota fields' `extra`.
   - `display` strings reuse the Ringkasan's value formatter (units, "Ya"/"Tidak", lists).
   - Japa tests (`tests/functional/console/settings_editor.spec.ts` or the existing settings spec): fields by power (settings.view, an entry's own power, none); states per context (Nasional, a regency, a school): set here, inherited, locked above, env, owner-only, level not allowed, own page, pending; rights dry-run equals propose for a power whose scope is narrower than the context (region staff with a school-scoped power); write: items become one draft with the exact target; clear and lock; a posted `konteks` out of scope or malformed is refused and nothing is drafted; a level not allowed and a lock at school refused; more than 50 items or a bad shape → validation error; the old routes are gone.
2. `frontend` —
   - Rewrite `inertia/pages/console/settings.tsx` as the §7 editor: title "Pengaturan" with the context picker already in the top bar; toolbar: search ("Cari pengaturan…", over label, key and help), "Grup" select, "Sumber" select (Semua, Diatur di sini, Ikut tingkat di atas, Bawaan SIGRAK, Diatur di server), switch "Hanya yang diubah", switch "Tampilkan semua" (shows fields not allowed at this level, read-only).
   - Groups in a left list (desktop) with a dot for unsaved edits; accordion on phone.
   - Field card: label, help, the control for `control`, the source badge (`components/layers/context_source_badge.tsx`), "Bawaan SIGRAK: <defaultDisplay>", `extra`, pending or scheduled chip with the proposed value; actions by state: inherited → "Atur untuk konteks ini" (opens the control with the value in force); set here → "Kembalikan ke nilai turunan" (a clear item; copy names the parent from `parentName`); lockable → switch "Kunci untuk tingkat di bawah"; read-only states show the reason copy and the link.
   - Edits collect, nothing saves per field: a sticky glass bar "N perubahan belum disimpan" with "Batal" and "Tinjau perubahan" (posts the draft, the Ringkasan opens); `useUnsavedEdits` while dirty; type errors inline (tier 3) before sending.
   - `?cari=<key>` scrolls to and highlights the field (keep the part b behaviour); keep `konteks` on links.
   - UI strings in `resources/lang/id/settings_editor.json` (new; EYD V; "Nasional" names the top level, D-582), including the copy per `reason` code; component tests; screenshots at 360 and 1280 px if a dev database is available, else say so.
3. Review: `qa` and `security` on the diff with this file and D-557, D-558, D-561, D-588, D-589.

## Part a contract (backend ↔ frontend)

- `GET /pengaturan` (`settings.show`, `settings.view` or any entry's own power) → page `console/settings` with props:
  - `groups: { key: string; label: string }[]` (registry group order, only groups with fields)
  - `fields: SettingField[]`, `search: string | null` (`?cari`, only a key in `fields`), `level: 'global' | 'region' | 'school'`, `canSend: boolean` (at least one field editable)
- `SettingField = { key, group, label, help, control, type, value, display, defaultValue, defaultDisplay, source: SourceView, state, editable, reason, lockable, locked, lockedBy, parentName, pending, link, extra }` where
  - `control: 'boolean' | 'integer' | 'decimal' | 'text' | 'enum' | 'list' | 'colour' | 'time' | 'date' | 'readonly'`
  - `type: { kind: string; min?: number; step?: number; values?: (string | number)[]; options?: { value: string | number; label: string }[]; of?: SettingField['type']; unit?: string }` (serialized for the control; `unit` a short Indonesian unit like "hari")
  - `value`, `defaultValue`: the plain value (never a secret: secrets give `null` and `display: "••••"`)
  - `state: 'here' | 'inherited' | 'default' | 'locked_above' | 'env' | 'level_not_allowed'`
  - `editable: boolean`; `reason: null | 'env' | 'locked_above' | 'owner_only' | 'no_power' | 'out_of_scope' | 'level_not_allowed' | 'secret' | 'own_page' | 'unsupported_type'`
  - `lockable: boolean` (may set a lock here), `locked: boolean` (the value here is locked)
  - `lockedBy: { name: string; href: string | null } | null` (the level whose lock applies, with the editor in that context; no link when the person cannot open that context)
  - `parentName: string | null` (what applies after a reset: "Kabupaten Kudus", "Nasional" or "Bawaan SIGRAK")
  - `pending: { status: 'pending_principal' | 'pending_owner' | 'scheduled' | 'approved'; display: string; by: string | null; at: string; startsAt: string | null } | null` (ISO times)
  - `link: { href: string; kind: 'own_page' | 'history' } | null`, `extra: string | null`
- `POST /pengaturan` (`settings.update`, `settings.view`; rights per item in the change flow) JSON or form `{ konteks: string, items: { key: string; value?: unknown; clear?: boolean; locked?: boolean }[] }`, 1–50 items, one per key; a set item on a lockable field carries `locked` (true or false), and setting an inherited value unchanged fixes it at this level → redirect to the Ringkasan (`draftChange`); refused: validation errors back to the page, a bad or out-of-scope `konteks` and every change-flow refusal as a flash error on `/pengaturan?konteks=<param>`.
- Unsaved edits use `useUnsavedEdits` from part b; links keep `konteks` (`inertia/lib/console_context.ts`).

## Done when

- [x] Part a merged (qa and security passed)
- [ ] Part b merged, docs synced, task done

## Next session

Part b, in a new session on branch `rs/rs-83-texts-per-level` from `main`: read this file (Parts, row b), D-581, D-588, D-589, `docs/drafts/admin-panel.md` §5, §7, §13, then plan part b here and claim it with an early PR. Medium-to-high tier: school terms go through the change flow, so keep `qa` and `security`. Then RS-77 part c (resume PR #193 after merging `origin/main` into it).

Carried over from part a's screenshots (add to part b's plan): the `time` control uses the native `<input type=time>`, which shows 12-hour "09:30 AM" on some systems; replace it with a 24-hour `HH.MM` control (Indonesian format). Check the sticky edits bar at 1280 px (it centres on the window, not the content column) and dark mode. The shell breadcrumb "Pengaturan > Pengaturan" belongs to RS-77 part c.

## Result

- **Part a (#195):** `/pengaturan` is the registry editor for the console context (Nasional, Wilayah, Sekolah): every viewable non-personal entry grouped and searchable, per-field state, source and reason, edits in a sticky bar sent as one draft to the Ringkasan, "Atur untuk konteks ini", "Kembalikan ke nilai turunan" and locks at Nasional and Wilayah. New `app/configuration/settings_editor.ts` and `setting_pages.ts`; `changeRefusal` dry run with a per-request scope cache (one scope query per page); strict `konteks`, no fallback; `fixHere` (editor only) pins an inherited value at Wilayah or Sekolah; `already_open` read-only for non-Pemilik; staff sets under a lock above refused in summarize, propose and apply. Old per-field routes and validators removed. D-589 (default, owner to confirm). qa: changes needed, then pass with notes, all fixed; security: approve with notes, then approve. Full suite 1619 passed.
