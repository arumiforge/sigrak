import { StaffActivityLogSchema } from '#database/schema'
import { belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import StaffUser from '#models/staff_user'

/**
 * What a log row is about (the subject_type check of the R2-01
 * migration). R2 tasks use the types named for them; a new type needs
 * a migration that widens the check (`ip_allowlist`: 1764590000002).
 */
export const ACTIVITY_SUBJECTS = [
  'school',
  'user',
  'setting',
  'invitation',
  'staff',
  'integration',
  'ai_model',
  'job',
  'announcement',
  'event',
  'story',
  'legal_document',
  'help_request',
  'support_session',
  'problem',
  'good_practice',
  'forum_meeting',
  'curriculum_version',
  'ip_allowlist',
  // Early access (RS-32, 1764800000001).
  'beta_application',
  'beta_invitation',
  // Community links (D-502, 1764810000001).
  'community_link',
  // Contact form inbox (UX-12c, 1764950000001).
  'contact_message',
  // Settings change flow (RS-73 part b, 1765100000001).
  'setting_change',
  // Setting packages (RS-73 part f, D-575, 1765500000001).
  'package',
  // Texts and terms (RS-75 part c, 1766000000001).
  'text',
  // Data review portions and syncs (RS-62, 1766800000002).
  'data_review',
] as const

export type ActivitySubject = (typeof ACTIVITY_SUBJECTS)[number]

/**
 * One change a staff member made in the console. `changes` is a plain
 * object (old and new values), stored as JSONB.
 */
export default class StaffActivityLog extends StaffActivityLogSchema {
  declare subjectType: ActivitySubject

  @belongsTo(() => StaffUser)
  declare staffUser: BelongsTo<typeof StaffUser>
}
