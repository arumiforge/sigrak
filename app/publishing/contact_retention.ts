import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'
import { settings } from '#configuration/settings'

/**
 * Retention of contact-form messages (UU PDP, docs/fondasi/
 * web-baseline.md §3; privacy policy §7 "Formulir kontak"). The periods
 * are settings (R10); their defaults are the shortest safe periods of
 * UX-12c "Choices made":
 *
 * - a message marked answered is deleted 180 days after it was marked
 *   (`retention.contact_messages.answered_days`), so a follow-up
 *   question still finds the earlier answer;
 * - a message nobody marked is deleted 365 days after it arrived
 *   (`.unanswered_days`), so a forgotten message does not stay for ever.
 *
 * Daily job `contact-messages-prune`. Deleting is final; the activity
 * log keeps only ids and topics.
 */
/** The two periods in days, read with one stamps query. */
export async function contactRetention() {
  const values = await settings.getMany([
    'retention.contact_messages.answered_days',
    'retention.contact_messages.unanswered_days',
  ])
  return {
    answered: values['retention.contact_messages.answered_days'] as number,
    unanswered: values['retention.contact_messages.unanswered_days'] as number,
  }
}

export async function pruneContactMessages(now = DateTime.now()) {
  const days = await contactRetention()
  const answered: unknown = await db
    .from('contact_messages')
    .where('status', 'answered')
    .where('answered_at', '<', now.minus({ days: days.answered }).toJSDate())
    .delete()
  const unanswered: unknown = await db
    .from('contact_messages')
    .where('status', 'new')
    .where('created_at', '<', now.minus({ days: days.unanswered }).toJSDate())
    .delete()
  return { answered: Number(answered) || 0, unanswered: Number(unanswered) || 0 }
}
