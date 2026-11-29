# RS-22 — Maps follow-up after the spike (D-493)

Status: done · Branch: `rs/rs-22-maps-follow-up` · Depends on: RS-14 (merged)

## Goal
Apply the owner's answers to the RS-14 spike questions (D-493).

## Scope
1. Basemap off by default (check; the spike already does this, keep a test).
2. `peta.sigrak.com` as the public map origin: `MAPS_PUBLIC_BASE_URL` in `.env.example`/production example and docs, an upload command for archives to the public R2 disk under `maps/` (immutable cache headers, `index.json` last, short cache), and the R2/Cloudflare setup steps (custom domain, CORS for `app.`/`admin.`, Range) in the server guide.
3. Zoom levels: villages close up; district and regency lines zoomed out; regency lines only when zoomed out further.
4. Console notice: list provinces that have schools but no map archive in `index.json`, telling the owner which archive to build with `tiles.sh`.
5. Update `docs/drafts/maps-spike.md` (answered questions) and the D-437 notes.

## Not in scope
Building archives for other provinces (owner does it); real map features for principals/pengawas.

## Result
Done 2026-11-29 (D-493).

1. **Basemap off by default:** `basemapByDefault: false` in `config/maps.ts`, sent as `tiles.basemapOn`; the page starts from it. Test: an index with a basemap offers the file but `basemapOn` is false.
2. **`peta.sigrak.com`:** `MAPS_PUBLIC_BASE_URL` in `.env.example` (empty in development: app route), `deploy/stack.env.example` (`https://peta.sigrak.com/maps`) and `deploy/compose.yaml`. New `node ace maps:publish` (`commands/maps_publish.ts`, `app/maps/publish_archives.ts`): uploads only the files `index.json` names from `storage/public/maps` (or `--from`) to `maps/` on the public disk, archives first with `public, max-age=31536000, immutable` (already present: skipped), `index.json` last with `public, max-age=60`; `--dry-run`. Tests with a recording disk (order, headers, skip, dry run, broken input) and through ace on the local disk. R2 and Cloudflare setup: `docs/server/cloudflare-access.md` section 11 (custom domain, r2.dev off, CORS JSON for `app.`/`admin.` with GET/HEAD and Range, exposed headers, WAF limit to `/maps/` folded into "Blokir jalur internal", Cache Rule "Peta", upload and curl checks); values in `deploy/cloudflare/r2-maps.yaml`, `security-rules.yaml`, `cache-rules.yaml`; note in the `sigrak-server` skill.
3. **Zoom levels:** below z8 regency lines and regency totals only (the province opens here on phones and in the desktop frame); z8–z10 district and regency lines with district totals; z10+ villages. Hover follows the level. Demo counts gained `regencies` (masked like the rest); legend gained a regency row (breaks 5 / 1.000 / 2.000 / 4.000). Screenshots: 8 retaken, 6 added in `docs/screenshots/rs14/` (README lists them).
4. **Console notice:** `tiles.sh` writes `provinces` (codes from the manifest's regencies) into `index.json`; an older index counts as Jawa Tengah. `app/maps/map_coverage.ts` lists provinces with schools (schools → regency → province) not covered; a tier-5 banner (`inertia/components/maps/missing_map_notice.tsx`) shows them on Peta uji coba and, deferred, on Kesehatan sistem (both `system_health.view`). Tests: no schools, covered, missing, no index, health page, 403 for other staff.
5. `docs/drafts/maps-spike.md`: open questions answered by D-493, zoom levels, upload, and the D-437 privacy notes (pengawas masked totals only; subtraction risk accepted).

**Owner to do:** the R2/Cloudflare steps in `docs/server/cloudflare-access.md` section 11, set `MAPS_PUBLIC_BASE_URL` in production `stack.env`, then run `maps:publish` on the server; check with the curl commands there that both origins get their own `Access-Control-Allow-Origin` from the cache.
