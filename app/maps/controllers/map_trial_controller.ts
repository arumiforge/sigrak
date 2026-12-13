import type { HttpContext } from '@adonisjs/core/http'
import vine from '@vinejs/vine'
import { settings } from '#configuration/settings'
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

/**
 * The provinces the maps show, `maps.provinces_shown` (D-492: Jawa
 * Tengah only for now). The trial page centres on the first one.
 */
async function provincesShown() {
  return settings.get<string[]>('maps.provinces_shown')
}

const regionSearchValidator = vine.create({
  induk: vine.number().withoutDecimals().positive(),
  cari: vine.string().trim().maxLength(50).optional(),
})

export default class MapTrialController {
  async index(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, ABILITY)
    const view = ctx.request.qs().tampilan === 'sekolah' ? 'own' : 'shared'
    const index = await readTileIndex()
    const [firstProvince] = await provincesShown()
    const province = await RegionLookup.byCode(firstProvince)
    const basemapByDefault = await settings.get<boolean>('maps.basemap_by_default', {
      staffUserId: staff.id,
    })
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
        // Off by default (D-493, `maps.basemap_by_default`, also per person);
        // the page offers the basemap as a switch.
        basemapOn: Boolean(index.basemap) && basemapByDefault,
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
   * region inside the provinces shown with their bounds, for the search.
   */
  async regions(ctx: HttpContext) {
    await authorizeStaff(ctx, ABILITY)
    const { induk, cari } = await ctx.request.validateUsing(regionSearchValidator, {
      data: ctx.request.qs(),
    })
    const rows = await RegionLookup.search(induk, cari ?? '', 100)
    const provinces = await provincesShown()
    const inside = rows.filter((row) =>
      provinces.some((province) => row.code.startsWith(`${province}.`))
    )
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
