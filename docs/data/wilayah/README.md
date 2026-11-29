# Region codes of Indonesia (`wilayah`)

SIGRAK's own copy of Fondasi's `wilayah` set (D-490, RS-20): every province, regency, district and village code of Indonesia with its name, as `[code, name]` pairs in `wilayah.json.gz` (91,599 regions; Jawa Tengah: 35 regencies, 576 districts, 8,563 villages).

| | |
|---|---|
| Fondasi set | `data/wilayah`, version `2026-02-13`, copied from Fondasi commit `fe88569` on 2026-11-29, unchanged |
| Source | `cahyadsn/wilayah` (`db/wilayah.sql`), Kepmendagri No 300.2.2-2138 Tahun 2025; Fondasi checked it against Kepmendagri 300.2.2-2430 Tahun 2025 (island data only) |
| Licence | MIT, (c) 2025 cahya dsn, see `LICENSE.txt` (keep it with the file) |
| `wilayah.json.gz` SHA-256 | `af015d8d5da70d733a041a20e8e6c332d38fd6a241199513395cabc5cb3b1b1e` |

Why it is here: the boundary files in [`../boundaries/`](../boundaries/) are keyed by these codes and names, their check (`scripts/data/boundaries/check.py`) reads this file to test coverage, and the converter (`scripts/data/boundaries/convert.py build`, run by `rebuild.sh`) reads it to name every feature. It is reference data, not read by the app and not in the production build; the app's region tree stays [`../regions/`](../regions/) (D-466, D-469). It is the same community transcription the region list was checked against (`../regions/README.md`, "Pre-check"), so it is not an official source.

Verify: `cd docs/data/wilayah && sha256sum -c SHA256SUMS`. Every file except this README is byte for byte the Fondasi file.
