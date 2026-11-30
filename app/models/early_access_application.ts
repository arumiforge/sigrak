import { compose } from '@adonisjs/core/helpers'
import { belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import { EarlyAccessApplicationSchema } from '#database/schema'
import { withPublicId } from '#models/mixins/with_public_id'
import Region from '#models/region'
import StaffUser from '#models/staff_user'
import type { SchoolLevel } from '#models/school'

export type EarlyAccessKind = 'school' | 'teacher'
export type ApplicationStatus = 'pending' | 'approved' | 'declined'

/**
 * One beta application on the waiting list (RS-32, D-498). Tim
 * SIGRAK's own table (no school, no RLS); app/early_access holds the
 * rules. The personal columns are cleared by the retention job, so
 * they may be null on old rows.
 */
export default class EarlyAccessApplication extends compose(
  EarlyAccessApplicationSchema,
  withPublicId
) {
  declare kind: EarlyAccessKind
  declare status: ApplicationStatus
  declare level: SchoolLevel | null

  @belongsTo(() => Region)
  declare region: BelongsTo<typeof Region>

  @belongsTo(() => Region, { foreignKey: 'districtId' })
  declare district: BelongsTo<typeof Region>

  @belongsTo(() => StaffUser, { foreignKey: 'decidedByStaffId' })
  declare decidedBy: BelongsTo<typeof StaffUser>
}
