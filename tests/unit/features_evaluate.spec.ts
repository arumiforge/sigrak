import { test } from '@japa/runner'
import {
  bucketOf,
  bucketSubject,
  evaluateFeature,
  NO_SUBJECT,
  type FeatureInput,
  type Subject,
  type TargetRow,
} from '#configuration/features/evaluate'
import { checkFeatures, featureRegistry } from '#configuration/features/registry'
import { FEATURE_ENTRIES, type FeatureEntry } from '#configuration/features/entries'

/**
 * §18 Switches (RS-74 part a, configuration-model §6.1, §6.2): each
 * step of the evaluator in order, Global off beating every target, the
 * plan cap, and the rollout bucket.
 */

const KEY = 'features.uji'

const SCHOOL: Subject = {
  ...NO_SUBJECT,
  schoolId: 12,
  userId: 5,
  levels: ['sd'],
  regions: { province: 1, regency: 2, district: 3 },
  plan: 'sekolah',
}

function row(kind: TargetRow['kind'], ref: string | null, state: 'on' | 'off', locked = false) {
  return { kind, ref, state, percent: null, locked } satisfies TargetRow
}

function rollout(percent: number): TargetRow {
  return { kind: 'rollout', ref: null, state: null, percent, locked: false }
}

function input(targets: TargetRow[], extra: Partial<FeatureInput> = {}): FeatureInput {
  return { key: KEY, defaultValue: false, addOn: null, targets, ...extra }
}

/** The school's whole stack, every step saying on; a test flips the step it checks. */
const ALL_ON: TargetRow[] = [
  row('global', null, 'on'),
  row('region', '1', 'on'),
  row('region', '2', 'on'),
  row('region', '3', 'on'),
  row('school', '12', 'on'),
  row('level', 'sd', 'on'),
  row('plan', 'sekolah', 'on'),
  rollout(100),
]

test.group('Features | evaluator steps in order (§6.1)', () => {
  test('1. env wins both ways and stops every target', ({ assert }) => {
    const off = evaluateFeature(input(ALL_ON, { env: { name: 'UJI', value: false } }), SCHOOL)
    assert.deepEqual(off, { enabled: false, source: { kind: 'env', name: 'UJI' }, capped: false })
    const on = evaluateFeature(
      input([row('global', null, 'off')], { env: { name: 'UJI', value: true } }),
      SCHOOL
    )
    assert.isTrue(on.enabled)
    const hardOff = evaluateFeature(input(ALL_ON, { envOff: { name: 'UJI_OFF' } }), SCHOOL)
    assert.isFalse(hardOff.enabled)
    assert.equal(hardOff.source.kind, 'env')
  })

  test('2. Global off beats every target, locked or not', ({ assert }) => {
    const targets = ALL_ON.filter((target) => target.kind !== 'global').map((target) => ({
      ...target,
      locked: target.kind === 'region',
    }))
    const result = evaluateFeature(input([row('global', null, 'off'), ...targets]), SCHOOL)
    assert.deepEqual(result, { enabled: false, source: { kind: 'global_off' }, capped: false })
    // Also with nobody (a public page).
    assert.isFalse(
      evaluateFeature(input([row('global', null, 'off')], { defaultValue: true })).enabled
    )
  })

  test('2. a locked Global on stops the targets below', ({ assert }) => {
    const below = [row('school', '12', 'off'), row('region', '3', 'off', true)]
    const result = evaluateFeature(input([row('global', null, 'on', true), ...below]), SCHOOL)
    assert.deepEqual(result.source, { kind: 'global_locked' })
    assert.isTrue(result.enabled)
  })

  test('3. a locked region beats the school and the regions below; the top lock first', ({
    assert,
  }) => {
    const locked = evaluateFeature(
      input([row('region', '2', 'off', true), row('school', '12', 'on'), row('region', '3', 'on')]),
      SCHOOL
    )
    assert.deepEqual(locked.source, { kind: 'region_locked', level: 'regency', regionId: 2 })
    assert.isFalse(locked.enabled)
    const top = evaluateFeature(
      input([row('region', '1', 'on', true), row('region', '2', 'off', true)]),
      SCHOOL
    )
    assert.deepEqual(top.source, { kind: 'region_locked', level: 'province', regionId: 1 })
    assert.isTrue(top.enabled)
  })

  test('4. the school beats the regions, level, plan and rollout', ({ assert }) => {
    const targets = ALL_ON.map((target) =>
      target.kind === 'school' ? row('school', '12', 'off') : target
    )
    const result = evaluateFeature(input(targets), SCHOOL)
    assert.deepEqual(result.source, { kind: 'school' })
    assert.isFalse(result.enabled)
    // Another school's target says nothing here.
    const other = evaluateFeature(input([row('school', '13', 'on')]), SCHOOL)
    assert.deepEqual(other.source, { kind: 'default' })
  })

  test('5. the nearest region decides: district, then regency, then province', ({ assert }) => {
    const all = [row('region', '1', 'on'), row('region', '2', 'off'), row('region', '3', 'on')]
    assert.deepEqual(evaluateFeature(input(all), SCHOOL).source, {
      kind: 'region',
      level: 'district',
      regionId: 3,
    })
    const regency = evaluateFeature(input(all.slice(0, 2)), SCHOOL)
    assert.deepEqual(regency.source, { kind: 'region', level: 'regency', regionId: 2 })
    assert.isFalse(regency.enabled)
    const province = evaluateFeature(
      input([row('region', '1', 'on'), row('level', 'sd', 'off')]),
      SCHOOL
    )
    assert.deepEqual(province.source, { kind: 'region', level: 'province', regionId: 1 })
    // A region off the school's chain says nothing.
    assert.deepEqual(evaluateFeature(input([row('region', '99', 'on')]), SCHOOL).source, {
      kind: 'default',
    })
  })

  test('6. the level beats plan and rollout; with several levels an off wins (D-576)', ({
    assert,
  }) => {
    const result = evaluateFeature(
      input([row('level', 'sd', 'off'), row('plan', 'sekolah', 'on'), rollout(100)]),
      SCHOOL
    )
    assert.deepEqual(result.source, { kind: 'level', level: 'sd' })
    assert.isFalse(result.enabled)
    const both = { ...SCHOOL, levels: ['sd', 'mi'] }
    const mixed = evaluateFeature(
      input([row('level', 'sd', 'on'), row('level', 'mi', 'off')]),
      both
    )
    assert.deepEqual(mixed, {
      enabled: false,
      source: { kind: 'level', level: 'mi' },
      capped: false,
    })
    assert.isTrue(evaluateFeature(input([row('level', 'mi', 'on')]), both).enabled)
  })

  test('7. a known plan beats rollout; an unknown plan leaves plan targets out', ({ assert }) => {
    const targets = [row('plan', 'sekolah', 'off'), rollout(100)]
    const result = evaluateFeature(input(targets), SCHOOL)
    assert.deepEqual(result.source, { kind: 'plan', plan: 'sekolah' })
    assert.isFalse(result.enabled)
    const unknown = evaluateFeature(input(targets), { ...SCHOOL, plan: null })
    assert.equal(unknown.source.kind, 'rollout')
  })

  test('8. rollout beats an unlocked Global on; skipped without a subject', ({ assert }) => {
    const zero = evaluateFeature(input([row('global', null, 'on'), rollout(0)]), SCHOOL)
    assert.equal(zero.source.kind, 'rollout')
    assert.isFalse(zero.enabled)
    const full = evaluateFeature(input([rollout(100)]), SCHOOL)
    assert.isTrue(full.enabled)
    const publicPage = evaluateFeature(input([row('global', null, 'on'), rollout(0)]))
    assert.deepEqual(publicPage.source, { kind: 'global' })
    assert.isTrue(publicPage.enabled)
  })

  test('9. Global on, else the code default', ({ assert }) => {
    assert.deepEqual(evaluateFeature(input([row('global', null, 'on')]), SCHOOL), {
      enabled: true,
      source: { kind: 'global' },
      capped: false,
    })
    assert.deepEqual(evaluateFeature(input([], { defaultValue: true }), SCHOOL), {
      enabled: true,
      source: { kind: 'default' },
      capped: false,
    })
  })
})

test.group('Features | plan cap', () => {
  test('a target cannot enable an add-on the subject does not hold', ({ assert }) => {
    const subject = { ...SCHOOL, addOns: ['ai_assistant'] }
    const capped = evaluateFeature(input(ALL_ON, { addOn: 'other_add_on' }), subject)
    assert.isFalse(capped.enabled)
    assert.isTrue(capped.capped)
    assert.deepEqual(capped.source, { kind: 'school' })
    const held = evaluateFeature(input(ALL_ON, { addOn: 'ai_assistant' }), subject)
    assert.isTrue(held.enabled)
    // A core feature, and every add-on until R5 (D-576).
    assert.isTrue(evaluateFeature(input(ALL_ON), subject).enabled)
    assert.isTrue(evaluateFeature(input(ALL_ON, { addOn: 'other_add_on' }), SCHOOL).enabled)
    // An off stays off and is not reported as capped.
    const off = evaluateFeature(input([row('school', '12', 'off')], { addOn: 'x' }), subject)
    assert.deepEqual([off.enabled, off.capped], [false, false])
  })
})

test.group('Features | rollout bucket (§6.2)', () => {
  test('the bucket is the first four bytes of sha256 mod 100, per school or person', ({
    assert,
  }) => {
    assert.equal(bucketSubject({ schoolId: 12, userId: 5 }), 'school:12')
    assert.equal(bucketSubject({ schoolId: null, userId: 5 }), 'user:5')
    assert.isNull(bucketSubject({ schoolId: null, userId: null }))
    const bucket = bucketOf(KEY, 'school:12')
    assert.isAtLeast(bucket, 0)
    assert.isBelow(bucket, 100)
    assert.equal(bucketOf(KEY, 'school:12'), bucket, 'stable')
    // A teacher without a school is bucketed on the person.
    const teacher = { ...NO_SUBJECT, userId: 5 }
    const result = evaluateFeature(input([rollout(50)]), teacher)
    assert.deepEqual(result.source, {
      kind: 'rollout',
      percent: 50,
      bucket: bucketOf(KEY, 'user:5'),
    })
  })

  test('raising the percent never turns a school off (monotonic)', ({ assert }) => {
    for (let school = 1; school <= 200; school++) {
      const subject = { ...NO_SUBJECT, schoolId: school }
      let wasOn = false
      for (let percent = 0; percent <= 100; percent += 5) {
        const on = evaluateFeature(input([rollout(percent)]), subject).enabled
        assert.isFalse(wasOn && !on, `school ${school} turned off at ${percent}%`)
        wasOn = on
      }
      assert.isTrue(wasOn, '100% reaches every school')
    }
    const reached = Array.from({ length: 1000 }, (_, index) => index + 1).filter(
      (school) => evaluateFeature(input([rollout(30)]), { ...NO_SUBJECT, schoolId: school }).enabled
    ).length
    assert.isAbove(reached, 220)
    assert.isBelow(reached, 380)
  })
})

test.group('Features | registry', () => {
  test('the shipped entries pass the boot check, Global targets included', ({ assert }) => {
    assert.doesNotThrow(() => checkFeatures(FEATURE_ENTRIES))
    for (const key of [
      'features.early_access',
      'features.self_sign_up',
      'features.help_requests',
      'features.map_trial',
    ]) {
      assert.isTrue(featureRegistry.has(key), key)
    }
  })

  test('a bad entry is refused at boot', ({ assert }) => {
    const base: FeatureEntry = {
      key: 'features.baik',
      group: 'system',
      default: true,
      targets: ['global'],
    }
    assert.throws(() => checkFeatures([{ ...base, key: 'Fitur Uji' }]))
    assert.throws(() => checkFeatures([base, base]))
    assert.throws(() => checkFeatures([{ ...base, targets: ['school'] }]))
    assert.throws(() => checkFeatures([{ ...base, key: 'features.plan_mapping' }]))
    assert.throws(() => checkFeatures([{ ...base, addOn: 'tidak_ada' as never }]))
  })
})
