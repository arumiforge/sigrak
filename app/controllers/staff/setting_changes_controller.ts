import { Exception } from '@adonisjs/core/exceptions'
import type { HttpContext } from '@adonisjs/core/http'
import vine from '@vinejs/vine'
import type StaffUser from '#models/staff_user'
import {
  ChangeRefusedException,
  consoleRequest,
  consoleRequests,
  decideAsOwner,
  labelOf,
  propose,
  summarize,
  withdraw,
  type AnyChangeInput,
  type Decided,
  type Proposed,
  type RequestView,
  type Summary,
} from '#configuration/changes'
import {
  consoleHistory,
  HISTORY_SUBJECTS,
  restoreInputs,
  type RestoreSubject,
} from '#configuration/history'
import { importNotice } from '#configuration/packages'
import { registry } from '#configuration/registry'
import { mayOpenApprovals } from '#configuration/shared/approvals_gate'
import { featureRegistry } from '#configuration/features/registry'
import { featureLabelOf, featureTargetView, isFeatureInput } from '#configuration/features/targets'
import { isRolePowerInput, parseRolePowerKey } from '#configuration/role_powers'
import { isSchoolRolePowerInput, parseSchoolRolePowerKey } from '#configuration/school_role_powers'
import { isStaffScopeInput, parseStaffScopeKey } from '#configuration/staff_scopes'
import { isTextInput, isTextKeyShape } from '#configuration/texts'
import { draftLifetimeMs, secretValues } from '#configuration/secrets'
import { isDocumentKey, isTemplateInput, isTemplateKey } from '#configuration/templates/flow'
import { templateNameKey } from '#configuration/templates/registry'
import { schoolRolePowerLabel } from '#configuration/version_view'
import {
  hasSecret,
  isSecretMarker,
  type KeyListEntry,
  type SettingValue,
} from '#configuration/types'
import {
  authorizeStaff,
  currentStaff,
  hasRole,
  staffCan,
  StaffForbiddenException,
  withinScope,
} from '#staff/access'
import type { StaffAbility } from '#staff/abilities'
import { twoFactorEnabled } from '#staff/two_factor'
import { powerLabelKey } from '../../school_roles/powers.js'

/**
 * Konsol: Ringkasan perubahan and Persetujuan (RS-73 part b,
 * docs/drafts/configuration-model.md §7, §8). A settings form does not
 * write: it keeps the change as a draft in the session and opens the
 * Ringkasan; Pemilik applies it there with a fresh 2FA code, other
 * staff send it to Pemilik. Persetujuan lists what waits: Pemilik
 * approves several with one code or rejects with a note; the proposer
 * may withdraw their own.
 *
 * Secrets (part c): the draft keeps a secret value only encrypted
 * (bound to the staff member, valid two hours), whatever the session
 * store; the pages show "Tersimpan", "Diganti" or "Dihapus" instead of
 * a secret, never the value.
 *
 * History, restore and schedule (part d, D-573): Riwayat versi lists
 * every applied version; "Pulihkan" turns one version, or every version
 * of one change, into a draft that goes through the same Ringkasan and
 * approval (a new version, history untouched). The Ringkasan takes an
 * optional start time (WIB): an approved change then waits as
 * "Terjadwal" until the minute job applies it.
 */

const DRAFT_KEY = 'configuration.draft'
const SUMMARY_PATH = '/pengaturan/ringkasan'
const APPROVALS_PATH = '/persetujuan'
const HISTORY_PATH = '/pengaturan/riwayat'

/** A draft item; a secret's value is in `sealed`, never in `value`. */
type DraftInput = AnyChangeInput & { sealed?: string }

interface Draft {
  inputs: DraftInput[]
  returnTo: string
  /** Epoch milliseconds; a draft without secrets expires too. */
  expiresAt: number
  /** Set by "Pulihkan" only: the version this draft brings back. */
  restoreOf?: number
  /** Set by a package import only (§12, D-575): the `setting_packages` row; always needs Pemilik. */
  packageId?: number
  /** A start time the form gave (`datetime-local`, WIB), offered again on the Ringkasan. */
  startsAt?: string
}

/** Where a draft comes from besides a form: a restore or a package import. */
export interface DraftOrigin {
  restoreOf?: number
  packageId?: number
  /** Teks dan istilah (D-583): the start time typed with the text. */
  startsAt?: string
}

function isSecretKey(key: string) {
  return registry.has(key) && hasSecret(registry.get(key).type)
}

function sealDraft(staff: StaffUser, inputs: AnyChangeInput[]): DraftInput[] {
  return inputs.map((input) => {
    if (
      isFeatureInput(input) ||
      isRolePowerInput(input) ||
      isStaffScopeInput(input) ||
      isSchoolRolePowerInput(input) ||
      isTextInput(input) ||
      isTemplateInput(input)
    ) {
      return input
    }
    if (input.clear || input.value === undefined || !isSecretKey(input.key)) return input
    const { value, ...rest } = input
    return { ...rest, sealed: secretValues.sealDraft(staff.id, value) }
  })
}

/** The draft's inputs with their secrets decrypted; null when expired or one no longer opens. */
function openDraft(staff: StaffUser, draft: Draft): AnyChangeInput[] | null {
  if (typeof draft.expiresAt !== 'number' || Date.now() > draft.expiresAt) return null
  const inputs: AnyChangeInput[] = []
  for (const { sealed, ...input } of draft.inputs) {
    if (
      sealed === undefined ||
      isFeatureInput(input) ||
      isRolePowerInput(input) ||
      isStaffScopeInput(input) ||
      isSchoolRolePowerInput(input) ||
      isTextInput(input) ||
      isTemplateInput(input)
    ) {
      inputs.push(input)
      continue
    }
    try {
      inputs.push({ ...input, value: secretValues.openDraft(staff.id, input.key, sealed) })
    } catch {
      return null
    }
  }
  return inputs
}

type Translate = (key: string, data?: Record<string, any>) => string

/** A key of a key list as page text: label, provider and last four characters. */
function keyText(t: Translate, entry: KeyListEntry) {
  const details = [
    entry.provider ? t(`integrations.team_key.providers.${entry.provider}`) : null,
    entry.last4 ? t('configuration.value.key_last4', { last4: entry.last4 }) : null,
  ].filter((part): part is string => part !== null)
  return details.length > 0 ? `${entry.label} (${details.join(', ')})` : entry.label
}

/**
 * A secret's marker as page text (a key list's with the keys added and
 * removed, never the key itself); any other value as it is.
 */
export function shownWith(t: Translate, value: SettingValue | null): SettingValue | null {
  if (!isSecretMarker(value)) return value
  const parts = [t(`configuration.value.secret_${value.secret}`)]
  for (const side of ['added', 'removed'] as const) {
    const entries = value[side] ?? []
    if (entries.length === 0) continue
    parts.push(
      t(`configuration.value.keys_${side}`, {
        keys: entries.map((entry) => keyText(t, entry)).join('; '),
      })
    )
  }
  return parts.length === 1 ? parts[0] : `${parts[0]}. ${parts.slice(1).join(' ')}`
}

function shown(ctx: HttpContext, value: SettingValue | null): SettingValue | null {
  return shownWith((key, data) => ctx.i18n.t(key, data), value)
}

const confirmValidator = vine.compile(
  vine.object({
    reason: vine.string().trim().maxLength(500).optional(),
    code: vine.string().trim().maxLength(12).optional(),
    starts_at: vine
      .string()
      .trim()
      .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/)
      .optional(),
  })
)

/** A `datetime-local` value read as WIB (Asia/Jakarta has no daylight saving). */
export function wibDate(value: string | undefined | null) {
  if (!value) return null
  const date = new Date(`${value}:00+07:00`)
  return Number.isNaN(date.getTime()) ? null : date
}

const historyValidator = vine.compile(
  vine.object({
    key: vine.string().trim().maxLength(120).optional(),
    page: vine.number().withoutDecimals().min(1).max(10000).optional(),
    /**
     * `feature`: the switch versions (RS-74 part b), for staff with
     * `features.view`; `role_power`: the Peran matrix's versions (D-578),
     * for staff with `access.view`; `staff_scope`: the staff scopes'
     * versions (D-580), for staff with `staff.view` (they name people);
     * `text`: the text overrides' versions (D-581, D-583), for staff with
     * `settings.view` or `texts.manage`; `template`: the message
     * templates' versions (D-585), for staff with `settings.view` or
     * `message_templates.manage`; `school_role_power`: the cells schools
     * changed on Peran sekolah (D-690), for staff with `settings.view`.
     */
    subject: vine.enum(HISTORY_SUBJECTS).optional(),
  })
)

const approveValidator = vine.compile(
  vine.object({
    ids: vine.array(vine.number().withoutDecimals().min(1)).minLength(1).maxLength(100),
    code: vine.string().trim().maxLength(12),
    /** "Setujui dengan nilai sekarang berubah" (D-592): the fingerprint the page showed. */
    acceptChanged: vine
      .array(
        vine.object({
          id: vine.number().withoutDecimals().min(1),
          fingerprint: vine.string().trim().maxLength(64),
        })
      )
      .maxLength(100)
      .optional(),
  })
)

/** A rejection always says why, in the console too (D-568, D-592). */
const rejectValidator = vine.compile(
  vine.object({
    ids: vine.array(vine.number().withoutDecimals().min(1)).minLength(1).maxLength(100),
    note: vine.string().trim().minLength(1).maxLength(500),
  })
)

/** `?usulan=<id>`, read leniently: anything but a plain id in range is no selection. */
function selectedOf(value: unknown): number | null {
  if (typeof value !== 'string' || !/^\d{1,15}$/.test(value)) return null
  const id = Number(value)
  return id >= 1 && Number.isSafeInteger(id) ? id : null
}

/**
 * One row's outcome of a bulk decision, flashed for the inbox and the
 * detail page (D-592). The page words each status itself
 * (`console_approvals.json` `results.*`).
 */
export interface ApprovalResult {
  id: number
  status: Decided['status']
}

const RESULTS_FLASH = 'approvalResults'

/** The refusals of a Peran sekolah cell (D-690), worded for that page (`school_roles.errors.*`). */
const SCHOOL_POWER_MESSAGES: Partial<Record<ChangeRefusedException['reason'], string>> = {
  school_power_locked: 'cell_locked',
  school_power_own_role: 'own_role',
  school_power_scope: 'scope_unknown',
  changed_meanwhile: 'stale',
  already_open: 'already_open',
}

/** Reasons any kind of change gives: only a cell's key gets the page's own words. */
const SHARED_REASONS: readonly ChangeRefusedException['reason'][] = [
  'changed_meanwhile',
  'already_open',
]

/** The page text of a refusal (`configuration.refused.*`). */
export function refusalMessage(ctx: HttpContext, error: ChangeRefusedException) {
  const message = SCHOOL_POWER_MESSAGES[error.reason]
  const cell = error.key ? parseSchoolRolePowerKey(error.key) : null
  if (message && (cell || !SHARED_REASONS.includes(error.reason))) {
    return ctx.i18n.t(`school_roles.errors.${message}`, {
      role: cell ? ctx.i18n.t(`school_roles.roles.${cell.role}`) : '',
      power: cell ? ctx.i18n.t(powerLabelKey(cell.power)) : '',
    })
  }
  return ctx.i18n.t(`configuration.refused.${error.reason}`, {
    minutes: error.minutes ?? 15,
  })
}

/**
 * Starts a console change: checks it (a refusal is flashed and the
 * form shown again), keeps it as the draft and opens the Ringkasan.
 */
function sameBase(sent: number | undefined, now: number) {
  return sent === undefined || sent === now
}

export async function draftChange(
  ctx: HttpContext,
  staff: StaffUser,
  inputs: AnyChangeInput[],
  returnTo: string,
  origin: DraftOrigin = {}
) {
  const { restoreOf, packageId, startsAt } = origin
  let summary: Summary
  try {
    summary = await summarize({ kind: 'staff', staff }, inputs, { viaPackage: Boolean(packageId) })
  } catch (error) {
    if (!(error instanceof ChangeRefusedException)) throw error
    ctx.session.flash('error', refusalMessage(ctx, error))
    return ctx.response.redirect().toPath(returnTo)
  }
  // A page that sent the version it showed (Sakelar fitur) is refused at
  // once when the target changed since.
  if (inputs.some((input, index) => !sameBase(input.baseVersion, summary.items[index].version))) {
    ctx.session.flash('error', ctx.i18n.t('configuration.refused.changed_meanwhile'))
    return ctx.response.redirect().toPath(returnTo)
  }
  // Each item keeps the version it was built on: a change made meanwhile
  // refuses the confirm instead of being overwritten (a key list above all).
  const based = inputs.map((input, index) => ({
    ...input,
    baseVersion: summary.items[index].version,
  }))
  ctx.session.put(DRAFT_KEY, {
    inputs: sealDraft(staff, based),
    returnTo,
    expiresAt: Date.now() + draftLifetimeMs(),
    ...(restoreOf ? { restoreOf } : {}),
    ...(packageId ? { packageId } : {}),
    ...(startsAt ? { startsAt } : {}),
  } satisfies Draft)
  return ctx.response.redirect().toPath(SUMMARY_PATH)
}

/**
 * Who may act on a draft or a restore (RS-74 review): settings need the
 * settings power; a switch the features power; a public-site setting
 * (`site.*`, changed with `features.manage`, D-577) either; a role
 * power (D-578), a staff scope (D-580) and a school's own role power
 * (D-690) `access.manage` for every action. `look`
 * opens or drops the Ringkasan, `send` confirms it, `restore` turns a
 * version into a draft (the same power as "Pulihkan" on Riwayat versi).
 * Pemilik always. `summarize` and `propose` still check each target.
 */
type DraftAction = 'look' | 'send' | 'restore'

const SETTING_POWER: Record<DraftAction, StaffAbility> = {
  look: 'settings.view',
  send: 'settings.view',
  restore: 'settings.manage',
}

const FEATURE_POWER: Record<DraftAction, StaffAbility> = {
  look: 'features.view',
  send: 'features.manage',
  restore: 'features.manage',
}

const ROLE_POWER_POWER: Record<DraftAction, StaffAbility> = {
  look: 'access.manage',
  send: 'access.manage',
  restore: 'access.manage',
}

/** Staff scopes (D-580) and the schools' own role powers (D-690): as role powers. */
const STAFF_SCOPE_POWER = ROLE_POWER_POWER
const SCHOOL_ROLE_POWER_POWER = ROLE_POWER_POWER

/** Texts (D-581, D-583): one power for every action on a draft. */
const TEXT_POWER: Record<DraftAction, StaffAbility> = {
  look: 'texts.manage',
  send: 'texts.manage',
  restore: 'texts.manage',
}

/** Message templates (D-585): one power for every action on a draft. */
const TEMPLATE_POWER: Record<DraftAction, StaffAbility> = {
  look: 'message_templates.manage',
  send: 'message_templates.manage',
  restore: 'message_templates.manage',
}

/** Document templates (D-586): the print frame's parts, with their own power. */
const DOCUMENT_TEMPLATE_POWER: Record<DraftAction, StaffAbility> = {
  look: 'document_templates.manage',
  send: 'document_templates.manage',
  restore: 'document_templates.manage',
}

const POWER_SETS = [
  SETTING_POWER,
  FEATURE_POWER,
  ROLE_POWER_POWER,
  TEXT_POWER,
  TEMPLATE_POWER,
  DOCUMENT_TEMPLATE_POWER,
]

/**
 * Each kind's `look` power, for the guard test that keeps them equal to
 * `APPROVAL_POWERS` (approvals_gate.ts), the Persetujuan gate (D-594).
 */
export const LOOK_POWERS: readonly StaffAbility[] = POWER_SETS.map((set) => set.look)

function isSiteKey(key: string) {
  return key.startsWith('site.')
}

/** Whether `staff` may take `action` on every item (an empty list never). */
export function mayActOn(
  staff: StaffUser,
  inputs: readonly { key: string; subject?: unknown }[],
  action: DraftAction
) {
  if (hasRole(staff, 'owner')) return true
  if (inputs.length === 0) return false
  const setting = staffCan(staff, SETTING_POWER[action])
  const feature = staffCan(staff, FEATURE_POWER[action])
  const rolePower = staffCan(staff, ROLE_POWER_POWER[action])
  const staffScope = staffCan(staff, STAFF_SCOPE_POWER[action])
  // A restore brings back a version of Riwayat versi, which opens with `settings.view` (D-690).
  const schoolRolePower =
    staffCan(staff, SCHOOL_ROLE_POWER_POWER[action]) &&
    (action !== 'restore' || staffCan(staff, 'settings.view'))
  // Texts have one power for every action (D-581); the change flow checks its reach.
  const text = staffCan(staff, TEXT_POWER[action])
  // Templates likewise (D-585, D-586); the change flow checks the target's reach.
  const template = staffCan(staff, TEMPLATE_POWER[action])
  const documentTemplate = staffCan(staff, DOCUMENT_TEMPLATE_POWER[action])
  return inputs.every((input) =>
    isTemplateInput(input)
      ? isDocumentKey(input.key)
        ? documentTemplate
        : template
      : isTextInput(input)
        ? text
        : isStaffScopeInput(input)
          ? staffScope
          : isSchoolRolePowerInput(input)
            ? schoolRolePower
            : isRolePowerInput(input)
              ? rolePower
              : isFeatureInput(input)
                ? feature
                : isSiteKey(input.key)
                  ? setting || feature
                  : setting
  )
}

/**
 * The signed-in staff member when they hold any power that opens a
 * draft; a 403 otherwise. `look` (Persetujuan and the Ringkasan) is the
 * one Persetujuan gate of approvals_gate.ts, the rule the menu, the
 * palette and the `mayOpenApprovals` prop read (D-594).
 */
async function draftStaff(ctx: HttpContext, action: DraftAction) {
  const staff = await currentStaff(ctx)
  const allowed =
    action === 'look'
      ? mayOpenApprovals(staff)
      : hasRole(staff, 'owner') || POWER_SETS.some((set) => staffCan(staff, set[action]))
  if (!allowed) throw new StaffForbiddenException()
  return staff
}

/**
 * Refuses (403) versions of a school's role powers (D-690) in a school
 * `settings.view` does not reach: Riwayat versi does not list them, so
 * their id opens no Ringkasan either.
 */
async function assertMayReadCells(staff: StaffUser, subjects: readonly RestoreSubject[]) {
  if (hasRole(staff, 'owner')) return
  const cells = subjects.filter((subject) => subject.subject === 'school_role_power')
  for (const schoolId of new Set(cells.map((cell) => cell.schoolId))) {
    if (!schoolId || !(await withinScope(staff, 'settings.view', schoolId))) {
      throw new StaffForbiddenException()
    }
  }
}

/** Refuses (403) a draft whose items the staff member may not take `action` on. */
function assertMayActOn(staff: StaffUser, draft: Draft, action: DraftAction) {
  if (!mayActOn(staff, draft.inputs, action)) throw new StaffForbiddenException()
}

function draftOf(ctx: HttpContext): Draft | null {
  const draft = ctx.session.get(DRAFT_KEY) as Draft | undefined
  return draft && Array.isArray(draft.inputs) ? draft : null
}

function itemsOf(ctx: HttpContext, summary: Summary) {
  return summary.items.map((item) => ({
    key: item.key,
    label: item.template
      ? `template:${labelOf(item.key, item.target)}`
      : item.staffScope
        ? `${item.key} @ staff_scope`
        : item.rolePower
          ? `${item.key} @ role_power`
          : item.subject === 'school_role_power'
            ? schoolRolePowerLabel((key, data) => ctx.i18n.t(key, data), item.key)
            : item.feature
              ? featureLabelOf(item.key, item.feature)
              : labelOf(item.key, item.target),
    // A switch shows as on/off, a rollout as a number of percent (RS-74); a role power on/off;
    // a text override as text (D-581).
    type:
      item.subject === 'template'
        ? 'template'
        : item.subject === 'text'
          ? 'text'
          : item.staffScope
            ? 'staff_scope'
            : item.rolePower
              ? 'boolean'
              : item.subject === 'school_role_power'
                ? 'school_role_power'
                : item.feature
                  ? item.feature.kind === 'rollout'
                    ? 'count'
                    : 'boolean'
                  : registry.get(item.key).type.kind,
    target: item.target,
    // Contract with the change list (RS-74 review): every item names its subject and switch target.
    subject: item.subject,
    featureTarget: item.featureTarget,
    // A role power item's cell (RS-74 part c); null for other items.
    rolePower: item.rolePower ?? null,
    // A staff scope item's person, role and named scopes (RS-74 part d); null for other items.
    staffScope: item.staffScope ?? null,
    // A Peran sekolah cell's code default (D-690), what a null side reads as; null for other items.
    defaultScope: item.defaultScope ?? null,
    // A text item's lang-file text and its own override's status (D-581); null for other items.
    text: item.text ?? null,
    // A template item's name as a lang key (D-585); null for other items.
    templateName: item.template?.nameKey ?? null,
    current: shown(ctx, item.current),
    next: shown(ctx, item.next),
    source: item.source,
    clears: item.clears,
    locked: item.locked,
    envWins: item.envWins,
    schools: item.schools,
  }))
}

export default class SettingChangesController {
  async summary(ctx: HttpContext) {
    const staff = await draftStaff(ctx, 'look')
    const draft = draftOf(ctx)
    if (!draft) return ctx.response.redirect().toPath(this.#home(staff))
    assertMayActOn(staff, draft, 'look')
    const inputs = openDraft(staff, draft)
    if (!inputs) return this.#expired(ctx, draft)
    let summary: Summary
    try {
      summary = await summarize({ kind: 'staff', staff }, inputs, {
        viaPackage: Boolean(draft.packageId),
      })
    } catch (error) {
      if (!(error instanceof ChangeRefusedException)) throw error
      ctx.session.forget(DRAFT_KEY)
      ctx.session.flash('error', refusalMessage(ctx, error))
      return ctx.response.redirect().toPath(draft.returnTo)
    }
    const packageImport = draft.packageId ? await importNotice(staff, draft.packageId) : null
    return ctx.inertia.render('console/setting_change_summary', {
      items: itemsOf(ctx, summary),
      route: summary.route,
      restore: Boolean(draft.restoreOf),
      /**
       * A package import (D-575): the items it skipped with their reasons,
       * when the file was made and the environment it came from.
       */
      packageImport,
      twoFactorEnabled: twoFactorEnabled(staff),
      returnTo: draft.returnTo,
      /**
       * The start time typed with the text on Teks dan istilah (D-583), as
       * the `datetime-local` value in WIB (`YYYY-MM-DDTHH:mm`); the start
       * field's default. Null when none was typed.
       */
      startsAt: draft.startsAt ?? null,
    })
  }

  async confirm(ctx: HttpContext) {
    const staff = await draftStaff(ctx, 'send')
    const draft = draftOf(ctx)
    if (!draft) return ctx.response.redirect().toPath(this.#home(staff))
    assertMayActOn(staff, draft, 'send')
    const { reason, code, starts_at: startsAt } = await ctx.request.validateUsing(confirmValidator)
    const inputs = openDraft(staff, draft)
    if (!inputs) return this.#expired(ctx, draft)
    try {
      const result: Proposed = await propose({ kind: 'staff', staff }, inputs, {
        reason,
        code,
        // The start time typed on Teks dan istilah holds unless the Ringkasan sends its own field.
        startsAt: wibDate(ctx.request.input('starts_at') === undefined ? draft.startsAt : startsAt),
        restoreOf: draft.restoreOf ?? null,
        packageId: draft.packageId ?? null,
      })
      ctx.session.forget(DRAFT_KEY)
      if (result.status === 'scheduled') {
        ctx.session.flash('success', ctx.i18n.t('configuration.flash.scheduled'))
        return ctx.response.redirect().toPath(APPROVALS_PATH)
      }
      if (result.status === 'applied') {
        ctx.session.flash('success', ctx.i18n.t('configuration.flash.applied'))
        return ctx.response.redirect().toPath(draft.returnTo)
      }
      if (result.status === 'stale' || result.status === 'failed') {
        ctx.session.flash('error', ctx.i18n.t('configuration.flash.stale', { count: 1 }))
        return ctx.response.redirect().toPath(draft.returnTo)
      }
      ctx.session.flash('success', ctx.i18n.t('configuration.flash.sent'))
      return ctx.response.redirect().toPath(APPROVALS_PATH)
    } catch (error) {
      if (!(error instanceof ChangeRefusedException)) throw error
      ctx.session.flash('error', refusalMessage(ctx, error))
      // A wrong code or start time may be typed again, a busy compile tried again; any other
      // refusal ends the draft.
      if (
        [
          'code_wrong',
          'code_missing',
          'code_blocked',
          'not_scheduled_time',
          'schedule_too_far',
          'compile_busy',
        ].includes(error.reason)
      ) {
        return ctx.response.redirect().toPath(SUMMARY_PATH)
      }
      ctx.session.forget(DRAFT_KEY)
      return ctx.response.redirect().toPath(draft.returnTo)
    }
  }

  async cancel(ctx: HttpContext) {
    // Dropping one's own draft needs only a power that opens one.
    const staff = await draftStaff(ctx, 'look')
    const draft = draftOf(ctx)
    ctx.session.forget(DRAFT_KEY)
    return ctx.response.redirect().toPath(draft?.returnTo ?? this.#home(staff))
  }

  async approvals(ctx: HttpContext) {
    // A switch usulan lands here too; staff other than Pemilik see only their own. Pemilik's
    // Terjadwal also lists the schools' scheduled changes (`origin: 'school'`, D-594).
    const staff = await draftStaff(ctx, 'look')
    const usulan = selectedOf(ctx.request.qs().usulan)
    const requests = await consoleRequests(staff)
    const lists = {
      waiting: requests.waiting.map((request) => this.#shownRequest(ctx, request)),
      scheduled: requests.scheduled.map((request) => this.#shownRequest(ctx, request)),
      decided: requests.decided.map((request) => this.#shownRequest(ctx, request)),
      mine: requests.mine.map((request) => this.#shownRequest(ctx, request)),
    }
    const listed = (id: number) =>
      Object.values(lists).some((list) => list.some((request) => request.id === id))
    return ctx.inertia.render('console/approvals', {
      ...lists,
      can: this.#can(staff),
      staffId: staff.id,
      twoFactorEnabled: twoFactorEnabled(staff),
      // `?usulan=<id>` opens that usulan's sheet when the page lists it.
      selected: usulan !== null && listed(usulan) ? usulan : null,
      results: this.#results(ctx),
    })
  }

  /**
   * The phone detail page of one usulan (D-592): Pemilik any console
   * request and a school's scheduled change (D-594), other staff their
   * own console requests; anything else is 404.
   */
  async approval(ctx: HttpContext) {
    const staff = await draftStaff(ctx, 'look')
    const request = await consoleRequest(staff, Number(ctx.params.request))
    if (!request) throw new Exception('Not found', { status: 404, code: 'E_ROW_NOT_FOUND' })
    return ctx.inertia.render('console/approval', {
      request: this.#shownRequest(ctx, request),
      can: this.#can(staff),
      staffId: staff.id,
      twoFactorEnabled: twoFactorEnabled(staff),
      results: this.#results(ctx),
    })
  }

  /** The flashed per-row outcomes of the last decision, read once. */
  #results(ctx: HttpContext) {
    const results = ctx.session.flashMessages.get(RESULTS_FLASH) as ApprovalResult[] | undefined
    return Array.isArray(results) ? results : null
  }

  #can(staff: StaffUser) {
    const owner = hasRole(staff, 'owner')
    return { decide: owner, propose: owner || staffCan(staff, 'settings.manage') }
  }

  async approve(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'settings.view')
    const { ids, code, acceptChanged } = await ctx.request.validateUsing(approveValidator)
    let decided = false
    try {
      const results = await decideAsOwner(staff, ids, { approve: true, code, acceptChanged })
      const count = (...statuses: Decided['status'][]) =>
        results.filter((result) => statuses.includes(result.status)).length
      const applied = count('applied')
      const scheduled = count('scheduled')
      const changed = count('changed')
      const closed = count('stale', 'failed')
      decided = applied > 0 || scheduled > 0
      if (applied > 0) {
        ctx.session.flash('success', ctx.i18n.t('configuration.flash.approved', { count: applied }))
      } else if (scheduled > 0) {
        ctx.session.flash(
          'success',
          ctx.i18n.t('configuration.flash.scheduled_approved', { count: scheduled })
        )
      }
      if (changed > 0) {
        ctx.session.flash('error', ctx.i18n.t('configuration.flash.changed', { count: changed }))
      } else if (closed > 0) {
        ctx.session.flash('error', ctx.i18n.t('configuration.flash.closed', { count: closed }))
      } else if (!decided) {
        ctx.session.flash('error', ctx.i18n.t('configuration.flash.not_pending'))
      }
      this.#flashResults(ctx, results)
    } catch (error) {
      if (!(error instanceof ChangeRefusedException)) throw error
      this.#flashRefusal(ctx, error)
    }
    return ctx.response.redirect().toPath(this.#returnPath(ctx, decided))
  }

  async reject(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'settings.view')
    const { ids, note } = await ctx.request.validateUsing(rejectValidator)
    let decided = false
    try {
      const results = await decideAsOwner(staff, ids, { approve: false, note })
      const rejected = results.filter((result) => result.status === 'rejected').length
      decided = rejected > 0
      if (decided) {
        ctx.session.flash(
          'success',
          ctx.i18n.t('configuration.flash.rejected', { count: rejected })
        )
      } else {
        ctx.session.flash('error', ctx.i18n.t('configuration.flash.not_pending'))
      }
      this.#flashResults(ctx, results)
    } catch (error) {
      if (!(error instanceof ChangeRefusedException)) throw error
      this.#flashRefusal(ctx, error)
    }
    return ctx.response.redirect().toPath(this.#returnPath(ctx, decided))
  }

  /** A code problem goes back to the code field, a missing reason to the note (`errors.*`). */
  #flashRefusal(ctx: HttpContext, error: ChangeRefusedException) {
    const message = refusalMessage(ctx, error)
    if (error.reason.startsWith('code_')) {
      ctx.session.flash('inputErrorsBag', { code: [message] })
    } else if (error.reason === 'note_missing') {
      ctx.session.flash('inputErrorsBag', { note: [message] })
    } else {
      ctx.session.flash('error', message)
    }
  }

  /**
   * Where a decision lands: the inbox, unless it was made on one usulan's
   * page (`/persetujuan/<id>`, read from the Referer) and nothing was
   * decided; then that page again, so the form shows why (D-592).
   */
  #returnPath(ctx: HttpContext, decided: boolean) {
    if (decided) return APPROVALS_PATH
    const referer = ctx.request.header('referer')
    if (!referer) return APPROVALS_PATH
    let path: string
    try {
      path = new URL(referer).pathname
    } catch {
      return APPROVALS_PATH
    }
    return /^\/persetujuan\/\d{1,12}$/.test(path) ? path : APPROVALS_PATH
  }

  /** Each row's outcome; the page words it by status (D-592). */
  #flashResults(ctx: HttpContext, results: Decided[]) {
    const rows: ApprovalResult[] = results.map((result) => ({
      id: result.requestId,
      status: result.status,
    }))
    ctx.session.flash(RESULTS_FLASH, rows as never)
  }

  /**
   * Riwayat versi: every applied version, newest first, optionally for
   * one key. `subject=feature` lists the switch versions (RS-74 part b,
   * `features.view`); each version then carries its switch target.
   * `subject=role_power` lists the Peran matrix's versions (`access.view`,
   * key `<role>:<ability>`), `subject=school_role_power` the schools' own
   * role powers (D-690, `settings.view`); a `site.*` setting key opens with
   * `features.view` as well as `settings.view` (D-578).
   */
  async history(ctx: HttpContext) {
    const { key, page, subject } = await ctx.request.validateUsing(historyValidator, {
      data: ctx.request.qs(),
    })
    const shownSubject = subject ?? 'setting'
    const feature = shownSubject === 'feature'
    const rolePower = shownSubject === 'role_power'
    const staffScope = shownSubject === 'staff_scope'
    const text = shownSubject === 'text'
    const template = shownSubject === 'template'
    const schoolRolePower = shownSubject === 'school_role_power'
    // An unknown key is ignored, not echoed back. A text key may be gone from the lang files
    // and still have versions (an orphaned override), so only its shape is checked.
    const known =
      key &&
      (feature
        ? featureRegistry.has(key)
        : rolePower
          ? parseRolePowerKey(key) !== null
          : staffScope
            ? parseStaffScopeKey(key) !== null
            : schoolRolePower
              ? parseSchoolRolePowerKey(key) !== null
              : text
                ? isTextKeyShape(key)
                : template
                  ? isTemplateKey(key)
                  : registry.has(key))
        ? key
        : null
    const staff = await currentStaff(ctx)
    const powers: StaffAbility[] = feature
      ? ['features.view']
      : staffScope
        ? ['staff.view']
        : rolePower
          ? ['access.view']
          : text
            ? ['settings.view', 'texts.manage']
            : template
              ? ['settings.view', 'message_templates.manage', 'document_templates.manage']
              : known !== null && isSiteKey(known)
                ? ['settings.view', 'features.view']
                : ['settings.view']
    if (!hasRole(staff, 'owner') && !powers.some((power) => staffCan(staff, power))) {
      throw new StaffForbiddenException()
    }
    const history = await consoleHistory(staff, { key: known, page, subject: shownSubject })
    const owner = hasRole(staff, 'owner')
    return ctx.inertia.render('console/setting_history', {
      versions: history.versions.map((version) => ({
        ...version,
        label: version.staffScope
          ? `${version.key} @ staff_scope`
          : version.rolePower
            ? `${version.key} @ role_power`
            : schoolRolePower
              ? schoolRolePowerLabel((name, data) => ctx.i18n.t(name, data), version.key)
              : version.feature
                ? featureLabelOf(version.key, version.feature)
                : labelOf(version.key, version.target),
        // Every version on the page is of the subject asked for.
        subject: shownSubject,
        templateName: template ? templateNameKey(version.key) : null,
        rolePower: version.rolePower ?? null,
        staffScope: version.staffScope ?? null,
        featureTarget: version.feature
          ? featureTargetView(
              version.feature,
              version.feature.kind === 'region' || version.feature.kind === 'school'
                ? version.scopeName
                : null
            )
          : null,
        value: shown(ctx, version.value),
        oldValue: shown(ctx, version.oldValue),
      })),
      page: history.page,
      hasMore: history.hasMore,
      key: known,
      subject: shownSubject,
      can: {
        // As `#restore` accepts (`mayActOn` with `restore`): every version on the page is of one
        // subject; a page filtered to a `site.*` key takes either power.
        restore:
          owner ||
          staffCan(
            staff,
            feature
              ? FEATURE_POWER.restore
              : staffScope
                ? STAFF_SCOPE_POWER.restore
                : rolePower || schoolRolePower
                  ? ROLE_POWER_POWER.restore
                  : text
                    ? TEXT_POWER.restore
                    : template
                      ? known !== null && isDocumentKey(known)
                        ? DOCUMENT_TEMPLATE_POWER.restore
                        : TEMPLATE_POWER.restore
                      : SETTING_POWER.restore
          ) ||
          (!feature &&
            !rolePower &&
            !schoolRolePower &&
            !staffScope &&
            !text &&
            !template &&
            known !== null &&
            isSiteKey(known) &&
            staffCan(staff, FEATURE_POWER.restore)),
      },
    })
  }

  /** "Pulihkan" one version: a draft that brings it back, through the Ringkasan. */
  async restoreVersion(ctx: HttpContext) {
    return this.#restore(ctx, { versionId: Number(ctx.params.version) })
  }

  /** "Pulihkan seluruh perubahan": every version one change request wrote. */
  async restoreRequest(ctx: HttpContext) {
    return this.#restore(ctx, { requestId: Number(ctx.params.request) })
  }

  async #restore(ctx: HttpContext, ref: { versionId: number } | { requestId: number }) {
    const staff = await draftStaff(ctx, 'restore')
    try {
      // The power for the versions' subjects first (403), before any
      // restorable check could tell a version's state; with none found,
      // only staff who may restore every subject hear `restore_unavailable`.
      const { inputs, restoreOf } = await restoreInputs(
        { kind: 'staff', staff },
        ref,
        async (subjects) => {
          const allowed =
            subjects.length > 0
              ? mayActOn(staff, subjects, 'restore')
              : hasRole(staff, 'owner') ||
                (staffCan(staff, SETTING_POWER.restore) && staffCan(staff, FEATURE_POWER.restore))
          if (!allowed) throw new StaffForbiddenException()
          await assertMayReadCells(staff, subjects)
        }
      )
      if (!mayActOn(staff, inputs, 'restore')) throw new StaffForbiddenException()
      return await draftChange(ctx, staff, inputs, HISTORY_PATH, { restoreOf })
    } catch (error) {
      if (!(error instanceof ChangeRefusedException)) throw error
      ctx.session.flash('error', refusalMessage(ctx, error))
      return ctx.response.redirect().toPath(HISTORY_PATH)
    }
  }

  /**
   * Where a staff member without a draft goes: settings, else Sakelar
   * fitur, else Teks dan istilah, else Templat, else Peran (only the
   * Peran power).
   */
  #home(staff: StaffUser) {
    if (hasRole(staff, 'owner') || staffCan(staff, 'settings.view')) return '/pengaturan'
    if (staffCan(staff, 'features.view')) return '/sakelar-fitur'
    if (staffCan(staff, 'texts.manage')) return '/teks-istilah'
    return staffCan(staff, 'message_templates.manage') ||
      staffCan(staff, 'document_templates.manage')
      ? '/templat'
      : '/peran'
  }

  /** A draft older than its lifetime (two hours), or whose secret no longer opens: start again. */
  #expired(ctx: HttpContext, draft: Draft) {
    ctx.session.forget(DRAFT_KEY)
    ctx.session.flash('error', ctx.i18n.t('configuration.flash.draft_expired'))
    return ctx.response.redirect().toPath(draft.returnTo)
  }

  #shownRequest(ctx: HttpContext, request: RequestView): RequestView {
    const { level, name } = request.context
    return {
      ...request,
      context: {
        level,
        // Nasional's and a mixed request's word come from lang (D-582, D-592).
        name:
          level === 'global'
            ? ctx.i18n.t('configuration.approvals.contexts.global')
            : level === 'mixed'
              ? null
              : name,
      },
      items: request.items.map((item) => ({
        ...item,
        old: shown(ctx, item.old) as SettingValue,
        next: shown(ctx, item.next),
        current: item.current === null ? null : shown(ctx, item.current),
      })),
    }
  }

  async withdraw(ctx: HttpContext) {
    // `withdraw` takes back the proposer's own usulan, or cancels a scheduled one, which
    // Pemilik may always do and the principal may do on the school side (D-573).
    const staff = await draftStaff(ctx, 'look')
    try {
      const { was } = await withdraw({ kind: 'staff', staff }, Number(ctx.params.request))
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
    return ctx.response.redirect().toPath(APPROVALS_PATH)
  }
}
