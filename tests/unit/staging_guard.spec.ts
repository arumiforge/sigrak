import { test } from '@japa/runner'
import { stagingSeedRefusal, validDemoPassword } from '#database/staging/guard'
import { isScaleName, SCALES } from '#database/staging/scales'
import { fakeNip, fakeNpsn } from '#database/staging/names'
import { Dice } from '#database/staging/random'

/**
 * The guard of `staging:seed` (D-497, RS-31): synthetic data never goes
 * into production, whatever combination of variables a server has.
 */
test.group('Staging seed | guard', () => {
  test('staging, development and test may seed', ({ assert }) => {
    assert.isNull(
      stagingSeedRefusal({ appEnv: 'staging', nodeEnv: 'production', appDomain: 'sigrak.web.id' })
    )
    assert.isNull(
      stagingSeedRefusal({ appEnv: null, nodeEnv: 'development', appDomain: 'sigrak.test' })
    )
    assert.isNull(stagingSeedRefusal({ nodeEnv: 'test', appDomain: 'sigrak.test' }))
    assert.isNull(stagingSeedRefusal({ appEnv: 'development', nodeEnv: 'development' }))
  })

  test('production is refused in every form', ({ assert }) => {
    // APP_ENV=production, even with a non-production NODE_ENV.
    assert.match(stagingSeedRefusal({ appEnv: 'production', nodeEnv: 'production' })!, /production/)
    assert.isString(stagingSeedRefusal({ appEnv: 'production', nodeEnv: 'development' }))
    assert.isString(stagingSeedRefusal({ appEnv: ' Production ', nodeEnv: 'test' }))
    // A production container without APP_ENV.
    assert.isString(stagingSeedRefusal({ appEnv: null, nodeEnv: 'production' }))
    assert.isString(stagingSeedRefusal({ appEnv: '', nodeEnv: 'production' }))
    // NODE_ENV=production with a local APP_ENV is not staging either.
    assert.isString(stagingSeedRefusal({ appEnv: 'development', nodeEnv: 'production' }))
    // The production domain, whatever the variables say.
    assert.isString(
      stagingSeedRefusal({ appEnv: 'staging', nodeEnv: 'production', appDomain: 'sigrak.com' })
    )
    assert.isString(
      stagingSeedRefusal({ appEnv: 'staging', nodeEnv: 'production', appDomain: 'app.sigrak.com' })
    )
    // Unknown environments.
    assert.isString(stagingSeedRefusal({ appEnv: 'prod', nodeEnv: 'production' }))
  })

  test('the demo password needs 12 characters with letters and numbers', ({ assert }) => {
    assert.isTrue(validDemoPassword('staging-uji-2026'))
    assert.isFalse(validDemoPassword('pendek1'))
    assert.isFalse(validDemoPassword('tanpaangkasamasekali'))
    assert.isFalse(validDemoPassword(undefined))
  })

  test('scales and fake identifiers', ({ assert }) => {
    assert.isTrue(isScaleName('medium'))
    assert.isFalse(isScaleName('huge'))
    assert.equal(SCALES.medium.schools, 60)
    const dice = new Dice(2026, 'uji')
    for (let n = 0; n < 50; n++) {
      const nip = fakeNip(dice)
      // Passes the profile rule, but the appointment month 00 cannot be real.
      assert.match(nip, /^[0-9]{18}$/)
      assert.equal(nip.slice(12, 14), '00')
    }
    assert.equal(fakeNpsn(12), '99000012')
  })

  test('the dice is deterministic per seed and stream', ({ assert }) => {
    const roll = (seed: number, stream: string) => {
      const dice = new Dice(seed, stream)
      return Array.from({ length: 5 }, () => dice.int(1, 1000))
    }
    assert.deepEqual(roll(1, 'a'), roll(1, 'a'))
    assert.notDeepEqual(roll(1, 'a'), roll(1, 'b'))
    assert.notDeepEqual(roll(1, 'a'), roll(2, 'a'))
  })
})
