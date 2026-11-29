# Maps spike: Jawa Tengah boundaries with MapLibre and PMTiles (RS-14)

- **Status:** draft, 2026-11-29 · task `docs/agent/tasks/RS-14-maps-spike.md`; open questions answered by D-493, applied in RS-22 (`docs/agent/tasks/RS-22-maps-follow-up.md`)
- **Decisions it tests:** D-437 (free map tools, coarse locations, "<5"), D-484 (R2 for non-personal files), D-492 (Jawa Tengah first), D-396 (SMP later)
- **Screenshots:** `docs/screenshots/rs14/` (19 files, 360 and 1280 px; RS-22 retook the views that changed)

## Summary

The D-437 stack works on real data. One PMTiles archive of 7.3 MB holds every village (8,563), district (576) and regency (35) of Jawa Tengah with only `code`, `name` and (villages) `status`. A phone on slow 4G with 4× CPU throttling fetches **59 KB of tiles** for the first view; what it waits for is the map library itself (**678 KB of JavaScript, gzipped**). First map on that phone profile: **about 6.3 s** from navigation, of which about 1.7 s is the map drawing once its code has arrived. On a desktop without throttling the map is drawn in **about 0.7 s**.

**Recommendation:** use MapLibre + PMTiles as tried here. No basemap by default (boundaries over a plain background, with an optional Jawa Tengah OpenStreetMap extract of 3.6 MB as a switch). Serve the archives from the public R2 bucket through a custom domain with CORS and Range (spike option a); keep the app route with Range support (option b) for development and as a fallback. Apply the "<5" rule on the server, never in the browser. Details, numbers and open questions below.

## What was built

| Part | Where |
|---|---|
| Tile build: input preparation (allowlist of properties, regency outlines, bounds index) | `scripts/data/boundaries/tiles_input.py` |
| Tile build: pinned tippecanoe image, tiling, join, versioned names, `index.json`, optional basemap extract | `scripts/data/boundaries/tiles.sh`, `scripts/data/boundaries/tippecanoe/Dockerfile` |
| Archive reading and serving with Range, bounds lookup | `app/maps/tile_archives.ts`, `config/maps.ts`, `publicDisk()` in `app/services/storage/storage.ts` |
| The "<5" rule | `app/maps/small_counts.ts` |
| Synthetic counts ("data contoh") | `app/maps/demo_counts.ts` |
| Console page "Peta uji coba" on `admin.` (`system_health.view`: owner, admin, engineer) | `app/maps/controllers/map_trial_controller.ts`, `start/routes/maps.ts`, `inertia/pages/console/map_trial.tsx`, `inertia/components/maps/` |
| Copy | `resources/lang/id/maps.json`, `nav.console.map_trial` |
| Tests | `tests/unit/maps/small_counts.spec.ts`, `tests/unit/maps/tile_properties.spec.ts`, `tests/functional/maps/map_trial.spec.ts` |

The page: Jawa Tengah map with regency fills zoomed out furthest, district fills zoomed out and village fills close up (three levels since RS-22), hover (desktop) or tap (phone) shows name, district and regency, boundary status and the count; legend for solid and dashed lines with the "not a legal boundary" note; BIG credit always visible (map attribution, never folded, plus a caption under the map); region search (Kabupaten/kota → Kecamatan → Desa/kelurahan, each list from `RegionLookup.search`) that flies to the area and outlines it; a switch "Tampilan sekolah sendiri" that reloads the counts without the "<5" rule; a switch for the OpenStreetMap basemap; and the same data as tables (per kecamatan, then the villages of the chosen kecamatan).

## Tiles

Built with tippecanoe 2.79.0 (felt/tippecanoe, tag pinned to commit `68ab8dc`, image built locally from a Debian trixie-slim digest). Each layer is tiled separately and joined:

| Layer | Zooms | Content | Size alone |
|---|---|---|---|
| `kabupaten` | 4–12 | districts of a regency dissolved per tile (`--coalesce --reorder`); polygons, only used to find the regency under the pointer | 632 KB |
| `kabupaten_garis` | 4–12 | regency outlines as lines, made from district edges used by one district only (no slivers) | 497 KB |
| `kecamatan` | 7–12 | districts, `--detect-shared-borders` | 2.20 MB |
| `desa` | 10–12 | villages with `status`, `--detect-shared-borders` | 5.69 MB |
| **joined archive** | 4–12 | 670 tiles, gzip | **7.31 MB** |

- Simplification only below z12 (`--simplify-only-low-zooms`); the source is already simplified to about 11 m, so z12 carries the full source detail and MapLibre over-zooms to 16.
- Tile sizes: z7 max 93 KB, z10 max 104 KB (median 39 KB), z12 max 14 KB (median 5 KB). Villages first started at z9, but the z9 tiles reached 268 KB and a desktop flight to a district fetched 1 MB; from z10 the archive shrank by 1.1 MB and the same flight fetches 0.6 MB.
- Dissolving regencies with `--coalesce` leaves tiny sliver holes where districts meet after tile rounding; drawn as dashed lines they looked like dust on the province view. The outline layer `kabupaten_garis` fixes that; the coalesced polygons stay only as an invisible hit area.
- Properties: an allowlist in `tiles_input.py` (`code`, `name`, `status` for villages). The unit test plants `nik`, `kepala_desa` and `phone` in the source and checks that nothing but the allowlist comes out.
- Build time on 4 CPUs: tiling 6 s, the whole script 7–9 s once the image exists; the first run builds the image (about 40 s, mostly compiling). The same input gives the same archive byte for byte (the name carries the first 12 hex digits of its SHA-256), so a re-run is a no-op.
- The archive is above the 5 MB limit for git, so it is not committed. `tiles.sh` writes it to `storage/public/maps/` (the local public disk, ignored); production uploads the folder to the public bucket.

## Basemap

| Option | Size | First view (phone / desktop) | Licence |
|---|---|---|---|
| None (plain background) | 0 | 0 | — |
| Protomaps OSM build 2026-11-28, Jawa Tengah extract z0–10 (`pmtiles extract`, 22 range requests, 4 s) | **3.6 MB** | +27 KB / +121 KB | ODbL; "© OpenStreetMap contributors" |
| Same, z0–12 | 23 MB | not measured | same |

The trial draws earth, water and major roads only, with a style written here (no labels, so no glyph or sprite files). Choice: **none by default**. Boundaries with the choropleth read clearly without it, the BIG credit stays alone, and the phone saves bytes; the z10 extract is cheap enough to offer as a switch for orientation (coast, rivers, roads). Labels on a basemap would need self-hosted glyphs (fonts as PBF ranges) and a sprite: a later decision if users ask for place names.

## Serving

| Option | How | Result |
|---|---|---|
| (a) public disk URL | `MAPS_PUBLIC_BASE_URL` = the `maps/` folder on R2's custom domain; the browser reads the archive directly. Tried with nginx over TLS standing in for R2 (CORS `Access-Control-Allow-Origin` for the app host, `Range` allowed, `ETag`/`Content-Range` exposed) | works; single-range requests are CORS-safelisted, so no preflight; timings within noise of (b) |
| (b) app route | `GET /peta-uji-coba/ubin/{file}` streams from the public disk (local folder or S3 with a `Range` read through flydrive), 206/416, only files named in `maps/index.json` | works; staff-only here, so `Cache-Control: private` |

- **Choice:** (a) in production. Tile requests are many and small; they should not hold Node processes, and R2 egress is free. The bucket needs a public custom domain (for example `peta.sigrak.com`) limited to the `maps/` prefix, CORS for `app.` and `admin.`, and Cloudflare caching. (b) stays for development and for a deployment without the custom domain.
- **Cache:** archive names are versioned (`batas-jateng-<edition>-<hash>.pmtiles`), so they are immutable: `Cache-Control: public, max-age=31536000, immutable` on the bucket. `index.json` is the only file that changes; the app reads it from the disk and keeps it 60 s in memory, the browser never fetches it.
- **Upload (RS-22):** `tiles.sh`, then `node ace maps:publish` uploads the files named in `index.json` to `maps/` on the public disk: archives first with the immutable header (those already there are skipped, their names being content hashes), `index.json` last with `Cache-Control: public, max-age=60`. R2 and Cloudflare steps: `docs/server/cloudflare-access.md` section 11, values in `deploy/cloudflare/r2-maps.yaml`. Production sets `MAPS_PUBLIC_BASE_URL=https://peta.sigrak.com/maps`.

## CSP changes

| Directive | Change | Why |
|---|---|---|
| `connect-src` | adds the origin of `MAPS_PUBLIC_BASE_URL` when it is set, nothing otherwise | PMTiles reads the archive with `fetch` Range requests from that origin |
| `worker-src` | `'self'` (explicit) | MapLibre 6 runs its tile worker as a module file; the build bundles `maplibre-gl-worker.mjs` as an asset on our origin and `setWorkerUrl` points at it, so no `blob:` is needed |
| `img-src` | unchanged | vector tiles, no raster tiles, sprites or glyph images |

## Measurements

Production build behind nginx with TLS and gzip (as Cloudflare in front of nginx), Chromium 158 headless with software WebGL, cold cache per run, median of 3. Phone: 360×740, DPR 2, CPU 4× slower, slow 4G (150 ms, 1.6 Mbit/s down). Desktop: 1280×800, no throttling. "First map" is from navigation start until MapLibre's first `idle` (every tile of the view drawn).

| | Phone (b) app route | Phone (a) public URL | Desktop (b) | Desktop (a) |
|---|---|---|---|---|
| First contentful paint | 2.4 s | 2.5 s | 0.16 s | 0.21 s |
| First map | **6.3 s** | 6.5 s | **0.68 s** | 0.95 s |
| Map draw (map created → first idle) | 1.7 s | 1.8 s | 0.49 s | 0.69 s |
| Tile bytes, first view | **59 KB** (3 requests) | 57 KB (3) | 169 KB (4) | 166 KB (4) |
| JavaScript (gzip), whole page | 678 KB | 678 KB | 678 KB | 678 KB |
| All bytes, first view | 809 KB | 807 KB | 919 KB | 916 KB |
| JS heap after first view | 12 MB | 12 MB | 12 MB | 12 MB |
| Search to Kota Kudus: extra tile bytes / time to idle | 46 KB / 1.5 s | 66 KB / 1.5 s | 646 KB / 1.4 s | 630 KB / 1.4 s |
| JS heap after the flight | 14 MB | 13 MB | 14 MB | 14 MB |

The (a)/(b) differences are close to run-to-run noise (an earlier (a) run on the previous archive gave 0.84 s on the desktop); the cross-origin stand-in adds a second TLS connection, which a warm Cloudflare edge would mostly hide.

- Map code: the page chunk with MapLibre and PMTiles is 1.10 MB raw / 300 KB gzipped, the worker 557 KB / 159 KB, MapLibre's CSS 71 KB / 10 KB. It is lazy-loaded, so the page header, switches and search render before it. The 678 KB of JavaScript, not the tiles, set the phone's 6 s.
- Basemap on: +27 KB on the phone, +121 KB on the desktop for the first view; the desktop flight with the basemap fetched 1.6 MB.
- Software WebGL makes the draw times pessimistic; a real phone GPU draws faster. Memory is the JS heap only; GPU memory is not visible from the page.

## Accessibility

- **Keyboard:** the canvas takes focus and has an Indonesian `aria-label` (arrows pan, plus and minus zoom; rotation is off). The zoom buttons are reachable. Hover info is pointer-only; the region search (three native selects) and the tables give keyboard and screen reader users the same information.
- **Table fallback:** "Tabel per kecamatan" (DataTable, cards on phones) with the same masked counts, and the villages of the chosen kecamatan. The map fails over to a message pointing at the table when WebGL is missing.
- **Dashed lines:** 1.2 px lines in the text colour on a white surface pass 3:1 (WCAG 1.4.11) on empty areas, but not on the two darkest fill steps (`#0f766e`, `#134e4a`), where dashed lines are hard to see. Options for the real feature: a light halo under every line, or a lighter top step.
- **Colour:** one sequential teal ramp (5 steps); the legend gives the numbers, so colour is never the only cue. "<5" shares the first step with 1–4, so the colour does not reveal a withheld count. (Note 2026-11-29: the teal ramp is the spike's old look; since RS-25 the app colours are Apple system blue (D-495), so the real feature uses a blue ramp and the dashed-line check above must be redone on its darkest steps.)
- **Phones:** the info card sits under the map, not over it (it covered the tapped area); the map is 52 % of the viewport height so the card stays in view after a tap. The kecamatan table is long on a phone (46 cards); the real feature should show the chosen area's rows first.
- **Dark mode:** the map background and lines follow the theme tokens; the fills stay the same ramp.

## Boundary status and credit

- Only village lines of `Batas Definitif` are solid; others are dashed, drawn last over a background-coloured casing (`docs/fondasi/data.md`). Status stays BIG's term with a plain gloss: "Batas Definitif (sudah ditetapkan)", "Hasil Kesepakatan (sementara)", "Batas Indikatif (sementara)".
- **Zoom levels (D-493, RS-22):** below z8 only regency lines and regency totals (the province opens here on phones and desktops); z8 to z10 district and regency lines with district totals; from z10 villages. The fills always belong to the level whose lines are drawn. Thresholds in `inertia/components/maps/boundary_map.tsx` (`DISTRICT_ZOOM`, `VILLAGE_ZOOM`).
- District and regency lines are made of village lines of mixed status. Below zoom 10 they are dashed (provisional), because a solid regency line would claim a status most of its parts lack (764 of 8,563 villages are definitive). From zoom 10 they become wide light bands under the village lines, which carry the status. Kept as tried (D-493 did not change the line style).
- The legend always says "Batas di peta ini hanya gambaran, bukan batas hukum." The credit "Sumber: Badan Informasi Geospasial" is in the archive metadata, the map attribution (never compact) and a caption; "© OpenStreetMap contributors" joins it while the basemap is on.

## Privacy rules (D-437) for the real features

| Feature | Who | What the map shows | Rule |
|---|---|---|---|
| Pupils' home villages | Principal of a school | Pupils per village, own school only | Own view: exact counts (the rule does not apply); still no points, village level at most |
| Pupils' home villages | Pengawas (sekolah binaan) | Only masked sums over the assigned schools per village (D-493, replaces the wider D-437 wording) | "<5" on every count and every sum; the sum is masked after adding the exact numbers; never pupil-level data, no list of pupils behind a number |
| Usage by school location | Tim SIGRAK (`reports.view`, scoped by area) | Active schools or teachers per kecamatan (never a school point) | "<5" applies; a kecamatan with one school shows "<5" schools; D-437 asks for district level at least |
| Any export or print of a map | the same people | as on screen | same rule, BIG credit printed |

- Apply the rule on the server before the response (`showCount`, `maskCounts`): the page must never receive 1–4 outside the own view, not in props, not in a colour value. The functional test checks the payload.
- Small cells can be recovered by subtraction (a kecamatan total minus its visible villages). D-493: district totals stay visible even when one of their villages shows "<5"; the owner accepts this risk.
- Home villages are a village code chosen by a person; a point from a phone, if ever used, is only a suggestion tested in the browser (F-035) and is not stored.

## Recommendation

1. Keep this stack: MapLibre GL JS 6 + PMTiles 4, one boundary archive per edition built by `tiles.sh`, no basemap by default, OSM z10 extract as an option.
2. Serve archives from R2 through a public custom domain limited to `maps/`, immutable cache headers, CORS for `app.` and `admin.`; set `MAPS_PUBLIC_BASE_URL`. Keep the app route for development.
3. Load MapLibre only on map pages (lazy chunk, as here); measure again on a real low-end Android phone before release, since the 678 KB of JavaScript decide the phone timings.
4. Put the "<5" rule in one server module used by every map and table (here `app/maps/small_counts.ts`), with a test per feature that the payload carries no 1–4 outside the own view.
5. Build the first real map for principals (home villages of their own pupils) on the school side, then the pengawas sums, then Tim SIGRAK usage per kecamatan.

## Open questions for the owner (answered by D-493)

All six were answered on 2026-11-29 (D-493) and applied in RS-22:

| # | Answer |
|---|---|
| 1 | Basemap off by default; the OpenStreetMap extract stays a switch (`basemapByDefault: false` in `config/maps.ts`, tested). |
| 2 | Map files from the public R2 bucket through `peta.sigrak.com`, limited to `maps/`, immutable cache headers, CORS for `app.` and `admin.`, Range; the app route stays for development and as a fallback. Upload with `node ace maps:publish`. |
| 3 | Three zoom levels: villages close up; district and regency lines zoomed out; regency lines only zoomed out further (thresholds z10 and z8). Line style unchanged. |
| 4 | District totals stay visible even when a village in them shows "<5" (subtraction risk accepted). |
| 5 | Pengawas see only masked totals per village ("<5" applies), never pupil-level data. |
| 6 | The owner builds other provinces' map files. The console (Peta uji coba and Kesehatan sistem) names provinces that have schools but no archive in `maps/index.json` (`app/maps/map_coverage.ts`); `index.json` now lists the provinces an archive covers. |

The questions as asked:

1. **Basemap:** boundaries over a plain background by default, OpenStreetMap as a switch. Fine, or should the basemap always be on (+3.6 MB on R2, +27 KB per phone view)?
2. **Custom domain for tiles:** a public R2 domain such as `peta.sigrak.com` (behind Cloudflare, `maps/` only). Agree, or keep tiles behind the app (more load on the web processes)?
3. **District and regency lines:** dashed when zoomed out (because their status is mixed), light bands when zoomed in. Agree, or draw them solid with a note that only village lines show status?
4. **Small cells by subtraction:** mask a kecamatan total too when one of its villages is "<5" (stricter), or accept the risk under the MoU?
5. **Pengawas and pupil data:** D-437 lets pengawas see pupils' home villages, while the supervision decision (data model, `supervisor_assignments`) gives supervisors no student-level reads. Are masked sums per village over their schools allowed, and only those?
6. **Other provinces:** the boundaries cover Jawa Tengah only (D-492). Add a province's archive when its first school joins?
