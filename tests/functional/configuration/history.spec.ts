import { test } from '@japa/runner'
import type { Group } from '@japa/runner/core'
import testUtils from '@adonisjs/core/services/test_utils'
import db from '@adonisjs/lucid/services/db'
import {
  ChangeRefusedException,
  applyFromServer,
  applyScheduledChanges,
  decideAsOwner,
  propose,
  withdraw,
  type ChangeInput,
  type Proposer,
} from '#configuration/changes'
import { consoleHistory, restoreInputs } from '#configuration/history'
import { registerTestEntry } from '#configuration/registry'
import { settings } from '#configuration/settings'
import type { SettingEntry } from '#configuration/types'
import type StaffUser from '#models/staff_user'
import { inertiaPage, postForm, signIn } from '#tests/accounts'
import { createStaff, currentCode } from '#tests/helpers'
import {
  confirmChange,
  freshOwnerCode,
  globalSecretValue,
  globalSettingValue,
  staffChangesApplyDirectly,
} from '#tests/settings'

/**
 * Jadwalkan, Riwayat versi and restore (RS-73 part d,
 * configuration-model.md §9, §10): a change with a start time waits as
 * `scheduled` until `applyScheduledChanges`; a restore is an usulan that
 * writes a new version and keeps the history.
 */

const KEY = 'trial.extend_max_days'
const global = { level: 'global' } as const
const HOUR = 60 * 60 * 1000

function staffOf(staff: StaffUser): Proposer {
  return { kind: 'staff', staff }
}

function extendTo(days: number): ChangeInput[] {
  return [{ key: KEY, target: global, value: days }]
}

function inHours(hours: number) {
  return new Date(Date.now() + hours * HOUR)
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

async function requestField(id: number, column: string) {
  const row = await requestRow(id)
  return row[column]
}

async function versionsOf(key: string) {
  return db
    .connection('owner')
    .from('config_versions')
    .where({ subject_key: key, level: 'global' })
    .orderBy('id')
}

function setup(group: Group) {
  group.each.setup(async () => {
    settings.clearCache()
    return testUtils.db('owner').truncate()
  })
}

test.group('Configuration | scheduled changes (§10)', (group) => {
  setup(group)

  test('a Pemilik change with a start time waits, then the job applies it', async ({ assert }) => {
    const owner = await createStaff(['owner'])
    await applyFromServer(owner, extendTo(20))
    const sent = await propose(staffOf(owner), extendTo(30), {
      code: currentCode(owner),
      startsAt: inHours(2),
    })
    assert.equal(sent.status, 'scheduled')
    assert.equal(await requestField(sent.requestId, 'status'), 'scheduled')
    assert.equal(await globalSettingValue(KEY), 20)

    // Not due yet: nothing happens.
    assert.deepEqual(await applyScheduledChanges(), [])
    assert.equal(await globalSettingValue(KEY), 20)

    const results = await applyScheduledChanges(inHours(3))
    assert.deepEqual(results, [{ requestId: sent.requestId, status: 'applied' }])
    assert.equal(await globalSettingValue(KEY), 30)
    const request = await requestRow(sent.requestId)
    assert.equal(request.status, 'applied')
    assert.isNotNull(request.applied_at)

    const versions = await versionsOf(KEY)
    assert.lengthOf(versions, 2)
    const last = versions[1]
    assert.equal(last.value, 30)
    assert.equal(last.old_value, 20)
    assert.equal(last.actor_staff_role, 'owner')
    assert.equal(Number(last.approved_by_staff_id), owner.id)
    assert.equal(Number(last.change_request_id), sent.requestId)

    // Applied once only.
    assert.deepEqual(await applyScheduledChanges(inHours(4)), [])
  })

  test('a staff change approved before its start waits; approved after it applies at once', async ({
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])

    const early = await propose(staffOf(admin), extendTo(30), { startsAt: inHours(2) })
    assert.equal(early.status, 'pending_owner')
    const [decided] = await decideAsOwner(owner, [early.requestId], {
      approve: true,
      code: await freshOwnerCode(owner),
    })
    assert.equal(decided.status, 'scheduled')
    assert.isUndefined(await globalSettingValue(KEY))
    const [applied] = await applyScheduledChanges(inHours(3))
    assert.equal(applied.status, 'applied')
    assert.equal(await globalSettingValue(KEY), 30)
    const [version] = await versionsOf(KEY)
    assert.equal(version.actor_staff_role, 'admin')
    assert.equal(Number(version.actor_staff_id), admin.id)
    assert.equal(Number(version.approved_by_staff_id), owner.id)

    // The start time passes while the request waits for the Pemilik.
    const late = await propose(staffOf(admin), extendTo(40), { startsAt: inHours(1) })
    await db
      .connection('owner')
      .from('setting_change_requests')
      .where('id', late.requestId)
      .update({ starts_at: new Date(Date.now() - HOUR) })
    const [now] = await decideAsOwner(owner, [late.requestId], {
      approve: true,
      code: await freshOwnerCode(owner),
    })
    assert.equal(now.status, 'applied')
    assert.equal(await globalSettingValue(KEY), 40)
  })

  test('a start time in the past is refused', async ({ assert }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const past = new Date(Date.now() - 60_000)
    assert.equal(
      await refusal(
        propose(staffOf(owner), extendTo(30), { code: currentCode(owner), startsAt: past })
      ),
      'not_scheduled_time'
    )
    assert.equal(
      await refusal(propose(staffOf(admin), extendTo(30), { startsAt: past })),
      'not_scheduled_time'
    )
    const requests = await db.connection('owner').from('setting_change_requests')
    assert.lengthOf(requests, 0)
  })

  test('a withdrawn scheduled change never applies', async ({ assert }) => {
    await staffChangesApplyDirectly()
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const other = await createStaff(['admin'])

    // With the switch off an admin's change with a start time waits on its own.
    const own = await propose(staffOf(admin), extendTo(30), { startsAt: inHours(2) })
    assert.equal(own.status, 'scheduled')
    assert.equal(await refusal(withdraw(staffOf(other), own.requestId)), 'not_allowed')
    await withdraw(staffOf(admin), own.requestId)
    assert.equal(await requestField(own.requestId, 'status'), 'withdrawn')

    // The Pemilik may withdraw any scheduled change.
    const second = await propose(staffOf(admin), extendTo(35), { startsAt: inHours(2) })
    await withdraw(staffOf(owner), second.requestId)
    assert.equal(await requestField(second.requestId, 'status'), 'withdrawn')

    assert.deepEqual(await applyScheduledChanges(inHours(3)), [])
    assert.isUndefined(await globalSettingValue(KEY))
    assert.lengthOf(await versionsOf(KEY), 0)
  })

  test("a scheduled change holds its setting; the Pemilik's own change supersedes it", async ({
    assert,
  }) => {
    await staffChangesApplyDirectly()
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const scheduled = await propose(staffOf(admin), extendTo(30), { startsAt: inHours(2) })
    assert.equal(scheduled.status, 'scheduled')

    assert.equal(await refusal(propose(staffOf(admin), extendTo(40), {})), 'already_open')

    const own = await propose(staffOf(owner), extendTo(10), { code: currentCode(owner) })
    assert.equal(own.status, 'applied')
    assert.equal(await requestField(scheduled.requestId, 'status'), 'superseded')
    assert.equal(await globalSettingValue(KEY), 10)

    assert.deepEqual(await applyScheduledChanges(inHours(3)), [])
    assert.equal(await globalSettingValue(KEY), 10)
  })
})

const PLAIN_ENTRY: SettingEntry = {
  key: 'test_only.plain_text',
  type: { kind: 'text' },
  default: 'awal',
  levels: ['global'],
  lockable: false,
  changeBy: { staff: 'settings.manage' },
  ownerOnly: false,
  schoolApproval: 'none',
  preview: 'none',
  group: 'settings',
}

const SECRET_ENTRY: SettingEntry = {
  key: 'test_only.secret_token',
  type: { kind: 'secret' },
  default: '',
  levels: ['global'],
  lockable: false,
  changeBy: { staff: 'settings.manage' },
  ownerOnly: false,
  schoolApproval: 'none',
  preview: 'none',
  group: 'settings',
}

test.group('Configuration | restore (§9)', (group) => {
  setup(group)
  const unregister: (() => void)[] = []
  group.setup(() => {
    unregister.push(registerTestEntry(PLAIN_ENTRY), registerTestEntry(SECRET_ENTRY))
  })
  group.teardown(() => unregister.forEach((remove) => remove()))

  test('one version comes back as a new version; the history stays', async ({ assert }) => {
    const owner = await createStaff(['owner'])
    await applyFromServer(owner, extendTo(20))
    await applyFromServer(owner, extendTo(30))
    const [first, second] = await versionsOf(KEY)

    const { inputs, restoreOf } = await restoreInputs(staffOf(owner), { versionId: first.id })
    assert.equal(restoreOf, Number(first.id))
    assert.deepEqual(inputs, [{ key: KEY, target: global, value: 20, locked: false }])

    const result = await propose(staffOf(owner), inputs, {
      code: currentCode(owner),
      restoreOf,
    })
    assert.equal(result.status, 'applied')
    assert.equal(await globalSettingValue(KEY), 20)

    const request = await requestRow(result.requestId)
    assert.equal(request.origin, 'restore')
    assert.equal(Number(request.restore_of_version_id), Number(first.id))

    const versions = await versionsOf(KEY)
    assert.deepEqual(
      versions.map((row) => [Number(row.id), row.version, row.value, row.old_value]),
      [
        [Number(first.id), 1, 20, 14],
        [Number(second.id), 2, 30, 20],
        [Number(versions[2].id), 3, 20, 30],
      ]
    )

    // Bringing back the value in force changes nothing.
    const again = await restoreInputs(staffOf(owner), { versionId: versions[2].id })
    assert.equal(
      await refusal(
        propose(staffOf(owner), again.inputs, {
          code: await freshOwnerCode(owner),
          restoreOf: again.restoreOf,
        })
      ),
      'no_change'
    )
  })

  test('a whole change comes back; its secret is left as it is now', async ({ assert }) => {
    const owner = await createStaff(['owner'])
    const firstId = await applyFromServer(owner, [
      { key: PLAIN_ENTRY.key, target: global, value: 'pertama' },
      { key: SECRET_ENTRY.key, target: global, value: 'token-uji-lama' },
      { key: KEY, target: global, value: 21 },
    ])
    await applyFromServer(owner, [
      { key: PLAIN_ENTRY.key, target: global, value: 'kedua' },
      { key: SECRET_ENTRY.key, target: global, value: 'token-uji-baru' },
      { key: KEY, target: global, value: 28 },
    ])

    const { inputs, restoreOf } = await restoreInputs(staffOf(owner), { requestId: firstId })
    assert.deepEqual(
      inputs.map((input) => [input.key, 'value' in input ? input.value : undefined]),
      [
        [PLAIN_ENTRY.key, 'pertama'],
        [KEY, 21],
      ]
    )
    const result = await propose(staffOf(owner), inputs, {
      code: currentCode(owner),
      restoreOf,
    })
    assert.equal(result.status, 'applied')
    assert.equal(await globalSettingValue(PLAIN_ENTRY.key), 'pertama')
    assert.equal(await globalSettingValue(KEY), 21)
    assert.equal(await globalSecretValue(SECRET_ENTRY.key), 'token-uji-baru')

    // A change of the secret alone has nothing to bring back.
    const secretOnly = await applyFromServer(owner, [
      { key: SECRET_ENTRY.key, target: global, value: 'token-uji-ketiga' },
    ])
    assert.equal(
      await refusal(restoreInputs(staffOf(owner), { requestId: secretOnly })),
      'restore_unavailable'
    )
  })

  test('a version its entry no longer takes, or no version at all, is unavailable', async ({
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const changed: SettingEntry = { ...PLAIN_ENTRY, key: 'test_only.changing_entry' }
    let remove: () => unknown = registerTestEntry(changed)
    try {
      await applyFromServer(owner, [{ key: changed.key, target: global, value: 'teks' }])
      const [version] = await db
        .connection('owner')
        .from('config_versions')
        .where('subject_key', changed.key)

      // A release changes the type: the old value no longer fits.
      remove()
      remove = registerTestEntry({ ...changed, type: { kind: 'boolean' }, default: false })
      assert.equal(
        await refusal(restoreInputs(staffOf(owner), { versionId: version.id })),
        'restore_unavailable'
      )
      // The entry is gone.
      remove()
      remove = () => {}
      assert.equal(
        await refusal(restoreInputs(staffOf(owner), { versionId: version.id })),
        'restore_unavailable'
      )
      const history = await consoleHistory(owner)
      assert.isFalse(history.versions.find((row) => row.key === changed.key)!.restorable)
    } finally {
      remove()
    }
    assert.equal(
      await refusal(restoreInputs(staffOf(owner), { versionId: 999_999 })),
      'restore_unavailable'
    )
  })

  test('a restore by other staff goes to the Pemilik like any change', async ({ assert }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    await applyFromServer(owner, extendTo(20))
    await applyFromServer(owner, extendTo(30))
    const [first] = await versionsOf(KEY)
    const { inputs, restoreOf } = await restoreInputs(staffOf(admin), { versionId: first.id })
    const sent = await propose(staffOf(admin), inputs, { restoreOf })
    assert.equal(sent.status, 'pending_owner')
    assert.equal(await globalSettingValue(KEY), 30)
    const [decided] = await decideAsOwner(owner, [sent.requestId], {
      approve: true,
      code: currentCode(owner),
    })
    assert.equal(decided.status, 'applied')
    assert.equal(await globalSettingValue(KEY), 20)
    assert.equal(await requestField(sent.requestId, 'origin'), 'restore')
  })
})

test.group('Configuration | Riwayat versi pages', (group) => {
  setup(group)

  test('staff who see the settings see the history; others are refused', async ({
    client,
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    await applyFromServer(owner, extendTo(20))
    await applyFromServer(owner, extendTo(30))

    const admin = await createStaff(['admin'])
    const adminSession = await signIn(client, 'admin', admin.email)
    const page = await inertiaPage(client, adminSession, '/pengaturan/riwayat')
    assert.equal(page.status(), 200)
    const versions = page.inertiaProps.versions as {
      key: string
      value: unknown
      oldValue: unknown
      restorable: boolean
    }[]
    assert.deepEqual(
      versions.map((row) => [row.key, row.value, row.oldValue, row.restorable]),
      [
        [KEY, 30, 20, true],
        [KEY, 20, 14, true],
      ]
    )
    assert.isTrue(page.inertiaProps.can.restore)

    const content = await createStaff(['content'])
    const contentSession = await signIn(client, 'admin', content.email)
    const refused = await inertiaPage(client, contentSession, '/pengaturan/riwayat')
    assert.equal(refused.status(), 403)
  })

  test('the Pemilik restores a version through Ringkasan with a code', async ({
    client,
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    await applyFromServer(owner, extendTo(20))
    await applyFromServer(owner, extendTo(30))
    const [first] = await versionsOf(KEY)

    const session = await signIn(client, 'admin', owner.email)
    const draft = await postForm(
      client,
      session,
      `/pengaturan/riwayat/${first.id}/pulihkan`,
      {},
      '/pengaturan'
    )
    assert.equal(draft.response.header('location'), '/pengaturan/ringkasan')
    const summary = await inertiaPage(client, draft.session, '/pengaturan/ringkasan')
    assert.isTrue(summary.inertiaProps.restore)
    assert.deepEqual(
      summary.inertiaProps.items.map((item: { key: string; current: unknown; next: unknown }) => [
        item.key,
        item.current,
        item.next,
      ]),
      [[KEY, 30, 20]]
    )

    const done = await confirmChange(client, draft.session, { code: await freshOwnerCode(owner) })
    assert.equal(done.response.header('location'), '/pengaturan/riwayat')
    assert.equal(await globalSettingValue(KEY), 20)
    const request = await db
      .connection('owner')
      .from('setting_change_requests')
      .where('origin', 'restore')
      .firstOrFail()
    assert.equal(Number(request.restore_of_version_id), Number(first.id))
    assert.lengthOf(await versionsOf(KEY), 3)

    // A version that cannot be found goes back to the history with a message.
    const missing = await postForm(
      client,
      done.session,
      '/pengaturan/riwayat/999999/pulihkan',
      {},
      '/pengaturan'
    )
    assert.equal(missing.response.header('location'), '/pengaturan/riwayat')
  })

  test('a start time on Ringkasan schedules the change (WIB)', async ({ client, assert }) => {
    const owner = await createStaff(['owner'])
    const session = await signIn(client, 'admin', owner.email)
    await postForm(client, session, '/pengaturan/batas-tambah-hari', { days: 30 }, '/pengaturan')
    // Tomorrow at 07:00 WIB.
    const tomorrow = new Date(Date.now() + 7 * HOUR + 24 * HOUR).toISOString().slice(0, 10)
    const done = await confirmChange(client, session, {
      code: await freshOwnerCode(owner),
      starts_at: `${tomorrow}T07:00`,
    })
    assert.equal(done.response.header('location'), '/persetujuan')
    const request = await db.connection('owner').from('setting_change_requests').firstOrFail()
    assert.equal(request.status, 'scheduled')
    assert.equal(new Date(request.starts_at).toISOString(), `${tomorrow}T00:00:00.000Z`)
    assert.isUndefined(await globalSettingValue(KEY))
  })
})
