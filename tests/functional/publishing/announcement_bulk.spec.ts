import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'
import Announcement from '#models/announcement'
import StaffActivityLog from '#models/staff_activity_log'
import { signIn } from '#tests/accounts'
import { createStaff } from '#tests/helpers'
import { createAnnouncement, postJson, twoRegencies } from '#tests/publishing'

/**
 * "Hapus draf" on the console Kabar list (UX-05 bulk action): all or
 * nothing, drafts only, only Kabar the staff member may hold. A refusal
 * comes back to /kabar as an error on `ids` (the table shows it while
 * the hidden rows return).
 */
test.group('Kabar | hapus draf terpilih', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))
  group.each.timeout(60_000)

  test('selected drafts are deleted together and logged', async ({ client, assert }) => {
    const support = await createStaff(['support'])
    const first = await createAnnouncement('Draf satu', { status: 'draft' })
    const second = await createAnnouncement('Draf dua', { status: 'draft' })
    const kept = await createAnnouncement('Draf lain', { status: 'draft' })
    const session = await signIn(client, 'admin', support.email)

    const response = await postJson(client, session, '/kabar/hapus-draf', {
      ids: [first.id, second.id, second.id],
    })
    response.assertStatus(302)
    assert.equal(response.header('location'), '/kabar')
    assert.isNull(await Announcement.find(first.id))
    assert.isNull(await Announcement.find(second.id))
    assert.exists(await Announcement.find(kept.id))
    const logs = await StaffActivityLog.query().where('action', 'announcement.deleted')
    assert.lengthOf(logs, 2)
  })

  test('a published Kabar, an unknown id or one outside the area refuses the whole batch', async ({
    client,
    assert,
  }) => {
    const places = await twoRegencies()
    const marketing = await createStaff(['marketing'], { regionIds: [places.regency.id] })
    const mine = await createAnnouncement('Draf di wilayah', {
      status: 'draft',
      targetRegionIds: [places.regency.id],
    })
    const published = await createAnnouncement('Sudah terbit', {
      targetRegionIds: [places.regency.id],
    })
    const elsewhere = await createAnnouncement('Draf wilayah lain', {
      status: 'draft',
      targetRegionIds: [places.otherRegency.id],
    })
    const session = await signIn(client, 'admin', marketing.email)

    for (const ids of [
      [mine.id, published.id],
      [mine.id, 999_999],
      [mine.id, elsewhere.id],
    ]) {
      const response = await postJson(client, session, '/kabar/hapus-draf', { ids })
      response.assertStatus(302)
      assert.equal(response.header('location'), '/kabar')
      assert.exists(await Announcement.find(mine.id), `kept after ${ids.join(',')}`)
    }
    assert.exists(await Announcement.find(published.id))
    assert.exists(await Announcement.find(elsewhere.id))
    assert.lengthOf(await StaffActivityLog.query().where('action', 'announcement.deleted'), 0)

    // Bad input is refused before anything is looked up.
    for (const body of [{ ids: [] }, { ids: ['x'] }, {}]) {
      const response = await postJson(client, session, '/kabar/hapus-draf', body)
      response.assertStatus(302)
      assert.exists(await Announcement.find(mine.id))
    }
  })

  test('staff who may not write Kabar cannot use it', async ({ client, assert }) => {
    const engineer = await createStaff(['engineer'])
    const draft = await createAnnouncement('Draf', { status: 'draft' })
    const session = await signIn(client, 'admin', engineer.email)
    const response = await postJson(client, session, '/kabar/hapus-draf', { ids: [draft.id] })
    assert.oneOf(response.status(), [302, 403, 404])
    assert.exists(await Announcement.find(draft.id))
  })
})
