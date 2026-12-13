import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'
import vine from '@vinejs/vine'
import { backWithFieldError } from '#accounts/http'
import { authorizeStaff } from '#staff/access'
import {
  addAllowlistEntry,
  AllowlistRefusedException,
  displayCidr,
  allowlistMaxDays,
  allowlistMinPrefix,
  removeAllowlistEntry,
  todayWib,
} from '#staff/ip_allowlist'

const PAGE = '/daftar-ip-sekolah'
/** Ended and removed entries shown under the active ones. */
const RECENT_ENDED = 20

export const allowlistEntryValidator = vine.create({
  address: vine.string().trim().minLength(3).maxLength(64),
  school_name: vine.string().trim().minLength(3).maxLength(200),
  reason: vine.string().trim().minLength(5).maxLength(500),
  ends_on: vine.date({ formats: ['YYYY-MM-DD'] }),
})

type Row = {
  id: number
  cidr: string
  school_name: string
  reason: string
  ends_on: string
  removed_at: Date | null
  created_at: Date
  created_by: string | null
  removed_by: string | null
}

/**
 * Konsol /daftar-ip-sekolah (D-479, D-482): the school IPs CrowdSec
 * never blocks. Support, Teknis and Admin (`ip_allowlist.manage`) add
 * an address or range with a reason and an end date, and end an entry
 * early; the server applies the active list on a timer. Every change
 * is logged.
 */
export default class IpAllowlistController {
  async index(ctx: HttpContext) {
    await authorizeStaff(ctx, 'ip_allowlist.manage')
    const today = todayWib()
    const base = () =>
      db
        .from('ip_allowlist_entries as e')
        .leftJoin('staff_users as c', 'c.id', 'e.created_by_staff_id')
        .leftJoin('staff_users as r', 'r.id', 'e.removed_by_staff_id')
        .select(
          'e.id',
          db.raw('e.cidr::text AS cidr'),
          'e.school_name',
          'e.reason',
          db.raw(`to_char(e.ends_on, 'YYYY-MM-DD') AS ends_on`),
          'e.removed_at',
          'e.created_at',
          'c.name as created_by',
          'r.name as removed_by'
        )
    const active = (await base()
      .whereNull('e.removed_at')
      .where('e.ends_on', '>=', today)
      .orderBy('e.ends_on', 'asc')
      .orderBy('e.id', 'asc')) as Row[]
    const ended = (await base()
      .where((where) => where.whereNotNull('e.removed_at').orWhere('e.ends_on', '<', today))
      .orderBy('e.updated_at', 'desc')
      .orderBy('e.id', 'desc')
      .limit(RECENT_ENDED)) as Row[]

    const present = (row: Row) => ({
      id: Number(row.id),
      address: displayCidr(row.cidr),
      schoolName: row.school_name,
      reason: row.reason,
      endsOn: String(row.ends_on),
      removedAt: row.removed_at ? new Date(row.removed_at).toISOString() : null,
      createdAt: new Date(row.created_at).toISOString(),
      createdBy: row.created_by,
      removedBy: row.removed_by,
    })

    return ctx.inertia.render('console/ip_allowlist', {
      active: active.map(present),
      ended: ended.map(present),
      today,
      maxDays: await allowlistMaxDays(),
    })
  }

  async store(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'ip_allowlist.manage')
    const input = await ctx.request.validateUsing(allowlistEntryValidator)
    try {
      const { cidr } = await addAllowlistEntry(staff, {
        address: input.address,
        schoolName: input.school_name,
        reason: input.reason,
        endsOn: input.ends_on.toISODate()!,
      })
      ctx.session.flash(
        'success',
        ctx.i18n.t('console.ip_allowlist.added', { address: displayCidr(cidr) })
      )
    } catch (error) {
      if (!(error instanceof AllowlistRefusedException)) throw error
      return backWithFieldError(
        ctx,
        PAGE,
        error.reason.startsWith('ends_on') ? 'ends_on' : 'address',
        ctx.i18n.t(`console.ip_allowlist.errors.${error.reason}`, {
          days: await allowlistMaxDays(),
          ...(await allowlistMinPrefix()),
        })
      )
    }
    return ctx.response.redirect().toPath(PAGE)
  }

  async remove(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'ip_allowlist.manage')
    try {
      const removed = await removeAllowlistEntry(staff, Number(ctx.params.entry))
      if (!removed) ctx.response.abort('Unknown entry', 404)
      ctx.session.flash('success', ctx.i18n.t('console.ip_allowlist.removed'))
    } catch (error) {
      if (!(error instanceof AllowlistRefusedException)) throw error
      ctx.session.flash('error', ctx.i18n.t(`console.ip_allowlist.errors.${error.reason}`))
    }
    return ctx.response.redirect().toPath(PAGE)
  }
}
