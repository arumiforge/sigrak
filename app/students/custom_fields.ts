import { features } from '#configuration/features/service'
import { settings } from '#configuration/settings'
import StudentCustomField from '#models/student_custom_field'
import { MissingSchoolContextException, SchoolContext } from '#tenancy/school_context'
import { tenantTransaction } from '#tenancy/tenant_transaction'
import { StudentRuleError } from './errors.js'

/**
 * Room for custom columns on pupil records (D-614, D-681): the switch
 * `features.student_custom_columns` and the cap
 * `students.custom_columns.max` (registry `students.ts`), both read for
 * the context's school. Archived fields do not count. The field editor
 * (part c) calls `assertCustomFieldRoom` before adding a field; the
 * database does not hold the cap.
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

export function customFieldRoom(): Promise<CustomFieldRoom> {
  return tenantTransaction(async () => {
    const context = { schoolId: schoolId() }
    // One after another: they share the transaction's connection.
    const enabled = await features.enabled('features.student_custom_columns', context)
    const max = await settings.get<number>('students.custom_columns.max', context)
    const used = await StudentCustomField.query()
      .whereNull('archived_at')
      .count('* as total')
      .first()
    const count = Number(used?.$extras.total ?? 0)
    return { enabled, used: count, max, left: Math.max(max - count, 0) }
  })
}

/** Throws `custom_columns_off` or `custom_columns_full` when no field may be added. */
export async function assertCustomFieldRoom(): Promise<CustomFieldRoom> {
  const room = await customFieldRoom()
  if (!room.enabled) throw new StudentRuleError('custom_columns_off')
  if (room.left === 0) throw new StudentRuleError('custom_columns_full', null, { max: room.max })
  return room
}
