import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'

/**
 * Retention of contact-form messages (UU PDP, docs/fondasi/
 * web-baseline.md §3; privacy policy §7 "Formulir kontak"). The privacy
 * draft leaves the period open ("[Jumlah] bulan setelah pesan
 * dijawab"); until the owner decides, the shortest safe periods apply
 * (UX-12c "Choices made"):
 *
 * - a message marked answered is deleted 180 days after it was marked,
 *   so a follow-up question still finds the earlier answer;
 * - a message nobody marked is deleted 365 days after it arrived, so a
 *   forgotten message does not stay for ever.
 *
 * Daily job `contact-messages-prune`. Deleting is final; the activity
 * log keeps only ids and topics.
 */
export const ANSWERED_RETENTION_DAYS = 180
export const UNANSWERED_RETENTION_DAYS = 365

export async function pruneContactMessages(now = DateTime.now()) {
  const answered: unknown = await db
    .from('contact_messages')
    .where('status', 'answered')
    .where('answered_at', '<', now.minus({ days: ANSWERED_RETENTION_DAYS }).toJSDate())
    .delete()
  const unanswered: unknown = await db
    .from('contact_messages')
    .where('status', 'new')
    .where('created_at', '<', now.minus({ days: UNANSWERED_RETENTION_DAYS }).toJSDate())
    .delete()
  return { answered: Number(answered) || 0, unanswered: Number(unanswered) || 0 }
}
