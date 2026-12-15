import type { HttpContext } from '@adonisjs/core/http'
import { Exception } from '@adonisjs/core/exceptions'
import db from '@adonisjs/lucid/services/db'
import vine from '@vinejs/vine'
import { DateTime } from 'luxon'
import { ChangeRefusedException, latestStart, summarize } from '#configuration/changes'
import { texts } from '#configuration/texts'
import {
  previewOf,
  type TemplateBody,
  type TemplateChannel,
  type TemplateProblem,
} from '#configuration/templates/body'
import {
  normalisedBodyOf,
  templateBodyProblems,
  type TemplateChangeInput,
} from '#configuration/templates/flow'
import {
  TEMPLATE_KEY_SHAPE,
  fieldsWithLabels,
  labelMapOf,
  templateDescriptionKey,
  templateNameKey,
  templateRegistry,
  type MessageTemplateDef,
} from '#configuration/templates/registry'
import {
  REGION_LEVELS,
  templateInForce,
  templateOverview,
  type TemplateTarget,
} from '#configuration/templates/store'
import { draftChange, refusalMessage, wibDate } from '#controllers/staff/setting_changes_controller'
import { applyApplicationScope } from '#early_access/access'
import { whose } from '#mails/early_access_mails'
import type { MailTranslate } from '#mails/action_mail'
import EarlyAccessApplication from '#models/early_access_application'
import type StaffUser from '#models/staff_user'
import {
  currentStaff,
  hasRole,
  regionWithinScope,
  schoolScopeOf,
  staffCan,
  StaffForbiddenException,
} from '#staff/access'
import { staffTransaction } from '#tenancy/tenant_transaction'

/**
 * Konsol › Templat (RS-76 part a, D-585, admin-panel.md §14): the
 * message templates (email and WhatsApp) for Nasional or, for one sent
 * on behalf of a school (`regional`), one Wilayah.
 * Reading needs `settings.view` or `message_templates.manage`; checking,
 * previewing and proposing need `message_templates.manage` (Pemilik
 * always), and a proposal reaches Nasional only over every school, a
 * Wilayah only within the power's area. A proposal never writes here:
 * it becomes a draft for the Ringkasan (`draftChange`), like the other
 * console changes.
 */

const LIST_PATH = '/templat'
const POWER = 'message_templates.manage' as const
const MAX_PREVIEW_RECORDS = 20
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const keySchema = vine.string().trim().maxLength(120).regex(TEMPLATE_KEY_SHAPE)

const filtersValidator = vine.compile(
  vine.object({
    q: vine.string().trim().maxLength(200).optional(),
    channel: vine.enum(['email', 'whatsapp'] as const).optional(),
  })
)

const showValidator = vine.compile(
  vine.object({
    konteks: vine
      .string()
      .trim()
      .regex(/^wilayah-\d{1,12}$/)
      .optional(),
  })
)

/** The body is checked by the template rules, so any JSON value is taken here. */
const checkValidator = vine.compile(
  vine.object({
    key: keySchema,
    body: vine.any(),
  })
)

const previewValidator = vine.compile(
  vine.object({
    key: keySchema,
    body: vine.any(),
    recordId: vine
      .any()
      .optional()
      .transform((value) =>
        typeof value === 'number' || typeof value === 'string' ? String(value).slice(0, 64) : null
      ),
  })
)

const storeValidator = vine.compile(
  vine.object({
    key: keySchema,
    level: vine.enum(['global', ...REGION_LEVELS] as const),
    region_id: vine.number().withoutDecimals().min(1).optional(),
    /** The body as a JSON string; absent with `reset`. */
    body: vine.string().maxLength(100_000).optional(),
    reset: vine.boolean().optional(),
    starts_at: vine
      .string()
      .trim()
      .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/)
      .optional(),
  })
)

/** The problems as the page shows them: path, rule and Indonesian message. */
function problemsOf(ctx: HttpContext, problems: TemplateProblem[]) {
  return problems.map((problem) => ({
    path: problem.path,
    rule: problem.rule,
    message: ctx.i18n.t(problem.messageKey, problem.params ?? {}),
  }))
}

/**
 * The body as the page sent it. The body parser turns an empty string
 * into null, which would read as a body of the wrong shape; the raw JSON
 * keeps an emptied text empty, so its check says "empty".
 */
function sentBody(ctx: HttpContext): unknown {
  const raw = ctx.request.raw()
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as unknown
      if (parsed && typeof parsed === 'object' && 'body' in parsed) return parsed.body
    } catch {
      // Not JSON: fall back to the parsed body.
    }
  }
  return ctx.request.input('body')
}

function unknownTemplate(ctx: HttpContext) {
  return [
    {
      path: 'key',
      rule: 'unknown_template',
      message: ctx.i18n.t('configuration.refused.unknown_template'),
    },
  ]
}

const translate =
  (ctx: HttpContext): MailTranslate =>
  (key, values) =>
    ctx.i18n.t(key, values ?? {})

/** Reading: `settings.view` or `message_templates.manage` (Pemilik always). */
async function readingStaff(ctx: HttpContext) {
  const staff = await currentStaff(ctx)
  if (!hasRole(staff, 'owner') && !staffCan(staff, 'settings.view') && !staffCan(staff, POWER)) {
    throw new StaffForbiddenException()
  }
  return staff
}

/** The power to change some template (its reach is checked per target). */
function holdsPower(staff: StaffUser) {
  if (staff.disabledAt) return false
  return hasRole(staff, 'owner') || staffCan(staff, POWER)
}

/** Checking, previewing, proposing: `message_templates.manage` (Pemilik always). */
async function managingStaff(ctx: HttpContext): Promise<StaffUser> {
  const staff = await currentStaff(ctx)
  if (!holdsPower(staff)) throw new StaffForbiddenException()
  return staff
}

/** Whether the staff member may change the template at this target (as `propose` checks). */
async function mayManageAt(staff: StaffUser, target: TemplateTarget) {
  if (!holdsPower(staff)) return false
  if (hasRole(staff, 'owner')) return true
  if (target.level === 'global') return schoolScopeOf(staff, POWER).all
  return regionWithinScope(staff, POWER, target.regionId)
}

function notFound(): never {
  throw new Exception('Template not found', { status: 404, code: 'E_ROW_NOT_FOUND' })
}

/** The editor's URL for a target (`?konteks=wilayah-<id>` for a Wilayah). */
function editorUrl(key: string, target: TemplateTarget) {
  const path = `${LIST_PATH}/${encodeURIComponent(key)}`
  return target.level === 'global' ? path : `${path}?konteks=wilayah-${target.regionId}`
}

const isoOf = (value: Date | string | null | undefined) =>
  value ? DateTime.fromJSDate(new Date(value)).toISO() : null

/**
 * Real records for "Pratinjau untuk", at most 20, only those the staff
 * member may already see: contact messages (`help_requests.manage`),
 * early access applications within the area of `early_access.view`, or
 * the staff member themself. Each label is a name, no contact details.
 */
async function previewRecordsOf(staff: StaffUser, definition: MessageTemplateDef) {
  switch (definition.previewSource) {
    case 'contact_message': {
      if (!staffCan(staff, 'help_requests.manage')) return []
      const rows = (await db
        .from('contact_messages')
        .orderBy('created_at', 'desc')
        .limit(MAX_PREVIEW_RECORDS)
        .select('id', 'name')) as { id: number | string; name: string }[]
      return rows.map((row) => ({ id: Number(row.id), label: row.name }))
    }
    case 'early_access': {
      const query = EarlyAccessApplication.query()
        .whereNotNull('applicant_name')
        .orderBy('created_at', 'desc')
        .limit(MAX_PREVIEW_RECORDS)
      applyApplicationScope(query, staff, 'early_access.view')
      const rows = await query
      return rows.map((row) => ({
        id: row.publicId,
        label: row.schoolName ? `${row.applicantName} (${row.schoolName})` : row.applicantName!,
      }))
    }
    case 'staff_self':
      return [{ id: staff.id, label: staff.name }]
    default:
      return []
  }
}

/** A picked record's field values, or null when it is not one the staff member may see. */
async function recordValuesOf(
  staff: StaffUser,
  definition: MessageTemplateDef,
  recordId: string,
  t: MailTranslate
): Promise<Record<string, string> | null> {
  switch (definition.previewSource) {
    case 'contact_message': {
      if (!staffCan(staff, 'help_requests.manage') || !/^\d{1,18}$/.test(recordId)) return null
      const row = (await db
        .from('contact_messages')
        .where('id', recordId)
        .select('name')
        .first()) as { name: string } | undefined
      return row ? { nama: row.name } : null
    }
    case 'early_access': {
      if (!UUID.test(recordId)) return null
      const query = EarlyAccessApplication.query()
        .where('public_id', recordId)
        .whereNotNull('applicant_name')
      applyApplicationScope(query, staff, 'early_access.view')
      const row = await query.first()
      if (!row) return null
      return {
        nama: row.applicantName!,
        untuk_siapa: whose({ kind: row.kind, schoolName: row.schoolName }, t),
      }
    }
    case 'staff_self':
      return recordId === String(staff.id) ? { nama: staff.name } : null
    default:
      return null
  }
}

export default class TemplatesController {
  /** The list: the kinds (message only in part a) and every message template with its source. */
  async index(ctx: HttpContext) {
    const staff = await readingStaff(ctx)
    const given = await ctx.request.validateUsing(filtersValidator, { data: ctx.request.qs() })
    const filters: { q: string; channel: TemplateChannel | '' } = {
      q: given.q ?? '',
      channel: given.channel ?? '',
    }
    const overview = await staffTransaction((trx) => templateOverview(trx))
    const q = filters.q.toLowerCase()
    const rows = templateRegistry
      .all()
      .filter((definition) => !filters.channel || definition.channel === filters.channel)
      .map((definition) => {
        const entry = overview.get(definition.key)
        const national = entry?.national ?? null
        return {
          key: definition.key,
          channel: definition.channel,
          nameKey: templateNameKey(definition.key),
          descriptionKey: templateDescriptionKey(definition.key),
          source: (national ? 'national' : 'default') as 'national' | 'default',
          regional: definition.regional,
          regionOverrides: entry?.regions ?? 0,
          regionFlagged: entry?.regionFlagged ?? 0,
          status: national?.status ?? null,
          updatedAt: national ? isoOf(national.createdAt) : null,
        }
      })
      .filter(
        (row) =>
          !q ||
          row.key.toLowerCase().includes(q) ||
          ctx.i18n.t(row.nameKey).toLowerCase().includes(q) ||
          ctx.i18n.t(row.descriptionKey).toLowerCase().includes(q)
      )
    return ctx.inertia.render('console/templates', {
      kinds: [
        { kind: 'message' as const, available: true },
        { kind: 'document' as const, available: false },
        { kind: 'ai_content' as const, available: false },
      ],
      rows,
      filters,
      can: { manage: holdsPower(staff) },
    })
  }

  /** One template for Nasional or a Wilayah (`?konteks=wilayah-<id>`). */
  async show(ctx: HttpContext) {
    const staff = await readingStaff(ctx)
    const key = String(ctx.params.key)
    if (!templateRegistry.has(key)) notFound()
    const definition = templateRegistry.get(key)
    const { konteks } = await ctx.request.validateUsing(showValidator, { data: ctx.request.qs() })
    const regionId = konteks ? Number(konteks.slice('wilayah-'.length)) : null
    // A template sent to a person takes Nasional only: no Wilayah editor (D-585).
    if (regionId !== null && !definition.regional) {
      return ctx.response
        .redirect()
        .withQs(false)
        .toPath(editorUrl(key, { level: 'global' }))
    }
    const codeDefault = definition.defaultBody(await texts.translatorFor(null))
    const loaded = await staffTransaction(async (trx) => {
      let target: TemplateTarget = { level: 'global' }
      let regionName: string | null = null
      if (regionId !== null) {
        const region = (await trx
          .from('regions')
          .where('id', regionId)
          .select('level', 'name')
          .first()) as { level: string; name: string } | undefined
        if (!region || !(REGION_LEVELS as readonly string[]).includes(region.level)) return null
        target = { level: region.level as 'province', regionId }
        regionName = region.name
      }
      const now = await templateInForce(trx, key, target, codeDefault)
      const startsAt = now.own?.changeRequestId
        ? ((await trx
            .from('setting_change_requests')
            .where('id', now.own.changeRequestId)
            .select('starts_at')
            .first()) as { starts_at: Date | null } | undefined)
        : undefined
      return { target, regionName, now, startsAt: startsAt?.starts_at ?? null }
    })
    if (!loaded) notFound()
    const { target, regionName, now } = loaded
    const t = translate(ctx)
    const manage = await mayManageAt(staff, target)
    return ctx.inertia.render('console/template_edit', {
      template: {
        key,
        channel: definition.channel,
        nameKey: templateNameKey(key),
        descriptionKey: templateDescriptionKey(key),
        regional: definition.regional,
        fields: fieldsWithLabels(definition, t),
        defaultBody: codeDefault,
        currentBody: now.body,
        source: now.source,
        sourceRegionName: now.sourceRegion?.name ?? null,
        status: now.own?.status ?? null,
        version: now.own?.version ?? null,
        startsAt: isoOf(loaded.startsAt),
      },
      target: {
        level: target.level,
        regionId: target.level === 'global' ? null : target.regionId,
        regionName,
      },
      previewRecords: manage ? await previewRecordsOf(staff, definition) : [],
      historyHref: `/pengaturan/riwayat?subject=template&key=${encodeURIComponent(key)}`,
      can: { manage },
    })
  }

  /** The checks of a draft body (JSON, on blur): `{ problems: [{ path, rule, message }] }`. */
  async check(ctx: HttpContext) {
    await managingStaff(ctx)
    const { key } = await ctx.request.validateUsing(checkValidator)
    const body = sentBody(ctx)
    if (!templateRegistry.has(key)) return ctx.response.json({ problems: unknownTemplate(ctx) })
    return ctx.response.json({ problems: problemsOf(ctx, templateBodyProblems(key, body)) })
  }

  /**
   * The preview of a draft body: every text cut into fixed parts and
   * fields, by path. With a record the staff member may see, its values
   * fill the fields (`withRecord`); a body that fails a check is refused
   * (422 `{ problems }`).
   */
  async preview(ctx: HttpContext) {
    const staff = await managingStaff(ctx)
    const { key, recordId } = await ctx.request.validateUsing(previewValidator)
    const body = sentBody(ctx)
    if (!templateRegistry.has(key)) {
      return ctx.response.unprocessableEntity({ problems: unknownTemplate(ctx) })
    }
    const definition = templateRegistry.get(key)
    const problems = templateBodyProblems(key, body)
    if (problems.length > 0) {
      return ctx.response.unprocessableEntity({ problems: problemsOf(ctx, problems) })
    }
    const parsed = normalisedBodyOf(key, body) as TemplateBody
    const t = translate(ctx)
    const values = recordId ? await recordValuesOf(staff, definition, recordId, t) : null
    return ctx.response.json({
      preview: previewOf(parsed, labelMapOf(definition, t), values ?? undefined),
      withRecord: values !== null,
    })
  }

  /**
   * One template item (a new body, or `reset` back to what applies
   * above) as a draft for the Ringkasan. A refusal comes back as field
   * errors: `body.<path>` per text, `body`, `key`, `level`, `region_id`
   * or `starts_at`.
   */
  async store(ctx: HttpContext) {
    const staff = await managingStaff(ctx)
    const given = await ctx.request.validateUsing(storeValidator)
    const { key, level, starts_at: startsAt } = given
    const target: TemplateTarget | null =
      level === 'global'
        ? { level: 'global' }
        : given.region_id
          ? { level, regionId: given.region_id }
          : null
    // A Wilayah editor exists only for a template that takes one (`show`).
    const back = !target
      ? LIST_PATH
      : templateRegistry.has(key) && !templateRegistry.get(key).regional
        ? editorUrl(key, { level: 'global' })
        : editorUrl(key, target)
    const fieldErrors = (errors: Record<string, string[]>) => {
      const bag: Record<string, string[]> = {}
      for (const [field, messages] of Object.entries(errors)) bag[field] = [messages.join(' ')]
      ctx.session.flash('inputErrorsBag', bag)
      return ctx.response.redirect().toPath(back)
    }
    if (!templateRegistry.has(key)) {
      return fieldErrors({ key: [ctx.i18n.t('configuration.refused.unknown_template')] })
    }
    if (!target) {
      return fieldErrors({ region_id: [ctx.i18n.t('configuration.refused.invalid_value')] })
    }
    if (startsAt) {
      const start = wibDate(startsAt)
      if (!start || start.getTime() <= Date.now()) {
        return fieldErrors({ starts_at: [ctx.i18n.t('configuration.refused.not_scheduled_time')] })
      }
      if (start.getTime() > latestStart().getTime()) {
        return fieldErrors({ starts_at: [ctx.i18n.t('configuration.refused.schedule_too_far')] })
      }
    }
    let input: TemplateChangeInput
    if (given.reset) {
      input = { subject: 'template', key, target, clear: true }
    } else {
      let body: unknown
      try {
        body = given.body === undefined ? undefined : JSON.parse(given.body)
      } catch {
        body = undefined
      }
      if (body === undefined) {
        return fieldErrors({
          body: [ctx.i18n.t('configuration.templates.problems.invalid_body')],
        })
      }
      input = { subject: 'template', key, target, body }
    }
    try {
      await summarize({ kind: 'staff', staff }, [input])
    } catch (error) {
      if (!(error instanceof ChangeRefusedException)) throw error
      if (error.templateProblems?.length) {
        const errors: Record<string, string[]> = {}
        for (const problem of problemsOf(ctx, error.templateProblems)) {
          const field = problem.path === 'body' ? 'body' : `body.${problem.path}`
          ;(errors[field] ??= []).push(problem.message)
        }
        return fieldErrors(errors)
      }
      const field =
        error.reason === 'unknown_template'
          ? 'key'
          : error.reason === 'level_not_allowed'
            ? 'level'
            : error.reason === 'invalid_value' && target.level !== 'global'
              ? 'region_id'
              : 'body'
      return fieldErrors({ [field]: [refusalMessage(ctx, error)] })
    }
    return draftChange(ctx, staff, [input], back, startsAt ? { startsAt } : {})
  }
}
