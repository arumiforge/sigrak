import { setTimeout as sleep } from 'node:timers/promises'
import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'
import db from '@adonisjs/lucid/services/db'
import type { ApiClient } from '@japa/api-client'
import { settings } from '#configuration/settings'
import { draftSeams, secretValues } from '#configuration/secrets'
import { readIntegration } from '#integrations/store'
import { activeTurnstile, turnstileSeams } from '#integrations/turnstile'
import { Turnstile } from '#services/turnstile'
import { inertiaPage, postForm, signIn, type Session } from '#tests/accounts'
import { createStaff } from '#tests/helpers'
import {
  confirmChange,
  postAndConfirm,
  setGlobalSetting,
  staffChangesApplyDirectly,
} from '#tests/settings'

/**
 * Drafts and markers of secret settings (RS-73 part c review): a draft
 * built on an older value is refused at confirm, a draft expires, a key
 * list's marker names the keys added and removed without the key, and
 * Turnstile stays closed when its secret cannot be read.
 */

const PAGE = '/pengaturan/integrasi'
const SUMMARY = '/pengaturan/ringkasan'
const FIRST = 'gemini-uji-k1-aaaa1111'
const SECOND = 'gemini-uji-k2-bbbb2222'
const CHATBOT = 'sk-uji-cccc3333'

function post(client: ApiClient, session: Session, path: string, data: Record<string, string>) {
  return postForm(client, session, path, data, '/')
}

async function teamKeys() {
  const resolved = await settings.getSecret<{ label: string; secret: string }[]>('ai.team_keys')
  return resolved.value.map((key) => key.label)
}

async function traces() {
  const owner = db.connection('owner')
  const [logs, versions, items] = await Promise.all([
    owner.from('staff_activity_logs').select('changes'),
    owner.from('config_versions').select('value'),
    owner.from('setting_change_items').select('old_value', 'new_value'),
  ])
  return JSON.stringify({ logs, versions, items })
}

test.group('Configuration | secret drafts and markers', (group) => {
  group.each.setup(() => {
    settings.clearCache()
    return testUtils.db('owner').truncate()
  })
  group.each.setup(() => limiter.clear(['memory']))
  group.each.teardown(() => {
    turnstileSeams.restore()
    draftSeams.restore()
  })

  test('a key added meanwhile is not overwritten by an older draft', async ({ client, assert }) => {
    const first = await createStaff(['admin'])
    const second = await createStaff(['admin'])
    await staffChangesApplyDirectly()
    const a = await signIn(client, 'admin', first.email)
    const b = await signIn(client, 'admin', second.email)

    const drafted = await post(client, a, `${PAGE}/kunci-ai`, {
      provider: 'gemini',
      label: 'Kunci A',
      secret: FIRST,
    })
    assert.equal(drafted.response.header('location'), SUMMARY)

    await postAndConfirm(client, b, `${PAGE}/kunci-ai`, {
      provider: 'gemini',
      label: 'Kunci B',
      secret: SECOND,
    })
    assert.deepEqual(await teamKeys(), ['Kunci B'])

    const refused = await confirmChange(client, drafted.session)
    assert.equal(refused.response.header('location'), PAGE)
    const page = await inertiaPage(client, refused.session, PAGE)
    assert.include(page.body().flash?.error ?? '', 'baru saja diubah orang lain')
    assert.deepEqual(await teamKeys(), ['Kunci B'], 'the key added meanwhile stays')

    const again = await post(client, refused.session, `${PAGE}/kunci-ai`, {
      provider: 'gemini',
      label: 'Kunci A',
      secret: FIRST,
    })
    await confirmChange(client, again.session)
    assert.deepEqual(await teamKeys(), ['Kunci B', 'Kunci A'], 'a fresh draft applies')
  })

  test('a draft older than its lifetime expires, with or without a secret', async ({
    client,
    assert,
  }) => {
    const admin = await createStaff(['admin'])
    await staffChangesApplyDirectly()
    const session = await signIn(client, 'admin', admin.email)
    // Two hours in production; one second here.
    draftSeams.lifetime('1s')
    const drafted = await post(client, session, `${PAGE}/kunci-ai`, {
      provider: 'gemini',
      label: 'Kunci A',
      secret: FIRST,
    })
    assert.equal(drafted.response.header('location'), SUMMARY)
    await sleep(1100)
    // Confirmed straight away (not through the Ringkasan page, which would expire it first).
    const expired = await post(client, drafted.session, SUMMARY, {})

    assert.equal(expired.response.header('location'), PAGE)
    const page = await inertiaPage(client, expired.session, PAGE)
    assert.include(page.body().flash?.error ?? '', 'kedaluwarsa')
    assert.deepEqual(await teamKeys(), [])
    const summary = await inertiaPage(client, expired.session, SUMMARY)
    assert.equal(summary.header('location'), '/pengaturan', 'the draft is gone')

    // A draft without a secret expires the same way (here on the Ringkasan).
    const plain = await post(client, expired.session, `${PAGE}/turnstile`, {
      enabled: 'off',
      site_key: 'site-key-uji',
    })
    assert.equal(plain.response.header('location'), SUMMARY)
    await sleep(1100)
    const shown = await inertiaPage(client, plain.session, SUMMARY)
    assert.equal(shown.header('location'), PAGE)
    assert.equal(await settings.get('turnstile.site_key'), '')
  })

  test('key list markers name the keys added and removed, never the key', async ({
    client,
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const session = await signIn(client, 'admin', admin.email)

    // Sent to Persetujuan: the Pemilik sees which key comes.
    await post(client, session, `${PAGE}/kunci-ai`, {
      provider: 'gemini',
      label: 'Gemini utama',
      secret: FIRST,
    })
    const summary = await inertiaPage(client, session, SUMMARY)
    const item = summary.inertiaProps.items.find(
      (entry: { key: string }) => entry.key === 'ai.team_keys'
    )
    assert.equal(item.next, 'Diganti. Kunci ditambahkan: Gemini utama (Gemini, berakhiran 1111).')
    await confirmChange(client, session)
    const ownerSession = await signIn(client, 'admin', owner.email)
    const approvals = await inertiaPage(client, ownerSession, '/persetujuan')
    assert.include(
      JSON.stringify(approvals.inertiaProps.waiting),
      'Kunci ditambahkan: Gemini utama (Gemini, berakhiran 1111).'
    )
    assert.notInclude(JSON.stringify(approvals.body()), FIRST)

    // Applied directly: a chatbot key added, then removed.
    await staffChangesApplyDirectly()
    await postAndConfirm(client, session, `${PAGE}/chatbot/kunci`, {
      label: 'Utama',
      secret: CHATBOT,
    })
    const stored = await settings.getSecret<{ id: string }[]>('chatbot.keys')
    const id = stored.value[0].id
    await post(client, session, `${PAGE}/chatbot/kunci/${id}/hapus`, {})
    const removal = await inertiaPage(client, session, SUMMARY)
    const removed = removal.inertiaProps.items.find(
      (entry: { key: string }) => entry.key === 'chatbot.keys'
    )
    // The last key removed clears the list.
    assert.equal(removed.next, 'Dihapus. Kunci dihapus: Utama (berakhiran 3333).')
    await confirmChange(client, session)

    const items = await db
      .connection('owner')
      .from('setting_change_items')
      .where('subject_key', 'chatbot.keys')
      .orderBy('id')
      .select('new_value')
    const entry = { id, label: 'Utama', last4: '3333' }
    assert.deepEqual(
      items.map((row) => row.new_value),
      [
        { secret: 'replaced', added: [entry], removed: [] },
        { secret: 'cleared', added: [], removed: [entry] },
      ]
    )
    const versions = await db
      .connection('owner')
      .from('config_versions')
      .where('subject_key', 'chatbot.keys')
      .orderBy('version')
      .select('value')
    assert.deepEqual(
      versions.map((row) => row.value),
      items.map((row) => row.new_value)
    )
    const logs = await db
      .connection('owner')
      .from('staff_activity_logs')
      .where('action', 'setting_change.applied')
      .orderBy('id')
      .select('changes')
    assert.deepEqual(logs.at(-1)!.changes.changes['chatbot.keys @ global'], {
      secret: 'cleared',
      added: [],
      removed: [entry],
    })

    const all = await traces()
    for (const secret of [FIRST, CHATBOT]) assert.notInclude(all, secret)
  })

  test('Turnstile stays closed when its secret cannot be read', async ({ assert }) => {
    turnstileSeams.env(null)
    await setGlobalSetting('turnstile.enabled', true)
    await setGlobalSetting('turnstile.site_key', 'site-key-uji')
    // A payload sealed for another setting does not decrypt here.
    const foreign = secretValues.seal('mail.smtp.password', { level: 'global' }, 'rahasia-9999')
    await db.connection('owner').rawQuery(
      `INSERT INTO setting_values (key, level, value_encrypted, created_at, updated_at)
       VALUES ('turnstile.secret_key', 'global', ?, now(), now())`,
      [foreign]
    )
    settings.clearCache()

    await assert.rejects(() => activeTurnstile())
    await assert.rejects(() => readIntegration('turnstile', { failClosed: true }))
    assert.equal(await Turnstile.verify('token', '127.0.0.1', ['localhost']), 'unavailable')
    assert.isNull(await Turnstile.widget())

    // Elsewhere (the console page) the unreadable row is skipped, not cached.
    const saved = await readIntegration('turnstile')
    assert.equal(saved!.value.secretKey, '')
  })

  test('a change is built on the stored value, not a stale process cache', async ({
    client,
    assert,
  }) => {
    const admin = await createStaff(['admin'])
    await staffChangesApplyDirectly()
    const session = await signIn(client, 'admin', admin.email)
    assert.deepEqual(await teamKeys(), [], 'the empty list is cached')
    assert.equal(await settings.get('turnstile.site_key'), '')

    // Another web process writes; this one's cache does not know yet.
    const other = [
      { id: 'kunci-b', provider: 'gemini', label: 'Kunci B', secret: SECOND, baseUrl: '' },
    ].map((key) => ({ ...key, addedAt: '2026-12-01T00:00:00.000Z' }))
    const owner = db.connection('owner')
    await owner.rawQuery(
      `INSERT INTO setting_values (key, level, value_encrypted, created_at, updated_at)
       VALUES ('ai.team_keys', 'global', ?, now(), now())`,
      [secretValues.seal('ai.team_keys', { level: 'global' }, other)]
    )
    await owner.rawQuery(
      `INSERT INTO setting_values (key, level, value, created_at, updated_at)
       VALUES ('turnstile.site_key', 'global', '"site-key-lain"'::jsonb, now(), now())`
    )
    assert.deepEqual(await teamKeys(), [], 'still the cached list')
    assert.equal(await settings.get('turnstile.site_key'), '')
    assert.equal(await settings.get('turnstile.site_key', { fresh: true }), 'site-key-lain')

    await postAndConfirm(client, session, `${PAGE}/kunci-ai`, {
      provider: 'gemini',
      label: 'Kunci A',
      secret: FIRST,
    })
    settings.clearCache()
    assert.deepEqual(await teamKeys(), ['Kunci B', 'Kunci A'], 'the key written elsewhere stays')
  })

  test('Konsol › Integrasi opens with an unreadable Turnstile secret and saves a new one', async ({
    client,
    assert,
  }) => {
    turnstileSeams.env(null)
    const admin = await createStaff(['admin'])
    await staffChangesApplyDirectly()
    // Signed in first: with the secret unreadable, the sign-in form is refused too.
    const session = await signIn(client, 'admin', admin.email)
    await setGlobalSetting('turnstile.enabled', true)
    await setGlobalSetting('turnstile.site_key', 'site-key-uji')
    const foreign = secretValues.seal('mail.smtp.password', { level: 'global' }, 'rahasia-9999')
    await db.connection('owner').rawQuery(
      `INSERT INTO setting_values (key, level, value_encrypted, created_at, updated_at)
       VALUES ('turnstile.secret_key', 'global', ?, now(), now())`,
      [foreign]
    )
    settings.clearCache()

    const page = await inertiaPage(client, session, PAGE)
    assert.equal(page.status(), 200)
    assert.isTrue(page.inertiaProps.turnstile.secretUnreadable)
    assert.isFalse(page.inertiaProps.turnstile.active)
    assert.deepEqual(page.inertiaProps.turnstile.secretKey, { set: false, last4: null })

    await postAndConfirm(client, session, `${PAGE}/turnstile`, {
      enabled: 'on',
      site_key: 'site-key-uji',
      secret_key: 'uji-uji-uji-uji-abcd',
    })
    const after = await inertiaPage(client, session, PAGE)
    assert.isFalse(after.inertiaProps.turnstile.secretUnreadable)
    assert.isTrue(after.inertiaProps.turnstile.active)
    assert.deepEqual(after.inertiaProps.turnstile.secretKey, { set: true, last4: 'abcd' })
  })
})
