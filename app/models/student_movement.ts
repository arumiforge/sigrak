import { StudentMovementSchema } from '#database/schema'
import { compose } from '@adonisjs/core/helpers'
import { belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Student from '#models/student'
import User from '#models/user'
import { withPublicId } from '#models/mixins/with_public_id'
import { withSchoolScope } from '#tenancy/with_school_scope'
import SchoolClass from '../school_year/models/school_class.js'

/** What a draft does (the `student_movements_kind_check` of the migration). */
export const MOVEMENT_KINDS = ['enter', 'leave', 'move', 'wrong_input', 'delete'] as const
export type MovementKind = (typeof MOVEMENT_KINDS)[number]

/** Where a draft stands (the `student_movements_status_check`). */
export const MOVEMENT_STATUSES = ['draft', 'submitted', 'returned', 'applied'] as const
export type MovementStatus = (typeof MOVEMENT_STATUSES)[number]

/** Why a pupil leaves; also the `end_reason` the enrolment gets. */
export const LEAVE_REASONS = ['transferred_out', 'left', 'deceased', 'other'] as const
export type LeaveReason = (typeof LEAVE_REASONS)[number]

/** Why a pupil's record may be deleted (D-696). */
export const DELETE_REASONS = [
  'retention_over',
  'wrong_input',
  'parent_request',
  'never_placed',
] as const
export type DeleteReason = (typeof DELETE_REASONS)[number]

/** Both lists together (the `student_movements_reason_check`); null for the other kinds. */
export type MovementReason = LeaveReason | DeleteReason

/**
 * A draft about one pupil (D-304, D-695, D-697): the operator prepares
 * it, the principal applies or returns it, and nothing changes before
 * that. A pupil has at most one draft that is not applied. An applied
 * row is final: the database refuses to change or delete it, and it
 * goes only with the pupil's record.
 */
export default class StudentMovement extends compose(
  StudentMovementSchema,
  withPublicId,
  withSchoolScope
) {
  declare kind: MovementKind
  declare status: MovementStatus
  declare reason: MovementReason | null

  @belongsTo(() => Student)
  declare student: BelongsTo<typeof Student>

  @belongsTo(() => SchoolClass, { foreignKey: 'classId' })
  declare schoolClass: BelongsTo<typeof SchoolClass>

  @belongsTo(() => User, { foreignKey: 'createdBy' })
  declare creator: BelongsTo<typeof User>

  @belongsTo(() => User, { foreignKey: 'submittedBy' })
  declare submitter: BelongsTo<typeof User>

  @belongsTo(() => User, { foreignKey: 'returnedBy' })
  declare returner: BelongsTo<typeof User>

  @belongsTo(() => User, { foreignKey: 'appliedBy' })
  declare applier: BelongsTo<typeof User>
}
