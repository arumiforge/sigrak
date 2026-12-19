import { StudentSchema } from '#database/schema'
import { compose } from '@adonisjs/core/helpers'
import { hasMany, hasOne } from '@adonisjs/lucid/orm'
import type { HasMany, HasOne } from '@adonisjs/lucid/types/relations'
import Enrollment from '#models/enrollment'
import StudentCustomValue from '#models/student_custom_value'
import StudentDataLog from '#models/student_data_log'
import StudentPhoto from '#models/student_photo'
import { withPublicId } from '#models/mixins/with_public_id'
import { withSchoolScope } from '#tenancy/with_school_scope'

export const GENDERS = ['l', 'p'] as const
export type Gender = (typeof GENDERS)[number]

/** Sensitive (D-036); null while not recorded. */
export const RELIGIONS = ['islam', 'kristen', 'katolik', 'hindu', 'buddha', 'khonghucu'] as const
export type Religion = (typeof RELIGIONS)[number]

/**
 * A pupil of a school (D-685): a record, never an account. No status:
 * whether the pupil is on the roll on a date comes from the dated
 * enrolments (`app/students/enrollments.ts`). `nisn` is a field, never a
 * key. `parentWhatsapp` is stored as `+628…`, masked in lists and in the
 * change log, never in application logs (D-608). Deleting the record
 * takes enrolments, custom values, the photo row and the log along (the
 * photo file is the service's job).
 */
export default class Student extends compose(StudentSchema, withPublicId, withSchoolScope) {
  declare gender: Gender
  declare religion: Religion | null

  @hasMany(() => Enrollment)
  declare enrollments: HasMany<typeof Enrollment>

  @hasMany(() => StudentCustomValue)
  declare customValues: HasMany<typeof StudentCustomValue>

  @hasOne(() => StudentPhoto)
  declare photo: HasOne<typeof StudentPhoto>

  @hasMany(() => StudentDataLog)
  declare dataLogs: HasMany<typeof StudentDataLog>
}
