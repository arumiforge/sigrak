import { test } from '@japa/runner'
import { mkdtemp, readFile, rm, stat } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import env from '#start/env'
import type { Area } from '#config/hosts'
import { heartbeatKey, startHeartbeat } from '#healthz/heartbeat'
import { swapReadinessProbes } from '#healthz/readiness'
import { defaultJobFor } from '#jobs/default_registry'
import { scheduledTasks } from '#jobs/schedule'
import { queue } from '#services/queue/queues'
import { syncSchedules } from '#services/queue/scheduler'
import { queueNames } from '#services/queue/wait_metrics'
import { visit } from '#tests/helpers'
import { setGlobalSetting } from '#tests/settings'
import { settings } from '#configuration/settings'
import db from '@adonisjs/lucid/services/db'

async function clearGlobalSettings(keys: string[]) {
  await db.connection('owner').from('setting_values').whereIn('key', keys).delete()
  settings.clearCache()
}

const down = () => Promise.reject(new Error('connection refused'))
const hangs = () => new Promise(() => {})

test.group('Process roles: /healthz readiness and version', (group) => {
  let restore: (() => void) | undefined
  group.each.teardown(() => {
    restore?.()
    restore = undefined
  })

  test('/healthz and /healthz/live carry the release', async ({ client, assert }) => {
    for (const path of ['/healthz', '/healthz/live']) {
      const response = await visit(client, 'app', path)
      response.assertStatus(200)
      assert.equal(response.body().status, 'ok')
      assert.isString(response.body().version)
      assert.isString(response.body().revision)
    }
  })

  test('readiness fails with 503 when the database is down; liveness stays up', async ({
    client,
    assert,
  }) => {
    restore = swapReadinessProbes({ database: down })

    const ready = await visit(client, 'app', '/healthz')
    ready.assertStatus(503)
    assert.equal(ready.body().status, 'error')
    assert.deepEqual(ready.body().checks, { database: 'down', redis: 'ok' })
    assert.isUndefined(ready.header('set-cookie'))

    const live = await visit(client, 'exam', '/healthz/live')
    live.assertStatus(200)
  })

  test('a hanging Redis fails readiness within the time limit', async ({ client, assert }) => {
    restore = swapReadinessProbes({ redis: hangs })
    const started = Date.now()
    const response = await visit(client, 'admin', '/healthz')
    response.assertStatus(503)
    assert.deepEqual(response.body().checks, { database: 'ok', redis: 'down' })
    assert.isBelow(Date.now() - started, 5_000)
  })

  test('requests through Cloudflare see no per-service checks', async ({ client, assert }) => {
    restore = swapReadinessProbes({ database: down })
    const response = await visit(client, 'app', '/healthz').header(
      'cf-connecting-ip',
      '203.0.113.9'
    )
    response.assertStatus(503)
    assert.notProperty(response.body(), 'checks')
  })
})

test.group('Process roles: hosts per HTTP role', (group) => {
  const previous = env.get('APP_ROLE')
  group.each.teardown(() => {
    env.set('APP_ROLE', previous as never)
    if (previous === undefined) delete process.env.APP_ROLE
  })

  test('exam serves only ujian.; web serves every other host', async ({ client, assert }) => {
    const status = async (area: Area, path: string) => {
      const response = await visit(client, area, path)
      return response.status()
    }

    env.set('APP_ROLE', 'exam')
    assert.equal(await status('app', '/masuk'), 404)
    assert.equal(await status('admin', '/masuk'), 404)
    assert.equal(await status('exam', '/healthz'), 200)
    assert.equal(await status('app', '/healthz'), 200)

    env.set('APP_ROLE', 'web')
    assert.equal(await status('app', '/masuk'), 200)
    assert.equal(await status('admin', '/masuk'), 200)
    assert.equal(await status('exam', '/masuk'), 404)
  })
})

test.group('Process roles: scheduler', (group) => {
  group.each.setup(async () => {
    for (const name of queueNames) await queue(name).obliterate({ force: true })
    return async () => {
      for (const name of queueNames) await queue(name).obliterate({ force: true })
    }
  })

  test('writes every scheduled task once and removes unlisted schedulers', async ({ assert }) => {
    await queue('default').upsertJobScheduler('old-task', { every: 60_000 }, { name: 'old' })

    const first = await syncSchedules()
    const second = await syncSchedules()
    assert.deepEqual(first.removed, ['old-task'])
    assert.deepEqual(second.removed, [])

    const schedulers = await queue('default').getJobSchedulers()
    assert.sameMembers(
      schedulers.map((scheduler) => scheduler.key),
      scheduledTasks.map((task) => task.id)
    )
    const regions = schedulers.find((scheduler) => scheduler.key === 'regions-apply-changes')!
    assert.equal(regions.pattern, '5 0 * * *')
    assert.equal(regions.tz, 'Asia/Jakarta')
    // One pending run per task, not one per sync.
    assert.equal(await queue('default').getDelayedCount(), scheduledTasks.length)
  })

  test('a daily job runs at the time and in the time zone of its settings', async ({ assert }) => {
    await setGlobalSetting('jobs.schedule.regions_apply_changes', '02:30')
    await setGlobalSetting('locale.timezone', 'Asia/Makassar')
    try {
      await syncSchedules()
      const schedulers = await queue('default').getJobSchedulers()
      const regions = schedulers.find((scheduler) => scheduler.key === 'regions-apply-changes')!
      assert.equal(regions.pattern, '30 2 * * *')
      assert.equal(regions.tz, 'Asia/Makassar')
      const prune = schedulers.find((scheduler) => scheduler.key === 'early-access-prune')!
      assert.equal(prune.pattern, '20 1 * * *')
    } finally {
      await clearGlobalSettings(['jobs.schedule.regions_apply_changes', 'locale.timezone'])
    }
  })

  test('every scheduled job has a handler on its queue', async ({ assert }) => {
    for (const task of scheduledTasks) {
      assert.equal(task.queue, 'default')
      assert.isDefined(defaultJobFor(task.jobName), task.jobName)
    }
  })
})

test.group('Process roles: heartbeat', () => {
  test('touches the file and sets an expiring key while Redis answers', async ({
    assert,
    cleanup,
  }) => {
    const dir = await mkdtemp(join(tmpdir(), 'sigrak-heartbeat-'))
    cleanup(() => rm(dir, { recursive: true, force: true }))
    const file = join(dir, 'beat')
    const client = await queue('default').backend.client

    const heartbeat = startHeartbeat({
      role: 'worker-test',
      redis: async () => client,
      intervalMs: 60_000,
      file,
    })
    cleanup(() => heartbeat.stop())

    assert.isTrue(await heartbeat.beat())
    assert.match(await readFile(file, 'utf8'), /^\d+\n$/)
    assert.isAbove(Number(await client.runCommand('ttl', [heartbeatKey('worker-test')])), 0)
    await client.del(heartbeatKey('worker-test'))
  })

  test('misses the beat and leaves the file alone when Redis does not answer', async ({
    assert,
    cleanup,
  }) => {
    const dir = await mkdtemp(join(tmpdir(), 'sigrak-heartbeat-'))
    cleanup(() => rm(dir, { recursive: true, force: true }))
    const file = join(dir, 'beat')

    const heartbeat = startHeartbeat({
      role: 'worker-test',
      redis: async () => ({ set: hangs }),
      intervalMs: 60_000,
      timeoutMs: 50,
      file,
    })
    cleanup(() => heartbeat.stop())

    assert.isFalse(await heartbeat.beat())
    await assert.rejects(() => stat(file))
  })
})
