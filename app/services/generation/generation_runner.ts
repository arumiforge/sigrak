import logger from '@adonisjs/core/services/logger'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import AiUsageLog from '#models/ai_usage_log'
import Generation from '#models/generation'
import GenerationStep from '#models/generation_step'
import { AICancelledError } from '#services/ai/contracts'
import { AIGateway, AIGatewayError, type GatewayFailure } from '#services/ai/ai_gateway'
import { aiProviders } from '#services/ai/providers'
import { cancellation } from '#services/generation/cancellation'
import { stepJobId, type GenerationPlan, type StepJobData } from '#services/generation/plan'
import { broadcastProgress } from '#services/generation/progress'
import { dispatch } from '#services/queue/queues'
import { SchoolContext } from '#tenancy/school_context'
import { tenantTransaction } from '#tenancy/tenant_transaction'

export type StepOutcome =
  'stale' | 'cancelled' | 'interrupted' | 'step_done' | 'succeeded' | 'failed'

/** The tenant of one step job: the generation's own school and user. */
type JobScope = { schoolId: number | null; userId: number }

/**
 * Queues the job that runs the step at `position`. The job carries the
 * generation's school and user, so the worker can name its tenant.
 */
export async function dispatchStep(
  plan: GenerationPlan,
  generation: Pick<Generation, 'id' | 'publicId' | 'runs' | 'schoolId' | 'userId'>,
  position: number
) {
  const data: StepJobData = {
    generationId: generation.id,
    run: generation.runs,
    position,
    schoolId: generation.schoolId ?? null,
    userId: generation.userId,
  }
  await dispatch(plan.queue, plan.jobName, data, { jobId: stepJobId(generation, position) })
}

/** Rows changed by an UPDATE … RETURNING. */
function changed(result: { rowCount?: number | null }) {
  return (result.rowCount ?? 0) > 0
}

/** Job data with the tenant fields of R2-12; older jobs have none. */
function scopeOf(data: Partial<StepJobData>): JobScope | null {
  if (typeof data.userId !== 'number') return null
  if (data.schoolId !== null && typeof data.schoolId !== 'number') return null
  return { schoolId: data.schoolId, userId: data.userId }
}

/**
 * Runs one pending step of a generation per job, then re-dispatches the
 * job for the next step, so each run is short and resumable
 * (ai-provider-engine.md, Queues and progress). Every state change is
 * a compare-and-set that also checks the generation is still running
 * in the same run, so a cancel, a retry or a duplicate job can never
 * overwrite an accepted output.
 *
 * Tenancy (R2-12): every read and write is one short tenant transaction
 * for the school and user named in the job data, so row-level security
 * applies on the app login. No transaction is open during the AI call.
 */
export class GenerationRunner {
  constructor(private plan: GenerationPlan) {}

  async runStep(data: StepJobData, parentSignal?: AbortSignal): Promise<StepOutcome> {
    const scope = scopeOf(data)
    if (!scope) {
      logger.warn({ generationId: data.generationId }, 'Step job without a tenant; skipped')
      return 'stale'
    }
    // The snapshot and the gateway log read the tenant from this context.
    return SchoolContext.run(scope, () => this.#run(data, scope, parentSignal))
  }

  /** One short transaction for the job's tenant. */
  #transaction<T>(scope: JobScope, work: (trx: TransactionClientContract) => Promise<T>) {
    return tenantTransaction(work, scope)
  }

  async #run(data: StepJobData, scope: JobScope, parentSignal?: AbortSignal) {
    const loaded = await this.#transaction(scope, async (trx) => {
      const generation = await Generation.find(data.generationId, { client: trx })
      if (
        !generation ||
        generation.userId !== scope.userId ||
        (generation.schoolId ?? null) !== scope.schoolId ||
        generation.runs !== data.run ||
        !generation.isActive
      ) {
        return null
      }

      if (generation.status === 'queued') {
        const started = await trx.rawQuery(
          `UPDATE generations
              SET status = 'running', started_at = coalesce(started_at, now()), updated_at = now()
            WHERE id = ? AND status = 'queued' AND runs = ?`,
          [generation.id, data.run]
        )
        if (!changed(started)) return null
        generation.status = 'running'
      }

      const steps = await GenerationStep.query({ client: trx })
        .where('generation_id', generation.id)
        .orderBy('position', 'asc')
      return { generation, steps }
    })
    if (!loaded) return 'stale'
    const { generation, steps } = loaded

    const step = steps.find((candidate) => candidate.status !== 'succeeded')
    if (!step) {
      return this.#finish(scope, generation, data.run)
    }

    const claimed = await this.#transaction(scope, async (trx) => {
      if (step.status === 'running') {
        // The worker that ran this step died mid-call: the call may still be billed.
        await AiUsageLog.create(
          {
            userId: generation.userId,
            schoolId: generation.schoolId,
            aiCredentialId: generation.pinnedCredentialId,
            generationId: generation.id,
            stepKey: step.stepKey,
            attempt: step.attempts,
            purpose: 'unknown',
            model: 'unknown',
            outcome: 'unknown',
            httpStatus: null,
            inputTokens: 0,
            outputTokens: 0,
            latencyMs: 0,
          },
          { client: trx }
        )
        logger.warn(
          { generationId: generation.id, step: step.stepKey },
          'Resuming an orphaned step'
        )
      }

      return trx.rawQuery(
        `UPDATE generation_steps
            SET status = 'running', attempts = attempts + 1, started_at = now(),
                finished_at = NULL, updated_at = now()
          WHERE id = ? AND status <> 'succeeded'
            AND EXISTS (SELECT 1 FROM generations WHERE id = ? AND status = 'running' AND runs = ?)`,
        [step.id, generation.id, data.run]
      )
    })
    if (!changed(claimed)) return 'cancelled'
    await broadcastProgress(generation)

    const previousOutputs = Object.fromEntries(
      steps
        .filter((candidate) => candidate.status === 'succeeded' && candidate.output)
        .map((candidate) => [candidate.stepKey, candidate.output!])
    )

    const tracked = cancellation.track(generation.id, parentSignal)
    let result
    try {
      const gateway = new AIGateway(
        aiProviders.resolve({ scenario: generation.specification.scenario as string | undefined })
      )
      result = await gateway.run({
        request: this.plan.buildRequest(step.stepKey, generation, previousOutputs),
        userId: generation.userId,
        schoolId: generation.schoolId,
        generationId: generation.id,
        stepKey: step.stepKey,
        run: data.run,
        pinnedCredentialId: generation.pinnedCredentialId,
        signal: tracked.signal,
      })
    } catch (error) {
      if (error instanceof AICancelledError) {
        return tracked.reason() === 'shutdown'
          ? this.#release(scope, step, generation)
          : this.#cancelled(scope, generation)
      }
      if (error instanceof AIGatewayError) {
        return this.#fail(scope, generation, step, data.run, {
          failure: error.failure,
          availableAt: error.availableAt?.toISO(),
        })
      }
      await this.#fail(scope, generation, step, data.run, { failure: 'internal' })
      throw error
    } finally {
      tracked.done()
    }

    const credentialId = result.credentialId
    const output = JSON.stringify(result.response.data)
    const accepted = await this.#transaction(scope, async (trx) => {
      const done = await trx.rawQuery(
        `UPDATE generation_steps
            SET status = 'succeeded', output = ?, finished_at = now(), updated_at = now()
          WHERE id = ? AND status = 'running'
            AND EXISTS (SELECT 1 FROM generations WHERE id = ? AND status = 'running' AND runs = ?)`,
        [output, step.id, generation.id, data.run]
      )
      if (!changed(done)) return false
      await trx
        .from('generations')
        .where('id', generation.id)
        .update({ pinned_credential_id: credentialId })
      return true
    })
    if (!accepted) return 'cancelled'
    const changedAt = Date.now()

    const next = steps.find((candidate) => candidate.position > step.position)
    if (!next) {
      return this.#finish(scope, generation, data.run, changedAt)
    }
    // Broadcast before the next job can start, so the page never gets an older snapshot last.
    await broadcastProgress(generation, changedAt)
    await dispatchStep(this.plan, generation, next.position)
    return 'step_done'
  }

  async #finish(scope: JobScope, generation: Generation, run: number, changedAt = Date.now()) {
    const done = await this.#transaction(scope, (trx) =>
      trx.rawQuery(
        `UPDATE generations SET status = 'succeeded', finished_at = now(), updated_at = now()
          WHERE id = ? AND status = 'running' AND runs = ?`,
        [generation.id, run]
      )
    )
    if (!changed(done)) return 'stale'
    await broadcastProgress(generation, changedAt)
    return 'succeeded'
  }

  async #fail(
    scope: JobScope,
    generation: Generation,
    step: GenerationStep,
    run: number,
    reason: { failure: GatewayFailure | 'internal'; availableAt?: string | null }
  ): Promise<StepOutcome> {
    const failed = await this.#transaction(scope, async (trx) => {
      await trx.rawQuery(
        `UPDATE generation_steps SET status = 'failed', finished_at = now(), updated_at = now()
          WHERE id = ? AND status = 'running'`,
        [step.id]
      )
      return trx.rawQuery(
        `UPDATE generations
            SET status = 'failed', error_class = ?, error_meta = ?, finished_at = now(), updated_at = now()
          WHERE id = ? AND status = 'running' AND runs = ?`,
        [
          reason.failure,
          JSON.stringify({ availableAt: reason.availableAt ?? null }),
          generation.id,
          run,
        ]
      )
    })
    if (!changed(failed)) return 'cancelled'
    await broadcastProgress(generation)
    return 'failed'
  }

  /**
   * The teacher cancelled: the web process already set the status and
   * told the page; the step goes back to pending for "Coba lagi".
   */
  async #cancelled(scope: JobScope, generation: Generation): Promise<StepOutcome> {
    await this.#transaction(scope, (trx) =>
      trx.rawQuery(
        `UPDATE generation_steps SET status = 'pending', updated_at = now()
          WHERE generation_id = ? AND status = 'running'`,
        [generation.id]
      )
    )
    return 'cancelled'
  }

  /**
   * The worker is shutting down mid-call: the step goes back to pending
   * and the job back to the queue (see the worker), for the next worker.
   */
  async #release(
    scope: JobScope,
    step: GenerationStep,
    generation: Generation
  ): Promise<StepOutcome> {
    await this.#transaction(scope, (trx) =>
      trx.rawQuery(
        `UPDATE generation_steps SET status = 'pending', updated_at = now()
          WHERE id = ? AND status = 'running'`,
        [step.id]
      )
    )
    await broadcastProgress(generation)
    return 'interrupted'
  }
}
