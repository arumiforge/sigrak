import type { HttpContext } from '@adonisjs/core/http'
import app from '@adonisjs/core/services/app'
import type { MapsConfig } from '#config/maps'
import vine from '@vinejs/vine'
import { RegionLookup } from '#regions/region_lookup'
import { authorizeStaff } from '#staff/access'
import { demoCounts } from '../demo_counts.js'
import { provincesWithoutMaps } from '../map_coverage.js'
import { archiveUrl, boundsOf, readTileIndex, serveArchive } from '../tile_archives.js'

/**
 * Konsol /peta-uji-coba (RS-14 spike, D-437): Jawa Tengah boundaries
 * from PMTiles with synthetic counts per village ("data contoh") and
 * the "<5" rule. Staff with `system_health.view` only (owner, admin,
 * engineer: the technical roles); no new ability for a trial page.
 */

const ABILITY = 'system_health.view'

/** Jawa Tengah (D-492: maps show this province only for now). */
const PROVINCE_CODE = '33'

const regionSearchValidator = vine.create({
  induk: vine.number().withoutDecimals().positive(),
  cari: vine.string().trim().maxLength(50).optional(),
})

export default class MapTrialController {
  async index(ctx: HttpContext) {
    await authorizeStaff(ctx, ABILITY)
    const view = ctx.request.qs().tampilan === 'sekolah' ? 'own' : 'shared'
    const index = await readTileIndex()
    const province = await RegionLookup.byCode(PROVINCE_CODE)
    const route = (file: string) => `/peta-uji-coba/ubin/${file}`

    return ctx.inertia.render('console/map_trial', {
      view,
      provinceId: province?.id ?? null,
      tiles: index && {
        boundaries: archiveUrl(index.boundaries.file, route),
        edition: index.boundaries.edition,
        bytes: index.boundaries.bytes,
        layerBytes: index.boundaries.layer_bytes,
        basemap: index.basemap ? archiveUrl(index.basemap.file, route) : null,
        basemapBytes: index.basemap?.bytes ?? null,
        // Off by default (D-493); the page offers the basemap as a switch.
        basemapOn: Boolean(index.basemap) && app.config.get<MapsConfig>('maps').basemapByDefault,
      },
      // Provinces with schools but no map file yet (D-493); empty when all are covered.
      missingProvinces: await provincesWithoutMaps(),
      counts: ctx.inertia.defer(() => demoCounts(view)),
    })
  }

  /** GET /peta-uji-coba/ubin/{file}: an archive with Range support. */
  async tiles(ctx: HttpContext) {
    await authorizeStaff(ctx, ABILITY)
    return serveArchive(ctx, ctx.params.file)
  }

  /**
   * GET /peta-uji-coba/wilayah?induk={id}&cari={prefix}: children of a
   * region inside Jawa Tengah with their bounds, for the search.
   */
  async regions(ctx: HttpContext) {
    await authorizeStaff(ctx, ABILITY)
    const { induk, cari } = await ctx.request.validateUsing(regionSearchValidator, {
      data: ctx.request.qs(),
    })
    const rows = await RegionLookup.search(induk, cari ?? '', 100)
    const inside = rows.filter((row) => row.code.startsWith(`${PROVINCE_CODE}.`))
    return Promise.all(
      inside.map(async (row) => ({
        id: row.id,
        code: row.code,
        name: row.name,
        kind: row.kind,
        bounds: await boundsOf(row.code),
      }))
    )
  }
}
