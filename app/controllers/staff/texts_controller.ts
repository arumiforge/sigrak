import type { HttpContext } from '@adonisjs/core/http'
import vine from '@vinejs/vine'
import {
  ChangeRefusedException,
  latestStart,
  summarize,
  type TextChangeInput,
} from '#configuration/changes'
import {
  isTextKeyShape,
  MAX_KEY_LENGTH,
  normaliseText,
  textCopyProblems,
  textOverridesOf,
} from '#configuration/texts'
import {
  TEXT_AREAS,
  TEXTS_PER_PAGE,
  allTextRows,
  areaOfKey,
  filterRows,
  isListedKey,
  isEditableKey,
  type TextFilters,
  type TextRow,
} from '#configuration/text_console'
import { consoleContextOf, sourceView } from '#configuration/shared/console_context'
import { staffReadTransaction } from '#tenancy/tenant_transaction'
import {
  MAX_PREVIEW_KEYS,
  checkedDraft,
  consolePreviewPath,
  endConsolePreview,
  mayManageTexts,
  previewProp,
  previewable,
  putConsolePreview,
  recordedSitePreviewUrl,
} from '#configuration/text_preview'
import { draftChange, refusalMessage, wibDate } from '#controllers/staff/setting_changes_controller'
import type { CopyProblem } from '#services/i18n/copy_checks'
import { currentStaff, hasRole, staffCan, StaffForbiddenException } from '#staff/access'
import type StaffUser from '#models/staff_user'

/**
 * Konsol › Teks dan istilah (RS-75 part b, D-581, D-583). Reading needs
 * `settings.view` or `texts.manage`; checking, previewing and proposing
 * a Global text need `texts.manage` over every school (Pemilik always).
 * A proposal never writes here: it becomes a draft for the Ringkasan
 * (`draftChange`), like the other console changes.
 */

const LIST_PATH = '/teks-istilah'

const keySchema = vine
  .string()
  .trim()
  .maxLength(MAX_KEY_LENGTH)
  .regex(/^[a-z0-9_]+(\.[a-z0-9_]+)+$/)

const filtersValidator = vine.compile(
  vine.object({
    q: vine.string().trim().maxLength(200).optional(),
    area: vine.enum(TEXT_AREAS).optional(),
    namespace: vine
      .string()
      .trim()
      .maxLength(60)
      .regex(/^[a-z0-9_]+$/)
      .optional(),
    overridden: vine.boolean().optional(),
    flagged: vine.boolean().optional(),
    page: vine.number().withoutDecimals().min(1).max(10000).optional(),
  })
)

/** The draft text of the editor; the length cap is a copy check (2,000), so any string is taken here. */
const draftValidator = vine.compile(
  vine.object({
    key: keySchema,
    value: vine.string().maxLength(20_000),
  })
)

const storeValidator = vine.compile(
  vine.object({
    key: keySchema,
    /** null resets the Global text to the lang file's. */
    value: vine.string().maxLength(20_000).nullable(),
    starts_at: vine
      .string()
      .trim()
      .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/)
      .optional(),
  })
)

/** The editor's problems as the page shows them. */
function problemsOf(ctx: HttpContext, problems: CopyProblem[]) {
  return problems.map((problem) => ({
    rule: problem.rule,
    message: ctx.i18n.t(problem.messageKey, problem.params ?? {}),
  }))
}

/** Reading: `settings.view` or `texts.manage` (Pemilik always). */
async function readingStaff(ctx: HttpContext) {
  const staff = await currentStaff(ctx)
  if (
    !hasRole(staff, 'owner') &&
    !staffCan(staff, 'settings.view') &&
    !staffCan(staff, 'texts.manage')
  ) {
    throw new StaffForbiddenException()
  }
  return staff
}

/** Checking, previewing, proposing: `texts.manage` over every school (Pemilik always). */
async function managingStaff(ctx: HttpContext): Promise<StaffUser> {
  const staff = await currentStaff(ctx)
  if (!mayManageTexts(staff)) throw new StaffForbiddenException()
  return staff
}

export default class TextsController {
  /**
   * The list: every text with its default and Global override, 50 a
   * page. Each row also carries the text in force for the console
   * context (`contextText`) and its source (`contextSource`): a
   * Sekolah's own override, else Nasional's, else the default; a
   * Wilayah has no texts of its own (RS-77 part b). Texts change only at
   * Nasional (`contextEditable`, D-588).
   */
  async index(ctx: HttpContext) {
    const staff = await readingStaff(ctx)
    const given = await ctx.request.validateUsing(filtersValidator, { data: ctx.request.qs() })
    const filters: TextFilters = {
      q: given.q ?? '',
      area: given.area ?? null,
      namespace: given.namespace ?? '',
      overridden: given.overridden ?? false,
      flagged: given.flagged ?? false,
    }
    const all = await allTextRows()
    const found = filterRows(all, filters)
    const total = found.length
    const lastPage = Math.max(1, Math.ceil(total / TEXTS_PER_PAGE))
    const page = Math.min(given.page ?? 1, lastPage)
    const namespaces = [...new Set(all.map((row) => row.namespace))].sort()
    const context = await consoleContextOf(ctx)
    const t = (key: string, data?: Record<string, unknown>) =>
      ctx.i18n.t(key, data as Record<string, any>)
    const schoolOverrides = context.schoolId
      ? await staffReadTransaction((client) => textOverridesOf(client, context.schoolId))
      : []
    const schoolTexts = new Map(schoolOverrides.map((row) => [row.key, row.value]))
    const atContext = (row: TextRow) => {
      const own = schoolTexts.get(row.key)
      if (own !== undefined) {
        return { contextText: own, contextSource: sourceView(context, t, 'school') }
      }
      if (row.globalText !== null) {
        return { contextText: row.globalText, contextSource: sourceView(context, t, 'national') }
      }
      return { contextText: row.defaultText, contextSource: sourceView(context, t, 'default') }
    }
    return ctx.inertia.render('console/texts', {
      rows: found
        .slice((page - 1) * TEXTS_PER_PAGE, page * TEXTS_PER_PAGE)
        .map((row) => ({ ...row, ...atContext(row) })),
      page,
      lastPage,
      total,
      filters,
      areas: [...TEXT_AREAS],
      namespaces,
      contextEditable: context.parsed.kind === 'global',
      can: { manage: mayManageTexts(staff) },
    })
  }

  /** The copy checks of a draft text (JSON, on blur): `{ problems: [{ rule, message }] }`. */
  async check(ctx: HttpContext) {
    await managingStaff(ctx)
    const { key, value } = await ctx.request.validateUsing(draftValidator)
    if (!isEditableKey(key)) {
      return ctx.response.json({
        problems: [
          { rule: 'unknown_text', message: ctx.i18n.t('configuration.refused.unknown_text') },
        ],
      })
    }
    const text = normaliseText(value) as string
    return ctx.response.json({ problems: problemsOf(ctx, textCopyProblems(key, text)) })
  }

  /**
   * One Global text item (a new text, or null to reset it) as a draft
   * for the Ringkasan. A refusal comes back as a field error with the
   * rule messages.
   */
  async store(ctx: HttpContext) {
    const staff = await managingStaff(ctx)
    const { key, value, starts_at: startsAt } = await ctx.request.validateUsing(storeValidator)
    // Every rule the text fails, as one field error the editor shows under the text.
    const fieldError = (field: 'key' | 'value' | 'starts_at', messages: string[]) => {
      ctx.session.flash('inputErrorsBag', { [field]: [messages.join(' ')] })
      return ctx.response.redirect().toPath(LIST_PATH)
    }
    // A key gone from the lang files may still be reset (its orphaned override cleared).
    const resetsOrphan = value === null && isTextKeyShape(key) && isListedKey(key)
    if (!isEditableKey(key) && !resetsOrphan) {
      return fieldError('key', [ctx.i18n.t('configuration.refused.unknown_text')])
    }
    if (startsAt) {
      const start = wibDate(startsAt)
      if (!start || start.getTime() <= Date.now()) {
        return fieldError('starts_at', [ctx.i18n.t('configuration.refused.not_scheduled_time')])
      }
      if (start.getTime() > latestStart().getTime()) {
        return fieldError('starts_at', [ctx.i18n.t('configuration.refused.schedule_too_far')])
      }
    }
    const input: TextChangeInput =
      value === null
        ? { subject: 'text', key, target: { level: 'global' }, clear: true }
        : { subject: 'text', key, target: { level: 'global' }, value }
    try {
      await summarize({ kind: 'staff', staff }, [input])
    } catch (error) {
      if (!(error instanceof ChangeRefusedException)) throw error
      if (error.problems?.length) {
        return fieldError(
          'value',
          problemsOf(ctx, error.problems).map((problem) => problem.message)
        )
      }
      return fieldError(error.reason === 'unknown_text' ? 'key' : 'value', [
        refusalMessage(ctx, error),
      ])
    }
    return draftChange(ctx, staff, [input], LIST_PATH, startsAt ? { startsAt } : {})
  }

  /**
   * "Lihat di layar asli" (D-583): a console or shared key joins the
   * staff member's session preview; a site key gets a signed link to its
   * public page. A text that fails a check is refused (422 `{ problems }`);
   * an app key previews only in the editor (`previewUrl` null).
   */
  async preview(ctx: HttpContext) {
    const staff = await managingStaff(ctx)
    const { key, value } = await ctx.request.validateUsing(draftValidator)
    if (!isEditableKey(key)) {
      return ctx.response.unprocessableEntity({
        problems: [
          { rule: 'unknown_text', message: ctx.i18n.t('configuration.refused.unknown_text') },
        ],
      })
    }
    const text = normaliseText(value) as string
    const problems = textCopyProblems(key, text)
    const draft = checkedDraft(key, text)
    if (problems.length > 0 || !draft) {
      return ctx.response.unprocessableEntity({
        problems: problems.length
          ? problemsOf(ctx, problems)
          : [{ rule: 'empty', message: ctx.i18n.t('configuration.texts.preview_empty') }],
      })
    }
    if (!previewable(key)) return ctx.response.json({ previewUrl: null, textPreview: null })
    if (areaOfKey(key) === 'site') {
      return ctx.response.json({
        previewUrl: await recordedSitePreviewUrl(staff, key, draft.text),
        textPreview: null,
      })
    }
    const preview = putConsolePreview(ctx, staff.id, key, draft.text)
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
      previewUrl: consolePreviewPath(key),
      textPreview: previewProp(preview),
    })
  }

  /** Ends the staff member's console preview (the banner's "Akhiri"). */
  async endPreview(ctx: HttpContext) {
    await currentStaff(ctx)
    endConsolePreview(ctx)
    return ctx.response.json({ ok: true })
  }
}
