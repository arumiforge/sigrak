import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import redis from '@adonisjs/redis/services/main'
import { v4 as uuidv4 } from 'uuid'
import { generateDemo } from '#jobs/generate_demo'
import AiUsageLog from '#models/ai_usage_log'
import Generation from '#models/generation'
import GenerationStep from '#models/generation_step'
import User from '#models/user'
import { aiProviders } from '#services/ai/providers'
import { GenerationRunner } from '#services/generation/generation_runner'
import {
  TooManyActiveGenerationsError,
  generationService,
} from '#services/generation/generation_service'
import { stepJobId, type StepJobData } from '#services/generation/plan'
import { snapshotOf } from '#services/generation/snapshot'
import { queue } from '#services/queue/queues'
import { SchoolContext } from '#tenancy/school_context'
import { PASSWORD, createAiKeys, createSchool, createTeacher, overrideConfig } from '#tests/helpers'
import { setGlobalSetting } from '#tests/settings'

/** Test reads as the table owner, past row-level security. */
const OWNER = { connection: 'owner' }

type Scope = { schoolId: number | null; userId: number }

function as<T>(scope: Scope, work: () => Promise<T>) {
  return SchoolContext.run(scope, work)
}

function startFor(scope: Scope) {
  return as(scope, () =>
    generationService.start(generateDemo, {
      userId: scope.userId,
      schoolId: scope.schoolId,
      clientToken: uuidv4(),
      specification: { topic: 'Siklus air', scenario: 'smooth' },
    })
  )
}

/** The queued job of a step, as the worker would receive it. */
async function jobData(generation: Generation, position: number): Promise<StepJobData> {
  const job = await queue('ai').getJob(stepJobId(generation, position))
  return job!.data as StepJobData
}

async function teacherWithoutSchool() {
  return User.create({
    name: 'Guru Mandiri',
    email: `mandiri-${uuidv4()}@uji.test`,
    password: PASSWORD,
    nip: null,
  })
}

/**
 * R2-12: the generation service and runner work on the tenant
 * connection (the app login, row-level security on) in short tenant
 * transactions. One school cannot read or change another school's
 * generation through them, and a teacher without a school passes the
 * policy through `app.user_id`.
 */
test.group('AI generation | tenancy', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(async () => {
    await redis.connection('ai').flushdb()
    await queue('ai').obliterate({ force: true })
  })
  group.each.setup(() => setGlobalSetting('ai.purpose.demo.timeout_seconds', 5))
  group.each.setup(() => overrideConfig({ 'ai.fake.callDelayMs': 1 }))
  group.each.teardown(async () => {
    aiProviders.restore()
    await queue('ai').obliterate({ force: true })
  })

  test('the job carries the generation’s school and user', async ({ assert }) => {
    const school = await createSchool('SD Uji A')
    const teacher = await createTeacher(school)
    const generation = await startFor({ schoolId: school.id, userId: teacher.id })

    const data = await jobData(generation, 1)
    assert.deepEqual(data, {
      generationId: generation.id,
      run: 1,
      position: 1,
      schoolId: school.id,
      userId: teacher.id,
    })
  })

  test('the active generations per teacher come from the setting', async ({ assert }) => {
    await setGlobalSetting('ai.max_active_generations_per_user', 1)
    const school = await createSchool('SD Uji A')
    const teacher = await createTeacher(school)
    const scope = { schoolId: school.id, userId: teacher.id }
    await startFor(scope)

    await assert.rejects(() => startFor(scope), TooManyActiveGenerationsError)
  })

  test('one school cannot read or change another school’s generation', async ({ assert }) => {
    const north = await createSchool('SD Uji Utara')
    const south = await createSchool('SD Uji Selatan')
    const northTeacher = await createTeacher(north)
    const southTeacher = await createTeacher(south)
    const southScope = { schoolId: south.id, userId: southTeacher.id }
    const northScope = { schoolId: north.id, userId: northTeacher.id }

    const theirs = await startFor(southScope)
    const queued = await jobData(theirs, 1)

    // Reads: not found, even when the other user's id is named.
    await as(northScope, async () => {
      assert.isNull(await generationService.findOwn(generateDemo, theirs.publicId, southTeacher.id))
      assert.isNull(await generationService.latest(generateDemo, southTeacher.id))
      await assert.rejects(() => snapshotOf(theirs))
    })

    // Changes: cancel and retry touch no row of the other school.
    assert.isFalse(await as(northScope, () => generationService.cancel(generateDemo, theirs)))
    const afterCancel = await Generation.findOrFail(theirs.id, OWNER)
    assert.equal(afterCancel.status, 'queued')

    await Generation.query(OWNER).where('id', theirs.id).update({ status: 'failed' })
    assert.isFalse(await as(northScope, () => generationService.retry(generateDemo, theirs)))
    const afterRetry = await Generation.findOrFail(theirs.id, OWNER)
    assert.equal(afterRetry.status, 'failed')
    assert.equal(afterRetry.runs, 1)

    // Worker: a job naming another tenant sees nothing and changes nothing.
    await Generation.query(OWNER).where('id', theirs.id).update({ status: 'queued' })
    const forged = await new GenerationRunner(generateDemo).runStep({ ...queued, ...northScope })
    assert.equal(forged, 'stale')
    const afterForged = await Generation.findOrFail(theirs.id, OWNER)
    assert.equal(afterForged.status, 'queued')
    const steps = await GenerationStep.query(OWNER).where('generation_id', theirs.id)
    assert.isTrue(steps.every((step) => step.status === 'pending' && step.attempts === 0))

    // Outside any tenant transaction the models see no row at all.
    assert.isNull(await Generation.find(theirs.id))

    // The owner's own context still works.
    assert.isNotNull(
      await as(southScope, () =>
        generationService.findOwn(generateDemo, theirs.publicId, southTeacher.id)
      )
    )
  })

  test('a generation without a school runs every step through app.user_id', async ({ assert }) => {
    const teacher = await teacherWithoutSchool()
    await createAiKeys(teacher, 2)
    const scope = { schoolId: null, userId: teacher.id }
    const generation = await startFor(scope)
    assert.isNull(generation.schoolId)

    const runner = new GenerationRunner(generateDemo)
    const outcomes = []
    for (const position of [1, 2, 3]) {
      outcomes.push(await runner.runStep(await jobData(generation, position)))
    }
    assert.deepEqual(outcomes, ['step_done', 'step_done', 'succeeded'])

    const done = await Generation.findOrFail(generation.id, OWNER)
    assert.equal(done.status, 'succeeded')
    assert.isNotNull(done.pinnedCredentialId)
    const logs = await AiUsageLog.query(OWNER).where('generation_id', generation.id)
    assert.lengthOf(logs, 3)
    assert.isTrue(logs.every((log) => log.schoolId === null && log.userId === teacher.id))

    const snapshot = await as(scope, () => snapshotOf(generation))
    assert.equal(snapshot.status, 'succeeded')
    assert.lengthOf(snapshot.attempts, 3)

    // Another teacher without a school does not see it.
    const other = await teacherWithoutSchool()
    await as({ schoolId: null, userId: other.id }, async () => {
      assert.isNull(await generationService.findOwn(generateDemo, generation.publicId, teacher.id))
    })
  })

  test('a step job without a tenant is skipped', async ({ assert }) => {
    const school = await createSchool('SD Uji Lama')
    const teacher = await createTeacher(school)
    const generation = await startFor({ schoolId: school.id, userId: teacher.id })

    const legacy = { generationId: generation.id, run: 1, position: 1 } as StepJobData
    assert.equal(await new GenerationRunner(generateDemo).runStep(legacy), 'stale')
    const fresh = await Generation.findOrFail(generation.id, OWNER)
    assert.equal(fresh.status, 'queued')
  })
})
