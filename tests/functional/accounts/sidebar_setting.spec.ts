import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'
import { hosts } from '#config/hosts'
import { displaySettingsOf } from '#accounts/display_settings'
import { createSchool } from '#tests/helpers'
import { personSettingRows } from '#tests/settings'
import { createStaffWithRole, inertiaPage, memberUser, postForm, signIn } from '#tests/accounts'
import { postJson } from '#tests/publishing'

/** The stored sidebar choice of a person. */
function collapsedOf(owner: Parameters<typeof displaySettingsOf>[0]) {
  return displaySettingsOf(owner).then((settings) => settings.sidebarCollapsed)
}

/**
 * The collapsed sidebar of the app shell (UX-03, D-505): stored per
 * person on app. and admin., shared as `display.sidebarCollapsed`, and
 * saved apart from the *Animasi* switch so neither resets the other.
 */
test.group('Accounts | sidebar collapse', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))

  test('a school user starts expanded, collapses it, and the choice is shared', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Lipat')
    const user = await memberUser(school, 'teacher')
    const session = await signIn(client, 'app', user.email)

    const before = await inertiaPage(client, session, '/akun')
    assert.isFalse(before.inertiaProps.display.sidebarCollapsed)

    const response = await postJson(
      client,
      session,
      '/akun/tampilan/sidebar',
      { collapsed: true },
      '/akun'
    )
    // Back to the page the person was on (Inertia keeps them there).
    assert.equal(response.status(), 302)
    assert.notInclude(String(response.header('location')), '/akun/tampilan')
    assert.isTrue(await collapsedOf(user))

    const after = await inertiaPage(client, session, '/akun')
    assert.isTrue(after.inertiaProps.display.sidebarCollapsed)
    // No toast for this switch.
    assert.isUndefined(after.body().flash?.success)

    await postJson(client, session, '/akun/tampilan/sidebar', { collapsed: false }, '/akun')
    assert.isFalse(await collapsedOf(user))
    assert.lengthOf(await personSettingRows({ userId: user.id }, 'display.sidebar_collapsed'), 1)
  })

  test('saving Animasi keeps the sidebar choice, and the other way round', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Lipat')
    const user = await memberUser(school, 'teacher')
    const session = await signIn(client, 'app', user.email)

    await postJson(client, session, '/akun/tampilan/sidebar', { collapsed: true }, '/akun')
    await postForm(client, session, '/akun/tampilan', { motion: 'reduce' }, '/akun')
    assert.deepEqual(await displaySettingsOf(user), {
      motion: 'reduce',
      keyboardShortcuts: true,
      sidebarCollapsed: true,
    })

    await postJson(client, session, '/akun/tampilan/sidebar', { collapsed: false }, '/akun')
    assert.deepEqual(await displaySettingsOf(user), {
      motion: 'reduce',
      keyboardShortcuts: true,
      sidebarCollapsed: false,
    })
  })

  test('a value that is not a boolean is refused and nothing is stored', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Lipat')
    const user = await memberUser(school, 'teacher')
    const session = await signIn(client, 'app', user.email)

    for (const collapsed of ['mungkin', 7, null]) {
      const response = await postJson(
        client,
        session,
        '/akun/tampilan/sidebar',
        { collapsed },
        '/akun'
      )
      assert.oneOf(response.status(), [302, 422])
    }
    await postJson(client, session, '/akun/tampilan/sidebar', {}, '/akun')
    assert.lengthOf(await personSettingRows({ userId: user.id }), 0)
    assert.isFalse(await collapsedOf(user))
  })

  test('a staff member stores their own choice on admin.', async ({ client, assert }) => {
    const school = await createSchool('SD Lipat')
    const user = await memberUser(school, 'teacher')
    const staff = await createStaffWithRole('support')
    const session = await signIn(client, 'admin', staff.email)

    const response = await postJson(
      client,
      session,
      '/akun/tampilan/sidebar',
      { collapsed: true },
      '/akun'
    )
    assert.equal(response.status(), 302)
    const page = await inertiaPage(client, session, '/akun')
    assert.isTrue(page.inertiaProps.display.sidebarCollapsed)
    assert.isTrue(await collapsedOf(staff))
    // A school user with the same numeric id keeps the default.
    assert.isFalse(await collapsedOf(user))
  })

  test('guests cannot save', async ({ client, assert }) => {
    const response = await client
      .post('/akun/tampilan/sidebar')
      .header('host', hosts.app)
      .json({ collapsed: true })
      .redirects(0)
    assert.notEqual(response.status(), 200)
    assert.lengthOf(await personSettingRows({}), 0)
  })
})
