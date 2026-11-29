import { compose } from '@adonisjs/core/helpers'
import { belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import { DateTime } from 'luxon'
import { EarlyAccessInvitationSchema } from '#database/schema'
import { withPublicId } from '#models/mixins/with_public_id'
import Region from '#models/region'
import StaffUser from '#models/staff_user'
import type { EarlyAccessKind } from '#models/early_access_application'

export type EarlyAccessInvitationState = 'open' | 'accepted' | 'revoked' | 'expired'

/**
 * A special early-access link (RS-32, D-498): opening it lets a school
 * or a teacher register at once, skipping the waiting list. Single
 * use; only the hash of the token is stored.
 */
export default class EarlyAccessInvitation extends compose(
  EarlyAccessInvitationSchema,
  withPublicId
) {
  declare kind: EarlyAccessKind

  /** The region the link is limited to (D-502); null: every region. */
  @belongsTo(() => Region)
  declare region: BelongsTo<typeof Region>

  @belongsTo(() => StaffUser, { foreignKey: 'createdByStaffId' })
  declare createdBy: BelongsTo<typeof StaffUser>

  get state(): EarlyAccessInvitationState {
    if (this.acceptedAt) return 'accepted'
    if (this.revokedAt) return 'revoked'
    return this.expiresAt <= DateTime.now() ? 'expired' : 'open'
  }
}
