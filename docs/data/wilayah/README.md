# Regions of Indonesia (`wilayah`)

SIGRAK's own copy of Fondasi's `wilayah` set (D-490, D-492): every province, regency/city, district (kecamatan) and village (desa/kelurahan) of Indonesia with its Kemendagri code. Read by `node ace regions:import` (`app/regions/national_import.ts`) into the `regions` table, and by the boundary check and converter in `scripts/data/boundaries/` (RS-20), whose files in [`../boundaries/`](../boundaries/) use the same codes.

| | |
|---|---|
| Source | Fondasi `data/wilayah/` at commit `fe88569`, version `2026-02-13`; upstream [cahyadsn/wilayah](https://github.com/cahyadsn/wilayah) (`db/wilayah.sql`), Kepmendagri No 300.2.2-2138 Tahun 2025, checked by Fondasi against Kepmendagri No 300.2.2-2430 Tahun 2025 (island data only) |
| Licence | MIT, © 2025 cahya dsn (`LICENSE.txt`) |
| Contents | `wilayah.json.gz`: `[code, name]` pairs, 91,599 rows (38 provinces, 514 regencies, 7,285 districts, 83,762 villages); `manifest.json`; `SHA256SUMS`; `LICENSE.txt` |
| Personal data | none (public government data) |
| SIGRAK changes | none; SIGRAK-specific fields (Dapodik codes, corrected names) live in `docs/data/regions/` and are applied on top by the importer |

## Format

- Codes: province `33`, regency `33.19`, district `33.19.03`, village `33.19.03.2001`. A regency name starts with "Kabupaten " or "Kota "; the importer splits it into `regency_kind` and the name.
- Village kind from the first digit of the last part (Permendagri 72/2019): `1` kelurahan, `2` desa, `3` desa adat (14 villages in Papua, stored as `desa`).
- Names repeat inside one district in 16 cases (a desa and a kelurahan with one name), so village names are not unique per parent.

## Verify

```sh
cd docs/data/wilayah && sha256sum -c SHA256SUMS
```

The importer also checks the SHA-256 in `manifest.json`, the code format per level, that every parent exists and that the counts per level equal the manifest.

## Updating

Only on request, with `docs/agent/fondasi-check.md`: copy Fondasi's `data/wilayah/` unchanged into this folder in a normal PR, update the source row above and `docs/drafts/fondasi-uptake.md`, then run `node ace regions:import` (the new version changes the import key, so it runs again).
