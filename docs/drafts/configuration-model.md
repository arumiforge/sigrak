# Configuration Model: Registry, Levels, Change Safety

- **Status:** draft (RS-71 part b, step 1); approver: developer (configuration architecture), owner for product points
- **Decisions:** D-557…D-567 (texts and terms also D-581, D-583, D-584; message templates D-585; document templates D-586; level name D-582; console context and per-level edits D-588…D-590), with D-314, D-318, D-338, D-341, D-343, D-431, D-456, D-466, D-482, D-013, D-024, D-150, D-211, D-520, D-085
- **Sibling:** `docs/drafts/admin-panel.md` (screens, navigation, states). This draft owns the rules and the data; the sibling owns how they look.
- **Proposed defaults** fill gaps the decisions leave open; each is marked *proposed default, owner to confirm* and listed again in §19.

## 1. Shared names

| Name (UI, Indonesian) | Meaning (code, English) |
|---|---|
| Registry entry | One code-defined setting (`SettingDefinition`), §3 |
| Nasional / Wilayah / Sekolah / Pengguna | The four levels (Nasional is the national level, D-582), `global`, `region` (province, regency, district), `school`, `user`, §4 |
| Usulan perubahan | Change request, table `setting_change_requests`, §7 |
| Persetujuan | Approval inbox (Pemilik; principal for a school), §7 |
| Ringkasan perubahan | Summary shown before save, §8 |
| Riwayat versi | Version history and restore, §9 |
| Jadwalkan | Scheduled start, §10 |
| Paket pengaturan | Staging → production package, §12 |
| Sakelar fitur | Feature switch, §6 |
| Peran dan wewenang | Editable power matrix, §13 |
| Teks dan istilah | Text and term overrides, §14 |
| Templat | Editable templates, §15 |

## 2. What is configurable, what stays locked

Configuration first (D-557): every value a person might want to change without a release is a registry entry.

| Configurable in the panel | Locked in code or env |
|---|---|
| Feature switches (D-559) and the core/add-on mapping (D-211) | Encryption and its keys (`APP_KEY`, backup keys) |
| Limits and numbers: upload sizes, AI quotas, sign-in limits, trial length, retention (D-318) | Server secrets of D-431: database, Redis, `APP_KEY`, backup credentials |
| UI text and marked terms (D-563) | Server tuning kept in env: queue concurrency (R1-10), process counts |
| Message, document and AI content templates (D-564) | Import and export templates and headings (D-150, D-564) |
| Staff role powers and scopes (D-314, D-338) | The list of powers itself and the code that checks them |
| Integrations and AI models per purpose (D-431, D-482) | The safeguards of §13.3 and the locked rules in §4.4 |
| Legal floors and security safeguards, **Pemilik only** (D-557, D-318, D-343, D-561) | Type validity of every value |

Rules:
- No business min–max ranges (D-557). Only **type validity** is checked: a number stays a number, an enum one of its values, a list a list. Current ranges in `app/accounts/settings.ts` (`TRIAL_DAYS_RANGE`, `SIGN_IN_LIMITS.min/max`) and the `ai_purpose_models` cardinality CHECK go away when they fold in (§5).
- Types may carry structural facts that are not business ranges: `count` = whole number ≥ 0, `positive_count` = whole number ≥ 1, `duration_days`, `percent` (0–100), `non_empty_list`. *Proposed default, owner to confirm:* sign-in limits and model lists use `positive_count` and `non_empty_list`, because 0 or an empty list breaks sign-in or AI rather than tuning it.
- Env wins where both exist (D-431, `docs/fondasi/settings.md`): the panel shows the env value read-only, labelled "Diatur oleh server", and refuses usulan on it.
- A new feature names its settings in the registry instead of fixed values; RS-72 lists the existing fixed values.

## 3. The registry

Code holds every entry (D-557): type, default, levels, rights. The database holds only values, never definitions. One file per service group under `app/configuration/registry/` exports entries; a boot check refuses duplicate keys and invalid defaults.

### 3.1 Entry fields

| Field | Type | Meaning |
|---|---|---|
| `key` | string | Dotted, English, stable: `trial.default_days`, `limits.sign_in_per_ip`, `ai.purpose.long_document.models` |
| `type` | enum + params | `boolean`, `count`, `positive_count`, `percent`, `duration_days`, `text`, `enum(values)`, `list(type)`, `non_empty_list(type)`, `object(schema)`, `secret` |
| `default` | value | Code default, used when no level sets a value; the "Bawaan SIGRAK" value |
| `levels` | subset of `global`, `region`, `school`, `user` | Where a value may be set (D-558); `region` covers province, regency, district |
| `lockable` | boolean | A higher level may lock the value so lower levels cannot override it (§4.3) |
| `changeBy` | power per level | Staff power needed at national and region level (for example `settings.manage`); school level names `operator`, and `principal` where the principal may change it too |
| `ownerOnly` | boolean | Only Pemilik proposes and applies (legal floors, security safeguards, D-557) |
| `schoolApproval` | `none` \| `principal` | "Important" school change: the operator's change waits for the principal (D-558, D-561) |
| `preview` | `none` \| `screen` \| `document` \| `message` | Whether and how a preview is shown (D-560) |
| `labelKey` | lang key | Name and help text in `resources/lang/id` (`settings.<key>.label`, `.help`) |
| `group` | service group | For the sidebar, "Semua layanan" and the palette (D-565): `schools_users`, `content_curriculum`, `business`, `settings`, `system` |
| `env` | env var name \| null | When set and non-empty, env wins (§4.4) |
| `secret` | boolean | Never shown in the panel after save (only `••••` + last 4), never in audit, history or packages |
| `affects` | function | Counts who is affected for the Ringkasan perubahan (§8), for example schools in scope |
| `cacheTtl` | `request` \| seconds | How long a process may keep the value (§16); default 30 s |

Every value is validated against `type` on propose, on approve and on apply (a code release may change a type in between).

### 3.2 Example entries

| Key | Type | Default | Levels | Lockable | Who | Approval |
|---|---|---|---|---|---|---|
| `trial.default_days` | `duration_days` | 7 (D-459) | global | no | `trials.manage` | Pemilik (D-561) |
| `limits.sign_in_per_ip` | `positive_count` | 600 (D-479) | global | no | `settings.manage` | Pemilik |
| `retention.usage_logs_days` | `duration_days` | 30 (D-118) | global | no | `settings.manage` | Pemilik |
| `retention.floor.rapor` | `enum(never_delete, years)` | `never_delete` (D-318) | global | yes | `ownerOnly` | — |
| `security.two_factor_roles` | `list(role)` | `[admin]` (D-343; Pemilik always, D-568) | global | yes | `ownerOnly` | — |
| `approvals.staff_changes_need_owner` | `boolean` | true (D-561) | global | yes | `ownerOnly` | — |
| `ai.quota.per_teacher_month` | `count` | no cap (D-570, `settings-inventory.md`) | global, region, school | yes | `settings.manage`; operator | principal |
| `evidence.mandiri_threshold` | `positive_count` | 2 (D-532) | global, school | yes | `settings.manage`; operator | principal |
| `display.motion` | `enum(device, reduce, full)` | `device` | user | no | the person | — |

## 4. Levels and resolution

### 4.1 Four levels on the layer chain

| Level (UI) | Code level | Scope column | Rides on |
|---|---|---|---|
| Nasional | `global` | — | layer `national`; labelled "Bawaan SIGRAK" when it is the code default (D-466) |
| Wilayah | `region` | `region_id` + `region_layer` (`province`, `regency`, `district`) | layers `province`, `regency`, `district` (D-456) |
| Sekolah | `school` | `school_id` | layer `school` |
| Pengguna | `user` | `user_id` or `staff_user_id` | — (below the layer model) |

The chain comes from `app/layers/` (`RegionChain` from the school's NPSN/Dapodik region, D-456): a school never picks its region. Settings do **not** reuse `layer_packages` and `layer_items`: those carry lines, school years, evidence and list items. Settings reuse the resolver's rule and its chain and stamps, in a small `settings` resolver beside `resolve_core.ts`.

*Proposed default, owner to confirm:* a Wilayah value is an operational setting by Tim SIGRAK, not an official rule or a local agreement, so it applies to every school in the area at all three region layers, including a kecamatan (D-466's "kecamatan only has local agreements" covers layered field rules, not settings).

### 4.2 Resolution

For key `k` and context (school, chain, user):

1. Entry has `env` and env is non-empty → env value, `source = env`, read-only.
2. Walk from the top: `global` → `province` → `regency` → `district` → `school` → `user`, keeping only levels in `levels`.
3. A value at a level replaces the one above it, unless a level above set `locked = true`; then the walk stops there.
4. Nothing set → code `default`, `source = default`.

The result carries its source (`env`, `default`, level, area name, scope id), like every layered value (D-456): the panel shows "Diatur oleh server", "Bawaan SIGRAK", "Wilayah: Kabupaten Kudus", "Sekolah ini".

### 4.3 Locks

- `locked` is set on a value at national or region level, only for `lockable` entries, by whoever may change that level (Pemilik-only for `ownerOnly`).
- A lock makes lower values inert, not deleted: they show as "Tidak berlaku, dikunci oleh {level}" and apply again if the lock is lifted. Matches D-456 "hides become void" without destroying data.
- A lower level cannot propose a value under a lock: "Nilai ini ditetapkan {level} dan tidak bisa diganti" (same copy as `regional-layers.md` §3.4).

### 4.4 Locked rules in code (not settings)

- Env wins (D-431).
- The Pemilik role always requires 2FA, because D-561's fresh code depends on it; `security.two_factor_roles` covers the other roles. *Proposed default, owner to confirm* (conflict: D-557 makes the 2FA requirement a Pemilik-only setting, D-561 needs Pemilik's 2FA).
- Type validity, secret handling, RLS, the §13.3 safeguards.

### 4.5 Editing per level from the console (D-588, D-589, D-590)

The console context (`?konteks=global`, `wilayah-<id>`, `sekolah-<id>`, `admin-panel.md` §5) is also the level a console editor writes at.

- **Target:** Nasional → `{ level: 'global' }`; a Wilayah → the region's own layer (`province`, `regency` or `district`) with its id; a Sekolah → `{ level: 'school', schoolId }`. A page reads a context with the usual fallback (last valid context, then home); a write checks the posted context exactly (`exactConsoleContext`) and refuses a malformed or out-of-scope one with nothing drafted, never replacing it by a fallback.
- **Settings (`/pengaturan`, `app/configuration/settings_editor.ts`):** lists every non-personal entry the person may view (Pemilik, `settings.view`, or the entry's own staff power), with its value and source at the context, the code default, the row at this exact target (set here, locked), a lock above, env, and an open request on the same key and target. Each field says whether this person may change it here, from a dry run of the change flow's rights check (`changeRefusal` in `changes.ts`, which `checkRight` also calls), so the page never offers what propose would refuse. Edited here: simple types except `file` and `secret`, `enum`, and lists of those; secrets and entries with their own page link to it; `object`, `map`, `ref` and `file` are read-only with a link to their history (RS-85).
- **Write:** `POST /pengaturan` takes 1 to 50 items, one per key (`value` with `locked` for a lockable entry, or `clear`), turns them into change items at the target and opens the Ringkasan as one draft. Every item still runs the §7 flow. Setting an inherited value unchanged fixes it at a Wilayah or Sekolah (`fixHere`, console editor only); at Nasional an unchanged default is no change, and the school app and package imports keep treating an inherited value as no change. A lock is set only at Nasional or a Wilayah, never at a school. A field with an open request at this target is read-only for anyone but Pemilik, whose change closes the open one as `superseded` (§7.4). Staff values below a lock held above are refused when drafted, proposed and applied, so a lock set while a change waits fails it; clearing one is allowed.
- **Texts (`/teks-istilah`, `text_console.ts`):** texts have no region level. A Sekolah context edits that school's terms for its own level (`termKeysForLevel(termKeys(), schoolLevel)` in `school_terms.ts`, every term when the level is unknown) as items `text` at `{ level: 'school', schoolId }`; other texts and every text in a Wilayah context are read-only (§14).
- **Templates (`/templat`):** the editor reads the resolved console context; a Sekolah opens the level whose version applies to that school (§15.1).

## 5. Folding the existing tables in

Forward-only (D-085): new migrations copy data; old tables stay read-only for one release, then a later migration drops them. Each step is idempotent and runs in the app (it needs the app key to re-encrypt).

| Today | Becomes | Migration path |
|---|---|---|
| `app_settings` (`trial.default_days`, `trial.extend_max_days`, `limits.*`) | National-level rows in `setting_values`; ranges removed from the typed readers | Copy `key`, `value`; readers (`defaultTrialDays`, `signInLimit`) call `settings.get()`; the 30 s cache moves into §16 |
| `integration_settings` (`mail`, `chatbot`, `storage`, `ai_team_key`, `turnstile`; one encrypted payload each) | One entry per field (`mail.host`, `mail.password` with `secret`); grouped in the panel as before | Decrypt each payload, write one row per field; secret fields go to `value_encrypted`; `env` names from `docs/fondasi/settings.md` |
| `ai_purpose_models` (`models[1]` active, fallbacks) | `ai.purpose.<purpose>.models`, `non_empty_list(model_name)`, global | Copy; missing rows keep the code default in `config/ai.ts`; the 1–5 CHECK goes (*proposed default, owner to confirm*: drop the max of 5) |
| `user_settings` (`motion`, `keyboard_shortcuts`, `sidebar_collapsed`) | User-level rows in `setting_values` | Copy non-default values only; absence = default, as today |
| `staff_activity_logs` | Stays the staff audit log; new subject types `feature`, `text`, `template`, `role_power`, `change_request`, `package` | New migration replaces the `subject_type` CHECK |
| `app/staff/powers.ts` `POWERS` | Starting matrix and reset target; live matrix in `role_powers` (§13) | Seed `role_powers` from `POWERS` once |

`writeSetting`, `writeIntegration`, `setPurposeModels` become thin callers of the change flow (§7), so every write path is the same.

## 6. Feature switches (Sakelar fitur)

Each feature is a registry entry of kind `feature` (`feature.<key>`) with extra targeting (D-559). Targets: national level (on/off, the emergency switch-off is a national off), plan (D-211 mapping), level (`sd`, `mi`, `smp`, `mts`, D-520), Wilayah, single schools, gradual rollout (percent).

### 6.1 Evaluation order

For feature `f`, school `s` (or a teacher without a school):

1. Env hard-off for the area (for example `AI_ENABLED=false`) → **off**, read-only.
2. Emergency national off → **off** (a national off is always a lock).
3. School: an explicit on/off for the school wins.
4. Region (Wilayah), most specific first: kecamatan → kabupaten/kota → province. The first explicit on/off wins, unless a higher target is locked.
5. Level (`sd`, `mi`, `smp`, `mts`).
6. Plan (D-211 mapping). The plan is also a cap applied after the other steps: whatever a target decides, an add-on feature not in the school's plan or add-ons stays off; plan targeting cannot turn on what the plan does not include.
7. Gradual rollout: when a percent is set and no target above decided, `bucket(f, s) < percent` (stable hash per school, §6.2) → on, else off.
8. National default (on/off) from the stored national-level value or the code default.

*Proposed default, owner to confirm (D-568):* this order (emergency national off, then school, region, level, plan, rollout; rollout only fills what no target decided).

### 6.2 Stable rollout hash

`bucket = uint32(sha256("<feature_key>:school:<school_id>")[0..4]) mod 100`. Stable across processes and releases; raising the percent keeps every school already in. A teacher without a school hashes on `user:<id>`. The hash is per school, not per user, so one school never sees half a feature (*proposed default, owner to confirm*).

### 6.3 Rules

- Every switch change is an usulan perubahan: no emergency exception (D-559, D-561). The Ringkasan perubahan shows how many schools and users change state.
- Code asks `features.enabled('f', ctx)` once per request; routes, jobs, menus and the palette all read the same answer (D-565: the palette filters by switches too).
- Turning a feature off hides entry points and refuses new actions; data stays. Running jobs finish (*proposed default, owner to confirm*).

## 7. Usulan perubahan and Persetujuan

Every change in the console and in "Pengaturan sekolah" is an usulan perubahan with one or more items, applied in one transaction (D-560, D-561).

### 7.1 Routes

| Who | What | Route |
|---|---|---|
| Pemilik | Anything staff can change | Ringkasan perubahan → fresh 2FA code → applies at once or at the scheduled start |
| Other staff with the power | National-level, Wilayah or a school's values, switches, texts, templates, powers and scopes, integrations, AI models | → `pending_owner` → Pemilik approves or rejects in Persetujuan |
| Anyone but Pemilik | `ownerOnly` entries | Refused: only Pemilik may change them |
| Area staff (Koordinator Wilayah, Validator) | Layer proposals (`layer_proposals`, D-456, D-466) | Area approval as today → `pending_owner` → Pemilik's final approval applies |
| School operator | School value with `schoolApproval = principal` | → `pending_principal` → principal approves in the school's Persetujuan → applies |
| School operator | Other school values | Ringkasan perubahan → applies |
| Principal | Any school value | Ringkasan perubahan → applies (*proposed default, owner to confirm*) |
| User | Own preferences | Applies at once; no history beyond the current value (D-560 covers console and school settings) |

Flows with their own approval keep it and do not enter this queue: curriculum publishing (D-317), data review (D-547), payments (D-340).

Staff changing a school's value go through `pending_owner` only; the principal is not asked, and the change shows in the school's log (§11.2) (*proposed default, owner to confirm*).

### 7.2 States

`pending_principal` → `pending_owner` → `approved` → `scheduled` → `applied`; side exits `rejected` (with a reason), `withdrawn` (by the proposer before a decision), `stale` (§7.4), `superseded` ("Diganti oleh Pemilik": Pemilik's own change to the same setting and target closed it, §7.4), `failed` (apply error, nothing written).

### 7.3 Fresh 2FA for Pemilik

- The TOTP code is entered on the confirm step itself; one code confirms the one usulan (or one batch of approvals selected together in Persetujuan). A code's time step is never accepted twice.
- Wrong codes count per account as in D-482. No "remember for 10 minutes".
- *Proposed default, owner to confirm:* approving someone else's usulan also asks a fresh code (D-561 states it only for Pemilik's own changes).

### 7.4 Conflicts and waiting

- Each item records the version it was proposed against (`base_version`). If the current version moved before approval, the request becomes `stale`; Persetujuan shows the new current value and the proposer re-proposes.
- One open usulan per setting and target; Pemilik's own change closes a waiting one as `superseded` (*proposed default, owner to confirm*, D-568).
- Requests never apply themselves and do not expire. With `approvals.staff_changes_need_owner` on, nothing staff propose applies while Pemilik is away; that is the owner's choice (D-561).
- A school with no active principal account: the operator's important change waits, shown as "Menunggu kepala sekolah" (*proposed default, owner to confirm*).

## 8. Ringkasan perubahan and preview

Before every save (D-560): each item as old → new (secrets as "diganti", never the value), the level and scope, the source it overrides, who is affected (`affects`: number of schools, users, open documents), the scheduled start if any, and the route (applies now / waits for Pemilik / waits for principal).

Preview (`preview` field): `screen` renders the real page with the draft value for the previewer only (a short-lived preview token, no write); `document` renders the PDF from the draft template; `message` renders the message for a real record the staff member may view. Previews always use a real record the staff member may view (picked in "Pratinjau untuk"); with none, field names show as chips, never invented data (*proposed default, owner to confirm*, as `admin-panel.md` §14). Preview reads go through the same resolver with the draft layered on top.

## 9. Riwayat versi and restore

- Every applied item writes an append-only row to `config_versions`: subject, scope, version number, value (secrets excluded), lock flag, actor, approver, change request.
- Any earlier version can be restored (D-560). **Restore is an usulan perubahan** (`origin = restore`) through the same route, summary and approval; it creates a new version, never rewrites history.
- Secrets are not versioned. Restoring an integration restores its non-secret fields and keeps the current secret (*proposed default, owner to confirm*).
- Restore of a value whose entry no longer exists or whose type changed is refused with a plain message.
- "Pulihkan" restores one version or every version one change request wrote. A school's own restore keeps `origin = school` (its route goes through the principal like any school change) with `restore_of_version_id` set (D-573).

## 10. Jadwalkan

- An usulan may carry `starts_at` (date and time, shown in WIB; stored in UTC). Approved earlier → `scheduled`; a minute job (`ApplyScheduledChanges`, `default` queue) applies it at `starts_at`.
- Approved after `starts_at` → applies on approval. A scheduled request can be withdrawn by the proposer or Pemilik until it applies; that is logged.
- `starts_at` must lie in the future and at most 12 months ahead. A scheduled request is still open (§7.4): a second usulan on the same setting and target is refused until it applies or is withdrawn; Pemilik's own change supersedes it. At apply time `base_version` and the rules are checked as for any request, and for a request nobody approved also the proposer's account, powers and area; a failure closes it as `failed` (D-573).
- Typical use: semester start (D-560), a feature rollout date.

## 11. Audit and the school's log

### 11.1 Staff audit

`staff_activity_logs` gets one row per proposal, approval, rejection, withdrawal, application and restore: actor, subject, `changes` as `{field: [old, new]}`. Secrets appear only as `{"secret": "replaced"}` (D-431, D-560). School-side changes write the same shape to `config_versions` (actor is a school user).

### 11.2 School settings log (D-562)

- The operator and the principal see, under "Pengaturan sekolah", every applied change to their school's values: who (person or "Tim SIGRAK"), what, when, old → new; also national-level or Wilayah changes that changed a value their school uses (*proposed default, owner to confirm*: shown as "Perubahan dari Tim SIGRAK untuk wilayah Anda").
- It reads `config_versions` with RLS on `school_id` (D-429). Staff names show as "Tim SIGRAK" plus role (*proposed default, owner to confirm*).
- The support session log of D-341 is a different table and never shown to schools.

## 12. Paket pengaturan (D-567)

- Staging and production have separate databases and settings; there is no environment column.
- **Export** on staging: Pemilik or staff with `config_packages.export` choose entries, switches, texts, templates or powers; the package is a signed JSON file (`format_version`, source environment, created at, items with key, scope by stable codes such as NPSN and Kemendagri region codes, value, base version). Secrets and `env`-backed values are never included.
- **Import** on production: upload → validation (types, keys known to this release, scopes found) → a Ringkasan perubahan against production's current values → one usulan perubahan (`origin = package`) → Pemilik approval (or Pemilik's own 2FA confirm).
- Unknown keys or scopes are listed and skipped, never guessed. The staging console shows a coloured bar (D-567; colour in `admin-panel.md`).

## 13. Peran dan wewenang

### 13.1 Model

- Powers (`StaffAbility`) stay a code list; every console feature names the powers it needs (D-314).
- Which role holds which power is data: `role_powers`, seeded from `POWERS`. Staff scopes stay in `staff_role_assignments` (D-338).
- Only Pemilik edits the matrix and staff scopes by default (new power `access.manage`, which no other role holds by default), confirming with a fresh code. Pemilik may grant `access.manage` to another role through the matrix; that role's edits are usulan that wait for Pemilik (D-578, D-580). "Kembalikan ke matriks awal" proposes the code matrix.

### 13.2 New powers (proposed)

`access.manage`, `features.view`, `features.manage`, `texts.manage`, `message_templates.manage`, `document_templates.manage`, `config_packages.export`, `config_packages.import`. Existing `settings.view`/`settings.manage`, `integrations.*`, `ai_models.*` and `templates.*` (AI content, D-013) stay. Deciding in Persetujuan is not a power: it is Pemilik's, in code.

### 13.3 Safeguards (code, not editable)

- Nobody but Pemilik changes a role they hold, its powers or their own scopes; only Pemilik grants or removes the Pemilik role or changes a Pemilik's assignments (D-578, D-579, D-580).
- At least one active Pemilik with 2FA always remains; the Pemilik column is fixed in code, holds every power except recording a payment (D-340), and nobody edits it (D-578).
- Separation of duties stays a check, not a cell: the person who records a payment does not confirm it (D-340); a validator never signs off their own work (D-339).
- Pemilik-only items (legal floors, security safeguards) are `ownerOnly` entries, not powers, so no matrix edit can hand them out (D-557).

## 14. Teks dan istilah (D-563, D-581, D-583, D-584)

- `resources/lang/id` stays the default. Overrides sit on top: a term resolves as **school term override → national-level override → Profil Jenjang term → lang file**; any other text as **national-level override → lang file** (D-581). A school's term therefore also replaces the profile's word on every page.
- Tim SIGRAK with `texts.manage` reaching every school may override any key at the national level, except the server-only `validation` keys; everyone but Pemilik waits for Pemilik, also with `approvals.staff_changes_need_owner` off. Schools may override only keys the registry marks `term` (to start `common.terms.homeroom_teacher.*`; term keys live under `common.terms.`, which row-level security also requires for school rows). The operator's term waits for the principal, the principal's applies after the Ringkasan; Tim SIGRAK may set a school's term within their scope, waiting for Pemilik. Terms are passed as parameters already (`app/services/i18n/level_terms.ts`), so a school term changes every sentence that uses it.
- **School terms from the console (D-590):** in a Sekolah context Teks dan istilah edits the school's terms for its own level, the same keys as the group Istilah in Pengaturan sekolah (all terms when the level is unknown). Rights and approval are those above (`texts.manage` within scope, waiting for Pemilik), checked through the same dry run as the propose path. The posted context is checked exactly (§4.5): malformed, out of scope or a Wilayah refuses the item; a key that is no term (`not_term`) or a term of another level is refused; a term with an open request at the school is refused for anyone but Pemilik. Clearing the school's term is "Kembalikan ke nilai turunan", and the copy names what applies next (national-level override, Profil Jenjang term or lang file). Such a term has no "Lihat di layar asli" (staff hold no school account); the preview route refuses a non-national context (`no_preview`). Other texts at a Sekolah and every text at a Wilayah are read-only.
- **Item:** a change item `text` with the lang key as key, at the national level or a school; the value is the new text and clearing it is the reset ("Kembalikan ke bawaan"). Versions, audit, Riwayat versi, Pulihkan and Jadwalkan work as for settings. The item stores the hash of the default it was written against; if the lang file changed while the request waited, apply closes it as `failed` with a note (D-583).
- **Checks on save:** one module (`app/services/i18n/copy_checks.ts`) holds the EYD V and plain-copy rules that `tests/unit/eyd.spec.ts` and `translations.spec.ts` run over the lang files; the change flow runs it on propose, approve and apply and refuses a failing text with the rule's message. The `{placeholders}` must match the default's set exactly. Texts are trimmed, with uniform line endings, at most 2,000 characters, and without control, invisible or right-to-left characters. A text that fails at Pemilik's approval closes the request as `failed`; a principal's approval in that case is refused.
- **Preview on the real screen (§8):** a checked draft is kept for 15 minutes, at most 50 texts, for the person who made it only. Console texts show on every console page that staff member opens, under a banner; public-site texts on one public page through a signed link, not indexed or cached and logged per link; app texts in the console editor only. A school's draft term sits in the member's own session and shows on every app page that member opens (D-583, D-584).
- **Changed defaults:** an override whose stored hash differs from the current lang-file text is flagged "Teks bawaan berubah", one whose key is gone "Tidak dipakai lagi"; neither is applied until it is saved again, and a "Tidak dipakai lagi" override can still be reset (D-581, D-583).
- **Packages:** national-level overrides travel in setting packages with their default hash; an imported text whose default differs from the target's is skipped. School terms never travel (D-583).
- **Server-side text:** mail reads the same merged messages through `texts.translatorFor` and escapes them in the mail template; numbers are formatted as the lang file formats them. A Typst PDF escapes text with the shared helper `typstText` (D-584).

## 15. Templat (D-564, D-585)

| Kind | Who edits | Level | Notes |
|---|---|---|---|
| Message (email, WhatsApp text; Kabar later) | Tim SIGRAK (`message_templates.manage`) | National level; Wilayah only for a template sent on behalf of one school | Built in RS-76 part a; rules below |
| Document and PDF: letterhead, signers | School (operator; principal approves, `schoolApproval = principal`) | Sekolah | An image and names, no signature image; Typst compiles on save. Built in RS-76 part b; §15.2 |
| Document and PDF: print frame parts (footer line, signature captions) | Tim SIGRAK (`document_templates.manage`) | National level only | The frame is Typst in code; the panel edits only its declared text parts. Built in RS-76 part b; §15.2 |
| AI content templates | Tim SIGRAK only (`templates.*`) | National level | D-013 prompt-instruction overrides as immutable versions; teachers write no prompts; one template per content type (D-024). RS-76 part c, after the content core P5-04 (D-585) |
| Import and export templates | — | code | Stay in code: imports read the same headings back (D-150) |

- Every save creates an immutable version (`template_versions`, §17) through an usulan; a reset ("Kembalikan ke bawaan") retires the active version. Fixed text runs the §14 checks.
- A generated document stores the template versions it was made with (`template_stamp`, §15.2), as documents store `layer_stamp` (`regional-layers.md` §2.3), so it never changes silently.

### 15.1 Message templates (D-585)

- **What:** every transactional email and every WhatsApp text SIGRAK prefills. The registry in code (`app/configuration/templates/registry.ts`) lists them: email confirmation, password reset, school and staff invitations, the four early-access mails, the integration test mail, the help reply, and the WhatsApp replies to a contact message and an early-access application. Kabar sends no automatic text yet; its templates come with the first one.
- **Body:** an email holds `subject`, `heading`, `paragraphs` (1 to 12), `actionLabel` (exactly when the mail has a button) and `footnotes` (up to 6); the layout and the button link stay in code. A WhatsApp text holds `text`, sent as `?text=` on the reply link.
- **Fields:** written `{nama_field}`, from a whitelist per template shown with Indonesian labels. An unknown or malformed field is refused; a field marked required (an expiry, the school invited to) must stay. Every fixed text runs the copy checks of `copy_checks.ts` and holds at most 2,000 characters. The subject, heading and button label are one line each, and fixed text holds no web or email address: links come only from fields, so an edited template cannot point people elsewhere.
- **Code default:** built from the lang keys through `texts.translatorFor`, so a national-level text override still shows until a template version exists. Its hash (from the lang file alone) is stored with each version.
- **Levels:** only a template sent on behalf of one school takes a Wilayah version (the registry marks it `regional`; today the school invitation and the help reply). The others go to a person, not a school, and take the national level only: the editor offers no Wilayah context for them, and a Wilayah target is refused (`level_not_allowed`) on propose, apply, restore and package import.
- **Editor context (D-590):** the editor reads the resolved console context (scope-checked, with the usual fallback) and never parses a region id from the link itself. A Wilayah opens that region's editor for a `regional` template; a Sekolah opens the level whose version applies to that school (nearest Wilayah holding one, else the national level) with a note that templates have no school level; Nasional-only templates and the print frame open at the national level. A save still names its exact target.
- **Resolution:** a mail to a school uses the version of its nearest Wilayah (kecamatan, then kabupaten/kota, then provinsi), else the national-level version, else the code default. Every other template uses the national level, else the default; a Wilayah row of such a template is never used.
- **Changing:** a change item `template` (key the template key, target the national level or one Wilayah, value the body, `clears` for the reset) through the §7 flow, with Ringkasan, Persetujuan, Riwayat versi, Pulihkan and Jadwalkan. Tim SIGRAK only: `message_templates.manage` reaching every school for the national level, the Wilayah for a Wilayah (school-sent templates only); every non-Pemilik change waits for Pemilik. The template rules run on propose and apply.
- **Changed defaults:** a version whose stored hash no longer matches the code default is "Templat bawaan berubah" and is not used (the next level on the chain applies) until it is saved again or reset. An item whose default changed while the request waited fails at apply, as for texts (D-583).
- **Preview:** for a real record the staff member may view, picked in "Pratinjau untuk" (contact messages, early-access applications, or the staff member's own account, at most 20); with none, fields show as chips (D-568). The check and preview routes share the per-account limit of the text checks.
- **Packages:** national-level message templates travel in setting packages with their body, default hash and base version; Wilayah versions never travel, and a version flagged "Templat bawaan berubah" is not offered. An imported template whose default differs from the target's is skipped; the rest is checked like a change on Templat. Staff who read Templat (`settings.view` or `message_templates.manage`) may export them.
- **Escaping:** a body is plain text from staff, values come from users; the mail views escape both and the WhatsApp link encodes them. Nothing produces markup.

### 15.2 Document templates (D-586)

- **What:** one shared print frame in code (`resources/typst/frame.typ`) that every SIGRAK PDF uses: paper, font, the letterhead at the top of the first page, the signature block and the footer line with page numbers. SIGRAK generates no document yet, so part b builds the frame, its parts and its settings; each document of R5 (P5-04 onwards) adds its own Typst body on top. The panel never edits Typst source: an editable part is plain text with `{nama_field}` fields, and every text and value reaches Typst only as a string in `data.json`, never spliced into source.
- **Registry** (`app/configuration/templates/documents.ts`), four templates:

  | Key | Who | Body | Fields |
  |---|---|---|---|
  | `print_frame.footer` | Tim SIGRAK, national level only | `{ text }`, the footer line under every page | `{nama_sekolah}`, `{tanggal_cetak}`, `{halaman}` (required), `{jumlah_halaman}` |
  | `print_frame.signature` | Tim SIGRAK, national level only | `{ placeDate, acknowledgement }`, the place and date line and the caption above the principal ("Mengetahui,") | `{tempat}`, `{tanggal}` |
  | `school_letterhead` | The school | `{ file: { path, sha256, mime, width, height, bytes } }` | none |
  | `school_signers` | The school | `{ signers: [{ role, title, name, nip }] }` | none |

  The frame parts are stored as `template_key` `print_frame` with their `part`; the school templates under their own key with the school's id. The frame parts' code defaults come from `configuration.templates.documents.defaults.*` through `texts.translatorFor`, and their default hash from the lang file alone, as for message templates. A school template has no code default: without a version the school prints with no letterhead and no signers.
- **Frame part checks:** the field rules, the copy checks, at most 2,000 characters, one line per text and no web or email address in fixed text, as in §15.1.
- **Letterhead checks (D-031):** read from the file's content, never its name or the browser's type: PNG or JPEG by the first bytes, width and height from the image header. At least 2,000 px and at most 8,000 px wide (`image_too_wide`, a bound on the memory Typst needs, not a D-031 rule), width 4 to 8 times the height, at most 2 MB. The school page shows the rules, the 8,000 px maximum included, and checks them in the browser before sending, reading width and height from the file's own header (the stored pixels, no EXIF orientation applied), so its numbers match the server's; an upload over 2 MB is refused by its size before the server reads it. Printed across the text width and at most 4 cm high.
- **Signer checks:** 1 to 3 signers; the first is the principal (`role = principal`) and only the first. A title is one line of at most 150 characters with the copy checks and no field or address; a name is one line of 2 to 150 characters without braces; a NIP is exactly 18 digits or empty. The principal row's default title is "Kepala Sekolah" (`print.signers.principal_position` in `print.json`). No scanned signature image: documents are signed by hand after printing.
- **Storage:** the letterhead is stored under the storage purpose `letterhead` (no personal data, private disk), as `letterheads/s<school>/<yyyy>/<mm>/<sha256>.png|jpg`, when the school member presses "Lanjut ke ringkasan", at most 10 uploads an hour per account. Before it is hashed and stored, the image loses its metadata: a PNG keeps only the chunks IHDR, PLTE, IDAT, IEND, tRNS, gAMA, cHRM and sRGB (text, time, EXIF and the ICC profile `iCCP` go); a JPEG drops APP1–APP13, APP15 and COM. An image whose EXIF orientation is anything but 1 (rotated or mirrored) is refused (`image_rotated`), so the preview, the stored file and every print show the same pixels; an image whose chunks or segments do not add up is refused (`image_unreadable`). A preview compiles the stripped bytes. A new upload or a reset that replaces a member's earlier unproposed upload never deletes that file, since another member's draft may name it; the daily job below removes it. A `school_letterhead` body must name a file under the school's own prefix `letterheads/s<schoolId>/`; any other path is refused as `invalid_value` on proposal and on apply. Only the school's own members read it, through `/pengaturan-sekolah/kop/:sha256/gambar` (`private, no-store`), and only for a file a version or a waiting request of the school names, or the member's own unsent draft while it lasts (for the Ringkasan); an image only a closed request or an expired draft names gets 404, and the school's log then shows "Gambar tidak tersedia lagi.". The renderer reads it too. A daily job (`letterhead-prune`) deletes letterhead files more than a day old that no version and no open request names: uploads never proposed and images of closed requests. A day is well past the two-hour draft lifetime, so no live draft loses its image.
- **Print settings:** `print.paper` (`a4`, `f4` = 215 × 330 mm, default `a4`) and `print.font` (`arial`, `times_new_roman`, default `arial`, D-125) are ordinary registry settings at the national and school levels, in the `settings` group: the operator changes them on the Pengaturan tab without approval, and Tim SIGRAK sets the national default with `settings.manage`. The fonts print as Liberation Sans and Liberation Serif. The margin profiles and duplex of D-283 come with the first document that uses them (P5-04).
- **Changing:** a change item `template` (§15.1), with the part in the key. A frame part targets the national level only (`level_not_allowed` otherwise) and is proposed by Pemilik or by staff with `document_templates.manage` reaching every school; every change but Pemilik's waits for Pemilik. A school template targets its own school only: the operator or principal of that school proposes, never Tim SIGRAK (`no_power`); the operator's change waits for the principal, the principal's own applies after the Ringkasan (`schoolApproval = principal`). Row-level security lets a school write `template` items only for `school_letterhead` and `school_signers` of its own school (`1766200000001`), and read and write its versions only of those two templates with `part IS NULL` (`1766300000001`), so a school row can never carry a frame part. A letterhead or signers sent to the Ringkasan joins the member's draft next to the settings and terms already in it, and saving the Pengaturan tab keeps them there. The console's Riwayat versi leaves out the school letterhead and signer versions; the school's own log shows them.
- **Compile on save:** every proposal and every apply compiles the sample page (`resources/typst/sample.typ`: the frame with a heading, two paragraphs of neutral text and the signature block, no pupil data) with the drafts laid over what is in force, as a PDF, with the Typst CLI (in the `web` role too until the first document preview of P5-04, D-450), never inside a database transaction: a proposal first refuses a template with an open item on the same target (`already_open`, unless a Pemilik change supersedes it), reads the page in a short transaction, compiles it and only then opens its write transaction; an apply compiles each request's page before the transaction that locks and writes it and takes the verdicts in. An apply compiles only requests in an open status (the one the decision or the job acts on), so a closed request costs no compile. A failed compile refuses the proposal (`compile_failed`) and closes a request at apply as `failed`. A letterhead whose stored file is gone is refused on a proposal as `letterhead_missing` ("upload it again") and closes a request at apply as `failed` with its own note. A busy compiler refuses with `compile_busy` ("try again later") and never closes a request: a proposal or a decision is refused before anything is written, and a scheduled request waits for the job's next run. Each check runs for the proposer's or decider's account, one at a time: a second check of the same account while the first runs or waits gets `compile_busy`; the scheduled job's checks name no account. The compiler (one compile at a time in the `web` role, two in the others, each waiting at most 20 seconds; the checks of proposals and applies go ahead of previews and are refused once eight checks wait, previews once eight compiles wait in all; one compile of the sample page with an 8000 × 2000 px letterhead peaks near 150 MB; only Typst's first diagnostic is logged, cut to 300 characters) is described in `developer-handbook.md` §5.5.
- **Preview:** the same sample page as a PNG of its first page, made on the server: in the console for a frame part (with no letterhead and sample signers), and on the school page with the school's letterhead and signers or the drafts. A school without signers sees sample signers. One account has one preview at a time; a second while the first runs or waits gets `compile_busy`. A preview reads the page in a short transaction and compiles after it ends. The browser compiler (WASM) comes with the first document preview in P5-04. Check and preview share the per-account limit of the text checks, as do the signers proposal, the confirm of both Ringkasan (console and Pengaturan sekolah) and the principal's approve and reject routes; the letterhead upload has its own limit (above).
- **Versions in documents:** `documentTemplates.forSchool(schoolId)` (`document_resolver.ts`) gives the frame parts (the active national-level version whose default has not changed, else the code default), the school's letterhead and signers (its version, else none) and their `template_stamp`: `{ "print_frame.footer": <version id> | "default:<hash>", "print_frame.signature": …, "school_letterhead": <id> | "none", "school_signers": <id> | "none" }`. A generated document stores that stamp; with `{ stamp }` the resolver loads exactly those versions, so a reprint looks like the first print. A stamped version of another key or another school is never taken. Cached per process on the `templates` and `templates:school:<id>` stamps (§16). When the read fails, the versions last read are used with a warning, as §16 says, but only when both the national and that school's versions are cached; otherwise the error stands, so a stamp never names a default or `none` nobody read.
- **Packages:** document templates never travel: the export offers neither the frame parts nor the school templates, and an import refuses them (`unknown_template`).

## 16. Caching and invalidation

- `config_stamps (scope_key, stamp)`: scope keys `global`, `region:<id>`, `school:<id>`, `user:<id>`, `staff:<id>`, `features`, `powers`, `texts` (national-level text overrides) and `texts:school:<id>` (a school's terms), `templates` (national-level and Wilayah template versions) and `templates:school:<id>` (a school's document templates, part b). A trigger on `setting_values` bumps the old and new scope of every changed row from one sequence (`config_stamp_seq`) in the same transaction, so a stamp never repeats, also after a truncate; the app role cannot write stamps itself. No Redis: the stamps live in the database the read already uses.
- Read path: an in-process map keyed by `key + scope chain` holds the resolved value and the stamps it was read under. Inside the entry's `cacheTtl` (default 30 s, 0 for the display settings) the value is used as is; after it one small query reads the chain's stamps (before the rows, so a change committed in between only costs a reload), and the rows are read again only when a stamp moved. A change made on this process clears its map at once; other processes see it within `cacheTtl`.
- Database error: the last value of the map, else env or the code default, with a warning in the log (the current behaviour of `signInLimit`).
- Texts (D-581): the server merges the overrides into the Inertia `messages` prop (school terms over national-level overrides over the file), cached per process on the `texts` and `texts:school:<id>` stamps. The prop is sent on every page already, so there is no separate bundle, no second request and no browser cache. App pages get the signed-in member's school terms; other areas national-level overrides only. Other processes see a change within 30 seconds. On a read error outside a request's database transaction the last loaded overrides stay with a warning; inside one (school terms on app pages) the error ends the request.
- Message templates (D-585): every active national-level and Wilayah version is cached per process on the `templates` stamp (30 s, then one stamps query); a change on this process clears it at once. A read error outside a database transaction keeps the last versions with a warning, else the code defaults; inside one it ends the request.
- Document templates (D-586): the active national-level frame parts are cached per process on the `templates` stamp and each school's letterhead and signers on `templates:school:<id>` (30 s, then one stamps query; at most 500 schools, the oldest read dropped first); an apply on this process clears both. The same read-error rule applies. A reprint by `template_stamp` reads its versions directly, without the cache.
- Powers: a staff member's resolved powers are cached per session with the `powers` stamp; a matrix change applies on the next request.

## 17. Data model (sketch, not a migration)

RLS (D-398, D-429) on every table with `school_id`: the school connection reads its own school rows and the national-level and region rows it needs, and writes only its school's rows through the change service. Staff go through `staffTransaction()`.

| Table | Key columns |
|---|---|
| `setting_values` | `id`, `key`, `level` (`global`, `province`, `regency`, `district`, `school`, `user`), `region_id`, `school_id`, `user_id`, `staff_user_id`, `value` jsonb, `value_encrypted` text (secrets), `locked`, `version`, `updated_by_*`, `change_request_id`; unique (`key`, `level`, scope); CHECK exactly the scope columns of its level |
| `feature_targets` | `id`, `feature_key`, `target_kind` (`global`, `plan`, `level`, `region`, `school`, `rollout`), `target_ref` (plan code, level code, region id, school id), `state` (`on`, `off`), `percent`, `locked`, `version`, `change_request_id` |
| `setting_change_requests` | `id`, `status`, `origin` (`console`, `school`, `restore`, `package`, `layer`), `proposed_by_staff_id` \| `proposed_by_user_id`, `school_id` (null for staff-wide), `reason`, `urgent` boolean ("Darurat"; only an urgent usulan emails Pemilik), `summary` jsonb (affected counts), `starts_at`, `principal_decided_by`, `principal_decided_at`, `owner_decided_by`, `owner_decided_at`, `owner_totp_at`, `decision_note`, `applied_at`, `package_id`, `restore_of_version_id`, timestamps |
| `setting_change_items` | `id`, `change_request_id`, `subject_kind` (`setting`, `feature`, `text`, `template`, `role_power`, `staff_scope`), `subject_key`, scope columns, `base_version`, `old_value`, `new_value` (secrets as a marker; the new secret encrypted in `new_value_encrypted`, wiped after apply or rejection), `locked` |
| `config_versions` | `id`, `subject_kind`, `subject_key`, scope columns, `version`, `value` (no secrets), `locked`, `actor_staff_id` \| `actor_user_id`, `approved_by_staff_id`, `change_request_id`, `created_at`; append-only (no UPDATE/DELETE grant) |
| `config_stamps` | `scope_key`, `stamp` bigint |
| `role_powers` | `role`, `ability`, `version`; primary key (`role`, `ability`) |
| `text_overrides` | `id`, `lang_key`, `school_id` (null = national level), `value`, `default_hash` (detects a changed default), `version`, `change_request_id`, `updated_by_*`; as built in `data-model.md` |
| `template_versions` | `id`, `template_kind` (`message`, `document`, `ai_content`), `template_key`, `part` (null for a whole message or a school template), `school_id`, `region_id` (at most one set; both null = national level), `version`, `body` jsonb, `status` (`active`, `retired`), `default_hash`, `created_by_*`, `change_request_id`; at most one `active` row per kind, key, part and scope; rows immutable except retiring; as built in `data-model.md` |
| `setting_packages` | `id`, `direction` (`export`, `import`), `format_version`, `source_env`, `checksum`, `items` jsonb, `summary` jsonb, `change_request_id`, `created_by_staff_id`, `created_at` |

Existing tables changed: `staff_activity_logs` (subject types), later drops of `app_settings`, `integration_settings`, `ai_purpose_models`, `user_settings` (§5).

## 18. Tests to require

- **Registry:** boot check (unique keys, default valid for its type, `labelKey` present in `resources/lang/id`, `secret` entries have no default value shown); every `env` name listed in `start/env.ts`.
- **Resolver (pure, like `resolve_core`):** nearest level wins; lock stops the walk; lower value inert under a lock and back after unlock; env wins; default when empty; levels not in `levels` ignored; property test over random chains.
- **Switches:** each step of §6.1 in order; a national off beats every target; plan cannot enable a missing add-on; rollout bucket stable across runs and monotonic when the percent rises.
- **Change flow:** each route of §7.1; non-Pemilik staff never apply directly (also with a forged request); `ownerOnly` refused for Admin; Pemilik without a fresh code refused; a reused TOTP step refused; `stale` on a moved base version; principal route; layer proposals reach `pending_owner` after area approval.
- **Safety:** summary counts; restore creates a new version through the same route; scheduled apply at `starts_at` and on late approval; withdrawn scheduled request never applies.
- **Secrets:** never in `staff_activity_logs`, `config_versions`, packages, Inertia props or logs (scan for a planted secret).
- **RLS:** a school reads only its own rows and its log; cannot write another school's values or national-level rows (D-429 test pattern).
- **Powers:** only Pemilik holds `access.manage` by default; a non-Pemilik holder's matrix or scope change waits for Pemilik; nobody but Pemilik edits a role they hold, their own assignments, the Pemilik role or a Pemilik's assignments; the last Pemilik cannot lose 2FA; the Pemilik column is fixed and refuses any edit (also a forged request); D-340 and D-339 checks hold under any matrix.
- **Texts:** the shared checker refuses the cases the EYD tests refuse; placeholder mismatch refused; reset restores the file text; orphaned override flagged.
- **Packages:** round trip staging → production without secrets; unknown keys skipped and listed; import needs approval.
- **Cache:** an apply bumps the stamp and the next read after `cacheTtl` sees the value; a database error falls back to the last value without error.

## 19. Gaps and proposed defaults (owner to confirm, D-568)

1. Wilayah settings apply at all three region layers, kecamatan included (§4.1).
2. Pemilik's own 2FA is a code rule; `security.two_factor_roles` covers other roles (§4.4; D-557 vs D-561).
3. Structural types `positive_count` and `non_empty_list` for sign-in limits and model lists; the AI model max of 5 is dropped (§2, §5).
4. Switch evaluation order and per-school rollout hash (§6.1, §6.2); switch-off keeps data and lets running jobs finish (§6.3).
5. Principal's own school changes apply after the summary; staff changes to a school skip the principal; a school without a principal waits (§7.1, §7.4).
6. Fresh 2FA also when Pemilik approves others' usulan (§7.3).
7. Requests never expire or apply themselves; one open usulan per setting and target, and Pemilik's own change closes a waiting one as `superseded` ("Diganti oleh Pemilik") (§7.2, §7.4).
8. An `urgent` flag ("Darurat") on usulan; Pemilik gets an email only for urgent ones (§17).
9. Previews use a real record the staff member may view, never invented data (§8).
10. Secrets not versioned; restore keeps the current secret (§9).
11. The school log also shows national-level and Wilayah changes that reach the school, with staff shown as "Tim SIGRAK" plus role (§11.2).
12. Lock-out floor: the Pemilik role always holds every power and nobody edits its column; D-340 and D-339 stay code checks (§13.3).
13. Overrides of changed or removed lang keys are flagged, not applied (§14); accepted in D-581.
14. Message templates may vary by Wilayah (§15); default in force in D-585.
15. Document templates: Nasional frame parts, the school's letterhead and up to three signers without signature images, print paper and font as ordinary school settings, compile on save (§15.2); default in force in D-586.
16. Console edits per level: the editor writes exactly at the console context, fixes an unchanged inherited value at a Wilayah or Sekolah, edits simple types only, and a Sekolah context edits that school's terms of its own level; the template editor follows the resolved context (§4.5, §14, §15.1); defaults in force in D-589 and D-590.

## 20. Follow-up tasks

| Section | Task |
|---|---|
| §2, §3.2 (full entry list), §5 (which fixed values become entries) | RS-72 hardcode inventory |
| §3, §4, §5, §7–§12, §16, §17 (`setting_values`, change requests, versions, stamps, packages), tests for those | RS-73 configuration core |
| §6, §13, `feature_targets`, `role_powers` | RS-74 switches and editable roles |
| §14, `text_overrides`, shared copy checker | RS-75 text and term overrides |
| §15, `template_versions` | RS-76 editable templates |
| Screens for §7 Persetujuan, §8, §9, §11 logs, §12, context picker on §4 levels | RS-77 console structure and school settings (with `admin-panel.md`) |

## 21. Docs to sync

- `docs/drafts/internal-roles.md`, `docs/final/product-concept.md`, `docs/final/data-model.md`, `docs/final/developer-handbook.md` and their `docs/pdf/src/` copies: powers editable (§13), new tables (§17).
- `docs/drafts/regional-layers.md` §6: layer proposals end in `pending_owner` with Pemilik's final approval (D-561) and §13 here for settings on the same chain.
- `docs/final/design-system.md`: the `--env-staging` token; `docs/final/interaction-patterns.md`: the palette sources and "Semua layanan" (`admin-panel.md` §2, §4).

The three doc syncs above (plan step 3) are owned by RS-72. Code notes:

- `app/staff/powers.ts` and the `staff_role_assignments` migration comment still say "fixed in code"; RS-74 updates the comment with the code.
- Levels `smp` and `mts` are missing from `SCOPE_LEVELS`, `LEVEL_SCOPES` and `SchoolLevel` (D-520); switches by level need them (RS-45).
