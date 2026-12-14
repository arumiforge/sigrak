import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'
import db from '@adonisjs/lucid/services/db'
import { ChangeRefusedException, summarize } from '#configuration/changes'
import { registry } from '#configuration/registry'
import { settings } from '#configuration/settings'
import { defaultOf } from '#configuration/types'
import { cookieOf, memberUser, signIn } from '#tests/accounts'
import { createSchool, createStaff, visit } from '#tests/helpers'
import { setGlobalSetting } from '#tests/settings'

/**
 * The theme in the page (D-574, D-575): the server template writes the
 * `theme.tokens` values that differ from the default into one nonce'd
 * `<style>` block and sets the person's light or dark class on
 * `<html>`, so the first paint has the right colours. A hostile radius
 * is refused when proposed and never reaches the page.
 */

const HOSTILE_RADIUS = '1rem}</style><script>alert(1)</script>'

function tokensWith(change: (tokens: any) => void) {
  const tokens = structuredClone(defaultOf(registry.get('theme.tokens'))) as any
  change(tokens)
  return tokens
}

async function signInPage(client: any) {
  const page = await visit(client, 'app', '/masuk')
  return { html: page.text(), csp: page.header('content-security-policy') ?? '' }
}

/** The opening `<html …>` tag of a page. */
const htmlTag = (html: string) => /<html[^>]*>/.exec(html)?.[0] ?? ''

test.group('Configuration | theme in the page', (group) => {
  group.each.setup(() => {
    settings.clearCache()
    return testUtils.db('owner').truncate()
  })
  group.each.setup(() => limiter.clear(['memory']))

  test('the default theme adds no style block', async ({ client, assert }) => {
    const { html } = await signInPage(client)
    assert.include(html, '<html')
    assert.notInclude(html, 'html:root{')
    assert.notMatch(html, /<style nonce=/)
    assert.notMatch(htmlTag(html), /class=/)
  })

  test('a changed primary colour is in the page, in a style block with the CSP nonce', async ({
    client,
    assert,
  }) => {
    await setGlobalSetting(
      'theme.tokens',
      tokensWith((tokens) => (tokens.light.primary = '#1F4E79'))
    )
    const { html, csp } = await signInPage(client)
    const block = /<style nonce="([^"]+)">([^<]*)<\/style>/.exec(html)
    assert.exists(block)
    assert.equal(block![2], 'html:root{--primary:#1f4e79;--sidebar-primary:#1f4e79}')
    assert.include(csp, `'nonce-${block![1]}'`)
  })

  test('a hostile radius is refused when proposed and never reaches the page', async ({
    client,
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    let reason: string | null = null
    try {
      await summarize({ kind: 'staff', staff: owner }, [
        {
          key: 'theme.tokens',
          target: { level: 'global' },
          value: tokensWith((tokens) => (tokens.radius = HOSTILE_RADIUS)),
        },
      ])
    } catch (error) {
      reason = error instanceof ChangeRefusedException ? error.reason : String(error)
    }
    assert.equal(reason, 'invalid_value')

    // Even written past the change flow, the page leaves it out.
    await setGlobalSetting(
      'theme.tokens',
      tokensWith((tokens) => {
        tokens.radius = HOSTILE_RADIUS
        tokens.dark.ring = '#12345"'
      })
    )
    const { html } = await signInPage(client)
    assert.notInclude(html, 'alert(1)')
    assert.notInclude(html, 'html:root{')
    const stored = await db
      .connection('owner')
      .from('setting_values')
      .where('key', 'theme.tokens')
      .firstOrFail()
    assert.equal(stored.value.radius, HOSTILE_RADIUS, 'the test did store it')
  })

  test('a person who chose dark gets the dark class on <html>', async ({ client, assert }) => {
    const school = await createSchool('SD Tema')
    const user = await memberUser(school, 'teacher')
    await db
      .connection('owner')
      .table('setting_values')
      .insert({
        key: 'display.theme',
        level: 'user',
        user_id: user.id,
        value: JSON.stringify('dark'),
        created_at: new Date(),
        updated_at: new Date(),
      })
    settings.clearCache()
    const session = await signIn(client, 'app', user.email)
    const page = await visit(client, 'app', '/akun', cookieOf(session))
    assert.equal(page.status(), 200)
    assert.include(htmlTag(page.text()), 'class="dark"')

    const { html } = await signInPage(client)
    assert.notMatch(htmlTag(html), /class=/, 'guests follow the device')
  })
})
