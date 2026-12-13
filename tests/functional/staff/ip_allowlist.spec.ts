import { test } from '@japa/runner'
import type { ApiClient } from '@japa/api-client'
import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'
import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'
import StaffActivityLog from '#models/staff_activity_log'
import type { StaffRole } from '#staff/roles'
import {
  activeRanges,
  AllowlistRefusedException,
  crowdsecWhitelist,
  parseAddress,
  todayWib,
} from '#staff/ip_allowlist'
import { createStaff } from '#tests/helpers'
import { inertiaPage, postForm, signIn, type Session } from '#tests/accounts'

/**
 * Daftar IP sekolah (D-479, D-482): Support, Teknis and Admin add a
 * school IP or range with a reason and an end date, logged; the export
 * the server applies holds only active entries.
 */
const PAGE = '/daftar-ip-sekolah'

const inDays = (days: number) => DateTime.fromISO(todayWib()).plus({ days }).toISODate()!

function post(client: ApiClient, session: Session, path: string, data = {}) {
  return postForm(client, session, path, data, '/peran')
}

async function sessionFor(client: ApiClient, role: StaffRole) {
  const staff = await createStaff([role])
  return { staff, session: await signIn(client, 'admin', staff.email) }
}

const entry = (address: string, endsOn = inDays(30)) => ({
  address,
  school_name: 'SD Negeri Contoh 1',
  reason: 'Terblokir saat ujian, dilaporkan lewat Minta bantuan.',
  ends_on: endsOn,
})

async function errorOf(client: ApiClient, session: Session, field: string) {
  const page = await inertiaPage(client, session, PAGE)
  return (page.inertiaProps.errors as Record<string, string> | undefined)?.[field]
}

test.group('Staff | IP allowlist', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))

  test('Support adds a school IP and a range; both are logged and exported', async ({
    client,
    assert,
  }) => {
    const { staff, session } = await sessionFor(client, 'support')
    await post(client, session, PAGE, entry('203.0.113.10'))
    await post(client, session, PAGE, entry('198.51.100.0/28', inDays(7)))

    const rows = await db
      .connection('owner')
      .from('ip_allowlist_entries')
      .orderBy('id')
      .select(db.raw('cidr::text'))
    assert.deepEqual(
      rows.map((row) => row.cidr),
      ['203.0.113.10/32', '198.51.100.0/28']
    )
    const page = await inertiaPage(client, session, PAGE)
    assert.deepEqual(
      page.inertiaProps.active.map((row: { address: string }) => row.address),
      ['198.51.100.0/28', '203.0.113.10']
    )
    assert.equal(page.inertiaProps.active[0].createdBy, staff.name)

    const logs = await StaffActivityLog.query().where('subject_type', 'ip_allowlist').orderBy('id')
    assert.deepEqual(
      logs.map((log) => log.action),
      ['ip_allowlist.add', 'ip_allowlist.add']
    )
    assert.equal(logs[0].staffUserId, staff.id)
    assert.include(logs[0].changes, { cidr: '203.0.113.10/32', ends_on: inDays(30) })

    const yaml = await crowdsecWhitelist()
    assert.include(yaml, 'name: sigrak/sekolah-whitelist')
    assert.include(yaml, '  ip:\n    - "203.0.113.10"')
    assert.include(yaml, '  cidr:\n    - "198.51.100.0/28"')
    // Never an empty whitelist: CrowdSec would refuse to start.
    assert.include(yaml, '    - "127.0.0.1"')
    assert.notInclude(yaml, 'SD Negeri Contoh 1')
  })

  test('bad addresses, wide ranges, duplicates and dates are refused', async ({
    client,
    assert,
  }) => {
    const { session } = await sessionFor(client, 'engineer')
    const cases: [Record<string, string>, string, string][] = [
      [entry('bukan-ip'), 'address', 'IP atau rentang yang benar'],
      [entry('10.1.2.3'), 'address', 'jaringan lokal'],
      [entry('192.168.1.0/24'), 'address', 'jaringan lokal'],
      [entry('203.0.0.0/16'), 'address', 'terlalu lebar'],
      [entry('2001:db8::/32'), 'address', 'terlalu lebar'],
      [entry('203.0.113.20', inDays(-1)), 'ends_on', 'sebelum hari ini'],
      [entry('203.0.113.20', inDays(400)), 'ends_on', 'Paling lama 366 hari'],
    ]
    for (const [data, field, message] of cases) {
      await post(client, session, PAGE, data)
      assert.include((await errorOf(client, session, field)) ?? '', message, data.address)
    }
    assert.lengthOf(await db.connection('owner').from('ip_allowlist_entries'), 0)

    await post(client, session, PAGE, entry('203.0.113.20'))
    await post(client, session, PAGE, entry('203.0.113.20/32'))
    assert.include((await errorOf(client, session, 'address')) ?? '', 'sudah ada')
    assert.lengthOf(await db.connection('owner').from('ip_allowlist_entries'), 1)
    // IPv6 within /48 is accepted.
    await post(client, session, PAGE, entry('2001:db8:10::/48'))
    assert.sameMembers(await activeRanges(), ['203.0.113.20/32', '2001:db8:10::/48'])
  })

  test('ended and removed entries leave the export; removing is logged', async ({
    client,
    assert,
  }) => {
    const { session } = await sessionFor(client, 'admin')
    await post(client, session, PAGE, entry('203.0.113.30'))
    await post(client, session, PAGE, entry('203.0.113.31'))
    const now = new Date()
    await db
      .connection('owner')
      .table('ip_allowlist_entries')
      .insert({
        cidr: '203.0.113.32/32',
        school_name: 'SD Lama',
        reason: 'Masa berlaku sudah lewat.',
        ends_on: inDays(-1),
        created_at: now,
        updated_at: now,
      })
    const [first] = await db.connection('owner').from('ip_allowlist_entries').orderBy('id').limit(1)
    await post(client, session, `${PAGE}/${first.id}/hapus`)

    assert.deepEqual(await activeRanges(), ['203.0.113.31/32'])
    const page = await inertiaPage(client, session, PAGE)
    assert.lengthOf(page.inertiaProps.active, 1)
    assert.deepEqual(
      page.inertiaProps.ended.map((row: { address: string; removedAt: string | null }) => [
        row.address,
        row.removedAt !== null,
      ]),
      [
        ['203.0.113.30', true],
        ['203.0.113.32', false],
      ]
    )
    const log = await StaffActivityLog.query().where('action', 'ip_allowlist.remove').firstOrFail()
    assert.equal(log.subjectId, String(first.id))

    // Removing twice tells the staff member; the same IP may be added again.
    await post(client, session, `${PAGE}/${first.id}/hapus`)
    await post(client, session, PAGE, entry('203.0.113.30'))
    assert.deepEqual(await activeRanges(), ['203.0.113.30/32', '203.0.113.31/32'])
  })

  test('only Support, Teknis, Admin and the owner manage the list', async ({ client, assert }) => {
    for (const role of ['support', 'engineer', 'admin', 'owner'] as const) {
      const { session } = await sessionFor(client, role)
      const page = await inertiaPage(client, session, PAGE)
      page.assertStatus(200)
    }
    for (const role of ['sales', 'finance', 'marketing', 'validator'] as const) {
      const { session } = await sessionFor(client, role)
      const page = await inertiaPage(client, session, PAGE)
      page.assertStatus(403)
      const { response } = await post(client, session, PAGE, entry('203.0.113.40'))
      assert.equal(response.status(), 403, role)
    }
    assert.lengthOf(await db.connection('owner').from('ip_allowlist_entries'), 0)
  })

  test('parseAddress reads single IPs and ranges', ({ assert }) => {
    const widest = { v4: 24, v6: 48 }
    assert.deepEqual(parseAddress(' 203.0.113.7 ', widest), {
      address: '203.0.113.7',
      prefix: 32,
      family: 4,
    })
    assert.deepEqual(parseAddress('2001:db8:1::/56', widest), {
      address: '2001:db8:1::',
      prefix: 56,
      family: 6,
    })
    for (const bad of ['203.0.113.7/33', '203.0.113.7/24/1', '203.0.113', '100.64.1.1', '::1']) {
      assert.throws(() => parseAddress(bad, widest), AllowlistRefusedException)
    }
    // The widest prefix is a setting (`ip_allowlist.min_prefix`).
    assert.throws(
      () => parseAddress('203.0.113.0/24', { v4: 28, v6: 48 }),
      AllowlistRefusedException
    )
    assert.equal(parseAddress('203.0.113.0/20', { v4: 16, v6: 48 }).prefix, 20)
  })
})
