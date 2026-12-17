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
  isDocumentKey,
  isTemplateKey,
  normalisedBodyOf,
  templateBodyProblems,
  templateNow,
  type TemplateChangeInput,
} from '#configuration/templates/flow'
import {
  FOOTER_KEY,
  SIGNATURE_KEY,
  documentFieldsWithLabels,
  documentRegistry,
  isFrameKey,
  type DocumentBody,
  type FooterBody,
  type SignatureBody,
} from '#configuration/templates/documents'
import { frameOverview } from '#configuration/templates/document_store'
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
  templateSourcesAt,
  type TemplateTarget,
} from '#configuration/templates/store'
import { draftChange, refusalMessage, wibDate } from '#controllers/staff/setting_changes_controller'
import {
  consoleContextOf,
  contextUsable,
  regionFullName,
  sourceView,
  withContext,
  type ResolvedContext,
} from '#configuration/shared/console_context'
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
import { staffReadTransaction, staffTransaction } from '#tenancy/tenant_transaction'
import { compileDocumentSample, documentPageAt } from '#services/documents/frame_state'
import { pngDataUrl } from '#services/documents/typst_compiler'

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
 *
 * Dokumen dan PDF (RS-76 part b, D-586): the print frame's parts
 * (`print_frame.footer`, `print_frame.signature`) at Nasional only, read
 * also with `document_templates.manage` and changed with it; the preview
 * is the sample page as a PNG, compiled by Typst.
 */

const LIST_PATH = '/templat'
const POWER = 'message_templates.manage' as const
const DOCUMENT_POWER = 'document_templates.manage' as const

/** The power a template's key needs: its kind's. */
const powerOf = (key: string) => (isDocumentKey(key) ? DOCUMENT_POWER : POWER)
const MAX_PREVIEW_RECORDS = 20
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const keySchema = vine.string().trim().maxLength(120).regex(TEMPLATE_KEY_SHAPE)

const filtersValidator = vine.compile(
  vine.object({
    q: vine.string().trim().maxLength(200).optional(),
    channel: vine.enum(['email', 'whatsapp'] as const).optional(),
    kind: vine.enum(['message', 'document'] as const).optional(),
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

/** Reading: `settings.view`, `message_templates.manage` or `document_templates.manage` (Pemilik always). */
async function readingStaff(ctx: HttpContext) {
  const staff = await currentStaff(ctx)
  if (
    !hasRole(staff, 'owner') &&
    !staffCan(staff, 'settings.view') &&
    !staffCan(staff, POWER) &&
    !staffCan(staff, DOCUMENT_POWER)
  ) {
    throw new StaffForbiddenException()
  }
  return staff
}

/** The power to change some template of a kind (its reach is checked per target). */
function holdsPower(staff: StaffUser, power: typeof POWER | typeof DOCUMENT_POWER = POWER) {
  if (staff.disabledAt) return false
  return hasRole(staff, 'owner') || staffCan(staff, power)
}

/** Checking, previewing, proposing: either kind's power (Pemilik always); the key's is checked after. */
async function managingStaff(ctx: HttpContext): Promise<StaffUser> {
  const staff = await currentStaff(ctx)
  if (!holdsPower(staff, POWER) && !holdsPower(staff, DOCUMENT_POWER)) {
    throw new StaffForbiddenException()
  }
  return staff
}

/** Refuses (403) a key whose kind's power the staff member does not hold. */
function assertPowerFor(staff: StaffUser, key: string) {
  if (isTemplateKey(key) && !holdsPower(staff, powerOf(key))) throw new StaffForbiddenException()
}

/** Whether the staff member may change the template at this target (as `propose` checks). */
async function mayManageAt(
  staff: StaffUser,
  target: TemplateTarget,
  power: typeof POWER | typeof DOCUMENT_POWER = POWER
) {
  if (!holdsPower(staff, power)) return false
  if (hasRole(staff, 'owner')) return true
  if (target.level === 'global') return schoolScopeOf(staff, power).all
  return regionWithinScope(staff, power, target.regionId)
}

function notFound(): never {
  throw new Exception('Template not found', { status: 404, code: 'E_ROW_NOT_FOUND' })
}

/** The editor's URL for a target (`?konteks=wilayah-<id>` for a Wilayah). */
function editorUrl(key: string, target: TemplateTarget) {
  const path = `${LIST_PATH}/${encodeURIComponent(key)}`
  return target.level === 'global' ? path : `${path}?konteks=wilayah-${target.regionId}`
}

/** The context's Wilayah ids, nearest first (district, regency, province). */
function nearestFirst(context: ResolvedContext) {
  const chain = context.chain
  if (!chain) return []
  return [chain.district?.id, chain.regency?.id, chain.province?.id].filter(
    (id): id is number => typeof id === 'number'
  )
}

/** The chain level of a region id of the context. */
function layerOfRegion(context: ResolvedContext, regionId: number | null) {
  const chain = context.chain
  if (!chain || regionId === null) return null
  for (const level of ['district', 'regency', 'province'] as const) {
    if (chain[level]?.id === regionId) return level
  }
  return null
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
  /**
   * The list: the kinds and every template of the chosen kind with its
   * source. Each row also carries where its body comes from for the
   * console context (`contextSource`) and the editor to open there
   * (`contextHref`: a Wilayah's own editor for a template that takes
   * one, else Nasional's; RS-77 part b, D-588). A gone or empty scope
   * (D-594) gets the same props with no rows.
   */
  async index(ctx: HttpContext) {
    const staff = await readingStaff(ctx)
    const context = await consoleContextOf(ctx)
    const usable = contextUsable(context)
    const t = translate(ctx)
    const contextFields = (
      key: string,
      regional: boolean,
      found: { source: 'national' | 'region' | 'default'; regionId: number | null } | undefined
    ) => {
      const layer = !found
        ? ('default' as const)
        : found.source === 'national'
          ? ('national' as const)
          : (layerOfRegion(context, found.regionId) ?? ('national' as const))
      const contextSource = sourceView(context, t, layer, { regionId: found?.regionId ?? null })
      const path = `${LIST_PATH}/${encodeURIComponent(key)}`
      const contextHref =
        context.parsed.kind === 'region' && regional
          ? editorUrl(key, { level: 'province', regionId: context.parsed.id })
          : withContext(path, context.prop.param)
      return { contextSource, contextHref }
    }
    const given = await ctx.request.validateUsing(filtersValidator, { data: ctx.request.qs() })
    const filters: { q: string; channel: TemplateChannel | ''; kind: 'message' | 'document' } = {
      q: given.q ?? '',
      channel: given.channel ?? '',
      kind: given.kind ?? 'message',
    }
    const kinds = [
      { kind: 'message' as const, available: true },
      { kind: 'document' as const, available: true },
      { kind: 'ai_content' as const, available: false },
    ]
    const q = filters.q.toLowerCase()
    const matches = (row: { key: string; nameKey: string; descriptionKey: string }) =>
      !q ||
      row.key.toLowerCase().includes(q) ||
      ctx.i18n.t(row.nameKey).toLowerCase().includes(q) ||
      ctx.i18n.t(row.descriptionKey).toLowerCase().includes(q)
    if (!usable) {
      return ctx.inertia.render('console/templates', {
        kinds,
        rows: [],
        filters: filters.kind === 'document' ? { ...filters, channel: '' as const } : filters,
        can: { manage: holdsPower(staff, filters.kind === 'document' ? DOCUMENT_POWER : POWER) },
      })
    }
    if (filters.kind === 'document') {
      const frame = await staffTransaction((trx) => frameOverview(trx))
      const rows = documentRegistry
        .all()
        .filter((definition) => definition.scope === 'national')
        .map((definition) => {
          const national = frame.get(definition.key) ?? null
          return {
            key: definition.key,
            kind: 'document' as const,
            channel: null,
            nameKey: templateNameKey(definition.key),
            descriptionKey: templateDescriptionKey(definition.key),
            source: (national ? 'national' : 'default') as 'national' | 'default',
            regional: false,
            regionOverrides: 0,
            regionFlagged: 0,
            status: national?.status ?? null,
            updatedAt: national ? isoOf(national.createdAt) : null,
            ...contextFields(
              definition.key,
              false,
              national?.status === 'active' ? { source: 'national', regionId: null } : undefined
            ),
          }
        })
        .filter(matches)
      return ctx.inertia.render('console/templates', {
        kinds,
        rows,
        filters: { ...filters, channel: '' as const },
        can: { manage: holdsPower(staff, DOCUMENT_POWER) },
      })
    }
    const overview = await staffTransaction((trx) => templateOverview(trx))
    const regionIds = nearestFirst(context)
    const atContext = await staffReadTransaction((client) => templateSourcesAt(client, regionIds))
    const rows = templateRegistry
      .all()
      .filter((definition) => !filters.channel || definition.channel === filters.channel)
      .map((definition) => {
        const entry = overview.get(definition.key)
        const national = entry?.national ?? null
        return {
          key: definition.key,
          kind: 'message' as const,
          channel: definition.channel,
          nameKey: templateNameKey(definition.key),
          descriptionKey: templateDescriptionKey(definition.key),
          source: (national ? 'national' : 'default') as 'national' | 'default',
          regional: definition.regional,
          regionOverrides: entry?.regions ?? 0,
          regionFlagged: entry?.regionFlagged ?? 0,
          status: national?.status ?? null,
          updatedAt: national ? isoOf(national.createdAt) : null,
          ...contextFields(definition.key, definition.regional, atContext.get(definition.key)),
        }
      })
      .filter(matches)
    return ctx.inertia.render('console/templates', {
      kinds,
      rows,
      filters,
      can: { manage: holdsPower(staff, POWER) },
    })
  }

  /**
   * One template for the console context, resolved and scope-checked
   * (`consoleContextOf`, never a raw `konteks`; D-590): Nasional's
   * editor, a Wilayah's own for a template that takes one, and at a
   * Sekolah the editor of the level whose version applies to that school
   * (its nearest Wilayah holding one, else Nasional) with `schoolNote`.
   * A template sent to a person takes Nasional only (D-585): outside
   * Nasional it opens Nasional's editor marked `nationalOnly`.
   */
  async show(ctx: HttpContext) {
    const staff = await readingStaff(ctx)
    // A gone or empty scope goes back to the list, which shows the notice (D-594).
    if (!contextUsable(await consoleContextOf(ctx))) {
      return ctx.response.redirect().toPath(LIST_PATH)
    }
    const key = String(ctx.params.key)
    if (isFrameKey(key)) return this.#showDocument(ctx, staff, key)
    if (!templateRegistry.has(key)) notFound()
    const definition = templateRegistry.get(key)
    const context = await consoleContextOf(ctx)
    const name = (key_: string, data?: Record<string, unknown>) =>
      ctx.i18n.t(key_, data as Record<string, any>)
    const nationalOnly = context.parsed.kind !== 'global' && !definition.regional
    let target: TemplateTarget = { level: 'global' }
    let regionName: string | null = null
    let schoolNote: { levelName: string } | null = null
    if (definition.regional && context.parsed.kind === 'region' && context.prop.regionLevel) {
      const level = context.prop.regionLevel
      target = { level, regionId: context.parsed.id }
      regionName = context.chain?.[level]?.name ?? context.prop.name
    } else if (definition.regional && context.parsed.kind === 'school') {
      const sources = await staffReadTransaction((client) =>
        templateSourcesAt(client, nearestFirst(context))
      )
      const found = sources.get(key)
      const level = found?.source === 'region' ? layerOfRegion(context, found.regionId) : null
      const link = level ? (context.chain?.[level] ?? null) : null
      if (level && link) {
        target = { level, regionId: link.id }
        regionName = link.name
      }
      schoolNote = {
        levelName: link ? regionFullName(name, link) : name('console_context.global'),
      }
    }
    const codeDefault = definition.defaultBody(await texts.translatorFor(null))
    const loaded = await staffTransaction(async (trx) => {
      const now = await templateInForce(trx, key, target, codeDefault)
      const startsAt = now.own?.changeRequestId
        ? ((await trx
            .from('setting_change_requests')
            .where('id', now.own.changeRequestId)
            .select('starts_at')
            .first()) as { starts_at: Date | null } | undefined)
        : undefined
      return { now, startsAt: startsAt?.starts_at ?? null }
    })
    const { now } = loaded
    const t = translate(ctx)
    const manage = await mayManageAt(staff, target)
    return ctx.inertia.render('console/template_edit', {
      template: {
        key,
        kind: 'message' as const,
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
      nationalOnly,
      schoolNote,
      historyHref: `/pengaturan/riwayat?subject=template&key=${encodeURIComponent(key)}`,
      can: { manage },
    })
  }

  /** The checks of a draft body (JSON, on blur): `{ problems: [{ path, rule, message }] }`. */
  async check(ctx: HttpContext) {
    const staff = await managingStaff(ctx)
    const { key } = await ctx.request.validateUsing(checkValidator)
    const body = sentBody(ctx)
    // A school's letterhead and signers are the school's own: never here.
    if (!templateRegistry.has(key) && !isFrameKey(key)) {
      return ctx.response.json({ problems: unknownTemplate(ctx) })
    }
    assertPowerFor(staff, key)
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
    if (isFrameKey(key)) {
      assertPowerFor(staff, key)
      return this.#previewDocument(ctx, staff, key, body)
    }
    if (!templateRegistry.has(key)) {
      return ctx.response.unprocessableEntity({ problems: unknownTemplate(ctx) })
    }
    assertPowerFor(staff, key)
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
      : isFrameKey(key) || (templateRegistry.has(key) && !templateRegistry.get(key).regional)
        ? editorUrl(key, { level: 'global' })
        : editorUrl(key, target)
    const fieldErrors = (errors: Record<string, string[]>) => {
      const bag: Record<string, string[]> = {}
      for (const [field, messages] of Object.entries(errors)) bag[field] = [messages.join(' ')]
      ctx.session.flash('inputErrorsBag', bag)
      return ctx.response.redirect().toPath(back)
    }
    if (!templateRegistry.has(key) && !isFrameKey(key)) {
      return fieldErrors({ key: [ctx.i18n.t('configuration.refused.unknown_template')] })
    }
    assertPowerFor(staff, key)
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

  /** A print frame part: Nasional only, its fields, code default and body in force. */
  async #showDocument(ctx: HttpContext, staff: StaffUser, key: string) {
    const definition = documentRegistry.get(key)
    // The print frame is Nasional only: outside Nasional, Nasional's editor (RS-77, D-590).
    const context = await consoleContextOf(ctx)
    const nationalOnly = context.parsed.kind !== 'global'
    const codeDefault = definition.defaultBody(await texts.translatorFor(null))
    const loaded = await staffTransaction(async (trx) => {
      const now = await templateNow(trx, key, { level: 'global' })
      const requestId = now.own
        ? ((await trx
            .from('template_versions')
            .where('id', (now.own as { id?: number }).id ?? 0)
            .select('change_request_id')
            .first()) as { change_request_id: number | null } | undefined)
        : undefined
      const startsAt = requestId?.change_request_id
        ? ((await trx
            .from('setting_change_requests')
            .where('id', requestId.change_request_id)
            .select('starts_at')
            .first()) as { starts_at: Date | null } | undefined)
        : undefined
      return { now, startsAt: startsAt?.starts_at ?? null }
    })
    const t = translate(ctx)
    const manage = await mayManageAt(staff, { level: 'global' }, DOCUMENT_POWER)
    return ctx.inertia.render('console/template_edit', {
      template: {
        key,
        kind: 'document' as const,
        channel: null,
        nameKey: templateNameKey(key),
        descriptionKey: templateDescriptionKey(key),
        regional: false,
        fields: documentFieldsWithLabels(definition, t),
        defaultBody: codeDefault as FooterBody | SignatureBody,
        currentBody: loaded.now.body as FooterBody | SignatureBody,
        source: loaded.now.source === 'national' ? ('national' as const) : ('default' as const),
        sourceRegionName: null,
        status: loaded.now.own?.status ?? null,
        version: loaded.now.own?.version ?? null,
        startsAt: isoOf(loaded.startsAt),
      },
      target: { level: 'global' as const, regionId: null, regionName: null },
      previewRecords: [],
      nationalOnly,
      schoolNote: null,
      historyHref: `/pengaturan/riwayat?subject=template&key=${encodeURIComponent(key)}`,
      can: { manage },
    })
  }

  /**
   * The sample page with a draft frame part, as a PNG data URL: no
   * letterhead, sample signers and school name. A body that fails a
   * check, or a page that does not compile, is refused (422).
   */
  async #previewDocument(ctx: HttpContext, staff: { id: number }, key: string, body: unknown) {
    const problems = templateBodyProblems(key, body)
    if (problems.length > 0) {
      return ctx.response.unprocessableEntity({ problems: problemsOf(ctx, problems) })
    }
    const parsed = normalisedBodyOf(key, body) as DocumentBody
    // Read in the transaction, compiled after it ends (no connection held while Typst runs).
    const page = await staffTransaction((trx) => documentPageAt(trx, null))
    const result = await compileDocumentSample(
      {
        ...page,
        bodies: {
          ...page.bodies,
          footer: key === FOOTER_KEY ? (parsed as FooterBody) : page.bodies.footer,
          signature: key === SIGNATURE_KEY ? (parsed as SignatureBody) : page.bodies.signature,
        },
      },
      { format: 'png', account: `staff_${staff.id}`, preview: true }
    )
    if (!result.ok) {
      return ctx.response.unprocessableEntity({
        problems: [
          {
            path: 'body',
            rule: result.refusal,
            message: ctx.i18n.t(`configuration.refused.${result.refusal}`),
          },
        ],
      })
    }
    return ctx.response.json({ image: pngDataUrl(result.bytes), withRecord: false })
  }
}
