# RS-22 — Maps follow-up after the spike (D-493)

Status: in-progress · Branch: `rs/rs-22-maps-follow-up` · Depends on: RS-14 (merged)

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
(fill in)
