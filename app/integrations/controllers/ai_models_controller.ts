import type { HttpContext } from '@adonisjs/core/http'
import app from '@adonisjs/core/services/app'
import type { AiConfig } from '#config/ai'
import StaffActivityLog from '#models/staff_activity_log'
import type { ChangeInput } from '#configuration/changes'
import { draftChange } from '#controllers/staff/setting_changes_controller'
import type StaffUser from '#models/staff_user'
import { authorizeStaff, staffCan } from '#staff/access'
import {
  isPurpose,
  presentPurposes,
  purposeModelChanges,
  purposeModelReset,
  startingModels,
  testableKeyCount,
  testModel,
} from '../ai_models.js'
import { modelTestValidator, purposeModelsValidator } from '../validators.js'

const PAGE = '/pengaturan/model-ai'
const RECENT = 10

const MODELS_KEY = /^ai\.purpose\.([a-z][a-z0-9_]*)\.models @ global$/

type RecentEntry = {
  id: number
  action: string
  purpose: string
  changes: Record<string, unknown>
  by: string | null
  at: string
}

/** Applied setting changes split per purpose, shaped like the older `ai_model.updated` rows. */
function recentOf(log: StaffActivityLog): RecentEntry[] {
  const base = { id: log.id, by: log.staffUser?.name ?? null, at: log.createdAt.toISO()! }
  if (log.subjectType === 'ai_model') {
    const changes = log.changes as Record<string, unknown>
    return [{ ...base, action: log.action, purpose: log.subjectId ?? '', changes }]
  }
  const out: RecentEntry[] = []
  for (const [label, change] of Object.entries((log.changes as any)?.changes ?? {})) {
    const match = MODELS_KEY.exec(label)
    if (!match || !Array.isArray(change)) continue
    const purpose = match[1]
    // A cleared value (null) means the starting models of config/ai.ts.
    const listOf = (models: unknown) =>
      models === null && isPurpose(purpose) ? startingModels(purpose) : models
    const [from, to] = (change as [unknown, unknown]).map(listOf)
    out.push({ ...base, action: 'ai_model.updated', purpose, changes: { from, to } })
  }
  return out
}

/**
 * Konsol: Pengaturan → Model AI (R2-03, D-315). The active model and
 * ordered fallbacks per purpose, the test button and the latest
 * changes. `ai_models.view` reads; `ai_models.manage` (the owner and
 * admin, D-482) changes and tests. A change goes through Ringkasan
 * perubahan (RS-73 part c) and is logged by the change flow.
 */
export default class AiModelsController {
  async index(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'ai_models.view')
    const logs = await StaffActivityLog.query()
      .where((query) => {
        query.where('subject_type', 'ai_model').orWhere((applied) => {
          applied
            .where('action', 'setting_change.applied')
            .whereRaw('changes::text LIKE ?', ['%"ai.purpose.%'])
        })
      })
      .preload('staffUser')
      .orderBy('created_at', 'desc')
      .orderBy('id', 'desc')
      .limit(RECENT)
    const recent = logs.flatMap(recentOf).slice(0, RECENT)

    return ctx.inertia.render('console/ai_models', {
      purposes: await presentPurposes(),
      testKeys: await testableKeyCount(),
      fakeDriver: app.config.get<AiConfig>('ai').driver !== 'gemini',
      recent,
      can: {
        manage: staffCan(staff, 'ai_models.manage'),
        manageKey: staffCan(staff, 'integrations.manage'),
      },
    })
  }

  async update(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'ai_models.manage')
    const purpose = this.#purpose(ctx)
    const { models } = await ctx.request.validateUsing(purposeModelsValidator)
    return this.#draft(ctx, staff, await purposeModelChanges(purpose, models))
  }

  async reset(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'ai_models.manage')
    const purpose = this.#purpose(ctx)
    return this.#draft(ctx, staff, await purposeModelReset(purpose))
  }

  async test(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'ai_models.manage')
    const purpose = this.#purpose(ctx)
    const { model } = await ctx.request.validateUsing(modelTestValidator)
    const result = await testModel(staff, purpose, model)
    if (result.ok) {
      ctx.session.flash(
        'success',
        ctx.i18n.t('integrations.models.test_ok', { model, seconds: secondsOf(result.latencyMs) })
      )
    } else {
      ctx.session.flash(
        'error',
        ctx.i18n.t('integrations.models.test_failed', {
          model,
          reason: ctx.i18n.t(`integrations.models.test_reasons.${result.reason}`),
        })
      )
    }
    return ctx.response.redirect().toPath(PAGE)
  }

  #purpose(ctx: HttpContext): string {
    const purpose = String(ctx.params.purpose)
    if (!isPurpose(purpose)) ctx.response.abort('Unknown AI purpose', 404)
    return purpose
  }

  /** Opens the Ringkasan for the change; nothing to change goes back with a note. */
  #draft(ctx: HttpContext, staff: StaffUser, inputs: ChangeInput[]) {
    if (inputs.length === 0) {
      ctx.session.flash('success', ctx.i18n.t('integrations.unchanged'))
      return ctx.response.redirect().toPath(PAGE)
    }
    return draftChange(ctx, staff, inputs, PAGE)
  }
}

/** "1,2" seconds, Indonesian decimal comma. */
function secondsOf(ms: number) {
  return (ms / 1000).toLocaleString('id-ID', { maximumFractionDigits: 1 })
}
