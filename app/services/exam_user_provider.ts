import { SessionLucidUserProvider } from '@adonisjs/auth/session'
import type { SessionGuardUser } from '@adonisjs/auth/types/session'
import ExamParticipant from '#models/exam_participant'

/**
 * User provider of the `exam` guard (ujian.): the signed-in card is
 * read in a tenant transaction of its school, because the app login
 * sees no exam rows without one (R3-12). The card comes with its
 * session loaded.
 */
export class ExamUserProvider extends SessionLucidUserProvider<typeof ExamParticipant> {
  constructor() {
    super({ model: () => import('#models/exam_participant') })
  }

  async findById(
    identifier: string | number | BigInt
  ): Promise<SessionGuardUser<ExamParticipant> | null> {
    const participant = await ExamParticipant.findForSession(String(identifier))
    return participant ? this.createUserForGuard(participant) : null
  }
}
