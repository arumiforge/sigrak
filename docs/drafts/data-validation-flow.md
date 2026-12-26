# Data review by Tim Validasi (RS-62)

- **Status:** draft for approval (D-541): the owner for behaviour (§2–§9, §14), the developer for §10–§13
- **Task:** [`RS-62`](../agent/tasks/RS-62-console-validator.md). Part a: data, service, JSON-ready controllers. Part b: console pages (§15)
- **Decisions:** D-700, D-701, D-702, D-703, D-704, D-705, D-706 (rules); D-112, D-113, D-317, D-339, D-364, D-447, D-482, D-541, D-547 (context); D-578 (Peran matrix), D-561 (setting changes), D-085 (forward-only migrations), D-149 (URLs)

A design choice made here, without a decision behind it, is marked **[choice]** with its reason. The owner's answers are in §17.

## 1. Summary

1. All reference data is cut into **portions**. A curriculum portion is one subject in one phase of one SIGRAK version; every other portion is one data file.
2. Each portion has a **content fingerprint**. An approval belongs to the content that was seen. Only a portion whose content changed waits again.
3. **Two approvals are kept apart**: Pemilik SIGRAK and Tim Validasi SIGRAK. Either one makes a portion approved; a portion that Pemilik approved stays on Tim Validasi's list until they have checked it too.
4. **Activation stays a separate step** by the people who hold it now. A curriculum version can be published once at least one of its portions is approved.
5. Teachers may use a portion when it is **approved, not stopped, and its versions are active**. This spec provides the answer; P5-04 enforces it on teacher pages.

## 2. Terms

| Term | UI text | Meaning |
|---|---|---|
| Portion (`data_review_units`) | bagian data | What one decision covers |
| Part | bagian isi | A topic, CP element, JP row or list item inside a portion; remarks point to it |
| Round | putaran | Counter on the portion. A new round starts when earlier verdicts no longer count (§5.4) |
| Approved | disetujui | Pemilik or Tim Validasi approved the current round |
| Usable | boleh dipakai | Approved and not stopped |
| In use | sedang dipakai | Usable, and its curriculum versions (or its calendar or catalog package) are active; for a set that is only read from its file, usable is enough |

## 3. Portions

### 3.1 Curriculum

Key: `curriculum:<SIGRAK version code>:<subject code>:<phase>`, for example `curriculum:SIGRAK-SD-2026-R1:MTK:A`.

- **[choice]** The version code is in the key, so a successor version has its own portions and an approval of the 2026 version never counts for the 2027 one.
- The level is the level the version belongs to in the level profiles (`docs/data/profiles`). Levels that borrow the version (MI from SD, MTs from SMP; D-469, D-620) are listed on the portion as "dipakai juga oleh".
- **Contents**, over all component versions:

| Part kind | Source |
|---|---|
| CP elements and CP texts of the subject in that phase | `cp-*.json`; the version is `subjects[].cp_version_code`, else `source.cp_version` |
| The CP entry's own fields (art branch, notes, pages, decree section …; part `cp_entry`) | the same CP file and version |
| Topics with TP, fokus, semester order, weeks and JP | `sigrak-*.json` topics of that phase |
| SIGRAK allocations | `sigrak-*.json` allocations of that phase |
| Official JP of the grades in that phase, for **every** level that uses the portion | `curriculum-structure-*.json`, `mi-allocation-*.json`, `mts-allocation-*.json` |

- A grade belongs to its phase through `phaseOfGrade` (`app/levels/level_service.ts`). The printed row `pendidikan_agama` applies to each of the six religion subjects, as the importer does. Art and craft branches with one subject code (SB, PKY) stay in one portion.
- **[choice]** MI's JP for a borrowed general subject is part of the SD portion. One portion then holds everything a teacher of that subject and phase gets, and MI's general subjects need no second review. A change in MI's JP reopens that SD portion.
- A subject and phase with JP but no topics still gets a portion; a subject without CP (BJW, SSD, KTB, and BIG Fase A) shows "Belum ada CP" (§9.1).
- CP or JP entries that no portion covers are listed by the sync command, never dropped silently.

### 3.2 Other sets

Key: `file:<path under docs/data>`, for example `file:calendar/national-holidays-2026-2027.json`. One portion per `*.json` file:

| `kind` | Files | UI name |
|---|---|---|
| `calendar` | `calendar/` | Kalender |
| `catalog` | `catalogs/` | Katalog |
| `taxonomy` | `taxonomy/` except the regulation registry | Taksonomi |
| `regulation_registry` | `taxonomy/regulations*.json` | Daftar peraturan |
| `regulation` | `regulations/` | Ringkasan peraturan |
| `profile` | `profiles/` | Profil jenjang |
| `subjects` | `curriculum/subjects.json` | Daftar mata pelajaran |

The CP, topic and allocation files in `curriculum/` get no file portion: the curriculum portions cover them. The structure files in `regulations/` get one, because they also hold rules outside the JP tables (muatan lokal, footnotes).

**Not included** (D-700 does not name them): `tka/`, `regions/`, `schools/`, `wilayah`, postal codes, and `crosswalk-legacy`, which is never imported (§17, O-2).

**Parts of a file:** every item of each top-level list is a part, named by the first of `code`, `key`, `slug`, `id`, `number`, else its position; every other top-level value is one part. The part's label is its `name` or `title`, else its key.

### 3.3 Expected numbers with today's files

| | Portions | Approved by Pemilik in the file | Waiting for a first approval |
|---|---|---|---|
| Curriculum | 83 (SD 47, MI 14, SMP 17, MTs 5) | 61 (SD, MI) | 22 (SMP, MTs) |
| Files | 50 (calendar 2, catalog 10, taxonomy incl. registry 9, regulation 23, profile 5, subjects 1) | 36 | 14 |
| **Total** | **133** | **97** | **36** |

All 133 wait for Tim Validasi. Tests compute the expected numbers from the files instead of fixing them, since the files change.

## 4. Fingerprint and synchronisation

### 4.1 Fingerprint

SHA-256 of the canonical JSON (`canonicalJson` in `app/curriculum/import/context.ts`) of the portion's contents, with parts in a fixed order. Formatting and key order therefore never matter.

Left out, because they describe the review and not the data: the file-level `status`, `review`, `verify_by`, `task` and `verified*`/`verification` keys, also under `meta`, and the subject-level `curation` block. A `status` on a row (a taxonomy node, a regulation, an allocation) is content and stays in. The list of left-out keys is one constant with a unit test per key; an unknown key counts as content.

### 4.2 Sync

Command `node ace data-review:sync [--by <staff email>]`, idempotent, on the owner connection like `curriculum:import`. The same function runs at the end of the `curriculum:import` command and at the end of `publishImportedVersions()`. A deploy then needs no new step, and the demo and staging seeders, which call that function, are covered without a change.

For each portion found in the files:

1. **New:** insert it (round 1), record the file approval if there is one (§4.3).
2. **Same fingerprint:** update only title, levels and component versions; the round and approvals stay.
3. **Other fingerprint:** new round, both approvals cleared, claim cleared, urgent item cleared; then the file approval (§4.3).
4. **Not imported yet:** when a file the importer supports has another SHA-256 than `curriculum_versions.meta.files` records, its portions are skipped and reported. The review then always describes the data in the database.
5. **No longer in the files:** reported, `missing_since` is set, never deleted. It leaves the waiting list and is not usable.

SMP and MTs files and draft extracts are not in the default import yet. Their portions exist and can be reviewed, but are not in use until somebody imports the files by name and the version is published.

**Preparers and importers.** Each import logs, in the same transaction as the data, which file it wrote and who ran it, or that nobody was named. Each sync logs the state of the imported files. A later sync compares with the last one that skipped nothing and found no stray file, and gives the portions that are new, changed or in the database for the first time the people whose imports of their files were logged since then (§6). The log row holds the keys of the changed, withdrawn and released portions, without names.

**Files outside the set.** When a version was imported from a file that is not one of its data files, the sync warns and publishing is refused (§7.3). Importing the default files again clears it, once the stray file is gone. JP rows that the files no longer list are kept by the import (D-229) and block publishing until they are removed from the database; the count is written at import.

The whole sync is one transaction under an advisory lock, so two syncs cannot run together.

**The files must be in the production image.** `adonisrc.ts` (`metaFiles`) copies `profiles`, `curriculum`, `regulations`, `regions`, `calendar`, `catalogs` and `schools`, and since this task `taxonomy`, without which nine portions would be missing in production. A missing directory is an error with a non-zero exit code, not an empty set.

### 4.3 Pemilik's approval from a file

The files already carry Pemilik's sign-off (`curation` per subject, `review` per file). Sync records it as an `owner` approval with source `file` when all of these hold:

- `review.status` is `approved`, or `curation.status` is `curated`;
- the reviewer is `Pemilik SIGRAK`;
- `reviewed_on` is filled in, and is later than the `decided_on` of this portion's last file approval.

The last condition means that a file changed without a new date does not approve itself. A correction made on the same day as the previous approval is approved by Pemilik in the console. A pending block that already names `Pemilik SIGRAK` is not an approval.

A file **never** creates an approval by Tim Validasi. If a block names `Tim Validasi SIGRAK`, sync reports it and records nothing.

## 5. States

### 5.1 Tim Validasi's state

Computed from the latest verdict **per person** in the current round; the first matching line wins.

| Key | UI text | When |
|---|---|---|
| `in_review` | Sedang ditinjau | Someone holds the portion; the state below stays visible as "sebelumnya" |
| `rejected` | Ditolak | One or more latest verdicts are `rejected` |
| `changes_requested` | Perlu perbaikan | One or more latest verdicts are `changes_requested` |
| `approved` | Disetujui | The needed number of approvals was reached in this round |
| `partly_approved` | Disetujui {count} dari {needed} | Fewer approvals than needed |
| `waiting` | Menunggu ditinjau | No verdict in this round |

Reaching the needed number sets `validator_approved_at`, but only while nobody's latest verdict in the round is a rejection or a fix request. **[choice]** Otherwise new data could come into use while it shows Ditolak; Pemilik can still approve it or reopen the review. That stays for the whole round, so raising the setting later does not undo a finished review. After lowering it, partly approved portions are recalculated at the next decision or sync.

### 5.2 Pemilik's state

`Disetujui Pemilik` with its date, or `Belum disetujui Pemilik`.

### 5.3 Usable

`usable = (owner_approved_at or validator_approved_at) and not stopped and not missing`. A later request for a fix or a rejection does **not** remove an approval: D-702 says the data stays in use until Pemilik stops it.

### 5.4 What starts a new round

| Event | Pemilik's approval | Tim Validasi's verdicts |
|---|---|---|
| The content changed (§4.2) | cleared | cleared |
| The topics, the CP or the owning level's JP version was rolled back (§7.3) | cleared | cleared |
| Pemilik chooses "Buka lagi tinjauan" | **kept** | cleared |

Cleared means they no longer count; the history stays readable.

"Buka lagi tinjauan" exists for a verdict its author can no longer change, for example a rejection by a Validator whose account is now inactive.

### 5.5 Transitions

```text
waiting ──Mulai tinjau──▶ in_review ──Setuju────────────▶ partly_approved / approved
   ▲                        │  ▲      ──Minta perbaikan─▶ changes_requested
   │                        │  │      ──Tolak───────────▶ rejected
   └──Selesai tanpa keputusan  └──Mulai tinjau (from any state)
        or Lepas (Pemilik, Admin)

any state ──content changed / rollback / Buka lagi tinjauan──▶ waiting (new round)
```

A portion that is already approved can be taken again, so an error found later can still be reported.

## 6. Who may do what

New group in the Peran matrix, `data_review` ("Tinjauan data"). New keys have no `role_powers` rows, so the code defaults apply and no seeded cell changes (D-578).

| Key | UI text | Default holders |
|---|---|---|
| `data_review.view` | Melihat tinjauan data | Pemilik, Admin, Validator, Kurator Kurikulum, content role |
| `data_review.decide` | Meninjau dan memutuskan sebagai Tim Validasi | Validator only; excluded for Pemilik (`OWNER_EXCLUDED`) |
| `data_review.release` | Melepas tinjauan orang lain | Pemilik, Admin |

Pemilik's own actions check the role `owner`, **not** a matrix key: approve, stop, use again, wait for the fix, reopen. **[choice]** The record says `Pemilik SIGRAK`, so nobody else may be given that power.

| Action | Pemilik | Admin | Validator | Kurator Kurikulum |
|---|---|---|---|---|
| Read portions, verdicts and remarks | yes | yes | yes | yes |
| Take, decide, let go of their own review | no | no | yes | no |
| Release someone else's review | yes | yes | no | no |
| Approve as Pemilik | yes | no | no | no |
| Stop, use again, wait, reopen | yes | no | no | no |
| Publish or roll back a curriculum version | yes | as now | no | yes |
| Activate a calendar or catalog | as now | as now | no (O-1) | as now |

Rules on top of the matrix:

- **Pemilik is never Tim Validasi.** A person with the owner role gets no `data_review.decide`, even with a second role; one person never gives both approvals in a round, also after a change of role (`other_party`).
- **Own data (D-339).** Nobody decides on a portion they imported or prepared: their id is in the portion's `prepared_by_ids`. An import counts only for the portions whose content it created or changed in the database (D-706), a first import of a file whose portions already existed included, also when the sync that finds the change runs later or without `--by`; when it is not known which import changed a portion, every recorded importer of the changed version counts. `--by` on `curriculum:import` or `data-review:sync` adds that person to new and changed portions and removes nobody; `data-review:sync --by … --portion <key or path>` adds them to portions that did not change. A `--by` that recorded nobody fails in `data-review:sync` and warns in `curriculum:import`; a sync that creates or changes portions of any kind without a known preparer warns. When the added person already gave a verdict in the current round, that verdict no longer counts: their party's approval is worked out again without it, and the command reports it. A deploy import without `--by` has no name and blocks nobody. The rule also applies to Pemilik in the console, as the version sign-off does today.
- **Scope only sorts (D-701).** Portions inside the assignment's subject, religion and level scope come first. A Validator without a scope gets the normal order.
- **School users** reach none of this: no route, no table right.

## 7. Flows

### 7.1 Validator reviews

1. The Validator opens **Tinjauan data** and picks a portion. Their own scope comes first, then portions without any approval, then portions Pemilik approved, oldest waiting first.
2. **Mulai tinjau** puts their name on the portion. Everyone in the console sees "Ditinjau {name} sejak {time}". One portion has one holder; one Validator may hold several.
3. They read the contents, fill in the checklist and collect remarks. Nothing is saved before the decision **[choice: no drafts in the first version; part b keeps the form in the page while it is open]**.
4. They decide:

| Verdict | Required | Result |
|---|---|---|
| **Setuju** | Every checklist item answered (§9) | Counts as one approval |
| **Minta perbaikan** | One or more remarks: part and reason; proposed text is optional | Perlu perbaikan; use does not change |
| **Tolak** | One or more remarks | Ditolak; an urgent item for Pemilik when the portion is in use |

5. The decision ends the hold. **Selesai tanpa keputusan** also ends it and saves nothing.

Remarks may also be sent with an approval as suggestions; they do not change the state.

A hold also ends when the content changes, when the holder is named as preparer of the portion, when Pemilik or Admin releases it, and when the holder's account is inactive or no longer has `data_review.decide`. In that last case the next Validator simply takes it over. There is no time limit **[choice: the team is small and Admin can release]**.

### 7.2 Correcting data

1. Tim SIGRAK reads the remarks on the portion and corrects the **source file** through the normal repository process, with the D-447 pre-check. Nobody edits reference data in the console (D-702).
2. The deploy imports and syncs. Only the changed portions start a new round; the earlier remarks stay visible under "Putaran sebelumnya".
3. The corrected portion needs a first approval again: Pemilik, in the file or the console, or Tim Validasi. Until then it is not usable, also when it was used before (§17, O-3).

### 7.3 Curriculum versions: publish and roll back

The version keeps its statuses (`draft`, `signed_off`, `active`, `retired`); what changes is what publishing needs.

- **Publish** works from `draft`, and from `signed_off` rows that exist today, when **at least one portion that uses the version** is approved and not stopped. For a CP version, that means a portion with the version as a component. A version that holds JP needs **every** portion with it as a component, until P5-04 (D-705; `jp_not_fully_approved`). An approval counts only while the portion's content in the database equals what was approved: a portion the sync skipped, or one imported but not synced yet, refuses the publish with `out_of_sync`, and the publish button and the home page count follow the same rule. The same refusal applies when the version was imported from a file that is not among the files the portions are built from, or holds JP rows that its files no longer list.
- The version-level fingerprint check at publish no longer blocks, because portions now carry it. An old sign-off keeps its signer only when the content did not change since and the signer imported nothing into the version; otherwise the record is written as for a draft. The check that the predecessor is published stays.
- Publishing from `draft` fills `signed_off_at`, `signed_off_fingerprint` and `sign_off_note` in the same transaction, with no signer. The note reads: "Disetujui {count} dari {total} bagian saat diterbitkan." The current page then shows a complete record and the database checks hold.
- **The version-level sign-off is replaced.** `POST /kurikulum/{version}/sahkan` stays but is refused with `use_data_review`; otherwise one click would skip every checklist. Withdrawing still works for old `signed_off` rows.
- **Rollback** works as now, and every portion with that version as a component starts a new round, except when it is the JP version of a level that only borrows the portion (D-704): the owning level keeps its approvals. D-482 asks for a new sign-off after a rollback; the old block in the file does not approve it again, because its date is not newer.
- **Publishing** a version with rejected portions that come into use opens the urgent item for them.
- **Retired** versions: portions stay readable, leave the waiting list and are not in use.
- `curriculum:publish-imported` (D-482) publishes by the same rules as now and then syncs (§4.2). The log actions `curriculum.publish` and `curriculum.rollback` keep their names, because that command looks for them.

**The current pages keep working** without a change in `inertia/`: the props keep their shape. `can.signOff` is always false, so the button disappears; `can.publish` follows the new rule; `can.blocked` keeps its three known reasons. A refusal without one of these reasons is explained by the flash text `curriculum.errors.<reason>`. The texts in `resources/lang/id/curriculum.json` that say a Validator signs off the version change with this part (`list.intro`, `version.review_intro`, `version.view_only`, `steps.signed_off`, the rollback texts).

New refusal texts:

| Reason | Text |
|---|---|
| `use_data_review` | Pengesahan sekarang dilakukan per mata pelajaran dan fase di Tinjauan data. |
| `jp_not_fully_approved` | Versi ini memuat JP. Semua bagian yang memakainya harus disetujui dulu di Tinjauan data. |
| `nothing_approved` | Belum ada bagian versi ini yang disetujui. Setujui minimal satu bagian di Tinjauan data. |

### 7.4 Pemilik

- **Setujui sebagai Pemilik:** for any portion of the current round, with a confirmation; no checklist, because D-702 asks it of the Validator only. When Tim Validasi rejected the portion or asked for a fix, the dialog says so first.
- **After a rejection of data in use** Pemilik chooses:

| Choice | Effect |
|---|---|
| **Hentikan pemakaian** (reason required) | The portion is not usable. The urgent item closes |
| **Tunggu perbaikan** | Use continues. The urgent item closes; the state stays Ditolak |

- **Hentikan pemakaian** is also available without a rejection. **Pakai lagi** undoes it. A stop survives a correction: new content does not start use again by itself.

What stopping does for each kind:

| Kind | Effect |
|---|---|
| Curriculum | That subject and phase is not usable. The version stays active, other portions are untouched, and the subject stays in timetables and class lists |
| Calendar, extracurricular catalog | The package goes from `active` to `draft` in the same transaction, so schools no longer get it. "Pakai lagi" makes it active again only if it was active when stopped, and is refused while the current content has no approval (D-703) or the file differs from the portion (`out_of_sync`). When the content changed since the stop, or had no approval at the moment of the stop, the package may still hold the old data: "Pakai lagi" then only ends the stop and leaves the package in `draft`, to be imported and activated on the calendar or catalog page. The national holidays share one package, so this also applies when another school year of it changed or had no approval |
| Other catalogs, taxonomy, regulations, subjects | The portion is not usable, for features that ask the service (§8) |
| Level profiles | **Not offered**: it would take away the whole level. The page explains this; Pemilik waits for the fix |

`layer_packages_guard` allows `active` → `draft`. Making a package active again can still be refused when another official package now covers the same area and year; the stop then stays and the reason is shown.

### 7.5 Waiting work on the console home

Part a provides counts as tested service functions; part b shows them, because the keys and icons are typed in `inertia/`. Nothing is sent by email (D-702).

| Item | For | Urgent |
|---|---|---|
| Data ditolak, menunggu keputusan Anda | Pemilik | yes |
| Data baru menunggu persetujuan (no approval yet) | Pemilik and Validator | no |
| Data menunggu ditinjau Tim Validasi | Validator; the count in their own scope is named first | no |
| Tinjauan yang sedang Anda pegang | Validator | no |
| Data perlu perbaikan or ditolak | Admin and the content role | no |

## 8. How the application asks

`app/curriculum/data_review/usage.ts`, read-only:

```ts
subjectUsage({ schoolYear, level, region, subjectCode, grade }): Promise<Usage>
fileUsage(path): Promise<Usage>
// Usage = { usable: true } | { usable: false, reason }
// reason: 'no_unit' | 'missing' | 'not_approved' | 'stopped' | 'version_not_active'
```

- `subjectUsage` finds the topics version with `PolicyProfileResolver`, so MI with a general subject resolves to the SD portion, turns the grade into its phase and requires the component versions that the asking level uses to be active: the topics, the CP and that level's own JP. A borrowing level's JP version that is still a draft (MTs) therefore never blocks the level that owns the topics (SMP).
- A batch form for all subjects of a grade avoids one query per subject.
- **Part a gives school requests no right to the table.** P5-04 enforces the rule and adds the only right it needs: `GRANT SELECT (key, usable, version_codes)` to the app role with a read policy. Remarks, names and verdicts stay unreadable.

## 9. Checklists

Answers: **Sesuai**, or **Tidak berlaku** where allowed. Setuju needs an answer to every item. An item that is not right means Minta perbaikan or Tolak, so there is no "Tidak sesuai" answer. The answers, with the version of the list, are stored with the verdict. The lists live in code; the texts in `resources/lang/id/data_review.json`.

### 9.1 Curriculum (D-364)

| Key | Text | Tidak berlaku |
|---|---|---|
| `cp_official` | CP sesuai dengan keputusan resmi. | only when the portion has no CP |
| `tp_covers_cp` | TP mencakup seluruh CP pada fase ini. | only when the portion has no CP |
| `atp_and_jp` | Urutan ATP dan jumlah JP sesuai dengan struktur kurikulum. | no |
| `focus_linked` | Setiap fokus terhubung dengan TP. | only when it has no topics |
| `issues_resolved` | Masalah yang sudah diketahui sudah diselesaikan. | no |
| `sources_noted` | Rujukan sudah tercatat. | no |

The page lists the known issues of the portion (`curation_notes`, topics outside CP) next to `issues_resolved`. The server decides whether "Tidak berlaku" is allowed.

### 9.2 Other kinds

| Kind | Items |
|---|---|
| `calendar` | Tanggal sesuai dengan keputusan resmi. · Hari libur dan cuti bersama dibedakan dengan benar. · Wilayah, jenjang, dan tahun ajaran benar. · Rujukan sudah tercatat. |
| `catalog` | Isi daftar lengkap dan tidak ganda. · Nama dan keterangan mudah dipahami. · Jenjang yang dipilih sesuai. · Rujukan sudah tercatat. (N/A allowed) |
| `taxonomy` | Setiap butir ditempatkan pada kelompok yang benar. · Istilah sesuai dengan sumber resmi. · Tidak ada butir yang ganda. · Rujukan sudah tercatat. |
| `regulation_registry` | Nomor, tahun, dan judul peraturan benar. · Status berlaku atau dicabut benar. · Tautan membuka sumber resmi. |
| `regulation` | Ringkasan sesuai dengan isi peraturan. · Angka dan batasan sama dengan sumbernya. · Pasal atau halaman rujukan tercatat. · Status peraturan masih berlaku. |
| `profile` | Kelas, fase, dan lama jam pelajaran benar. · Versi kurikulum yang dipakai benar. · Aturan jenjang sesuai dengan peraturannya. |
| `subjects` | Nama dan kode mata pelajaran benar. · Jenjang setiap mata pelajaran benar. · Mata pelajaran agama sesuai dengan agamanya. |

## 10. Data

Migrations use prefix `1766800`. Staff ids have no foreign key, like in `1764570000001`: these are global tables, and a `TRUNCATE … CASCADE` of staff in test fixtures must not empty them.

### 10.1 `data_review_units`

| Column | Type | Notes |
|---|---|---|
| `id` | bigint | primary key |
| `key` | varchar(200) | unique (§3) |
| `kind` | varchar(24) | CHECK: `curriculum` and the seven kinds of §3.2 |
| `source_path` | varchar(200) null | file portions only |
| `version_code`, `subject_code`, `phase`, `level` | varchar null | curriculum portions only; CHECK all or none |
| `used_by_levels` | text[] | for sorting and the page |
| `version_codes` | text[] | component versions; empty for file portions |
| `title` | varchar(200) | for example "Matematika, SD Fase A" |
| `fingerprint` | char(64) | current content |
| `content_changed_at` | timestamptz | start of waiting |
| `round` | integer | starts at 1 |
| `prepared_by_ids` | bigint[] | from `--by`; only grows (§6) |
| `owner_approved_at`, `validator_approved_at` | timestamptz null | current round only |
| `claimed_by_id`, `claimed_at` | null | CHECK both or none |
| `rejection_open` | boolean | the urgent item; true only for data in use |
| `stopped_at`, `stopped_by_id`, `stop_reason`, `stopped_package` | null | reason up to 2,000 characters; `stopped_package` is the code of the package that was active |
| `changed_since_stop` | boolean | the content changed while a package was stopped, so "Pakai lagi" leaves the package a draft |
| `missing_since` | timestamptz null | §4.2 |
| `usable` | boolean, generated, stored | §5.3 |
| `created_at`, `updated_at` | timestamptz | |

Indexes: `kind`; `(version_code, subject_code, phase)`; GIN on `version_codes`; `claimed_by_id`.

### 10.2 `data_reviews` (append-only)

| Column | Type | Notes |
|---|---|---|
| `id`, `unit_id` | bigint | FK `ON DELETE RESTRICT` |
| `round`, `fingerprint` | | what was seen |
| `party` | varchar(12) | `owner` or `validator` |
| `verdict` | varchar(20) | `approved`, `changes_requested`, `rejected`; `owner` only `approved` |
| `source` | varchar(8) | `console` or `file`; `file` only for `owner` |
| `staff_user_id` | bigint null | null exactly when `source = 'file'` |
| `decided_on` | date | Asia/Jakarta; from the file, its `reviewed_on` |
| `checklist` | jsonb null | `{version, items: {key: 'ok' \| 'na'}}`; required for a Validator's approval |
| `note` | text null | up to 2,000 characters |
| `created_at` | timestamptz | |

### 10.3 `data_review_remarks` (append-only)

`id`, `review_id` (FK), `position`, `part_key` varchar(200), `part_label` varchar(200), `reason` text (1 to 2,000), `proposed_text` text null (up to 5,000). At most 50 per review, checked in the validator. Remarks, notes and stop reasons are about reference data and must not name teachers or pupils; part b says so under the fields. They are kept with the data they belong to; if personal data was typed anyway, the database owner removes it on request. `part_key` must exist in the portion, or be `*` for "Seluruh bagian".

### 10.4 Rights and log

- Row-level security on all three, `staffPolicy`, `REVOKE ALL … FROM sigrak_app`, and rights for `sigrak_staff`: SELECT, INSERT, UPDATE on units; **only SELECT and INSERT** on reviews and remarks. The read-only staff role reads all three. Add them to `tests/rls_tables.ts`, `database/schema.ts` and `docs/final/data-model.md`.
- Requests use `staffReadTransaction` and `staffTransaction`; only the commands use the owner connection.
- `staff_activity_logs`: new subject `data_review` (rebuild the CHECK as `1766000000001` does; `ACTIVITY_SUBJECTS`, name query, tab, texts). Actions: `data_review.claim`, `.release`, `.approve`, `.request_changes`, `.reject`, `.owner_approve`, `.stop`, `.resume`, `.wait`, `.reopen`. `changes` holds the key, round and verdict, not the remark texts. Sync logs one line per run with counts.

## 11. Setting

New file `app/configuration/registry/data_review.ts`, one import line in `registry.ts`, texts in `resources/lang/id/setting_labels/data_review.json`.

| Key | Value | Default | Rules |
|---|---|---|---|
| `data_review.validator_approvals` | whole number, 1 to 5 | 1 | global only; no school approval; goes through the change flow (D-561) |

Label: "Jumlah persetujuan Tim Validasi". Help: "Banyaknya validator berbeda yang harus menyetujui satu bagian data sebelum tinjauannya selesai. Tinjauan yang sudah selesai tidak berubah."

## 12. Routes

`start/routes/data_review.ts`, admin host, staff guard, names `admin.data_review.*`.

| Method and path | Name | Needs |
|---|---|---|
| GET `/tinjauan-data` | `index` | view |
| GET `/tinjauan-data/{unit}` | `show` | view |
| POST `/tinjauan-data/{unit}/mulai` | `claim` | decide |
| POST `/tinjauan-data/{unit}/lepas` | `release` | the holder, or release |
| POST `/tinjauan-data/{unit}/putuskan` | `decide` | decide, and the holder |
| POST `/tinjauan-data/{unit}/setujui-pemilik` | `owner_approve` | owner role |
| POST `/tinjauan-data/{unit}/hentikan` | `stop` | owner role |
| POST `/tinjauan-data/{unit}/pakai-lagi` | `resume` | owner role |
| POST `/tinjauan-data/{unit}/tunggu-perbaikan` | `wait` | owner role |
| POST `/tinjauan-data/{unit}/buka-lagi` | `reopen` | owner role |

- In part a both GETs answer with JSON that has exactly the props of §15; part b swaps in `inertia.render`. The POSTs redirect back with a flash, like the curriculum console.
- Index filters: `jenis`, `jenjang`, `mapel`, `status`, `milik-saya`, `cari`, `halaman`; 25 per page.
- `putuskan`, `setujui-pemilik` send the `round` and `fingerprint` the page showed.

## 13. Concurrency and refusals

Every change locks the portion row (`FOR UPDATE`), checks again inside the transaction, and writes the change and its log together. Publishing locks the version first, then its portions; rollback uses the same order.

| Reason | When | Text |
|---|---|---|
| `held_by_other` | someone else holds it | Bagian ini sedang ditinjau {name}. |
| `not_holder` | deciding without the hold | Tekan Mulai tinjau sebelum memutuskan. |
| `content_changed` | round or fingerprint is not the current one | Data ini berubah sejak Anda membukanya. Muat ulang halaman dan periksa lagi. |
| `out_of_sync` | the file on disk differs from the stored fingerprint | Data ini sedang diperbarui. Coba lagi beberapa menit lagi. |
| `own_data` | §6 | Anda ikut menyiapkan data ini. Minta orang lain meninjaunya. |
| `checklist_incomplete` | an item is missing or "Tidak berlaku" is not allowed | Lengkapi daftar periksa sebelum menyetujui. |
| `remarks_required` | fix or rejection without a remark | Tulis minimal satu catatan pada bagian yang bermasalah. |
| `other_party` | the person already gave the other party's verdict in this round | Anda sudah memutuskan bagian ini dalam peran lain. |
| `already_approved` | Pemilik approves twice in a round | Bagian ini sudah disetujui Pemilik. |
| `cannot_stop` | a level profile, or already stopped | Pemakaian bagian ini tidak bisa dihentikan. |
| `not_stopped` | "Pakai lagi" without a stop | Pemakaian bagian ini tidak sedang dihentikan. |
| `package_conflict` | another active package covers it | Paket lain sudah berlaku untuk wilayah dan tahun ajaran ini. |
| `not_approved` | "Pakai lagi" on a stopped package whose current content nobody approved | Isi terbaru bagian ini belum disetujui. Setujui dulu, lalu pakai lagi. |
| `missing` | the portion is no longer in the files | Data ini sudah tidak ada di berkas sumber. |

## 14. Edge cases

1. **Two Validators press Mulai tinjau together:** one gets it; the other sees `held_by_other`.
2. **A deploy changes the portion during a review:** the hold ends; the decision is refused with `content_changed`, and part b keeps the typed text on screen.
3. **Two approvals needed, same person twice:** the latest verdict per person counts, so it stays one approval.
4. **One approves, another asks for a fix:** Perlu perbaikan, until that person approves after all, Pemilik reopens, or the content changes.
5. **Rejection of data that is not in use:** state Ditolak, no urgent item; it is unusable anyway unless Pemilik approves it.
6. **Rejection withdrawn:** the same Validator takes the portion again and decides anew; the urgent item closes.
7. **A Validator's account becomes inactive:** their verdicts still count; their hold no longer blocks.
8. **A Validator loses the role:** same as 7.
9. **Pemilik also holds the Validator role:** acts only as Pemilik.
10. **Only `status`, `review` or formatting changed:** the fingerprint is the same. When `review` becomes approved with a newer date, Pemilik's approval is added to the current round.
11. **A structure or MI allocation file changes for one subject:** only that subject's portions in those phases reopen, plus the file portion of a structure file.
12. **A topic moves to another phase:** both portions change.
13. **A subject gets its first topics in a phase:** a new portion.
14. **The last approved portion of an active version reopens:** the version stays active; nothing of it is usable until an approval.
15. **The level profile points to another version:** portions follow the version; `subjectUsage` follows the profile.
16. **Proposed text with HTML or a formula:** stored and shown as plain text.
17. **Names:** the console shows staff names; every other output shows only `Tim Validasi SIGRAK` or `Pemilik SIGRAK` with the date.

## 15. Page needs (part b)

Starts after RS-91 part b2 is in `main` (both change `inertia/lib/navigation.ts`). New menu item **Tinjauan data** in the console, for `data_review.view`.

**List `/tinjauan-data`.** Tabs: Menunggu tinjauan, Perlu perbaikan, Ditolak, Selesai, Semua. Filters of §12. A row has: title, kind, level, Pemilik's state and date, Tim Validasi's state, holder, waiting since, a "Dihentikan" mark. The Validator's own scope is grouped first under "Bagian Anda".
Props: `units[]`, `counts` per tab, `filters`, `pagination`, `can`.

**Detail `/tinjauan-data/{unit}`.** Header with both approvals; contents per part, grouped by grade and semester for curriculum (the largest portion is about 100 KB, so it loads as a deferred prop); per part a "Beri catatan" action; the checklist; the decision; the history per round with remarks and proposed text next to the current text.
Props: `unit`, `parts[]` (`key`, `label`, `kind`, `content`), `knownIssues[]`, `checklist[]` (`key`, `naAllowed`), `reviews[]`, `versions[]` (code, status), `needed`, `can`, `blocked[]`.

**Dialogs:** Setuju, Minta perbaikan, Tolak, Setujui sebagai Pemilik, Hentikan pemakaian, Pakai lagi, Tunggu perbaikan, Lepas tinjauan, Buka lagi tinjauan.

| State | Shown |
|---|---|
| Loading | skeleton of the list or contents |
| Empty list | "Tidak ada data yang menunggu tinjauan." With filters: "Tidak ada data yang cocok." and "Hapus filter" |
| Not held | "Mulai tinjau"; the form is hidden |
| Held by you | form, "Selesai tanpa keputusan" |
| Held by another | their name and time; "Lepas tinjauan" for Pemilik and Admin |
| Own data | reason instead of the button |
| Content changed or out of sync | message, "Muat ulang"; typed text stays |
| Stopped | banner with date and reason; "Pakai lagi" for Pemilik |
| Missing | banner; read only |
| Read only | contents and history without actions |
| No access | the console's normal 403 page |

The curriculum version page gets a "Bagian yang disetujui" block ({count} dari {total}, link to the filtered list) and loses the sign-off dialog. All pages work from 360 px, with keyboard and screen reader: states are text, not colour only.

## 16. Work for part a, and follow-ups

**Part a, inside the session's files:** the migrations, models, `app/curriculum/data_review/`, the changes in `app/curriculum/console/review.ts` and its controller, `commands/data_review_sync.ts`, the `curriculum:import` command, `app/staff/` (abilities, powers, activity), the setting, routes, texts and tests.

**Outside the session's list, with the owner's go-ahead:** `adonisrc.ts`, `taxonomy` added to the `docs/data` pattern (§4.2).

**Follow-ups:**

1. RS-150, calendar and catalog activation (`app/calendar`, `app/layers`): the Validator no longer activates calendars (D-701); refuse a package whose portion is not approved (a stopped one is already refused since RS-62); `calendar:import` must not put corrected items into an active package before they are approved (D-703). Until then importing works as now.
2. RS-151, documents that still describe the version sign-off (§17), the feature inventory, the owner's handbook and the data model PDF.
3. RS-152, what no portion covers or no feature asks yet: muatan lokal rows and other rules in the MI and MTs allocation files (`data-review:sync` lists them on every run); features that read taxonomy, regulations or catalogs from files ask `fileUsage`. Until then "Hentikan pemakaian" on those kinds only records Pemilik's decision, and the dialog must say so.
4. P5-04: use `subjectUsage` on teacher pages, and add the app role's column right (§8).
5. Importers for SMP and MTs; their approved portions then come into use without a new review, as long as the content is the same.

## 17. Conflicts and answered points

**Existing decisions that read differently now** (RS-151 updates their text):

- **D-317** and `docs/drafts/internal-roles.md` §2 say a version is never published without a version sign-off. D-703 changes this to at least one approved portion.
- **D-364** puts the `curated` status per subject in the file. The console state per subject and phase now decides; the file block only brings in Pemilik's approval.

**Answered by the owner (2026-12-26):**

| ID | Question | Answer |
|---|---|---|
| O-1 | The Validator's `layers.approve` also activates calendars | Only calendar activation is taken away, in follow-up 1; area proposals stay (D-701) |
| O-2 | Review the TKA frameworks and the region list too? | Not for now (D-700) |
| O-3 | Corrected data in use waits until the new content is approved | Yes (D-703). No effect before P5-04 |

**Not verified:** nothing was run against a database. The `database` role checks how the schema generator handles a generated column.

## 18. Acceptance tests

**Portions and sync**

1. A first sync creates one portion per subject and phase in the `sigrak-*.json` files and one per file of §3.2; none for `tka/`, `regions/`, `crosswalk-legacy`.
2. A second sync changes no row and adds no review.
3. Changing one topic of MTK Fase A starts a new round only for that portion.
4. Changing the MI JP of Matematika in grade 1 reopens `curriculum:SIGRAK-SD-2026-R1:MTK:A` and no MI portion.
5. Reordering keys, reformatting, or changing `status`, `review`, `curation`, `verify_by` changes no fingerprint. Changing a taxonomy node's `status` does.
6. A changed file that is not imported yet is skipped and reported; after the import its portions update.
7. A removed file sets `missing_since`; the portion and its history stay, and it is not usable.
8. A missing data directory makes the command fail.
9. The production build contains every file of §3 (after the `adonisrc.ts` change).
10. SMP and MTs portions exist and can be decided, while `subjectUsage` returns `version_not_active`.

**Pemilik's approval from files**

11. SD and MI portions start with Pemilik's approval on the file's date, source `file`, without a person; all still wait for Tim Validasi.
12. A `pending` block that names `Pemilik SIGRAK` gives no approval. A block that names `Tim Validasi SIGRAK` gives none and is reported.
13. Changed content with an unchanged or same-day `reviewed_on` waits; with a later date it is approved by Pemilik.

**Review**

14. A Validator takes a portion, answers the full checklist and approves: `Disetujui`, `usable`, and the log has the person's name.
15. Setuju is refused when one item is missing, and when "Tidak berlaku" is used on a portion that has CP.
16. Minta perbaikan and Tolak are refused without a remark, with an unknown part, with more than 50 remarks, or over the length limits.
17. Minta perbaikan on an approved portion leaves it usable; so does Tolak.
18. Of two simultaneous claims exactly one succeeds.
19. Deciding without the hold is refused. Admin releases a hold, and then the former holder cannot decide.
20. A hold by an inactive account can be taken over.
21. Deciding with an old round or fingerprint is refused and saves nothing.
22. A person in `prepared_by_ids` cannot decide or approve. An importer is there for the portions their import created or changed, and keeps their approvals of the others (D-706).
23. A Validator with scope Bahasa Inggris SD can decide on Fikih MI; their own portions come first in the list.
24. With the setting at 2: one approval gives "Disetujui 1 dari 2" and `usable = false`; the same person again changes nothing; a second person completes it. Raising it to 3 leaves the finished portion approved.
25. Pemilik cannot use `putuskan`, also with a second Validator role. Admin cannot use `setujui-pemilik`, also when every matrix cell is on.
26. A new round keeps earlier reviews readable and does not count them.

**Rejection and stopping**

27. Rejecting data in use sets the urgent item for Pemilik; rejecting data not in use does not.
28. "Tunggu perbaikan" closes the item, and the portion stays usable and `Ditolak`.
29. "Hentikan pemakaian" needs a reason and makes only that portion unusable. It survives new content and a new approval; "Pakai lagi" ends it.
30. Stopping an active calendar sets its package to `draft`; "Pakai lagi" makes it active when the content did not change since the stop, and leaves it a draft when it did. A package that was a draft stays a draft.
31. Stopping a level profile is refused.
32. "Buka lagi tinjauan" clears Tim Validasi's verdicts and keeps Pemilik's approval.

**Versions**

33. A draft with no approved portion cannot be published (`nothing_approved`); with one it can, and the other portions return `not_approved`.
34. A CP version can be published when a portion that uses it is approved.
35. `POST /kurikulum/{version}/sahkan` changes nothing and shows `use_data_review`.
36. Rollback puts the version in draft and starts a new round for its portions; another sync does not approve them again; `curriculum:publish-imported` reports `rolled_back`.
37. A `signed_off` version from before this change can be published or withdrawn.
38. The version list and version page still render with the current `inertia/` code, and typecheck passes without a change there.
39. After a fresh import, `curriculum:publish-imported` and sync, SD Matematika grade 1 is usable for an SD **and** an MI school. MI Fikih is usable too.

**Rights**

40. The app role cannot read or write the three tables. The staff role cannot update or delete reviews and remarks.
41. Each route answers 403 without its ability, and guests go to the login page. Every role is tested against §6.
42. The matrix shows the three new cells; granting `data_review.decide` to Admin works, and Pemilik's cell stays off.
43. Every action of §10.4 writes one log row in the same transaction, without remark texts.
44. No output outside the console contains a staff name.
