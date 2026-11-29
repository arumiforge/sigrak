# RS-21 — Regions down to villages for all of Indonesia, postal codes

- **Phase:** R side task
- **Status:** in-progress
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

- [ ] `regions` has 91,599 rows after a full import (38 + 514 + 7,285 + 83,762), every village with a parent district and a postal code; second import changes nothing
- [ ] Import time on this machine recorded; DB size of `regions` recorded
- [ ] lint, both typechecks, prettier, `pnpm test`, `node ace build` pass

## Result

Filled in by the agent on finish.
