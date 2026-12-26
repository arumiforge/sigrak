import { EnrollmentSchema } from '#database/schema'
import { compose } from '@adonisjs/core/helpers'
import { belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Student from '#models/student'
import StudentMovement from '#models/student_movement'
import User from '#models/user'
import { withPublicId } from '#models/mixins/with_public_id'
import { withSchoolScope } from '#tenancy/with_school_scope'
import SchoolClass from '../school_year/models/school_class.js'

/** Why an enrolment ended (the `enrollments_end_reason_check` of the migration). */
export const END_REASONS = [
  'moved_class',
  'promoted',
  'retained',
  'graduated',
  'transferred_out',
  'left',
  'deceased',
  'other',
] as const
export type EndReason = (typeof END_REASONS)[number]

/**
 * A pupil in a class from `startedOn` to `endedOn`, both days included
 * (D-615, D-685). `endedOn` is always a date: the last day of the
 * class's school year unless the pupil left or moved earlier. A
 * cancelled enrolment ("Salah input") counts as never existing. The
 * database keeps one uncancelled enrolment per pupil and date and both
 * dates inside the class's school year; the rules on top live in
 * `app/students/enrollments.ts`.
 */
export default class Enrollment extends compose(EnrollmentSchema, withPublicId, withSchoolScope) {
  declare endReason: EndReason | null

  @belongsTo(() => Student)
  declare student: BelongsTo<typeof Student>

  @belongsTo(() => SchoolClass, { foreignKey: 'classId' })
  declare schoolClass: BelongsTo<typeof SchoolClass>

  /** The draft whose *Tetapkan* wrote this enrolment, not the one that ended it (D-697). */
  @belongsTo(() => StudentMovement, { foreignKey: 'movementId' })
  declare movement: BelongsTo<typeof StudentMovement>

  @belongsTo(() => User, { foreignKey: 'cancelledBy' })
  declare canceller: BelongsTo<typeof User>

  get isCancelled() {
    return this.cancelledAt !== null
  }
}
