import app from '@adonisjs/core/services/app'
import type queueConfig from '#config/queue'
import { cpuPoolSize } from './limits.js'
import { CpuPool, CpuPoolClosedError } from './pool.js'

export * from './pool.js'
export { cpuLimit, cpuPoolSize } from './limits.js'

let shared: CpuPool | undefined
let shutDown = false

/**
 * The process's CPU pool, started on first use (the `worker-exports`
 * role starts it with the worker). Sized from `queue.cpuPool.size`.
 * After `closeCpuPool()` it throws CpuPoolClosedError until
 * `openCpuPool()`, so work that reaches the pool after shutdown began
 * goes back to the queue instead of starting a new pool.
 */
export function cpuPool(): CpuPool {
  if (shutDown) throw new CpuPoolClosedError()
  if (!shared || shared.closed) {
    const settings = app.config.get<typeof queueConfig>('queue')
    shared = new CpuPool({ size: cpuPoolSize(settings.cpuPool.size) })
  }
  return shared
}

/** Lets `cpuPool()` start a pool again; a worker calls it when it starts. */
export function openCpuPool() {
  shutDown = false
}

/**
 * Drains and stops the process's CPU pool, if one was started, and
 * refuses new pool work until `openCpuPool()`. A job picked up just
 * before shutdown may reach its CPU work only after the pool closed;
 * it must not start a fresh pool, or the worker waits for it unbounded.
 */
export async function closeCpuPool(graceMs: number) {
  shutDown = true
  const pool = shared
  shared = undefined
  if (!pool) return { drained: true }
  return pool.close(graceMs)
}
