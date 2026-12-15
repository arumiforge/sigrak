import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'
import { pageSizeFor } from '#configuration/shared/display'
import { activityDetail, activityPage, activityTypes } from '../activity/log.js'
import { activityLang } from '../activity/tabs.js'
import { authorizeStaff } from '../access.js'
import { activityFilterValidator } from '../validators.js'

/**
 * Konsol: Log aktivitas (R2-01; RS-77 part c, D-589). Every logged
 * staff change, newest first, filtered by staff member, action, date
 * (WIB days), school, type and context (`app/staff/activity/log.ts`).
 * Ability `audit.view`. `show` gives one row's detail as JSON for the
 * side sheet. Read-only: nobody edits or deletes log rows from the
 * console; a restore goes through the RS-73 routes the detail links.
 */
export default class ActivityLogController {
  async index(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'audit.view')
    const filters = await ctx.request.validateUsing(activityFilterValidator, {
      data: ctx.request.qs(),
    })
    const lang = activityLang(ctx)
    const activity = await activityPage(lang, {
      filters: {
        staff: filters.staf,
        action: filters.aksi,
        from: filters.dari,
        to: filters.sampai,
        school: filters.sekolah,
        type: filters.jenis,
        context: filters['konteks-log'],
      },
      page: filters.halaman ?? 1,
      perPage: await pageSizeFor(staff),
    })

    const staffOptions = await db.from('staff_users').orderBy('name', 'asc').select('id', 'name')
    const actions = await db
      .from('staff_activity_logs')
      .distinct('action')
      .orderBy('action', 'asc')
      .limit(200)
    const school = filters.sekolah
      ? ((await db.from('schools').where('id', filters.sekolah).select('name').first()) as {
          name: string
        } | null)
      : null

    return ctx.inertia.render('console/activity_log', {
      filters: {
        staff: filters.staf ?? null,
        action: filters.aksi ?? '',
        from: filters.dari ?? '',
        to: filters.sampai ?? '',
        school: filters.sekolah ?? null,
        // The chosen school's name for its filter chip (added to the contract).
        schoolName: school?.name ?? null,
        type: filters.jenis ?? '',
        context: filters['konteks-log'] ?? '',
      },
      activity,
      staffOptions: staffOptions.map((row: { id: number; name: string }) => ({
        id: Number(row.id),
        name: row.name,
      })),
      actions: actions.map((row: { action: string }) => row.action),
      types: activityTypes(lang.t),
    })
  }

  /** One row's detail (JSON): the entry, its items with old → new and restore links. */
  async show(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'audit.view')
    const id = Number(ctx.params.id)
    const detail = Number.isSafeInteger(id)
      ? await activityDetail(staff, activityLang(ctx), id)
      : null
    if (!detail) return ctx.response.notFound({ message: ctx.i18n.t('activity.not_found') })
    return ctx.response.json(detail)
  }
}
