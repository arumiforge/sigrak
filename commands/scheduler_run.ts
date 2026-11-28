import { BaseCommand } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'

/** How often the schedules are written again (after a Redis restore, they come back). */
const RESYNC_MS = 10 * 60_000

/**
 * The `scheduler` process role (D-388): writes the scheduled tasks of
 * app/jobs/schedule.ts as BullMQ job schedulers, writes them again
 * every ten minutes, and keeps a heartbeat. The jobs themselves run on
 * the queue's worker, so a scheduler restart never loses or doubles a
 * run. Exactly one replica; a second one is harmless but useless.
 */
export default class SchedulerRun extends BaseCommand {
  static commandName = 'scheduler:run'
  static description = 'Run the scheduler process role (scheduled tasks as BullMQ job schedulers)'

  static options: CommandOptions = {
    startApp: true,
    staysAlive: true,
  }

  async run() {
    const { syncSchedules } = await import('#services/queue/scheduler')
    const { queue, closeQueues } = await import('#services/queue/queues')
    const { startHeartbeat } = await import('#healthz/heartbeat')

    const sync = async () => {
      try {
        const result = await syncSchedules()
        this.logger.info(
          `scheduler: ${result.upserted.length} schedules written` +
            (result.removed.length > 0 ? `, removed ${result.removed.join(', ')}` : '')
        )
      } catch (error) {
        this.logger.error(`scheduler: could not write the schedules (${(error as Error).message})`)
      }
    }
    await sync()
    const resync = setInterval(() => void sync(), RESYNC_MS)

    const heartbeat = startHeartbeat({
      role: 'scheduler',
      redis: () => queue('default').backend.client,
    })

    this.app.terminating(async () => {
      this.logger.info('scheduler: stopping')
      clearInterval(resync)
      heartbeat.stop()
      await closeQueues()
    })
    // SIGTERM is wired in bin/console.ts; Ctrl+C in development stops the same way.
    process.once('SIGINT', () => this.app.terminate())

    this.logger.success(`scheduler: ready (pid ${process.pid})`)
  }
}
