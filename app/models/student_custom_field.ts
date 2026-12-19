import { StudentCustomFieldSchema } from '#database/schema'
import { compose } from '@adonisjs/core/helpers'
import { column, hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'
import StudentCustomValue from '#models/student_custom_value'
import { withPublicId } from '#models/mixins/with_public_id'
import { withSchoolScope } from '#tenancy/with_school_scope'

/** No kind for sensitive data (D-614): the editor offers only these. */
export const CUSTOM_FIELD_KINDS = ['text', 'number', 'date', 'choice'] as const
export type CustomFieldKind = (typeof CUSTOM_FIELD_KINDS)[number]

/**
 * A column a school adds to its pupil records (D-614, D-685). The label
 * is unique per school among unarchived fields, ignoring case; the
 * number of unarchived fields is capped by `students.custom_columns.max`
 * (`app/students/custom_fields.ts`). `choices` is a JSON array for
 * `choice` and null for the other kinds.
 */
export default class StudentCustomField extends compose(
  StudentCustomFieldSchema,
  withPublicId,
  withSchoolScope
) {
  declare kind: CustomFieldKind

  // jsonb: an array must go in as JSON text, or the driver writes a PostgreSQL array.
  @column({ prepare: (value: string[] | null) => (value === null ? null : JSON.stringify(value)) })
  declare choices: string[] | null

  @hasMany(() => StudentCustomValue, { foreignKey: 'fieldId' })
  declare values: HasMany<typeof StudentCustomValue>

  get isArchived() {
    return this.archivedAt !== null
  }
}
