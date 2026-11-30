import type User from '#models/user'
import { unreadCount, unreadItems } from '#publishing/announcement_feed'
import { unreadHelpCount, unreadHelpItems } from '#help/help_requests'

/**
 * The notification bell in the app header (UX-03, D-505): unread Kabar
 * and Minta Bantuan requests with unread replies, at most five of each,
 * newest first. The counts are the ones of the shared props
 * `kabarUnread` and `helpUnread`, read the same way (the Kabar feed's
 * reader transaction; the help requests in the request's tenant
 * transaction). Other kinds join when a notifications table exists
 * (R5).
 */
export const SUMMARY_LIMIT = 5

export type NotificationItem = {
  id: number
  title: string
  /** ISO 8601. */
  date: string
  href: string
}

export type NotificationSummary = {
  kabar: { unread: number; items: NotificationItem[] }
  help: { unread: number; items: NotificationItem[] }
}

/** The request message as a one-line title for the list. */
function helpTitle(message: string) {
  const line = message.replace(/\s+/g, ' ').trim()
  return line.length > 80 ? `${line.slice(0, 77)}…` : line
}

export async function notificationSummaryOf(user: User): Promise<NotificationSummary> {
  // One after the other: each read is its own short tenant transaction.
  const kabarUnread = await unreadCount(user.id)
  const kabarItems = await unreadItems(user.id, SUMMARY_LIMIT)
  const helpUnread = await unreadHelpCount(user.id)
  const helpItems = await unreadHelpItems(user.id, SUMMARY_LIMIT)
  return {
    kabar: {
      unread: kabarUnread,
      items: kabarItems.map((item) => ({
        id: item.id,
        title: item.title,
        date: item.shownAt.toISOString(),
        href: `/kabar/${item.slug}`,
      })),
    },
    help: {
      unread: helpUnread,
      items: helpItems.map((item) => ({
        id: item.id,
        title: helpTitle(item.message),
        date: item.unreadAt.toISO()!,
        href: `/bantuan-saya/${item.publicId}`,
      })),
    },
  }
}
