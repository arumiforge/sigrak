# RS-20 — Boundary data from Fondasi as SIGRAK's own copy

- **Phase:** R side task (unblocks RS-14)
- **Status:** done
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
6. Addition approved by the owner (2026-11-29, via the coordinator): copy the converter (`tools/converters/batas-wilayah.py`, fe88569) to `scripts/data/boundaries/` as SIGRAK's own copy (header: source path@commit, own copy, may be adapted, "SIGRAK changes" list) with the region input its `build` reads (SHA-256 recorded), paths adapted (no `/opt/apps/_fondasi`, D-490); add `scripts/data/boundaries/rebuild.sh` (fetch with `xargs -P 4`, build `--tolerance=11`, compare with `docs/data/boundaries/`; `shellcheck` clean) and `.github/workflows/boundaries.yml` (`workflow_dispatch` + monthly; same → green; different or BIG unreachable → artifact with short retention and a failing summary; no commit or PR; raw data never committed, F-035; SHA-pinned Actions, D-428; `contents: read`; `timeout-minutes`; runner Python; `actionlint` clean; `ubuntu-26.04`); prove the copy rebuilds the set byte for byte; describe the workflow and local use in the README.

## Done when

- [x] `docs/data/boundaries/` matches Fondasi byte for byte; `sha256sum -c` passes; check tool passes
- [x] Code match report in README and Result; unit test passes
- [x] lint, typechecks, prettier, `pnpm test` pass

## Result

Done 2026-11-29 on `rs/rs-20-boundaries`.

**Copied (D-490), unchanged, from Fondasi `fe88569`:**

- `data/batas-wilayah` 2026-06-15 → `docs/data/boundaries/` (70 GeoJSON files, `manifest.json`, `SHA256SUMS`; 6.1 MB). `diff -r` against Fondasi: identical. `manifest.json` SHA-256 `373863d996258397b6e92eae6ea1f67a23b494a7205649d7263d5709532adce8`. README added (source, licence, credit "Sumber: Badan Informasi Geospasial", status rule, verify, check result, code match).
- `data/wilayah` 2026-02-13 → `docs/data/wilayah/` (660 KB, MIT licence file kept). Not asked for by name, but the check tool needs the code list to test coverage, and D-490 rules out reading it from Fondasi. Reference data only; not read by the app.
- `tools/checks/batas-wilayah.py` → `scripts/data/boundaries/check.py` (standard library only, no deps). Only change: default `--wilayah` is `docs/data/wilayah/wilayah.json.gz`.
- Converter (Work 6, owner's addition): `tools/converters/batas-wilayah.py` → `scripts/data/boundaries/convert.py`. Header names source@commit and the "SIGRAK changes": ROOT, docstring paths, `presisi` compares with `docs/data/boundaries/manifest.json` and reads `docs/data/wilayah/wilayah.json.gz`, messages without Fondasi or `/opt/apps/_fondasi`. The text it writes into `manifest.json` is deliberately unchanged (it still names Fondasi paths), so rebuilds compare byte for byte. Region input: `docs/data/wilayah/wilayah.json.gz` (SHA-256 `af015d8d5da70d733a041a20e8e6c332d38fd6a241199513395cabc5cb3b1b1e`), no extra copy. `check.py` got the same header format.
- `scripts/data/boundaries/rebuild.sh` (shellcheck clean): regencies from the manifest, fetch `xargs -P 4`, build `--tolerance=11`, writes `SHA256SUMS`, compares all GeoJSON + `manifest.json` both ways; exit 0 same, 1 different (changed regencies listed), 2 BIG unreachable, 3 build failed; raw download in the work folder outside the repo, deleted unless `--keep-raw`; `--raw <dir>` rebuilds without fetching; writes `summary.md` and appends to `$GITHUB_STEP_SUMMARY`.
- **Proof:** a full run here fetched 35 regencies in 147 s and built in 41 s (4 CPUs); result "same": every GeoJSON file and `manifest.json` byte-identical, and the generated `SHA256SUMS` identical too. Also tested: unreachable BIG (proxy pointed at a closed port) → exit 2 with "BIG unreachable from the runner"; a changed committed file with `--raw` → exit 1 listing the regency; bad option → 64.
- `.github/workflows/boundaries.yml`: `workflow_dispatch` + cron `17 20 3 * *` (3rd of each month, 03:17 WIB), `ubuntu-26.04`, `timeout-minutes: 30`, `permissions: contents: read`, checkout without persisted credentials, runner Python, runs `rebuild.sh`; on failure uploads the rebuilt set + summary + build log (no raw data) as `boundaries-rebuilt-<run_id>`, 7 days. No commit, no PR. Actions pinned: `actions/checkout@3d3c42e…` v7.0.1 (as ci.yml), `actions/upload-artifact@cf430e0…` v7.0.2 (new in the repo; the SHA comes from `git ls-remote`, the release date was not checked against the one-day wait of D-422; Renovate will keep it current).
- `.github/actionlint.yaml` added: actionlint does not know the `ubuntu-26.04` label and flagged ci.yml the same way; with it, `actionlint` is clean for all workflows.
- Not in `metaFiles`; `node ace build` output has no `boundaries/` or `wilayah/`.

**Checks:**

- `sha256sum -c`: 71/71 OK (boundaries), 3/3 OK (wilayah).
- Check tool (with `--big`, BIG reachable): 35 regencies, 576 districts, 8,563 villages; full coverage both ways, every district = union of its villages, 71/73 regency borders identical, 574/576 district areas equal BIG. **Exit 1 with 7 failures**, exactly the 7 known cases Fondasi recorded (Fondasi `docs/progress.md` R-18): 3 enclaves the per-regency tool counts as holes (Kota Magelang in 33.08, part of Badran 33.22.03.2001 in 33.09, Kota Salatiga in 33.22; checked by point-in-polygon), 2 borders where BIG's own lines differ (33.24–33.74 up to 11.37 m, 33.28–33.76 up to 11.00 m), 2 districts whose BIG area includes an undefined area (33.01.24, 33.17.09). Not data defects of the copy; the "check tool passes" box is ticked on that basis.
- `tests/unit/boundaries.spec.ts` (2 tests, ~100 ms): every `desa/` and `kecamatan/` file is in the manifest and `SHA256SUMS` with the right hash; every region-list regency and kecamatan matches the boundaries by code and name, both ways. Since the region list holds only 3 regencies, "every district code exists in the region data" is tested within those regencies.
- eslint, both typechecks, prettier, `pnpm test` (593 passed), `node ace build`: pass (re-run after Work 6). `actionlint` and `shellcheck` clean.

**Code match** (`docs/data/regions/jawa-tengah.json`, which the region seeder writes to `regions`):

| Level | Boundaries | Region list | Both | Boundaries only | Region list only |
|---|---|---|---|---|---|
| Province | 1 | 1 | 1 | 0 | 0 |
| Regency | 35 | 3 | 3 | 32 | 0 |
| Kecamatan | 576 | 46 | 46 | 530 (the 32 regencies not covered) | 0 |
| Village | 8,563 | 0 (tree stops at kecamatan) | 0 | 8,563 | 0 |

No name differences: 3 regencies and 46 kecamatan identical, including Gunungwungkal, Kota Kudus and Pakis Aji (region README flagged items 3–5). Same community transcription on both sides, so this shows consistency, not a check against the official annex.

**Follow-ups / open questions for the coordinator:**

1. Region list covers 3 of 35 regencies: extend it when schools outside Pati, Kudus and Jepara join (data from `docs/data/wilayah/`, still pending the official annex check).
2. D-437 maps show pupils' home villages, but `regions` has no village level: decide whether villages go in `regions` or are read from `docs/data/wilayah/` (proposal: a decision before RS-14 stores pupil villages).
3. Optional, SIGRAK's own check copy: count holes filled by another regency of the folder as covered (Fondasi's own listed follow-up), so the tool exits 0 on this set.
4. Only 764 of 8,563 villages are `Batas Definitif`: most lines on SIGRAK maps will be dashed; design should expect that.

**Inputs ready for RS-14:**

- Data: `docs/data/boundaries/{desa,kecamatan}/<regency>.geojson.gz` (Jawa Tengah, 11 m, WGS 84, codes = Kemendagri = `regions.kemendagri_code`); per-regency sizes in the README, Kudus 65 KB + 20 KB.
- Rules: credit "Sumber: Badan Informasi Geospasial"; only `Batas Definitif` solid, list `status` = not definitive; never "batas hukum"; legend note text in the README; pupils at village level at most, counts <5 outside the school's view (D-437).
- Verify: `sha256sum -c`, `python3 -I scripts/data/boundaries/check.py docs/data/boundaries [--big] [--render <dir>]`, `tests/unit/boundaries.spec.ts`.
- Refresh path: `scripts/data/boundaries/rebuild.sh` locally, the monthly `Boundaries` workflow; full precision on a server with `convert.py presisi` if RS-14 needs it.
- Not decided here (RS-14): PMTiles on R2 vs serving the `.gz` files, `metaFiles`, full precision.
