# RS-21 — Regions down to villages for all of Indonesia, postal codes

- **Phase:** R side task
- **Status:** done
- **Owner:** rs/rs-21-regions-villages
- **Depends on:** D-492 (owner, 2026-11-29), D-490, RS-20 (same `docs/data/wilayah/` copy)
- **Can run in parallel with:** RS-20 (it adds `docs/data/boundaries/`, `scripts/data/boundaries/`, the boundaries workflow; do not touch those), R3-13 / PR #35

## Goal

The `regions` table gets a village (desa/kelurahan) level, and the importer goes down to villages. Import all of Indonesia from SIGRAK's copy of Fondasi's `wilayah` set (38 provinces, 514 regencies, 7,285 districts, 83,762 villages; version 2026-02-13, MIT), and copy Fondasi's `kodepos` set (postal code per village) as SIGRAK's own copy. Maps stay Jawa Tengah only for now (RS-14).

## Read first

- `CLAUDE.md`, `docs/agent/CONTEXT.md`, D-169, D-170, D-466, D-490, D-492 in `docs/agent/DECISIONS.md` (D-490 and D-492 may still be on open branches: SIGRAK keeps its own copies of Fondasi material and may adapt them)
- `docs/data/regions/README.md`, `jawa-tengah.json`; `app/regions/*`, the regions migrations, seeders and commands; the school directory (`app/regions/school_directory.ts`), layer and approval code that reads region levels (`app/layers/`), tests under `tests/functional/regions/`
- Fondasi read-only clone `/home/user/arumiforge/fondasi` (fe88569): `data/wilayah/`, `data/kodepos/`, `docs/data.md`, F-013 (identity fields) in `docs/decisions.md`

## Work

1. **Copies (D-490):** `docs/data/wilayah/` = Fondasi `data/wilayah/` unchanged (`wilayah.json.gz`, `manifest.json`, `SHA256SUMS`, `LICENSE.txt`) — RS-20 adds the same files byte for byte, so copy them unchanged to keep the merge clean; `docs/data/kodepos/` = Fondasi `data/kodepos/` unchanged. Add a README to each (source, version, licence, verify with `sha256sum -c`, "SIGRAK's own copy; SIGRAK changes: none").
2. **Schema:** a forward-only migration in block `17647210xxxxx` that adds `village` to the region levels and whatever columns a village needs: `village_kind` (`desa` | `kelurahan`, from the code: the first digit of the last part, 1 = kelurahan, 2 = desa; check this against Fondasi's docs before relying on it) and `postal_code` (5-digit text, nullable). Keep the existing parent chain (`parent_id`) and the Kemendagri code format (`xx.xx.xx.xxxx`). Indexes for lookups by code, by parent and by name (prefix search for pickers). RLS: regions are public reference data; keep current grants.
3. **Importer:** extend the region import so it reads the national copy down to villages (one command, idempotent, keyed on the data set version; batched upserts so 92k rows import in seconds; refuses a code that does not fit its level or parent). SIGRAK's own `docs/data/regions/jawa-tengah.json` stays the source of SIGRAK-specific fields (for example `dapodik_code`, names SIGRAK corrected) and is applied on top; report any code it has that the national list lacks. Postal codes come from `docs/data/kodepos/` into `regions.postal_code`.
4. **Callers:** check every place that assumes the deepest level is kecamatan (`LEVELS`, region pickers, school directory NPSN → region, layer resolver and area approvals D-466/D-486, the Wilayah console pages) and make them handle villages without changing behaviour above village level. Area scopes for staff stay at province/regency/district unless the code already allows deeper.
5. **Build and deploy:** the production build carries the copies the importer reads (`metaFiles` like R1-11 did for `docs/data`), and the deploy `curriculum`-style step or the seeder runs the region import (match how regions are imported today; document it in `docs/server/compose-and-processes.md` in Indonesian if the deploy steps change).
6. **Tests:** importer (levels, parents, village kind, postal code, idempotence, SIGRAK overrides), a lookup by village code, a school directory case with a village, the layer/approval tests still pass. Keep test imports small (a fixture slice), plus one test that the full copy parses and its counts equal the manifest.

## Done when

- [x] `regions` has 91,599 rows after a full import (38 + 514 + 7,285 + 83,762), every village with a parent district and a postal code; second import changes nothing
- [x] Import time on this machine recorded; DB size of `regions` recorded
- [x] lint, both typechecks, prettier, `pnpm test`, `node ace build` pass

## Result

Done on `rs/rs-21-regions-villages` (2026-11-29).

**Copies.** `docs/data/wilayah/` and `docs/data/kodepos/` are Fondasi `data/wilayah/` and `data/kodepos/` at fe88569, byte for byte (`sha256sum -c SHA256SUMS` passes), plus a `README.md` each (source, version, licence, verify, "SIGRAK changes: none"). Licences in `THIRD_PARTY_NOTICES.md`; `docs/drafts/fondasi-uptake.md` row updated (RS-20 may touch the same row: keep either wording).

**Schema** (`1764721000001_add_village_level_to_regions`, forward-only): level `village` (code `xx.xx.xx.xxxx`, parent a district, same trigger one level deeper); `village_kind` (`desa`/`kelurahan`, villages only) and `postal_code` (5 digits, villages only) with check constraints; the unique active name index now skips villages (16 districts have a desa and a kelurahan, or two desa, with one name); new indexes `regions_name_prefix_index` (`lower(name) text_pattern_ops`) and `regions_parent_level_index`; code lookup uses the existing unique index. `region_imports` records each import (key = versions + SHA-256 of both sets and of SIGRAK's lists, counts). `school_directory_entries.village_id`. Grants unchanged: the app role reads, the owner writes (also for `region_imports`).

**Village kind.** Fondasi's docs do not state the rule; checked against the data: last part starts with `1` (8,496, kelurahan), `2` (75,252, desa) or `3` (14, all "Desa Adat …" in Papua, stored as `desa`). Rule per Permendagri 72/2019.

**Importer.** `node ace regions:import [--force]` (`app/regions/national_import.ts`): checks the manifest SHA-256 (kodepos: `SHA256SUMS`), code format per level, parent present, no duplicates, regency "Kabupaten …"/"Kota …", village digit, counts equal the manifest, postal codes 5 digits and only on villages; one owner transaction; upserts level by level in batches of 5,000 (`jsonb_to_recordset`), writing a row only when a field differs; never touches `status`; keeps an existing Dapodik code when the lists give none. SIGRAK's `docs/data/regions/jawa-tengah.json` is applied on top (names, Dapodik codes, regency kind win; codes the national list lacks are added and reported; renamed names reported). Same files as the last import → skipped. Rows not in the national list are left alone and counted. Region list files may now hold village nodes (nothing deeper).

**Full import (this container, 4 vCPU, local PostgreSQL 19, empty `regions`):** 91,599 rows (38 + 514 + 7,285 + 83,762), every village with a parent district and a postal code (83,762/83,762); 2.1 s import, 3.0 s for the whole command. Second run: skipped ("already imported"). `--force`: 0 added, 0 updated, 91,599 unchanged, 1.3 s. Jawa Tengah list: no code missing from the national list, no name differs. Table size of `regions`: 24 MB total (11 MB heap, 13 MB indexes).

**School directory.** Villages matched by name inside their kecamatan (`regionNameKey`; a name two villages of one kecamatan share stays unmatched). Repository files: 2,133 of 2,167 schools matched; 34 not (Kudus: Getasrabi ×10; Jepara: Bendanpete ×3; Pati: Koryokalangan, Klakah Kasian, Sukobubuk, Metaraman, Margotuhu Kidul, Pucakwangi, Tajungsari: 21), names not in the national list for that kecamatan. The NPSN lookup returns `villageRegion` and `postalCode`; Direktori sekolah shows "Desa/kelurahan" as a region label (or "… (belum cocok dengan daftar wilayah)"), a "Kode pos" row, and "Desa/kelurahan belum cocok" per regency. `school-directory:import` warns with the unmatched count.

**Callers changed.**
- `app/models/region.ts`: `RegionLevel` + `village`, `VillageKind`, `kind` gives `desa`/`kelurahan`; `resources/lang/id/regions.json` `kinds.desa`/`kinds.kelurahan`; `inertia/components/regions/region_nav.tsx` type.
- `app/regions/region_list.ts`: `REGION_LEVELS`, `REGION_CODE_PATTERNS`, `villageKindOf`; `seedRegionList` handles villages. `region_files.ts`: village depth, `nationalImportOptions()`.
- `app/regions/region_lookup.ts` (new): `RegionLookup.byCode(code)` with ancestors and postal code; `RegionLookup.search(parentId, prefix)` for pickers.
- Area layers stay province/regency/district: area proposals region list (`area_proposals_controller.ts`) and `proposals.ts` `regionOf` exclude villages (a village id is "not found"); approvals (D-466/D-486) unchanged. Staff scopes: scope picker search and `cleanScope` keep province/regency/district only. Announcement targets already filtered levels.
- `app/calendar/data_files.ts`: region calendar regency matched with its kind (`parseRegencyName`), since the national list has Kabupaten and Kota Semarang/Magelang/Pekalongan/Tegal under one province.
- Seeder `region_seeder.ts` runs the national import; `bin/role` `curriculum` runs `regions:import` before the curriculum steps; `deploy/server/deploy.sh` comments/message; `docs/server/compose-and-processes.md` (Indonesian) step 5; `adonisrc.ts` `metaFiles` carries `docs/data/{wilayah,kodepos}` (checked in `build/`, and `node ace.js regions:import` runs from the build).

**Tests:** full suite 599 passed; lint, both typechecks, prettier and `node ace build` pass. `tests/functional/regions/national_import.spec.ts` (full copy parses and equals the manifest; slice import: levels, parents, kinds, postal codes, skip and `--force` unchanged; SIGRAK overrides, renames, missing codes, Dapodik code kept; refusals; lookup by village code and prefix search; directory with a village; staff scope drops a village), unit test for village nodes in region lists. Fixture slices from the real copy (Kudus, or Pati/Kudus/Jepara, about 900 rows).

**Open questions / proposals.**
1. Pickers that list every region above village now get the whole country (area proposals page: about 7,800 rows as one prop). Proposal: a search or a province filter there, like the staff scope picker.
2. `ILIKE '%…%'` searches (staff scope, announcement targets) scan `regions` (92k rows, a few ms); `pg_trgm` would index them if it grows. Not needed now.
3. Schools keep kecamatan as the deepest place (`schools.district_id`); a `schools.village_id` (with the "Perubahan wilayah" queue comparing it) is a follow-up if school addresses need the village.
4. The 34 unmatched directory village names above: owner/Tim Validasi check (spelling in Dapodik vs Kepmendagri).
5. Desa adat (code `3…`, 14 in Papua) are stored as `desa`; a third kind is possible if ever needed.
