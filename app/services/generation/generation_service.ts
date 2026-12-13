import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import { AI_MAX_ACTIVE_GENERATIONS_KEY } from '#configuration/registry/ai'
import { settings } from '#configuration/settings'
import Generation, { activeStatuses } from '#models/generation'
import { cancellation } from '#services/generation/cancellation'
import { dispatchStep } from '#services/generation/generation_runner'
import { stepJobId, type GenerationPlan } from '#services/generation/plan'
import { broadcastProgress } from '#services/generation/progress'
import { queue } from '#services/queue/queues'
import { tenantTransaction } from '#tenancy/tenant_transaction'

/** The teacher already has the most generations allowed at once. */
export class TooManyActiveGenerationsError extends Error {
  constructor() {
    super('Too many active generations')
    this.name = 'TooManyActiveGenerationsError'
  }
}

/**
 * Counts the user's active generations visible in this transaction: the
 * current school's and the user's own without a school (row-level
 * security hides those of another school).
 */
async function assertBelowActiveLimit(trx: TransactionClientContract, userId: number) {
  const maxActiveGenerationsPerUser = await settings.get<number>(AI_MAX_ACTIVE_GENERATIONS_KEY, {
    client: trx,
  })
  const row = await trx
    .from('generations')
    .where('user_id', userId)
    .whereIn('status', activeStatuses)
    .count('* as total')
    .first()
  if (Number(row?.total ?? 0) >= maxActiveGenerationsPerUser) {
    throw new TooManyActiveGenerationsError()
  }
}

function isUniqueViolation(error: unknown) {
  return (error as { code?: string })?.code === '23505'
}

function byClientToken(trx: TransactionClientContract, userId: number, clientToken: string) {
  return Generation.query({ client: trx })
    .where('user_id', userId)
    .where('client_token', clientToken)
    .first()
}

/**
 * Start, cancel and retry from the web process. Each one changes the
 * database first (compare-and-set) in one short tenant transaction,
 * then queues, then tells the page. The tenant is the request's
 * SchoolContext (school of the active membership, or none, and the
 * signed-in user), so row-level security keeps every school to its own
 * generations (R2-12). No transaction stays open while queueing or
 * broadcasting.
 */
export const generationService = {
  /**
   * The user's own generation of this plan by public id, or null when
   * it does not exist or is not visible in the current school context.
   */
  async findOwn(plan: GenerationPlan, publicId: string, userId: number) {
    return tenantTransaction((trx) =>
      Generation.query({ client: trx })
        .where('public_id', publicId)
        .where('user_id', userId)
        .where('template_key', plan.templateKey)
        .first()
    )
  },

  /** The user's newest generation of this plan in the current school context. */
  async latest(plan: GenerationPlan, userId: number) {
    return tenantTransaction((trx) =>
      Generation.query({ client: trx })
        .where('user_id', userId)
        .where('template_key', plan.templateKey)
        .orderBy('id', 'desc')
        .first()
    )
  },

  /**
   * Creates a generation and queues its first step. The same client
   * token twice (a double click) returns the first generation. The
   * school and user are the request's (`input` names the same ones).
   */
  async start(
    plan: GenerationPlan,
    input: {
      userId: number
      schoolId: number | null
      clientToken: string
      specification: Record<string, unknown>
    }
  ): Promise<Generation> {
    const scope = { schoolId: input.schoolId, userId: input.userId }

    let created: { generation: Generation; isNew: boolean }
    try {
      created = await tenantTransaction(async (trx) => {
        const existing = await byClientToken(trx, input.userId, input.clientToken)
        if (existing) return { generation: existing, isNew: false }

        await assertBelowActiveLimit(trx, input.userId)
        const generation = await Generation.create(
          {
            userId: input.userId,
            schoolId: input.schoolId,
            templateKey: plan.templateKey,
            templateVersion: plan.templateVersion,
            kind: 'create',
            clientToken: input.clientToken,
            specification: input.specification,
            status: 'queued',
            runs: 1,
          },
          { client: trx }
        )
        await trx
          .insertQuery()
          .table('generation_steps')
          .multiInsert(
            plan.steps.map((step, index) => ({
              generation_id: generation.id,
              step_key: step.key,
              position: index + 1,
              status: 'pending',
              attempts: 0,
              created_at: new Date(),
              updated_at: new Date(),
            }))
          )
        return { generation, isNew: true }
      }, scope)
    } catch (error) {
      if (!isUniqueViolation(error)) throw error
      // A parallel double click won the insert.
      return tenantTransaction(async (trx) => {
        const first = await byClientToken(trx, input.userId, input.clientToken)
        if (!first) throw error
        return first
      }, scope)
    }
    if (!created.isNew) return created.generation

    // Tell the page before the worker can start, so "queued" never arrives after "running".
    await broadcastProgress(created.generation)
    await dispatchStep(plan, created.generation, 1)
    return created.generation
  },

  /**
   * Stops a queued or running generation at once: the status changes
   * here, the waiting job is removed, and a running call is aborted in
   * the worker. Returns false when there was nothing to stop, or the
   * generation is not visible in the current school context.
   */
  async cancel(plan: GenerationPlan, generation: Generation): Promise<boolean> {
    const stopped = await tenantTransaction(async (trx) => {
      const result = await trx.rawQuery(
        `UPDATE generations SET status = 'cancelled', finished_at = now(), updated_at = now()
          WHERE id = ? AND status IN ('queued', 'running')`,
        [generation.id]
      )
      if ((result.rowCount ?? 0) === 0) return false
      await trx.rawQuery(
        `UPDATE generation_steps SET status = 'pending', updated_at = now()
          WHERE generation_id = ? AND status = 'running'`,
        [generation.id]
      )
      return true
    })
    if (!stopped) return false
    const changedAt = Date.now()

    await cancellation.publish(generation.id)
    await Promise.all(
      plan.steps.map((_, index) =>
        queue(plan.queue)
          .remove(stepJobId(generation, index + 1))
          .catch(() => 0)
      )
    )
    await broadcastProgress(generation, changedAt)
    return true
  },

  /**
   * Runs a failed or cancelled generation again from its first
   * unfinished step; finished steps are kept. Returns false when there
   * is nothing to retry, or the generation is not visible in the
   * current school context.
   */
  async retry(plan: GenerationPlan, generation: Generation): Promise<boolean> {
    const next = await tenantTransaction(async (trx) => {
      await assertBelowActiveLimit(trx, generation.userId)
      const result = await trx.rawQuery(
        `UPDATE generations
            SET status = 'queued', runs = runs + 1, error_class = NULL, error_meta = NULL,
                finished_at = NULL, updated_at = now()
          WHERE id = ? AND status IN ('failed', 'cancelled')
          RETURNING runs`,
        [generation.id]
      )
      if ((result.rowCount ?? 0) === 0) return null

      await trx.rawQuery(
        `UPDATE generation_steps SET status = 'pending', updated_at = now()
          WHERE generation_id = ? AND status <> 'succeeded'`,
        [generation.id]
      )
      const step = await trx
        .from('generation_steps')
        .where('generation_id', generation.id)
        .whereNot('status', 'succeeded')
        .orderBy('position', 'asc')
        .first()
      return {
        runs: Number(result.rows[0].runs),
        position: (step?.position as number | undefined) ?? plan.steps.length,
      }
    })
    if (!next) return false
    generation.runs = next.runs

    await broadcastProgress(generation)
    await dispatchStep(plan, generation, next.position)
    return true
  },
}
