import { timingSafeEqual } from 'node:crypto'
import { ExamParticipantSchema } from '#database/schema'
import { compose } from '@adonisjs/core/helpers'
import encryption from '@adonisjs/core/services/encryption'
import { belongsTo } from '@adonisjs/lucid/orm'
import db from '@adonisjs/lucid/services/db'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import ExamSession from '#models/exam_session'
import { withPublicId } from '#models/mixins/with_public_id'
import { TENANT_CONNECTION } from '#tenancy/database_roles'
import { TenancyAdapter } from '#tenancy/tenancy_adapter'
import { tenantTransaction } from '#tenancy/tenant_transaction'

export type ExamParticipantStatus = 'not_started' | 'in_progress' | 'submitted' | 'expired'

/**
 * An exam participant signs in to ujian. with an exam card (username +
 * password) of one session. Not a user. The password is stored
 * encrypted so the card can be reprinted (data model).
 *
 * On the tenant connection (R3-12): rows are read inside a tenant
 * transaction of the card's school, which the SECURITY DEFINER lookups
 * `exam_card_sessions()` and `exam_participant_school_id()` name before
 * any school is known.
 */
export default class ExamParticipant extends compose(ExamParticipantSchema, withPublicId) {
  static connection = TENANT_CONNECTION
  static $adapter = new TenancyAdapter(db)

  declare status: ExamParticipantStatus

  @belongsTo(() => ExamSession)
  declare examSession: BelongsTo<typeof ExamSession>

  static encryptPassword(plain: string) {
    return encryption.encrypt(plain)
  }

  passwordMatches(plain: string) {
    const stored = encryption.decrypt<string>(this.password)
    if (typeof stored !== 'string') {
      return false
    }
    const a = Buffer.from(stored)
    const b = Buffer.from(plain)
    return a.length === b.length && timingSafeEqual(a, b)
  }

  /**
   * The open sessions (with their school) that have a card with this
   * username, oldest first. Reads no card data.
   */
  static async openSessionsOf(username: string) {
    const result = await db.rawQuery(
      'SELECT exam_session_id, school_id FROM exam_card_sessions(?)',
      [username]
    )
    return (result.rows as { exam_session_id: number; school_id: number }[]).map((row) => ({
      examSessionId: Number(row.exam_session_id),
      schoolId: Number(row.school_id),
    }))
  }

  /**
   * Finds the participant of an open session whose card matches.
   * Returns null for a wrong card or a session that is not open. Each
   * candidate school is read in its own tenant transaction.
   */
  static async verifyCard(username: string, password: string) {
    const sessions = await this.openSessionsOf(username)
    const schoolIds = [...new Set(sessions.map((session) => session.schoolId))]
    for (const schoolId of schoolIds) {
      const candidates = await tenantTransaction(
        (trx) =>
          ExamParticipant.query({ client: trx })
            .where('username', username)
            .whereHas('examSession', (query) => query.where('status', 'open'))
            .preload('examSession'),
        { schoolId, userId: null }
      )
      const match = candidates.find(
        (participant) =>
          participant.examSession.acceptsLogins() && participant.passwordMatches(password)
      )
      if (match) return match
    }
    return null
  }

  /**
   * The signed-in card for the exam guard, with its session loaded, read
   * in a tenant transaction of its school. Null when it no longer exists.
   */
  static async findForSession(id: number | string) {
    if (!Number.isSafeInteger(Number(id))) return null
    const result = await db.rawQuery('SELECT exam_participant_school_id(?) AS school_id', [
      Number(id),
    ])
    const schoolId = result.rows[0]?.school_id
    if (schoolId === null || schoolId === undefined) return null
    return tenantTransaction(
      (trx) =>
        ExamParticipant.query({ client: trx }).where('id', id).preload('examSession').first(),
      { schoolId: Number(schoolId), userId: null }
    )
  }
}
