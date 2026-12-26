import { test } from '@japa/runner'
import router from '@adonisjs/core/services/router'
import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'
import { hosts } from '#config/hosts'
import { newToken } from '#accounts/tokens'
import { visit } from '#tests/helpers'
import { guest, postForm } from '#tests/accounts'

/**
 * Only sign-in, sign-up (or the early-access application, RS-32),
 * password reset, invitation acceptance and the sign-up confirmation
 * link work without a session (product concept, Access model; D-459,
 * D-469, D-498). Every other
 * route of app. and admin. sends a guest to /masuk. The list of routes
 * comes from the router, so a new route is checked without editing this
 * test.
 */
const PUBLIC_APP_PATTERNS = new Set([
  '/masuk',
  '/daftar',
  '/lupa-kata-sandi',
  '/kata-sandi-baru/:token',
  '/undangan/:token',
  '/konfirmasi-email/:token',
  // Early access (RS-32): the application's result page, the NPSN lookup and the special links.
  '/daftar/terkirim',
  '/daftar/npsn/:npsn',
  '/daftar/undangan/:token',
])

/**
 * app. JSON lookups without a session: a WhatsApp invitation link's
 * username check (D-688). An unknown token answers 404, never /masuk.
 */
const PUBLIC_APP_LOOKUPS = new Set(['/undangan/:token/nama-pengguna'])

/** admin. pages without a session: sign-in and a new staff member's set-password link (R2-01). */
const PUBLIC_ADMIN_PATTERNS = new Set(['/masuk', '/kata-sandi-baru/:token'])

const SAMPLE_PARAMS: Record<string, string> = {
  token: newToken().token,
  invitation: '0190a1b2-c3d4-7e5f-8a9b-0c1d2e3f4a5b',
  membership: '0190a1b2-c3d4-7e5f-8a9b-0c1d2e3f4a5b',
  generation: '0190a1b2-c3d4-7e5f-8a9b-0c1d2e3f4a5b',
  school: '1',
  user: '1',
  npsn: '20300001',
  review: '0190a1b2-c3d4-7e5f-8a9b-0c1d2e3f4a5b',
  package: '0190a1b2-c3d4-7e5f-8a9b-0c1d2e3f4a5b',
  notice: '0190a1b2-c3d4-7e5f-8a9b-0c1d2e3f4a5b',
  proposal: '0190a1b2-c3d4-7e5f-8a9b-0c1d2e3f4a5b',
  academicYear: '0190a1b2-c3d4-7e5f-8a9b-0c1d2e3f4a5b',
  class: '0190a1b2-c3d4-7e5f-8a9b-0c1d2e3f4a5b',
  student: '0190a1b2-c3d4-7e5f-8a9b-0c1d2e3f4a5b',
  movement: '0190a1b2-c3d4-7e5f-8a9b-0c1d2e3f4a5b',
  helpRequest: '0190a1b2-c3d4-7e5f-8a9b-0c1d2e3f4a5b',
  slot: '0190a1b2-c3d4-7e5f-8a9b-0c1d2e3f4a5b',
  draft: '0190a1b2-c3d4-7e5f-8a9b-0c1d2e3f4a5b',
  application: '0190a1b2-c3d4-7e5f-8a9b-0c1d2e3f4a5b',
  file: 'batas-jateng-2026-06-15-0123456789ab.pmtiles',
  // A message template key (RS-76 part a, D-585).
  key: 'email.password_reset',
  // A letterhead file's sha256 (RS-76 part b, D-586).
  sha256: 'a'.repeat(64),
  // An added school role's slug (RS-92 part b, D-690).
  peran: 'guru-piket',
}

function routesOf(domain: string) {
  const all = router.toJSON()
  return (all[domain] ?? []).filter((route) => !route.pattern.startsWith('/__transmit'))
}

function samplePath(pattern: string) {
  return pattern.replace(/:(\w+)/g, (_, name: string) => SAMPLE_PARAMS[name] ?? '1')
}

test.group('Accounts | what works without a session', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))

  test('on app., only sign-in, sign-up, reset, invitations and confirmation open for a guest', async ({
    client,
    assert,
  }) => {
    const gets = routesOf(hosts.app).filter((route) => route.methods.includes('GET'))
    assert.isAbove(gets.length, 8)

    for (const route of gets) {
      const response = await visit(client, 'app', samplePath(route.pattern))
      if (PUBLIC_APP_PATTERNS.has(route.pattern)) {
        assert.equal(response.status(), 200, `${route.pattern} should open for a guest`)
      } else if (PUBLIC_APP_LOOKUPS.has(route.pattern)) {
        assert.equal(response.status(), 404, `${route.pattern} should answer a guest`)
      } else {
        assert.equal(response.status(), 302, `${route.pattern} should need a session`)
        assert.equal(response.header('location'), '/masuk', route.pattern)
      }
    }
  })

  test('every app. form outside the public ones refuses a guest', async ({ client, assert }) => {
    const session = await guest(client)
    const posts = routesOf(hosts.app).filter(
      (route) =>
        route.methods.includes('POST') &&
        !PUBLIC_APP_PATTERNS.has(route.pattern) &&
        route.pattern !== '/masuk'
    )
    assert.isAbove(posts.length, 5)

    for (const route of posts) {
      const { response } = await postForm(client, session, samplePath(route.pattern), {}, '/masuk')
      assert.equal(response.status(), 302, route.pattern)
      assert.equal(response.header('location'), '/masuk', route.pattern)
    }
  })

  test('the whole staff console needs a staff session', async ({ client, assert }) => {
    const gets = routesOf(hosts.admin).filter(
      (route) => route.methods.includes('GET') && !PUBLIC_ADMIN_PATTERNS.has(route.pattern)
    )
    assert.isAbove(gets.length, 3)
    for (const route of gets) {
      const response = await visit(client, 'admin', samplePath(route.pattern))
      assert.equal(response.status(), 302, route.pattern)
      assert.equal(response.header('location'), '/masuk', route.pattern)
    }
  })
})
