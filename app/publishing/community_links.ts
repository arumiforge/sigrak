import db from '@adonisjs/lucid/services/db'
import type { ModelQueryBuilderContract } from '@adonisjs/lucid/types/model'
import CommunityLink from '#models/community_link'
import type StaffUser from '#models/staff_user'
import { earlyAccessRegions } from '#early_access/access'
import { logStaffActivity } from '#accounts/activity_log'
import { asReader } from '#publishing/announcement_feed'
import type { TargetRole } from '#publishing/announcement_rules'

/**
 * SIGRAK community links (D-502, D-504): the main SIGRAK channel,
 * WhatsApp groups per region or role, or other https links, managed on
 * Konsol › Pengaturan › Tautan komunitas with `community_links.manage`
 * (every change logged):
 *
 * - Owner and Admin manage every link: the main channel, links valid
 *   everywhere and every region.
 * - Koordinator wilayah manages only WhatsApp group links
 *   (`https://chat.whatsapp.com/…`) limited to a region inside their
 *   scope (the region itself or one below it). They see only those
 *   links; any other link is "not found" for them. A scope that is only
 *   a school list reaches no link (403), as in early access.
 *
 * A link has a label, an https URL, an audience (roles; none = every
 * role), a region (province, kabupaten/kota or kecamatan; none = every
 * region), an order and an active switch.
 *
 * Who sees a link: signed-in school users only (approved or invited
 * accounts; never the public, never applicants still waiting), when one
 * of their places matches: an active membership (role, the school's
 * kecamatan, kabupaten/kota or province), an approved pengawas
 * assignment (role `supervisor`), or for a teacher without a school
 * their home school from the beta application (`teacher_home_schools`,
 * role `teacher`).
 */
export type CommunityLinkInput = {
  label: string
  url: string
  audienceRoles: TargetRole[]
  regionId: number | null
  sortOrder: number
  active: boolean
}

const FIELDS = ['label', 'url', 'audienceRoles', 'regionId', 'sortOrder', 'active'] as const

/** Field-level changes for the log (the URL is not personal data). */
function changesOf(before: CommunityLink | null, after: CommunityLinkInput) {
  const changes: Record<string, unknown> = {}
  for (const field of FIELDS) {
    const from = before ? before[field] : null
    const to = after[field]
    if (JSON.stringify(from) !== JSON.stringify(to)) changes[field] = { from, to }
  }
  return changes
}

/** A WhatsApp group invite link, the only kind a Koordinator wilayah manages (D-504). */
export const WHATSAPP_GROUP_URL = /^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9]+\/?$/

/** The regions the staff member's links are limited to, or null for every link. */
export function communityLinkRegions(staff: StaffUser) {
  return earlyAccessRegions(staff, 'community_links.manage')
}

/**
 * Limits a query on `community_links` to the links the staff member
 * manages: all for unlimited staff; for region-bound staff the links
 * whose region lies inside their scope (never the ones valid
 * everywhere).
 */
function applyLinkScope(query: ModelQueryBuilderContract<typeof CommunityLink>, staff: StaffUser) {
  const regions = communityLinkRegions(staff)
  if (regions === null) return query
  if (regions.length === 0) return query.whereRaw('false')
  return query.whereRaw(
    `EXISTS (SELECT 1 FROM regions r LEFT JOIN regions p ON p.id = r.parent_id
              WHERE r.id = community_links.region_id
                AND (r.id = ANY(?::bigint[]) OR r.parent_id = ANY(?::bigint[])
                     OR p.parent_id = ANY(?::bigint[])))`,
    [regions, regions, regions]
  )
}

export function listCommunityLinks(staff: StaffUser) {
  return applyLinkScope(
    CommunityLink.query().orderBy('sort_order', 'asc').orderBy('id', 'asc'),
    staff
  )
}

/**
 * Creates a link (id null) or changes one; returns false when nothing
 * changed. A link outside the staff member's scope is not found (404).
 * The caller checks the new region and URL (D-504).
 */
export async function saveCommunityLink(
  staff: StaffUser,
  id: number | null,
  input: CommunityLinkInput
) {
  return db.transaction(async (trx) => {
    const before = id
      ? await applyLinkScope(
          CommunityLink.query({ client: trx }).where('id', id).forUpdate(),
          staff
        ).firstOrFail()
      : null
    const changes = changesOf(before, input)
    if (before && Object.keys(changes).length === 0) return false
    const row = before ?? new CommunityLink()
    row.useTransaction(trx)
    row.merge({ ...input, audienceRoles: [...new Set(input.audienceRoles)] })
    row.updatedByStaffId = staff.id
    await row.save()
    await logStaffActivity(
      staff,
      before ? 'community_link.update' : 'community_link.create',
      'community_link',
      row.id,
      changes,
      trx
    )
    return true
  })
}

export async function deleteCommunityLink(staff: StaffUser, id: number) {
  return db.transaction(async (trx) => {
    const row = await applyLinkScope(
      CommunityLink.query({ client: trx }).where('id', id).forUpdate(),
      staff
    ).firstOrFail()
    await row.useTransaction(trx).delete()
    await logStaffActivity(
      staff,
      'community_link.delete',
      'community_link',
      id,
      { label: row.label },
      trx
    )
  })
}

/** The places of one user: role and the kecamatan, kabupaten/kota and province per row. */
const PLACES_SQL = `
  SELECT m.role::text AS role, s.region_id, s.district_id, r.parent_id AS province_id
    FROM school_memberships m
    JOIN schools s ON s.id = m.school_id
    LEFT JOIN regions r ON r.id = s.region_id
   WHERE m.user_id = ? AND m.status = 'active'
  UNION ALL
  SELECT 'supervisor', s.region_id, s.district_id, r.parent_id
    FROM supervisor_assignments a
    JOIN schools s ON s.id = a.school_id
    LEFT JOIN regions r ON r.id = s.region_id
   WHERE a.user_id = ? AND a.status = 'approved'
     AND (a.ended_on IS NULL OR a.ended_on >= (now() AT TIME ZONE 'Asia/Jakarta')::date)
  UNION ALL
  SELECT 'teacher', h.region_id, h.district_id, r.parent_id
    FROM (SELECT 1) AS one
    LEFT JOIN teacher_home_schools h ON h.user_id = ?
    LEFT JOIN regions r ON r.id = h.region_id
   WHERE NOT EXISTS (
           SELECT 1 FROM school_memberships m2 WHERE m2.user_id = ? AND m2.status = 'active')
     AND NOT EXISTS (
           SELECT 1 FROM supervisor_assignments a2
            WHERE a2.user_id = ? AND a2.status = 'approved'
              AND (a2.ended_on IS NULL
                   OR a2.ended_on >= (now() AT TIME ZONE 'Asia/Jakarta')::date))`

/** How many times PLACES_SQL names the user. */
const PLACE_BINDINGS = 5

/**
 * The active links a school user sees, in order. Memberships and
 * pengawas assignments have row-level security, so the query runs in
 * the reader's tenant transaction (like Kabar, R3-12).
 */
export async function communityLinksFor(userId: number) {
  const rows = await asReader(userId, async (trx) => {
    const result = await trx.rawQuery(
      `SELECT c.id, c.label, c.url
         FROM community_links c
        WHERE c.active
          AND EXISTS (
                SELECT 1 FROM (${PLACES_SQL}) p
                 WHERE (cardinality(c.audience_roles) = 0 OR p.role = ANY(c.audience_roles))
                   AND (c.region_id IS NULL
                        OR c.region_id IN (p.region_id, p.district_id, p.province_id)))
        ORDER BY c.sort_order ASC, c.id ASC`,
      Array.from({ length: PLACE_BINDINGS }, () => userId)
    )
    return result.rows as { id: number; label: string; url: string }[]
  })
  return rows.map((row) => ({ id: Number(row.id), label: row.label, url: row.url }))
}
