import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'
import { regionReviewer } from '#regions/access'
import { SchoolDirectory } from '#regions/school_directory'
import { directorySearchValidator } from '#regions/validators'
import { SCHOOL_LEVELS, type SchoolLevel } from '#levels/school_levels'
import { offeredLevels } from '#levels/level_service'

/**
 * Direktori Sekolah on admin.: NPSN lookup (what the school form fills,
 * D-169) and the directory size per kabupaten/kota, with a count per
 * level (`byLevel`) for the levels in `levels`.
 */
export default class SchoolDirectoryController {
  async index(ctx: HttpContext) {
    regionReviewer(ctx)
    const { npsn } = await ctx.request.validateUsing(directorySearchValidator, {
      data: ctx.request.qs(),
    })
    const query = npsn ?? ''
    const valid = /^\d{8}$/.test(query)

    return ctx.inertia.render('admin/school_directory', {
      query,
      invalid: query !== '' && !valid,
      result: valid ? await SchoolDirectory.lookup(query) : null,
      ...(await summary()),
    })
  }

  /**
   * JSON for the console's school form: GET /direktori-sekolah/{npsn}.
   */
  async show(ctx: HttpContext) {
    regionReviewer(ctx)
    const result = await SchoolDirectory.lookup(ctx.params.npsn)
    if (!result) {
      return ctx.response.notFound({ message: ctx.i18n.t('regions.directory.not_found') })
    }
    return result
  }
}

async function summary() {
  const rows = (await db
    .from('school_directory_entries as e')
    .leftJoin('regions as r', 'r.id', 'e.region_id')
    .leftJoin('schools as s', 's.npsn', 'e.npsn')
    .whereNull('e.removed_at')
    .groupBy('e.regency_name', 'e.province_name', 'r.kemendagri_code')
    .orderBy('e.regency_name')
    .select(
      'e.regency_name as regency',
      'e.province_name as province',
      'r.kemendagri_code as code',
      db.raw('count(*)::int as total'),
      // One count per level (D-618): level_sd, level_mi, …
      ...SCHOOL_LEVELS.map((level) =>
        db.raw('count(*) FILTER (WHERE e.level = ?)::int as ??', [level, `level_${level}`])
      ),
      db.raw('count(*) FILTER (WHERE e.district_id IS NULL)::int as without_district'),
      db.raw(
        'count(*) FILTER (WHERE e.village IS NOT NULL AND e.village_id IS NULL)::int as without_village'
      ),
      db.raw('count(s.id)::int as customers'),
      db.raw('max(e.fetched_on)::text as fetched_on')
    )) as {
    regency: string
    province: string
    code: string | null
    total: number
    [levelCount: `level_${string}`]: number
    without_district: number
    without_village: number
    customers: number
    fetched_on: string
  }[]

  // Columns: the offered levels, and any other level the directory holds.
  const levels = SCHOOL_LEVELS.filter(
    (level) => offeredLevels().includes(level) || rows.some((row) => row[`level_${level}`] > 0)
  )
  const regencies = rows.map((row) => ({
    regency: row.regency,
    province: row.province,
    code: row.code,
    total: row.total,
    byLevel: Object.fromEntries(
      SCHOOL_LEVELS.map((level) => [level, row[`level_${level}`] ?? 0])
    ) as Record<SchoolLevel, number>,
    withoutDistrict: row.without_district,
    withoutVillage: row.without_village,
    customers: row.customers,
    fetchedOn: row.fetched_on,
  }))
  return { regencies, levels }
}
