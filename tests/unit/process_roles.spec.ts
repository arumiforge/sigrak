import { test } from '@japa/runner'
import { appVersion } from '#healthz/version'
import { roleServesHost } from '#middleware/role_hosts_middleware'

test.group('Process roles: release and hosts', () => {
  test('the release shows CalVer and the 12-character commit', ({ assert }) => {
    assert.deepEqual(
      appVersion({ version: '2027.1.0', revision: '4863AE85C89A30D77D18294902EF19388F35A63C' }),
      { version: '2027.1.0', revision: '4863ae85c89a' }
    )
    assert.deepEqual(appVersion({}), { version: 'dev', revision: 'unknown' })
    // Values in the wrong shape are never echoed.
    assert.deepEqual(appVersion({ version: '2027.13.0', revision: '<script>' }), {
      version: 'dev',
      revision: 'unknown',
    })
    assert.equal(appVersion({ version: ' 2026.11.12 ' }).version, '2026.11.12')
  })

  test('each HTTP role serves its own hosts', ({ assert }) => {
    assert.isTrue(roleServesHost(undefined, 'ujian.sigrak.test'))
    assert.isTrue(roleServesHost(undefined, 'app.sigrak.test'))
    assert.isTrue(roleServesHost('exam', 'UJIAN.sigrak.test'))
    assert.isFalse(roleServesHost('exam', 'app.sigrak.test'))
    assert.isFalse(roleServesHost('exam', 'sigrak.test'))
    assert.isTrue(roleServesHost('web', 'app.sigrak.test'))
    assert.isTrue(roleServesHost('web', 'admin.sigrak.test'))
    assert.isTrue(roleServesHost('web', 'sigrak.test'))
    assert.isFalse(roleServesHost('web', 'ujian.sigrak.test'))
  })
})
