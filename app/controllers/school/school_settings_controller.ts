import type { HttpContext } from '@adonisjs/core/http'
import vine from '@vinejs/vine'
import { RoleRequiredException } from '#accounts/http'
import {
  ChangeRefusedException,
  latestStart,
  propose,
  schoolSettings,
  summarize,
  withdraw,
  type ChangeInput,
  type SchoolMember,
  type Summary,
} from '#configuration/changes'
import { registry } from '#configuration/registry'
import { draftLifetimeMs } from '#configuration/secrets'
import { helpKey, labelKey, type SettingType, type SettingValue } from '#configuration/types'
import { refusalMessage, wibDate } from '#controllers/staff/setting_changes_controller'

/**
 * Sekolah: Pengaturan sekolah (RS-73 part e, configuration-model §7.1,
 * §7.4, §8, §10; D-558, D-560, D-573). The operator and the principal
 * see every setting the school can hold, its value in force and where it
 * comes from. A change does not write: it is kept as a draft in the
 * session and opens the Ringkasan perubahan; confirming it applies at
 * once, or for the operator's change of a setting marked "needs the
 * principal" waits in the principal's Persetujuan. An optional start
 * time (WIB, future, at most 12 months) makes an approved change wait as
 * "Terjadwal". The proposer withdraws a waiting change; the proposer or
 * the principal cancels a scheduled one ("Batalkan jadwal").
 *
 * The target is always the member's own school: the form names keys and
 * values only. School drafts never hold a secret (secret entries are
 * Tim SIGRAK's and refused for schools).
 */

const PATH = '/pengaturan-sekolah'
const SUMMARY_PATH = '/pengaturan-sekolah/ringkasan'
const APPROVALS_PATH = '/persetujuan'
const DRAFT_KEY = 'configuration.school_draft'

interface SchoolDraft {
  schoolId: number
  userId: number
  role: string
  inputs: ChangeInput[]
  /** Epoch milliseconds. */
  expiresAt: number
}

const draftValidator = vine.compile(
  vine.object({
    items: vine
      .array(
        vine.object({
          key: vine.string().trim().maxLength(120),
          // Typed JSON from the page; the registry type is checked by the change flow.
          value: vine.any().optional(),
          clear: vine.boolean().optional(),
        })
      )
      .minLength(1)
      .maxLength(50),
  })
)

const confirmValidator = vine.compile(
  vine.object({
    reason: vine.string().trim().maxLength(500).optional(),
    starts_at: vine
      .string()
      .trim()
      .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/)
      .optional(),
  })
)

const withdrawValidator = vine.compile(vine.object({ back: vine.enum(['approvals']).optional() }))

/** The active membership as operator or principal; anyone else is refused. */
function memberOf(ctx: HttpContext): SchoolMember {
  const membership = ctx.membership
  if (!membership || !['operator', 'principal'].includes(membership.role)) {
    throw new RoleRequiredException()
  }
  return { schoolId: membership.schoolId, userId: membership.userId, role: membership.role }
}

/** `YYYY-MM-DDTHH:mm` in WIB, the value of a `datetime-local` field. */
function wibInput(date: Date) {
  return new Date(date.getTime() + 7 * 3600 * 1000).toISOString().slice(0, 16)
}

function proposerOf(member: SchoolMember) {
  return { kind: 'school', ...member } as const
}

function draftOf(ctx: HttpContext, member: SchoolMember): SchoolDraft | null {
  const draft = ctx.session.get(DRAFT_KEY) as SchoolDraft | undefined
  if (!draft || !Array.isArray(draft.inputs)) return null
  // A draft belongs to the membership it was made in (a role switch ends it).
  if (
    draft.schoolId !== member.schoolId ||
    draft.userId !== member.userId ||
    draft.role !== member.role
  ) {
    return null
  }
  return draft
}

/** A type with its readonly lists made plain, as Inertia page props must be JSON. */
type JsonOf<T> = T extends readonly (infer U)[]
  ? JsonOf<U>[]
  : T extends object
    ? { -readonly [K in keyof T]: JsonOf<T[K]> }
    : T

/** A registry type as a page prop: the same value, typed as plain JSON for the value editor. */
function jsonType(type: SettingType) {
  return type as JsonOf<SettingType>
}

function labelOf(ctx: HttpContext, key: string) {
  return ctx.i18n.t(labelKey({ key }))
}

export default class SchoolSettingsController {
  /** The list: every school-changeable setting with value and source, and the open requests. */
  async index(ctx: HttpContext) {
    const member = memberOf(ctx)
    const { settings, open } = await schoolSettings(member)
    return ctx.inertia.render('school/settings', {
      // `role` reaches the page as the shared prop of the same name.
      userId: member.userId,
      settings: settings.map((setting) => ({
        ...setting,
        type: jsonType(setting.type),
        label: labelOf(ctx, setting.key),
        help: ctx.i18n.t(helpKey({ key: setting.key }), {}, ''),
      })),
      open: open.map((request) => ({
        ...request,
        items: request.items.map((item) => ({ ...item, label: labelOf(ctx, item.key) })),
      })),
    })
  }

  /** "Simpan": checks the change, keeps it as the draft and opens the Ringkasan. */
  async draft(ctx: HttpContext) {
    const member = memberOf(ctx)
    const { items } = await ctx.request.validateUsing(draftValidator)
    const target = { level: 'school', schoolId: member.schoolId } as const
    const inputs: ChangeInput[] = items.map((item) =>
      item.clear
        ? { key: item.key, target, clear: true }
        : { key: item.key, target, value: (item.value ?? null) as SettingValue }
    )
    let summary: Summary
    try {
      summary = await summarize(proposerOf(member), inputs)
    } catch (error) {
      if (!(error instanceof ChangeRefusedException)) throw error
      ctx.session.flash('error', refusalMessage(ctx, error))
      return ctx.response.redirect().toPath(PATH)
    }
    // Each item keeps the version it was built on: a change made meanwhile refuses the confirm.
    ctx.session.put(DRAFT_KEY, {
      schoolId: member.schoolId,
      userId: member.userId,
      role: member.role,
      inputs: inputs.map((input, index) => ({
        ...input,
        baseVersion: summary.items[index].version,
      })),
      expiresAt: Date.now() + draftLifetimeMs(),
    } satisfies SchoolDraft)
    return ctx.response.redirect().toPath(SUMMARY_PATH)
  }

  /** Ringkasan perubahan (§8): old → new, source, route and the optional start time. */
  async summary(ctx: HttpContext) {
    const member = memberOf(ctx)
    const draft = draftOf(ctx, member)
    if (!draft) return ctx.response.redirect().toPath(PATH)
    if (Date.now() > draft.expiresAt) return this.#expired(ctx)
    let summary: Summary
    try {
      summary = await summarize(proposerOf(member), draft.inputs)
    } catch (error) {
      if (!(error instanceof ChangeRefusedException)) throw error
      ctx.session.forget(DRAFT_KEY)
      ctx.session.flash('error', refusalMessage(ctx, error))
      return ctx.response.redirect().toPath(PATH)
    }
    const now = new Date()
    return ctx.inertia.render('school/setting_change_summary', {
      items: summary.items.map((item) => ({
        key: item.key,
        label: labelOf(ctx, item.key),
        // A school changes settings only; switches are staff-only (RS-74).
        subject: 'setting',
        featureTarget: null,
        type: jsonType(registry.get(item.key).type),
        current: item.current,
        next: item.next,
        source: item.source,
        clears: item.clears,
        envWins: item.envWins,
        unchanged: item.unchanged,
      })),
      route: summary.route,
      schedule: { min: wibInput(now), max: wibInput(latestStart(now)) },
    })
  }

  /** Confirms the draft: applies, schedules or sends it to the principal. */
  async confirm(ctx: HttpContext) {
    const member = memberOf(ctx)
    const draft = draftOf(ctx, member)
    if (!draft) return ctx.response.redirect().toPath(PATH)
    const { reason, starts_at: startsAt } = await ctx.request.validateUsing(confirmValidator)
    if (Date.now() > draft.expiresAt) return this.#expired(ctx)
    try {
      const result = await propose(proposerOf(member), draft.inputs, {
        reason,
        startsAt: wibDate(startsAt),
      })
      ctx.session.forget(DRAFT_KEY)
      const flash =
        result.status === 'applied'
          ? (['success', 'configuration.flash.applied'] as const)
          : result.status === 'scheduled'
            ? (['success', 'configuration.flash.scheduled'] as const)
            : result.status === 'pending_principal'
              ? (['success', 'configuration.flash.sent_principal'] as const)
              : (['error', 'configuration.flash.stale'] as const)
      ctx.session.flash(flash[0], ctx.i18n.t(flash[1], { count: 1 }))
    } catch (error) {
      if (!(error instanceof ChangeRefusedException)) throw error
      ctx.session.flash('error', refusalMessage(ctx, error))
      // A start time may be picked again; any other refusal ends the draft.
      if (['not_scheduled_time', 'schedule_too_far'].includes(error.reason)) {
        return ctx.response.redirect().toPath(SUMMARY_PATH)
      }
      ctx.session.forget(DRAFT_KEY)
    }
    return ctx.response.redirect().toPath(PATH)
  }

  /** "Batal" on the Ringkasan: the draft is dropped, nothing is written. */
  async cancel(ctx: HttpContext) {
    memberOf(ctx)
    ctx.session.forget(DRAFT_KEY)
    return ctx.response.redirect().toPath(PATH)
  }

  /** "Tarik usulan" (waiting) or "Batalkan jadwal" (scheduled). */
  async withdraw(ctx: HttpContext) {
    const member = memberOf(ctx)
    const { back } = await ctx.request.validateUsing(withdrawValidator)
    try {
      const { was } = await withdraw(proposerOf(member), Number(ctx.params.request))
      ctx.session.flash(
        'success',
        ctx.i18n.t(
          was === 'scheduled'
            ? 'configuration.flash.schedule_cancelled'
            : 'configuration.flash.withdrawn'
        )
      )
    } catch (error) {
      if (!(error instanceof ChangeRefusedException)) throw error
      ctx.session.flash('error', refusalMessage(ctx, error))
    }
    return ctx.response.redirect().toPath(back === 'approvals' ? APPROVALS_PATH : PATH)
  }

  #expired(ctx: HttpContext) {
    ctx.session.forget(DRAFT_KEY)
    ctx.session.flash('error', ctx.i18n.t('configuration.flash.draft_expired'))
    return ctx.response.redirect().toPath(PATH)
  }
}
