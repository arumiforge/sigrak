import { test } from '@japa/runner'
import { configProvider } from '@adonisjs/core'
import app from '@adonisjs/core/services/app'
import testUtils from '@adonisjs/core/services/test_utils'
import type { ResolvedSessionConfig } from '@adonisjs/session/types'
import limiter from '@adonisjs/limiter/services/main'
import { errors as vineErrors } from '@vinejs/vine'
import { sessionConfigFor } from '#config/session'
import { settings } from '#configuration/settings'
import { supportSessionHours } from '#help/support_sessions'
import { smallCountLimit } from '#maps/small_counts'
import { allowForAddress } from '#publishing/contact'
import { allowlistMaxDays, allowlistMinPrefix } from '#staff/ip_allowlist'
import { twoFactorRequired } from '#staff/two_factor'
import { staffPasswordValidator } from '#staff/validators'
import { signUpValidator } from '#validators/accounts'
import { createStaff } from '#tests/helpers'
import { setGlobalSetting } from '#tests/settings'

/**
 * Readers of the schools_users entries (RS-73 part e): a changed value
 * is what the feature uses next.
 */

async function refused(validate: () => Promise<unknown>) {
  try {
    await validate()
    return null
  } catch (error) {
    if (error instanceof vineErrors.E_VALIDATION_ERROR) {
      return (error.messages as { rule: string }[]).map((message) => message.rule)
    }
    throw error
  }
}

test.group('Configuration | schools_users entries', (group) => {
  group.each.setup(async () => {
    settings.clearCache()
    await testUtils.db('owner').truncate()
    await limiter.clear(['memory'])
    return () => settings.clearCache()
  })

  test('password rules follow security.password.*', async ({ assert }) => {
    const signUp = (password: string) =>
      signUpValidator.validate({
        name: 'Rina Lestari',
        email: 'rina@contoh.id',
        password,
        password_confirmation: password,
      })
    const staff = (password: string) =>
      staffPasswordValidator.validate({ password, password_confirmation: password })

    // School accounts: no rule on letters and digits (D-612), common passwords refused.
    assert.isNull(await refused(() => signUp('rahasia12')))
    assert.isNull(await refused(() => signUp('rahasiaa')))
    assert.isNull(await refused(() => signUp('20251231')))
    assert.deepEqual(await refused(() => signUp('Bismillah')), ['common'])
    assert.deepEqual(await refused(() => signUp('12345678')), ['common'])

    await setGlobalSetting('security.password.min_length.user', 10)
    assert.deepEqual(await refused(() => signUp('rahasia12')), ['minLength'])
    assert.deepEqual(await refused(() => signUp('bismillah123')), ['common'])

    // Console accounts keep the letter-and-digit rule.
    assert.deepEqual(await refused(() => staff('rahasia1234')), ['minLength'])
    await setGlobalSetting('security.password.min_length.staff', 8)
    assert.isNull(await refused(() => staff('rahasia1234')))
    assert.deepEqual(await refused(() => staff('rahasiasaja')), ['regex'])
    assert.deepEqual(await refused(() => staff('Password1')), ['common'])
    await setGlobalSetting('security.password.require_letter_and_digit', false)
    assert.isNull(await refused(() => staff('rahasiasaja')))

    await setGlobalSetting('security.password.block_common', false)
    assert.isNull(await refused(() => signUp('bismillah123')))
    assert.isNull(await refused(() => staff('Password1')))
  })

  test('2FA is required for Pemilik and the roles of security.two_factor_roles', async ({
    assert,
  }) => {
    const support = await createStaff(['support'])
    const admin = await createStaff(['admin'])
    const owner = await createStaff(['owner'])
    assert.isFalse(await twoFactorRequired(support))
    assert.isTrue(await twoFactorRequired(admin))

    await setGlobalSetting('security.two_factor_roles', ['support'])
    assert.isTrue(await twoFactorRequired(support))
    assert.isFalse(await twoFactorRequired(admin))
    // Pemilik always, whatever the list says (D-568).
    await setGlobalSetting('security.two_factor_roles', [])
    assert.isTrue(await twoFactorRequired(owner))
  })

  test('the per-address contact limit and its window come from the setting', async ({ assert }) => {
    const first = await allowForAddress('rina@contoh.id')
    assert.deepEqual(first, { allowed: true, requests: 3, minutes: 60 })

    await setGlobalSetting('limits.contact_per_address', { requests: 1, window: 5 })
    const address = 'guru@contoh.id'
    const once = await allowForAddress(address)
    assert.isTrue(once.allowed)
    assert.deepEqual(await allowForAddress(address), { allowed: false, requests: 1, minutes: 5 })
  })

  test('staff access, help, maps and session values are read from the settings', async ({
    assert,
  }) => {
    assert.deepEqual(await allowlistMinPrefix(), { v4: 24, v6: 48 })
    assert.equal(await allowlistMaxDays(), 366)
    assert.equal(await supportSessionHours(), 2)
    assert.equal(await smallCountLimit(), 5)

    await setGlobalSetting('ip_allowlist.min_prefix', { v4: 28, v6: 56 })
    await setGlobalSetting('ip_allowlist.max_days', 90)
    await setGlobalSetting('support_session.duration_hours', 1)
    await setGlobalSetting('privacy.small_count_limit', 10)
    assert.deepEqual(await allowlistMinPrefix(), { v4: 28, v6: 56 })
    assert.equal(await allowlistMaxDays(), 90)
    assert.equal(await supportSessionHours(), 1)
    assert.equal(await smallCountLimit(), 10)

    // Session lifetimes are built from the minutes read at start.
    const ageOf = async (provider: ReturnType<typeof sessionConfigFor>) => {
      const resolved = await configProvider.resolve<ResolvedSessionConfig>(app, provider)
      return resolved?.age
    }
    assert.equal(await ageOf(sessionConfigFor('admin', 30)), '30m')
    assert.equal(await ageOf(sessionConfigFor('exam')), '180m')
    // D-612: school sessions end after 8 hours without activity.
    assert.equal(await ageOf(sessionConfigFor('app')), '480m')
  })
})
