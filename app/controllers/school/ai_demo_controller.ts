import { Exception } from '@adonisjs/core/exceptions'
import type { HttpContext } from '@adonisjs/core/http'
import app from '@adonisjs/core/services/app'
import type { AiConfig } from '#config/ai'
import { generateDemo } from '#jobs/generate_demo'
import AiCredential from '#models/ai_credential'
import User from '#models/user'
import { ensureDemoKeys } from '#services/ai/demo_keys'
import { demoScenarios } from '#services/ai/fake_provider'
import {
  TooManyActiveGenerationsError,
  generationService,
} from '#services/generation/generation_service'
import { userChannel } from '#services/generation/progress'
import { snapshotOf } from '#services/generation/snapshot'
import { startDemoValidator } from '#validators/ai_demo'

export class GenerationNotFoundException extends Exception {
  static status = 404
  static code = 'E_GENERATION_NOT_FOUND'
  static message = 'Generation not found.'
}

function schoolUser(ctx: HttpContext) {
  const user = ctx.auth.use('web').getUserOrFail()
  if (!(user instanceof User)) {
    throw new Error('Expected a school user')
  }
  return user
}

/**
 * The signed-in user's own demo generation in the current school
 * context, or 404 (row-level security hides another school's).
 */
async function ownGeneration(ctx: HttpContext) {
  const user = schoolUser(ctx)
  const generation = await generationService.findOwn(generateDemo, ctx.params.generation, user.id)
  if (!generation) throw new GenerationNotFoundException()
  return generation
}

/**
 * Coba AI (R0-06 spike): start a demo generation on the `worker-ai`
 * process role and watch its steps live over Transmit, with cancel and
 * retry. Runs on the scripted fake provider unless AI_PROVIDER=gemini.
 */
export default class AiDemoController {
  async index(ctx: HttpContext) {
    const user = schoolUser(ctx)
    const { driver } = app.config.get<AiConfig>('ai')
    if (driver === 'fake') {
      await ensureDemoKeys(user.id)
    }

    const latest = await generationService.latest(generateDemo, user.id)
    const keys = await AiCredential.query().where('user_id', user.id).orderBy('id', 'asc')

    return ctx.inertia.render('school/ai_demo', {
      channel: userChannel(user.id),
      driver,
      scenarios: driver === 'fake' ? [...demoScenarios] : [],
      keys: keys.map((key) => ({ label: key.label, status: key.status })),
      generation: latest ? await snapshotOf(latest) : null,
    })
  }

  async store(ctx: HttpContext) {
    const user = schoolUser(ctx)
    const { clientToken, scenario } = await ctx.request.validateUsing(startDemoValidator)
    // The active membership's school (school context middleware), if any.
    const membership = ctx.membership

    try {
      await generationService.start(generateDemo, {
        userId: user.id,
        schoolId: membership?.schoolId ?? null,
        clientToken,
        specification: { topic: 'Siklus air', scenario: scenario ?? 'smooth' },
      })
    } catch (error) {
      if (!(error instanceof TooManyActiveGenerationsError)) throw error
      ctx.session.flash('error', ctx.i18n.t('ai_demo.errors.too_many_active'))
    }
    return ctx.response.redirect().toPath('/coba-ai')
  }

  async cancel(ctx: HttpContext) {
    const generation = await ownGeneration(ctx)
    const cancelled = await generationService.cancel(generateDemo, generation)
    ctx.session.flash(
      cancelled ? 'success' : 'error',
      ctx.i18n.t(cancelled ? 'ai_demo.toasts.cancelled' : 'ai_demo.errors.not_running')
    )
    return ctx.response.redirect().toPath('/coba-ai')
  }

  async retry(ctx: HttpContext) {
    const generation = await ownGeneration(ctx)
    try {
      const retried = await generationService.retry(generateDemo, generation)
      if (!retried) {
        ctx.session.flash('error', ctx.i18n.t('ai_demo.errors.not_retryable'))
      }
    } catch (error) {
      if (!(error instanceof TooManyActiveGenerationsError)) throw error
      ctx.session.flash('error', ctx.i18n.t('ai_demo.errors.too_many_active'))
    }
    return ctx.response.redirect().toPath('/coba-ai')
  }
}
