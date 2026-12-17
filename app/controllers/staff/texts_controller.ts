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
  type TextTarget,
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
} from '#configuration/text_console'
import {
  isSchoolOrphanAt,
  levelTermsOf,
  schoolKeyRefusal,
  schoolOrphans,
  schoolOverridesOf,
  textContextFields,
  textHeldAtSchool,
} from '#configuration/text_context'
import {
  consoleContextOf,
  contextParam,
  contextUsable,
  exactConsoleContext,
  parseContext,
  type ResolvedContext,
} from '#configuration/shared/console_context'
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

/** The posted console context, as the settings editor takes it (D-589, D-590). */
const konteksSchema = vine.string().trim().maxLength(40).optional()

/** The posted context alone, read before the gate so the gate and the target see one value. */
const konteksValidator = vine.compile(vine.object({ konteks: konteksSchema }))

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
    terms: vine.boolean().optional(),
    page: vine.number().withoutDecimals().min(1).max(10000).optional(),
  })
)

/** The draft text of the editor; the length cap is a copy check (2,000), so any string is taken here. */
const draftValidator = vine.compile(
  vine.object({
    key: keySchema,
    value: vine.string().maxLength(20_000),
    konteks: konteksSchema,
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
    /** Absent or `global`: Nasional; `sekolah-<id>`: that school's term (D-590). */
    konteks: konteksSchema,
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

/** Checking, previewing, proposing at Nasional: `texts.manage` over every school (Pemilik always). */
async function managingStaff(ctx: HttpContext): Promise<StaffUser> {
  const staff = await currentStaff(ctx)
  if (!mayManageTexts(staff)) throw new StaffForbiddenException()
  return staff
}

/**
 * Checking, previewing, proposing in a context other than Nasional:
 * `texts.manage` in any scope (Pemilik always); the change flow checks
 * that the scope reaches the school.
 */
async function textStaff(ctx: HttpContext): Promise<StaffUser> {
  const staff = await currentStaff(ctx)
  if (staff.disabledAt || (!hasRole(staff, 'owner') && !staffCan(staff, 'texts.manage'))) {
    throw new StaffForbiddenException()
  }
  return staff
}

/** A `konteks` other than Nasional (absent or `global` is Nasional). */
const outsideNational = (konteks: string | undefined): konteks is string =>
  konteks !== undefined && konteks !== '' && konteks !== 'global'

/**
 * The validated (trimmed) `konteks` and the staff member past the gate
 * it calls for: `textStaff` outside Nasional, else `managingStaff`. The
 * caller targets this same value, so a padded ` global` is Nasional for
 * the gate and the target alike.
 */
async function gatedStaff(ctx: HttpContext) {
  const { konteks } = await ctx.request.validateUsing(konteksValidator)
  const school = outsideNational(konteks)
  const staff = school ? await textStaff(ctx) : await managingStaff(ctx)
  return { staff, konteks, school }
}

type SchoolTarget = Extract<TextTarget, { level: 'school' }>

/**
 * The school a write in `konteks` targets, taken exactly (never the
 * page's fallback, D-589): a refusal message key and where to go back
 * to, or the target with the resolved context.
 */
async function schoolTargetOf(
  ctx: HttpContext,
  staff: StaffUser,
  konteks: string,
  key: string,
  clear = false
): Promise<
  | { ok: false; back: string; refusal: string }
  | { ok: true; back: string; context: ResolvedContext; target: SchoolTarget }
> {
  const parsed = parseContext(konteks)
  const exact = await exactConsoleContext(staff, konteks, (name, data) =>
    ctx.i18n.t(name, data as Record<string, any>)
  )
  if (!exact.ok) {
    return {
      ok: false,
      back: parsed ? `${LIST_PATH}?konteks=${contextParam(parsed)}` : LIST_PATH,
      refusal: `console_context.errors.${exact.reason}`,
    }
  }
  const context = exact.context
  const back = `${LIST_PATH}?konteks=${context.prop.param}`
  if (context.parsed.kind !== 'school' || context.schoolId === null) {
    return { ok: false, back, refusal: 'configuration.refused.text_no_region_level' }
  }
  const levelTerms = await levelTermsOf(context)
  // A reset also takes the school's own override that no longer applies there (D-583).
  const orphaned = clear && (await isSchoolOrphanAt(context.schoolId, key, levelTerms))
  const refusal = schoolKeyRefusal(key, levelTerms, clear, orphaned)
  if (refusal) return { ok: false, back, refusal: `configuration.refused.${refusal}` }
  return { ok: true, back, context, target: { level: 'school', schoolId: context.schoolId } }
}

export default class TextsController {
  /**
   * The list: every text with its default and Global override, 50 a
   * page. Each row also carries its state in the console context
   * (`textContextFields`, D-590): the text in force there and its
   * source, whether it may be changed there and why not, the school's
   * own override, what applies after a reset and the open request.
   * Nasional edits at the page level (`contextEditable`); a Sekolah per
   * row (its terms); a Wilayah never (texts have no region level). A
   * gone or empty scope (D-594) gets the same props with no rows.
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
      terms: given.terms ?? false,
    }
    const context = await consoleContextOf(ctx)
    const usable = contextUsable(context)
    const listed = usable ? await allTextRows() : []
    // At a Sekolah, its own overrides that no longer apply there are listed too, to be reset (D-583).
    const levelTerms =
      context.parsed.kind === 'school' && context.schoolId !== null
        ? await levelTermsOf(context)
        : undefined
    const schoolOverrides =
      levelTerms && context.schoolId !== null
        ? await schoolOverridesOf(context.schoolId)
        : undefined
    const orphans =
      levelTerms && schoolOverrides
        ? schoolOrphans(schoolOverrides, levelTerms)
        : { keys: new Set<string>(), rows: [] }
    const listedKeys = new Set(listed.map((row) => row.key))
    const extra = orphans.rows.filter((row) => !listedKeys.has(row.key))
    const all =
      extra.length > 0
        ? [...listed, ...extra].sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0))
        : listed
    const found = filterRows(all, filters, orphans.keys)
    const total = found.length
    const lastPage = Math.max(1, Math.ceil(total / TEXTS_PER_PAGE))
    const page = Math.min(given.page ?? 1, lastPage)
    const namespaces = [...new Set(all.map((row) => row.namespace))].sort()
    const t = (key: string, data?: Record<string, unknown>) =>
      ctx.i18n.t(key, data as Record<string, any>)
    const manage = mayManageTexts(staff)
    const shown = found.slice((page - 1) * TEXTS_PER_PAGE, page * TEXTS_PER_PAGE)
    const fields = await textContextFields(
      staff,
      context,
      t,
      shown,
      manage,
      levelTerms,
      schoolOverrides
    )
    return ctx.inertia.render('console/texts', {
      rows: shown.map((row) => ({ ...row, ...fields.get(row.key)! })),
      page,
      lastPage,
      total,
      filters,
      areas: [...TEXT_AREAS],
      namespaces,
      context: { level: context.parsed.kind, param: context.prop.param },
      contextEditable: usable && context.parsed.kind === 'global',
      can: { manage, owner: hasRole(staff, 'owner') },
    })
  }

  /**
   * The copy checks of a draft text (JSON, on blur): `{ problems: [{ rule, message }] }`.
   * With a `konteks` other than Nasional the key must also be one of
   * that school's terms (D-590); a context refusal is a problem too.
   */
  async check(ctx: HttpContext) {
    const { staff, konteks, school } = await gatedStaff(ctx)
    const { key, value } = await ctx.request.validateUsing(draftValidator)
    if (!isEditableKey(key)) {
      return ctx.response.json({
        problems: [
          { rule: 'unknown_text', message: ctx.i18n.t('configuration.refused.unknown_text') },
        ],
      })
    }
    if (school) {
      const at = await schoolTargetOf(ctx, staff, konteks!, key)
      if (!at.ok) {
        return ctx.response.json({
          problems: [{ rule: at.refusal.split('.').at(-1), message: ctx.i18n.t(at.refusal) }],
        })
      }
    }
    const text = normaliseText(value) as string
    return ctx.response.json({ problems: problemsOf(ctx, textCopyProblems(key, text)) })
  }

  /**
   * One text item (a new text, or null to reset it) as a draft for the
   * Ringkasan: Nasional without `konteks` (or `global`), else exactly
   * the school `konteks` names, for one of its level's terms (D-590),
   * or a reset of its term whose key is gone (D-583). The gate and the
   * target read the same validated `konteks`. A malformed or out-of-scope context, a Wilayah, a key that is not
   * the school's term or one held by an open request (Pemilik excepted)
   * is refused; nothing is drafted. A refusal comes back as a field
   * error with the rule messages.
   */
  async store(ctx: HttpContext) {
    const { staff, konteks, school } = await gatedStaff(ctx)
    const { key, value, starts_at: startsAt } = await ctx.request.validateUsing(storeValidator)
    let back = konteks === 'global' ? `${LIST_PATH}?konteks=global` : LIST_PATH
    // Every rule the text fails, as one field error the editor shows under the text.
    const fieldError = (field: 'key' | 'value' | 'starts_at', messages: string[]) => {
      ctx.session.flash('inputErrorsBag', { [field]: [messages.join(' ')] })
      return ctx.response.redirect().toPath(back)
    }
    let target: TextTarget = { level: 'global' }
    if (school) {
      const at = await schoolTargetOf(ctx, staff, konteks!, key, value === null)
      back = at.back
      if (!at.ok) return fieldError('key', [ctx.i18n.t(at.refusal)])
      target = at.target
      // An open request holds the term at the school until it ends (Pemilik replaces it).
      if (await textHeldAtSchool(staff, key, at.target.schoolId)) {
        return fieldError('key', [ctx.i18n.t('configuration.refused.text_already_open')])
      }
    } else {
      // A key gone from the lang files may still be reset (its orphaned override cleared).
      const resetsOrphan = value === null && isTextKeyShape(key) && isListedKey(key)
      if (!isEditableKey(key) && !resetsOrphan) {
        return fieldError('key', [ctx.i18n.t('configuration.refused.unknown_text')])
      }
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
        ? { subject: 'text', key, target, clear: true }
        : { subject: 'text', key, target, value }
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
      // A context refusal (the key, or the school out of reach) is shown on the key.
      const onKey =
        error.reason === 'unknown_text' ||
        (target.level === 'school' &&
          ['not_term', 'out_of_scope', 'no_power'].includes(error.reason))
      return fieldError(onKey ? 'key' : 'value', [refusalMessage(ctx, error)])
    }
    return draftChange(ctx, staff, [input], back, startsAt ? { startsAt } : {})
  }

  /**
   * "Lihat di layar asli" (D-583): a console or shared key joins the
   * staff member's session preview; a site key gets a signed link to its
   * public page. A text that fails a check is refused (422 `{ problems }`);
   * an app key previews only in the editor (`previewUrl` null).
   */
  async preview(ctx: HttpContext) {
    const { staff, school } = await gatedStaff(ctx)
    // A school term edited in the console has no preview (staff hold no school account, D-590).
    if (school) {
      return ctx.response.unprocessableEntity({
        problems: [{ rule: 'no_preview', message: ctx.i18n.t('configuration.refused.no_preview') }],
      })
    }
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
