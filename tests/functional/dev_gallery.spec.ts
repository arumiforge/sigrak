import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'
import { createSchool, visit } from '#tests/helpers'
import { inertiaPage, signInMember } from '#tests/accounts'

/**
 * The components gallery (UX-02, start/routes/dev.ts): only outside
 * production, only for signed-in school users, with its own copy.
 */
test.group('Dev | components gallery', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))

  test('a signed-in school user sees the gallery with its copy', async ({ client, assert }) => {
    const school = await createSchool('SD Galeri')
    const session = await signInMember(client, school, 'teacher')

    const page = await inertiaPage(client, session, '/komponen')
    page.assertStatus(200)
    assert.equal(page.body().component, 'dev/components')
    assert.equal(page.inertiaProps.messages['dev_gallery.title'], 'Galeri komponen')
    assert.equal(page.inertiaProps.messages['common.components.autosave.saving'], 'Menyimpan…')
  })

  test('guests are sent to sign in', async ({ client, assert }) => {
    const response = await visit(client, 'app', '/komponen')
    assert.equal(response.status(), 302)
    assert.include(response.header('location'), '/masuk')
  })
})
