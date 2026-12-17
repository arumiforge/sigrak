import type { HttpContext } from '@adonisjs/core/http'
import type { ChangeInput } from '#configuration/changes'
import { mayOpenSettingsEditor } from '#configuration/setting_pages'
import { settingsEditor, type EditorLang } from '#configuration/settings_editor'
import {
  consoleContextOf,
  contextParam,
  contextUsable,
  exactConsoleContext,
  parseContext,
} from '#configuration/shared/console_context'
import { registry } from '#configuration/registry'
import type { SettingType, SettingValue } from '#configuration/types'
import { draftChange } from '#controllers/staff/setting_changes_controller'
import {
  authorizeStaff,
  currentStaff,
  hasRole,
  staffCan,
  StaffForbiddenException,
} from '#staff/access'
import { settingsDraftValidator } from '#validators/accounts'

/**
 * Konsol › Pengaturan (RS-83 part a, D-589): the settings editor for
 * the console context of the top bar. Every registry entry the person
 * may see (Pemilik, `settings.view`, or the entry's own power) shows
 * its value there with its source; those this person may change at the
 * context's own level are edited in place, and the whole draft goes
 * through the change flow (Ringkasan, then Pemilik's code or approval).
 */
export default class SettingsController {
  /**
   * The editor; `?cari=<key>` (the palette) is echoed when it names a
   * field. A gone or empty scope (D-594) gets the same props with no
   * groups and no fields: never the Nasional placeholder's values.
   */
  async show(ctx: HttpContext) {
    const staff = await currentStaff(ctx)
    if (!mayOpenSettingsEditor(staff)) throw new StaffForbiddenException()
    const context = await consoleContextOf(ctx)
    const editor = contextUsable(context) ? await settingsEditor(staff, context, langOf(ctx)) : null
    const groups = editor?.groups ?? []
    const fields = editor?.fields ?? []
    const cari = ctx.request.qs().cari
    const search =
      typeof cari === 'string' && fields.some((field) => field.key === cari.trim())
        ? cari.trim()
        : null
    const sends = hasRole(staff, 'owner') || staffCan(staff, 'settings.view')
    return ctx.inertia.render('console/settings', {
      groups,
      fields,
      search,
      level: context.parsed.kind,
      canSend: sends && fields.some((field) => field.editable),
    })
  }

  /**
   * The whole draft: `{ konteks, items: {key, value?, clear?, locked?}[] }`.
   * The context is taken exactly as sent (never the fallback of the top
   * bar); one outside the scope or malformed is refused. Each item goes
   * to the context's own level; the change flow checks type, right and
   * scope again and opens the Ringkasan.
   */
  async update(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'settings.view')
    const { konteks, items } = await ctx.request.validateUsing(settingsDraftValidator)
    const lang = langOf(ctx)
    const exact = await exactConsoleContext(staff, konteks, lang.t)
    if (!exact.ok) {
      ctx.session.flash('error', ctx.i18n.t(`console_context.errors.${exact.reason}`))
      const parsed = parseContext(konteks)
      return ctx.response
        .redirect()
        .toPath(parsed ? `${EDITOR}?konteks=${contextParam(parsed)}` : EDITOR)
    }
    const context = exact.context
    const back = `${EDITOR}?konteks=${context.prop.param}`
    const editor = await settingsEditor(staff, context, lang, {
      keys: items.map((item) => item.key),
    })
    const fields = new Map(editor.fields.map((field) => [field.key, field]))
    const inputs: ChangeInput[] = []
    for (const item of items) {
      const field = fields.get(item.key)
      const refusal = !field
        ? 'configuration.refused.unknown_setting'
        : field.reason === 'locked_above' && !item.clear
          ? 'console_context.editor.locked_above'
          : field.reason === 'secret' ||
              field.reason === 'own_page' ||
              field.reason === 'unsupported_type' ||
              field.reason === 'env'
            ? 'console_context.editor.not_here'
            : field.reason === 'already_open'
              ? 'configuration.refused.already_open'
              : null
      if (refusal) {
        ctx.session.flash('error', ctx.i18n.t(refusal))
        return ctx.response.redirect().toPath(back)
      }
      const type = registry.get(item.key).type
      inputs.push({
        key: item.key,
        target: editor.target,
        ...(item.clear ? { clear: true } : { value: coerce(type, item.value) }),
        // A set here fixes the value at this level even when it equals the
        // inherited one (RS-83, D-589); only this editor asks for that.
        ...(item.clear ? {} : { locked: item.locked === true, fixHere: true }),
      })
    }
    return draftChange(ctx, staff, inputs, back)
  }
}

const EDITOR = '/pengaturan'

function langOf(ctx: HttpContext): EditorLang {
  return {
    t: (key, data) => ctx.i18n.t(key, data as Record<string, any>),
    has: (key) => ctx.i18n.hasMessage(key),
  }
}

const NUMBER = /^-?\d+(\.\d+)?$/

/**
 * A posted value read as its type where a form sends text: numbers and
 * switches. Anything else passes unchanged; the change flow refuses a
 * value that does not fit (`invalid_value`).
 */
function coerce(type: SettingType, value: unknown): SettingValue {
  if (type.kind === 'list' || type.kind === 'non_empty_list') {
    return Array.isArray(value)
      ? value.map((item) => coerce(type.of, item))
      : (value as SettingValue)
  }
  if (typeof value !== 'string') return value as SettingValue
  if (type.kind === 'boolean') {
    if (['true', 'on', '1'].includes(value)) return true
    if (['false', 'off', '0'].includes(value)) return false
    return value
  }
  const numeric =
    type.kind === 'enum'
      ? type.values.every((one) => typeof one === 'number')
      : ![
          'text',
          'colour',
          'time_of_day',
          'month_day',
          'date',
          'file',
          'secret',
          'ref',
          'object',
          'map',
        ].includes(type.kind)
  const trimmed = value.trim()
  return numeric && NUMBER.test(trimmed) ? Number(trimmed) : value
}
