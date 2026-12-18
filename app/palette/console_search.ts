import StaffUser from '#models/staff_user'
import User from '#models/user'
import { applySchoolScope, applyUserScope, schoolScopeOf, staffCan } from '#staff/access'
import { staffReadTransaction } from '#tenancy/tenant_transaction'
import { likePatterns, PER_GROUP } from './search_term.js'
import type { SearchResult } from './types.js'
import type { ResolvedContext, Translate } from '#configuration/shared/console_context'
import { regionResults, settingChangeResults, settingResults } from './console_context_search.js'

/**
 * Server search of the palette on admin. (UX-04, D-506): Sekolah,
 * Wilayah, Pengguna, Staf, Permintaan bantuan, Pengaturan and usulan
 * (RS-77 part b, `console_context_search.ts`), each only with its view
 * ability and inside the same scope as its console list (D-338, D-502),
 * so the palette never shows a row the list page would hide. School
 * rows are read as read-only staff, as on the console pages. The `id`
 * of a row is its console URL (these records have no public id; the
 * console addresses them by that URL already).
 */
export async function searchConsole(
  staff: StaffUser,
  term: string,
  options: { t: Translate; context: ResolvedContext | null }
) {
  const { t, context } = options
  const sources = [
    staffCan(staff, 'schools.view') ? () => schools(staff, term) : null,
    () => regionResults(staff, term, t),
    staffCan(staff, 'users.view') ? () => users(staff, term) : null,
    staffCan(staff, 'staff.view') ? () => staffMembers(term) : null,
    staffCan(staff, 'help_requests.view') ? () => helpRequests(staff, term) : null,
    context ? () => settingResults(staff, term, t, context) : null,
    () => settingChangeResults(staff, term, t),
  ]
  const results: SearchResult[] = []
  for (const source of sources) {
    if (source) results.push(...(await source()))
  }
  return results
}

/** As Konsol > Sekolah: name, or the exact NPSN, inside the `schools.view` scope. */
async function schools(staff: StaffUser, term: string): Promise<SearchResult[]> {
  const scope = schoolScopeOf(staff, 'schools.view')
  const { contains, prefix } = likePatterns(term)
  const rows = (await staffReadTransaction((trx) => {
    const query = trx
      .from('schools as s')
      .where((where) => where.whereILike('s.name', contains).orWhere('s.npsn', term))
      .orderByRaw('(s.name ILIKE ?) DESC', [prefix])
      .orderBy('s.name', 'asc')
      .limit(PER_GROUP)
      .select('s.id', 's.name', 's.npsn')
    return applySchoolScope(query, scope, 's')
  })) as { id: number; name: string; npsn: string | null }[]
  return rows.map((row) => {
    const href = `/sekolah/${row.id}`
    return {
      group: 'schools',
      id: href,
      title: row.name,
      subtitle: row.npsn ? `NPSN ${row.npsn}` : null,
      href,
      icon: 'school',
    }
  })
}

/**
 * As Konsol > Pengguna: name or email inside the `users.view` scope.
 * The list has no page per user; the row opens the list searched for
 * that email, which shows exactly that person.
 */
async function users(staff: StaffUser, term: string): Promise<SearchResult[]> {
  const scope = schoolScopeOf(staff, 'users.view')
  const { contains, prefix } = likePatterns(term)
  const rows = await staffReadTransaction((trx) =>
    User.query({ client: trx })
      .where((where) =>
        where
          .whereILike('name', contains)
          .orWhereILike('email', contains)
          .orWhereILike('username', contains)
      )
      .if(!scope.all, (query) => applyUserScope(query, scope))
      .orderByRaw('(name ILIKE ?) DESC', [prefix])
      .orderBy('name', 'asc')
      .limit(PER_GROUP)
  )
  return rows.map((user) => {
    const key = user.email ?? user.username ?? ''
    const href = `/pengguna?q=${encodeURIComponent(key)}`
    return {
      group: 'users',
      id: href,
      title: user.name,
      subtitle: key,
      href,
      icon: 'users',
    }
  })
}

/** As Konsol > Staf (no scope: every staff member sees the whole team list). */
async function staffMembers(term: string): Promise<SearchResult[]> {
  const { contains, prefix } = likePatterns(term)
  const rows = await StaffUser.query()
    .where((where) => where.whereILike('name', contains).orWhereILike('email', contains))
    .orderByRaw('(name ILIKE ?) DESC', [prefix])
    .orderBy('name', 'asc')
    .limit(PER_GROUP)
  return rows.map((member) => {
    const href = `/staf/${member.id}`
    return {
      group: 'staff',
      id: href,
      title: member.name,
      subtitle: member.email,
      href,
      icon: 'staff',
    }
  })
}

/**
 * As Konsol > Permintaan bantuan: the message, the school or the
 * sender's name, inside the `help_requests.view` scope (a request
 * without a school only for unlimited scopes). The title is the start
 * of the message, as the list's excerpt.
 */
async function helpRequests(staff: StaffUser, term: string): Promise<SearchResult[]> {
  const scope = schoolScopeOf(staff, 'help_requests.view')
  const { contains, prefix } = likePatterns(term)
  const rows = (await staffReadTransaction((trx) => {
    const query = trx
      .from('help_requests as h')
      .leftJoin('schools as s', 's.id', 'h.school_id')
      .leftJoin('users as u', 'u.id', 'h.user_id')
    if (!scope.all) {
      query.whereNotNull('h.school_id')
      applySchoolScope(query, scope, 's')
    }
    return query
      .where((where) =>
        where
          .whereILike('h.message', contains)
          .orWhereILike('s.name', contains)
          .orWhereILike('u.name', contains)
      )
      .orderByRaw('(h.message ILIKE ? OR s.name ILIKE ? OR u.name ILIKE ?) DESC', [
        prefix,
        prefix,
        prefix,
      ])
      .orderBy('h.created_at', 'desc')
      .orderBy('h.id', 'desc')
      .limit(PER_GROUP)
      .select('h.id', 'h.public_id', 'h.message', 's.name as school_name', 'u.name as sender_name')
  })) as {
    id: number
    public_id: string
    message: string
    school_name: string | null
    sender_name: string | null
  }[]
  return rows.map((row) => ({
    group: 'help_requests',
    id: row.public_id,
    title: excerpt(row.message),
    subtitle: row.school_name ?? row.sender_name,
    href: `/bantuan/${row.id}`,
    icon: 'support',
  }))
}

function excerpt(message: string) {
  const line = message.replace(/\s+/g, ' ').trim()
  return line.length > 80 ? `${line.slice(0, 79)}…` : line
}
