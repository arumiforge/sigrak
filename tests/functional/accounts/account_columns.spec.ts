import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import db from '@adonisjs/lucid/services/db'
import { randomUUID } from 'node:crypto'
import { createSchool } from '#tests/helpers'

/**
 * RS-92 columns (D-611, D-688): an optional email, a unique username in
 * a fixed format, the initial-password flag, and WhatsApp invitations
 * with one open row per school, channel address and role.
 */
async function refusal(run: () => Promise<unknown>) {
  try {
    await run()
    return ''
  } catch (error) {
    return (error as Error).message
  }
}

function insertUser(values: { email?: string | null; username?: string | null }) {
  const now = new Date()
  return db
    .connection('owner')
    .table('users')
    .insert({ name: 'Guru Uji', password: 'x', created_at: now, updated_at: now, ...values })
    .returning('*')
}

let tokens = 0

function insertInvitation(schoolId: number, values: Record<string, unknown>) {
  const now = new Date()
  tokens += 1
  return db
    .connection('owner')
    .table('invitations')
    .insert({
      public_id: randomUUID(),
      school_id: schoolId,
      role: 'teacher',
      token_hash: tokens.toString(16).padStart(64, '0'),
      expires_at: new Date(now.getTime() + 7 * 86_400_000),
      sent_at: now,
      created_at: now,
      updated_at: now,
      ...values,
    })
    .returning('*')
}

test.group('Accounts | username and invitation channel columns', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  test('an account has an email, a username or both; new accounts need no password change', async ({
    assert,
  }) => {
    const [byUsername] = await insertUser({ username: 'guru.sari' })
    assert.isNull(byUsername.email)
    assert.isFalse(byUsername.password_change_required)
    await insertUser({ email: 'a@uji.test' })
    await insertUser({ email: 'b@uji.test', username: 'guru_budi' })
    // Several accounts without an email are allowed.
    await insertUser({ username: 'guru-citra' })

    assert.match(await refusal(() => insertUser({})), /users_email_or_username_check/)
  })

  test('a username is 3 to 30 characters, lowercase, starts with a letter and has no @', async ({
    assert,
  }) => {
    for (const ok of ['abc', 'guru.sari_2-a', `a${'b'.repeat(29)}`]) {
      await insertUser({ username: ok })
    }
    for (const bad of [
      'ab',
      'Guru',
      '1guru',
      '_guru',
      'guru@uji',
      'guru sari',
      `a${'b'.repeat(30)}`,
    ]) {
      assert.match(
        await refusal(() => insertUser({ username: bad })),
        /users_username_format_check|value too long/,
        bad
      )
    }
  })

  test('a username is unique across SIGRAK', async ({ assert }) => {
    await insertUser({ username: 'guru.sari' })
    assert.match(
      await refusal(() => insertUser({ username: 'guru.sari' })),
      /users_username_unique/
    )
  })

  test('the username lookup uses the unique index', async ({ assert }) => {
    const plan = await db.connection('owner').transaction(async (trx) => {
      await trx.rawQuery('SET LOCAL enable_seqscan = off')
      const result = await trx.rawQuery(
        'EXPLAIN SELECT * FROM users WHERE lower(username) = lower(?) LIMIT 1',
        ['Guru.Sari']
      )
      return (result.rows as { 'QUERY PLAN': string }[]).map((row) => row['QUERY PLAN']).join('\n')
    })
    assert.include(plan, 'Index Scan using users_username_unique')
  })

  test('existing invitations are email invitations', async ({ assert }) => {
    const school = await createSchool('SD Uji Undangan')
    const [row] = await insertInvitation(school.id, { email: 'guru@uji.test' })
    assert.equal(row.channel, 'email')
    assert.isNull(row.whatsapp)
  })

  test('an invitation carries its channel address in the stored form', async ({ assert }) => {
    const school = await createSchool('SD Uji Saluran')
    await insertInvitation(school.id, {
      channel: 'whatsapp',
      whatsapp: '+6281234567890',
      name: 'Sari',
    })

    for (const [values, constraint] of [
      // Also fails the address check, which PostgreSQL may report first.
      [{ channel: 'sms', email: 'x@uji.test' }, 'invitations_channel(_address)?_check'],
      [{ channel: 'email' }, 'invitations_channel_address_check'],
      [
        { channel: 'email', email: 'y@uji.test', whatsapp: '+6281234567891' },
        'invitations_channel_address_check',
      ],
      [{ channel: 'whatsapp' }, 'invitations_channel_address_check'],
      [{ channel: 'whatsapp', whatsapp: '081234567890' }, 'invitations_whatsapp_check'],
      [{ channel: 'whatsapp', whatsapp: '+6221234567' }, 'invitations_whatsapp_check'],
    ] as const) {
      assert.match(
        await refusal(() => insertInvitation(school.id, values)),
        new RegExp(constraint),
        JSON.stringify(values)
      )
    }
  })

  test('an accepted WhatsApp invitation keeps no number', async ({ assert }) => {
    const school = await createSchool('SD Uji Terima')
    const [row] = await insertInvitation(school.id, {
      channel: 'whatsapp',
      whatsapp: '+6281234567890',
    })
    const [user] = await insertUser({ username: 'guru.sari' })
    await db
      .connection('owner')
      .from('invitations')
      .where('id', row.id)
      .update({ whatsapp: null, accepted_at: new Date(), accepted_user_id: user.id })
    const stored = await db.connection('owner').from('invitations').where('id', row.id).first()
    assert.isNull(stored.whatsapp)
  })

  test('one open invitation per school, channel address and role', async ({ assert }) => {
    const school = await createSchool('SD Uji Terbuka')
    await insertInvitation(school.id, { email: 'guru@uji.test' })
    await insertInvitation(school.id, { channel: 'whatsapp', whatsapp: '+6281234567890' })
    // Another role is another invitation.
    await insertInvitation(school.id, { email: 'guru@uji.test', role: 'operator' })
    await insertInvitation(school.id, {
      channel: 'whatsapp',
      whatsapp: '+6281234567890',
      role: 'operator',
    })

    assert.match(
      await refusal(() => insertInvitation(school.id, { email: 'guru@uji.test' })),
      /invitations_open_email_unique/
    )
    assert.match(
      await refusal(() =>
        insertInvitation(school.id, { channel: 'whatsapp', whatsapp: '+6281234567890' })
      ),
      /invitations_open_whatsapp_unique/
    )
  })
})
