import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'
import { Exception } from '@adonisjs/core/exceptions'
import { DateTime } from 'luxon'
import { authorizeStaff } from '#staff/access'
import { logStaffActivity } from '#accounts/activity_log'
import { formatPhone, maskPhone, whatsAppUrl } from '#accounts/phone'
import { messageTemplates } from '#configuration/templates/resolver'
import { contactRetention } from '../contact_retention.js'

type Status = 'new' | 'answered'

type Row = {
  id: number | string
  name: string
  role: string
  school: string | null
  email: string | null
  whatsapp: string | null
  topic: string
  message: string
  status: Status
  answered_at: Date | null
  created_at: Date
  answered_by: string | null
}

const PER_PAGE = 25

/** `nama@contoh.id` → `na***@contoh.id`: lists mask the way back (web-baseline §3). */
export function maskEmail(email: string | null): string | null {
  if (!email) return null
  const at = email.lastIndexOf('@')
  if (at < 1) return '***'
  return `${email.slice(0, Math.min(2, at))}***${email.slice(at)}`
}

function notFound(): never {
  throw new Exception('Contact message not found', { status: 404, code: 'E_ROW_NOT_FOUND' })
}

const isoOf = (value: Date) => DateTime.fromJSDate(value).toISO()!
const iso = (value: Date | null) => (value ? isoOf(value) : null)

/**
 * Konsol › Pesan kontak (UX-12c): messages from the contact form on
 * sigrak.com/kontak. The messages belong to no school, so the inbox
 * uses the support ability that is not limited by area,
 * `help_requests.manage` (Owner, Admin, Support; "Choices made" in the
 * task file). The list masks the email or WhatsApp number; one message
 * shows it in full with mailto and wa.me links. Marking answered or
 * not, and deleting, are logged with the id only.
 */
export default class ConsoleContactMessagesController {
  async index(ctx: HttpContext) {
    await authorizeStaff(ctx, 'help_requests.manage')
    const qs = ctx.request.qs()
    const status: Status = qs.status === 'dijawab' ? 'answered' : 'new'
    const page = Math.max(1, Math.min(1000, Number.parseInt(String(qs.halaman ?? '1'), 10) || 1))

    const counts = { new: 0, answered: 0 }
    const grouped = (await db
      .from('contact_messages')
      .select('status')
      .count('* as total')
      .groupBy('status')) as { status: Status; total: string }[]
    for (const row of grouped) counts[row.status] = Number(row.total)

    const rows = (await db
      .from('contact_messages')
      .where('status', status)
      .orderBy('created_at', status === 'new' ? 'asc' : 'desc')
      .orderBy('id', 'asc')
      .limit(PER_PAGE)
      .offset((page - 1) * PER_PAGE)
      .select('id', 'name', 'role', 'school', 'email', 'whatsapp', 'topic', 'message')
      .select('status', 'answered_at', 'created_at')) as Row[]

    const lastPage = Math.max(1, Math.ceil(counts[status] / PER_PAGE))
    const base = status === 'answered' ? '/pesan-kontak?status=dijawab&' : '/pesan-kontak?'
    return ctx.inertia.render('console/contact_messages', {
      status,
      counts,
      retention: await contactRetention(),
      items: rows.map((row) => ({
        id: Number(row.id),
        name: row.name,
        role: row.role,
        school: row.school,
        contact: maskEmail(row.email) ?? maskPhone(row.whatsapp),
        topic: row.topic,
        excerpt: row.message.length > 140 ? `${row.message.slice(0, 140)}…` : row.message,
        createdAt: isoOf(row.created_at),
        answeredAt: iso(row.answered_at),
      })),
      previous: page > 1 ? `${base}halaman=${page - 1}` : null,
      next: page < lastPage ? `${base}halaman=${page + 1}` : null,
    })
  }

  async show(ctx: HttpContext) {
    await authorizeStaff(ctx, 'help_requests.manage')
    const row = (await db
      .from('contact_messages as m')
      .leftJoin('staff_users as s', 's.id', 'm.answered_by_staff_id')
      .where('m.id', Number(ctx.params.message))
      .select('m.*', 's.name as answered_by')
      .first()) as Row | null
    if (!row) notFound()
    return ctx.inertia.render('console/contact_message', {
      message: {
        id: Number(row.id),
        name: row.name,
        role: row.role,
        school: row.school,
        email: row.email,
        whatsapp: formatPhone(row.whatsapp),
        whatsappUrl: whatsAppUrl(
          row.whatsapp,
          await messageTemplates.whatsAppText('whatsapp.contact_reply', { nama: row.name })
        ),
        topic: row.topic,
        message: row.message,
        status: row.status,
        createdAt: isoOf(row.created_at),
        answeredAt: iso(row.answered_at),
        answeredBy: row.answered_by,
      },
      retention: await contactRetention(),
    })
  }

  async answer(ctx: HttpContext) {
    return this.#setStatus(ctx, 'answered')
  }

  async reopen(ctx: HttpContext) {
    return this.#setStatus(ctx, 'new')
  }

  async destroy(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'help_requests.manage')
    const id = Number(ctx.params.message)
    const deleted = await db.transaction(async (trx) => {
      const count = Number(await trx.from('contact_messages').where('id', id).delete())
      if (count > 0)
        await logStaffActivity(staff, 'contact_message.delete', 'contact_message', id, {}, trx)
      return count
    })
    if (deleted === 0) notFound()
    ctx.session.flash('success', ctx.i18n.t('marketing_tools.inbox.deleted'))
    return ctx.response.redirect().toPath('/pesan-kontak')
  }

  async #setStatus(ctx: HttpContext, status: Status) {
    const staff = await authorizeStaff(ctx, 'help_requests.manage')
    const id = Number(ctx.params.message)
    const changed = await db.transaction(async (trx) => {
      const current = (await trx
        .from('contact_messages')
        .where('id', id)
        .forUpdate()
        .select('status')
        .first()) as { status: Status } | null
      if (!current) return null
      if (current.status === status) return false
      await trx
        .from('contact_messages')
        .where('id', id)
        .update({
          status,
          answered_at: status === 'answered' ? new Date() : null,
          answered_by_staff_id: status === 'answered' ? staff.id : null,
          updated_at: new Date(),
        })
      await logStaffActivity(
        staff,
        status === 'answered' ? 'contact_message.answer' : 'contact_message.reopen',
        'contact_message',
        id,
        { from: current.status, to: status },
        trx
      )
      return true
    })
    if (changed === null) notFound()
    if (changed) {
      ctx.session.flash(
        'success',
        ctx.i18n.t(
          status === 'answered' ? 'marketing_tools.inbox.marked' : 'marketing_tools.inbox.reopened'
        )
      )
    }
    return ctx.response.redirect().toPath(`/pesan-kontak/${id}`)
  }
}
