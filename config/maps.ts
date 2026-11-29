import env from '#start/env'

/**
 * Map tiles (RS-14 spike, D-437). The archives that
 * scripts/data/boundaries/tiles.sh builds live in the `maps/` folder
 * of the public disk (R2 in production, D-484; storage/public locally),
 * with `maps/index.json` naming the current files.
 *
 * - `publicBaseUrl` set (an R2 custom domain with CORS and Range): the
 *   browser reads the archives there; CSP `connect-src` allows that
 *   origin (config/shield.ts).
 * - empty: the app streams them through its own route with Range
 *   support (app/maps/tile_archives.ts), same origin.
 */
const publicBaseUrl = (env.get('MAPS_PUBLIC_BASE_URL') ?? '').replace(/\/+$/, '')

const mapsConfig = {
  publicBaseUrl,
  /** Origin for CSP `connect-src`, or null. */
  publicOrigin: publicBaseUrl ? new URL(publicBaseUrl).origin : null,
  /** Folder on the public disk. */
  folder: 'maps',
  /** Seconds `maps/index.json` is kept in memory. */
  indexCacheSeconds: 60,
}

export type MapsConfig = typeof mapsConfig

export default mapsConfig
