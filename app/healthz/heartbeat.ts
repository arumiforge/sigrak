import { writeFile } from 'node:fs/promises'
import { hostname } from 'node:os'
import logger from '@adonisjs/core/services/logger'
import env from '#start/env'

/**
 * Heartbeat of the processes without an HTTP port (workers, scheduler).
 * Every `intervalMs` the process sets a key in Redis that expires after
 * three missed beats (`sigrak:heartbeat:<role>:<container>`, for
 * monitors that look at Redis). When Redis takes it, the process also
 * touches HEARTBEAT_FILE, which bin/healthcheck reads without a Redis
 * connection of its own.
 */

/** The part of BullMQ's Redis client the heartbeat uses. */
export type HeartbeatRedis = {
  set(key: string, value: string, options: { EX: number }): Promise<unknown>
}

export type HeartbeatOptions = {
  role: string
  /** The Redis connection whose answer counts (a worker's own queue connection). */
  redis: () => Promise<HeartbeatRedis>
  intervalMs?: number
  timeoutMs?: number
  file?: string
}

export const HEARTBEAT_INTERVAL_MS = 15_000

export function heartbeatFile() {
  return env.get('HEARTBEAT_FILE') || '/tmp/sigrak-heartbeat'
}

export function heartbeatKey(role: string) {
  return `sigrak:heartbeat:${role}:${hostname()}`
}

export type Heartbeat = { beat(): Promise<boolean>; stop(): void }

export function startHeartbeat(options: HeartbeatOptions): Heartbeat {
  const intervalMs = options.intervalMs ?? HEARTBEAT_INTERVAL_MS
  const timeoutMs = options.timeoutMs ?? 3_000
  const file = options.file ?? heartbeatFile()
  const ttlSeconds = Math.max(1, Math.ceil((intervalMs * 3) / 1000))
  let failing = false

  async function beat() {
    let timer: NodeJS.Timeout | undefined
    try {
      const timedOut = new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error('Redis did not answer in time')), timeoutMs)
      })
      const work = (async () => {
        const client = await options.redis()
        await client.set(heartbeatKey(options.role), new Date().toISOString(), { EX: ttlSeconds })
      })()
      // A late failure after the time limit must not become an unhandled rejection.
      work.catch(() => {})
      await Promise.race([work, timedOut])
      await writeFile(file, `${Date.now()}\n`)
      if (failing) logger.info({ role: options.role }, 'Heartbeat back')
      failing = false
      return true
    } catch (error) {
      if (!failing) logger.warn({ role: options.role, err: error }, 'Heartbeat missed')
      failing = true
      return false
    } finally {
      clearTimeout(timer)
    }
  }

  const interval = setInterval(() => void beat(), intervalMs)
  interval.unref()
  void beat()

  return {
    beat,
    stop() {
      clearInterval(interval)
    },
  }
}
