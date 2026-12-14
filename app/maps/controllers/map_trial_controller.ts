import type { HttpContext } from '@adonisjs/core/http'
import vine from '@vinejs/vine'
import { Exception } from '@adonisjs/core/exceptions'
import { features } from '#configuration/features/service'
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
 * The Global switch `features.map_trial` (RS-74, D-576) closes the page
 * and its tiles: off, every route answers 404.
 */

const ABILITY = 'system_health.view'

/** The trial page's ability, then its switch (Global only: no school context). */
async function authorize(ctx: HttpContext) {
  const staff = await authorizeStaff(ctx, ABILITY)
  if (!(await features.enabled('features.map_trial'))) {
    throw new Exception('Not found', { status: 404, code: 'E_FEATURE_OFF' })
  }
  return staff
}

/** Lower bounds of the colour steps after the first, per level (`maps.count_breaks`). */
type CountBreaks = { village: number[]; district: number[]; regency: number[] }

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
    const staff = await authorize(ctx)
    const view = ctx.request.qs().tampilan === 'sekolah' ? 'own' : 'shared'
    const index = await readTileIndex()
    const [firstProvince] = await provincesShown()
    const province = await RegionLookup.byCode(firstProvince)
    const basemapByDefault = await settings.get<boolean>('maps.basemap_by_default', {
      staffUserId: staff.id,
    })
    const route = (file: string) => `/peta-uji-coba/ubin/${file}`
    // The legend and the fill colours: "<limit" first, then the steps per level (D-437, D-493).
    const steps = await settings.getMany(['privacy.small_count_limit', 'maps.count_breaks'])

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
      countSteps: {
        limit: steps['privacy.small_count_limit'] as number,
        breaks: steps['maps.count_breaks'] as CountBreaks,
      },
      counts: ctx.inertia.defer(() => demoCounts(view)),
    })
  }

  /** GET /peta-uji-coba/ubin/{file}: an archive with Range support. */
  async tiles(ctx: HttpContext) {
    await authorize(ctx)
    return serveArchive(ctx, ctx.params.file)
  }

  /**
   * GET /peta-uji-coba/wilayah?induk={id}&cari={prefix}: children of a
   * region inside the provinces shown with their bounds, for the search.
   */
  async regions(ctx: HttpContext) {
    await authorize(ctx)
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
