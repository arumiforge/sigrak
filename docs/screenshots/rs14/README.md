# RS-14 screenshots (Peta uji coba)

The trial map page `/peta-uji-coba` on `admin.` (RS-14 spike, D-437), taken with Playwright at device scale factor 2 on the production build, seen as the demo Teknis colleague (`system_health.view`). Counts are synthetic ("data contoh", made from a hash of each village code); no real pupils or schools. Boundaries: BIG edition 2026-06-15 (`docs/data/boundaries/`); basemap: Protomaps OpenStreetMap build 2026-11-28, Jawa Tengah extract z0–10. File names: `<view>-<width>-<theme>.png`. Report: `docs/drafts/maps-spike.md`.

| View | 360 px | 1280 px |
|---|---|---|
| Province view, shared view ("<5" on), light | [overview-360-light](overview-360-light.png), [controls-360-light](controls-360-light.png) | [overview-1280-light](overview-1280-light.png) (full page) |
| Province view, dark | [overview-360-dark](overview-360-dark.png), [controls-360-dark](controls-360-dark.png) | [overview-1280-dark](overview-1280-dark.png) (full page) |
| Search Kudus > Kota Kudus, village picked (info card) | [district-360-light](district-360-light.png), [district-map-360-light](district-map-360-light.png) | [district-1280-light](district-1280-light.png) (full page, village table of Kota Kudus) |
| Own school view + OpenStreetMap basemap | [own-view-basemap-360-light](own-view-basemap-360-light.png), [own-view-basemap-map-360-light](own-view-basemap-map-360-light.png) | [own-view-basemap-1280-light](own-view-basemap-1280-light.png) (full page) |
| Table fallback (villages of Kota Kudus, own view) | [tables-360-light](tables-360-light.png) | in the 1280 full pages above |
| Zoomed out one level from the village view: district and regency lines, district fills (RS-22) | [zoom-district-360-light](zoom-district-360-light.png) (two steps in) | [zoom-district-1280-light](zoom-district-1280-light.png) (one step in) |
| Notice: provinces with schools but no map file (RS-22, demo schools added in two other provinces) | [missing-provinces-360-light](missing-provinces-360-light.png), [health-missing-provinces-360-light](health-missing-provinces-360-light.png) | [missing-provinces-1280-light](missing-provinces-1280-light.png), [health-missing-provinces-1280-light](health-missing-provinces-1280-light.png) (top of Kesehatan sistem) |

19 files. Retake when the map page changes visibly.

RS-22 (D-493) retook the views whose picture changed: the province view (regency lines and regency fills only when zoomed out furthest) at both widths and themes, and the 1280 full pages (the legend gained a row per kabupaten/kota). The village-level views (`district-360-light`, `district-map-360-light`, `own-view-basemap-*-360-light`), the controls and the table are unchanged and kept from RS-14. RS-22 shots were taken on the development server with Chrome 158 and SwiftShader.
