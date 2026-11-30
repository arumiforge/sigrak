import db from '@adonisjs/lucid/services/db'
import type StaffUser from '#models/staff_user'
import { regionsById } from '#publishing/views'
import { earlyAccessRegions, type RegionBoundAbility } from '#early_access/access'

/**
 * Regions for early access (D-502): the region a link or a community
 * link is limited to, and where a school lies.
 *
 * - A limit is one region (province, kabupaten/kota or kecamatan, the
 *   levels a staff scope can name) or null for every region.
 * - A place is the kecamatan, kabupaten/kota and province of a school;
 *   a school lies inside a limit when its place holds the limit's id.
 * - Region-bound staff (Penjualan, Koordinator wilayah) may only pick
 *   a region inside their scope: the region itself or one of its
 *   ancestors is in the scope.
 */
export const SCOPE_LEVELS = ['province', 'regency', 'district'] as const

/** The region and its ancestors (kecamatan → kabupaten/kota → province). */
export async function regionChain(regionId: number): Promise<number[]> {
  const row = (await db
    .from('regions as r')
    .leftJoin('regions as p', 'p.id', 'r.parent_id')
    .where('r.id', regionId)
    .select('r.id', 'r.parent_id', 'p.parent_id as grandparent_id')
    .first()) as { id: number; parent_id: number | null; grandparent_id: number | null } | null
  if (!row) return []
  return [row.id, row.parent_id, row.grandparent_id].filter((id) => id !== null).map(Number)
}

/** The place of a school: its kabupaten/kota, kecamatan and province ids. */
export async function placeOf(school: { regionId: number | null; districtId: number | null }) {
  const ids = new Set<number>()
  if (school.districtId) ids.add(Number(school.districtId))
  if (school.regionId) for (const id of await regionChain(school.regionId)) ids.add(id)
  return [...ids]
}

/** Whether a school's place lies inside a limit (null: every region). */
export function insideRegion(limit: number | null, place: number[]) {
  return limit === null || place.includes(Number(limit))
}

/** A region a limit may name: an active province, kabupaten/kota or kecamatan. */
export async function scopeRegion(regionId: number) {
  const row = await db
    .from('regions')
    .where('id', regionId)
    .where('status', 'active')
    .whereIn('level', [...SCOPE_LEVELS])
    .select('id')
    .first()
  return row ? Number(row.id) : null
}

/**
 * Whether the staff member may limit something to `regionId` with
 * `ability`: unlimited staff may pick any region or none (null);
 * region-bound staff only a region inside their scope, never "every
 * region".
 */
export async function mayUseRegion(
  staff: StaffUser,
  ability: RegionBoundAbility,
  regionId: number | null
) {
  const regions = earlyAccessRegions(staff, ability)
  if (regions === null) return true
  if (regionId === null) return false
  const chain = await regionChain(regionId)
  return chain.some((id) => regions.includes(id))
}

/**
 * Regions to pick, as JSON for the console pickers: matching names,
 * provinces first, limited to `within` (region ids and everything under
 * them) when given.
 */
export async function searchScopeRegions(term: string, within: number[] | null) {
  const query = db
    .from('regions as r')
    .leftJoin('regions as p', 'p.id', 'r.parent_id')
    .where('r.status', 'active')
    .whereIn('r.level', [...SCOPE_LEVELS])
    .whereILike('r.name', `%${term}%`)
    .orderByRaw(`array_position(ARRAY['province', 'regency', 'district'], r.level::text)`)
    .orderBy('r.name', 'asc')
    .limit(20)
    .select('r.id')
  if (within !== null) {
    const area = within.length > 0 ? within : [0]
    query.where((where) =>
      where.whereIn('r.id', area).orWhereIn('r.parent_id', area).orWhereIn('p.parent_id', area)
    )
  }
  const ids = ((await query) as { id: number }[]).map((row) => Number(row.id))
  const views = await regionsById(ids)
  return ids.flatMap((id) => views.get(id) ?? [])
}

/** One region for a page (picker value and list labels), or null. */
export async function regionView(regionId: number | null) {
  if (regionId === null) return null
  const views = await regionsById([regionId])
  return views.get(Number(regionId)) ?? null
}
