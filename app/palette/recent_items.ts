import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import type StaffUser from '#models/staff_user'
import type User from '#models/user'
import {
  staffReadTransaction,
  staffTransaction,
  tenantTransaction,
} from '#tenancy/tenant_transaction'

/**
 * Terakhir dibuka (UX-04, D-506): the last pages and records a person
 * opened, kept on the server in `recent_items`. Only the newest
 * RECENT_LIMIT rows per owner stay; each write deletes the rest. On
 * app. the list belongs to the person and the school the request runs
 * as (null without a school), in a tenant transaction for exactly that
 * pair (row-level security allows nothing else); on admin. to the staff
 * member, through the staff roles.
 */
export const RECENT_LIMIT = 8

/** Who a list belongs to: a school user in a school (or none), or a staff member. */
export type RecentOwner =
  { kind: 'user'; user: User; schoolId: number | null } | { kind: 'staff'; staff: StaffUser }

export interface RecentEntry {
  href: string
  title: string
  icon: string
  kind: 'page' | 'record'
}

type Row = RecentEntry & { opened_at: Date }

/** The owner as SQL (with its bindings) and the school column's value for an insert. */
function ownerFilter(owner: RecentOwner) {
  if (owner.kind === 'staff') {
    return {
      sql: 'staff_user_id = ?',
      bindings: [owner.staff.id],
      school: 'NULL',
      schoolBindings: [],
    }
  }
  return owner.schoolId === null
    ? {
        sql: 'user_id = ? AND school_id IS NULL',
        bindings: [owner.user.id],
        school: 'NULL',
        schoolBindings: [],
      }
    : {
        sql: 'user_id = ? AND school_id = ?',
        bindings: [owner.user.id, owner.schoolId],
        school: '?',
        schoolBindings: [owner.schoolId],
      }
}

function read<T>(owner: RecentOwner, work: (trx: TransactionClientContract) => Promise<T>) {
  if (owner.kind === 'staff') return staffReadTransaction(work)
  return tenantTransaction(work, { schoolId: owner.schoolId, userId: owner.user.id })
}

function write<T>(owner: RecentOwner, work: (trx: TransactionClientContract) => Promise<T>) {
  if (owner.kind === 'staff') return staffTransaction(work)
  return tenantTransaction(work, { schoolId: owner.schoolId, userId: owner.user.id })
}

/** The owner's list, newest first. */
export async function recentItemsOf(owner: RecentOwner) {
  const filter = ownerFilter(owner)
  const rows = (await read(owner, (trx) =>
    trx
      .from('recent_items')
      .whereRaw(filter.sql, filter.bindings)
      .orderBy('opened_at', 'desc')
      .orderBy('id', 'desc')
      .limit(RECENT_LIMIT)
      .select('href', 'title', 'icon', 'kind', 'opened_at')
  )) as Row[]
  return rows.map((row) => ({
    href: row.href,
    title: row.title,
    icon: row.icon,
    kind: row.kind,
    openedAt: new Date(row.opened_at).toISOString(),
  }))
}

/**
 * Adds an opened page, or moves it to the top with its latest title,
 * then keeps only the newest RECENT_LIMIT rows. `clock_timestamp()`
 * rather than `now()`, so two opens in quick succession keep their order.
 */
export async function rememberRecentItem(owner: RecentOwner, entry: RecentEntry) {
  const filter = ownerFilter(owner)
  await write(owner, async (trx) => {
    const values = [entry.href, entry.title, entry.icon, entry.kind]
    if (owner.kind === 'staff') {
      await trx.rawQuery(
        `INSERT INTO recent_items (staff_user_id, school_id, href, title, icon, kind, opened_at, created_at, updated_at)
         VALUES (?, NULL, ?, ?, ?, ?, clock_timestamp(), clock_timestamp(), clock_timestamp())
         ON CONFLICT (staff_user_id, href) WHERE staff_user_id IS NOT NULL
         DO UPDATE SET title = EXCLUDED.title, icon = EXCLUDED.icon, kind = EXCLUDED.kind,
                       opened_at = EXCLUDED.opened_at, updated_at = EXCLUDED.updated_at`,
        [owner.staff.id, ...values]
      )
    } else {
      await trx.rawQuery(
        `INSERT INTO recent_items (user_id, school_id, href, title, icon, kind, opened_at, created_at, updated_at)
         VALUES (?, ${filter.school}, ?, ?, ?, ?, clock_timestamp(), clock_timestamp(), clock_timestamp())
         ON CONFLICT (user_id, school_id, href) WHERE user_id IS NOT NULL
         DO UPDATE SET title = EXCLUDED.title, icon = EXCLUDED.icon, kind = EXCLUDED.kind,
                       opened_at = EXCLUDED.opened_at, updated_at = EXCLUDED.updated_at`,
        [owner.user.id, ...filter.schoolBindings, ...values]
      )
    }
    await trx.rawQuery(
      `DELETE FROM recent_items WHERE id IN (
         SELECT id FROM recent_items WHERE ${filter.sql}
          ORDER BY opened_at DESC, id DESC OFFSET ${RECENT_LIMIT})`,
      filter.bindings
    )
  })
}

/** "Hapus riwayat": empties the owner's list (on app. for this school only). */
export async function clearRecentItems(owner: RecentOwner) {
  const filter = ownerFilter(owner)
  await write(owner, (trx) =>
    trx.from('recent_items').whereRaw(filter.sql, filter.bindings).delete()
  )
}
