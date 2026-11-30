import { DateTime } from 'luxon'
import type { HttpContext } from '@adonisjs/core/http'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import type User from '#models/user'
import type { ActiveMembership } from '#tenancy/active_membership'
import { tenantTransaction } from '#tenancy/tenant_transaction'
import { asReader, visibleInApp } from '#publishing/announcement_feed'
import { currentYear } from '#school_year/academic_years'
import AcademicYear from '#school_year/models/academic_year'
import { loadCalendar } from '#calendar/school_calendar'
import { currentSchoolYear, todayIso } from '#layers/school_years'
import { likePatterns, matchRank, PER_GROUP } from './search_term.js'
import type { SearchResult } from './types.js'

/**
 * Server search of the palette on app. (UX-04, D-506). Each source shows
 * only what its own page would show the person:
 *
 * - Kelas and Guru: the operator only (both pages are operator pages,
 *   D-182, D-241), checked on the membership the request runs as;
 * - Kalender: any member, the school's resolved calendar of the current
 *   academic year as the Kalender page shows it;
 * - Kabar: what `visibleInApp` lets the person read now, also without a
 *   school.
 *
 * School rows are read in one tenant transaction of the active school,
 * so row-level security keeps every other school out as well.
 */
export async function searchApp(ctx: HttpContext, user: User, term: string) {
  const membership = ctx.membership
  const results: SearchResult[] = []

  if (membership) {
    results.push(
      ...(await tenantTransaction(
        async (trx) => [
          ...(membership.role === 'operator' ? await classes(trx, membership, term) : []),
          ...(membership.role === 'operator' ? await teachers(trx, membership, term) : []),
          ...(await calendar(ctx, trx, membership, term)),
        ],
        { schoolId: membership.schoolId, userId: user.id }
      ))
    )
  }
  results.push(...(await kabar(user, term)))
  return results
}

async function classes(
  trx: TransactionClientContract,
  membership: ActiveMembership,
  term: string
): Promise<SearchResult[]> {
  const { contains, prefix } = likePatterns(term)
  const rows = (await trx
    .from('classes as c')
    .join('academic_years as y', 'y.id', 'c.academic_year_id')
    .where('c.school_id', membership.schoolId)
    .whereILike('c.name', contains)
    .orderByRaw('(c.name ILIKE ?) DESC', [prefix])
    .orderBy('y.starts_on', 'desc')
    .orderBy('c.grade', 'asc')
    .orderBy('c.name', 'asc')
    .limit(PER_GROUP)
    .select('c.public_id', 'c.name', 'y.name as year_name')) as {
    public_id: string
    name: string
    year_name: string
  }[]
  return rows.map((row) => ({
    group: 'classes',
    id: row.public_id,
    title: row.name,
    subtitle: row.year_name,
    href: `/kelas/${row.public_id}`,
    icon: 'classes',
  }))
}

/** Active teachers by name; no email (the palette is not the Guru page). */
async function teachers(
  trx: TransactionClientContract,
  membership: ActiveMembership,
  term: string
): Promise<SearchResult[]> {
  const { contains, prefix } = likePatterns(term)
  const rows = (await trx
    .from('school_memberships as m')
    .join('users as u', 'u.id', 'm.user_id')
    .where('m.school_id', membership.schoolId)
    .where('m.role', 'teacher')
    .where('m.status', 'active')
    .whereILike('u.name', contains)
    .orderByRaw('(u.name ILIKE ?) DESC', [prefix])
    .orderBy('u.name', 'asc')
    .limit(PER_GROUP)
    .select('m.public_id', 'u.name')) as { public_id: string; name: string }[]
  return rows.map((row) => ({
    group: 'teachers',
    id: row.public_id,
    title: row.name,
    subtitle: null,
    href: '/guru',
    icon: 'teachers',
  }))
}

/**
 * Entries of the school's calendar for the current academic year (the
 * year the Kalender page opens on). Upcoming entries come before past
 * ones. The page takes only `?tahun=` (the academic year's public id),
 * so the link opens that year; it has no month or date parameter yet.
 */
async function calendar(
  ctx: HttpContext,
  trx: TransactionClientContract,
  membership: ActiveMembership,
  term: string
): Promise<SearchResult[]> {
  const years = await AcademicYear.query({ client: trx })
    .where('school_id', membership.schoolId)
    .orderBy('starts_on', 'asc')
  const year = currentYear(years)
  const view = await loadCalendar(trx, membership.schoolId, year?.name ?? currentSchoolYear())
  const href = year ? `/kalender?tahun=${year.publicId}` : '/kalender'
  const today = todayIso()

  return view.items
    .filter((item) => item.value.kind !== 'setting' && item.value.startsOn !== null)
    .map((item) => ({ item, rank: matchRank(item.value.title, term) }))
    .filter((entry) => entry.rank !== null)
    .sort((a, b) => {
      const pastA = (a.item.value.endsOn ?? a.item.value.startsOn!) < today ? 1 : 0
      const pastB = (b.item.value.endsOn ?? b.item.value.startsOn!) < today ? 1 : 0
      return (
        a.rank! - b.rank! ||
        pastA - pastB ||
        a.item.value.startsOn!.localeCompare(b.item.value.startsOn!)
      )
    })
    .slice(0, PER_GROUP)
    .map(({ item }) => ({
      group: 'calendar',
      id: item.itemKey,
      title: item.value.title,
      subtitle: dateRange(ctx, item.value.startsOn!, item.value.endsOn ?? item.value.startsOn!),
      href,
      icon: 'calendar',
    }))
}

/** `5 Desember 2026`, or `5 Desember 2026 sampai 7 Desember 2026` (EYD V: UI ranges). */
function dateRange(ctx: HttpContext, startsOn: string, endsOn: string) {
  const format = (iso: string) => DateTime.fromISO(iso).setLocale('id').toFormat('d MMMM yyyy')
  if (startsOn === endsOn) return format(startsOn)
  return ctx.i18n.t('calendar.frame.dates', { start: format(startsOn), end: format(endsOn) })
}

/** Kabar the person may read now, newest first after prefix matches; each opens its own page. */
async function kabar(user: User, term: string): Promise<SearchResult[]> {
  const { contains, prefix } = likePatterns(term)
  const rows = (await asReader(user.id, (trx) =>
    visibleInApp(trx, user.id)
      .whereILike('a.title', contains)
      .orderByRaw('(a.title ILIKE ?) DESC', [prefix])
      .orderByRaw('greatest(a.starts_at, a.published_at) DESC')
      .orderBy('a.id', 'desc')
      .limit(PER_GROUP)
      .select('a.slug', 'a.title')
  )) as { slug: string; title: string }[]
  return rows.map((row) => ({
    group: 'kabar',
    id: row.slug,
    title: row.title,
    subtitle: null,
    href: `/kabar/${row.slug}`,
    icon: 'news',
  }))
}
