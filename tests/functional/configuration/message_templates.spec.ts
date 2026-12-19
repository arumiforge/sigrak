import { test } from '@japa/runner'
import type { Group } from '@japa/runner/core'
import testUtils from '@adonisjs/core/services/test_utils'
import i18nManager from '@adonisjs/i18n/services/main'
import limiter from '@adonisjs/limiter/services/main'
import db from '@adonisjs/lucid/services/db'
import type { ApiClient } from '@japa/api-client'
import { hosts } from '#config/hosts'
import { sessionCookieNames } from '#config/session'
import {
  ChangeRefusedException,
  consoleRequest,
  decideAsOwner,
  propose,
  summarize,
  type Proposer,
} from '#configuration/changes'
import { consoleHistory, restoreInputs } from '#configuration/history'
import {
  exportableValues,
  exportPackage,
  importPackage,
  PackageRefusedException,
  signPackage,
  type AnyPackageItem,
} from '#configuration/packages'
import type { EmailBody, TemplateBody } from '#configuration/templates/body'
import type { TemplateChangeInput } from '#configuration/templates/flow'
import { defaultHashOf, fileDefaultOf, templateNameKey } from '#configuration/templates/registry'
import { messageTemplates } from '#configuration/templates/resolver'
import type { TemplateTarget } from '#configuration/templates/store'
import { texts } from '#configuration/texts'
import Region from '#models/region'
import StaffRoleAssignment from '#models/staff_role_assignment'
import { seedRegionList } from '#regions/region_list'
import type StaffUser from '#models/staff_user'
import env from '#start/env'
import { powerMatrix } from '#staff/power_matrix'
import { cookieOf, inertiaPage, signIn, type Session } from '#tests/accounts'
import { createSchool, createStaff, testRegions, visit } from '#tests/helpers'
import { freshOwnerCode } from '#tests/settings'
import { pendingApplication } from '../early_access/fixtures.js'

/**
 * Message templates (RS-76 part a, D-585): a body through the change
 * flow (save, reset as retiring, versions, history and restore), the
 * rights for Nasional and a Wilayah, a request that waited while the
 * code default or the version moved, the resolver the mails read, and
 * the Templat console (list, editor, checks, preview, proposal).
 */

const RESET = 'email.password_reset'
/** Sent on behalf of one school, so it takes a Wilayah version (D-585). */
const HELP = 'email.help_reply'
const WA = 'whatsapp.early_access_reply'
const LIST = '/templat'
const SUMMARY = '/pengaturan/ringkasan'
const GLOBAL: TemplateTarget = { level: 'global' }
const PACKAGE_KEY = `fake-package-key-${'0'.repeat(32)}`

const t = (key: string, values?: Record<string, unknown>) => i18nManager.locale('id').t(key, values)

function staffOf(staff: StaffUser): Proposer {
  return { kind: 'staff', staff }
}

function resetMail(heading: string): EmailBody {
  return { ...(fileDefaultOf(RESET) as EmailBody), heading }
}

function helpMail(heading: string): EmailBody {
  return { ...(fileDefaultOf(HELP) as EmailBody), heading }
}

function save(key: string, target: TemplateTarget, body: TemplateBody): TemplateChangeInput {
  return { subject: 'template', key, target, body }
}

function retire(key: string, target: TemplateTarget): TemplateChangeInput {
  return { subject: 'template', key, target, clear: true }
}

async function refusal(work: () => Promise<unknown>) {
  try {
    await work()
  } catch (error) {
    if (error instanceof ChangeRefusedException) return error.reason
    throw error
  }
  return null
}

async function rows(key: string) {
  return (await db
    .connection('owner')
    .from('template_versions')
    .where('template_key', key)
    .orderBy('id')
    .select('region_id', 'version', 'status', 'body', 'default_hash', 'change_request_id')) as {
    region_id: number | null
    version: number
    status: string
    body: TemplateBody
    default_hash: string
    change_request_id: number | null
  }[]
}

async function writeRaw(
  key: string,
  body: TemplateBody,
  options: { regionId?: number | null; version?: number; hash?: string } = {}
) {
  const [row] = (await db
    .connection('owner')
    .table('template_versions')
    .insert({
      template_kind: 'message',
      template_key: key,
      region_id: options.regionId ?? null,
      version: options.version ?? 1,
      body: JSON.stringify(body),
      status: 'active',
      default_hash: options.hash ?? defaultHashOf(key),
      created_at: new Date(),
      updated_at: new Date(),
    })
    .returning('id')) as { id: number | string }[]
  messageTemplates.clearCache()
  return Number(row.id)
}

async function packageRefusal(work: () => Promise<unknown>) {
  try {
    await work()
  } catch (error) {
    if (error instanceof PackageRefusedException) return error.reason
    throw error
  }
  return null
}

async function resetHeading(schoolId: number | null) {
  const writer = await messageTemplates.writerFor(schoolId)
  return writer.content(RESET, { nama: 'Bu Rina', batas_waktu: '5/12' }, 'https://x.test').heading
}

async function helpHeading(schoolId: number | null) {
  const writer = await messageTemplates.writerFor(schoolId)
  return writer.content(HELP, { nama: 'Bu Rina' }, 'https://x.test').heading
}

/** A JSON POST as the page sends it, with the CSRF token of a console GET in the same session. */
async function postJson(
  client: ApiClient,
  session: Session,
  path: string,
  data: Record<string, unknown>
) {
  const page = await visit(client, session.area, '/', cookieOf(session))
  const token = page.cookie('XSRF-TOKEN')?.value as string | undefined
  if (!token) throw new Error('No CSRF cookie')
  const name = sessionCookieNames[session.area]
  const sessionId = (page.cookie(name)?.value as string) ?? session.sessionId
  const response = await client
    .post(path)
    .header('host', hosts[session.area])
    .header('x-csrf-token', token)
    .header('accept', 'application/json')
    .withCookie(name, sessionId)
    .json(data)
    .redirects(0)
  const next = (response.cookie(name)?.value as string) ?? sessionId
  return { response, session: { area: session.area, sessionId: next } as Session }
}

function setup(group: Group) {
  group.each.setup(async () => {
    powerMatrix.reset()
    texts.clearCache()
    messageTemplates.clearCache()
    messageTemplates.setTtl(0)
    await limiter.clear(['memory'])
    const truncate = await testUtils.db('owner').truncate()
    await db.connection('owner').from('role_powers').delete()
    return async () => {
      powerMatrix.reset()
      messageTemplates.clearCache()
      messageTemplates.setTtl()
      await truncate()
    }
  })
}

test.group('Message templates | change flow', (group) => {
  setup(group)

  test('Pemilik saves, saves again, resets and restores; the mail follows', async ({ assert }) => {
    const owner = await createStaff(['owner'])
    const defaultHeading = await resetHeading(null)
    assert.equal(defaultHeading, 'Halo, Bu Rina')

    const first = resetMail('Salam, {nama}')
    const summary = await summarize(staffOf(owner), [save(RESET, GLOBAL, first)])
    const [item] = summary.items
    assert.equal(item.subject, 'template')
    assert.deepEqual(item.template, { nameKey: templateNameKey(RESET), status: null })
    assert.deepEqual(item.current, fileDefaultOf(RESET) as never)
    assert.deepEqual(item.next, first as never)
    assert.equal(summary.route, 'owner_confirm')

    const sent = await propose(staffOf(owner), [save(RESET, GLOBAL, first)], {
      code: await freshOwnerCode(owner),
    })
    assert.equal(sent.status, 'applied')
    let stored = await rows(RESET)
    assert.lengthOf(stored, 1)
    assert.deepEqual(
      [stored[0].region_id, stored[0].version, stored[0].status, stored[0].default_hash],
      [null, 1, 'active', defaultHashOf(RESET)]
    )
    assert.deepEqual(stored[0].body, first)
    assert.equal(Number(stored[0].change_request_id), sent.requestId)
    assert.equal(await resetHeading(null), 'Salam, Bu Rina')

    // The same body again is no change.
    assert.equal(
      await refusal(() => summarize(staffOf(owner), [save(RESET, GLOBAL, first)])),
      'no_change'
    )

    // A second save retires the first.
    await propose(staffOf(owner), [save(RESET, GLOBAL, resetMail('Yth. {nama}'))], {
      code: await freshOwnerCode(owner),
    })
    stored = await rows(RESET)
    assert.deepEqual(
      stored.map((row) => [row.version, row.status]),
      [
        [1, 'retired'],
        [2, 'active'],
      ]
    )
    assert.equal(await resetHeading(null), 'Yth. Bu Rina')

    // Reset retires the active row; the version keeps rising in the history.
    const cleared = await propose(staffOf(owner), [retire(RESET, GLOBAL)], {
      code: await freshOwnerCode(owner),
    })
    assert.equal(cleared.status, 'applied')
    const retired = await rows(RESET)
    assert.isTrue(retired.every((row) => row.status === 'retired'))
    assert.equal(await resetHeading(null), defaultHeading)
    assert.equal(
      await refusal(() => summarize(staffOf(owner), [retire(RESET, GLOBAL)])),
      'no_change'
    )

    const history = await consoleHistory(owner, { subject: 'template', key: RESET })
    assert.deepEqual(
      history.versions.map((version) => [version.version, version.cleared, version.templateName]),
      [
        [3, true, templateNameKey(RESET)],
        [2, false, templateNameKey(RESET)],
        [1, false, templateNameKey(RESET)],
      ]
    )
    assert.isTrue(history.versions.every((version) => version.restorable))
    const restored = await restoreInputs(staffOf(owner), { versionId: history.versions[2].id })
    assert.deepEqual(restored.inputs, [save(RESET, GLOBAL, first)])
    await propose(staffOf(owner), restored.inputs, {
      code: await freshOwnerCode(owner),
      restoreOf: restored.restoreOf,
    })
    stored = await rows(RESET)
    assert.deepEqual(stored.at(-1)?.version, 4)
    assert.equal(await resetHeading(null), 'Salam, Bu Rina')
  })

  test('the rules refuse a body with its problems; unknown keys and levels are refused', async ({
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    let problems: unknown
    try {
      await summarize(staffOf(owner), [save(RESET, GLOBAL, resetMail('Halo, {nama_sekolah}'))])
    } catch (error) {
      assert.instanceOf(error, ChangeRefusedException)
      const refused = error as ChangeRefusedException
      assert.equal(refused.reason, 'copy_check')
      problems = refused.templateProblems?.map((problem) => [problem.path, problem.rule])
    }
    assert.deepEqual(problems, [['heading', 'unknown_field']])
    const cases: [TemplateChangeInput, string][] = [
      [save('email.nothing', GLOBAL, resetMail('Halo')), 'unknown_template'],
      [
        save(RESET, { level: 'school', schoolId: 1 } as never, resetMail('Halo')),
        'level_not_allowed',
      ],
      [save(HELP, { level: 'regency', regionId: 999_999 }, helpMail('Halo')), 'invalid_value'],
      // A template sent to a person takes Nasional only (D-585).
      [
        save(RESET, { level: 'regency', regionId: 999_999 }, resetMail('Halo')),
        'level_not_allowed',
      ],
      [retire(RESET, { level: 'province', regionId: 1 }), 'level_not_allowed'],
    ]
    for (const [input, reason] of cases) {
      assert.equal(await refusal(() => summarize(staffOf(owner), [input])), reason)
    }
    assert.lengthOf(await rows(RESET), 0)
  })

  test('Tim SIGRAK waits for Pemilik; a Wilayah needs the power there, Nasional every school', async ({
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const { province, regency } = await testRegions()
    const regional = await createStaff(['admin'], { regionIds: [regency.id] })
    const support = await createStaff(['support'])
    const here: TemplateTarget = { level: 'regency', regionId: regency.id }
    const above: TemplateTarget = { level: 'province', regionId: province.id }
    const body = helpMail('Salam dari Wilayah, {nama}')

    assert.equal(
      await refusal(() => summarize(staffOf(support), [save(HELP, GLOBAL, body)])),
      'no_power'
    )
    assert.equal(
      await refusal(() => summarize(staffOf(regional), [save(HELP, GLOBAL, body)])),
      'out_of_scope'
    )
    assert.equal(
      await refusal(() => summarize(staffOf(regional), [save(HELP, above, body)])),
      'out_of_scope'
    )
    // The password reset goes to a person: no Wilayah version, even within the power's area.
    assert.equal(
      await refusal(() =>
        propose(staffOf(regional), [save(RESET, here, resetMail('Salam, {nama}'))], {
          reason: 'Uji',
        })
      ),
      'level_not_allowed'
    )
    const sent = await propose(staffOf(regional), [save(HELP, here, body)], { reason: 'Uji' })
    assert.equal(sent.status, 'pending_owner')
    assert.lengthOf(await rows(HELP), 0)
    const adminSent = await propose(staffOf(admin), [save(WA, GLOBAL, { text: 'Halo, {nama}.' })])
    assert.equal(adminSent.status, 'pending_owner')

    const decided = await decideAsOwner(owner, [sent.requestId!, adminSent.requestId!], {
      approve: true,
      code: await freshOwnerCode(owner),
    })
    assert.deepEqual(
      decided.map((entry) => entry.status),
      ['applied', 'applied']
    )
    const [regionRow] = await rows(HELP)
    assert.equal(Number(regionRow.region_id), regency.id)

    // A school in the regency gets the Wilayah's mail; one without a region row Nasional's.
    const school = await createSchool('SD Templat')
    assert.equal(await helpHeading(school.id), 'Salam dari Wilayah, Bu Rina')
    assert.equal(await helpHeading(null), 'Halo, Bu Rina')
    assert.equal(await messageTemplates.whatsAppText(WA, { nama: 'Pak Guru' }), 'Halo, Pak Guru.')
  })

  test('a request fails when the code default moved, and goes stale when the version did', async ({
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const moved = await propose(staffOf(admin), [save(RESET, GLOBAL, resetMail('Salam, {nama}'))])
    await db
      .connection('owner')
      .from('setting_change_items')
      .where('change_request_id', moved.requestId!)
      .update({ default_hash: 'f'.repeat(64) })
    const [failed] = await decideAsOwner(owner, [moved.requestId!], {
      approve: true,
      code: await freshOwnerCode(owner),
    })
    assert.equal(failed.status, 'failed')
    const note = await db
      .connection('owner')
      .from('setting_change_requests')
      .where('id', moved.requestId!)
      .first()
    assert.equal(note.decision_note, t('configuration.failed_note.template_default_changed'))

    const waiting = await propose(staffOf(admin), [save(RESET, GLOBAL, resetMail('Yth. {nama}'))])
    await writeRaw(RESET, resetMail('Dari luar, {nama}'))
    const [stale] = await decideAsOwner(owner, [waiting.requestId!], {
      approve: true,
      code: await freshOwnerCode(owner),
    })
    // A moved body keeps the usulan waiting for Pemilik's look (D-592).
    assert.equal(stale.status, 'changed')
    assert.lengthOf(await rows(RESET), 1)

    // Accepted with the fingerprint Pemilik saw, it is rebased on the body now and applies.
    const seen = await consoleRequest(owner, waiting.requestId!)
    const [applied] = await decideAsOwner(owner, [waiting.requestId!], {
      approve: true,
      code: await freshOwnerCode(owner),
      acceptChanged: [{ id: waiting.requestId!, fingerprint: seen!.fingerprint }],
    })
    assert.equal(applied.status, 'applied')
    const all = await rows(RESET)
    const live = all.filter((row) => row.change_request_id !== null)
    assert.lengthOf(live, 1)
    assert.equal((live[0].body as EmailBody).heading, 'Yth. {nama}')
  })

  test('a version saved for an older default is not sent; it waits for a look', async ({
    assert,
  }) => {
    await writeRaw(RESET, resetMail('Lama, {nama}'), { hash: 'a'.repeat(64) })
    assert.equal(await resetHeading(null), 'Halo, Bu Rina')
    const owner = await createStaff(['owner'])
    const summary = await summarize(staffOf(owner), [
      save(RESET, GLOBAL, resetMail('Lama, {nama}')),
    ])
    // Saving the same body again is a change: it confirms the body for the new default.
    assert.deepEqual(summary.items[0].template, {
      nameKey: templateNameKey(RESET),
      status: 'default_changed',
    })
    await propose(staffOf(owner), [save(RESET, GLOBAL, resetMail('Lama, {nama}'))], {
      code: await freshOwnerCode(owner),
    })
    assert.equal(await resetHeading(null), 'Lama, Bu Rina')
  })

  test('a Wilayah item of a template sent to a person fails at apply and is not restorable', async ({
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const { regency } = await testRegions()
    const regional = await createStaff(['admin'], { regionIds: [regency.id] })
    const here: TemplateTarget = { level: 'regency', regionId: regency.id }

    // A request that waited from before D-585: its item names the password reset at a Wilayah.
    const waiting = await propose(
      staffOf(regional),
      [save(HELP, here, helpMail('Salam, {nama}'))],
      {
        reason: 'Uji',
      }
    )
    await db
      .connection('owner')
      .from('setting_change_items')
      .where('change_request_id', waiting.requestId!)
      .update({
        subject_key: RESET,
        new_value: JSON.stringify(resetMail('Salam, {nama}')),
        default_hash: defaultHashOf(RESET),
      })
    const [failed] = await decideAsOwner(owner, [waiting.requestId!], {
      approve: true,
      code: await freshOwnerCode(owner),
    })
    assert.equal(failed.status, 'failed')
    assert.lengthOf(await rows(RESET), 0)

    // A stored Wilayah version of it in the history is shown, but never restored.
    const applied = await propose(staffOf(owner), [save(HELP, here, helpMail('Salam, {nama}'))], {
      code: await freshOwnerCode(owner),
    })
    assert.equal(applied.status, 'applied')
    await db
      .connection('owner')
      .from('config_versions')
      .where({ change_request_id: applied.requestId!, subject_kind: 'template' })
      .update({ subject_key: RESET, value: JSON.stringify(resetMail('Salam, {nama}')) })
    const history = await consoleHistory(owner, { subject: 'template', key: RESET })
    assert.lengthOf(history.versions, 1)
    assert.isFalse(history.versions[0].restorable)
    assert.equal(
      await refusal(() => restoreInputs(staffOf(owner), { versionId: history.versions[0].id })),
      'restore_unavailable'
    )
  })
})

test.group('Message templates | Templat console', (group) => {
  setup(group)

  test('reading needs settings.view or message_templates.manage; changing the power', async ({
    client,
    assert,
  }) => {
    const support = await createStaff(['support'])
    const supportSession = await signIn(client, 'admin', support.email)
    const forbidden = await visit(client, 'admin', LIST, cookieOf(supportSession))
    assert.equal(forbidden.status(), 403)
    for (const path of [LIST, `${LIST}/periksa`, `${LIST}/pratinjau`]) {
      const { response } = await postJson(client, supportSession, path, { key: RESET, body: {} })
      assert.equal(response.status(), 403, path)
    }

    const { regency } = await testRegions()
    const regional = await createStaff(['admin'], { regionIds: [regency.id] })
    const session = await signIn(client, 'admin', regional.email)
    const list = await inertiaPage(client, session, LIST)
    assert.deepEqual((list.inertiaProps as any).can, { manage: true })
    const national = await inertiaPage(client, session, `${LIST}/${RESET}`)
    assert.deepEqual((national.inertiaProps as any).can, { manage: false })
    const own = await inertiaPage(client, session, `${LIST}/${HELP}?konteks=wilayah-${regency.id}`)
    assert.deepEqual((own.inertiaProps as any).can, { manage: true })
    assert.isFalse((own.inertiaProps as any).nationalOnly)
    // Without `konteks` the editor reads the resolved context (D-590): this
    // Admin's home is the regency, where a template sent to a person is Nasional only.
    assert.isTrue((national.inertiaProps as any).nationalOnly)
    assert.equal((national.inertiaProps as any).target.level, 'global')
    // A template sent to a person has no Wilayah editor (D-585): Nasional's
    // editor opens on the same URL, marked `nationalOnly` (RS-77).
    const personalPath = `${LIST}/${RESET}?konteks=wilayah-${regency.id}`
    const personalVisit = await visit(client, 'admin', personalPath, cookieOf(session))
    assert.equal(personalVisit.status(), 200)
    const personal = await inertiaPage(client, session, personalPath)
    assert.isTrue((personal.inertiaProps as any).nationalOnly)
    assert.equal((personal.inertiaProps as any).target.level, 'global')
    assert.deepEqual((personal.inertiaProps as any).can, { manage: false })
    const atGlobal = await inertiaPage(client, session, `${LIST}/${HELP}?konteks=global`)
    assert.isFalse((atGlobal.inertiaProps as any).nationalOnly)

    const unknown = await visit(client, 'admin', `${LIST}/email.nothing`, cookieOf(session))
    assert.equal(unknown.status(), 404)
    // A Wilayah outside the scope (or gone) is never opened: the context falls back (D-590).
    const nowhere = await inertiaPage(client, session, `${LIST}/${HELP}?konteks=wilayah-999999`)
    assert.equal(nowhere.status(), 200)
    assert.deepInclude((nowhere.inertiaProps as any).target, { regionId: regency.id })
  })

  test('the editor follows the resolved console context; a Sekolah opens the level that applies', async ({
    client,
    assert,
  }) => {
    const { regency } = await testRegions()
    const school = await createSchool('SD Templat')
    await seedRegionList(db.connection('owner'), {
      kemendagriCode: '34',
      dapodikCode: '040000',
      name: 'Provinsi Lain',
      children: [{ kemendagriCode: '34.98', name: 'Seberang', regencyKind: 'kota', children: [] }],
    })
    const foreign = await Region.findByOrFail('kemendagriCode', '34.98')
    const regional = await createStaff(['admin'], { regionIds: [regency.id] })
    const session = await signIn(client, 'admin', regional.email)
    const propsOf = async (path: string) => {
      const page = await inertiaPage(client, session, path)
      return page.inertiaProps as any
    }

    // Another province's Wilayah is never opened: the Admin's own regency instead.
    const outside = await propsOf(`${LIST}/${HELP}?konteks=wilayah-${foreign.id}`)
    assert.deepEqual(outside.target, {
      level: 'regency',
      regionId: regency.id,
      regionName: regency.name,
    })
    assert.isNull(outside.schoolNote)

    // A Sekolah without a Wilayah version: Nasional's editor, with the note.
    const atSchool = `${LIST}/${HELP}?konteks=sekolah-${school.id}`
    const national = await propsOf(atSchool)
    assert.equal(national.target.level, 'global')
    assert.isFalse(national.nationalOnly)
    assert.deepEqual(national.schoolNote, { levelName: 'Nasional' })
    assert.deepEqual(national.can, { manage: false })

    // With the regency's version, the regency's editor, which this Admin may change.
    await writeRaw(HELP, helpMail('Salam Wilayah, {nama}'), { regionId: regency.id })
    const own = await propsOf(atSchool)
    assert.deepEqual(own.target, {
      level: 'regency',
      regionId: regency.id,
      regionName: regency.name,
    })
    assert.deepEqual(own.schoolNote, { levelName: 'Kabupaten Uji' })
    assert.deepEqual(own.can, { manage: true })

    // A template sent to a person stays Nasional only, without the note.
    const personal = await propsOf(`${LIST}/${RESET}?konteks=sekolah-${school.id}`)
    assert.isTrue(personal.nationalOnly)
    assert.isNull(personal.schoolNote)
  })

  test('the list and the editor show the source, status and fields', async ({ client, assert }) => {
    const { province, regency } = await testRegions()
    await writeRaw(RESET, resetMail('Salam, {nama}'))
    // Not delivered: a Wilayah version of a template sent to a person (from before D-585).
    await writeRaw(RESET, resetMail('Salam Wilayah, {nama}'), { regionId: regency.id })
    await writeRaw(HELP, helpMail('Salam Wilayah, {nama}'), { regionId: regency.id })
    // Not delivered: written for an older default ("Bawaan berubah").
    await writeRaw(HELP, helpMail('Salam lama, {nama}'), {
      regionId: province.id,
      hash: 'c'.repeat(64),
    })
    await writeRaw(WA, { text: 'Halo lama, {nama}.' }, { hash: 'b'.repeat(64) })
    const owner = await createStaff(['owner'])
    const session = await signIn(client, 'admin', owner.email)

    const page = await inertiaPage(client, session, LIST)
    const props = page.inertiaProps as any
    assert.deepEqual(props.kinds, [
      { kind: 'message', available: true },
      { kind: 'document', available: true },
      { kind: 'ai_content', available: false },
    ])
    assert.deepEqual(props.filters, { q: '', channel: '', kind: 'message' })
    const byKey = new Map(props.rows.map((row: any) => [row.key, row]))
    const reset = byKey.get(RESET) as any
    assert.deepEqual(
      [
        reset.channel,
        reset.nameKey,
        reset.source,
        reset.status,
        reset.regional,
        reset.regionOverrides,
        reset.regionFlagged,
      ],
      ['email', templateNameKey(RESET), 'national', 'active', false, 0, 1]
    )
    const help = byKey.get(HELP) as any
    assert.deepEqual(
      [help.source, help.status, help.regional, help.regionOverrides, help.regionFlagged],
      ['default', null, true, 1, 1]
    )
    assert.deepEqual(
      props.rows.filter((row: any) => row.regional).map((row: any) => row.key),
      // RS-92: the WhatsApp links, the confirmation of an account a school made and the reset
      // notice are sent on behalf of a school too.
      [
        'email.school_account_confirmation',
        'email.password_reset_notice',
        'email.school_invitation',
        HELP,
        'whatsapp.school_invitation',
        'whatsapp.password_link',
      ]
    )
    assert.isString(reset.updatedAt)
    assert.deepEqual(
      [(byKey.get(WA) as any).source, (byKey.get(WA) as any).status],
      ['national', 'default_changed']
    )
    const confirmation = byKey.get('email.email_confirmation') as any
    assert.deepEqual(
      [confirmation.source, confirmation.status, confirmation.updatedAt],
      ['default', null, null]
    )
    assert.isString(props.messages['configuration.templates.items.email.password_reset.name'])
    const whatsapp = await inertiaPage(client, session, `${LIST}?channel=whatsapp`)
    assert.isTrue(
      (whatsapp.inertiaProps as any).rows.every((row: any) => row.channel === 'whatsapp')
    )
    const searched = await inertiaPage(client, session, `${LIST}?q=PASSWORD_RESET`)
    assert.deepEqual(
      (searched.inertiaProps as any).rows.map((row: any) => row.key),
      [RESET, 'email.password_reset_notice']
    )

    const editor = await inertiaPage(client, session, `${LIST}/${RESET}`)
    const detail = editor.inertiaProps as any
    assert.deepEqual(detail.target, { level: 'global', regionId: null, regionName: null })
    assert.isFalse(detail.template.regional)
    assert.deepEqual(
      [detail.template.source, detail.template.status, detail.template.version],
      ['national', 'active', 1]
    )
    assert.deepEqual(detail.template.currentBody, resetMail('Salam, {nama}'))
    assert.deepEqual(detail.template.defaultBody, fileDefaultOf(RESET))
    assert.deepEqual(detail.template.fields, [
      { name: 'nama', label: t('configuration.templates.fields.nama'), required: false },
      {
        name: 'batas_waktu',
        label: t('configuration.templates.fields.batas_waktu'),
        required: true,
      },
    ])
    assert.equal(detail.historyHref, `/pengaturan/riwayat?subject=template&key=${RESET}`)
    assert.deepEqual(detail.previewRecords, [])

    const regional = await inertiaPage(
      client,
      session,
      `${LIST}/${HELP}?konteks=wilayah-${regency.id}`
    )
    const regionProps = regional.inertiaProps as any
    assert.deepEqual(regionProps.target, {
      level: 'regency',
      regionId: regency.id,
      regionName: regency.name,
    })
    assert.isTrue(regionProps.template.regional)
    assert.equal(regionProps.template.source, 'region')
    assert.equal(regionProps.template.currentBody.heading, 'Salam Wilayah, {nama}')

    const history = await inertiaPage(client, session, '/pengaturan/riwayat?subject=template')
    assert.equal((history.inertiaProps as any).subject, 'template')
  })

  test('checks and preview answer with problems by path; a record fills the fields', async ({
    client,
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const session = await signIn(client, 'admin', owner.email)
    const check = async (key: string, body: unknown) => {
      const { response } = await postJson(client, session, `${LIST}/periksa`, { key, body })
      assert.equal(response.status(), 200)
      return response.body().problems as { path: string; rule: string; message: string }[]
    }
    assert.deepEqual(await check(RESET, fileDefaultOf(RESET)), [])
    assert.deepEqual(await check(RESET, { ...resetMail(''), footnotes: [] }), [
      { path: 'heading', rule: 'empty', message: t('configuration.templates.problems.empty') },
      {
        path: 'body',
        rule: 'required_field',
        message: t('configuration.templates.problems.required_field', { names: '{batas_waktu}' }),
      },
    ])
    const rulesOf = async (key: string, body: unknown) => {
      const problems = await check(key, body)
      return problems.map((problem) => problem.rule)
    }
    assert.deepEqual(await rulesOf(RESET, { text: 'Halo' }), ['invalid_body'])
    assert.deepEqual(await rulesOf('email.nothing', {}), ['unknown_template'])

    const application = await pendingApplication('teacher')
    const editor = await inertiaPage(client, session, `${LIST}/${WA}`)
    assert.deepEqual((editor.inertiaProps as any).previewRecords, [
      { id: application.publicId, label: 'Pak Guru (SD Negeri Uji 3)' },
    ])
    const preview = async (data: Record<string, unknown>) =>
      postJson(client, session, `${LIST}/pratinjau`, { key: WA, ...data })
    const chips = await preview({ body: { text: 'Halo, {nama}.' } })
    assert.equal(chips.response.status(), 200)
    assert.deepEqual(chips.response.body(), {
      preview: {
        text: [
          { type: 'text', value: 'Halo, ' },
          { type: 'field', name: 'nama', label: t('configuration.templates.fields.nama') },
          { type: 'text', value: '.' },
        ],
      },
      withRecord: false,
    })
    const filled = await preview({
      body: { text: 'Halo, {nama}.' },
      recordId: application.publicId,
    })
    assert.isTrue(filled.response.body().withRecord)
    assert.equal(filled.response.body().preview.text[1].filled, 'Pak Guru')
    const unknownRecord = await preview({ body: { text: 'Halo, {nama}.' }, recordId: 'nope' })
    assert.isFalse(unknownRecord.response.body().withRecord)
    const refused = await preview({ body: { text: '' } })
    assert.equal(refused.response.status(), 422)
    assert.deepEqual(
      refused.response.body().problems.map((problem: any) => [problem.path, problem.rule]),
      [['text', 'empty']]
    )
  })

  test('a proposal opens the Ringkasan; refusals come back as field errors on the editor', async ({
    client,
    assert,
  }) => {
    const owner = await createStaff(['owner'])
    const session = await signIn(client, 'admin', owner.email)
    const editor = `${LIST}/${RESET}`

    const refused = await postJson(client, session, LIST, {
      key: RESET,
      level: 'global',
      body: JSON.stringify(resetMail('Halo, {siapa}')),
    })
    assert.equal(refused.response.status(), 302)
    assert.equal(refused.response.header('location'), editor)
    const shown = await inertiaPage(client, refused.session, editor)
    assert.equal(
      (shown.inertiaProps as any).errors['body.heading'],
      t('configuration.templates.problems.unknown_field', { names: '{siapa}' })
    )

    const nothing = await postJson(client, session, LIST, { key: RESET, level: 'global', reset: 1 })
    const nothingPage = await inertiaPage(client, nothing.session, editor)
    assert.equal(
      (nothingPage.inertiaProps as any).errors.body,
      t('configuration.refused.no_change')
    )

    const past = await postJson(client, session, LIST, {
      key: RESET,
      level: 'global',
      body: JSON.stringify(resetMail('Salam, {nama}')),
      starts_at: '2020-01-01T08:00',
    })
    const pastPage = await inertiaPage(client, past.session, editor)
    assert.equal(
      (pastPage.inertiaProps as any).errors.starts_at,
      t('configuration.refused.not_scheduled_time')
    )

    const sent = await postJson(client, session, LIST, {
      key: RESET,
      level: 'global',
      body: JSON.stringify(resetMail('Salam, {nama}')),
    })
    assert.equal(sent.response.header('location'), SUMMARY)
    const summary = await inertiaPage(client, sent.session, SUMMARY)
    const props = summary.inertiaProps as any
    assert.equal(props.returnTo, editor)
    assert.deepEqual(
      props.items.map((item: any) => [item.subject, item.type, item.key, item.templateName]),
      [['template', 'template', RESET, templateNameKey(RESET)]]
    )
    assert.deepEqual(props.items[0].next, resetMail('Salam, {nama}'))
    assert.isString(props.messages['configuration.templates.items.email.password_reset.name'])
    const confirmed = await postJson(client, sent.session, SUMMARY, {
      code: await freshOwnerCode(owner),
    })
    assert.equal(confirmed.response.status(), 302)
    assert.equal(await resetHeading(null), 'Salam, Bu Rina')
  })

  test('a Wilayah proposal of a template sent to a person is refused on the Nasional editor', async ({
    client,
    assert,
  }) => {
    const { regency } = await testRegions()
    const owner = await createStaff(['owner'])
    const session = await signIn(client, 'admin', owner.email)
    const sent = await postJson(client, session, LIST, {
      key: RESET,
      level: 'regency',
      region_id: regency.id,
      body: JSON.stringify(resetMail('Salam, {nama}')),
    })
    assert.equal(sent.response.status(), 302)
    assert.equal(sent.response.header('location'), `${LIST}/${RESET}`)
    const shown = await inertiaPage(client, sent.session, `${LIST}/${RESET}`)
    assert.equal(
      (shown.inertiaProps as any).errors.level,
      t('configuration.refused.level_not_allowed')
    )
    const reset = await postJson(client, session, LIST, {
      key: RESET,
      level: 'regency',
      region_id: regency.id,
      reset: 1,
    })
    assert.equal(reset.response.header('location'), `${LIST}/${RESET}`)
    assert.lengthOf(await rows(RESET), 0)
  })

  test('"Pratinjau untuk" offers only records the staff member may view', async ({
    client,
    assert,
  }) => {
    const { district } = await testRegions()
    // Templat for every school (Keuangan given the power), early access only in the
    // kecamatan (Penjualan scoped there), and no help_requests.manage.
    await db.connection('owner').table('role_powers').insert({
      role: 'finance',
      ability: 'message_templates.manage',
      granted: true,
      version: 1,
      created_at: new Date(),
      updated_at: new Date(),
    })
    await powerMatrix.check()
    const staff = await createStaff(['finance'])
    await StaffRoleAssignment.create({
      staffUserId: staff.id,
      role: 'sales',
      regionIds: [district.id],
      schoolIds: [],
      levels: [],
      fields: [],
    })
    await staff.load('roleAssignments')
    const outside = await pendingApplication('teacher', {
      applicantName: 'Bu Luar',
      districtId: null,
    })
    const [messageId] = (await db
      .connection('owner')
      .table('contact_messages')
      .insert({
        name: 'Pengirim Uji',
        role: 'teacher',
        school: null,
        email: null,
        whatsapp: '+6281234567890',
        topic: 'help',
        message: 'Pertanyaan tentang SIGRAK.',
        status: 'new',
        created_at: new Date(),
        updated_at: new Date(),
      })
      .returning('id')) as { id: number | string }[]

    const session = await signIn(client, 'admin', staff.email)
    const editorOf = async (key: string) => {
      const page = await inertiaPage(client, session, `${LIST}/${key}`)
      return page.inertiaProps as any
    }
    const preview = async (key: string, recordId: string | number) => {
      const { response } = await postJson(client, session, `${LIST}/pratinjau`, {
        key,
        body: { text: 'Halo, {nama}.' },
        recordId,
      })
      assert.equal(response.status(), 200)
      return response.body()
    }

    // An application outside the kecamatan is neither offered nor filled in.
    const early = await editorOf(WA)
    assert.deepEqual(early.can, { manage: true })
    assert.deepEqual(early.previewRecords, [])
    const outsidePreview = await preview(WA, outside.publicId)
    assert.isFalse(outsidePreview.withRecord)
    assert.notProperty(outsidePreview.preview.text[1], 'filled')

    // One inside is offered and fills the fields.
    const inside = await pendingApplication('school', { applicantName: 'Bu Dalam' })
    const offered = await editorOf(WA)
    assert.deepEqual(
      offered.previewRecords.map((record: any) => record.id),
      [inside.publicId]
    )
    const insidePreview = await preview(WA, inside.publicId)
    assert.isTrue(insidePreview.withRecord)

    // Contact messages need help_requests.manage.
    const contact = await editorOf('whatsapp.contact_reply')
    assert.deepEqual(contact.can, { manage: true })
    assert.deepEqual(contact.previewRecords, [])
    const contactPreview = await preview('whatsapp.contact_reply', Number(messageId?.id))
    assert.isFalse(contactPreview.withRecord)
    assert.notProperty(contactPreview.preview.text[1], 'filled')
  })
})

test.group('Message templates | Wilayah editor and packages', (group) => {
  setup(group)
  group.each.setup(() => {
    const previous = { key: env.get('CONFIG_PACKAGE_KEY'), appEnv: env.get('APP_ENV') }
    env.set('CONFIG_PACKAGE_KEY', PACKAGE_KEY as never)
    env.set('APP_ENV', 'staging' as never)
    return () => {
      env.set('CONFIG_PACKAGE_KEY', previous.key as never)
      env.set('APP_ENV', previous.appEnv as never)
    }
  })

  test('the Wilayah editor shows what delivery uses: own, nearest Wilayah above, Nasional', async ({
    client,
    assert,
  }) => {
    const { province, regency, district } = await testRegions()
    const school = await createSchool('SD Wilayah Templat')
    const owner = await createStaff(['owner'])
    const session = await signIn(client, 'admin', owner.email)
    const editorOf = async (regionId: number) => {
      const page = await inertiaPage(client, session, `${LIST}/${HELP}?konteks=wilayah-${regionId}`)
      return page.inertiaProps as any
    }
    const shown = (props: any) => [
      props.template.source,
      props.template.sourceRegionName,
      props.template.currentBody.heading,
      props.template.version,
    ]

    // Nothing stored: the code default.
    assert.deepEqual(shown(await editorOf(district.id)), [
      'default',
      null,
      (fileDefaultOf(HELP) as EmailBody).heading,
      null,
    ])

    await writeRaw(HELP, helpMail('Nasional, {nama}'))
    assert.deepEqual(shown(await editorOf(district.id)), [
      'national',
      null,
      'Nasional, {nama}',
      null,
    ])

    await writeRaw(HELP, helpMail('Provinsi, {nama}'), { regionId: province.id })
    assert.deepEqual(shown(await editorOf(district.id)), [
      'region',
      province.name,
      'Provinsi, {nama}',
      null,
    ])
    assert.equal(await helpHeading(school.id), 'Provinsi, Bu Rina')

    // A version waiting for a look above is passed over, as delivery does.
    await writeRaw(HELP, helpMail('Kabupaten lama, {nama}'), {
      regionId: regency.id,
      hash: 'c'.repeat(64),
    })
    assert.deepEqual(shown(await editorOf(district.id)).slice(0, 3), [
      'region',
      province.name,
      'Provinsi, {nama}',
    ])
    assert.equal(await helpHeading(school.id), 'Provinsi, Bu Rina')
    // The Wilayah's own version shows whatever its status, without an inherited name.
    assert.deepEqual(shown(await editorOf(regency.id)), [
      'region',
      null,
      'Kabupaten lama, {nama}',
      1,
    ])

    // The summary names the inherited Wilayah as the source in force.
    const inherited = await summarize(staffOf(owner), [
      save(HELP, { level: 'district', regionId: district.id }, helpMail('Kecamatan, {nama}')),
    ])
    assert.deepEqual(inherited.items[0].source, {
      kind: 'value',
      level: 'province',
      scopeId: province.id,
    })

    await writeRaw(HELP, helpMail('Kecamatan, {nama}'), { regionId: district.id })
    assert.deepEqual(shown(await editorOf(district.id)), ['region', null, 'Kecamatan, {nama}', 1])
    assert.equal(await helpHeading(school.id), 'Kecamatan, Bu Rina')

    // A reset at the district brings back what is above it: the province here.
    const summary = await summarize(staffOf(owner), [
      retire(HELP, { level: 'district', regionId: district.id }),
    ])
    assert.equal((summary.items[0].next as unknown as EmailBody).heading, 'Provinsi, {nama}')
  })

  test('Nasional templates travel with their default’s hash; Wilayah versions never do', async ({
    assert,
  }) => {
    const { regency } = await testRegions()
    const owner = await createStaff(['owner'])
    const nationalId = await writeRaw(RESET, resetMail('Salam, {nama}'), { version: 2 })
    const regionalId = await writeRaw(HELP, helpMail('Salam Wilayah, {nama}'), {
      regionId: regency.id,
    })
    const flaggedId = await writeRaw(WA, { text: 'Halo lama, {nama}.' }, { hash: 'b'.repeat(64) })

    const ownerValues = await exportableValues(owner)
    const exportable = ownerValues.filter((row) => row.subject === 'template')
    assert.deepEqual(
      exportable.map((row) => [row.id, row.key, row.scopeLevel, row.valuePreview]),
      [[`m${nationalId}`, RESET, 'global', resetMail('Salam, {nama}').subject]]
    )
    // A support member who does not read Templat sees none.
    const support = await createStaff(['support'])
    const supportValues = await exportableValues(support)
    assert.isEmpty(supportValues.filter((row) => row.subject === 'template'))

    // Wilayah and flagged versions are not exported even when asked for by id.
    assert.equal(
      await packageRefusal(() => exportPackage(owner, [`m${regionalId}`, `m${flaggedId}`])),
      'nothing_selected'
    )
    const { file } = await exportPackage(owner, [`m${nationalId}`, `m${regionalId}`])
    assert.deepEqual(file.items, [
      {
        subject: 'template',
        key: RESET,
        body: resetMail('Salam, {nama}') as never,
        default_hash: defaultHashOf(RESET),
        base_version: 2,
      },
    ])

    // On the other server: nothing stored yet.
    await db.connection('owner').from('template_versions').delete()
    messageTemplates.clearCache()
    const items: AnyPackageItem[] = [
      ...file.items,
      {
        subject: 'template',
        key: WA,
        body: { text: 'Halo, {nama}.' },
        default_hash: 'd'.repeat(64),
        base_version: 1,
      },
      {
        subject: 'template',
        key: 'email.gone_away',
        body: { text: 'Apa saja' },
        default_hash: 'e'.repeat(64),
        base_version: 1,
      },
      {
        subject: 'template',
        key: 'whatsapp.contact_reply',
        body: { text: '' },
        default_hash: defaultHashOf('whatsapp.contact_reply'),
        base_version: 1,
      },
    ]
    const imported = await importPackage(
      owner,
      Buffer.from(JSON.stringify(signPackage(items, PACKAGE_KEY)))
    )
    assert.deepEqual(imported.inputs, [
      {
        subject: 'template',
        key: RESET,
        target: GLOBAL,
        body: resetMail('Salam, {nama}') as never,
      },
    ])
    assert.sameDeepMembers(
      imported.skipped.map((item) => [item.key, item.reason, item.subject, item.scopeLevel]),
      [
        [WA, 'default_changed', 'template', 'global'],
        ['email.gone_away', 'unknown_key', 'template', 'global'],
        ['whatsapp.contact_reply', 'invalid_value', 'template', 'global'],
      ]
    )
    const stored = await db
      .connection('owner')
      .from('setting_packages')
      .where('direction', 'import')
      .firstOrFail()
    assert.notInclude(JSON.stringify(stored.items), 'gone_away')

    // The imported input goes through the change flow like a hand-made one.
    const sent = await propose(staffOf(owner), imported.inputs, {
      code: await freshOwnerCode(owner),
    })
    assert.equal(sent.status, 'applied')
    assert.equal(await resetHeading(null), 'Salam, Bu Rina')

    // Already in place: no change, so nothing to import.
    assert.equal(
      await packageRefusal(() =>
        importPackage(owner, Buffer.from(JSON.stringify(signPackage(file.items, PACKAGE_KEY))))
      ),
      'nothing_to_import'
    )

    // A template item of another shape (a level, a Wilayah) refuses the whole file.
    const bad = signPackage([{ ...file.items[0], level: 'regency' } as never], PACKAGE_KEY)
    assert.equal(
      await packageRefusal(() => importPackage(owner, Buffer.from(JSON.stringify(bad)))),
      'bad_file'
    )
  })
})
