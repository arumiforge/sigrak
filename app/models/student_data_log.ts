import { StudentDataLogSchema } from '#database/schema'
import { compose } from '@adonisjs/core/helpers'
import { belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Student from '#models/student'
import User from '#models/user'
import { withSchoolScope } from '#tenancy/with_school_scope'

/** What a log row is about (the `student_data_logs_subject_type_check` of the migration). */
export const DATA_LOG_SUBJECTS = [
  'student',
  'enrollment',
  'custom_field',
  'custom_value',
  'photo',
  'movement',
] as const
export type DataLogSubject = (typeof DATA_LOG_SUBJECTS)[number]

/**
 * One change of pupil data (D-685), written in the same transaction as
 * the change by `app/students/data_log.ts`, which masks parent numbers.
 * Append-only: the app role cannot update or delete these rows.
 * `groupId` ties the rows of one bulk action (an import). `createdAt` is
 * set by the database only (the app role may not write it), so it is
 * empty on a row just created until `refresh()`.
 */
export default class StudentDataLog extends compose(StudentDataLogSchema, withSchoolScope) {
  declare subjectType: DataLogSubject

  @belongsTo(() => Student)
  declare student: BelongsTo<typeof Student>

  @belongsTo(() => User, { foreignKey: 'actorUserId' })
  declare actor: BelongsTo<typeof User>
}
