import { DateTime } from 'luxon'
import app from '@adonisjs/core/services/app'
import logger from '@adonisjs/core/services/logger'
import type { AiConfig } from '#config/ai'
import AiUsageLog from '#models/ai_usage_log'
import { AI_GATEWAY_KEYS } from '#configuration/registry/ai'
import { settings } from '#configuration/settings'
import { resolvePurpose } from '#integrations/ai_models'
import {
  AICancelledError,
  AIError,
  sleep,
  throwIfCancelled,
  type AIErrorClass,
  type AIProvider,
  type AIRequest,
  type AIResponse,
} from '#services/ai/contracts'
import { KeySelector, NoUsableKeyError, keyHealth } from '#services/ai/key_selector'
import { tenantTransaction } from '#tenancy/tenant_transaction'

export type GatewayCall = {
  request: AIRequest
  userId: number
  schoolId: number | null
  generationId?: number
  stepKey?: string
  run?: number
  /** The generation's pinned key (sticky selection). */
  pinnedCredentialId?: number | null
  signal?: AbortSignal
}

export type GatewayResult = {
  response: AIResponse
  /** The key that answered; the caller pins it on the generation. */
  credentialId: number
  attempts: number
}

/**
 * Why a step failed, in the terms the teacher's message needs:
 * an error class, `no_keys`, or `no_usable_key` with the earliest time a
 * key is usable again.
 */
export type GatewayFailure = AIErrorClass | 'no_keys' | 'no_usable_key'

export class AIGatewayError extends Error {
  constructor(
    readonly failure: GatewayFailure,
    readonly availableAt: DateTime | null,
    readonly attempts: number
  ) {
    super(`AI step failed: ${failure}`)
    this.name = 'AIGatewayError'
  }
}

/**
 * The gateway's budgets for one step: the settings `ai.gateway.*`
 * (RS-73) and the transient backoff of config/ai.ts.
 */
async function gatewaySettings() {
  const { transientBackoffMs, jitterMs } = app.config.get<AiConfig>('ai').gateway
  const values = await settings.getMany(Object.values(AI_GATEWAY_KEYS))
  const value = (key: keyof typeof AI_GATEWAY_KEYS) => values[AI_GATEWAY_KEYS[key]] as number
  return {
    maxAttemptsPerStep: value('maxAttemptsPerStep'),
    stepBudgetMs: value('stepBudgetMinutes') * 60_000,
    sameKeyRateLimitMaxDelayMs: value('sameKeyRetryMaxDelaySeconds') * 1000,
    defaultCooldownMs: value('defaultCooldownSeconds') * 1000,
    transientBackoffMs,
    jitterMs,
  }
}

/** Classes that never get better on another key. */
const finalClasses: AIErrorClass[] = ['bad_request', 'blocked', 'malformed_output']

/**
 * The only entry point of the content module into the AI layer: select
 * key → call → classify → retry or fail over → log
 * (ai-provider-engine.md, Error handling and Budgets).
 */
export class AIGateway {
  constructor(
    private provider: AIProvider,
    private selector = new KeySelector()
  ) {}

  async run(call: GatewayCall): Promise<GatewayResult> {
    // The console's model list and timeout for the purpose (D-315).
    const purpose = await resolvePurpose(call.request.purpose)
    if (!purpose) {
      throw new Error(`Unknown AI purpose "${call.request.purpose}"`)
    }
    const gateway = await gatewaySettings()
    const deadline = Date.now() + gateway.stepBudgetMs
    const excluded = new Set<number>()

    let modelIndex = 0
    let attempts = 0
    let lastFailure: AIErrorClass | null = null
    let sameKeyRetries = 0
    // The earliest time any (key, model) of the chain is usable again.
    let availableAt: DateTime | null = null

    /**
     * A key for the current model. When every key is out for its daily
     * quota on this model, the next model of the chain is tried, with
     * every key allowed again there except those excluded from the step
     * for another reason (D-684). Moving costs no attempt.
     */
    const select = async (pinnedId: number | null) => {
      for (;;) {
        try {
          return await this.selector.select(call.userId, purpose.models[modelIndex], {
            pinnedId,
            excluded,
          })
        } catch (error) {
          if (!(error instanceof NoUsableKeyError)) throw error
          if (error.reason === 'no_keys') throw new AIGatewayError('no_keys', null, attempts)
          if (error.availableAt && (!availableAt || error.availableAt < availableAt)) {
            availableAt = error.availableAt
          }
          if (error.dailyOnly && modelIndex + 1 < purpose.models.length) {
            modelIndex++
            sameKeyRetries = 0
            pinnedId = call.pinnedCredentialId ?? null
            continue
          }
          // The chain's reset time only when this model is out for the day
          // or its keys wait for a known time; a key excluded for another
          // failure (e.g. an empty reply) reports that failure.
          if (error.dailyOnly || error.availableAt || !lastFailure) {
            throw new AIGatewayError('no_usable_key', availableAt, attempts)
          }
          throw new AIGatewayError(lastFailure, null, attempts)
        }
      }
    }

    let credential = await select(call.pinnedCredentialId ?? null)

    const failOver = async () => {
      excluded.add(credential.id)
      sameKeyRetries = 0
      credential = await select(null)
    }

    while (attempts < gateway.maxAttemptsPerStep && Date.now() < deadline) {
      throwIfCancelled(call.signal)
      // A same-key retry, or a model change on `model_unavailable`, may
      // meet a key whose daily quota on this model is spent: another key
      // or model is chosen without spending an attempt.
      if (await keyHealth.dailySpent(credential.id, purpose.models[modelIndex])) {
        sameKeyRetries = 0
        credential = await select(null)
        continue
      }
      attempts++
      const model = purpose.models[modelIndex]
      const started = Date.now()

      try {
        await keyHealth.countRequest(credential.id, model)
        const response = await this.provider.generate({
          ...call.request,
          model,
          credential: { id: credential.id, secret: credential.revealSecret() },
          timeoutMs: Math.max(1, Math.min(purpose.timeoutMs, deadline - Date.now())),
          signal: call.signal,
          trace: {
            generationId: call.generationId,
            stepKey: call.stepKey,
            run: call.run,
            attempt: attempts,
          },
        })
        await this.#log(call, credential.id, model, attempts, 'success', started, {
          httpStatus: 200,
          inputTokens: response.inputTokens,
          outputTokens: response.outputTokens,
        })
        await keyHealth.recordSuccess(credential.id)
        return { response, credentialId: credential.id, attempts }
      } catch (error) {
        if (error instanceof AICancelledError) {
          await this.#log(call, credential.id, model, attempts, 'cancelled', started)
          throw error
        }
        if (!(error instanceof AIError)) {
          throw error
        }

        const { errorClass, details } = error
        lastFailure = errorClass
        await this.#log(call, credential.id, model, attempts, errorClass, started, {
          httpStatus: details.httpStatus,
        })
        logger.info(
          { userId: call.userId, credentialId: credential.id, errorClass, attempt: attempts },
          'AI attempt failed'
        )

        if (finalClasses.includes(errorClass)) {
          throw new AIGatewayError(errorClass, null, attempts)
        }

        switch (errorClass) {
          case 'rate_limited': {
            // A per-minute limit: wait or cool down; it never changes the model (D-684).
            const delay = details.retryAfterMs
            if (
              delay !== undefined &&
              delay <= gateway.sameKeyRateLimitMaxDelayMs &&
              sameKeyRetries === 0
            ) {
              sameKeyRetries++
              await sleep(delay, call.signal)
              break
            }
            await keyHealth.coolDown(
              credential.id,
              model,
              DateTime.now().plus({ milliseconds: delay ?? gateway.defaultCooldownMs })
            )
            await failOver()
            break
          }
          case 'rate_limited_daily':
            // The key's quota on this model is spent until Pacific midnight:
            // the teacher's next key on the same model, then the next model
            // (D-684). Not excluded from the step, so the key is tried again
            // on the next model.
            await keyHealth.coolDown(
              credential.id,
              model,
              keyHealth.nextPacificMidnight(),
              'daily'
            )
            sameKeyRetries = 0
            credential = await select(null)
            break
          case 'key_invalid':
          case 'project_unavailable':
            await keyHealth.markInvalid(credential.id, errorClass)
            await failOver()
            break
          case 'model_unavailable':
            if (modelIndex + 1 >= purpose.models.length) {
              throw new AIGatewayError('model_unavailable', null, attempts)
            }
            modelIndex++
            sameKeyRetries = 0
            break
          case 'transient':
            await keyHealth.recordFailure(credential.id)
            if (sameKeyRetries < gateway.transientBackoffMs.length) {
              const backoff = gateway.transientBackoffMs[sameKeyRetries]
              sameKeyRetries++
              await sleep(backoff + Math.random() * gateway.jitterMs, call.signal)
            } else {
              await failOver()
            }
            break
          case 'timeout':
            // Once more on the same key, so a duplicate cost stays on that project.
            await keyHealth.recordFailure(credential.id)
            if (sameKeyRetries < 1) {
              sameKeyRetries++
            } else {
              await failOver()
            }
            break
          case 'empty_reply':
            await failOver()
            break
        }
      }
    }

    throw new AIGatewayError(lastFailure ?? 'transient', null, attempts)
  }

  async #log(
    call: GatewayCall,
    credentialId: number,
    model: string,
    attempt: number,
    outcome: string,
    started: number,
    extra: { httpStatus?: number; inputTokens?: number; outputTokens?: number } = {}
  ) {
    const latencyMs = Date.now() - started
    // One short tenant transaction per log row, for the caller's school
    // and user, so row-level security applies (R2-12).
    await tenantTransaction(
      (trx) =>
        AiUsageLog.create(
          {
            userId: call.userId,
            schoolId: call.schoolId,
            aiCredentialId: credentialId,
            generationId: call.generationId ?? null,
            stepKey: call.stepKey ?? null,
            attempt,
            purpose: call.request.purpose,
            model,
            outcome,
            httpStatus: extra.httpStatus ?? null,
            inputTokens: extra.inputTokens ?? 0,
            outputTokens: extra.outputTokens ?? 0,
            latencyMs,
          },
          { client: trx }
        ),
      { schoolId: call.schoolId, userId: call.userId }
    )
  }
}
