import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'
import logger from '@adonisjs/core/services/logger'
import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'
import { publicHost } from '#config/hosts'
import { Turnstile } from '#services/turnstile'
import { turnstileSeams } from '#integrations/turnstile'
import { pruneContactMessages } from '#publishing/contact_retention'
import { settings } from '#configuration/settings'
import { setGlobalSetting } from '#tests/settings'
import { createStaffWithRole, inertiaPage, postForm, signIn } from '#tests/accounts'
import { visitPublic } from '#tests/publishing'
import type { ApiClient, ApiResponse } from '@japa/api-client'

/**
 * sigrak.com tools (UX-12c): the contact form (`/kontak`), the demo
 * (`/demo`) and the price calculator (`/harga/hitung`) arrive
 * server-rendered and set no cookie; the contact form refuses what it
 * should, keeps its limits and Turnstile, logs no personal data, and
 * its messages reach the console inbox and leave again by retention.
 */

const ORIGIN = `http://${publicHost}`

const MESSAGE = {
  name: 'Bu Rina Lestari',
  role: 'principal',
  school: 'SD Negeri Uji Satu',
  contact: 'rina.lestari@contoh.id',
  topic: 'school',
  message: 'Kami ingin tahu biaya untuk dua belas guru dan fitur Rapor.',
}

function ssrRoot(html: string) {
  const match = /<div data-server-rendered="true" id="app">([\s\S]*)<\/div>\s*<\/body>/.exec(html)
  return match ? match[1] : null
}

/** POSTs the contact form as the page's script does (JSON, same origin, no cookie). */
function sendJson(
  client: ApiClient,
  data: Record<string, unknown>,
  origin: string | null = ORIGIN
) {
  const request = client
    .post('/kontak')
    .header('host', publicHost)
    .header('accept', 'application/json')
    .json(data)
    .redirects(0)
  return origin ? request.header('origin', origin) : request
}

/** Awaits a request and checks its status. */
async function expectStatus(request: PromiseLike<ApiResponse>, status: number) {
  const response = await request
  response.assertStatus(status)
  return response
}

/** The server-rendered root of a page on sigrak.com. */
async function publicRoot(client: ApiClient, path: string) {
  const response = await visitPublic(client, path)
  return ssrRoot(response.text())
}

async function storedMessages() {
  return (await db
    .connection('owner')
    .from('contact_messages')
    .orderBy('id')
    .select('*')) as Record<string, unknown>[]
}

function setup(group: Parameters<Parameters<typeof test.group>[1]>[0]) {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))
  group.each.setup(() => turnstileSeams.restore)
}

test.group('Public tools: pages', (group) => {
  setup(group)

  test('the three pages are server-rendered with their share preview and no cookie', async ({
    client,
    assert,
  }) => {
    const pages: [string, string, string[]][] = [
      ['/kontak', 'Hubungi Tim SIGRAK', ['Kirim pesan', 'Email atau nomor WhatsApp', 'Peran Anda']],
      [
        '/demo',
        'Coba demo SIGRAK',
        ['Coba membuat RPM dengan contoh', 'Pilih templat', 'Langkah 1 dari 4'],
      ],
      [
        '/harga/hitung',
        'Hitung biaya SIGRAK',
        ['Siapa yang membayar?', 'Rp60.000', 'Dibayar guru'],
      ],
    ]
    for (const [path, title, texts] of pages) {
      const response = await visitPublic(client, path)
      response.assertStatus(200)
      const html = response.text()
      const root = ssrRoot(html)
      assert.isNotNull(root, `${path} is server-rendered`)
      for (const text of texts) assert.include(root!, text, `${path}: ${text}`)
      assert.match(html, new RegExp(`<title[^>]*>${title} · SIGRAK</title>`))
      assert.include(html, `rel="canonical" href="${ORIGIN}${path}"`)
      assert.include(html, 'property="og:description"')
      assert.isUndefined(response.header('set-cookie'), `${path} sets no cookie`)
      assert.equal(response.header('cache-control'), 'public, max-age=300')
    }
  })

  test('the calculator renders a shared calculation from the address', async ({
    client,
    assert,
  }) => {
    const root = (await publicRoot(
      client,
      '/harga/hitung?untuk=sekolah&guru=12&tambahan=rapor,simulasi-tka'
    ))!
    assert.include(root, 'SIGRAK Sekolah')
    assert.include(root, 'SIGRAK Guru untuk 12 guru')
    assert.include(root, 'Rp200.000')
    assert.include(root, 'Rp600.000')
    assert.include(root, 'Rp800.000')

    // SIGRAK Pengawas: no number, the same honest text as /harga (D-500).
    const supervisor = (await publicRoot(client, '/harga/hitung?untuk=pengawas'))!
    assert.include(supervisor, 'Harga diumumkan saat langganan dibuka')
    assert.notInclude(supervisor, 'Dibayar guru')
  })

  test('a topic in the address preselects the contact form', async ({ client, assert }) => {
    const root = (await publicRoot(client, '/kontak?topik=school'))!
    assert.match(root, /<option value="school" selected="">Berlangganan untuk sekolah<\/option>/)
    const unknown = (await publicRoot(client, '/kontak?topik=%3Cscript%3E'))!
    assert.notInclude(unknown, '<script>')
  })
})

test.group('Public tools: contact form', (group) => {
  setup(group)

  test('a message is stored for the console, answered 201, without a cookie', async ({
    client,
    assert,
  }) => {
    const response = await sendJson(client, MESSAGE)
    response.assertStatus(201)
    response.assertBody({ status: 'sent' })
    assert.isUndefined(response.header('set-cookie'))
    assert.equal(response.header('cache-control'), 'no-store')

    const [row] = await storedMessages()
    assert.containsSubset(row, {
      name: 'Bu Rina Lestari',
      role: 'principal',
      school: 'SD Negeri Uji Satu',
      email: 'rina.lestari@contoh.id',
      whatsapp: null,
      topic: 'school',
      status: 'new',
    })
    // The activity log names the topic only, never the sender.
    const log = await db.connection('owner').from('staff_activity_logs').select('*')
    assert.lengthOf(log, 1)
    assert.equal(log[0].action, 'contact_message.receive')
    assert.deepEqual(log[0].changes, { topic: 'school' })
  })

  test('a WhatsApp number is stored in the +62 form', async ({ client, assert }) => {
    await expectStatus(sendJson(client, { ...MESSAGE, contact: '0812-3456-7890' }), 201)
    const [row] = await storedMessages()
    assert.equal(row.whatsapp, '+6281234567890')
    assert.isNull(row.email)
  })

  test('refused fields come back with plain messages and nothing is stored', async ({
    client,
    assert,
  }) => {
    const response = await sendJson(client, {
      name: '',
      role: 'admin',
      contact: '12345',
      topic: '',
      message: 'Halo',
    })
    response.assertStatus(422)
    assert.deepEqual(response.body().errors, {
      name: 'Tulis nama Anda.',
      role: 'Pilih peran Anda dari daftar.',
      contact:
        'Tulis email yang lengkap, misalnya nama@contoh.id, atau nomor WhatsApp yang diawali 08.',
      topic: 'Pilih topik pesan.',
      message: 'Pesan paling sedikit 10 karakter, supaya kami paham kebutuhan Anda.',
    })
    assert.lengthOf(await storedMessages(), 0)
  })

  test('a post from another site is refused', async ({ client, assert }) => {
    const foreign = await sendJson(client, MESSAGE, 'https://contoh-lain.test')
    foreign.assertStatus(403)
    assert.include(foreign.body().error, 'dari luar situs SIGRAK')

    const crossSite = await sendJson(client, MESSAGE, null).header('sec-fetch-site', 'cross-site')
    crossSite.assertStatus(403)

    const broken = await sendJson(client, MESSAGE, 'not a url')
    broken.assertStatus(403)
    assert.lengthOf(await storedMessages(), 0)
  })

  test('a filled honeypot is told "sent" and nothing is stored', async ({ client, assert }) => {
    const response = await sendJson(client, { ...MESSAGE, website: 'https://spam.test' })
    response.assertStatus(201)
    assert.lengthOf(await storedMessages(), 0)
  })

  test('one address may send three messages an hour', async ({ client, assert }) => {
    for (let index = 0; index < 3; index++) {
      await expectStatus(sendJson(client, { ...MESSAGE, contact: 'RINA.lestari@contoh.id ' }), 201)
    }
    const fourth = await sendJson(client, MESSAGE)
    fourth.assertStatus(429)
    assert.include(fourth.body().error, '3 pesan dalam 60 menit terakhir')
    // Another address from the same school IP still goes through (D-479).
    await expectStatus(sendJson(client, { ...MESSAGE, contact: 'guru.lain@contoh.id' }), 201)
    assert.lengthOf(await storedMessages(), 4)
  })

  test('the per-IP flood brake stops a burst', async ({ client, assert }) => {
    for (let index = 0; index < 30; index++) {
      await expectStatus(sendJson(client, { ...MESSAGE, message: '' }), 422)
    }
    const response = await sendJson(client, MESSAGE)
    response.assertStatus(429)
    assert.include(response.body().error, '10 menit lagi')
    assert.lengthOf(await storedMessages(), 0)
  })

  test('Turnstile guards the form when it is on (sigrak.com hostname)', async ({
    client,
    assert,
    cleanup,
  }) => {
    turnstileSeams.env({ enabled: true, siteKey: 'site-key', secretKey: 'secret-key' })
    cleanup(
      Turnstile.fake(async ({ token }) => {
        if (token === 'down') throw new Error('unreachable')
        return {
          success: token !== 'bad',
          hostname: token === 'app' ? 'app.sigrak.test' : publicHost,
        }
      })
    )

    // The page carries the widget's site key.
    const page = await visitPublic(client, '/kontak')
    assert.include(page.text(), 'site-key')

    const missing = await sendJson(client, MESSAGE)
    missing.assertStatus(422)
    assert.equal(
      missing.body().errors.turnstile,
      'Centang kotak verifikasi lagi, lalu kirim ulang.'
    )
    await expectStatus(sendJson(client, { ...MESSAGE, 'cf-turnstile-response': 'bad' }), 422)
    // A token solved on app. does not count on sigrak.com.
    await expectStatus(sendJson(client, { ...MESSAGE, 'cf-turnstile-response': 'app' }), 422)
    const down = await sendJson(client, { ...MESSAGE, 'cf-turnstile-response': 'down' })
    down.assertStatus(422)
    assert.include(down.body().errors.turnstile, 'tidak bisa dihubungi')
    assert.lengthOf(await storedMessages(), 0)

    await expectStatus(sendJson(client, { ...MESSAGE, 'cf-turnstile-response': 'good' }), 201)
    assert.lengthOf(await storedMessages(), 1)
  })

  test('without JavaScript the page comes back with errors, then with the sent state', async ({
    client,
    assert,
  }) => {
    const refused = await client
      .post('/kontak')
      .header('host', publicHost)
      .header('origin', ORIGIN)
      .form({ ...MESSAGE, contact: 'salah' })
      .redirects(0)
    refused.assertStatus(422)
    const page = ssrRoot(refused.text())!
    assert.include(page, 'Pesan belum terkirim. Periksa lagi kolom berikut:')
    assert.include(page, 'Bu Rina Lestari')
    assert.isUndefined(refused.header('set-cookie'))

    const sent = await client
      .post('/kontak')
      .header('host', publicHost)
      .header('origin', ORIGIN)
      .form(MESSAGE)
      .redirects(0)
    sent.assertStatus(200)
    assert.include(ssrRoot(sent.text())!, 'Pesan Anda sudah terkirim')
    assert.equal(sent.header('cache-control'), 'no-store')
    assert.lengthOf(await storedMessages(), 1)
  })

  test('no personal data reaches the logs', async ({ client, assert, cleanup }) => {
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

    turnstileSeams.env({ enabled: true, siteKey: 'site-key', secretKey: 'secret-key' })
    cleanup(
      Turnstile.fake(async ({ token }) => {
        if (token === 'down') throw new Error('unreachable')
        return { success: true, hostname: publicHost }
      })
    )
    const phone = { ...MESSAGE, contact: '0812-9876-5432' }
    await sendJson(client, { ...MESSAGE, 'cf-turnstile-response': 'ok' })
    await sendJson(client, { ...phone, 'cf-turnstile-response': 'ok' })
    await sendJson(client, { ...MESSAGE, 'cf-turnstile-response': 'down' })
    await sendJson(client, { ...MESSAGE, 'message': '', 'cf-turnstile-response': 'ok' })

    const output = lines.join('\n')
    assert.isAbove(
      lines.length,
      0,
      'the logger was listening (the unreachable Turnstile is logged)'
    )
    for (const secret of [
      'Rina',
      'rina.lestari',
      'contoh.id',
      '9876',
      'SD Negeri Uji',
      'dua belas guru',
    ]) {
      assert.notInclude(output, secret)
    }
  })
})

test.group('Public tools: console inbox', (group) => {
  setup(group)

  async function received(count = 2) {
    const now = DateTime.now()
    for (let index = 0; index < count; index++) {
      await db
        .connection('owner')
        .table('contact_messages')
        .insert({
          name: `Pengirim ${index + 1}`,
          role: 'teacher',
          school: null,
          email: index === 0 ? `pengirim${index}@contoh.id` : null,
          whatsapp: index === 0 ? null : '+6281234567890',
          topic: 'help',
          message: `Pertanyaan nomor ${index + 1} tentang SIGRAK.`,
          status: 'new',
          created_at: now.minus({ minutes: 10 - index }).toJSDate(),
          updated_at: now.toJSDate(),
        })
    }
    const rows = await storedMessages()
    return rows.map((row) => Number(row.id))
  }

  test('support lists masked messages and opens one in full', async ({ client, assert }) => {
    const [first, second] = await received()
    const staff = await createStaffWithRole('support')
    const session = await signIn(client, 'admin', staff.email)

    const list = await inertiaPage(client, session, '/pesan-kontak')
    list.assertStatus(200)
    const props = list.body().props
    assert.deepEqual(props.counts, { new: 2, answered: 0 })
    assert.deepEqual(
      props.items.map((item: { id: number; contact: string }) => [item.id, item.contact]),
      [
        [first, 'pe***@contoh.id'],
        [second, '0812-****-7890'],
      ]
    )

    const detail = await inertiaPage(client, session, `/pesan-kontak/${second}`)
    detail.assertStatus(200)
    assert.equal(detail.body().props.message.whatsapp, '0812-3456-7890')
    // The link opens with the WhatsApp template's text (D-585).
    assert.equal(
      detail.body().props.message.whatsappUrl,
      `https://wa.me/6281234567890?text=${encodeURIComponent(
        'Halo, Pengirim 2. Terima kasih sudah menghubungi SIGRAK. Kami membalas pesan Anda lewat WhatsApp ini.'
      )}`
    )
  })

  test('marking answered, back, and deleting are logged with the id only', async ({
    client,
    assert,
  }) => {
    const [id] = await received(1)
    const staff = await createStaffWithRole('support')
    let session = await signIn(client, 'admin', staff.email)

    let result = await postForm(
      client,
      session,
      `/pesan-kontak/${id}/dijawab`,
      {},
      `/pesan-kontak/${id}`
    )
    session = result.session
    assert.equal(result.response.header('location'), `/pesan-kontak/${id}`)
    let [row] = await storedMessages()
    assert.equal(row.status, 'answered')
    assert.equal(Number(row.answered_by_staff_id), staff.id)
    assert.isNotNull(row.answered_at)

    result = await postForm(
      client,
      session,
      `/pesan-kontak/${id}/belum-dijawab`,
      {},
      `/pesan-kontak/${id}`
    )
    session = result.session
    ;[row] = await storedMessages()
    assert.equal(row.status, 'new')
    assert.isNull(row.answered_at)

    result = await postForm(client, session, `/pesan-kontak/${id}/hapus`, {}, `/pesan-kontak/${id}`)
    assert.equal(result.response.header('location'), '/pesan-kontak')
    assert.lengthOf(await storedMessages(), 0)

    const actions = await db
      .connection('owner')
      .from('staff_activity_logs')
      .where('subject_type', 'contact_message')
      .orderBy('id')
      .select('action', 'subject_id', 'changes')
    assert.deepEqual(
      actions.map((entry) => entry.action),
      ['contact_message.answer', 'contact_message.reopen', 'contact_message.delete']
    )
    assert.isTrue(actions.every((entry) => entry.subject_id === String(id)))
    assert.notInclude(JSON.stringify(actions), 'Pengirim')
  })

  test('staff without help_requests.manage cannot open the inbox', async ({ client }) => {
    const [id] = await received(1)
    const staff = await createStaffWithRole('marketing', { regionIds: [] })
    const session = await signIn(client, 'admin', staff.email)
    await expectStatus(inertiaPage(client, session, '/pesan-kontak'), 403)
    await expectStatus(inertiaPage(client, session, `/pesan-kontak/${id}`), 403)
  })

  test('retention deletes answered messages after 180 days and forgotten ones after 365', async ({
    assert,
  }) => {
    const now = DateTime.now()
    const rows = [
      {
        status: 'answered',
        answered_at: now.minus({ days: 181 }),
        created_at: now.minus({ days: 200 }),
      },
      {
        status: 'answered',
        answered_at: now.minus({ days: 10 }),
        created_at: now.minus({ days: 400 }),
      },
      { status: 'new', answered_at: null, created_at: now.minus({ days: 366 }) },
      { status: 'new', answered_at: null, created_at: now.minus({ days: 300 }) },
    ]
    for (const [index, row] of rows.entries()) {
      await db
        .connection('owner')
        .table('contact_messages')
        .insert({
          name: `Pengirim ${index}`,
          role: 'other',
          email: `p${index}@contoh.id`,
          topic: 'other',
          message: 'Pesan lama untuk uji retensi.',
          status: row.status,
          answered_at: row.answered_at?.toJSDate() ?? null,
          created_at: row.created_at.toJSDate(),
          updated_at: now.toJSDate(),
        })
    }
    assert.deepEqual(await pruneContactMessages(now), { answered: 1, unanswered: 1 })
    const kept = await storedMessages()
    assert.deepEqual(
      kept.map((row) => row.name),
      ['Pengirim 1', 'Pengirim 3']
    )

    // Shorter periods from the settings (R10) take the rest.
    try {
      await setGlobalSetting('retention.contact_messages.answered_days', 5)
      await setGlobalSetting('retention.contact_messages.unanswered_days', 200)
      assert.deepEqual(await pruneContactMessages(now), { answered: 1, unanswered: 1 })
      assert.lengthOf(await storedMessages(), 0)
    } finally {
      settings.clearCache()
    }
  })
})
