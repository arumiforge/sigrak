import { StudentCustomValueSchema } from '#database/schema'
import { compose } from '@adonisjs/core/helpers'
import { belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Student from '#models/student'
import StudentCustomField from '#models/student_custom_field'
import { withSchoolScope } from '#tenancy/with_school_scope'

/** One pupil's value of one custom column (unique per pupil and field), as text. */
export default class StudentCustomValue extends compose(StudentCustomValueSchema, withSchoolScope) {
  @belongsTo(() => Student)
  declare student: BelongsTo<typeof Student>

  @belongsTo(() => StudentCustomField, { foreignKey: 'fieldId' })
  declare field: BelongsTo<typeof StudentCustomField>
}
