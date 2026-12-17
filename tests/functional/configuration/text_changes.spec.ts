import { test } from '@japa/runner'
import type { Group } from '@japa/runner/core'
import { createHash } from 'node:crypto'
import testUtils from '@adonisjs/core/services/test_utils'
import i18nManager from '@adonisjs/i18n/services/main'
import db from '@adonisjs/lucid/services/db'
import {
  ChangeRefusedException,
  applyScheduledChanges,
  consoleRequest,
  decideAsOwner,
  decideAsPrincipal,
  propose,
  summarize,
  type Proposer,
} from '#configuration/changes'
import { consoleHistory, restoreInputs } from '#configuration/history'
import { texts, type TextChangeInput, type TextTarget } from '#configuration/texts'
import type School from '#models/school'
import type StaffUser from '#models/staff_user'
import type { CopyProblem } from '#services/i18n/copy_checks'
import { powerMatrix } from '#staff/power_matrix'
import { inertiaPage, signIn } from '#tests/accounts'
import { createSchool, createStaff } from '#tests/helpers'
import { freshOwnerCode, staffChangesApplyDirectly } from '#tests/settings'
import { createMember } from '#tests/tenancy'

/**
 * Text overrides through the change flow (RS-75 part a, D-581,
 * configuration-model §18 Texts): the copy checks on propose, the
 * placeholder rule, reset as clearing, inactive overrides never
 * applied, the rights (Pemilik with a fresh code, everyone else on
 * Tim SIGRAK waiting for Pemilik, the school's operator waiting for the
 * principal, the principal applying), versions, history and restore,
 * the cache on the `texts` stamps, the `messages` prop and the server
 * helper.
 */

const TERM = 'common.terms.homeroom_teacher.sd'
const TERM_DEFAULT = 'Guru kelas'
const TEXT = 'auth.titles.login'
const THROTTLE = 'auth.throttle'

function staffOf(staff: StaffUser): Proposer {
  return { kind: 'staff', staff }
}

function memberOf(school: School, userId: number, role: 'operator' | 'principal' | 'teacher') {
  return { kind: 'school', schoolId: school.id, userId, role } as const
}

function change(key: string, target: TextTarget, value: string): TextChangeInput {
  return { subject: 'text', key, target, value }
}

function reset(key: string, target: TextTarget): TextChangeInput {
  return { subject: 'text', key, target, clear: true }
}

const GLOBAL: TextTarget = { level: 'global' }
const at = (school: School): TextTarget => ({ level: 'school', schoolId: school.id })

async function refused(work: () => Promise<unknown>) {
  try {
    await work()
  } catch (error) {
    if (error instanceof ChangeRefusedException) return error
    throw error
  }
  return null
}

async function refusal(work: () => Promise<unknown>) {
  const error = await refused(work)
  return error?.reason ?? null
}

async function stored(key: string, schoolId: number | null = null) {
  const query = db.connection('owner').from('text_overrides').where('lang_key', key)
  if (schoolId === null) query.whereNull('school_id')
  else query.where('school_id', schoolId)
  return (await query.first()) as
    { value: string; version: number; default_hash: string; change_request_id: number } | undefined
}

/** One column of a stored override, undefined when there is none. */
async function storedField(
  field: 'value' | 'version' | 'default_hash',
  key: string,
  schoolId: number | null = null
) {
  const row = await stored(key, schoolId)
  return row?.[field]
}

/** The override that applies to `key` (Global, or at a school), undefined when none. */
async function applied(schoolId: number | null, key: string) {
  const overrides = await texts.overridesFor(schoolId)
  return overrides.get(key)
}

async function writeRaw(key: string, value: string, schoolId: number | null, hashOf: string) {
  await db
    .connection('owner')
    .table('text_overrides')
    .insert({
      lang_key: key,
      school_id: schoolId,
      value,
      default_hash: createHash('sha256').update(hashOf).digest('hex'),
      created_at: new Date(),
      updated_at: new Date(),
    })
}

async function requestRow(requestId: number) {
  return db
    .connection('owner')
    .from('setting_change_requests')
    .where('id', requestId)
    .firstOrFail() as Promise<{ status: string; decision_note: string | null }>
}

/** The note a request closed by the flow carries (`configuration.failed_note.*`). */
function failedNote(key: string) {
  return i18nManager.locale('id').t(`configuration.failed_note.${key}`)
}

async function openItems(requestId: number) {
  return db
    .connection('owner')
    .from('setting_change_items')
    .where({ change_request_id: requestId, is_open: true })
}

/** Replaces the text an item proposes, as if it now fails a copy rule. */
async function setItemValue(requestId: number, value: string) {
  await db
    .connection('owner')
    .from('setting_change_items')
    .where('change_request_id', requestId)
    .update({ new_value: JSON.stringify(value) })
}

const HOUR = 60 * 60 * 1000
const inHours = (hours: number) => new Date(Date.now() + hours * HOUR)

async function requestStatus(requestId: number) {
  const row = await db
    .connection('owner')
    .from('setting_change_requests')
    .where('id', requestId)
    .first()
  return row?.status as string | undefined
}

/** Grants `texts.manage` to Sales in the Peran matrix (the default leaves it out). */
async function salesManageTexts() {
  await db.connection('owner').table('role_powers').insert({
    role: 'sales',
    ability: 'texts.manage',
    granted: true,
    version: 1,
    created_at: new Date(),
    updated_at: new Date(),
  })
  await powerMatrix.check()
}

function setup(group: Group) {
  group.each.setup(async () => {
    powerMatrix.reset()
    texts.clearCache()
    texts.setTtl()
    const truncate = await testUtils.db('owner').truncate()
    await db.connection('owner').from('role_powers').delete()
    return async () => {
      powerMatrix.reset()
      texts.clearCache()
      texts.setTtl()
      await truncate()
    }
  })
}

test.group('Configuration | texts, checks', (group) => {
  setup(group)

  test('the copy rules refuse a text on propose, naming the rules and messages', async ({
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const code = await freshOwnerCode(owner)
    const error = await refused(() =>
      propose(staffOf(owner), [change(TERM, GLOBAL, 'Wali siswa')], { code })
    )
    assert.equal(error?.reason, 'copy_check')
    assert.equal(error?.key, TERM)
    assert.deepEqual(
      (error?.problems ?? []).map((problem: CopyProblem) => [
        problem.rule,
        problem.messageKey,
        problem.params,
      ]),
      [['banned_word', 'configuration.copy_checks.banned_word', { word: 'siswa' }]]
    )
    for (const value of ['Guru kelas...', 'Guru & wali', 'Guru kelas!!', '   ']) {
      assert.equal(
        await refusal(() => summarize(staffOf(owner), [change(TERM, GLOBAL, value)])),
        'copy_check',
        value
      )
    }
    assert.notExists(await stored(TERM))
  })

  test('the placeholders must stay those of the default', async ({ assert }) => {
    const owner = await createStaff(['owner'])
    for (const value of [
      'Terlalu sering mencoba. Tunggu sebentar.',
      'Coba lagi dalam {menit} menit.',
      'Coba lagi dalam {minutes} menit, {name}.',
    ]) {
      const error = await refused(() =>
        summarize(staffOf(owner), [change(THROTTLE, GLOBAL, value)])
      )
      assert.equal(error?.reason, 'copy_check', value)
      assert.deepEqual(
        error?.problems?.map((problem) => [problem.rule, problem.params]),
        [['placeholders', { expected: '{minutes}' }]],
        value
      )
    }
    const sent = await propose(
      staffOf(owner),
      [change(THROTTLE, GLOBAL, 'Tunggu {minutes} menit, lalu coba lagi.')],
      { code: await freshOwnerCode(owner) }
    )
    assert.equal(sent.status, 'applied')
    const translate = await texts.translatorFor(null)
    assert.equal(translate(THROTTLE, { minutes: 5 }), 'Tunggu 5 menit, lalu coba lagi.')
  })

  test('unknown keys, a school text that is no term and bad targets are refused', async ({
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const school = await createSchool('SD Uji Teks')
    const cases: [TextChangeInput, string][] = [
      [change('auth.titles.nothing_here', GLOBAL, 'Masuk'), 'unknown_text'],
      [change('auth.titles', GLOBAL, 'Masuk'), 'unknown_text'],
      [change('Auth.Titles.Login', GLOBAL, 'Masuk'), 'unknown_text'],
      [change(TEXT, at(school), 'Masuk'), 'not_term'],
      [change(TERM, { level: 'region', regionId: 1 } as never, 'Wali kelas'), 'level_not_allowed'],
      [change(TERM, { level: 'school', schoolId: 999_999 }, 'Wali kelas'), 'invalid_value'],
      [{ subject: 'text', key: TERM, target: GLOBAL, value: 5 as never }, 'invalid_value'],
    ]
    for (const [input, reason] of cases) {
      assert.equal(
        await refusal(() => summarize(staffOf(owner), [input])),
        reason,
        JSON.stringify(input)
      )
    }
  })
})

test.group('Configuration | texts, rights and flow', (group) => {
  setup(group)

  test('Pemilik applies at once with a fresh code; versions, history, restore', async ({
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const input = change(TEXT, GLOBAL, 'Masuk ke SIGRAK')
    assert.equal(await refusal(() => propose(staffOf(owner), [input])), 'code_missing')
    const sent = await propose(staffOf(owner), [input], { code: await freshOwnerCode(owner) })
    assert.equal(sent.status, 'applied')
    const row = await stored(TEXT)
    assert.equal(row?.value, 'Masuk ke SIGRAK')
    assert.equal(row?.version, 1)
    assert.equal(row?.default_hash, createHash('sha256').update('Masuk').digest('hex'))
    assert.equal(Number(row?.change_request_id), sent.requestId)
    assert.equal(await applied(null, TEXT), 'Masuk ke SIGRAK')

    // The summary shows the default and the text in force.
    const summary = await summarize(staffOf(owner), [change(TEXT, GLOBAL, 'Masuk akun')])
    const [item] = summary.items
    assert.deepEqual(
      [item.subject, item.current, item.next, item.text],
      ['text', 'Masuk ke SIGRAK', 'Masuk akun', { defaultText: 'Masuk', status: 'active' }]
    )
    assert.equal(summary.route, 'owner_confirm')

    // Reset clears the override; the version keeps rising.
    const cleared = await propose(staffOf(owner), [reset(TEXT, GLOBAL)], {
      code: await freshOwnerCode(owner),
    })
    assert.equal(cleared.status, 'applied')
    assert.notExists(await stored(TEXT))
    assert.isUndefined(await applied(null, TEXT))

    const history = await consoleHistory(owner, { subject: 'text', key: TEXT })
    assert.deepEqual(
      history.versions.map((version) => [version.version, version.value, version.cleared]),
      [
        [2, null, true],
        [1, 'Masuk ke SIGRAK', false],
      ]
    )
    assert.isTrue(history.versions.every((version) => version.restorable))
    const restored = await restoreInputs(staffOf(owner), { versionId: history.versions[1].id })
    assert.deepEqual(restored.inputs, [change(TEXT, GLOBAL, 'Masuk ke SIGRAK')])
    const again = await propose(staffOf(owner), restored.inputs, {
      code: await freshOwnerCode(owner),
      restoreOf: restored.restoreOf,
    })
    assert.equal(again.status, 'applied')
    assert.equal(await storedField('version', TEXT), 3)
  })

  test('Tim SIGRAK waits for Pemilik, even with direct changes on', async ({ assert }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    await staffChangesApplyDirectly()
    const input = change(TEXT, GLOBAL, 'Masuk ke akun')
    const summary = await summarize(staffOf(admin), [input])
    assert.equal(summary.route, 'pending_owner')
    const sent = await propose(staffOf(admin), [input], { reason: 'Uji' })
    assert.equal(sent.status, 'pending_owner')
    assert.notExists(await stored(TEXT))
    assert.equal(await refusal(() => propose(staffOf(admin), [input])), 'already_open')

    assert.equal(
      await refusal(() => decideAsOwner(owner, [sent.requestId], { approve: true })),
      'code_missing'
    )
    const [decided] = await decideAsOwner(owner, [sent.requestId], {
      approve: true,
      code: await freshOwnerCode(owner),
    })
    assert.equal(decided.status, 'applied')
    assert.equal(await storedField('value', TEXT), 'Masuk ke akun')
    assert.equal(await applied(null, TEXT), 'Masuk ke akun')
  })

  test('texts.manage is needed; a school term only within scope, Global for all schools', async ({
    assert,
  }) => {
    const school = await createSchool('SD Uji Cakupan Teks')
    const elsewhere = await createSchool('SD Uji Lain Teks')
    const sales = await createStaff(['sales'], { schoolIds: [school.id] })
    const term = change(TERM, at(school), 'Wali kelas')
    assert.equal(await refusal(() => summarize(staffOf(sales), [term])), 'no_power')

    await salesManageTexts()
    assert.equal(
      await refusal(() => summarize(staffOf(sales), [change(TEXT, GLOBAL, 'Masuk akun')])),
      'out_of_scope'
    )
    assert.equal(
      await refusal(() => summarize(staffOf(sales), [change(TERM, at(elsewhere), 'Wali kelas')])),
      'out_of_scope'
    )
    const sent = await propose(staffOf(sales), [term], {})
    assert.equal(sent.status, 'pending_owner')

    const owner = await createStaff(['owner'])
    const [decided] = await decideAsOwner(owner, [sent.requestId], {
      approve: true,
      code: await freshOwnerCode(owner),
    })
    assert.equal(decided.status, 'applied')
    assert.equal(await storedField('value', TERM, school.id), 'Wali kelas')
    assert.equal(await applied(school.id, TERM), 'Wali kelas')
    assert.isUndefined(await applied(elsewhere.id, TERM))
  })

  test('an operator term waits for the principal; the principal applies at once', async ({
    assert,
  }) => {
    const school = await createSchool('SD Uji Istilah')
    const operator = await createMember(school, 'operator')
    const principal = await createMember(school, 'principal')
    const asOperator = memberOf(school, operator.user.id, 'operator')
    const asPrincipal = memberOf(school, principal.user.id, 'principal')

    const sent = await propose(asOperator, [change(TERM, at(school), 'Wali kelas')], {})
    assert.equal(sent.status, 'pending_principal')
    assert.notExists(await stored(TERM, school.id))
    const decided = await decideAsPrincipal(asPrincipal, sent.requestId, { approve: true })
    assert.equal(decided.status, 'applied')
    assert.equal(await storedField('value', TERM, school.id), 'Wali kelas')

    const own = await propose(asPrincipal, [change(TERM, at(school), 'Guru wali')], {})
    assert.equal(own.status, 'applied')
    assert.equal(await storedField('value', TERM, school.id), 'Guru wali')

    // Reset by the principal: the default applies again.
    const cleared = await propose(asPrincipal, [reset(TERM, at(school))], {})
    assert.equal(cleared.status, 'applied')
    assert.notExists(await stored(TERM, school.id))
    const translate = await texts.translatorFor(school.id)
    assert.equal(translate(TERM), TERM_DEFAULT)

    // The school's own text history restores like its settings.
    const restored = await restoreInputs(asPrincipal, { requestId: own.requestId })
    assert.deepEqual(restored.inputs, [change(TERM, at(school), 'Guru wali')])
  })

  test('a school changes only its own terms, by its operator or principal', async ({ assert }) => {
    const school = await createSchool('SD Uji Hak Teks')
    const elsewhere = await createSchool('SD Uji Hak Lain')
    const teacher = await createMember(school, 'teacher')
    const operator = await createMember(school, 'operator')
    const asTeacher = memberOf(school, teacher.user.id, 'teacher')
    const asOperator = memberOf(school, operator.user.id, 'operator')

    assert.equal(
      await refusal(() => propose(asTeacher, [change(TERM, at(school), 'Wali kelas')], {})),
      'no_power'
    )
    assert.equal(
      await refusal(() => propose(asOperator, [change(TERM, at(elsewhere), 'Wali kelas')], {})),
      'out_of_scope'
    )
    assert.equal(
      await refusal(() => propose(asOperator, [change(TERM, GLOBAL, 'Wali kelas')], {})),
      'out_of_scope'
    )
    assert.equal(
      await refusal(() => propose(asOperator, [change(TEXT, at(school), 'Masuk akun')], {})),
      'not_term'
    )
    // A principal decides only its own school's request.
    const sent = await propose(asOperator, [change(TERM, at(school), 'Wali kelas')], {})
    const stranger = await createMember(elsewhere, 'principal')
    const result = await decideAsPrincipal(
      memberOf(elsewhere, stranger.user.id, 'principal'),
      sent.requestId,
      { approve: true }
    ).catch((error) => error)
    assert.notEqual((result as { status?: string }).status, 'applied')
    assert.equal(await requestStatus(sent.requestId), 'pending_principal')
    assert.notExists(await stored(TERM, school.id))
  })
})

test.group('Configuration | texts, applied', (group) => {
  setup(group)

  test('flagged and orphaned overrides are never applied', async ({ assert }) => {
    const school = await createSchool('SD Uji Status')
    const owner = await createStaff(['owner'])
    // Written for an older default: Teks bawaan berubah.
    await writeRaw(TEXT, 'Masuk lama', null, 'Masuk dulu')
    // A key the lang files no longer have, and a school row on a key that is no term.
    await writeRaw('auth.titles.gone_away', 'Hilang', null, 'Hilang')
    await writeRaw('auth.titles.staff_login', 'Masuk konsol', school.id, 'Masuk ke konsol')
    // Active ones apply, the school's over Global.
    await writeRaw(TERM, 'Wali kelas', null, TERM_DEFAULT)
    await writeRaw(TERM, 'Guru wali', school.id, TERM_DEFAULT)

    const global = await texts.overridesFor(null)
    assert.deepEqual([...global.entries()], [[TERM, 'Wali kelas']])
    const own = await texts.overridesFor(school.id)
    assert.deepEqual([...own.entries()], [[TERM, 'Guru wali']])

    const summary = await summarize(staffOf(owner), [change(TEXT, GLOBAL, 'Masuk baru')])
    assert.deepEqual(
      [summary.items[0].current, summary.items[0].text],
      ['Masuk', { defaultText: 'Masuk', status: 'default_changed' }]
    )
    // Saving again writes the current default's hash, and the text applies.
    await propose(staffOf(owner), [change(TEXT, GLOBAL, 'Masuk baru')], {
      code: await freshOwnerCode(owner),
    })
    assert.equal(
      await storedField('default_hash', TEXT),
      createHash('sha256').update('Masuk').digest('hex')
    )
    assert.equal(await applied(null, TEXT), 'Masuk baru')
  })

  test('the cache follows the stamps', async ({ assert }) => {
    const school = await createSchool('SD Uji Cache')
    await writeRaw(TERM, 'Wali kelas', null, TERM_DEFAULT)
    assert.equal(await applied(school.id, TERM), 'Wali kelas')

    // Another process writes: this one keeps its copy until the TTL, then sees the stamp.
    await db
      .connection('owner')
      .from('text_overrides')
      .whereNull('school_id')
      .update({ value: 'Guru wali', version: 2 })
    assert.equal(await applied(school.id, TERM), 'Wali kelas')
    texts.expire()
    assert.equal(await applied(school.id, TERM), 'Guru wali')

    // A school row bumps the school's stamp only; the Global copy stays.
    await writeRaw(TERM, 'Guru pendamping', school.id, TERM_DEFAULT)
    texts.expire()
    assert.equal(await applied(school.id, TERM), 'Guru pendamping')
    assert.equal(await applied(null, TERM), 'Guru wali')

    // A change through the flow clears the cache at once.
    const principal = await createMember(school, 'principal')
    await propose(memberOf(school, principal.user.id, 'principal'), [reset(TERM, at(school))], {})
    assert.equal(await applied(school.id, TERM), 'Guru wali')
  })

  test('the messages prop merges the school’s terms and the Global texts', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Uji Pesan')
    const elsewhere = await createSchool('SD Uji Pesan Lain')
    const member = await createMember(school, 'teacher')
    const other = await createMember(elsewhere, 'teacher')
    await writeRaw(TERM, 'Wali kelas', null, TERM_DEFAULT)
    await writeRaw(TERM, 'Guru wali', school.id, TERM_DEFAULT)
    await writeRaw('nav.sign_out', 'Keluar akun', null, 'Keluar')
    // Not applied: written for an older default.
    await writeRaw('errors.general', 'Lama', null, 'Teks lama')

    const own = await inertiaPage(client, await signIn(client, 'app', member.user.email), '/akun')
    assert.equal(own.inertiaProps.messages[TERM], 'Guru wali')
    assert.equal(own.inertiaProps.messages['nav.sign_out'], 'Keluar akun')
    assert.notEqual(own.inertiaProps.messages['errors.general'], 'Lama')
    // Untouched keys keep the lang file.
    assert.equal(own.inertiaProps.messages['common.terms.homeroom_teacher.mi'], 'Wali kelas')

    const theirs = await inertiaPage(client, await signIn(client, 'app', other.user.email), '/akun')
    assert.equal(theirs.inertiaProps.messages[TERM], 'Wali kelas')
    assert.equal(theirs.inertiaProps.messages['nav.sign_out'], 'Keluar akun')
  })
})

test.group('Configuration | texts, versions, schedule and failures', (group) => {
  setup(group)

  test('a moved version: changed_meanwhile at propose, stale at apply', async ({ assert }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    await propose(staffOf(owner), [change(TEXT, GLOBAL, 'Masuk ke SIGRAK')], {
      code: await freshOwnerCode(owner),
    })
    assert.equal(await storedField('version', TEXT), 1)

    // Drafted on version 0, proposed after version 1 was applied.
    assert.equal(
      await refusal(() =>
        propose(staffOf(admin), [{ ...change(TEXT, GLOBAL, 'Masuk akun'), baseVersion: 0 }], {})
      ),
      'changed_meanwhile'
    )

    // Waiting on version 1; the text moves on before Pemilik decides.
    const sent = await propose(
      staffOf(admin),
      [{ ...change(TEXT, GLOBAL, 'Masuk akun'), baseVersion: 1 }],
      {}
    )
    assert.equal(sent.status, 'pending_owner')
    await db
      .connection('owner')
      .from('text_overrides')
      .where('lang_key', TEXT)
      .whereNull('school_id')
      .update({ value: 'Masuk lagi', version: 2 })
    const [decided] = await decideAsOwner(owner, [sent.requestId], {
      approve: true,
      code: await freshOwnerCode(owner),
    })
    // A moved text keeps the usulan waiting for Pemilik's look (D-592).
    assert.equal(decided.status, 'changed')
    assert.equal(await requestStatus(sent.requestId), 'pending_owner')
    assert.lengthOf(await openItems(sent.requestId), 1)
    assert.equal(await storedField('value', TEXT), 'Masuk lagi')
    assert.equal(await storedField('version', TEXT), 2)

    // Accepted with the fingerprint Pemilik saw, it is rebased on version 2 and applies.
    const seen = await consoleRequest(owner, sent.requestId)
    const [accepted] = await decideAsOwner(owner, [sent.requestId], {
      approve: true,
      code: await freshOwnerCode(owner),
      acceptChanged: [{ id: sent.requestId, fingerprint: seen!.fingerprint }],
    })
    assert.equal(accepted.status, 'applied')
    assert.equal(await storedField('value', TEXT), 'Masuk akun')
    assert.equal(await storedField('version', TEXT), 3)
  })

  test('Pemilik’s own change supersedes a text request waiting for Pemilik', async ({ assert }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const school = await createSchool('SD Uji Gantikan')
    const waiting = await propose(staffOf(admin), [change(TEXT, GLOBAL, 'Masuk akun')], {})
    const term = await propose(staffOf(admin), [change(TERM, at(school), 'Wali kelas')], {})
    const global = await propose(staffOf(admin), [change(TERM, GLOBAL, 'Wali kelas')], {})
    assert.equal(waiting.status, 'pending_owner')

    const own = await propose(staffOf(owner), [change(TEXT, GLOBAL, 'Masuk ke SIGRAK')], {
      code: await freshOwnerCode(owner),
    })
    assert.equal(own.status, 'applied')
    const closed = await requestRow(waiting.requestId)
    assert.equal(closed.status, 'superseded')
    assert.equal(closed.decision_note, `#${own.requestId}`)
    assert.lengthOf(await openItems(waiting.requestId), 0)
    assert.equal(await storedField('value', TEXT), 'Masuk ke SIGRAK')

    // Only the same key at the same target: the school's term and the Global term still wait.
    assert.equal(await requestStatus(term.requestId), 'pending_owner')
    assert.equal(await requestStatus(global.requestId), 'pending_owner')
    const ownTerm = await propose(staffOf(owner), [change(TERM, at(school), 'Guru wali')], {
      code: await freshOwnerCode(owner),
    })
    assert.equal(await requestStatus(term.requestId), 'superseded')
    const replaced = await requestRow(term.requestId)
    assert.equal(replaced.decision_note, `#${ownTerm.requestId}`)
    assert.equal(await requestStatus(global.requestId), 'pending_owner')
  })

  test('a scheduled text applies at its start on a right checked again', async ({ assert }) => {
    const owner = await createStaff(['owner'])
    const school = await createSchool('SD Uji Jadwal Teks')
    const elsewhere = await createSchool('SD Uji Jadwal Lain')
    const principal = await createMember(school, 'principal')
    const operator = await createMember(elsewhere, 'operator')
    const leaving = await createMember(elsewhere, 'principal')

    const global = await propose(staffOf(owner), [change(TEXT, GLOBAL, 'Masuk ke SIGRAK')], {
      code: await freshOwnerCode(owner),
      startsAt: inHours(1),
    })
    const own = await propose(
      memberOf(school, principal.user.id, 'principal'),
      [change(TERM, at(school), 'Wali kelas')],
      { startsAt: inHours(1) }
    )
    const approved = await propose(
      memberOf(elsewhere, operator.user.id, 'operator'),
      [change(TERM, at(elsewhere), 'Guru wali')],
      { startsAt: inHours(1) }
    )
    const decided = await decideAsPrincipal(
      memberOf(elsewhere, leaving.user.id, 'principal'),
      approved.requestId,
      { approve: true }
    )
    assert.deepEqual(
      [global.status, own.status, decided.status],
      ['scheduled', 'scheduled', 'scheduled']
    )
    assert.notExists(await stored(TEXT))
    assert.notExists(await stored(TERM, school.id))

    // The approving principal leaves office before the start.
    await db
      .connection('owner')
      .from('school_memberships')
      .where('id', leaving.membership.id)
      .update({ status: 'ended', ended_on: '2026-12-01' })
    // Not due yet: nothing happens.
    assert.deepEqual(await applyScheduledChanges(new Date()), [])

    const results = await applyScheduledChanges(inHours(2))
    assert.sameDeepMembers(results, [
      { requestId: global.requestId, status: 'applied' },
      { requestId: own.requestId, status: 'applied' },
      { requestId: approved.requestId, status: 'failed' },
    ])
    assert.equal(await storedField('value', TEXT), 'Masuk ke SIGRAK')
    assert.equal(await storedField('value', TERM, school.id), 'Wali kelas')
    assert.equal(await applied(school.id, TERM), 'Wali kelas')
    assert.notExists(await stored(TERM, elsewhere.id))
    const failed = await requestRow(approved.requestId)
    assert.equal(failed.decision_note, failedNote('approver_inactive'))
    assert.lengthOf(await openItems(approved.requestId), 0)
  })

  test('a text that fails a copy rule at the decision: failed for Pemilik, refused for the principal', async ({
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const school = await createSchool('SD Uji Kaidah')
    const operator = await createMember(school, 'operator')
    const principal = await createMember(school, 'principal')

    // Waiting for Pemilik; the text no longer passes the rules when it is decided.
    const sent = await propose(staffOf(admin), [change(TEXT, GLOBAL, 'Masuk akun')], {})
    await setItemValue(sent.requestId, 'Masuk siswa')
    const [decided] = await decideAsOwner(owner, [sent.requestId], {
      approve: true,
      code: await freshOwnerCode(owner),
    })
    assert.equal(decided.status, 'failed')
    const closed = await requestRow(sent.requestId)
    assert.equal(closed.status, 'failed')
    assert.equal(closed.decision_note, failedNote('copy_check'))
    assert.lengthOf(await openItems(sent.requestId), 0)
    assert.notExists(await stored(TEXT))

    // Waiting for the principal: the approval is refused with the rule, the request still waits.
    const asked = await propose(
      memberOf(school, operator.user.id, 'operator'),
      [change(TERM, at(school), 'Wali kelas')],
      {}
    )
    assert.equal(asked.status, 'pending_principal')
    await setItemValue(asked.requestId, 'Wali siswa')
    const error = await refused(() =>
      decideAsPrincipal(memberOf(school, principal.user.id, 'principal'), asked.requestId, {
        approve: true,
      })
    )
    assert.equal(error?.reason, 'copy_check')
    assert.deepEqual(
      error?.problems?.map((problem) => [problem.rule, problem.params]),
      [['banned_word', { word: 'siswa' }]]
    )
    assert.equal(await requestStatus(asked.requestId), 'pending_principal')
    assert.lengthOf(await openItems(asked.requestId), 1)
    assert.notExists(await stored(TERM, school.id))
  })

  test('a text with hidden or control characters is refused on propose', async ({ assert }) => {
    const owner = await createStaff(['owner'])
    for (const value of ['Guru\u200Bkelas', 'Guru \u202Ekelas', 'Guru\tkelas', 'Guru\u0000kelas']) {
      const error = await refused(() => summarize(staffOf(owner), [change(TERM, GLOBAL, value)]))
      assert.equal(error?.reason, 'copy_check', JSON.stringify(value))
      assert.include(
        (error?.problems ?? []).map((problem) => problem.rule),
        'hidden_characters',
        JSON.stringify(value)
      )
    }
    // A newline stays (line ends are unified first).
    const sent = await propose(
      staffOf(owner),
      [change(THROTTLE, GLOBAL, 'Tunggu sebentar.\r\nCoba lagi dalam {minutes} menit.')],
      {
        code: await freshOwnerCode(owner),
      }
    )
    assert.equal(sent.status, 'applied')
    assert.equal(
      await storedField('value', THROTTLE),
      'Tunggu sebentar.\nCoba lagi dalam {minutes} menit.'
    )
  })

  test('a read error keeps the last loaded overrides without an error', async ({ assert }) => {
    const school = await createSchool('SD Uji Gangguan')
    await writeRaw(TERM, 'Wali kelas', null, TERM_DEFAULT)
    await writeRaw(TERM, 'Guru wali', school.id, TERM_DEFAULT)
    assert.equal(await applied(null, TERM), 'Wali kelas')
    assert.equal(await applied(school.id, TERM), 'Guru wali')

    const target = db as unknown as { connection: typeof db.connection }
    const connection = target.connection
    target.connection = () => {
      throw new Error('connection lost')
    }
    try {
      texts.expire()
      assert.equal(await applied(null, TERM), 'Wali kelas')
      assert.equal(await applied(school.id, TERM), 'Guru wali')
      const translate = await texts.translatorFor(school.id)
      assert.equal(translate(TERM), 'Guru wali')
      // Nothing loaded yet: the lang file, still without an error.
      texts.clearCache()
      const none = await texts.overridesFor(school.id)
      assert.equal(none.size, 0)
      assert.equal((await texts.translatorFor(null))(TERM), TERM_DEFAULT)
    } finally {
      target.connection = connection
    }
    texts.expire()
    assert.equal(await applied(school.id, TERM), 'Guru wali')
  })
})
