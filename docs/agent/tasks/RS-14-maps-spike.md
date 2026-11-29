# RS-14 — Maps spike: Jawa Tengah boundaries with MapLibre and PMTiles

- **Phase:** R side task (spike)
- **Status:** done
- **Owner:** rs/rs-14-maps-spike
- **Depends on:** D-437, D-484, D-490, D-492, RS-20 (boundary data), RS-21 (regions down to villages)
- **Can run in parallel with:** —

## Goal

Prove the map stack of D-437 on real data before any feature uses it: MapLibre GL JS with PMTiles, Jawa Tengah village (desa/kelurahan) and district (kecamatan) boundaries from `docs/data/boundaries/`, the "<5" rule for counts outside the school's own view, the BIG credit and the boundary-status styling. Measure sizes and load times on a phone profile, and write a recommendation for the real features.

## Read first

- `CLAUDE.md`, `docs/agent/CONTEXT.md`, D-437, D-484 (R2 for non-personal files), D-492, D-396 in `docs/agent/DECISIONS.md`
- `docs/data/boundaries/README.md` (credit "Sumber: Badan Informasi Geospasial"; only "Batas Definitif" drawn solid; never presented as a legal boundary; 764 of 8,563 villages definitive), `docs/data/wilayah/README.md`, `app/regions/region_lookup.ts` (RS-21)
- `docs/fondasi/data.md` "Using boundaries in apps", skills `sigrak-ui`, `sigrak-web`, `sigrak-feedback`; `app/services/storage/` (R3-08), the shield/CSP config, the R1-12 shell and patterns (`inertia/components/patterns/`)

## Work

1. **Tiles.** Build PMTiles from the boundary GeoJSON: one archive with `desa` and `kecamatan` layers (plus `kabupaten` dissolved from districts if cheap), feature properties limited to `code`, `name`, `status` (villages), simplified per zoom. Use tippecanoe (pinned container image, or build it) through a script `scripts/data/boundaries/tiles.sh` (shellcheck clean, idempotent, writes outside the repo or to an ignored folder). Record archive size per layer and build time. Do not commit large binaries unless small (< 5 MB); if bigger, document the build and serve it from the public disk.
2. **Basemap.** Decide by measurement: none (boundaries over a plain background), or a small Jawa Tengah extract of a free Protomaps/OSM basemap with `pmtiles extract`. Note size, licence and attribution (OSM "© OpenStreetMap contributors"). Free tools only (D-437).
3. **Serving.** PMTiles needs HTTP range requests. Spike both: (a) from the public storage disk (R2 in production, D-484; local disk in development) with a public URL, and (b) through an app route with `Range` support if the public disk cannot be reached cross-origin. Adjust CSP (`connect-src`, `worker-src` for MapLibre's worker, `img-src`) narrowly and say why. Cache headers for immutable tile archives (versioned file name).
4. **Prototype page** on the R1-12 shell, behind staff only on `admin.` (console, "Peta uji coba", ability of an existing technical role; no new ability unless needed): Jawa Tengah map with district and village layers, hover/tap shows name and status, legend for boundary status (solid = Batas Definitif, dashed = other), BIG credit always visible, region search via `RegionLookup.search` that flies to the area. A demo choropleth of synthetic counts per village (clearly labelled "data contoh", generated, no personal data) applying the "<5" rule (counts 1–4 show "<5", 0 shows none) and a toggle for "tampilan sekolah sendiri" where the rule does not apply (D-437). Indonesian copy via `resources/lang/id`, EYD V, plain words.
5. **Performance on a low-end phone profile** (Playwright, 360 px, CPU throttling 4×, slow 4G): time to first map, archive bytes fetched for the initial view, memory; same at 1280 px. Screenshots at 360 and 1280 px into `docs/screenshots/rs14/` (D-475).
6. **Report** `docs/drafts/maps-spike.md` (English): what was built, numbers, tile and basemap choice, serving choice, CSP changes, accessibility notes (keyboard, contrast of dashed lines, a non-map table fallback for the same data), the D-437 privacy rules as they map to the real features (principal and pengawas see pupils' home villages; Tim SIGRAK sees usage by school location; schools shown at district level at least), and a recommendation with open questions for the owner.
7. Tests: the "<5" rule as a unit test; the page answers only to staff; a test that no personal field is in the tile properties.

## Done when

- [x] Tiles built and measured; prototype page works at 360 and 1280 px with screenshots
- [x] Report with numbers and recommendation in `docs/drafts/maps-spike.md`
- [x] lint, both typechecks, prettier, `pnpm test`, `node ace build` pass

## Result

Done 2026-11-29 on `rs/rs-14-maps-spike`. Full report: `docs/drafts/maps-spike.md`.

**Built**

- `scripts/data/boundaries/tiles.sh` (shellcheck clean, idempotent) + `tiles_input.py` + `tippecanoe/Dockerfile`: tippecanoe 2.79.0 built locally (tag pinned to commit `68ab8dc`, Debian trixie-slim digest; a proxy CA goes in as a BuildKit secret only), go-pmtiles 1.31.2 (SHA-256 checked). Writes `storage/public/maps/` (ignored): `batas-jateng-<edition>-<hash>.pmtiles`, `<same>.bounds.json`, optional `dasar-jateng-<YYYYMMDD>-z10.pmtiles`, `index.json`.
- Console page **Peta uji coba** `/peta-uji-coba` on `admin.` (ability `system_health.view`: owner, admin, engineer; no new ability), menu Sistem: district/village choropleth of synthetic counts ("data contoh") with the "<5" rule applied on the server, switch "Tampilan sekolah sendiri", OSM basemap switch, region search through `RegionLookup.search` that flies to and outlines the area, boundary-status legend and note, BIG credit always visible, tables per kecamatan and per desa. Copy in `resources/lang/id/maps.json`.
- Serving: `MAPS_PUBLIC_BASE_URL` (public disk URL, CSP `connect-src` adds that origin) or the app route `/peta-uji-coba/ubin/{file}` with Range (206/416, only files named in `index.json`). `publicDisk()` added to the storage service. CSP: `worker-src 'self'` (MapLibre worker bundled as an asset via `setWorkerUrl`), `img-src` unchanged.
- New packages, exact pins: `maplibre-gl` 6.20.0, `pmtiles` 4.5.0. `THIRD_PARTY_NOTICES.md` updated (MapLibre, PMTiles, BIG, OSM/Protomaps, tippecanoe, go-pmtiles).
- Tests (+15; full suite 616 passed): `tests/unit/maps/small_counts.spec.ts` (rule, payload masking, sums, Range parsing), `tests/unit/maps/tile_properties.spec.ts` (planted `nik`/`kepala_desa`/`phone` never reach the tile input; regency outline), `tests/functional/maps/map_trial.spec.ts` (staff-only, 403 for other roles, none on `app.`, Range and immutable cache, unlisted files 404, region search, payload carries no 1–4 outside the own view).

**Numbers** (production build behind TLS+gzip, headless Chromium with software WebGL, cold cache, median of 3)

- Archive 7.31 MB, 670 tiles z4–12 (layers alone: desa z10–12 5.69 MB, kecamatan z7–12 2.20 MB, kabupaten 632 KB, kabupaten_garis 497 KB); tiling 6 s, script 7–9 s warm, ~40 s more on the first image build. Not committed (> 5 MB).
- Basemap extract Jawa Tengah z0–10: 3.6 MB (z0–12 would be 23 MB), ODbL.
- Phone (360 px, CPU 4×, slow 4G): first map 6.3 s, of which map draw 1.7 s; tiles for the first view 59 KB; JS 678 KB gzip (the cost that matters); heap 12 MB; search to Kota Kudus +46 KB, 1.5 s. Desktop 1280: first map 0.68 s, tiles 169 KB, flight +646 KB. Public-URL option (nginx TLS stand-in for R2 with CORS): within noise of the app route.

**Choices:** no basemap by default (OSM z10 as a switch); production serving from R2 via a public custom domain (option a), app route kept for development; villages from z10 (z9 tiles were 268 KB); regency outlines as a line layer built from district edges (tippecanoe `--coalesce` left sliver dots); district/regency lines dashed below z10 (mixed status), light bands from z10; info card under the map on phones.

**Screenshots:** `docs/screenshots/rs14/` (13 PNG at DPR 2 + README): overview 360/1280 light and dark, controls 360 light/dark, district (search + picked village) 360/1280, own view + basemap 360/1280, table 360.

**Open questions for the owner** (details in the report): (1) basemap off by default with a switch? (2) public R2 domain such as `peta.sigrak.com` for `maps/`? (3) district and regency lines dashed when zoomed out? (4) mask a kecamatan total when one of its villages is "<5" (subtraction)? (5) D-437 lets pengawas see home villages, the supervision model gives supervisors no student-level reads: allow masked sums per village only? (6) archives for other provinces when their first school joins?

**Proposals for DECISIONS.md** (not recorded here): MapLibre 6 + PMTiles 4 with one versioned archive per BIG edition; R2 custom domain with immutable caching for `maps/`; "<5" applied server-side in one module.

**Follow-ups:** a `maps:publish` command to upload `storage/public/maps/` to the bucket; the dashed-line contrast on the two darkest fill steps (halo or lighter ramp); on phones show the chosen area's table rows first; measure on a real low-end Android phone.
