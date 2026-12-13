import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'
import { displaySettingsOf } from '#accounts/display_settings'
import { createSchool, visit } from '#tests/helpers'
import { personSettingRows } from '#tests/settings'
import {
  cookieOf,
  createStaffWithRole,
  inertiaPage,
  memberUser,
  postForm,
  signIn,
} from '#tests/accounts'

/** The stored *Animasi* choice of a person. */
function motionOf(owner: Parameters<typeof displaySettingsOf>[0]) {
  return displaySettingsOf(owner).then((settings) => settings.motion)
}

/**
 * Akun > Tampilan (D-503): the *Animasi* switch is stored per person on
 * app. (school users) and admin. (staff), shared with every page as
 * `display`, and written on `<html data-motion>` before the first paint.
 */
test.group('Accounts | display settings (Animasi)', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))

  test('a school user starts on "Ikuti perangkat" and can save another choice', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Gerak')
    const user = await memberUser(school, 'teacher')
    const session = await signIn(client, 'app', user.email)

    const before = await inertiaPage(client, session, '/akun')
    before.assertStatus(200)
    assert.deepEqual(before.inertiaProps.display, {
      motion: 'device',
      keyboardShortcuts: true,
      sidebarCollapsed: false,
    })

    const { response, session: next } = await postForm(
      client,
      session,
      '/akun/tampilan',
      { motion: 'reduce' },
      '/akun'
    )
    assert.equal(response.status(), 302)
    assert.equal(response.header('location'), '/akun')

    const after = await inertiaPage(client, next, '/akun')
    assert.equal(after.inertiaProps.display.motion, 'reduce')
    assert.equal(after.body().flash?.success, 'Tampilan disimpan.')
    assert.deepEqual(await displaySettingsOf(user), {
      motion: 'reduce',
      keyboardShortcuts: true,
      sidebarCollapsed: false,
    })

    // Saving again changes the same row.
    await postForm(client, next, '/akun/tampilan', { motion: 'full' }, '/akun')
    assert.equal(await motionOf(user), 'full')
    assert.lengthOf(await personSettingRows({ userId: user.id }, 'display.motion'), 1)
  })

  test('the choice is on <html data-motion> in the first HTML of every page', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Gerak')
    const user = await memberUser(school, 'teacher')
    const session = await signIn(client, 'app', user.email)

    const plain = await visit(client, 'app', '/akun', cookieOf(session))
    assert.include(plain.text(), '<html lang="id" data-motion="device">')

    await postForm(client, session, '/akun/tampilan', { motion: 'full' }, '/akun')
    const page = await visit(client, 'app', '/akun', cookieOf(session))
    assert.include(page.text(), '<html lang="id" data-motion="full">')
    // The unsupported-browser notice ships hidden in the same HTML (web-baseline §6).
    assert.include(page.text(), 'id="browser-notice"')
  })

  test('an unknown choice is refused and nothing is stored', async ({ client, assert }) => {
    const school = await createSchool('SD Gerak')
    const user = await memberUser(school, 'teacher')
    const session = await signIn(client, 'app', user.email)

    const { response } = await postForm(
      client,
      session,
      '/akun/tampilan',
      { motion: 'fast' },
      '/akun'
    )
    assert.equal(response.status(), 302)
    assert.lengthOf(await personSettingRows({ userId: user.id }), 0)
    assert.equal(await motionOf(user), 'device')
  })

  test('guests cannot save and see the default', async ({ client, assert }) => {
    const page = await visit(client, 'app', '/masuk').withInertia()
    assert.deepEqual(page.inertiaProps.display, {
      motion: 'device',
      keyboardShortcuts: true,
      sidebarCollapsed: false,
    })
    assert.lengthOf(await personSettingRows({}), 0)
  })

  test('a staff member saves their own choice on admin., apart from school users', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Gerak')
    const user = await memberUser(school, 'teacher')
    const staff = await createStaffWithRole('support')
    const session = await signIn(client, 'admin', staff.email)

    const { response, session: next } = await postForm(
      client,
      session,
      '/akun/tampilan',
      { motion: 'reduce' },
      '/akun'
    )
    assert.equal(response.status(), 302)
    assert.equal(response.header('location'), '/akun')

    const page = await inertiaPage(client, next, '/akun')
    assert.equal(page.inertiaProps.display.motion, 'reduce')
    assert.equal(await motionOf(staff), 'reduce')
    // A school user with the same numeric id keeps the default.
    assert.equal(await motionOf(user), 'device')
  })
})
