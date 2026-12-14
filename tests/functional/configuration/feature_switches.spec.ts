import { test } from '@japa/runner'
import type { Group } from '@japa/runner/core'
import testUtils from '@adonisjs/core/services/test_utils'
import db from '@adonisjs/lucid/services/db'
import {
  ChangeRefusedException,
  applyFromServer,
  applyScheduledChanges,
  consoleRequests,
  decideAsOwner,
  propose,
  summarize,
  type FeatureChangeInput,
  type FeatureTarget,
  type Proposer,
} from '#configuration/changes'
import { consoleHistory, restoreInputs } from '#configuration/history'
import { features } from '#configuration/features/service'
import type StaffUser from '#models/staff_user'
import { createStaff, currentCode, testRegions } from '#tests/helpers'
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
    assert.equal(
      await refusal(propose(staffOf(owner), [turn(global, true)], { code: currentCode(owner) })),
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
    assert.equal(decided.status, 'stale')
    assert.equal(
      await refusal(propose(staffOf(admin), [turn(global, true, { baseVersion: 1 })])),
      'changed_meanwhile'
    )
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
