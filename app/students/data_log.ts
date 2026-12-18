import { maskPhone, normalizeWhatsApp } from '#accounts/phone'
import StudentDataLog, { type DataLogSubject } from '#models/student_data_log'
import { SchoolContext } from '#tenancy/school_context'
import { tenantTransaction } from '#tenancy/tenant_transaction'

/**
 * The change log of pupil data (D-684, attendance design §9): one row
 * per change, in the same transaction as the change. Parent numbers
 * never reach it in full (D-608): values under a phone-like key are
 * masked, and any `+62…` number left in a string is masked too; the
 * table's CHECK refuses a full number as the last wall.
 */

export interface DataLogEntry {
  /** Dotted snake_case: `<subject>.<verb>`, for example `enrollment.created`. */
  action: string
  subjectType: DataLogSubject
  subjectId: number | null
  /** The pupil the entry is about; null for a custom column itself. */
  studentId: number | null
  /** Before and after values, `{ field: { from, to } }` or a plain snapshot. */
  changes: Record<string, unknown>
  /** Shared by the entries of one bulk action (an import). */
  groupId?: string | null
}

const PHONE_KEY = /whatsapp|phone/i
const FULL_NUMBER = /\+62\d{8,}/g

function maskNumber(value: string) {
  return maskPhone(normalizeWhatsApp(value) ?? value) ?? value
}

function maskValue(value: unknown, phoneKey: boolean): unknown {
  if (typeof value === 'string') {
    return phoneKey ? maskNumber(value) : value.replace(FULL_NUMBER, (match) => maskNumber(match))
  }
  if (Array.isArray(value)) return value.map((item) => maskValue(item, phoneKey))
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    return Object.fromEntries(
      Object.entries(value).map(([key, inner]) => [
        key,
        maskValue(inner, phoneKey || PHONE_KEY.test(key)),
      ])
    )
  }
  return value
}

/** `changes` with every parent number masked (`0812-****-7890`). */
export function maskChanges(changes: Record<string, unknown>): Record<string, unknown> {
  return maskValue(changes, false) as Record<string, unknown>
}

/** Writes one log row in the open tenant transaction (or its own), as the context's user. */
export function logStudentData(entry: DataLogEntry): Promise<StudentDataLog> {
  return tenantTransaction(() =>
    StudentDataLog.create({
      action: entry.action,
      subjectType: entry.subjectType,
      subjectId: entry.subjectId,
      studentId: entry.studentId,
      changes: maskChanges(entry.changes),
      groupId: entry.groupId ?? null,
      actorUserId: SchoolContext.current()?.userId ?? null,
    })
  )
}
