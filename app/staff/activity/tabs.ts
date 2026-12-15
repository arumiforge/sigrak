import type { HttpContext } from '@adonisjs/core/http'
import { pageSizeFor } from '#configuration/shared/display'
import type StaffUser from '#models/staff_user'
import { staffCan } from '#staff/access'
import { activityPage, type ActivityResource, type Lang } from './log.js'

/**
 * Tabs of a console resource page (RS-77 part c, D-589): Ringkasan,
 * Pengaturan, Aktivitas, Riwayat versi. The page lists only the tabs
 * the person may open; `?tab=` picks one, and an unknown or hidden tab
 * opens Ringkasan. The server loads only the open tab's data.
 */

export const TAB_KEYS = ['ringkasan', 'pengaturan', 'aktivitas', 'riwayat-versi'] as const

export type TabKey = (typeof TAB_KEYS)[number]

/** The open tab: `?tab=` when it is one of `tabs`, else Ringkasan. */
export function openTab(ctx: HttpContext, tabs: TabKey[]): TabKey {
  const raw = ctx.request.qs().tab
  return typeof raw === 'string' && (tabs as string[]).includes(raw) ? (raw as TabKey) : 'ringkasan'
}

/** The person's language for the log: `t` and whether a key exists. */
export function activityLang(ctx: HttpContext): Lang {
  return {
    t: (key, data) => ctx.i18n.t(key, data),
    has: (key) => ctx.i18n.hasMessage(key),
  }
}

/** Whether the person may open a resource's Aktivitas tab (the log's power). */
export function mayViewActivity(staff: StaffUser) {
  return staffCan(staff, 'audit.view')
}

/** `?halaman=` as a page number (1 for anything else). */
function pageOf(ctx: HttpContext) {
  const page = Number(ctx.request.qs().halaman)
  return Number.isSafeInteger(page) && page >= 1 && page <= 10000 ? page : 1
}

/** The Aktivitas tab's payload: one page of the log about `resource`. */
export async function resourceActivity(
  ctx: HttpContext,
  staff: StaffUser,
  resource: ActivityResource
) {
  return activityPage(activityLang(ctx), {
    resource,
    page: pageOf(ctx),
    perPage: await pageSizeFor(staff),
  })
}
