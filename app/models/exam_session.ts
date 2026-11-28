import { ExamSessionSchema } from '#database/schema'
import { compose } from '@adonisjs/core/helpers'
import db from '@adonisjs/lucid/services/db'
import { hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'
import { DateTime } from 'luxon'
import ExamParticipant from '#models/exam_participant'
import { withPublicId } from '#models/mixins/with_public_id'
import { TENANT_CONNECTION } from '#tenancy/database_roles'
import { TenancyAdapter } from '#tenancy/tenancy_adapter'

export type ExamSessionStatus = 'draft' | 'scheduled' | 'open' | 'closed'

/**
 * One exam session of a school. On the tenant connection inside the open
 * tenant transaction, so row-level security decides what is visible
 * (R3-12); the exam site finds the school first (`ExamParticipant`).
 */
export default class ExamSession extends compose(ExamSessionSchema, withPublicId) {
  static connection = TENANT_CONNECTION
  static $adapter = new TenancyAdapter(db)

  declare status: ExamSessionStatus

  @hasMany(() => ExamParticipant)
  declare participants: HasMany<typeof ExamParticipant>

  /**
   * Exam cards work only while the session is open and inside its window.
   */
  acceptsLogins(now: DateTime = DateTime.now()) {
    return this.status === 'open' && this.opensAt <= now && now < this.closesAt
  }
}
