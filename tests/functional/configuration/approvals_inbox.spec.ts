import { test } from '@japa/runner'
import type { Group } from '@japa/runner/core'
import type { ApiClient } from '@japa/api-client'
import testUtils from '@adonisjs/core/services/test_utils'
import db from '@adonisjs/lucid/services/db'
import {
  ChangeRefusedException,
  consoleRequest,
  consoleRequests,
  decideAsOwner,
  propose,
  requestKindOf,
  withdraw,
  type ChangeInput,
  type Proposer,
} from '#configuration/changes'
import type { FeatureChangeInput } from '#configuration/features/targets'
import { features } from '#configuration/features/service'
import { mailUrgentApproval } from '#configuration/urgent_approval'
import { registerTestEntry } from '#configuration/registry'
import { settings } from '#configuration/settings'
import type { SettingEntry } from '#configuration/types'
import { hosts } from '#config/hosts'
import { sessionCookieNames } from '#config/session'
import type { ActionMail } from '#mails/action_mail'
import UrgentApprovalMail from '#mails/urgent_approval_mail'
import type StaffUser from '#models/staff_user'
import { cookieOf, fakeMail, inertiaPage, signIn, type Session } from '#tests/accounts'
import { search } from '#tests/functional/palette/helpers'
import { createSchool, createStaff, currentCode, visit } from '#tests/helpers'
import {
  freshOwnerCode,
  globalSettingValue,
  setGlobalSecret,
  setGlobalSetting,
  staffChangesApplyDirectly,
} from '#tests/settings'

/**
 * The Persetujuan inbox (RS-77 part d, D-592): kinds and contexts,
 * Darurat first, Usulan saya, the value now on a changed usulan, approve
 * over a changed value with the fingerprint Pemilik saw, per-row bulk
 * results, the required rejection reason, the detail page and the
 * Darurat email.
 */

const KEY = 'trial.extend_max_days'
const global = { level: 'global' } as const
const HELP = 'features.help_requests'
const SECRET_KEY = 'turnstile.secret_key'
const DAY = 24 * 60 * 60_000

const PLACE_ENTRY: SettingEntry = {
  key: 'test_only.inbox_flag',
  type: { kind: 'boolean' },
  default: false,
  levels: ['global', 'school'],
  lockable: false,
  changeBy: { staff: 'settings.manage' },
  ownerOnly: false,
  schoolApproval: 'none',
  preview: 'none',
  group: 'settings',
}

function staffOf(staff: StaffUser): Proposer {
  return { kind: 'staff', staff }
}

function extendTo(days: number): ChangeInput[] {
  return [{ key: KEY, target: global, value: days }]
}

function switchOff(): FeatureChangeInput {
  return { subject: 'feature', key: HELP, target: { kind: 'global' }, state: false }
}

async function refusal(work: Promise<unknown>) {
  try {
    await work
  } catch (error) {
    if (error instanceof ChangeRefusedException) return error.reason
    throw error
  }
  return null
}

async function requestRow(id: number) {
  return db.connection('owner').from('setting_change_requests').where('id', id).firstOrFail()
}

async function statusOf(id: number): Promise<string> {
  const row = await requestRow(id)
  return row.status
}

/** A JSON POST as the page sends it, with the CSRF token of a GET of Persetujuan. */
async function postJson(
  client: ApiClient,
  session: Session,
  path: string,
  data: Record<string, unknown>,
  from?: string
) {
  const page = await visit(client, session.area, '/persetujuan', cookieOf(session))
  const token = page.cookie('XSRF-TOKEN')?.value as string | undefined
  if (!token) throw new Error('No CSRF cookie')
  const name = sessionCookieNames[session.area]
  const sessionId = (page.cookie(name)?.value as string) ?? session.sessionId
  const response = await client
    .post(path)
    .header('host', hosts[session.area])
    .header('x-csrf-token', token)
    .header('referer', `https://${hosts[session.area]}${from ?? '/persetujuan'}`)
    .withCookie(name, sessionId)
    .json(data)
    .redirects(0)
  const next = (response.cookie(name)?.value as string) ?? sessionId
  return { response, session: { area: session.area, sessionId: next } as Session }
}

function setup(group: Group) {
  group.each.setup(async () => {
    settings.clearCache()
    features.clearCache()
    return testUtils.db('owner').truncate()
  })
}

test.group('Configuration | Persetujuan inbox, lists', (group) => {
  setup(group)
  let unregister: () => void
  group.setup(() => {
    unregister = registerTestEntry(PLACE_ENTRY)
  })
  group.teardown(() => unregister())

  test('each usulan carries its kind and context', async ({ assert }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const school = await createSchool('SD Uji Konteks')
    const setting = await propose(staffOf(admin), extendTo(30))
    const feature = await propose(staffOf(admin), [switchOff()])
    const atSchool = await propose(staffOf(admin), [
      { key: PLACE_ENTRY.key, target: { level: 'school', schoolId: school.id }, value: true },
    ])

    const { waiting } = await consoleRequests(owner)
    const byId = new Map(waiting.map((request) => [request.id, request]))
    assert.equal(byId.get(setting.requestId)?.kind, 'setting')
    assert.deepEqual(byId.get(setting.requestId)?.context, { level: 'global', name: null })
    assert.equal(byId.get(feature.requestId)?.kind, 'feature')
    assert.deepEqual(byId.get(atSchool.requestId)?.context, {
      level: 'school',
      name: 'SD Uji Konteks',
    })
    for (const request of waiting) {
      assert.match(request.fingerprint, /^[0-9a-f]{32}$/)
      assert.isFalse(request.urgent)
    }
  })

  test('a proposer viewing their own waiting usulan gets no fingerprint', async ({ assert }) => {
    await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const sent = await propose(staffOf(admin), extendTo(30))
    assert.equal(sent.status, 'pending_owner')

    const { waiting, mine } = await consoleRequests(admin)
    const own = [...waiting, ...mine].filter((request) => request.id === sent.requestId)
    assert.lengthOf(own, 2)
    for (const request of own) assert.equal(request.fingerprint, '')
    const detail = await consoleRequest(admin, sent.requestId)
    assert.equal(detail?.fingerprint, '')
  })

  test('Pemilik gets no fingerprint on a scheduled or decided usulan', async ({ assert }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const scheduled = await propose(staffOf(admin), extendTo(30), {
      startsAt: new Date(Date.now() + DAY),
    })
    await decideAsOwner(owner, [scheduled.requestId], {
      approve: true,
      code: await freshOwnerCode(owner),
    })
    assert.equal(await statusOf(scheduled.requestId), 'scheduled')
    const rejected = await propose(staffOf(admin), [switchOff()])
    await decideAsOwner(owner, [rejected.requestId], { approve: false, note: 'Belum perlu' })
    assert.equal(await statusOf(rejected.requestId), 'rejected')

    const lists = await consoleRequests(owner)
    const inScheduled = lists.scheduled.filter((request) => request.id === scheduled.requestId)
    const inDecided = lists.decided.filter((request) => request.id === rejected.requestId)
    assert.lengthOf(inScheduled, 1)
    assert.lengthOf(inDecided, 1)
    for (const request of [...lists.scheduled, ...lists.decided]) {
      assert.equal(request.fingerprint, '')
    }
    const scheduledView = await consoleRequest(owner, scheduled.requestId)
    const rejectedView = await consoleRequest(owner, rejected.requestId)
    assert.equal(scheduledView?.fingerprint, '')
    assert.equal(rejectedView?.fingerprint, '')
  })

  test('the palette search of usulan carries no fingerprint', async ({ client, assert }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const sent = await propose(staffOf(admin), extendTo(30))
    const seen = await consoleRequest(owner, sent.requestId)
    assert.match(seen!.fingerprint, /^[0-9a-f]{32}$/)
    const { waiting } = await consoleRequests(owner, { fingerprints: false })
    assert.lengthOf(waiting, 1)
    for (const request of waiting) assert.equal(request.fingerprint, '')

    const session = await signIn(client, 'admin', owner.email)
    const { response, body } = await search(client, session, admin.name)
    assert.equal(response.status(), 200)
    assert.deepEqual(
      body.results.filter((row) => row.group === 'setting_changes').map((row) => row.id),
      [`usulan:${sent.requestId}`]
    )
    assert.notInclude(response.text(), seen!.fingerprint)
    assert.notInclude(response.text(), 'fingerprint')
  })

  test('kinds by origin and subject; several subjects are mixed', ({ assert }) => {
    assert.equal(requestKindOf('layer', []), 'layer')
    assert.equal(requestKindOf('package', ['setting', 'feature']), 'package')
    assert.equal(requestKindOf('console', ['role_power']), 'role')
    assert.equal(requestKindOf('console', ['staff_scope', 'role_power']), 'role')
    assert.equal(requestKindOf('restore', ['text']), 'text')
    assert.equal(requestKindOf('console', ['template']), 'template')
    assert.equal(requestKindOf('console', ['setting', 'feature']), 'mixed')
    assert.equal(requestKindOf('console', []), 'setting')
  })

  test('items at two places show a mixed context', async ({ assert }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const school = await createSchool('SD Uji Campur')
    const sent = await propose(staffOf(admin), [
      { key: PLACE_ENTRY.key, target: global, value: true },
      { key: PLACE_ENTRY.key, target: { level: 'school', schoolId: school.id }, value: true },
    ])
    const view = await consoleRequest(owner, sent.requestId)
    assert.deepEqual(view?.context, { level: 'mixed', name: null })
  })

  test('Darurat first in Menunggu; Usulan saya and Selesai per person', async ({ assert }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const other = await createStaff(['admin'])
    const { restore } = fakeMail()
    try {
      const plain = await propose(staffOf(admin), extendTo(30))
      const urgent = await propose(staffOf(other), [switchOff()], { urgent: true })
      const ownerLists = await consoleRequests(owner)
      assert.deepEqual(
        ownerLists.waiting.map((request) => [request.id, request.urgent]),
        [
          [urgent.requestId, true],
          [plain.requestId, false],
        ]
      )

      await decideAsOwner(owner, [plain.requestId], { approve: false, note: 'Belum perlu' })
      const adminLists = await consoleRequests(admin)
      // Selesai is Pemilik's; the admin sees their own usulan in every status.
      assert.deepEqual(adminLists.decided, [])
      assert.deepEqual(
        adminLists.mine.map((request) => [request.id, request.status]),
        [[plain.requestId, 'rejected']]
      )
      assert.deepEqual(
        adminLists.waiting.map((request) => request.id),
        []
      )
      const otherLists = await consoleRequests(other)
      assert.deepEqual(
        otherLists.mine.map((request) => request.id),
        [urgent.requestId]
      )
      const after = await consoleRequests(owner)
      assert.deepEqual(
        after.decided.map((request) => request.id),
        [plain.requestId]
      )
    } finally {
      restore()
    }
  })

  test('a changed usulan shows the value now; a secret only as its marker', async ({ assert }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const sent = await propose(staffOf(admin), extendTo(30))
    const fresh = await consoleRequest(owner, sent.requestId)
    assert.isFalse(fresh!.items[0].moved)
    assert.isNull(fresh!.items[0].current)
    assert.isTrue(fresh!.items[0].readable)

    await setGlobalSetting(KEY, 21)
    const moved = await consoleRequest(owner, sent.requestId)
    assert.isTrue(moved!.items[0].moved)
    assert.equal(moved!.items[0].current, 21)
    assert.isTrue(moved!.items[0].readable)
    assert.notEqual(moved!.fingerprint, fresh!.fingerprint)

    await setGlobalSecret(SECRET_KEY, 'kunci-uji-lama')
    const secret = await propose(staffOf(admin), [
      { key: SECRET_KEY, target: global, value: 'kunci-uji-baru' },
    ])
    await setGlobalSecret(SECRET_KEY, 'kunci-uji-lain')
    const view = await consoleRequest(owner, secret.requestId)
    const item = view!.items[0]
    assert.isTrue(item.moved)
    assert.deepEqual(item.current, { secret: 'set' })
    assert.isTrue(item.readable)
    assert.notInclude(JSON.stringify(view), 'kunci-uji')
  })

  test('an item the server can no longer apply is not readable', async ({ assert }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const unregisterGone = registerTestEntry({ ...PLACE_ENTRY, key: 'test_only.inbox_gone' })
    let sent: { requestId: number }
    try {
      sent = await propose(staffOf(admin), [
        { key: 'test_only.inbox_gone', target: global, value: true },
      ])
    } finally {
      unregisterGone()
    }
    // The key is gone from this release: not readable, moved or not.
    const view = await consoleRequest(owner, sent.requestId)
    assert.isFalse(view!.items[0].readable)
  })
})

test.group('Configuration | Persetujuan inbox, approving a changed usulan', (group) => {
  setup(group)

  test('a changed usulan stays waiting; accepted with its fingerprint it applies', async ({
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const sent = await propose(staffOf(admin), extendTo(30))
    await setGlobalSetting(KEY, 21)

    const [kept] = await decideAsOwner(owner, [sent.requestId], {
      approve: true,
      code: await freshOwnerCode(owner),
    })
    assert.equal(kept.status, 'changed')
    assert.equal(await statusOf(sent.requestId), 'pending_owner')
    assert.equal(await globalSettingValue(KEY), 21)

    // A fingerprint from before another change keeps it waiting again.
    const seen = await consoleRequest(owner, sent.requestId)
    await setGlobalSetting(KEY, 22)
    const [again] = await decideAsOwner(owner, [sent.requestId], {
      approve: true,
      code: await freshOwnerCode(owner),
      acceptChanged: [{ id: sent.requestId, fingerprint: seen!.fingerprint }],
    })
    assert.equal(again.status, 'changed')
    assert.equal(await globalSettingValue(KEY), 22)

    const now = await consoleRequest(owner, sent.requestId)
    assert.equal(now!.items[0].current, 22)
    const [applied] = await decideAsOwner(owner, [sent.requestId], {
      approve: true,
      code: await freshOwnerCode(owner),
      acceptChanged: [{ id: sent.requestId, fingerprint: now!.fingerprint }],
    })
    assert.equal(applied.status, 'applied')
    assert.equal(await globalSettingValue(KEY), 30)
    const item = await db
      .connection('owner')
      .from('setting_change_items')
      .where('change_request_id', sent.requestId)
      .firstOrFail()
    // Rebased to the value Pemilik saw: the history shows 22 → 30.
    assert.equal(item.old_value, 22)
    const actions = await db
      .connection('owner')
      .from('staff_activity_logs')
      .where({ subject_type: 'setting_change', subject_id: sent.requestId })
      .orderBy('id')
      .select('action')
    assert.deepEqual(
      actions.map((row) => row.action),
      [
        'setting_change.proposed',
        'setting_change.rebased',
        'setting_change.approved',
        'setting_change.applied',
      ]
    )
  })

  test('a changed secret is rebased with a fresh marker and applies the proposed secret', async ({
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    await setGlobalSecret(SECRET_KEY, 'kunci-uji-lama')
    const sent = await propose(staffOf(admin), [
      { key: SECRET_KEY, target: global, value: 'kunci-uji-baru' },
    ])
    await setGlobalSecret(SECRET_KEY, 'kunci-uji-lain')
    const view = await consoleRequest(owner, sent.requestId)
    const [applied] = await decideAsOwner(owner, [sent.requestId], {
      approve: true,
      code: await freshOwnerCode(owner),
      acceptChanged: [{ id: sent.requestId, fingerprint: view!.fingerprint }],
    })
    assert.equal(applied.status, 'applied')
    const row = await db
      .connection('owner')
      .from('setting_values')
      .where({ key: SECRET_KEY, level: 'global' })
      .firstOrFail()
    assert.isNull(row.value)
    const { secretValues } = await import('#configuration/secrets')
    assert.equal(secretValues.open(SECRET_KEY, row, row.value_encrypted), 'kunci-uji-baru')
  })

  test('a changed secret that no longer opens is not readable, not rebased and closes', async ({
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    await setGlobalSecret(SECRET_KEY, 'kunci-uji-lama')
    const sent = await propose(staffOf(admin), [
      { key: SECRET_KEY, target: global, value: 'kunci-uji-baru' },
    ])
    await setGlobalSecret(SECRET_KEY, 'kunci-uji-lain')
    await db
      .connection('owner')
      .from('setting_change_items')
      .where('change_request_id', sent.requestId)
      .update({ new_value_encrypted: 'rusak' })
    const view = await consoleRequest(owner, sent.requestId)
    assert.isTrue(view!.items[0].moved)
    assert.isFalse(view!.items[0].readable)
    const [result] = await decideAsOwner(owner, [sent.requestId], {
      approve: true,
      code: await freshOwnerCode(owner),
      acceptChanged: [{ id: sent.requestId, fingerprint: view!.fingerprint }],
    })
    assert.equal(result.status, 'failed')
    const rebased = await db.connection('owner').from('staff_activity_logs').where({
      subject_type: 'setting_change',
      subject_id: sent.requestId,
      action: 'setting_change.rebased',
    })
    assert.lengthOf(rebased, 0)
  })

  test('bulk approve returns each row: applied, changed and skipped', async ({ assert }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const moved = await propose(staffOf(admin), extendTo(30))
    const plain = await propose(staffOf(admin), [switchOff()])
    await setGlobalSetting(KEY, 21)
    const results = await decideAsOwner(owner, [moved.requestId, plain.requestId, 999_999], {
      approve: true,
      code: await freshOwnerCode(owner),
    })
    assert.deepEqual(
      results.map((result) => [result.requestId, result.status]),
      [
        [moved.requestId, 'changed'],
        [plain.requestId, 'applied'],
        [999_999, 'skipped'],
      ]
    )
  })

  test('a changed value is never accepted in bulk', async ({ assert }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const moved = await propose(staffOf(admin), extendTo(30))
    const plain = await propose(staffOf(admin), [switchOff()])
    await setGlobalSetting(KEY, 21)
    const seen = await consoleRequest(owner, moved.requestId)
    assert.equal(
      await refusal(
        decideAsOwner(owner, [moved.requestId, plain.requestId], {
          approve: true,
          code: await freshOwnerCode(owner),
          acceptChanged: [{ id: moved.requestId, fingerprint: seen!.fingerprint }],
        })
      ),
      'changed_in_bulk'
    )
    assert.equal(await statusOf(moved.requestId), 'pending_owner')
    assert.equal(await statusOf(plain.requestId), 'pending_owner')
    assert.equal(await globalSettingValue(KEY), 21)
  })

  test('a rejection needs its reason', async ({ assert }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const sent = await propose(staffOf(admin), extendTo(30))
    assert.equal(
      await refusal(decideAsOwner(owner, [sent.requestId], { approve: false, note: '  ' })),
      'note_missing'
    )
    assert.equal(await statusOf(sent.requestId), 'pending_owner')
  })
})

test.group('Configuration | Persetujuan inbox, pages', (group) => {
  setup(group)

  test('approve and reject flash per-row results; a reject without a reason is refused', async ({
    client,
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const moved = await propose(staffOf(admin), extendTo(30))
    const plain = await propose(staffOf(admin), [switchOff()])
    await setGlobalSetting(KEY, 21)

    const session = await signIn(client, 'admin', owner.email)
    const approved = await postJson(client, session, '/persetujuan/setujui', {
      ids: [moved.requestId, plain.requestId],
      code: currentCode(owner, 1),
    })
    assert.equal(approved.response.header('location'), '/persetujuan')
    const page = await inertiaPage(client, approved.session, '/persetujuan')
    // The status only: the page words each row from its own lang file.
    assert.deepEqual(page.inertiaProps.results, [
      { id: moved.requestId, status: 'changed' },
      { id: plain.requestId, status: 'applied' },
    ])
    // The flash is read once.
    const again = await inertiaPage(client, approved.session, '/persetujuan')
    assert.isNull(again.inertiaProps.results)

    const missing = await postJson(client, approved.session, '/persetujuan/tolak', {
      ids: [moved.requestId],
      note: '',
    })
    assert.equal(missing.response.status(), 302)
    assert.equal(await statusOf(moved.requestId), 'pending_owner')

    const rejected = await postJson(client, missing.session, '/persetujuan/tolak', {
      ids: [moved.requestId],
      note: 'Nilainya sudah diubah',
    })
    const after = await inertiaPage(client, rejected.session, '/persetujuan')
    assert.deepEqual(after.inertiaProps.results, [{ id: moved.requestId, status: 'rejected' }])
    assert.equal(await statusOf(moved.requestId), 'rejected')
  })

  test('withdrawing a scheduled usulan flashes "Jadwal perubahan dibatalkan"', async ({
    client,
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const scheduled = await propose(staffOf(admin), extendTo(30), {
      startsAt: new Date(Date.now() + 24 * 60 * 60_000),
    })
    await decideAsOwner(owner, [scheduled.requestId], {
      approve: true,
      code: await freshOwnerCode(owner),
    })
    assert.equal(await statusOf(scheduled.requestId), 'scheduled')
    const waiting = await propose(staffOf(admin), [switchOff()])

    const session = await signIn(client, 'admin', admin.email)
    const cancelled = await postJson(
      client,
      session,
      `/persetujuan/${scheduled.requestId}/tarik`,
      {}
    )
    assert.equal(cancelled.response.header('location'), '/persetujuan')
    const page = await inertiaPage(client, cancelled.session, '/persetujuan')
    const flash = (page.body().flash ?? {}) as { success?: string }
    assert.equal(flash.success, 'Jadwal perubahan dibatalkan. Nilai pengaturan tidak berubah.')
    assert.equal(await statusOf(scheduled.requestId), 'withdrawn')

    const withdrawn = await postJson(
      client,
      cancelled.session,
      `/persetujuan/${waiting.requestId}/tarik`,
      {}
    )
    const after = await inertiaPage(client, withdrawn.session, '/persetujuan')
    const next = (after.body().flash ?? {}) as { success?: string }
    assert.equal(next.success, 'Usulan ditarik.')
  })

  test('a wrong code comes back on the code field; a failed decision returns to its page', async ({
    client,
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const sent = await propose(staffOf(admin), extendTo(30))
    const path = `/persetujuan/${sent.requestId}`
    const session = await signIn(client, 'admin', owner.email)
    // A code outside the accepted window, never a valid one by chance.
    const near = new Set([-2, -1, 0, 1, 2].map((steps) => currentCode(owner, steps)))
    let wrongCode = 0
    while (near.has(String(wrongCode).padStart(6, '0'))) wrongCode += 1

    const wrong = await postJson(
      client,
      session,
      '/persetujuan/setujui',
      { ids: [sent.requestId], code: String(wrongCode).padStart(6, '0') },
      path
    )
    assert.equal(wrong.response.header('location'), path)
    const page = await inertiaPage(client, wrong.session, path)
    assert.isString(page.inertiaProps.errors.code)
    assert.equal(await statusOf(sent.requestId), 'pending_owner')

    // A changed value keeps it waiting: back on its page with the row's reason.
    await setGlobalSetting(KEY, 21)
    const changed = await postJson(
      client,
      wrong.session,
      '/persetujuan/setujui',
      { ids: [sent.requestId], code: currentCode(owner, 1) },
      path
    )
    assert.equal(changed.response.header('location'), path)
    const detail = await inertiaPage(client, changed.session, path)
    assert.deepEqual(detail.inertiaProps.results, [{ id: sent.requestId, status: 'changed' }])

    // A decision that lands goes to the inbox; a foreign Referer never steers it.
    const done = await postJson(
      client,
      changed.session,
      '/persetujuan/tolak',
      { ids: [sent.requestId], note: 'Sudah diubah' },
      path
    )
    assert.equal(done.response.header('location'), '/persetujuan')
    const odd = await postJson(
      client,
      done.session,
      '/persetujuan/tolak',
      { ids: [sent.requestId], note: 'Lagi' },
      '/persetujuan/12/../../keluar'
    )
    assert.equal(odd.response.header('location'), '/persetujuan')
  })

  test('the inbox props: lists, context word, selected usulan', async ({ client, assert }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const sent = await propose(staffOf(admin), extendTo(30))
    const session = await signIn(client, 'admin', owner.email)
    const page = await inertiaPage(client, session, `/persetujuan?usulan=${sent.requestId}`)
    const props = page.inertiaProps
    assert.equal(props.selected, sent.requestId)
    assert.deepEqual(props.mine, [])
    assert.deepEqual(props.waiting[0].context, { level: 'global', name: 'Nasional' })
    assert.equal(props.waiting[0].kind, 'setting')
    const unknown = await inertiaPage(client, session, '/persetujuan?usulan=999999')
    assert.isNull(unknown.inertiaProps.selected)

    const adminSession = await signIn(client, 'admin', admin.email)
    const own = await inertiaPage(client, adminSession, '/persetujuan')
    assert.deepEqual(
      own.inertiaProps.mine.map((request: { id: number }) => request.id),
      [sent.requestId]
    )
    assert.deepEqual(own.inertiaProps.decided, [])
  })

  test('a malformed ?usulan= opens no sheet and never redirects', async ({ client, assert }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    await propose(staffOf(admin), extendTo(30))
    const session = await signIn(client, 'admin', owner.email)
    for (const value of ['abc', '0', '-3', '1.5', '99999999999999999999', '']) {
      const page = await inertiaPage(
        client,
        session,
        `/persetujuan?usulan=${encodeURIComponent(value)}`
      )
      assert.equal(page.status(), 200, value)
      assert.isNull(page.inertiaProps.selected, value)
    }
  })

  test('the detail page: Pemilik any usulan, others their own, else 404', async ({
    client,
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const other = await createStaff(['admin'])
    const sent = await propose(staffOf(admin), extendTo(30))
    const path = `/persetujuan/${sent.requestId}`

    const ownerSession = await signIn(client, 'admin', owner.email)
    const page = await inertiaPage(client, ownerSession, path)
    assert.equal(page.inertiaProps.request.id, sent.requestId)
    assert.isTrue(page.inertiaProps.can.decide)
    assert.isBoolean(page.inertiaProps.twoFactorEnabled)
    assert.equal(page.inertiaProps.staffId, owner.id)

    const adminSession = await signIn(client, 'admin', admin.email)
    const own = await inertiaPage(client, adminSession, path)
    assert.equal(own.inertiaProps.request.id, sent.requestId)
    assert.isFalse(own.inertiaProps.can.decide)

    const otherSession = await signIn(client, 'admin', other.email)
    const foreign = await visit(client, 'admin', path, cookieOf(otherSession))
    assert.equal(foreign.status(), 404)
    // The app's not-found page, not an empty body.
    assert.isAbove(foreign.text().length, 0)
    const missing = await visit(client, 'admin', '/persetujuan/999999', cookieOf(ownerSession))
    assert.equal(missing.status(), 404)
    assert.isAbove(missing.text().length, 0)

    const support = await createStaff(['support'])
    const supportSession = await signIn(client, 'admin', support.email)
    const refused = await visit(client, 'admin', path, cookieOf(supportSession))
    assert.include([403, 404], refused.status())
  })
})

test.group('Configuration | Persetujuan inbox, Darurat email', (group) => {
  setup(group)

  test('an urgent usulan mails every active Pemilik once, with no value', async ({ assert }) => {
    const first = await createStaff(['owner'])
    const second = await createStaff(['owner'])
    const gone = await createStaff(['owner'])
    await db
      .connection('owner')
      .from('staff_users')
      .where('id', gone.id)
      .update({ disabled_at: new Date() })
    const admin = await createStaff(['admin'])
    const { fake, restore } = fakeMail()
    try {
      // Not urgent: no mail.
      await propose(staffOf(admin), extendTo(30))
      assert.lengthOf(
        fake.mails.queued((mail) => mail instanceof UrgentApprovalMail),
        0
      )

      const sent = await propose(staffOf(admin), [switchOff()], {
        urgent: true,
        reason: 'Fitur bermasalah',
      })
      const mails = fake.mails.queued(
        (mail) => mail instanceof UrgentApprovalMail
      ) as unknown as ActionMail[]
      assert.sameMembers(
        mails.map((mail) => mail.recipient),
        [first.email, second.email]
      )
      for (const mail of mails) {
        const content = mail.content
        assert.equal(content.subject, 'Usulan darurat menunggu persetujuan')
        assert.isTrue(content.action!.url.endsWith(`/persetujuan/${sent.requestId}`))
        const text = JSON.stringify(content)
        assert.include(text, 'Admin mengirim usulan darurat. Jenis usulan: Sakelar fitur.')
        // No value, no reason, no name.
        assert.notInclude(text, 'Fitur bermasalah')
        assert.notInclude(text, admin.name)
        assert.notInclude(text, admin.email)
        assert.notInclude(text, HELP)
      }
    } finally {
      restore()
    }
  })

  test('sent again within 15 minutes by the same proposer, an urgent usulan mails no one', async ({
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const other = await createStaff(['admin'])
    const urgent = { urgent: true, reason: 'Fitur bermasalah' }
    const mailsTo = (fake: ReturnType<typeof fakeMail>['fake']) =>
      fake.mails.queued((mail) => mail instanceof UrgentApprovalMail).length
    const { fake, restore } = fakeMail()
    try {
      const first = await propose(staffOf(admin), [switchOff()], urgent)
      assert.equal(mailsTo(fake), 1)
      await withdraw(staffOf(admin), first.requestId)

      // Withdrawn and sent again: the usulan waits, pinned, but no second mail.
      const again = await propose(staffOf(admin), [switchOff()], urgent)
      assert.equal(again.status, 'pending_owner')
      assert.equal(await statusOf(again.requestId), 'pending_owner')
      assert.equal(mailsTo(fake), 1)
      const waiting = await consoleRequests(owner)
      assert.isTrue(waiting.waiting.find((row) => row.id === again.requestId)!.urgent)

      // Another proposer is not held back.
      await propose(staffOf(other), extendTo(30), urgent)
      assert.equal(mailsTo(fake), 2)

      // After the quiet time the same proposer is heard again.
      await withdraw(staffOf(admin), again.requestId)
      await db
        .connection('owner')
        .from('setting_change_requests')
        .where('proposed_by_staff_id', admin.id)
        .update({ created_at: new Date(Date.now() - 16 * 60_000) })
      await propose(staffOf(admin), [switchOff()], urgent)
      assert.equal(mailsTo(fake), 3)
    } finally {
      restore()
    }
  })

  test('a 4th urgent usulan within 15 minutes mails no one, whatever the subject', async ({
    assert,
  }) => {
    await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const urgent = { urgent: true, reason: 'Fitur bermasalah' }
    const mailsTo = (fake: ReturnType<typeof fakeMail>['fake']) =>
      fake.mails.queued((mail) => mail instanceof UrgentApprovalMail).length
    // Each switch flipped away from its default (early access is off outside production).
    const off = (key: string): FeatureChangeInput => ({
      subject: 'feature',
      key,
      target: { kind: 'global' },
      state: key === 'features.early_access',
    })
    const { fake, restore } = fakeMail()
    try {
      await propose(staffOf(admin), [off(HELP)], urgent)
      const second = await propose(staffOf(admin), [off('features.map_trial')], urgent)
      // A withdrawn one still counts.
      await withdraw(staffOf(admin), second.requestId)
      await propose(staffOf(admin), [off('features.early_access')], urgent)
      assert.equal(mailsTo(fake), 3)

      const fourth = await propose(staffOf(admin), [off('features.self_sign_up')], urgent)
      assert.equal(fourth.status, 'pending_owner')
      assert.equal(mailsTo(fake), 3)
    } finally {
      restore()
    }
  })

  test('a change that applies at once keeps urgent false and never counts toward the cap', async ({
    assert,
  }) => {
    await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const urgent = { urgent: true, reason: 'Fitur bermasalah' }
    const mailsTo = (fake: ReturnType<typeof fakeMail>['fake']) =>
      fake.mails.queued((mail) => mail instanceof UrgentApprovalMail).length
    const off = (key: string): FeatureChangeInput => ({
      subject: 'feature',
      key,
      target: { kind: 'global' },
      state: key === 'features.early_access',
    })
    const { fake, restore } = fakeMail()
    try {
      await staffChangesApplyDirectly()
      settings.clearCache()
      const direct = await propose(staffOf(admin), extendTo(30), urgent)
      assert.equal(direct.status, 'applied')
      const row = await requestRow(direct.requestId)
      assert.isFalse(row.urgent)
      assert.equal(mailsTo(fake), 0)

      // Three urgent usulan (switches always wait for Pemilik) still each mail.
      await propose(staffOf(admin), [off(HELP)], urgent)
      await propose(staffOf(admin), [off('features.map_trial')], urgent)
      await propose(staffOf(admin), [off('features.early_access')], urgent)
      assert.equal(mailsTo(fake), 3)
    } finally {
      restore()
    }
  })

  test('two urgent usulan on one subject sent at once mail only once', async ({ assert }) => {
    await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const urgent = { urgent: true, reason: 'Fitur bermasalah' }
    const { fake, restore } = fakeMail()
    try {
      const sent = await Promise.all([
        propose(staffOf(admin), [switchOff()], urgent),
        propose(
          staffOf(admin),
          [{ subject: 'feature', key: HELP, target: { kind: 'plan', ref: 'guru' }, state: false }],
          urgent
        ),
      ])
      assert.deepEqual(
        sent.map((one) => one.status),
        ['pending_owner', 'pending_owner']
      )
      assert.lengthOf(
        fake.mails.queued((mail) => mail instanceof UrgentApprovalMail),
        1
      )
    } finally {
      restore()
    }
  })

  test('only an earlier urgent usulan on the same subject holds a mail back', async ({
    assert,
  }) => {
    await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const urgent = { urgent: true, reason: 'Fitur bermasalah' }
    const mailsTo = (fake: ReturnType<typeof fakeMail>['fake']) =>
      fake.mails.queued((mail) => mail instanceof UrgentApprovalMail).length
    const { fake, restore } = fakeMail()
    try {
      // Two back to back on the same switch (another target): the first mails, the second not.
      const first = await propose(staffOf(admin), [switchOff()], urgent)
      const second = await propose(
        staffOf(admin),
        [{ subject: 'feature', key: HELP, target: { kind: 'plan', ref: 'guru' }, state: false }],
        urgent
      )
      assert.equal(second.status, 'pending_owner')
      assert.equal(mailsTo(fake), 1)
      // Committed at once, the first's mail can run after the second exists: it still goes.
      assert.equal(await mailUrgentApproval(first.requestId, 'feature', admin.id), 1)
      assert.equal(mailsTo(fake), 2)

      // Another switch within the quiet time is heard.
      await propose(
        staffOf(admin),
        [
          {
            subject: 'feature',
            key: 'features.map_trial',
            target: { kind: 'global' },
            state: false,
          },
        ],
        urgent
      )
      assert.equal(mailsTo(fake), 3)
    } finally {
      restore()
    }
  })
})
