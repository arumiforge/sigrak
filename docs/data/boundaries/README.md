# Village and district boundaries (Jawa Tengah)

Boundaries of every village (desa/kelurahan) and district (kecamatan) in the 35 regencies and cities of Jawa Tengah, for the maps of D-437 (spike RS-14). SIGRAK's own copy of Fondasi's `batas-wilayah` set (D-490, RS-20); nothing here needs the Fondasi repository. The app does not read or serve these files yet: they are not in the production build's `metaFiles`, maps get them as one PMTiles archive built by `scripts/data/boundaries/tiles.sh` and served from the public disk (RS-14 spike, `docs/drafts/maps-spike.md`).

## Source and copy

| | |
|---|---|
| Fondasi set | `data/batas-wilayah`, version `2026-06-15`, copied from Fondasi commit `fe88569` on 2026-11-29, unchanged |
| Source | Badan Informasi Geospasial (BIG), Basis Data Batas Wilayah Administrasi Edisi Juni 2026 (metadata date 2026-06-15), layer `BATAS_DESAKEL_AR` of `geoservices.big.go.id/rbi/rest/services/BATASWILAYAH` |
| Licence | Informasi Geospasial Dasar, open by law (UU 4/2011 Pasal 12 huruf e and Pasal 42), F-035 |
| Credit (mandatory) | **Sumber: Badan Informasi Geospasial**, wherever a map appears: map attribution, printouts, exported images |
| Precision | Simplified to about 11 m (Douglas-Peucker on shared arcs, neighbours kept together); 6 decimals; WGS 84, RFC 7946. `area_km2` comes from the full-precision polygon, so it is exact |
| Codes and names | Kemendagri codes and names of the `wilayah` set, which SIGRAK keeps in [`../wilayah/`](../wilayah/) |
| `manifest.json` SHA-256 | `373863d996258397b6e92eae6ea1f67a23b494a7205649d7263d5709532adce8` |

Every file except this README is byte for byte the Fondasi file.

## Files

- `desa/<regency>.geojson.gz`: one Feature per village: `code` (`33.19.02.1001`), `name`, `district` (`33.19.02`), `type` (`desa`/`kelurahan`), `status`, `basis` (regulation, or `null`), `area_km2`.
- `kecamatan/<regency>.geojson.gz`: one Feature per district, the union of its villages: `code`, `name`, `villages`, `area_km2`.
- `manifest.json`: version, source, procedure, fields, and per regency the counts, `undefined_areas` (lakes and other areas BIG leaves without a village) and the `content_sha256` of BIG's full-precision download.
- `SHA256SUMS`: the 70 GeoJSON files and `manifest.json`.
- The manifest's `procedure` and `source` text name Fondasi paths (`tools/converters/batas-wilayah.py`, `data/wilayah`); SIGRAK's converter writes the same text on purpose, so a rebuild compares byte for byte. In SIGRAK those are `scripts/data/boundaries/convert.py` and `docs/data/wilayah/`.

Size: 6.1 MB gzipped for the province; Kudus 65 KB (`desa/`) and 20 KB (`kecamatan/`). Serve the `.gz` files as they are (`Content-Encoding: gzip`, `application/geo+json`) and load one regency at a time, `kecamatan/` first.

## Showing boundaries (F-035, UU 4/2011 Pasal 16 ayat (2))

| `status` | Line | Meaning |
|---|---|---|
| `Batas Definitif` | solid | set by a signed regulation (`basis` names it) |
| `Hasil Kesepakatan` | dashed | agreed by the villages and checked by BIG, not yet in a regulation |
| `Batas Indikatif` | dashed | a working line |

- Only `Batas Definitif` is drawn solid. A `status` that is a list (parts of a village differ) counts as not definitive; a line shared by a definitive and a non-definitive village is dashed.
- Never present any line as a legal boundary, in labels, tooltips, exports or printed maps. Show a legend and a short note, for example: "Garis penuh: batas yang sudah ditetapkan. Garis putus-putus: batas sementara. Batas di peta ini hanya gambaran, bukan batas hukum."
- In this edition 764 of 8,563 villages are `Batas Definitif`, 3,664 `Hasil Kesepakatan` and 4,135 `Batas Indikatif`: most lines are dashed.
- A point-in-village result is a suggestion the user confirms; store the chosen village code, not a home location (D-437: pupils at village level at most).

## Verify

```bash
cd docs/data/boundaries && sha256sum -c SHA256SUMS && cd -
python3 -I scripts/data/boundaries/check.py docs/data/boundaries            # add --big to compare district areas with BIG (network)
```

`scripts/data/boundaries/check.py` is SIGRAK's copy of Fondasi `tools/checks/batas-wilayah.py` at `fe88569` (Python standard library only, no dependencies); it reads names from `docs/data/wilayah/wilayah.json.gz`. `--render <dir>` writes SVG review maps. `tests/unit/boundaries.spec.ts` checks the file list, the hashes and the kecamatan match below on every test run.

## Rebuild from BIG

SIGRAK keeps its own copy of the converter, `scripts/data/boundaries/convert.py` (Fondasi `tools/converters/batas-wilayah.py` at `fe88569`, paths adapted; header lists the changes; standard library only). Its region input is [`../wilayah/wilayah.json.gz`](../wilayah/) (SHA-256 `af015d8d5da70d733a041a20e8e6c332d38fd6a241199513395cabc5cb3b1b1e`).

`scripts/data/boundaries/rebuild.sh` reads the regency list from `manifest.json`, fetches every regency from BIG at full precision (`xargs -P 4`), builds with `--tolerance=11`, writes `SHA256SUMS`, and compares every GeoJSON file and `manifest.json` byte for byte with this folder. Exit 0 same, 1 different (lists the changed regencies), 2 BIG unreachable, 3 build failed. The raw download (65 MB for Jawa Tengah) goes to the work folder outside the repository and is deleted at the end; it is never committed (F-035).

```bash
scripts/data/boundaries/rebuild.sh                                   # temporary work folder, printed at the end
scripts/data/boundaries/rebuild.sh --work /tmp/boundaries --keep-raw # keep the download
scripts/data/boundaries/rebuild.sh --work /tmp/boundaries --raw /tmp/boundaries/raw   # rebuild without fetching
```

On 2026-11-29 a rebuild on 4 CPUs took about 3 minutes (fetch 147 s, build 41 s) and matched this folder byte for byte, `SHA256SUMS` included.

**Workflow** `.github/workflows/boundaries.yml` runs the same script once a month (3rd day, 03:17 WIB) and on demand (Actions → Boundaries → Run workflow). Same: green. Different or BIG unreachable: the run fails with the summary on the run page and uploads the rebuilt set (`boundaries-rebuilt-<run>`, kept 7 days, without the raw download). It never commits or opens a PR: a developer reviews the artifact, refreshes this folder in a PR (copy the rebuilt files, run the check tool and the tests, update this README and `docs/drafts/fondasi-uptake.md`), and tells the owner when the edition changed.

**Full precision** (only for decisions that depend on the exact line, such as automatic point tests within about 15 m of a boundary, clipping with other measured data, or prints beyond 1:25,000): `convert.py presisi <out_dir> <regency...>` on a server fetches BIG's full-precision polygons, refuses regencies whose content differs from the `content_sha256` in this manifest (unless `--accept-new`), and builds them with `SHA256SUMS`. Not used yet.

## Check result (2026-11-29)

- `sha256sum -c`: all 71 files OK.
- Check tool: 35 regencies, 576 districts, 8,563 villages. Every village and district of `wilayah` 33 has a polygon and no feature has a code outside it; every district is the union of its villages; 71 of 73 shared regency borders match point for point. With `--big`, 574 of 576 district areas equal BIG's `BATAS_KECAMATAN_AR` to 4 decimals (3 more differ by rounding only and pass).
- The tool reports 7 failures, the same 7 cases Fondasi recorded as known (Fondasi `docs/progress.md`, R-18); none needs a change here:
  - 3 "holes" that are enclaves of another regency of the set (the tool checks one regency at a time): Kota Magelang in 33.08, a part of Badran (33.22.03.2001, Kabupaten Semarang) in 33.09, Kota Salatiga in 33.22. Checked: the reported points lie in villages 33.71.02.1005 Kedungsari, 33.22.03.2001 Badran and 33.73.02.1006 Tingkir Tengah.
  - 2 borders where BIG's own lines of the two regencies do not coincide (under 1 m apart at full precision, simplified separately): 33.24 Kendal – 33.74 Kota Semarang (6 edges, up to 11.37 m), 33.28 Kabupaten Tegal – 33.76 Kota Tegal (4 edges, up to 11.00 m). Visible only when zoomed far in; small sliver gaps or overlaps at the 11 m scale.
  - 2 districts whose BIG area includes an undefined area (`--big` only): 33.01.24 Kampung Laut (126.8406 vs 126.9374 km²), 33.17.09 Kaliori (62.3013 vs 62.3065 km²).

## Match with SIGRAK's region codes

Compared with [`../regions/jawa-tengah.json`](../regions/jawa-tengah.json), which the region seeder writes to the `regions` table (province → regency → kecamatan, D-466).

| Level | Boundaries | Region list | In both | Only in boundaries | Only in region list |
|---|---|---|---|---|---|
| Province | `33` | `33` | 1 | 0 | 0 |
| Regency | 35 | 3 (33.18 Pati, 33.19 Kudus, 33.20 Jepara) | 3 | 32 | 0 |
| Kecamatan | 576 | 46 | 46 | 530 (all in the 32 regencies the list does not cover yet) | 0 |
| Village | 8,563 | none (the tree stops at kecamatan) | 0 | 8,563 | 0 |

- Names: all 3 regencies (`Kabupaten` + name) and all 46 kecamatan names are identical, including `Gunungwungkal` (33.18.17), `Kota Kudus` (33.19.02) and `Pakis Aji` (33.20.15) (region README flagged items 3–5). The boundary names come from the same transcription of Kepmendagri 300.2.2-2138/2025 the region list was checked against, so this confirms consistency, not the official annex.
- Villages in the three regencies: Pati 406, Kudus 132, Jepara 195 (733); districts 21, 9 and 16.
- Follow-ups (not done here): extend the region list to the other 32 regencies of Jawa Tengah when schools there join; decide whether `regions` gets a village level (pupils' home villages for D-437 maps need village codes; `../wilayah/` has them).
