import { features } from '#configuration/features/service'
import { settings } from '#configuration/settings'
import StudentCustomField from '#models/student_custom_field'
import { MissingSchoolContextException, SchoolContext } from '#tenancy/school_context'
import { tenantTransaction } from '#tenancy/tenant_transaction'
import { StudentRuleError } from './errors.js'

/**
 * Room for custom columns on pupil records (D-614, D-685): the switch
 * `features.student_custom_columns` and the cap
 * `students.custom_columns.max` (registry `students.ts`), both read for
 * the context's school. Archived fields do not count. The database does
 * not hold the cap, so the check takes a per-school, transaction-level
 * advisory lock first: two schools' editors never wait on each other,
 * while two adds for one school run one after the other and the second
 * counts the first's field. The field editor (part c) adds or
 * un-archives a field inside `withCustomFieldRoom`, so the check and the
 * insert share the transaction that holds the lock.
 */

export interface CustomFieldRoom {
  enabled: boolean
  used: number
  max: number
  left: number
}

function schoolId() {
  const id = SchoolContext.current()?.schoolId
  if (id === null || id === undefined) throw new MissingSchoolContextException()
  return id
}

/** The free room, read in the open tenant transaction (or its own); no lock. */
export function customFieldRoom(): Promise<CustomFieldRoom> {
  return tenantTransaction(() => readRoom())
}

async function readRoom(): Promise<CustomFieldRoom> {
  const context = { schoolId: schoolId() }
  // One after another: they share the transaction's connection.
  const enabled = await features.enabled('features.student_custom_columns', context)
  const max = await settings.get<number>('students.custom_columns.max', context)
  const used = await StudentCustomField.query().whereNull('archived_at').count('* as total').first()
  const count = Number(used?.$extras.total ?? 0)
  return { enabled, used: count, max, left: Math.max(max - count, 0) }
}

/**
 * Takes the school's custom column lock in the open tenant transaction
 * (or its own), then throws `custom_columns_off` or
 * `custom_columns_full` when no field may be added. The lock holds until
 * that transaction ends: called on its own, it only answers a question;
 * call it in the transaction that inserts, or use `withCustomFieldRoom`.
 */
export function assertCustomFieldRoom(): Promise<CustomFieldRoom> {
  return tenantTransaction(async (trx) => {
    await trx.rawQuery('SELECT pg_advisory_xact_lock(hashtext(?))', [
      `student_custom_fields:${schoolId()}`,
    ])
    const room = await readRoom()
    if (!room.enabled) throw new StudentRuleError('custom_columns_off')
    if (room.left === 0) throw new StudentRuleError('custom_columns_full', null, { max: room.max })
    return room
  })
}

/**
 * Runs `work` (the insert or un-archive of one field) after
 * `assertCustomFieldRoom`, in the same tenant transaction, so the cap
 * holds when two adds for one school run at once.
 */
export function withCustomFieldRoom<T>(work: (room: CustomFieldRoom) => Promise<T>): Promise<T> {
  return tenantTransaction(async () => work(await assertCustomFieldRoom()))
}
