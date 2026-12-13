import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'
import db from '@adonisjs/lucid/services/db'
import { interfaceSettingsFor, pageSizeFor } from '#configuration/shared/display'
import { settings } from '#configuration/settings'
import { siteProps } from '#publishing/site'
import { createSchool, createStaff } from '#tests/helpers'
import { setGlobalSetting } from '#tests/settings'
import { inertiaPage, memberUser, signIn } from '#tests/accounts'

/** A person's own row on the owner connection, past RLS; the cache emptied. */
async function writePersonal(key: string, owner: Record<string, number>, value: unknown) {
  await db
    .connection('owner')
    .table('setting_values')
    .insert({
      key,
      level: 'user',
      ...owner,
      value: JSON.stringify(value),
      created_at: new Date(),
      updated_at: new Date(),
    })
  settings.clearCache()
}

/**
 * Display, feedback, lists, brand and locale settings reach their
 * readers (RS-73 part e): the shared `preferences` prop, the console
 * page size and the public site's share image and year.
 */
test.group('Configuration | display and feedback settings', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))

  test('guests get the global values, people their own over the global ones', async ({
    assert,
  }) => {
    const guest = await interfaceSettingsFor(null)
    assert.deepEqual(guest.preferences, {
      theme: 'device',
      tableDensity: 'standard',
      shortcutSequenceSeconds: 1.2,
      toastSeconds: 6,
      undoSeconds: 8,
      bulkUndoSeconds: 10,
      visibleToasts: 3,
    })

    await setGlobalSetting('feedback.toast_seconds', 9)
    await setGlobalSetting('display.table_density', 'compact')
    const updated = await interfaceSettingsFor(null)
    assert.equal(updated.preferences.toastSeconds, 9)

    const school = await createSchool('SD Tampilan')
    const user = await memberUser(school, 'teacher')
    await writePersonal('display.theme', { user_id: user.id }, 'dark')
    await writePersonal('display.shortcut_sequence_seconds', { user_id: user.id }, 2.5)
    const own = await interfaceSettingsFor(user)
    assert.equal(own.preferences.theme, 'dark')
    assert.equal(own.preferences.shortcutSequenceSeconds, 2.5)
    assert.equal(own.preferences.toastSeconds, 9)
    assert.equal(own.preferences.tableDensity, 'compact')
    assert.equal(own.display.motion, 'device')
  })

  test('the signed-in person’s values arrive as the `preferences` prop', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Prop')
    const user = await memberUser(school, 'teacher')
    await writePersonal('feedback.undo_seconds', { user_id: user.id }, 15)
    const session = await signIn(client, 'app', user.email)
    const page = await inertiaPage(client, session, '/akun')
    page.assertStatus(200)
    assert.equal(page.inertiaProps.preferences.undoSeconds, 15)
    assert.equal(page.inertiaProps.preferences.visibleToasts, 3)
  })

  test('the page size is the person’s own, else the global value', async ({ assert }) => {
    const staff = await createStaff(['support'])
    assert.equal(await pageSizeFor(staff), 50)
    await setGlobalSetting('lists.page_size', 20)
    assert.equal(await pageSizeFor(staff), 20)
    assert.equal(await pageSizeFor(null), 20)
    await writePersonal('lists.page_size', { staff_user_id: staff.id }, 100)
    assert.equal(await pageSizeFor(staff), 100)
  })

  test('the public site takes its share image from the settings', async ({ assert }) => {
    const before = await siteProps()
    assert.equal(before.shareImage, '/og/sigrak.jpg')
    await setGlobalSetting('brand.share_image', '/og/bagikan-harga.jpg')
    const after = await siteProps()
    assert.equal(after.shareImage, '/og/bagikan-harga.jpg')
  })
})
