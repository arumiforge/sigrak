import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import logger from '@adonisjs/core/services/logger'
import limiter from '@adonisjs/limiter/services/main'
import db from '@adonisjs/lucid/services/db'
import type { ApiClient } from '@japa/api-client'
import env from '#start/env'
import { hosts } from '#config/hosts'
import { sessionCookieNames } from '#config/session'
import { settings } from '#configuration/settings'
import { cookieOf, inertiaPage, postForm, signIn, type Session } from '#tests/accounts'
import { createSchool, createStaff, visit } from '#tests/helpers'
import {
  confirmChange,
  freshOwnerCode,
  globalSecretValue,
  setFeatureTarget,
  setGlobalSetting,
} from '#tests/settings'
import { createMember } from '#tests/tenancy'

/**
 * Secret scan (RS-73 part f, D-575, configuration-model §17): fake
 * secrets go in through the change flow (the mail password, a chatbot
 * key), then every place that shows or records settings is exercised:
 * Integrasi, Ringkasan, Persetujuan, Riwayat versi, the school's log,
 * and a package export and import. Neither secret may appear in any
 * Inertia page, in the staff log, the versions, the change items, the
 * packages, or anything the app logger wrote.
 */

const MAIL_PASSWORD = 'fake-secret-0000000000000000'
const CHATBOT_KEY = 'fake-chatbot-key-1111111111111111'
const PACKAGE_KEY = `fake-package-key-${'0'.repeat(32)}`
const PLANTED = [MAIL_PASSWORD, CHATBOT_KEY]

const INTEGRATIONS = '/pengaturan/integrasi'
const SUMMARY = '/pengaturan/ringkasan'

/**
 * Captures every line the app logger writes during the test (all
 * levels); restored by the cleanup.
 */
function captureLogs(cleanup: (work: () => void) => void) {
  const pino = logger.use().pino as unknown as Record<symbol, unknown> & { level: string }
  const streamKey = Object.getOwnPropertySymbols(pino).find(
    (symbol) => symbol.description === 'pino.stream'
  )!
  const stream = pino[streamKey] as { write: (chunk: string) => boolean }
  const write = stream.write
  const level = pino.level
  const lines: string[] = []
  stream.write = (chunk: string) => {
    lines.push(String(chunk))
    return true
  }
  pino.level = 'trace'
  cleanup(() => {
    stream.write = write
    pino.level = level
  })
  return lines
}

/** Every stored trace the secrets must stay out of. */
async function storedTraces() {
  const owner = db.connection('owner')
  const [logs, versions, items, packages] = await Promise.all([
    owner.from('staff_activity_logs').select('*'),
    owner.from('config_versions').select('*'),
    owner.from('setting_change_items').select('*'),
    owner.from('setting_packages').select('*'),
  ])
  return { logs, versions, items, packages }
}

async function csrf(client: ApiClient, session: Session) {
  const page = await visit(client, session.area, '/', cookieOf(session))
  const token = page.cookie('XSRF-TOKEN')!.value as string
  const sessionId =
    (page.cookie(sessionCookieNames[session.area])?.value as string) ?? session.sessionId
  return { token, sessionId }
}

test.group('Configuration | secret scan', (group) => {
  group.each.setup(() => {
    settings.clearCache()
    return testUtils.db('owner').truncate()
  })
  group.each.setup(() => limiter.clear(['memory']))

  test('planted secrets never show in pages, records, packages or logs', async ({
    client,
    assert,
    cleanup,
  }) => {
    const previousKey = env.get('CONFIG_PACKAGE_KEY')
    env.set('CONFIG_PACKAGE_KEY', PACKAGE_KEY as never)
    cleanup(() => env.set('CONFIG_PACKAGE_KEY', previousKey as never))
    const lines = captureLogs(cleanup)
    logger.info('Secret scan started')

    const owner = await createStaff(['owner'])
    const admin = await createStaff(['admin'])
    const school = await createSchool('SD Pindai')
    const operator = await createMember(school, 'operator')
    let ownerSession = await signIn(client, 'admin', owner.email)
    let adminSession = await signIn(client, 'admin', admin.email)

    /** Every page body seen, scanned at the end. */
    const seen: string[] = []
    const page = async (session: Session, path: string) => {
      const answer = await inertiaPage(client, session, path)
      assert.equal(answer.status(), 200, path)
      seen.push(JSON.stringify(answer.body()))
      return answer
    }

    // The Pemilik sets the mail password: Ringkasan, then the code.
    const mail = await postForm(
      client,
      ownerSession,
      `${INTEGRATIONS}/email`,
      {
        host: 'smtp.uji.test',
        port: 587,
        security: 'starttls',
        username: 'pengirim',
        password: MAIL_PASSWORD,
        from_address: 'pengirim@uji.test',
        from_name: 'SIGRAK Uji',
      },
      INTEGRATIONS
    )
    ownerSession = mail.session
    assert.equal(mail.response.header('location'), SUMMARY)
    await page(ownerSession, SUMMARY)
    const applied = await confirmChange(client, ownerSession, {
      code: await freshOwnerCode(owner),
    })
    ownerSession = applied.session
    assert.equal(await globalSecretValue('mail.smtp.password'), MAIL_PASSWORD)

    // An Admin adds a chatbot key: it waits in Persetujuan.
    const key = await postForm(
      client,
      adminSession,
      `${INTEGRATIONS}/chatbot/kunci`,
      { label: 'Kunci uji', secret: CHATBOT_KEY },
      INTEGRATIONS
    )
    adminSession = key.session
    assert.equal(key.response.header('location'), SUMMARY)
    await page(adminSession, SUMMARY)
    const sent = await confirmChange(client, adminSession)
    adminSession = sent.session
    await page(adminSession, '/persetujuan')
    const waiting = await page(ownerSession, '/persetujuan')
    assert.isNotEmpty(waiting.inertiaProps.waiting)
    const [request] = (await db
      .connection('owner')
      .from('setting_change_requests')
      .where('status', 'pending_owner')
      .select('id')) as { id: number }[]
    const approved = await postForm(
      client,
      ownerSession,
      '/persetujuan/setujui',
      { 'ids[]': request.id, 'code': await freshOwnerCode(owner) },
      '/persetujuan'
    )
    ownerSession = approved.session
    const decided = await db
      .connection('owner')
      .from('setting_change_requests')
      .where('id', request.id)
      .firstOrFail()
    assert.equal(decided.status, 'applied')

    // The pages that show settings.
    for (const path of [
      INTEGRATIONS,
      '/persetujuan',
      '/pengaturan/riwayat',
      '/pengaturan/paket',
      '/sakelar-fitur',
      '/sakelar-fitur/help-requests',
    ]) {
      await page(ownerSession, path)
      await page(adminSession, path)
    }
    const operatorSession = await signIn(client, 'app', operator.user.email)
    // A refused request, so a request logger writes a line too.
    const support = await createStaff(['support'])
    const supportSession = await signIn(client, 'admin', support.email)
    const refused = await visit(client, 'admin', INTEGRATIONS, cookieOf(supportSession))
    assert.equal(refused.status(), 403)
    await page(operatorSession, '/log-pengaturan')

    // A package of every exportable value and switch target (D-577), then its import.
    await setGlobalSetting('display.table_density', 'compact')
    await setFeatureTarget('features.map_trial', 'global', false, { locked: true })
    const packagesPage = await page(ownerSession, '/pengaturan/paket')
    const ids = (packagesPage.inertiaProps.exportable as { id: string; key: string }[]).map(
      (item) => item.id
    )
    assert.isNotEmpty(ids)
    const exportCsrf = await csrf(client, ownerSession)
    const exportBody = new URLSearchParams()
    for (const id of ids) exportBody.append('ids[]', id)
    const exported = await client
      .post('/pengaturan/paket/ekspor')
      .header('host', hosts.admin)
      .header('x-csrf-token', exportCsrf.token)
      .withCookie(sessionCookieNames.admin, exportCsrf.sessionId)
      .form(exportBody.toString() as never)
      .redirects(0)
    assert.equal(exported.status(), 200)
    const file = exported.text()
    seen.push(file)
    assert.include(file, '"subject":"feature"')

    await db
      .connection('owner')
      .from('setting_values')
      .where({ key: 'display.table_density', level: 'global' })
      .delete()
    settings.clearCache()
    await setFeatureTarget('features.map_trial', 'global', null)
    const importCsrf = await csrf(client, ownerSession)
    const imported = await client
      .post('/pengaturan/paket/impor')
      .header('host', hosts.admin)
      .header('x-csrf-token', importCsrf.token)
      .withCookie(sessionCookieNames.admin, importCsrf.sessionId)
      .file('file', Buffer.from(file), { filename: 'paket.json' })
      .redirects(0)
    assert.equal(imported.header('location'), SUMMARY)
    ownerSession = {
      area: 'admin',
      sessionId:
        (imported.cookie(sessionCookieNames.admin)?.value as string) ?? importCsrf.sessionId,
    }
    await page(ownerSession, SUMMARY)
    await confirmChange(client, ownerSession, { code: await freshOwnerCode(owner) })
    await page(ownerSession, '/pengaturan/riwayat')
    await page(ownerSession, '/pengaturan/paket')

    // The scan.
    const traces = await storedTraces()
    assert.isNotEmpty(traces.logs)
    assert.isNotEmpty(traces.versions)
    assert.isNotEmpty(traces.items)
    assert.lengthOf(traces.packages, 2)
    const stored = JSON.stringify(traces)
    const pages = seen.join('\n')
    const logged = lines.join('')
    assert.isTrue(
      lines.some((line) => line.includes('Secret scan started')),
      'the app logger was captured'
    )
    assert.isTrue(
      lines.some((line) => line.includes('request_id')),
      'request loggers were captured'
    )
    for (const secret of PLANTED) {
      assert.notInclude(pages, secret, 'pages and the package file')
      assert.notInclude(stored, secret, 'stored records')
      assert.notInclude(logged, secret, 'app logs')
    }
  })
})
