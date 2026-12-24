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
  type AnyChangeInput,
  type ChangeInput,
  type SchoolMember,
  type SchoolRolePowerChangeInput,
  type Summary,
} from '#configuration/changes'
import { registry } from '#configuration/registry'
import { draftLifetimeMs } from '#configuration/secrets'
import {
  checkedTerm,
  endSchoolPreview,
  mayPreviewTerms,
  memberLevelTerms,
  putSchoolPreview,
  schoolPreviewPath,
  schoolTerms,
  termKeyRefusal,
  type SchoolLevelTerms,
} from '#configuration/school_terms'
import { isSchoolOrphanIn, schoolKeyRefusal } from '#configuration/text_context'
import { tenantTransaction } from '#tenancy/tenant_transaction'
import { MAX_PREVIEW_KEYS, previewProp } from '#configuration/text_preview'
import {
  MAX_KEY_LENGTH,
  defaultTextOf,
  isTextKeyShape,
  normaliseText,
  textCopyProblems,
  type TextChangeInput,
} from '#configuration/texts'
import { isSchoolRolePowerInput } from '#configuration/school_role_powers'
import { schoolRolePowerLabel } from '#configuration/version_view'
import type { TemplateChangeInput } from '#configuration/templates/flow'
import { templateSideView } from '#configuration/templates/documents'
import { templateNameKey } from '#configuration/templates/registry'
import {
  defaultOf,
  GROUPS,
  helpKey,
  labelKey,
  type SettingType,
  type SettingValue,
} from '#configuration/types'
import { formatSettingValue, type EditorLang } from '#configuration/settings_editor'
import { refusalMessage, wibDate } from '#controllers/staff/setting_changes_controller'
import type { CopyProblem } from '#services/i18n/copy_checks'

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
 *
 * Istilah (RS-75 part c, D-581, D-584): the same flow takes the school's
 * own terms as `text` items (`subject: 'text'`); the operator's term
 * waits for the principal. The editor checks a draft term and previews
 * it on the member's own app pages for 15 minutes (session only).
 *
 * The §7 editor pattern (RS-77 part e, D-593): the list carries each
 * setting's registry group and code default as text, and the page sends
 * every edit as one draft (1–50 items) to the same "Simpan" route.
 *
 * Peran sekolah (D-690) drafts its cells through the same Ringkasan
 * (`subject: 'school_role_power'`); a draft of cells alone goes back to
 * `/peran-sekolah`.
 */

const PATH = '/pengaturan-sekolah'
export const SUMMARY_PATH = '/pengaturan-sekolah/ringkasan'
export const ROLES_PATH = '/peran-sekolah'
const APPROVALS_PATH = '/persetujuan'
const DRAFT_KEY = 'configuration.school_draft'

interface SchoolDraft {
  schoolId: number
  userId: number
  role: string
  /**
   * Settings and terms from this page; a letterhead or signers from "Kop
   * dan tanda tangan" (D-586); cells from Peran sekolah (D-690).
   */
  inputs: (ChangeInput | TextChangeInput | TemplateChangeInput | SchoolRolePowerChangeInput)[]
  /** Epoch milliseconds. */
  expiresAt: number
}

const draftValidator = vine.compile(
  vine.object({
    items: vine
      .array(
        vine.object({
          subject: vine.enum(['setting', 'text']).optional(),
          key: vine.string().trim().maxLength(MAX_KEY_LENGTH),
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

/** A draft term of the editor; the length cap is a copy check (2,000), so any string is taken here. */
const termValidator = vine.compile(
  vine.object({
    key: vine.string().trim().maxLength(MAX_KEY_LENGTH),
    value: vine.string().maxLength(20_000),
  })
)

const withdrawValidator = vine.compile(vine.object({ back: vine.enum(['approvals']).optional() }))

/** The active membership as operator or principal; anyone else is refused. */
export function memberOf(ctx: HttpContext): SchoolMember {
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

export function proposerOf(member: SchoolMember) {
  return { kind: 'school', ...member } as const
}

export function draftOf(ctx: HttpContext, member: SchoolMember): SchoolDraft | null {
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

/**
 * A setting item's registry type for a request or log row, so the page
 * words its values by type ("Senin, Selasa", "30 menit"); null for a
 * term, a template or a key the registry no longer has. Read path only.
 */
export function settingTypeOf(item: { subject?: string; key: string }) {
  if ((item.subject ?? 'setting') !== 'setting' || !registry.has(item.key)) return null
  return jsonType(registry.get(item.key).type)
}

function labelOf(ctx: HttpContext, key: string) {
  return ctx.i18n.t(labelKey({ key }))
}

/**
 * "Bawaan SIGRAK: …" (D-593): the code default as people read it, the
 * same text as the console editor's; null when the code sets none (no
 * value, an empty text, list or map).
 */
function defaultTextOfSetting(lang: EditorLang, key: string): string | null {
  const entry = registry.get(key)
  const value = defaultOf(entry)
  if (value === null || value === undefined || value === '') return null
  if (typeof value === 'object' && Object.keys(value).length === 0) return null
  return formatSettingValue(lang, key, value, entry.type)
}

/** A term reads by its standard wording ("Istilah “Guru kelas”"), D-581. */
function termLabelOf(ctx: HttpContext, key: string) {
  return ctx.i18n.t('configuration.texts.term_label', { term: defaultTextOf(key) ?? key })
}

/** A cell of Peran sekolah reads "Hak {role}: {power}" (D-690). */
export function cellLabelOf(ctx: HttpContext, key: string) {
  return schoolRolePowerLabel((name, data) => ctx.i18n.t(name, data), key)
}

/** The page a draft was made on: Peran sekolah for cells alone, else Pengaturan sekolah. */
function homeOf(draft: SchoolDraft | null) {
  const inputs = draft?.inputs ?? []
  return inputs.length > 0 && inputs.every((input) => isSchoolRolePowerInput(input))
    ? ROLES_PATH
    : PATH
}

/** A refusal's text; a draft of cells alone that changes nothing is worded for Peran sekolah. */
export function schoolRefusalMessage(
  ctx: HttpContext,
  error: ChangeRefusedException,
  inputs: readonly unknown[]
) {
  return error.reason === 'no_change' && inputs.every((input) => isSchoolRolePowerInput(input))
    ? ctx.i18n.t('school_roles.errors.nothing_changed')
    : refusalMessage(ctx, error)
}

function itemLabelOf(ctx: HttpContext, item: { key: string; subject?: string }) {
  if (item.subject === 'template') return ctx.i18n.t(templateNameKey(item.key))
  if (item.subject === 'school_role_power') return cellLabelOf(ctx, item.key)
  return item.subject === 'text' ? termLabelOf(ctx, item.key) : labelOf(ctx, item.key)
}

/**
 * Keeps checked inputs as the member's draft, each with the version it
 * was built on (a change made meanwhile refuses the confirm), for the
 * Ringkasan. The summary was made by the caller.
 */
export function putSchoolDraft(
  ctx: HttpContext,
  member: SchoolMember,
  inputs: SchoolDraft['inputs'],
  summary: Summary
) {
  const current = liveDraftOf(ctx, member)
  // A letterhead or signers from "Kop dan tanda tangan" stays next to the settings and terms.
  const kept = (current?.inputs ?? []).filter((input) => subjectOf(input) === 'template')
  ctx.session.put(DRAFT_KEY, {
    schoolId: member.schoolId,
    userId: member.userId,
    role: member.role,
    inputs: [
      ...kept,
      ...inputs.map((input, index) => ({
        ...input,
        baseVersion: summary.items[index].version,
      })),
    ],
    expiresAt: Date.now() + draftLifetimeMs(),
  } satisfies SchoolDraft)
}

/** The member's draft while it lasts. */
export function liveDraftOf(ctx: HttpContext, member: SchoolMember) {
  const current = draftOf(ctx, member)
  return current && Date.now() <= current.expiresAt ? current : null
}

/** What an input changes: a setting (no `subject`), a term or a template. */
const subjectOf = (input: SchoolDraft['inputs'][number]) =>
  'subject' in input && input.subject ? input.subject : 'setting'

/**
 * Adds one checked input to the member's draft (a letterhead or signers
 * from "Kop dan tanda tangan", D-586): an input with the same subject and
 * key is replaced, every other input stays with the version it was built
 * on. `summary` is the summary of `input` alone. A replaced letterhead's
 * file is never deleted here: another member's draft may name it.
 */
export function mergeIntoSchoolDraft(
  ctx: HttpContext,
  member: SchoolMember,
  input: SchoolDraft['inputs'][number],
  summary: Summary
) {
  const current = liveDraftOf(ctx, member)
  const live = current?.inputs ?? []
  const same = (other: SchoolDraft['inputs'][number]) =>
    subjectOf(other) === subjectOf(input) && other.key === input.key
  const inputs = [
    ...live.filter((other) => !same(other)),
    { ...input, baseVersion: summary.items[0].version },
  ]
  ctx.session.put(DRAFT_KEY, {
    schoolId: member.schoolId,
    userId: member.userId,
    role: member.role,
    inputs,
    expiresAt: Date.now() + draftLifetimeMs(),
  } satisfies SchoolDraft)
}

/** The editor's problems as the page shows them. */
function problemsOf(ctx: HttpContext, problems: CopyProblem[]) {
  return problems.map((problem) => ({
    rule: problem.rule,
    message: ctx.i18n.t(problem.messageKey, problem.params ?? {}),
  }))
}

function keyProblem(ctx: HttpContext, rule: 'unknown_text' | 'not_term' | 'text_other_level') {
  return { rule, message: ctx.i18n.t(`configuration.refused.${rule}`) }
}

export default class SchoolSettingsController {
  /** The list: every school-changeable setting with value and source, and the open requests. */
  async index(ctx: HttpContext) {
    const member = memberOf(ctx)
    const { settings, open } = await schoolSettings(member)
    const terms = await schoolTerms(member)
    /**
     * Operator and principal both propose terms; the operator's wait for
     * the principal. `previewTerms`: a page this member may open shows
     * the term (D-584).
     */
    const can = { proposeTerms: true, previewTerms: mayPreviewTerms(member) }
    const lang: EditorLang = {
      t: (key, data) => ctx.i18n.t(key, data as Record<string, any>),
      has: (key) => ctx.i18n.hasMessage(key),
    }
    const groupOf = (key: string) => registry.get(key).group
    const used = new Set(settings.map((setting) => groupOf(setting.key)))
    // `?cari=<key>` (the palette, a link): echoed when it names a listed setting, else null.
    const cari = ctx.request.qs().cari
    const search =
      typeof cari === 'string' && settings.some((setting) => setting.key === cari.trim())
        ? cari.trim()
        : null
    return ctx.inertia.render('school/settings', {
      // `role` reaches the page as the shared prop of the same name.
      userId: member.userId,
      terms,
      can,
      termsNeedPrincipal: member.role === 'operator',
      // The §7 editor's groups (D-593): registry order, only groups with a listed setting.
      groups: GROUPS.filter((group) => used.has(group)).map((group) => ({
        key: group as string,
        label: ctx.i18n.t(`console.feature_switches.groups.${group}`),
      })),
      search,
      settings: settings.map((setting) => ({
        ...setting,
        type: jsonType(setting.type),
        label: labelOf(ctx, setting.key),
        help: ctx.i18n.t(helpKey({ key: setting.key }), {}, ''),
        group: groupOf(setting.key) as string,
        defaultText: defaultTextOfSetting(lang, setting.key),
      })),
      open: open.map((request) => ({
        ...request,
        items: request.items.map((item) => ({
          ...item,
          label: itemLabelOf(ctx, item),
          type: settingTypeOf(item),
        })),
      })),
    })
  }

  /**
   * "Simpan": checks the change, keeps it as the draft and opens the
   * Ringkasan. A refused term comes back as a field error of its item
   * (`items.<i>.value`, or `items.<i>.key` for a key that is no term)
   * with the rule messages; a refused setting as a flash message.
   */
  async draft(ctx: HttpContext) {
    const member = memberOf(ctx)
    const { items } = await ctx.request.validateUsing(draftValidator)
    const target = { level: 'school', schoolId: member.schoolId } as const
    const fieldError = (field: string, messages: string[]) => {
      ctx.session.flash('inputErrorsBag', { [field]: [messages.join(' ')] })
      return ctx.response.redirect().toPath(PATH)
    }
    const inputs: (ChangeInput | TextChangeInput)[] = []
    let levelTerms: SchoolLevelTerms | undefined
    for (const [index, item] of items.entries()) {
      if (item.subject !== 'text') {
        inputs.push(
          item.clear
            ? { key: item.key, target, clear: true }
            : { key: item.key, target, value: (item.value ?? null) as SettingValue }
        )
        continue
      }
      if (item.clear) {
        // The same keys as a reset at this Sekolah in the console (D-583, D-590): a term of the
        // school's level, or the school's own override that no longer applies here ("Tidak
        // dipakai lagi": key gone, no longer a term, or a term of another level).
        const key = item.key
        let refusal: ReturnType<typeof schoolKeyRefusal> = 'unknown_text'
        if (isTextKeyShape(key)) {
          const terms = (levelTerms ??= await memberLevelTerms(member))
          const orphaned = await tenantTransaction(
            (client) => isSchoolOrphanIn(client, member.schoolId, key, terms),
            { schoolId: member.schoolId, userId: member.userId }
          )
          refusal = schoolKeyRefusal(key, terms, true, orphaned)
        }
        if (refusal) return fieldError(`items.${index}.key`, [keyProblem(ctx, refusal).message])
        inputs.push({ subject: 'text', key: item.key, target, clear: true })
        continue
      }
      const refusal = termKeyRefusal(item.key)
      if (refusal) {
        return fieldError(`items.${index}.key`, [keyProblem(ctx, refusal).message])
      }
      if (typeof item.value !== 'string') {
        return fieldError(`items.${index}.value`, [
          ctx.i18n.t('configuration.refused.invalid_value'),
        ])
      }
      const text = normaliseText(item.value) as string
      const problems = textCopyProblems(item.key, text)
      if (problems.length > 0) {
        return fieldError(
          `items.${index}.value`,
          problemsOf(ctx, problems).map((problem) => problem.message)
        )
      }
      inputs.push({ subject: 'text', key: item.key, target, value: text })
    }
    let summary: Summary
    try {
      summary = await summarize(proposerOf(member), inputs as AnyChangeInput[])
    } catch (error) {
      if (!(error instanceof ChangeRefusedException)) throw error
      const index = error.key ? inputs.findIndex((input) => input.key === error.key) : -1
      const input = index >= 0 ? inputs[index] : null
      if (input && 'subject' in input && input.subject === 'text') {
        const messages = error.problems?.length
          ? problemsOf(ctx, error.problems).map((problem) => problem.message)
          : [refusalMessage(ctx, error)]
        const field = ['unknown_text', 'not_term'].includes(error.reason) ? 'key' : 'value'
        return fieldError(`items.${index}.${field}`, messages)
      }
      ctx.session.flash('error', refusalMessage(ctx, error))
      return ctx.response.redirect().toPath(PATH)
    }
    putSchoolDraft(ctx, member, inputs, summary)
    return ctx.response.redirect().toPath(SUMMARY_PATH)
  }

  /** Ringkasan perubahan (§8): old → new, source, route and the optional start time. */
  async summary(ctx: HttpContext) {
    const member = memberOf(ctx)
    const draft = draftOf(ctx, member)
    if (!draft) return ctx.response.redirect().toPath(PATH)
    if (Date.now() > draft.expiresAt) return this.#expired(ctx, draft)
    let summary: Summary
    try {
      summary = await summarize(proposerOf(member), draft.inputs as AnyChangeInput[])
    } catch (error) {
      if (!(error instanceof ChangeRefusedException)) throw error
      ctx.session.forget(DRAFT_KEY)
      ctx.session.flash('error', schoolRefusalMessage(ctx, error, draft.inputs))
      return ctx.response.redirect().toPath(homeOf(draft))
    }
    const now = new Date()
    return ctx.inertia.render('school/setting_change_summary', {
      items: summary.items.map((item) =>
        // A school changes settings, its own terms, letterhead and signers; switches are staff-only.
        item.subject === 'template'
          ? {
              key: item.key,
              label: ctx.i18n.t(templateNameKey(item.key)),
              subject: 'template' as const,
              featureTarget: null,
              templateName: templateNameKey(item.key),
              // A letterhead side shows as its image URL and size (D-586).
              current: templateSideView(item.key, item.current) as SettingValue,
              next: templateSideView(item.key, item.next) as SettingValue,
              source: null,
              clears: item.clears,
              envWins: false,
              unchanged: item.unchanged,
            }
          : item.subject === 'school_role_power'
            ? {
                key: item.key,
                label: cellLabelOf(ctx, item.key),
                subject: 'school_role_power' as const,
                featureTarget: null,
                // A scope, or null for the code default, which `defaultScope` names (D-690).
                current: item.current,
                next: item.next,
                defaultScope: item.defaultScope ?? null,
                source: item.source,
                clears: item.clears,
                envWins: false,
                unchanged: item.unchanged,
              }
            : item.subject === 'text'
              ? {
                  key: item.key,
                  label: termLabelOf(ctx, item.key),
                  subject: 'text' as const,
                  featureTarget: null,
                  text: item.text ?? null,
                  current: item.current,
                  next: item.next,
                  // The old side already reads the term in force.
                  source: null,
                  clears: item.clears,
                  envWins: false,
                  unchanged: item.unchanged,
                }
              : {
                  key: item.key,
                  label: labelOf(ctx, item.key),
                  subject: 'setting' as const,
                  featureTarget: null,
                  type: jsonType(registry.get(item.key).type),
                  current: item.current,
                  next: item.next,
                  source: item.source,
                  clears: item.clears,
                  envWins: item.envWins,
                  unchanged: item.unchanged,
                }
      ),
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
    if (Date.now() > draft.expiresAt) return this.#expired(ctx, draft)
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
      ctx.session.flash('error', schoolRefusalMessage(ctx, error, draft.inputs))
      // A start time may be picked again, a busy compile tried again; any other refusal ends
      // the draft.
      if (['not_scheduled_time', 'schedule_too_far', 'compile_busy'].includes(error.reason)) {
        return ctx.response.redirect().toPath(SUMMARY_PATH)
      }
      ctx.session.forget(DRAFT_KEY)
    }
    return ctx.response.redirect().toPath(homeOf(draft))
  }

  /** "Batal" on the Ringkasan: the draft is dropped, nothing is written. */
  async cancel(ctx: HttpContext) {
    const home = homeOf(draftOf(ctx, memberOf(ctx)))
    ctx.session.forget(DRAFT_KEY)
    return ctx.response.redirect().toPath(home)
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

  /** The copy checks of a draft term (JSON, on blur): `{ problems: [{ rule, message }] }`. */
  async checkTerm(ctx: HttpContext) {
    memberOf(ctx)
    const { key, value } = await ctx.request.validateUsing(termValidator)
    const refusal = termKeyRefusal(key)
    if (refusal) return ctx.response.json({ problems: [keyProblem(ctx, refusal)] })
    const text = normaliseText(value) as string
    return ctx.response.json({ problems: problemsOf(ctx, textCopyProblems(key, text)) })
  }

  /**
   * "Lihat di layar asli" (D-584): a draft term that passes the checks
   * joins the member's own session preview for 15 minutes and shows on
   * every app page this member opens at the school. A refused draft
   * answers 422 `{ problems }`; a member whose pages show no term
   * (`can.previewTerms` false) 403 `{ problems }`.
   */
  async previewTerm(ctx: HttpContext) {
    const member = memberOf(ctx)
    const previewUrl = schoolPreviewPath(member)
    if (previewUrl === null) {
      return ctx.response.forbidden({
        problems: [
          { rule: 'no_preview_page', message: ctx.i18n.t('configuration.texts.preview_no_page') },
        ],
      })
    }
    const { key, value } = await ctx.request.validateUsing(termValidator)
    const refusal = termKeyRefusal(key)
    if (refusal) return ctx.response.unprocessableEntity({ problems: [keyProblem(ctx, refusal)] })
    const text = normaliseText(value) as string
    const problems = textCopyProblems(key, text)
    const draft = checkedTerm(key, text)
    if (problems.length > 0 || !draft) {
      return ctx.response.unprocessableEntity({
        problems: problems.length
          ? problemsOf(ctx, problems)
          : [{ rule: 'empty', message: ctx.i18n.t('configuration.texts.preview_empty') }],
      })
    }
    const preview = putSchoolPreview(ctx, member, key, draft.text)
    if (!preview) {
      return ctx.response.unprocessableEntity({
        problems: [
          {
            rule: 'too_many',
            message: ctx.i18n.t('configuration.texts.preview_too_many', {
              count: MAX_PREVIEW_KEYS,
            }),
          },
        ],
      })
    }
    return ctx.response.json({
      previewUrl,
      textPreview: previewProp(preview),
    })
  }

  /** Ends the member's preview (the banner's "Akhiri"); open to any signed-in member. */
  async endTermPreview(ctx: HttpContext) {
    endSchoolPreview(ctx)
    return ctx.response.json({ ok: true })
  }

  #expired(ctx: HttpContext, draft: SchoolDraft) {
    ctx.session.forget(DRAFT_KEY)
    ctx.session.flash('error', ctx.i18n.t('configuration.flash.draft_expired'))
    return ctx.response.redirect().toPath(homeOf(draft))
  }
}
