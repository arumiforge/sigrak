import db from '@adonisjs/lucid/services/db'
import redis from '@adonisjs/redis/services/main'

/**
 * Readiness of a web or exam process: PostgreSQL and the state Redis
 * answer. The cache Redis is left out on purpose (losing it only slows
 * pages, D-480). Each probe has a short time limit, so a database that
 * hangs makes `/healthz` fail fast instead of holding the request.
 */

export type Probe = () => Promise<unknown>
export type ReadinessProbes = { database: Probe; redis: Probe }
export type Readiness = { ready: boolean; checks: Record<keyof ReadinessProbes, 'ok' | 'down'> }

const defaultProbes: ReadinessProbes = {
  database: () => db.rawQuery('select 1'),
  redis: () => redis.ping(),
}

let probes: ReadinessProbes = defaultProbes

/** Replaces probes in tests; returns a function that puts the real ones back. */
export function swapReadinessProbes(replacement: Partial<ReadinessProbes>) {
  probes = { ...probes, ...replacement }
  return () => {
    probes = defaultProbes
  }
}

export const PROBE_TIMEOUT_MS = 2_000

async function passes(probe: Probe, timeoutMs: number) {
  let timer: NodeJS.Timeout | undefined
  try {
    const timedOut = new Promise<false>((resolve) => {
      timer = setTimeout(() => resolve(false), timeoutMs)
    })
    return await Promise.race([probe().then(() => true), timedOut])
  } catch {
    return false
  } finally {
    clearTimeout(timer)
  }
}

export async function checkReadiness(timeoutMs = PROBE_TIMEOUT_MS): Promise<Readiness> {
  const [database, cache] = await Promise.all([
    passes(probes.database, timeoutMs),
    passes(probes.redis, timeoutMs),
  ])
  return {
    ready: database && cache,
    checks: { database: database ? 'ok' : 'down', redis: cache ? 'ok' : 'down' },
  }
}
