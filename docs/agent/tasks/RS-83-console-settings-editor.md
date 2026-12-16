# RS-83 — Console settings editor with per-level edits

- **Phase:** R (side task, before R5, D-566)
- **Status:** done
- **Tier:** high (D-542): a new write path (settings at Wilayah and Sekolah targets from the console, locks, resets) on the RS-73 change flow
- **Owner:** —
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
| b | **Texts per level and closing (D-590):** Teks dan istilah edits school terms in a Sekolah context (set and reset through the change flow, D-581), other texts and every Wilayah context read-only with their note; the template editor reads the resolved console context instead of its own `konteks`; the feature detail page registers unsaved edits; doc sync (`admin-panel.md` §5, §7, §13, `configuration-model.md`, `developer-handbook.md`, handbook §4.10, their PDFs); 24-hour time control, edits bar at 1280 px and dark mode; task done | done | #196 |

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

## Part b plan

Defaults in D-590 (owner to confirm). `backend`, `frontend` and `technical-writer` run in parallel on the contract below; files do not overlap. Tier stays high (texts at a school target through the change flow): `qa` and `security` review.

1. `backend` —
   - `TextsController.index` (`app/controllers/staff/texts_controller.ts`, helpers in `app/configuration/text_console.ts`): in a Sekolah context read the school's overrides and open text requests at that school; each row gets the contract's `context*` fields. Term keys of the school's level from `termKeysForLevel(termKeys(), context.schoolLevel)` (`school_terms.ts`). `parentText`/`parentSource`: Nasional override → Profil Jenjang term (reuse or export the profile lookup of `school_terms.ts`; if it needs a tenant transaction, read it as staff read-only or skip the profile and say so in the report) → lang file. Filter `terms` (boolean, "Hanya istilah").
   - Editable at a Sekolah row only when: the key is one of the level's terms, the person passes the change flow's text right for that school (`texts.manage` within scope, Pemilik always; reuse a dry run, not a copy of the rule), and no open request holds the key at the school (Pemilik excepted).
   - `TextsController.store`: optional `konteks`. Absent or `global` → today's Nasional item. Otherwise `exactConsoleContext`; malformed, out of scope or a Wilayah → field/flash error, nothing drafted; a Sekolah → `{ level: 'school', schoolId }`, key must be one of that school's level's terms (else refused `not_term`), open request refused for non-Pemilik. Back path `/teks-istilah?konteks=<param>`. `check` takes the same optional `konteks` only for its key check; `preview` refuses a school context (no preview, D-590).
   - Template editor (`app/controllers/staff/templates_controller.ts`): `show` and `#showDocument` read `consoleContextOf(ctx)` instead of parsing `konteks` themselves (drop `showValidator`'s own parsing). Region context + regional template → that region's editor (region from the resolved chain, never an unchecked id). Sekolah → the level whose version applies (nearest Wilayah with a version via `templateSourcesAt`, else Nasional) plus `schoolNote: { levelName }`; Nasional-only templates and the print frame → Nasional with `nationalOnly`. `index`'s `contextHref` keeps the context param. `store` unchanged (exact target, change flow).
   - Japa tests in `tests/functional/configuration/text_console.spec.ts` and the template editor's spec: Sekolah rows (term of own level editable, other level's term and non-term read-only with reason, Wilayah all read-only); store at a Sekolah (draft with school target, waits for Pemilik for non-Pemilik staff), out-of-scope / malformed / Wilayah `konteks` refused and nothing drafted, non-term refused, other level's term refused, open request refused for staff and allowed for Pemilik, reset (clear) item; preview refused at a school; template show with an out-of-scope `wilayah-<id>` falls back (no foreign region's editor), a Sekolah context opens the applying level.
2. `frontend` —
   - `inertia/pages/console/texts.tsx` (+ `inertia/components/configuration/text_parts.tsx` if needed): per-row state from the contract: editable rows at a Sekolah open the editor with "Atur untuk konteks ini" / "Kembalikan ke nilai turunan" (copy names `parentSource`), posting `konteks`; read-only rows show `contextReason` copy; filter switch "Hanya istilah"; a note at a Sekolah "Di konteks sekolah, hanya istilah yang bisa diubah."; no "Lihat di layar asli" at a Sekolah. Keep `useUnsavedEdits`.
   - `inertia/pages/console/template_edit.tsx`: show `schoolNote`.
   - `inertia/pages/console/feature.tsx`: `useUnsavedEdits(dirty)` while the draft differs from the stored targets.
   - 24-hour time control in `inertia/components/settings_editor/setting_control.tsx` (+ `settings_draft.ts` parsing): text input, `inputMode="numeric"`, shows `HH.MM`, accepts `HH.MM` and `HH:MM`, sends the type's own format (check the registry's `time_of_day` value shape), hint "Format 24 jam, misalnya 07.30", inline error on a bad time. Also `inertia/components/configuration/value_editor.tsx` if it renders time with the native input.
   - Sticky edits bar of `inertia/pages/console/settings.tsx`: centred on the content column at 1280 px (not the window), readable in dark mode.
   - UI strings in `resources/lang/id/` (EYD V, "Nasional", D-582); component tests; screenshots at 360 and 1280 px, light and dark, if a dev database is available, else say so.
3. `technical-writer` — doc sync to the state after parts a and b: `docs/drafts/admin-panel.md` §5, §7, §13 (and §14 for the template context); `docs/drafts/configuration-model.md` (per-level edits, school terms from the console); `docs/final/developer-handbook.md` §4.10 and the text section near line 800; the owner's handbook `docs/handbook/index.html` (Teks dan istilah, Pengaturan); then rebuild the matching PDFs (`docs/pdf/src/developer-handbook.md` → `docs/pdf/developer-handbook.pdf`, Indonesian) with `scripts/docs-pdf/`. "Nasional" in Indonesian text, "national level" in English (D-582).
4. Review: `qa` and `security` on the diff with this file and D-581, D-583, D-584, D-588, D-589, D-590.

## Part b contract (backend ↔ frontend)

- `GET /teks-istilah` props as today plus: `filters.terms: boolean`; `context: { level: 'global' | 'region' | 'school'; param: string }`; each row adds `contextEditable: boolean`, `contextReason: null | 'national_only' | 'no_region_level' | 'other_level' | 'pending' | 'no_power' | 'out_of_scope'`, `schoolText: string | null` (the school's own override, any status), `schoolStatus: TextStatus | null`, `parentText: string`, `parentSource: SourceView` and `parentLevel: 'national' | 'profile' | 'default'` (what applies after a reset at the school, and where it comes from), `pendingRequestId: number | null`. At a Sekolah, a school override whose key is gone from the lang files is listed as a row with `defaultText: null`, `schoolStatus: 'orphaned'`, `parentText: ''`; its `contextEditable: true` allows only a reset (`value: null`, D-583). Every school override marked orphaned at that Sekolah (key gone, no longer a term, or another level's term) is reset-only the same way (`schoolStatus: 'orphaned'`; `defaultText` kept when the key exists). At Nasional `contextReason` is only `no_power` or null (the open-request hold is a Sekolah rule); `can.owner: boolean` tells the page whether the open-request note says "replaces" (Pemilik) or "cannot be sent yet". `contextText`/`contextSource` stay. Top-level `contextEditable` stays true only at Nasional (page-level Nasional editing); at a Sekolah the per-row flag decides.
- `POST /teks-istilah` adds optional `konteks: string`; `value: null` at a Sekolah is "Kembalikan ke nilai turunan" (clear). Errors as today (field errors on `key`, `value`, `starts_at`; a context refusal on `key` with `configuration.refused.*` copy). `POST /teks-istilah/periksa` adds optional `konteks`. `POST /teks-istilah/pratinjau` with a non-Nasional `konteks` → 422 `{ problems: [{ rule: 'no_preview', message }] }`.
- Template editor props add `schoolNote: { levelName: string } | null`.

## Done when

- [x] Part a merged (qa and security passed)
- [x] Part b merged, docs synced, task done

## Next session

Task done. Next in the series: RS-77 part c (resume PR #193 on `rs/rs-77-console-structure` after merging `origin/main` into it; read `docs/agent/tasks/RS-77-console-structure.md`). The shell breadcrumb "Pengaturan > Pengaturan" belongs there.

## Result

- **Part a (#195):** `/pengaturan` is the registry editor for the console context (Nasional, Wilayah, Sekolah): every viewable non-personal entry grouped and searchable, per-field state, source and reason, edits in a sticky bar sent as one draft to the Ringkasan, "Atur untuk konteks ini", "Kembalikan ke nilai turunan" and locks at Nasional and Wilayah. New `app/configuration/settings_editor.ts` and `setting_pages.ts`; `changeRefusal` dry run with a per-request scope cache (one scope query per page); strict `konteks`, no fallback; `fixHere` (editor only) pins an inherited value at Wilayah or Sekolah; `already_open` read-only for non-Pemilik; staff sets under a lock above refused in summarize, propose and apply. Old per-field routes and validators removed. D-589 (default, owner to confirm). qa: changes needed, then pass with notes, all fixed; security: approve with notes, then approve. Full suite 1619 passed.
- **Part b (#196):** Teks dan istilah follows the console context: a Sekolah edits its own level's terms through the change flow (set, "Kembalikan ke nilai turunan", reset-only for orphaned school terms), other texts and every Wilayah read-only with their note, filter "Hanya istilah"; strict `konteks` on check, store and preview (preview Nasional only); new `app/configuration/text_context.ts`, `textRightRefusal` dry run. The template editor reads the resolved console context with a Sekolah note. Feature detail registers unsaved edits; 24-hour `HH.MM` time control; edits bar sticky on the cards column with a dark-mode border. Docs: `admin-panel.md`, `configuration-model.md`, developer handbook and its PDF, owner's handbook. D-590 (default, owner to confirm). qa: pass with notes; security: approve with notes; three review rounds, every finding fixed (round 3 notes fixed in `ca968c8c` and `8708273b`). Screenshots not taken: no dev database for agents (they never source `.env`). Follow-up RS-86: Pengaturan sekolah does not list a school's orphaned terms yet (the school-side reset works through the change flow but has no button there).
