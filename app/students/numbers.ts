import Student from '#models/student'
import { tenantTransaction } from '#tenancy/tenant_transaction'
import { type Cell, type Parsed, digitsOf, isBlank, textOf } from '../imports/values.js'
import { logStudentData } from './data_log.js'
import { studentDbError } from './errors.js'

/**
 * NISN and NIS of a pupil (RS-91; D-686, D-687, D-694): the rules the
 * import and the correction on the pupil page share, and the correction
 * itself.
 */

export const NISN_LENGTH = 10
export const NIS_MAX = 30

/** A NISN: exactly ten digits. */
export function parseNisn(cell: Cell): Parsed<string> {
  return digitsOf(cell, NISN_LENGTH)
}

/** The school's own number: free text without control characters, at most 30 characters. */
export function parseNis(cell: Cell): Parsed<string> {
  return textOf(cell, { max: NIS_MAX })
}

/** A NIS as compared between pupils: outer spaces and letter case do not count (D-686). */
export const nisKey = (nis: string) => nis.trim().toLocaleLowerCase('id')

export const NUMBER_FIELDS = ['nisn', 'nis'] as const
export type NumberField = (typeof NUMBER_FIELDS)[number]

/** A form's raw values: null or blank clears the number, a missing field keeps it. */
export type NumbersInput = Partial<Record<NumberField, unknown>>

/** The numbers a correction cannot take, each with its lang key and values. */
export class NumbersInvalidError extends Error {
  constructor(
    readonly fields: Partial<
      Record<NumberField, { key: string; params: Record<string, string | number> }>
    >
  ) {
    super('The pupil numbers are not valid')
  }
}

const PARSERS: Record<NumberField, (cell: Cell) => Parsed<string>> = {
  nisn: parseNisn,
  nis: parseNis,
}

function parseNumbers(input: NumbersInput) {
  const values: Partial<Record<NumberField, string | null>> = {}
  const fields: NumbersInvalidError['fields'] = {}
  for (const field of NUMBER_FIELDS) {
    const raw = input[field]
    if (raw === undefined) continue
    // Anything but text (a JSON number or list) is refused like a cell that is not text.
    const cell: Cell = raw === null || typeof raw === 'string' ? raw : false
    if (isBlank(cell)) {
      values[field] = null
      continue
    }
    const parsed = PARSERS[field](cell)
    if (parsed.ok) values[field] = parsed.value
    else {
      fields[field] = {
        key: `students.numbers.errors.${field}_${parsed.reason}`,
        params: parsed.params ?? {},
      }
    }
  }
  if (Object.keys(fields).length > 0) throw new NumbersInvalidError(fields)
  return values
}

/**
 * Corrects the NISN and NIS of the pupil with `publicId` (404 outside
 * the context's school). The pupil's row is locked first (`FOR NO KEY
 * UPDATE`, as every enrolment write does), so the log's `from` is the
 * value that was replaced; one log row holds the numbers that changed,
 * and nothing is written when none did. Letter case counts here, unlike
 * in the import's matching: the operator may be correcting just that. A
 * number another pupil has is a `StudentRuleError` (`nisn_taken`,
 * `nis_taken`), without the database detail. The caller checks the
 * right (operator, D-694).
 */
export async function correctNumbers(publicId: string, input: NumbersInput): Promise<void> {
  try {
    await tenantTransaction(async () => {
      const query = Student.query()
        .select('id', 'public_id', 'school_id', 'nisn', 'nis')
        .where('public_id', publicId)
      // Lucid has no `forNoKeyUpdate`; the knex builder of the same scoped query has.
      query.knexQuery.forNoKeyUpdate()
      const student = await query.firstOrFail()

      const values = parseNumbers(input)
      const changes: Record<string, { from: string | null; to: string | null }> = {}
      for (const field of NUMBER_FIELDS) {
        const to = values[field]
        const from = student[field] ?? null
        if (to === undefined || to === from) continue
        changes[field] = { from, to }
        student[field] = to
      }
      if (Object.keys(changes).length === 0) return
      await student.save()
      await logStudentData({
        action: 'student.updated',
        subjectType: 'student',
        subjectId: student.id,
        studentId: student.id,
        changes,
      })
    })
  } catch (error) {
    throw studentDbError(error)
  }
}
