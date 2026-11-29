# Postal codes per village (`kodepos`)

SIGRAK's own copy of Fondasi's `kodepos` set (D-490, D-492): the postal code of every village (desa/kelurahan) in Indonesia, keyed by the Kemendagri village code of `docs/data/wilayah/`. Read by `node ace regions:import` into `regions.postal_code`.

| | |
|---|---|
| Source | Fondasi `data/kodepos/` at commit `fe88569`, version `2025-06-30`; upstream [cahyadsn/wilayah_kodepos](https://github.com/cahyadsn/wilayah_kodepos) (`db/wilayah_kodepos.sql`), region codes per Kepmendagri No 300.2.2-2138 Tahun 2025 |
| Licence | MIT, © 2024 Cahya DSN (`LICENSE.txt`) |
| Contents | `kodepos.json.gz`: `[village code, postal code]` pairs, 83,762 villages, 10,632 distinct postal codes, none missing; `manifest.json`; `SHA256SUMS`; `LICENSE.txt` |
| Personal data | none |
| SIGRAK changes | none |

## Use

One postal code per village; a postal code usually covers several villages. Suggest it after the user picks a village and let them correct it: Pos Indonesia can differ for single streets.

## Verify

```sh
cd docs/data/kodepos && sha256sum -c SHA256SUMS
```

`manifest.json` has no `sha256` field; the importer checks the file against `SHA256SUMS`, and checks that every code is a village of the `wilayah` copy and every postal code has five digits.

## Updating

Only on request, with `docs/agent/fondasi-check.md`, as for `docs/data/wilayah/`.
