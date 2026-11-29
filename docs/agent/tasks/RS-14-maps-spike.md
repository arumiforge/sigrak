# RS-14 — Maps spike: Jawa Tengah boundaries with MapLibre and PMTiles

- **Phase:** R side task (spike)
- **Status:** in-progress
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

- [ ] Tiles built and measured; prototype page works at 360 and 1280 px with screenshots
- [ ] Report with numbers and recommendation in `docs/drafts/maps-spike.md`
- [ ] lint, both typechecks, prettier, `pnpm test`, `node ace build` pass

## Result

Filled in by the agent on finish.
