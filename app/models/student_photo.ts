import { StudentPhotoSchema } from '#database/schema'
import { compose } from '@adonisjs/core/helpers'
import { belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Student from '#models/student'
import User from '#models/user'
import { withSchoolScope } from '#tenancy/with_school_scope'

/**
 * A pupil's photo (D-613): the storage key on the private disk only,
 * one per pupil. The row may exist whatever `features.student_photos`
 * says; the switch gates upload and display. Deleting the row does not
 * delete the file: the service does.
 */
export default class StudentPhoto extends compose(StudentPhotoSchema, withSchoolScope) {
  @belongsTo(() => Student)
  declare student: BelongsTo<typeof Student>

  @belongsTo(() => User, { foreignKey: 'uploadedBy' })
  declare uploader: BelongsTo<typeof User>
}
