import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'
import { displaySettingsOf } from '#accounts/display_settings'
import { createSchool } from '#tests/helpers'
import { personSettingRows } from '#tests/settings'
import { createStaffWithRole, inertiaPage, memberUser, postForm, signIn } from '#tests/accounts'

/**
 * The *Pintasan keyboard* switch in Akun > Tampilan (UX-04, D-503):
 * its own small form posts `keyboard_shortcuts` alone to the same
 * route as *Animasi*; only the fields sent are saved.
 */
test.group('Palette | Pintasan keyboard switch', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))

  test('a school user turns the shortcuts off and on, keeping Animasi', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Pintas')
    const user = await memberUser(school, 'teacher')
    const session = await signIn(client, 'app', user.email)

    let { response, session: next } = await postForm(
      client,
      session,
      '/akun/tampilan',
      { motion: 'reduce' },
      '/akun'
    )
    ;({ response, session: next } = await postForm(
      client,
      next,
      '/akun/tampilan',
      { keyboard_shortcuts: '0' },
      '/akun'
    ))
    assert.equal(response.status(), 302)
    assert.equal(response.header('location'), '/akun')
    assert.deepEqual(await displaySettingsOf(user), {
      motion: 'reduce',
      keyboardShortcuts: false,
      sidebarCollapsed: false,
    })

    const page = await inertiaPage(client, next, '/akun')
    assert.deepEqual(page.inertiaProps.display, {
      motion: 'reduce',
      keyboardShortcuts: false,
      sidebarCollapsed: false,
    })
    assert.equal(page.body().flash?.success, 'Tampilan disimpan.')

    await postForm(client, next, '/akun/tampilan', { keyboard_shortcuts: 'true' }, '/akun')
    assert.deepEqual(await displaySettingsOf(user), {
      motion: 'reduce',
      keyboardShortcuts: true,
      sidebarCollapsed: false,
    })
    assert.lengthOf(await personSettingRows({ userId: user.id }, 'display.keyboard_shortcuts'), 1)
  })

  test('a form with neither switch, or a bad value, saves nothing', async ({ client, assert }) => {
    const school = await createSchool('SD Pintas')
    const user = await memberUser(school, 'teacher')
    const session = await signIn(client, 'app', user.email)

    await postForm(client, session, '/akun/tampilan', {}, '/akun')
    await postForm(client, session, '/akun/tampilan', { keyboard_shortcuts: 'kadang' }, '/akun')
    assert.lengthOf(await personSettingRows({ userId: user.id }), 0)
  })

  test('a staff member saves the switch on admin.', async ({ client, assert }) => {
    const staff = await createStaffWithRole('support')
    const session = await signIn(client, 'admin', staff.email)

    const { response, session: next } = await postForm(
      client,
      session,
      '/akun/tampilan',
      { keyboard_shortcuts: '0' },
      '/akun'
    )
    assert.equal(response.status(), 302)
    assert.deepEqual(await displaySettingsOf(staff), {
      motion: 'device',
      keyboardShortcuts: false,
      sidebarCollapsed: false,
    })
    const page = await inertiaPage(client, next, '/akun')
    assert.equal(page.inertiaProps.display.keyboardShortcuts, false)
  })
})
