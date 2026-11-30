import { test } from '@japa/runner'
import { readFileSync } from 'node:fs'
import app from '@adonisjs/core/services/app'
import { MOTION_MODES as SERVER_MODES } from '#accounts/display_settings'

type MotionMode = 'device' | 'reduce' | 'full'

/**
 * inertia/ is a separate composite TypeScript project, so the backend
 * typecheck cannot import its source statically; load it at run time.
 */
const modulePath = '../../inertia/lib/motion.ts'
const motion = (await import(modulePath)) as {
  MOTION_MODES: readonly MotionMode[]
  isMotionMode: (value: unknown) => boolean
  asMotionMode: (value: unknown) => MotionMode
  reducedMotionFor: (mode: MotionMode) => 'user' | 'always' | 'never'
  isMotionReduced: (mode: MotionMode, deviceAsksLess: boolean) => boolean
  staggerDelay: (index: number) => number
  sharedElementName: (kind: string, id: string | number) => string
  duration: Record<string, number>
  STAGGER: number
  STAGGER_LIMIT: number
}

test.group('Motion | the Animasi switch (D-503)', () => {
  test('each choice maps to its MotionConfig reducedMotion', ({ assert }) => {
    assert.equal(motion.reducedMotionFor('device'), 'user')
    assert.equal(motion.reducedMotionFor('reduce'), 'always')
    assert.equal(motion.reducedMotionFor('full'), 'never')
  })

  test('"Ikuti perangkat" follows the device; the other two ignore it', ({ assert }) => {
    assert.isTrue(motion.isMotionReduced('device', true))
    assert.isFalse(motion.isMotionReduced('device', false))
    assert.isTrue(motion.isMotionReduced('reduce', false))
    assert.isTrue(motion.isMotionReduced('reduce', true))
    assert.isFalse(motion.isMotionReduced('full', true))
    assert.isFalse(motion.isMotionReduced('full', false))
  })

  test('unknown values follow the device', ({ assert }) => {
    assert.equal(motion.asMotionMode('reduce'), 'reduce')
    assert.equal(motion.asMotionMode(undefined), 'device')
    assert.equal(motion.asMotionMode('fast'), 'device')
    assert.isFalse(motion.isMotionMode(1))
  })

  test('the browser and the server know the same choices', ({ assert }) => {
    assert.deepEqual([...motion.MOTION_MODES], [...SERVER_MODES])
  })
})

test.group('Motion | tokens', () => {
  test('durations match the design system and tokens.css', ({ assert }) => {
    assert.deepEqual(motion.duration, {
      instant: 0.1,
      fast: 0.16,
      base: 0.24,
      slow: 0.36,
      slower: 0.6,
      count: 0.9,
    })
    const css = readFileSync(app.makePath('inertia/css/tokens.css'), 'utf8')
    for (const [name, seconds] of Object.entries(motion.duration)) {
      const match = css.match(new RegExp(`--duration-${name}:\\s*(\\d+)ms`))
      assert.equal(Number(match?.[1]) / 1000, seconds, `--duration-${name}`)
    }
    const stagger = css.match(/--stagger:\s*(\d+)ms/)
    assert.equal(Number(stagger?.[1]) / 1000, motion.STAGGER)
  })

  test('the stagger stops growing after 8 items', ({ assert }) => {
    assert.equal(motion.staggerDelay(0), 0)
    assert.closeTo(motion.staggerDelay(3), 0.12, 1e-9)
    assert.closeTo(motion.staggerDelay(8), motion.STAGGER * motion.STAGGER_LIMIT, 1e-9)
    assert.equal(motion.staggerDelay(40), motion.staggerDelay(8))
    assert.equal(motion.staggerDelay(-2), 0)
  })

  test('shared element names are valid view-transition names', ({ assert }) => {
    assert.equal(motion.sharedElementName('school-name', 12), 'school-name-12')
    assert.equal(motion.sharedElementName('doc', 'a1b2/c3 d'), 'doc-a1b2-c3-d')
  })
})
