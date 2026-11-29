# RS-20 — Boundary data from Fondasi as SIGRAK's own copy

- **Phase:** R side task (unblocks RS-14)
- **Status:** in-progress
- **Owner:** rs/rs-20-boundaries
- **Depends on:** D-437, D-490, Fondasi F-035
- **Can run in parallel with:** R3-13 (different files; do not touch `CLAUDE.md`, `.claude/skills/`, `docs/fondasi/`, `deploy/server/`)

## Goal

Copy Fondasi's `batas-wilayah` data set (version 2026-06-15, BIG Basis Data Batas Wilayah Administrasi Edisi Juni 2026, all 35 regencies of Jawa Tengah, village and district GeoJSON simplified to about 11 m) into SIGRAK as its own copy (D-490), check it against SIGRAK's region codes, and record it, so the maps spike RS-14 (D-437) can start.

## Read first

- `CLAUDE.md`, `docs/agent/CONTEXT.md`, D-401, D-437, D-490 in `docs/agent/DECISIONS.md`
- `docs/data/regions/README.md` and `jawa-tengah.json`, the regions importer under `app/regions/` and `commands/`
- `docs/drafts/fondasi-uptake.md`, `docs/agent/fondasi-check.md`
- Fondasi read-only clone `/home/user/arumiforge/fondasi` (commit fe88569): `data/batas-wilayah/` (manifest, `SHA256SUMS`, `desa/`, `kecamatan/`), `docs/data.md` "Using boundaries in apps", F-035 in `docs/decisions.md`, `tools/checks/batas-wilayah.py`, `tools/converters/batas-wilayah.py`, `sources/batas-wilayah/SOURCE.txt`

## Work

1. Copy `data/batas-wilayah/` to `docs/data/boundaries/` unchanged (files, `manifest.json`, `SHA256SUMS`); add `docs/data/boundaries/README.md` (English): source, version, licence and the mandatory credit "Sumber: Badan Informasi Geospasial", boundary status rule (only "Batas Definitif" drawn solid; never presented as a legal boundary, UU 4/2011 Pasal 16 ayat (2)), the Fondasi set and commit it was copied from, how to verify (`sha256sum -c`). Copy the check tool (`tools/checks/batas-wilayah.py`) to `scripts/data/boundaries/` as SIGRAK's own copy (Python only where needed, pinned deps if any, CONTEXT "Python" rule); copy the converter too only if it is needed to build full precision on a server, else note in the README where to get it.
2. Check the copy: `sha256sum -c` passes; run the check tool on `docs/data/boundaries/`; match every village and district code against `docs/data/regions/jawa-tengah.json` (and the `regions` table codes the importer writes). Record counts, codes in one set but not the other, and name differences in the README and the task Result. Do not edit region data here; list mismatches as follow-ups.
3. Add a small unit test that loads the manifest and asserts every `desa/` and `kecamatan/` file is listed in `SHA256SUMS` and every district code exists in the region data (fast, no network).
4. Record the uptake in `docs/drafts/fondasi-uptake.md` (set, version, SHA-256 of the manifest, date) and unblock RS-14 in its task notes by writing a short "Inputs ready" section into this task's Result for the coordinator (do not edit `PROGRESS.md`).
5. Size: keep the gzipped files as they are (about 6 MB); do not add them to the production build's `metaFiles` (the app does not serve them yet; RS-14 decides PMTiles on R2).

## Done when

- [ ] `docs/data/boundaries/` matches Fondasi byte for byte; `sha256sum -c` passes; check tool passes
- [ ] Code match report in README and Result; unit test passes
- [ ] lint, typechecks, prettier, `pnpm test` pass

## Result

Filled in by the agent on finish.
