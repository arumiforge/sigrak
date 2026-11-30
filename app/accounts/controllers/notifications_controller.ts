import type { HttpContext } from '@adonisjs/core/http'
import { schoolUser } from '#accounts/http'
import { notificationSummaryOf } from '#accounts/notification_summary'

/**
 * app.: the notification bell's list (UX-03, D-505), fetched as JSON
 * when the bell opens. Only the signed-in user's own unread Kabar and
 * help requests; never cached.
 */
export default class NotificationsController {
  async summary(ctx: HttpContext) {
    const user = schoolUser(ctx)
    const summary = await notificationSummaryOf(user)
    ctx.response.header('Cache-Control', 'no-store')
    return ctx.response.json(summary)
  }
}
