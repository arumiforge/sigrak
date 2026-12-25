import { test } from '@japa/runner'
import type { Group } from '@japa/runner/core'
import testUtils from '@adonisjs/core/services/test_utils'
import db from '@adonisjs/lucid/services/db'
import {
  ChangeRefusedException,
  applyFromServer,
  applyScheduledChanges,
  consoleRequests,
  consoleRequest,
  decideAsOwner,
  propose,
  summarize,
  type FeatureChangeInput,
  type FeatureTarget,
  type Proposer,
} from '#configuration/changes'
import { consoleHistory, restoreInputs } from '#configuration/history'
import { bucketOf } from '#configuration/features/evaluate'
import { registerTestFeature } from '#configuration/features/registry'
import { features } from '#configuration/features/service'
import { ADD_ON_CODES } from '#configuration/registry/business'
import { POWERS } from '#staff/powers'
import env from '#start/env'
import { inertiaPage, postForm, signIn } from '#tests/accounts'
import type StaffUser from '#models/staff_user'
import { createSchool, createStaff, testRegions } from '#tests/helpers'
import {
  featureTargetRow,
  freshOwnerCode,
  setFeatureTarget,
  staffChangesApplyDirectly,
} from '#tests/settings'
import { asSchool, createTwoSchools } from '#tests/tenancy'

/**
 * §18 Switches (RS-74 part a, configuration-model §6, §16, D-576): the
 * `features` service (targets per school, the RLS wall, cache and
 * fallback) and switch changes through the change flow (Pemilik's
 * fresh code, everyone else waiting for Pemilik, conflicts, versions,
 * audit, history, restore and schedule).
 */

const HELP = 'features.help_requests'
const global: FeatureTarget = { kind: 'global' }

function staffOf(staff: StaffUser): Proposer {
  return { kind: 'staff', staff }
}

function turn(
  target: FeatureTarget,
  state: boolean,
  extra: Partial<FeatureChangeInput> = {}
): FeatureChangeInput {
  return { subject: 'feature', key: HELP, target, state, ...extra }
}

async function refusal(work: Promise<unknown>) {
  try {
    await work
  } catch (error) {
    if (error instanceof ChangeRefusedException) return error.reason
    throw error
  }
  return null
}

async function requestStatus(id: number) {
  const row = await db
    .connection('owner')
    .from('setting_change_requests')
    .where('id', id)
    .firstOrFail()
  return row.status as string
}

/** One column of the help switch's stored target. */
async function field(
  kind: string,
  column: 'state' | 'percent' | 'locked',
  ref: string | number | null = null
) {
  const row = await featureTargetRow(HELP, kind, ref)
  return row?.[column]
}

async function featuresStamp() {
  const row = (await db
    .connection('owner')
    .from('config_stamps')
    .where('scope_key', 'features')
    .first()) as { stamp: string } | undefined
  return row ? Number(row.stamp) : 0
}

function setup(group: Group) {
  group.each.setup(async () => {
    features.clearCache()
    return testUtils.db('owner').truncate()
  })
}

test.group('Configuration | feature switches, service', (group) => {
  setup(group)

  test('code defaults apply while no target is stored', async ({ assert }) => {
    assert.isTrue(await features.enabled(HELP))
    assert.isTrue(await features.enabled('features.self_sign_up'))
    assert.isTrue(await features.enabled('features.map_trial'))
    // Off outside production while EARLY_ACCESS is unset.
    assert.isFalse(await features.enabled('features.early_access'))
    const evaluation = await features.evaluate(HELP)
    assert.deepEqual(evaluation.source, { kind: 'default' })
  })

  test('a school target reaches only its school; a school never reads another school', async ({
    assert,
  }) => {
    const { a, b } = await createTwoSchools()
    await setFeatureTarget(HELP, 'school', false, { ref: a.school.id })
    assert.isFalse(await features.enabled(HELP, { schoolId: a.school.id }))
    assert.isTrue(await features.enabled(HELP, { schoolId: b.school.id }))

    // Inside school B's tenant transaction: its own answer, and A's school row is invisible.
    const seen = await asSchool(b.school, async () => {
      const own = await features.enabled(HELP, { schoolId: b.school.id })
      let other = ''
      try {
        await features.enabled(HELP, { schoolId: a.school.id })
      } catch (error) {
        other = (error as Error).message
      }
      return { own, other }
    })
    assert.isTrue(seen.own)
    assert.include(seen.other, 'another school')
    features.clearCache()
    const fromA = await asSchool(a.school, () => features.enabled(HELP, { schoolId: a.school.id }))
    assert.isFalse(fromA)
  })

  test('region, level and Global targets follow §6.1 for a school', async ({ assert }) => {
    const { a } = await createTwoSchools()
    const { regency, district } = await testRegions()
    await setFeatureTarget(HELP, 'level', false, { ref: 'sd' })
    assert.isFalse(await features.enabled(HELP, { schoolId: a.school.id }))
    await setFeatureTarget(HELP, 'region', true, { ref: regency.id })
    assert.isTrue(await features.enabled(HELP, { schoolId: a.school.id }))
    await setFeatureTarget(HELP, 'region', false, { ref: district.id })
    const nearest = await features.evaluate(HELP, { schoolId: a.school.id })
    assert.deepEqual(nearest.source, { kind: 'region', level: 'district', regionId: district.id })
    await setFeatureTarget(HELP, 'global', false)
    const off = await features.evaluate(HELP, { schoolId: a.school.id })
    assert.deepEqual([off.enabled, off.source.kind], [false, 'global_off'])
  })

  test('a teacher without a school is bucketed on the person', async ({ assert }) => {
    await setFeatureTarget(HELP, 'rollout', 100)
    const evaluation = await features.evaluate(HELP, { userId: 7 })
    assert.equal(evaluation.source.kind, 'rollout')
    assert.isTrue(evaluation.enabled)
    assert.equal(features.bucketSubject({ userId: 7 }), 'user:7')
    await setFeatureTarget(HELP, 'rollout', 0)
    assert.isFalse(await features.enabled(HELP, { userId: 7 }))
  })

  test('the cache holds within its time, a moved stamp reloads, an apply clears it', async ({
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    assert.isTrue(await features.enabled(HELP))
    // Written past the change flow: the stamp moves but this process still has its rows.
    const before = await featuresStamp()
    await db.connection('owner').table('feature_targets').insert({
      feature_key: HELP,
      target_kind: 'global',
      state: 'off',
      created_at: new Date(),
      updated_at: new Date(),
    })
    assert.isAbove(await featuresStamp(), before)
    assert.isTrue(await features.enabled(HELP), 'reused inside the cache time')
    const now = Date.now
    Date.now = () => now() + 31_000
    try {
      assert.isFalse(await features.enabled(HELP), 'the moved stamp reloads')
    } finally {
      Date.now = now
    }

    // An apply bumps the stamp in its transaction and clears this process's cache.
    const stamp = await featuresStamp()
    await applyFromServer(owner, [turn(global, true)])
    assert.isAbove(await featuresStamp(), stamp)
    assert.isTrue(await features.enabled(HELP))
  })

  test('a failed read falls back to the last answer, or the code default', async ({ assert }) => {
    await setFeatureTarget(HELP, 'global', false)
    assert.isFalse(await features.enabled(HELP))
    const broken = {
      isTransaction: false,
      from() {
        throw new Error('database down')
      },
    } as never
    const now = Date.now
    Date.now = () => now() + 31_000
    try {
      assert.isFalse(await features.enabled(HELP, { client: broken }))
      features.clearCache()
      assert.isTrue(await features.enabled(HELP, { client: broken }))
    } finally {
      Date.now = now
    }
  })

  test('one answer per request through the memo', async ({ assert }) => {
    const memo = {}
    assert.isTrue(await features.enabled(HELP, { memo }))
    await setFeatureTarget(HELP, 'global', false)
    assert.isTrue(await features.enabled(HELP, { memo }), 'the same request keeps its answer')
    assert.isFalse(await features.enabled(HELP, { memo: {} }))
  })
})

test.group('Configuration | feature switches, change flow', (group) => {
  setup(group)

  test('staff other than Pemilik always wait for Pemilik, who applies with a fresh code', async ({
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    // Even with the approval switch off (D-576).
    await staffChangesApplyDirectly()
    const summary = await summarize(staffOf(admin), [turn(global, false)])
    assert.equal(summary.route, 'pending_owner')
    assert.deepEqual(
      [summary.items[0].subject, summary.items[0].current, summary.items[0].next],
      ['feature', true, false]
    )
    const sent = await propose(staffOf(admin), [turn(global, false)], { reason: 'Uji' })
    assert.equal(sent.status, 'pending_owner')
    assert.isUndefined(await featureTargetRow(HELP, 'global'))
    const waiting = await consoleRequests(owner)
    assert.deepEqual(waiting.waiting[0].items[0].feature, global)

    assert.equal(
      await refusal(decideAsOwner(owner, [sent.requestId], { approve: true })),
      'code_missing'
    )
    assert.equal(
      await refusal(decideAsOwner(owner, [sent.requestId], { approve: true, code: '000000' })),
      'code_wrong'
    )
    const [decided] = await decideAsOwner(owner, [sent.requestId], {
      approve: true,
      code: await freshOwnerCode(owner),
    })
    assert.equal(decided.status, 'applied')
    const stored = await featureTargetRow(HELP, 'global')
    assert.deepEqual([stored?.state, stored?.version], ['off', 1])
    assert.isFalse(await features.enabled(HELP))

    const version = await db
      .connection('owner')
      .from('config_versions')
      .where('change_request_id', sent.requestId)
      .firstOrFail()
    assert.deepEqual(
      [version.subject_kind, version.subject_key, version.level, version.value, version.old_value],
      ['feature', HELP, 'global', false, true]
    )
    assert.equal(version.actor_staff_role, 'admin')
    assert.equal(Number(version.approved_by_staff_id), owner.id)

    const audit = await db
      .connection('owner')
      .from('staff_activity_logs')
      .where('action', 'setting_change.applied')
      .firstOrFail()
    assert.deepEqual(audit.changes.changes, { [`${HELP} @ global`]: [true, false] })
  })

  test("Pemilik's own change needs a fresh code; a code is accepted once", async ({ assert }) => {
    const owner = await createStaff(['owner'])
    assert.equal(await refusal(propose(staffOf(owner), [turn(global, false)])), 'code_missing')
    const code = await freshOwnerCode(owner)
    const first = await propose(staffOf(owner), [turn(global, false)], { code })
    assert.equal(first.status, 'applied')
    // The same code again: its step is used, though still in the accepted window.
    assert.equal(
      await refusal(propose(staffOf(owner), [turn(global, true)], { code })),
      'code_wrong'
    )
    assert.equal(await field('global', 'state'), 'off')
  })

  test('each target kind keeps its columns and key; a clear removes the target', async ({
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const { a } = await createTwoSchools()
    const { regency } = await testRegions()
    const inputs: FeatureChangeInput[] = [
      turn({ kind: 'plan', ref: 'guru' }, false),
      turn({ kind: 'level', ref: 'sd' }, false),
      turn({ kind: 'region', regionId: regency.id }, true, { locked: true }),
      turn({ kind: 'school', schoolId: a.school.id }, false),
      { subject: 'feature', key: HELP, target: { kind: 'rollout' }, percent: 30 },
    ]
    const sent = await propose(staffOf(owner), inputs, { code: await freshOwnerCode(owner) })
    assert.equal(sent.status, 'applied')
    const items = await db
      .connection('owner')
      .from('setting_change_items')
      .where('change_request_id', sent.requestId)
      .orderBy('id')
    assert.deepEqual(
      items.map((item) => [
        item.subject_kind,
        item.subject_key,
        item.level,
        item.region_id === null ? null : Number(item.region_id),
        item.school_id === null ? null : Number(item.school_id),
        item.new_value,
      ]),
      [
        ['feature', `${HELP}:plan:guru`, 'global', null, null, false],
        ['feature', `${HELP}:level:sd`, 'global', null, null, false],
        ['feature', HELP, 'regency', regency.id, null, true],
        ['feature', HELP, 'school', null, a.school.id, false],
        ['feature', `${HELP}:rollout`, 'global', null, null, 30],
      ]
    )
    assert.equal(await field('rollout', 'percent'), 30)
    assert.isTrue(await field('region', 'locked', regency.id))
    // The locked region beats the school's own off.
    assert.isTrue(await features.enabled(HELP, { schoolId: a.school.id }))

    const audit = await db
      .connection('owner')
      .from('staff_activity_logs')
      .where('action', 'setting_change.applied')
      .firstOrFail()
    // jsonb keeps its own key order.
    assert.sameMembers(Object.keys(audit.changes.changes), [
      `${HELP} @ plan:guru`,
      `${HELP} @ level:sd`,
      `${HELP} @ region:${regency.id}`,
      `${HELP} @ school:${a.school.id}`,
      `${HELP} @ rollout`,
    ])

    const cleared = await propose(
      staffOf(owner),
      [{ subject: 'feature', key: HELP, target: { kind: 'rollout' }, clear: true }],
      { code: await freshOwnerCode(owner) }
    )
    assert.equal(cleared.status, 'applied')
    assert.isUndefined(await featureTargetRow(HELP, 'rollout'))
  })

  test('targets, values and locks the registry does not allow are refused', async ({ assert }) => {
    const owner = await createStaff(['owner'])
    const { a } = await createTwoSchools()
    const check = (input: FeatureChangeInput) => refusal(summarize(staffOf(owner), [input]))
    assert.equal(
      await check({ ...turn(global, true), key: 'features.tidak_ada' }),
      'unknown_setting'
    )
    assert.equal(
      await check({
        subject: 'feature',
        key: 'features.early_access',
        target: { kind: 'school', schoolId: a.school.id },
        state: true,
      }),
      'level_not_allowed'
    )
    assert.equal(await check(turn({ kind: 'plan', ref: 'emas' }, true)), 'invalid_value')
    assert.equal(await check(turn({ kind: 'level', ref: 'sma' }, true)), 'invalid_value')
    assert.equal(await check(turn({ kind: 'region', regionId: 999_999 }, true)), 'invalid_value')
    assert.equal(await check(turn({ kind: 'school', schoolId: 999_999 }, true)), 'invalid_value')
    assert.equal(
      await check({ subject: 'feature', key: HELP, target: { kind: 'rollout' }, percent: 101 }),
      'invalid_value'
    )
    assert.equal(
      await check({ subject: 'feature', key: HELP, target: { kind: 'rollout' }, state: true }),
      'invalid_value'
    )
    assert.equal(
      await check(turn({ kind: 'school', schoolId: a.school.id }, true, { locked: true })),
      'not_lockable'
    )
    // Nothing to change: the default is already on.
    assert.equal(await check(turn(global, true)), 'no_change')
  })

  test('features.manage and its area decide who may propose', async ({ assert }) => {
    const { a } = await createTwoSchools()
    const { regency } = await testRegions()
    const sales = await createStaff(['sales'])
    assert.equal(await refusal(summarize(staffOf(sales), [turn(global, false)])), 'no_power')
    const school: Proposer = {
      kind: 'school',
      schoolId: a.school.id,
      userId: a.user.id,
      role: 'principal',
    }
    assert.equal(
      await refusal(summarize(school, [turn({ kind: 'school', schoolId: a.school.id }, false)])),
      'no_power'
    )
    // An admin limited to one regency: its region and schools, not the targets for everyone.
    const scoped = await createStaff(['admin'], { regionIds: [regency.id] })
    assert.equal(await refusal(summarize(staffOf(scoped), [turn(global, false)])), 'out_of_scope')
    assert.equal(
      await refusal(summarize(staffOf(scoped), [turn({ kind: 'level', ref: 'sd' }, false)])),
      'out_of_scope'
    )
    const region = await summarize(staffOf(scoped), [
      turn({ kind: 'region', regionId: regency.id }, false),
    ])
    assert.equal(region.route, 'pending_owner')
    const own = await summarize(staffOf(scoped), [
      turn({ kind: 'school', schoolId: a.school.id }, false),
    ])
    assert.equal(own.items[0].schools, 1)
  })

  test('one open request per target; Pemilik supersedes it; a moved target is stale or refused', async ({
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const other = await createStaff(['admin'])
    const first = await propose(staffOf(admin), [turn(global, false)])
    assert.equal(await refusal(propose(staffOf(other), [turn(global, false)])), 'already_open')
    // Pemilik's own change on the same target closes the waiting one.
    await propose(staffOf(owner), [turn(global, false)], { code: await freshOwnerCode(owner) })
    assert.equal(await requestStatus(first.requestId), 'superseded')

    // Drafted against version 1; the target moved to 2 meanwhile.
    const late = await propose(staffOf(admin), [turn(global, true)])
    await setFeatureTarget(HELP, 'global', false, { locked: false })
    const [decided] = await decideAsOwner(owner, [late.requestId], {
      approve: true,
      code: await freshOwnerCode(owner),
    })
    // A moved target keeps the usulan waiting for Pemilik's look (D-592).
    assert.equal(decided.status, 'changed')
    assert.equal(
      await refusal(propose(staffOf(admin), [turn(global, true, { baseVersion: 1 })])),
      'changed_meanwhile'
    )

    // Accepted with the fingerprint Pemilik saw, it is rebased on the target now and applies.
    const seen = await consoleRequest(owner, late.requestId)
    const [applied] = await decideAsOwner(owner, [late.requestId], {
      approve: true,
      code: await freshOwnerCode(owner),
      acceptChanged: [{ id: late.requestId, fingerprint: seen!.fingerprint }],
    })
    assert.equal(applied.status, 'applied')
    assert.equal(await requestStatus(late.requestId), 'applied')
  })

  test('history lists switch versions; a restore brings one back through the flow', async ({
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const off = await propose(staffOf(owner), [turn(global, false)], {
      code: await freshOwnerCode(owner),
    })
    await propose(staffOf(owner), [turn(global, true)], { code: await freshOwnerCode(owner) })
    const history = await consoleHistory(owner, { subject: 'feature', key: HELP })
    assert.lengthOf(history.versions, 2)
    assert.deepEqual(history.versions[0].feature, global)
    assert.equal(history.versions[0].key, HELP)
    assert.isTrue(history.versions[1].restorable)
    // The settings history does not mix switches in.
    const settingsHistory = await consoleHistory(owner)
    assert.lengthOf(settingsHistory.versions, 0)
    // Staff without features.view see none.
    const support = await createStaff(['support'])
    const hidden = await consoleHistory(support, { subject: 'feature' })
    assert.lengthOf(hidden.versions, 0)

    const { inputs, restoreOf } = await restoreInputs(staffOf(owner), { requestId: off.requestId })
    assert.deepEqual(inputs, [
      { subject: 'feature', key: HELP, target: global, state: false, locked: false },
    ])
    const restored = await propose(staffOf(owner), inputs, {
      restoreOf,
      code: await freshOwnerCode(owner),
    })
    assert.equal(restored.status, 'applied')
    assert.equal(await field('global', 'state'), 'off')
    const request = await db
      .connection('owner')
      .from('setting_change_requests')
      .where('id', restored.requestId)
      .firstOrFail()
    assert.equal(request.origin, 'restore')
  })

  test('a scheduled switch change applies at its start', async ({ assert }) => {
    const owner = await createStaff(['owner'])
    const startsAt = new Date(Date.now() + 60 * 60 * 1000)
    const sent = await propose(staffOf(owner), [turn(global, false)], {
      code: await freshOwnerCode(owner),
      startsAt,
    })
    assert.equal(sent.status, 'scheduled')
    assert.isTrue(await features.enabled(HELP))
    const results = await applyScheduledChanges(new Date(startsAt.getTime() + 1000))
    assert.deepEqual(results, [{ requestId: sent.requestId, status: 'applied' }])
    assert.isFalse(await features.enabled(HELP))
  })
})

/** Runs `work` with a role holding one extra power (tests only; POWERS is code). */
async function withExtraPower<T>(
  role: 'validator',
  ability: 'features.manage',
  work: () => Promise<T>
) {
  const powers = POWERS as Record<string, readonly string[]>
  const before = powers[role]
  powers[role] = [...before, ability]
  try {
    return await work()
  } finally {
    powers[role] = before
  }
}

/** Runs `work` with an env var set; '' afterwards reads as unset. */
async function withEnv<T>(name: string, value: string, work: () => Promise<T>) {
  env.set(name as never, value as never)
  try {
    return await work()
  } finally {
    env.set(name as never, '' as never)
  }
}

test.group('Configuration | feature switches, review fixes', (group) => {
  setup(group)

  test('targets for every school need a power that reaches every school; a level grant sets its level', async ({
    assert,
  }) => {
    const { regency } = await testRegions()
    const rollout: FeatureChangeInput = {
      subject: 'feature',
      key: HELP,
      target: { kind: 'rollout' },
      percent: 50,
    }
    const plan = turn({ kind: 'plan', ref: 'guru' }, false)
    // An admin limited to a regency: no Global, plan or rollout.
    const regional = await createStaff(['admin'], { regionIds: [regency.id] })
    assert.equal(await refusal(summarize(staffOf(regional), [rollout])), 'out_of_scope')
    assert.equal(await refusal(summarize(staffOf(regional), [plan])), 'out_of_scope')

    await withExtraPower('validator', 'features.manage', async () => {
      const sdOnly = await createStaff(['validator'], { levels: ['sd'] })
      const own = await summarize(staffOf(sdOnly), [turn({ kind: 'level', ref: 'sd' }, false)])
      assert.equal(own.route, 'pending_owner')
      assert.equal(
        await refusal(summarize(staffOf(sdOnly), [turn({ kind: 'level', ref: 'mi' }, false)])),
        'out_of_scope'
      )
      assert.equal(await refusal(summarize(staffOf(sdOnly), [turn(global, false)])), 'out_of_scope')
      assert.equal(await refusal(summarize(staffOf(sdOnly), [rollout])), 'out_of_scope')
      assert.equal(await refusal(summarize(staffOf(sdOnly), [plan])), 'out_of_scope')

      // A level-limited grant with an area: not its region (other levels live there), not its level everywhere.
      const regionalSd = await createStaff(['validator'], {
        regionIds: [regency.id],
        levels: ['sd'],
      })
      assert.equal(
        await refusal(
          summarize(staffOf(regionalSd), [turn({ kind: 'region', regionId: regency.id }, false)])
        ),
        'out_of_scope'
      )
      assert.equal(
        await refusal(summarize(staffOf(regionalSd), [turn({ kind: 'level', ref: 'sd' }, false)])),
        'out_of_scope'
      )
    })
  })

  test('features.plan_mapping waits for Pemilik like a switch, only from a power over every school', async ({
    assert,
  }) => {
    const { regency } = await testRegions()
    await staffChangesApplyDirectly()
    const admin = await createStaff(['admin'])
    const mapping = {
      key: 'features.plan_mapping',
      target: { level: 'global' as const },
      value: { [HELP]: 'core' },
    }
    const quota = {
      key: 'early_access.quota.school',
      target: { level: 'global' as const },
      value: 25,
    }
    // The approval switch is off: an ordinary setting applies, the mapping still waits.
    const ordinary = await summarize(staffOf(admin), [quota])
    assert.equal(ordinary.route, 'apply')
    const routed = await summarize(staffOf(admin), [mapping])
    assert.equal(routed.route, 'pending_owner')
    const sent = await propose(staffOf(admin), [mapping])
    assert.equal(sent.status, 'pending_owner')
    const regional = await createStaff(['admin'], { regionIds: [regency.id] })
    assert.equal(await refusal(summarize(staffOf(regional), [mapping])), 'out_of_scope')
  })

  test('Ringkasan and Persetujuan items carry subject and featureTarget', async ({
    client,
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const session = await signIn(client, 'admin', owner.email)
    const draft = await postForm(
      client,
      session,
      '/sakelar-fitur/early-access',
      { 'changes[0][target][kind]': 'global', 'changes[0][state]': 'true' },
      '/sakelar-fitur'
    )
    assert.equal(draft.response.header('location'), '/pengaturan/ringkasan')
    const summary = await inertiaPage(client, draft.session, '/pengaturan/ringkasan')
    assert.equal(summary.status(), 200)
    const [item] = summary.inertiaProps.items as { subject: string; featureTarget: unknown }[]
    assert.equal(item.subject, 'feature')
    assert.deepEqual(item.featureTarget, { kind: 'global', ref: null, refName: null })
    // The console pages get the switch labels.
    assert.isString(summary.inertiaProps.messages['features.early_access.label'])

    // A waiting school target shows the school's name on Persetujuan.
    const { a } = await createTwoSchools()
    const admin = await createStaff(['admin'])
    await propose(staffOf(admin), [turn({ kind: 'school', schoolId: a.school.id }, false)])
    await propose(staffOf(admin), [
      { key: 'early_access.quota.school', target: { level: 'global' }, value: 25 },
    ])
    const approvals = await inertiaPage(client, session, '/persetujuan')
    assert.equal(approvals.status(), 200)
    const items = (approvals.inertiaProps.waiting as { items: any[] }[]).flatMap((r) => r.items)
    const school = items.find((one) => one.subject === 'feature')
    assert.deepEqual(school.featureTarget, {
      kind: 'school',
      ref: String(a.school.id),
      refName: a.school.name,
    })
    const setting = items.find((one) => one.subject === 'setting')
    assert.isNull(setting.featureTarget)
  })

  test('an env on still meets the plan cap', async ({ assert }) => {
    const key = 'features.test_env_add_on'
    const remove = registerTestFeature({
      key,
      group: 'business',
      default: false,
      targets: ['global'],
      env: 'FEATURE_TEST_ENV_ADD_ON',
      addOn: ADD_ON_CODES[0],
    })
    try {
      await withEnv('FEATURE_TEST_ENV_ADD_ON', 'on', async () => {
        assert.isTrue(await features.enabled(key))
        const without = await features.evaluate(key, { addOns: [] })
        assert.isFalse(without.enabled)
        assert.isTrue(without.capped)
        assert.equal(without.source.kind, 'env')
        assert.isTrue(await features.enabled(key, { addOns: [ADD_ON_CODES[0]] }))
      })
    } finally {
      remove()
    }
  })

  test("a caller's client is guarded against another school and its answer is not kept", async ({
    assert,
  }) => {
    const { a, b } = await createTwoSchools()
    const owner = db.connection('owner')
    let message = ''
    await asSchool(b.school, async () => {
      try {
        await features.enabled(HELP, { schoolId: a.school.id, client: owner })
      } catch (error) {
        message = (error as Error).message
      }
    })
    assert.include(message, 'another school')

    await setFeatureTarget(HELP, 'global', false)
    const memo = {}
    assert.isFalse(await features.enabled(HELP, { client: owner, memo }))
    // Not memoised: the request reads again.
    await setFeatureTarget(HELP, 'global', true)
    assert.isTrue(await features.enabled(HELP, { memo }))
    // Not remembered: a failed read later falls back past it.
    features.clearCache()
    await setFeatureTarget(HELP, 'global', false)
    assert.isFalse(await features.enabled(HELP, { client: owner }))
    const broken = {
      isTransaction: false,
      from() {
        throw new Error('database down')
      },
    } as never
    assert.isTrue(await features.enabled(HELP, { client: broken }))
  })

  test('history matches the feature key literally; an unknown key lists nothing', async ({
    assert,
  }) => {
    const lookalike = 'features.helpxrequests'
    const remove = registerTestFeature({
      key: lookalike,
      group: 'schools_users',
      default: true,
      targets: ['global', 'plan'],
    })
    try {
      const owner = await createStaff(['owner'])
      await applyFromServer(owner, [
        { subject: 'feature', key: lookalike, target: { kind: 'plan', ref: 'guru' }, state: false },
      ])
      await applyFromServer(owner, [turn({ kind: 'plan', ref: 'guru' }, false)])
      const history = await consoleHistory(owner, { subject: 'feature', key: HELP })
      assert.deepEqual(
        history.versions.map((version) => version.key),
        [HELP]
      )
      const unknown = await consoleHistory(owner, { subject: 'feature', key: 'features.%' })
      assert.lengthOf(unknown.versions, 0)
    } finally {
      remove()
    }
  })

  test('a rollout counts the schools its bucket reaches', async ({ assert }) => {
    const owner = await createStaff(['owner'])
    for (const name of ['SD Uji 1', 'SD Uji 2', 'SD Uji 3', 'SD Uji 4', 'SD Uji 5', 'SD Uji 6']) {
      await createSchool(name)
    }
    const rows = await db.connection('owner').from('schools').select('id')
    const ids = rows.map((row) => Number(row.id))
    const rollout = (percent: number): FeatureChangeInput => ({
      subject: 'feature',
      key: HELP,
      target: { kind: 'rollout' },
      percent,
    })
    for (const percent of [0, 30, 50, 100]) {
      const expected = ids.filter((id) => bucketOf(HELP, `school:${id}`) < percent).length
      const summary = await summarize(staffOf(owner), [rollout(percent)])
      assert.equal(summary.items[0].schools, expected, `${percent}%`)
    }
  })

  test('a school read after a moved stamp refreshes the shared rows too', async ({ assert }) => {
    const { a } = await createTwoSchools()
    assert.isTrue(await features.enabled(HELP))
    await db.connection('owner').table('feature_targets').insert({
      feature_key: HELP,
      target_kind: 'global',
      state: 'off',
      created_at: new Date(),
      updated_at: new Date(),
    })
    // The school is not cached yet: its read sees the new stamp and reloads the Global row with it.
    assert.isFalse(await features.enabled(HELP, { schoolId: a.school.id }))
    assert.isFalse(await features.enabled(HELP))
  })

  test("envWins uses the evaluator's env reader", async ({ assert }) => {
    const key = 'features.test_env_reader'
    const remove = registerTestFeature({
      key,
      group: 'system',
      default: true,
      targets: ['global'],
      env: 'FEATURE_TEST_ENV_READER',
    })
    try {
      const owner = await createStaff(['owner'])
      const input: FeatureChangeInput = { subject: 'feature', key, target: global, state: false }
      await withEnv('FEATURE_TEST_ENV_READER', 'maybe', async () => {
        const summary = await summarize(staffOf(owner), [input])
        assert.isFalse(summary.items[0].envWins)
        const evaluation = await features.evaluate(key)
        assert.notEqual(evaluation.source.kind, 'env')
      })
      await withEnv('FEATURE_TEST_ENV_READER', 'off', async () => {
        const summary = await summarize(staffOf(owner), [input])
        assert.isTrue(summary.items[0].envWins)
        const evaluation = await features.evaluate(key)
        assert.equal(evaluation.source.kind, 'env')
      })
    } finally {
      remove()
    }
  })
})
