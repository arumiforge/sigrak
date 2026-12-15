import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'
import db from '@adonisjs/lucid/services/db'
import env from '#start/env'
import { hosts } from '#config/hosts'
import { sessionCookieNames } from '#config/session'
import { CONSOLE_SECTION_DEFAULTS } from '#configuration/registry/appearance'
import { createSchool, createStaff, enrolTwoFactor, visit } from '#tests/helpers'
import {
  cookieOf,
  createStaffWithRole,
  inertiaPage,
  memberUser,
  signIn,
  type Session,
} from '#tests/accounts'
import { setGlobalSetting } from '#tests/settings'
import type { ApiClient } from '@japa/api-client'

/** PUT /akun/favorit-konsol as JSON with the session's CSRF token. */
async function putFavorites(client: ApiClient, session: Session, body: unknown) {
  const page = await visit(client, session.area, '/akun', cookieOf(session))
  const csrfToken = page.cookie('XSRF-TOKEN')?.value as string
  const sessionId =
    (page.cookie(sessionCookieNames[session.area])?.value as string) ?? session.sessionId
  return client
    .put('/akun/favorit-konsol')
    .header('host', hosts[session.area])
    .header('x-csrf-token', csrfToken)
    .header('accept', 'application/json')
    .withCookie(sessionCookieNames[session.area], sessionId)
    .json(body as Record<string, unknown>)
    .redirects(0)
}

/** The stored pins of a staff member (owner connection, past RLS). */
async function storedPins(staffId: number) {
  const row = await db
    .connection('owner')
    .from('setting_values')
    .where({ key: 'display.console_favorites', level: 'user', staff_user_id: staffId })
    .first()
  return row?.value as string[] | undefined
}

/** A console request waiting for Pemilik, proposed by `staffId` (owner connection). */
async function waitingRequest(staffId: number, status = 'pending_owner') {
  await db.connection('owner').table('setting_change_requests').insert({
    status,
    origin: 'console',
    proposed_by_staff_id: staffId,
    created_at: new Date(),
    updated_at: new Date(),
  })
}

async function ownerSession(client: ApiClient) {
  const owner = await createStaff(['owner'])
  await enrolTwoFactor(owner)
  return { owner, session: await signIn(client, 'admin', owner.email) }
}

test.group('Console shell props and favourites (RS-77 part a)', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))

  test('a staff member saves the ordered list; unknown and not-permitted keys drop', async ({
    client,
    assert,
  }) => {
    // Bantuan staff: help requests, no settings.
    const staff = await createStaffWithRole('support')
    const session = await signIn(client, 'admin', staff.email)

    const before = await inertiaPage(client, session, '/')
    assert.deepEqual(before.inertiaProps.consoleFavorites, [])

    const response = await putFavorites(client, session, {
      keys: ['help_requests', 'tidak_ada', 'settings', 'help_requests', 'approvals', 'schools'],
    })
    assert.equal(response.status(), 204)
    assert.deepEqual(await storedPins(staff.id), ['help_requests', 'schools'])

    const after = await inertiaPage(client, session, '/')
    assert.deepEqual(after.inertiaProps.consoleFavorites, ['help_requests', 'schools'])

    // The whole list each time: a new order replaces the old one.
    await putFavorites(client, session, { keys: ['schools', 'help_requests'] })
    assert.deepEqual(await storedPins(staff.id), ['schools', 'help_requests'])
    await putFavorites(client, session, { keys: [] })
    assert.deepEqual(await storedPins(staff.id), [])
  })

  test('at most 12 pins are kept', async ({ client, assert }) => {
    const { owner, session } = await ownerSession(client)
    const keys = Object.values(CONSOLE_SECTION_DEFAULTS).flat()
    assert.isAbove(keys.length, 12)
    const response = await putFavorites(client, session, { keys })
    assert.equal(response.status(), 204)
    assert.deepEqual(await storedPins(owner.id), keys.slice(0, 12))
  })

  test('a body without a list is refused with 422 and nothing is stored', async ({
    client,
    assert,
  }) => {
    const staff = await createStaffWithRole('support')
    const session = await signIn(client, 'admin', staff.email)
    for (const body of [{}, { keys: 'schools' }, { keys: { a: 'schools' } }, { keys: null }]) {
      const response = await putFavorites(client, session, body)
      assert.equal(response.status(), 422, JSON.stringify(body))
      assert.property(response.body(), 'errors')
    }
    assert.isUndefined(await storedPins(staff.id))
  })

  test('only a signed-in staff member saves, on admin. only', async ({ client, assert }) => {
    const guestResponse = await client
      .put('/akun/favorit-konsol')
      .header('host', hosts.admin)
      .json({ keys: ['schools'] })
      .redirects(0)
    assert.notEqual(guestResponse.status(), 204)

    const school = await createSchool('SD Favorit')
    const user = await memberUser(school, 'operator')
    const appSession = await signIn(client, 'app', user.email)
    const appResponse = await putFavorites(client, appSession, { keys: ['schools'] })
    assert.equal(appResponse.status(), 404)

    const rows = await db
      .connection('owner')
      .from('setting_values')
      .where('key', 'display.console_favorites')
    assert.lengthOf(rows, 0)
  })

  test('a pin for a page the staff member may no longer open is not shared', async ({
    client,
    assert,
  }) => {
    const staff = await createStaffWithRole('support')
    await db
      .connection('owner')
      .table('setting_values')
      .insert({
        key: 'display.console_favorites',
        level: 'user',
        staff_user_id: staff.id,
        value: JSON.stringify(['settings', 'help_requests']),
        created_at: new Date(),
        updated_at: new Date(),
      })
    const session = await signIn(client, 'admin', staff.email)
    const page = await inertiaPage(client, session, '/')
    assert.deepEqual(page.inertiaProps.consoleFavorites, ['help_requests'])
  })

  test('Pemilik counts every waiting console request; others their own', async ({
    client,
    assert,
  }) => {
    const { owner, session: ownerSide } = await ownerSession(client)
    const admin = await createStaffWithRole('admin')
    await enrolTwoFactor(admin)
    const support = await createStaffWithRole('support')

    await waitingRequest(admin.id)
    await waitingRequest(admin.id)
    await waitingRequest(support.id)
    await waitingRequest(owner.id, 'approved')
    await waitingRequest(admin.id, 'scheduled')

    const ownerPage = await inertiaPage(client, ownerSide, '/')
    assert.equal(ownerPage.inertiaProps.approvalCount, 3)

    const adminPage = await inertiaPage(client, await signIn(client, 'admin', admin.email), '/')
    assert.equal(adminPage.inertiaProps.approvalCount, 2)

    const supportPage = await inertiaPage(client, await signIn(client, 'admin', support.email), '/')
    assert.equal(supportPage.inertiaProps.approvalCount, 1)
  })

  test('the app. shares no console favourites nor count', async ({ client, assert }) => {
    const school = await createSchool('SD Favorit')
    const user = await memberUser(school, 'operator')
    const session = await signIn(client, 'app', user.email)
    const page = await inertiaPage(client, session, '/akun')
    assert.deepEqual(page.inertiaProps.consoleFavorites, [])
    assert.equal(page.inertiaProps.approvalCount, 0)
  })

  test('appEnvironment follows APP_ENV, else NODE_ENV', async ({ client, assert, cleanup }) => {
    const previous = env.get('APP_ENV')
    cleanup(() => env.set('APP_ENV', previous as never))
    const staff = await createStaffWithRole('support')
    const session = await signIn(client, 'admin', staff.email)

    const local = await inertiaPage(client, session, '/')
    assert.equal(local.inertiaProps.appEnvironment, previous ?? 'test')

    env.set('APP_ENV', 'staging' as never)
    const staging = await inertiaPage(client, session, '/')
    assert.equal(staging.inertiaProps.appEnvironment, 'staging')
  })

  test('the shared console groups never list Persetujuan', async ({ client, assert }) => {
    await setGlobalSetting('nav.console.sections', {
      ...CONSOLE_SECTION_DEFAULTS,
      settings: ['approvals', 'settings'],
    })
    const staff = await createStaffWithRole('support')
    const session = await signIn(client, 'admin', staff.email)
    const page = await inertiaPage(client, session, '/')
    assert.deepEqual(page.inertiaProps.navigation.consoleSections.settings, ['settings'])
  })
})
