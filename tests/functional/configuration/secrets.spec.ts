import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'
import db from '@adonisjs/lucid/services/db'
import type { ApiClient } from '@japa/api-client'
import { settings } from '#configuration/settings'
import { readIntegration } from '#integrations/store'
import { staffReadTransaction, tenantTransaction } from '#tenancy/tenant_transaction'
import { inertiaPage, postForm, signIn, type Session } from '#tests/accounts'
import { createSchool, createStaff, createTeacher, currentCode } from '#tests/helpers'
import {
  confirmChange,
  globalSecretValue,
  postAndConfirm,
  staffChangesApplyDirectly,
} from '#tests/settings'

/**
 * Secret settings in the change flow (RS-73 part c, configuration-model
 * §3.1, §17): a secret travels only encrypted, every trace shows
 * "replaced" or "cleared", the proposed value is wiped once the request
 * is decided, and only the staff role reads the encrypted columns.
 */

const PLANTED = 'planted-secret-7a91'
const INTEGRATIONS = '/pengaturan/integrasi'
const SUMMARY = '/pengaturan/ringkasan'

const turnstileForm = (secret = PLANTED) => ({
  enabled: 'on',
  site_key: 'site-key-uji',
  secret_key: secret,
})

/** Every place a secret must never be written in plain text. */
async function tracesOf() {
  const owner = db.connection('owner')
  const [logs, versions, items, values] = await Promise.all([
    owner.from('staff_activity_logs').select('changes'),
    owner.from('config_versions').select('value'),
    owner.from('setting_change_items').select('old_value', 'new_value', 'new_value_encrypted'),
    owner.from('setting_values').select('value', 'value_encrypted'),
  ])
  return JSON.stringify({ logs, versions, items, values })
}

async function proposedSecrets() {
  return db
    .connection('owner')
    .from('setting_change_items')
    .where('subject_key', 'turnstile.secret_key')
    .orderBy('id')
    .select('new_value_encrypted', 'new_value', 'old_value')
}

async function requests() {
  return db.connection('owner').from('setting_change_requests').orderBy('id').select('id', 'status')
}

function post(client: ApiClient, session: Session, path: string, data: Record<string, string>) {
  return postForm(client, session, path, data, '/')
}

async function permissionDenied(work: Promise<unknown>) {
  try {
    await work
  } catch (error) {
    return /permission denied/i.test(String((error as Error).message))
  }
  return false
}

test.group('Configuration | secret settings', (group) => {
  group.each.setup(() => {
    settings.clearCache()
    return testUtils.db('owner').truncate()
  })
  group.each.setup(() => limiter.clear(['memory']))

  test('the Pemilik applies a new secret with the code; no trace holds it', async ({
    client,
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const session = await signIn(client, 'admin', owner.email)
    const draft = await post(client, session, `${INTEGRATIONS}/turnstile`, turnstileForm())
    assert.equal(draft.response.header('location'), SUMMARY)

    const summary = await inertiaPage(client, session, SUMMARY)
    assert.equal(summary.inertiaProps.route, 'owner_confirm')
    const item = summary.inertiaProps.items.find(
      (entry: { key: string }) => entry.key === 'turnstile.secret_key'
    )
    assert.equal(item.next, 'Diganti')
    assert.isNull(item.current)
    assert.notInclude(JSON.stringify(summary.body()), PLANTED)

    const done = await confirmChange(client, session, { code: currentCode(owner, 1) })
    assert.equal(done.response.header('location'), INTEGRATIONS)
    assert.equal(await globalSecretValue('turnstile.secret_key'), PLANTED)
    assert.equal((await readIntegration('turnstile'))!.value.secretKey, PLANTED)

    const [proposed] = await proposedSecrets()
    assert.isNull(proposed.new_value_encrypted, 'wiped once applied')
    assert.deepEqual(proposed.new_value, { secret: 'replaced' })
    assert.notInclude(await tracesOf(), PLANTED)

    const page = await inertiaPage(client, session, INTEGRATIONS)
    assert.deepEqual(page.inertiaProps.turnstile.secretKey, { set: true, last4: '7a91' })
    assert.notInclude(JSON.stringify(page.body()), PLANTED)
  })

  test('an admin sends a secret to Persetujuan; it stays encrypted until the Pemilik approves', async ({
    client,
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const adminSession = await signIn(client, 'admin', admin.email)
    await post(client, adminSession, `${INTEGRATIONS}/turnstile`, turnstileForm())
    const sent = await confirmChange(client, adminSession)
    assert.equal(sent.response.header('location'), '/persetujuan')
    const [request] = await requests()
    assert.equal(request.status, 'pending_owner')
    assert.isUndefined(await globalSecretValue('turnstile.secret_key'))

    const [pending] = await proposedSecrets()
    assert.isString(pending.new_value_encrypted)
    assert.notInclude(pending.new_value_encrypted, PLANTED)
    assert.notInclude(await tracesOf(), PLANTED)

    const ownerSession = await signIn(client, 'admin', owner.email)
    for (const session of [adminSession, ownerSession]) {
      const list = await inertiaPage(client, session, '/persetujuan')
      assert.notInclude(JSON.stringify(list.body()), PLANTED)
      assert.include(JSON.stringify(list.inertiaProps.waiting), 'Diganti')
    }

    await postForm(
      client,
      ownerSession,
      '/persetujuan/setujui',
      { 'ids[]': request.id, 'code': currentCode(owner, 1) },
      '/persetujuan'
    )
    const [decided] = await requests()
    assert.equal(decided.status, 'applied')
    assert.equal(await globalSecretValue('turnstile.secret_key'), PLANTED)
    const [applied] = await proposedSecrets()
    assert.isNull(applied.new_value_encrypted)
    assert.notInclude(await tracesOf(), PLANTED)
  })

  test('a rejected secret is wiped and never stored', async ({ client, assert }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const adminSession = await signIn(client, 'admin', admin.email)
    await post(client, adminSession, `${INTEGRATIONS}/turnstile`, turnstileForm())
    await confirmChange(client, adminSession)
    const [request] = await requests()

    const ownerSession = await signIn(client, 'admin', owner.email)
    await postForm(
      client,
      ownerSession,
      '/persetujuan/tolak',
      { 'ids[]': request.id, 'note': 'Belum perlu' },
      '/persetujuan'
    )
    const [decided] = await requests()
    assert.equal(decided.status, 'rejected')
    const [rejected] = await proposedSecrets()
    assert.isNull(rejected.new_value_encrypted)
    assert.isUndefined(await globalSecretValue('turnstile.secret_key'))
    assert.notInclude(await tracesOf(), PLANTED)
  })

  test('replacing and clearing show markers; the same secret again is no change', async ({
    client,
    assert,
  }) => {
    const admin = await createStaff(['admin'])
    await staffChangesApplyDirectly()
    const session = await signIn(client, 'admin', admin.email)
    await postAndConfirm(client, session, `${INTEGRATIONS}/turnstile`, turnstileForm())

    const same = await post(client, session, `${INTEGRATIONS}/turnstile`, turnstileForm())
    assert.equal(same.response.header('location'), INTEGRATIONS, 'compared decrypted: no change')

    await post(client, session, `${INTEGRATIONS}/turnstile/kosongkan`, {})
    const summary = await inertiaPage(client, session, SUMMARY)
    const item = summary.inertiaProps.items.find(
      (entry: { key: string }) => entry.key === 'turnstile.secret_key'
    )
    assert.equal(item.current, 'Tersimpan')
    assert.equal(item.next, 'Dihapus')
    await confirmChange(client, session)
    assert.isUndefined(await globalSecretValue('turnstile.secret_key'))
    assert.isNull(await readIntegration('turnstile'))

    const items = await proposedSecrets()
    assert.deepEqual(
      items.map((row) => [row.old_value, row.new_value, row.new_value_encrypted]),
      [
        [null, { secret: 'replaced' }, null],
        [{ secret: 'set' }, { secret: 'cleared' }, null],
      ]
    )
    assert.notInclude(await tracesOf(), PLANTED)
  })

  test('only the staff role reads the encrypted columns; normal reads and app writes work', async ({
    client,
    assert,
  }) => {
    const admin = await createStaff(['admin'])
    await staffChangesApplyDirectly()
    const session = await signIn(client, 'admin', admin.email)
    await postAndConfirm(client, session, `${INTEGRATIONS}/turnstile`, turnstileForm())

    // The app role (the default connection).
    assert.isTrue(await permissionDenied(db.rawQuery('SELECT value_encrypted FROM setting_values')))
    assert.isTrue(
      await permissionDenied(db.rawQuery('SELECT new_value_encrypted FROM setting_change_items'))
    )
    assert.isTrue(await permissionDenied(db.rawQuery('SELECT * FROM setting_values')))
    const readable = await db.rawQuery(
      `SELECT key, value FROM setting_values WHERE level = 'global' AND key = 'turnstile.site_key'`
    )
    assert.deepEqual(readable.rows, [{ key: 'turnstile.site_key', value: 'site-key-uji' }])

    // The read-only staff role.
    for (const sql of [
      'SELECT value_encrypted FROM setting_values',
      'SELECT new_value_encrypted FROM setting_change_items',
    ]) {
      assert.isTrue(await permissionDenied(staffReadTransaction((trx) => trx.rawQuery(sql))), sql)
    }
    const staffRead = await staffReadTransaction((trx) =>
      trx.from('setting_change_items').select('subject_key', 'new_value')
    )
    assert.isAbove(staffRead.length, 0)

    // The app role still writes and reads its school's rows, and a member
    // reads the trial length of their schools before choosing one.
    const school = await createSchool('SD Rahasia')
    const teacher = await createTeacher(school)
    await tenantTransaction(
      async (trx) => {
        await trx.table('setting_values').insert({
          key: 'trial.default_days',
          level: 'school',
          school_id: school.id,
          value: JSON.stringify(21),
          created_at: new Date(),
          updated_at: new Date(),
        })
      },
      { schoolId: school.id, userId: teacher.id }
    )
    const own = await tenantTransaction(
      (trx) =>
        trx
          .from('setting_values')
          .where({ key: 'trial.default_days', level: 'school' })
          .select('value'),
      { schoolId: null, userId: teacher.id }
    )
    assert.deepEqual(own, [{ value: 21 }])
  })

  test('the app and read-only staff roles may read every column but the encrypted one', async ({
    assert,
  }) => {
    // A column added later without its own GRANT would be missing here.
    for (const [table, hidden] of [
      ['setting_values', 'value_encrypted'],
      ['setting_change_items', 'new_value_encrypted'],
    ]) {
      const columns = await db.rawQuery(
        `SELECT column_name FROM information_schema.columns
          WHERE table_schema = 'public' AND table_name = ? ORDER BY column_name`,
        [table]
      )
      const expected = columns.rows
        .map((row: { column_name: string }) => row.column_name)
        .filter((name: string) => name !== hidden)
      for (const role of ['sigrak_app', 'sigrak_staff_readonly']) {
        const granted = await db.connection('owner').rawQuery(
          `SELECT column_name FROM information_schema.column_privileges
            WHERE table_schema = 'public' AND table_name = ? AND grantee = ?
              AND privilege_type = 'SELECT'
            ORDER BY column_name`,
          [table, role]
        )
        assert.deepEqual(
          granted.rows.map((row: { column_name: string }) => row.column_name),
          expected,
          `${role} on ${table}`
        )
      }
    }
  })
})
