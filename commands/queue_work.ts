import { BaseCommand, args } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'
import type { QueueName } from '#config/queue'

const queueNames: QueueName[] = ['ai', 'exports', 'default']

/**
 * The worker process roles of D-388: `queue:work ai` is `worker-ai`,
 * `queue:work exports` is `worker-exports`, `queue:work default` is
 * `worker-default`. One process per container; replicas scale it.
 */
export default class QueueWork extends BaseCommand {
  static commandName = 'queue:work'
  static description =
    'Run the worker of one queue (process roles worker-ai, worker-exports, worker-default)'

  static options: CommandOptions = {
    startApp: true,
    staysAlive: true,
  }

  @args.string({ description: 'Queue to work: ai, exports or default' })
  declare queue: string

  async run() {
    if (!queueNames.includes(this.queue as QueueName)) {
      this.logger.error(`Unknown queue "${this.queue}". Use one of: ${queueNames.join(', ')}`)
      this.exitCode = 1
      return this.terminate()
    }

    const { startWorker } = await import('#services/queue/worker')
    let handle: Awaited<ReturnType<typeof startWorker>>
    try {
      handle = await startWorker(this.queue as QueueName)
    } catch (error) {
      // Exit, so Docker restarts the container instead of keeping a process without a worker.
      this.logger.error(`worker-${this.queue}: could not start (${(error as Error).message})`)
      this.exitCode = 1
      return this.terminate()
    }

    // bin/healthcheck reads the heartbeat file; it is touched only while
    // the worker's own Redis connection answers.
    const { startHeartbeat } = await import('#healthz/heartbeat')
    const heartbeat = startHeartbeat({
      role: `worker-${this.queue}`,
      redis: () => handle.worker.backend.client,
    })

    this.app.terminating(async () => {
      this.logger.info(`worker-${this.queue}: stopping`)
      heartbeat.stop()
      await handle.close()
    })
    // SIGTERM is wired in bin/console.ts; Ctrl+C in development stops the same way.
    process.once('SIGINT', () => this.app.terminate())

    this.logger.success(`worker-${this.queue}: ready (pid ${process.pid})`)
  }
}
