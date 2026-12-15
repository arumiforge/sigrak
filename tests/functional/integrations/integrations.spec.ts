import { test } from '@japa/runner'
import { Env } from '@adonisjs/core/env'
import env, { mailEnvSchema } from '#start/env'
import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'
import db from '@adonisjs/lucid/services/db'
import { MailResponse } from '@adonisjs/mail'
import type { MailTransportContract, NodeMailerMessage, SMTPConfig } from '@adonisjs/mail/types'
import StaffActivityLog from '#models/staff_activity_log'
import InvitationMail from '#mails/invitation_mail'
import { DateTime } from 'luxon'
import mail from '@adonisjs/mail/services/main'
import { SEND_MAIL_JOB, sendMail, type SendMailJobData } from '#jobs/send_mail'
import { mailerFor, mailSeams, mailSource } from '#integrations/mail'
import { readIntegration } from '#integrations/store'
import { secretValues } from '#configuration/secrets'
import { settings } from '#configuration/settings'
import { FakeProvider } from '#services/ai/fake_provider'
import { aiProviders } from '#services/ai/providers'
import { createStaff } from '#tests/helpers'
import { fakeMail, inertiaPage, signIn, type Session } from '#tests/accounts'
import type { ApiClient } from '@japa/api-client'
import { queue } from '#services/queue/queues'
import { globalSecretValue, postAndConfirm, staffChangesApplyDirectly } from '#tests/settings'
import { messageTemplates } from '#configuration/templates/resolver'

/**
 * Pengaturan → Integrasi (R2-03, D-431, F-005; RS-73 part c): secrets
 * encrypted with the app key and never sent back in full, env before
 * console for mail, changes by the owner and admin through Ringkasan
 * perubahan, and a log row for every change without a secret. Most
 * tests sign in an admin with the approvals switch off, so a confirmed
 * Ringkasan applies at once; the Pemilik's code and Persetujuan are
 * covered in tests/functional/configuration/secrets.spec.ts.
 */

const PAGE = '/pengaturan/integrasi'
const PASSWORD_VALUE = 'app-pass-uji-9f3c'

const mailForm = (overrides: Record<string, string | number> = {}) => ({
  host: 'smtp.uji.test',
  port: 587,
  security: 'starttls',
  username: 'pengirim@uji.test',
  password: PASSWORD_VALUE,
  from_address: 'Kabar@Uji.test',
  from_name: 'SIGRAK Uji',
  ...overrides,
})

/** A transport that keeps every message instead of sending it. */
function captureTransport() {
  const sent: NodeMailerMessage[] = []
  const transport: MailTransportContract = {
    async send(message) {
      sent.push(message)
      return new MailResponse('uji-1', { from: '', to: [] }, {})
    },
  }
  return { sent, transport }
}

/** An admin whose confirmed changes apply at once. */
async function ownerSession(client: ApiClient) {
  const owner = await createStaff(['admin'])
  await staffChangesApplyDirectly()
  return { owner, session: await signIn(client, 'admin', owner.email) }
}

/** Posts a form; a change is confirmed on Ringkasan. */
function post(client: ApiClient, session: Session, path: string, data = {}) {
  return postAndConfirm(client, session, path, data)
}

async function rowCount(table: string) {
  const [row] = await db.connection('owner').from(table).count('* as c')
  return Number(row.c)
}

async function mailerName(name?: string) {
  const mailer = await mailerFor(name)
  return mailer.name
}

async function logsOf(action: string) {
  return StaffActivityLog.query().where('action', action).orderBy('id', 'asc')
}

test.group('Integrations | settings', (group) => {
  group.each.setup(() => {
    settings.clearCache()
    return testUtils.db('owner').truncate()
  })
  group.each.setup(() => limiter.clear(['memory']))
  group.each.setup(() => () => mailSeams.restore())

  test('the mail password is stored encrypted and the page shows only the last four characters', async ({
    client,
    assert,
  }) => {
    const { session } = await ownerSession(client)
    const { response } = await post(client, session, `${PAGE}/email`, mailForm())
    assert.equal(response.header('location'), '/pengaturan/ringkasan')

    const row = await db
      .connection('owner')
      .from('setting_values')
      .where({ key: 'mail.smtp.password', level: 'global' })
      .firstOrFail()
    assert.isNull(row.value)
    assert.notInclude(row.value_encrypted, PASSWORD_VALUE)
    assert.equal(await globalSecretValue('mail.smtp.password'), PASSWORD_VALUE)
    const saved = await readIntegration('mail')
    assert.equal(saved!.value.fromAddress, 'kabar@uji.test')
    // Bound to its key: the same payload does not open as another setting.
    assert.throws(() =>
      secretValues.open('turnstile.secret_key', { level: 'global' }, row.value_encrypted)
    )

    const page = await inertiaPage(client, session, PAGE)
    page.assertStatus(200)
    const props = page.inertiaProps
    assert.deepEqual(props.mail.password, { set: true, last4: '9f3c' })
    assert.equal(props.mail.values.host, 'smtp.uji.test')
    assert.notInclude(JSON.stringify(props), PASSWORD_VALUE)
  })

  test('an empty secret keeps the saved one; each change is logged without secrets', async ({
    client,
    assert,
  }) => {
    const { owner, session } = await ownerSession(client)
    await post(client, session, `${PAGE}/email`, mailForm())
    await post(client, session, `${PAGE}/email`, mailForm({ password: '', port: 2525 }))
    await post(client, session, `${PAGE}/email`, mailForm({ password: '', port: 2525 }))

    const saved = await readIntegration('mail')
    assert.equal(saved!.value.password, PASSWORD_VALUE)
    assert.equal(saved!.value.port, 2525)

    const logs = await logsOf('setting_change.applied')
    assert.lengthOf(logs, 2, 'an unchanged save is not a change')
    assert.equal(logs[0].staffUserId, owner.id)
    assert.equal(logs[0].subjectType, 'setting_change')
    const first = logs[0].changes.changes as Record<string, unknown>
    assert.deepEqual(first['mail.smtp.password @ global'], { secret: 'replaced' })
    assert.deepEqual(first['mail.smtp.host @ global'], ['', 'smtp.uji.test'])
    assert.deepEqual(logs[1].changes.changes, { 'mail.smtp.port @ global': [587, 2525] })
    const all = await StaffActivityLog.query()
    for (const log of all) assert.notInclude(JSON.stringify(log.changes), PASSWORD_VALUE)
  })

  test('the owner and admin change integrations; engineer only reads (D-482)', async ({
    client,
    assert,
  }) => {
    const admin = await createStaff(['admin'])
    await staffChangesApplyDirectly()
    const adminSession = await signIn(client, 'admin', admin.email)
    const adminPage = await inertiaPage(client, adminSession, PAGE)
    assert.isTrue(adminPage.inertiaProps.can.manage)
    await post(client, adminSession, `${PAGE}/chatbot`, {
      base_url: 'https://api.uji.test/v1',
      model: 'gpt-uji',
    })
    assert.equal((await readIntegration('chatbot'))!.value.model, 'gpt-uji')
    await post(client, adminSession, `${PAGE}/chatbot/kosongkan`)

    const before = await rowCount('setting_change_requests')
    for (const role of ['engineer'] as const) {
      const staff = await createStaff([role])
      const session = await signIn(client, 'admin', staff.email)
      const page = await inertiaPage(client, session, PAGE)
      page.assertStatus(200)
      assert.isFalse(page.inertiaProps.can.manage)

      for (const [path, data] of [
        [`${PAGE}/email`, mailForm()],
        [`${PAGE}/email/uji`, {}],
        [`${PAGE}/chatbot`, { base_url: 'https://api.uji.test/v1', model: 'gpt-uji' }],
        [`${PAGE}/chatbot/kunci`, { label: 'Utama', secret: 'sk-uji-123456' }],
        [`${PAGE}/kunci-ai`, { provider: 'gemini', label: 'Uji', secret: 'gemini-uji-123456' }],
        [`${PAGE}/mail/kosongkan`, {}],
      ] as const) {
        const { response } = await post(client, session, path, data)
        assert.equal(response.status(), 403, `${role} ${path}`)
      }
    }
    assert.equal(await rowCount('setting_change_requests'), before)
    assert.isNull(await readIntegration('chatbot'))

    const support = await createStaff(['support'])
    const supportSession = await signIn(client, 'admin', support.email)
    const page = await inertiaPage(client, supportSession, PAGE)
    page.assertStatus(403)
  })

  test('env wins for mail when MAIL_MAILER is set; otherwise complete console values', async ({
    client,
    assert,
  }) => {
    const { session } = await ownerSession(client)
    const { sent, transport } = captureTransport()
    mailSeams.transport(() => transport)

    mailSeams.envMailer(undefined)
    assert.equal(await mailSource(), 'none')
    assert.equal(await mailerName(), 'json')

    await post(client, session, `${PAGE}/email`, mailForm())
    assert.equal(await mailSource(), 'console')
    assert.equal(await mailerName(), 'console')
    assert.equal(await mailerName('json'), 'console', 'the default mailer maps to console')

    mailSeams.envMailer('json')
    assert.equal(await mailSource(), 'env')
    assert.equal(await mailerName(), 'json')
    const page = await inertiaPage(client, session, PAGE)
    assert.equal(page.inertiaProps.mail.source, 'env')
    assert.equal(page.inertiaProps.mail.envMailer, 'json')

    // worker-default sends a queued mail with the console values.
    mailSeams.envMailer(undefined)
    await queue('default').obliterate({ force: true })
    await mail.sendLater(
      new InvitationMail(
        {
          email: 'guru@uji.test',
          schoolName: 'SD Integrasi',
          role: 'teacher',
          inviterName: 'Pak Operator',
          url: 'http://app.sigrak.test/undangan/abc',
          expiresAt: DateTime.now().plus({ days: 7 }),
        },
        await messageTemplates.writerFor(null)
      )
    )
    const [job] = await queue('default').getJobs(['waiting'])
    assert.equal(job.name, SEND_MAIL_JOB)
    await sendMail.handle({ data: job.data as SendMailJobData } as never)
    await queue('default').obliterate({ force: true })

    assert.lengthOf(sent, 1)
    assert.deepEqual(sent[0].from, { address: 'kabar@uji.test', name: 'SIGRAK Uji' })
    assert.deepEqual(sent[0].to, ['guru@uji.test'])
  })

  test('empty MAIL_* and SMTP_* count as unset: the mailer stays json and the console values send', async ({
    client,
    assert,
  }) => {
    // What deploy/compose.yaml passes on the servers (RS-106): every value
    // empty, in process.env too (the validator and Env.get read it first).
    const names = Object.keys(mailEnvSchema)
    const empty = Object.fromEntries(names.map((name) => [name, '']))
    const saved = Object.fromEntries(names.map((name) => [name, process.env[name]]))
    Object.assign(process.env, empty)
    try {
      const validated = Env.rules(mailEnvSchema).validate(empty)
      for (const name of names) {
        assert.isUndefined(validated[name as keyof typeof validated], name)
      }
      // config/mail.ts's defaults apply.
      const fromCompose = new Env(validated)
      assert.equal(fromCompose.get('MAIL_MAILER', 'json'), 'json')
      assert.equal(fromCompose.get('MAIL_FROM_NAME', 'SIGRAK'), 'SIGRAK')
      assert.equal(fromCompose.get('SMTP_HOST', 'smtp.gmail.com'), 'smtp.gmail.com')
      assert.equal(fromCompose.get('SMTP_PORT', 587), 587)
      assert.equal(fromCompose.get('SMTP_USERNAME', ''), '')
      assert.isUndefined(fromCompose.get('SMTP_PASSWORD'))
      assert.isUndefined(fromCompose.get('MAIL_FROM_ADDRESS'))
      // A value that is set is still checked.
      assert.throws(() => Env.rules(mailEnvSchema).validate({ ...empty, MAIL_MAILER: 'sendmail' }))
      assert.throws(() => Env.rules(mailEnvSchema).validate({ ...empty, SMTP_PORT: 'lima' }))
    } finally {
      for (const [name, value] of Object.entries(saved)) {
        if (value === undefined) delete process.env[name]
        else process.env[name] = value
      }
    }

    const { session } = await ownerSession(client)
    await post(client, session, `${PAGE}/email`, mailForm())
    const { sent, transport } = captureTransport()
    const configs: SMTPConfig[] = []
    mailSeams.transport((config) => {
      configs.push(config)
      return transport
    })

    const queueInvitation = async () => {
      await queue('default').obliterate({ force: true })
      await mail.sendLater(
        new InvitationMail(
          {
            email: 'guru@uji.test',
            schoolName: 'SD Integrasi',
            role: 'teacher',
            inviterName: 'Pak Operator',
            url: 'http://app.sigrak.test/undangan/abc',
            expiresAt: DateTime.now().plus({ days: 7 }),
          },
          await messageTemplates.writerFor(null)
        )
      )
      const [job] = await queue('default').getJobs(['waiting'])
      const result = await sendMail.handle({ data: job.data as SendMailJobData } as never)
      await queue('default').obliterate({ force: true })
      return result
    }

    // MAIL_MAILER= from compose, through env.get rather than the seam. The
    // env service holds '' here where production's validated value is
    // undefined; the mail reader treats both as empty.
    const previous = { value: env.get('MAIL_MAILER'), raw: process.env.MAIL_MAILER }
    env.set('MAIL_MAILER', '' as never)
    try {
      assert.equal(await mailSource(), 'console')
      await queueInvitation()
    } finally {
      // env.set(undefined) would write the string "undefined" to process.env.
      env.set('MAIL_MAILER', (previous.value ?? '') as never)
      if (previous.raw === undefined) delete process.env.MAIL_MAILER
      else process.env.MAIL_MAILER = previous.raw
    }
    assert.lengthOf(sent, 1)
    assert.deepEqual(sent[0].from, { address: 'kabar@uji.test', name: 'SIGRAK Uji' })
    assert.lengthOf(configs, 1)
    assert.equal(configs[0].host, 'smtp.uji.test')
    assert.equal(configs[0].port, 587)
    assert.isTrue(configs[0].requireTLS)
    assert.deepEqual(configs[0].auth, {
      type: 'login',
      user: 'pengirim@uji.test',
      pass: PASSWORD_VALUE,
    })

    // A restore drill sets MAIL_MAILER=json: nothing leaves through the console values.
    mailSeams.envMailer('json')
    assert.equal(await mailSource(), 'env')
    const drill = await queueInvitation()
    assert.isString(drill.messageId)
    assert.lengthOf(sent, 1, 'the console transport sent nothing more')
    assert.lengthOf(configs, 1, 'no console transport was built')
  })

  test('"Kirim email uji" sends to the staff member with the settings in use', async ({
    client,
    assert,
  }) => {
    const { owner, session } = await ownerSession(client)
    const { sent, transport } = captureTransport()
    mailSeams.transport(() => transport)
    mailSeams.envMailer(undefined)
    await post(client, session, `${PAGE}/email`, mailForm())

    const { response, session: next } = await post(client, session, `${PAGE}/email/uji`)
    assert.equal(response.header('location'), PAGE)
    assert.lengthOf(sent, 1)
    assert.deepEqual(sent[0].to, [owner.email])
    assert.equal(sent[0].subject, 'Email uji dari konsol SIGRAK')
    const page = await inertiaPage(client, next, PAGE)
    assert.include(page.body().flash?.success ?? '', owner.email)

    const failing: MailTransportContract = {
      async send() {
        throw new Error('Invalid login: 535 Username and Password not accepted')
      },
    }
    mailSeams.transport(() => failing)
    await post(client, session, `${PAGE}/email/uji`)
    const logs = await logsOf('integration.mail_tested')
    assert.deepEqual(
      logs.map((log) => log.changes),
      [
        { source: 'console', ok: true },
        { source: 'console', ok: false },
      ]
    )
  })

  test('the fake mailer of the tests still catches the test mail', async ({ client, assert }) => {
    const { fake, restore } = fakeMail()
    try {
      const { owner, session } = await ownerSession(client)
      await post(client, session, `${PAGE}/email/uji`)
      const mails = fake.mails.sent()
      assert.lengthOf(mails, 1)
      assert.isTrue(mails[0].message.hasTo(owner.email))
    } finally {
      restore()
    }
  })

  test('chatbot keys: added, refused twice, removed; the page sees only last four', async ({
    client,
    assert,
  }) => {
    const { session } = await ownerSession(client)
    await post(client, session, `${PAGE}/chatbot`, {
      base_url: 'https://api.uji.test/v1',
      model: 'gpt-uji-mini',
    })
    await post(client, session, `${PAGE}/chatbot/kunci`, {
      label: 'Utama',
      secret: 'sk-uji-aaaa1111',
    })
    await post(client, session, `${PAGE}/chatbot/kunci`, {
      label: 'Kedua',
      secret: 'sk-uji-bbbb2222',
    })
    await post(client, session, `${PAGE}/chatbot/kunci`, {
      label: 'Lagi',
      secret: 'sk-uji-aaaa1111',
    })

    let page = await inertiaPage(client, session, PAGE)
    const { chatbot } = page.inertiaProps
    assert.equal(chatbot.baseUrl, 'https://api.uji.test/v1')
    assert.deepEqual(
      chatbot.keys.map((key: { label: string; last4: string }) => [key.label, key.last4]),
      [
        ['Utama', '1111'],
        ['Kedua', '2222'],
      ]
    )
    assert.notInclude(JSON.stringify(page.inertiaProps), 'sk-uji-aaaa1111')

    await post(client, session, `${PAGE}/chatbot/kunci/${chatbot.keys[0].id}/hapus`)
    page = await inertiaPage(client, session, PAGE)
    assert.deepEqual(
      page.inertiaProps.chatbot.keys.map((key: { label: string }) => key.label),
      ['Kedua']
    )
    // The provider, two keys added, one removed; the repeated key was refused.
    const logs = await logsOf('setting_change.applied')
    assert.lengthOf(logs, 4)
    // The marker names the key by label and last four characters only.
    type Entry = { label: string; last4: string }
    type Marker = { secret: string; added: Entry[]; removed: Entry[] }
    const keysOf = (entries: Entry[]) => entries.map((entry) => [entry.label, entry.last4])
    const markerOf = (log: (typeof logs)[number]) =>
      (log.changes as { changes: Record<string, Marker> }).changes['chatbot.keys @ global']
    const added = markerOf(logs[1])
    assert.equal(added.secret, 'replaced')
    assert.deepEqual(keysOf(added.added), [['Utama', '1111']])
    assert.deepEqual(added.removed, [])
    const removed = markerOf(logs[3])
    assert.deepEqual([keysOf(removed.added), keysOf(removed.removed)], [[], [['Utama', '1111']]])
    for (const log of logs) assert.notInclude(JSON.stringify(log.changes), 'sk-uji-')
  })

  test('storage and the team key keep their secrets; clearing removes and logs', async ({
    client,
    assert,
  }) => {
    const { session } = await ownerSession(client)
    const storage = {
      endpoint: 'https://akun-uji.r2.cloudflarestorage.com',
      region: 'auto',
      bucket: 'sigrak-uji',
      access_key_id: 'AKIAUJI0001',
      secret_access_key: 'rahasia-uji-0002',
    }
    await post(client, session, `${PAGE}/penyimpanan`, storage)
    await post(client, session, `${PAGE}/penyimpanan`, {
      ...storage,
      bucket: 'sigrak-uji-2',
      access_key_id: '',
      secret_access_key: '',
    })
    const saved = await readIntegration('storage')
    assert.equal(saved!.value.bucket, 'sigrak-uji-2')
    assert.equal(saved!.value.secretAccessKey, 'rahasia-uji-0002')

    let page = await inertiaPage(client, session, PAGE)
    assert.deepEqual(page.inertiaProps.storage.secretAccessKey, { set: true, last4: '0002' })

    await post(client, session, `${PAGE}/storage/kosongkan`)
    assert.isNull(await readIntegration('storage'))
    page = await inertiaPage(client, session, PAGE)
    assert.isFalse(page.inertiaProps.storage.saved)
    const [, , cleared] = await logsOf('setting_change.applied')
    const changes = cleared.changes.changes as Record<string, unknown>
    assert.deepEqual(changes['storage.public.s3.secret_access_key @ global'], {
      secret: 'cleared',
    })
    assert.deepEqual(changes['storage.public.s3.bucket @ global'], ['sigrak-uji-2', null])

    const { response } = await post(client, session, `${PAGE}/nothing/kosongkan`)
    assert.equal(response.status(), 404)
  })

  test('several AI test keys per provider; only providers with an adapter are tested (D-482)', async ({
    client,
    assert,
  }) => {
    const { session } = await ownerSession(client)
    const keys = [
      { provider: 'gemini', label: 'Gemini 1', secret: 'gemini-uji-key-1111' },
      { provider: 'gemini', label: 'Gemini 2', secret: 'gemini-uji-key-2222' },
      {
        provider: 'openai_compatible',
        label: 'OpenRouter',
        secret: 'sk-or-uji-3333',
        base_url: 'https://api.uji.test/v1',
      },
      { provider: 'anthropic', label: 'Claude', secret: 'sk-ant-uji-4444' },
    ]
    for (const key of keys) await post(client, session, `${PAGE}/kunci-ai`, key)
    // The same key twice, and OpenAI-compatible without its address, are refused.
    await post(client, session, `${PAGE}/kunci-ai`, { ...keys[0], label: 'Lagi' })
    await post(client, session, `${PAGE}/kunci-ai`, {
      provider: 'openai_compatible',
      label: 'Tanpa alamat',
      secret: 'sk-uji-tanpa-5555',
    })

    let page = await inertiaPage(client, session, PAGE)
    const groups = page.inertiaProps.teamKeys as {
      provider: string
      testable: boolean
      keys: { id: string; label: string; last4: string; baseUrl: string | null }[]
    }[]
    assert.deepEqual(
      groups.map((entry) => [entry.provider, entry.testable, entry.keys.length]),
      [
        ['gemini', true, 2],
        ['openai_compatible', false, 1],
        ['anthropic', false, 1],
      ]
    )
    assert.equal(groups[1].keys[0].baseUrl, 'https://api.uji.test/v1')
    assert.equal(groups[0].keys[1].last4, '2222')
    assert.notInclude(JSON.stringify(page.inertiaProps), 'gemini-uji-key-1111')

    const secrets: string[] = []
    aiProviders.swap(
      () =>
        new FakeProvider((call) => {
          secrets.push(call.credential.secret)
          return { kind: 'ok' }
        })
    )
    try {
      const gemini = groups[0].keys[1]
      const tested = await post(client, session, `${PAGE}/kunci-ai/${gemini.id}/uji`)
      page = await inertiaPage(client, tested.session, PAGE)
      assert.include(page.body().flash?.success ?? '', 'Kunci menjawab')
      const claude = groups[2].keys[0]
      const refused = await post(client, session, `${PAGE}/kunci-ai/${claude.id}/uji`)
      page = await inertiaPage(client, refused.session, PAGE)
      assert.include(page.body().flash?.error ?? '', 'belum bisa diuji')
      assert.deepEqual(secrets, ['gemini-uji-key-2222'])
    } finally {
      aiProviders.restore()
    }

    await post(client, session, `${PAGE}/kunci-ai/${groups[0].keys[0].id}/hapus`)
    const saved = await readIntegration('ai_team_key')
    assert.deepEqual(
      saved!.value.keys.map((key) => key.label),
      ['Gemini 2', 'OpenRouter', 'Claude']
    )
    // Four keys added and one removed, each its own change.
    assert.lengthOf(await logsOf('setting_change.applied'), 5)
    assert.lengthOf(await logsOf('integration.key_tested'), 2)
    for (const log of await StaffActivityLog.all()) {
      assert.notInclude(JSON.stringify(log.changes), 'uji-key')
    }
  })

  test('invalid values are refused with field errors', async ({ client, assert }) => {
    const { session } = await ownerSession(client)
    const { response } = await post(
      client,
      session,
      `${PAGE}/email`,
      mailForm({ host: 'smtp uji', port: 70000, from_address: 'bukan-email' })
    )
    assert.equal(response.status(), 302)
    assert.isNull(await readIntegration('mail'))
    const bad = await post(client, session, `${PAGE}/chatbot`, {
      base_url: 'http://tanpa-https.test',
      model: 'gpt',
    })
    assert.equal(bad.response.status(), 302)
    assert.isNull(await readIntegration('chatbot'))
  })
})
