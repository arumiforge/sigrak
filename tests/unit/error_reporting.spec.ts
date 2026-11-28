import { test } from '@japa/runner'
import { parseEnvelope, type Event } from '@sentry/core'
import { errors } from '@adonisjs/core/http'
import testUtils from '@adonisjs/core/services/test_utils'
import HttpExceptionHandler from '#exceptions/handler'
import errorReporting from '#error_reporting/main'
import { FILTERED, isSensitiveKey, scrubEvent, scrubString } from '#error_reporting/scrubber'
import {
  SERVER_DSN,
  fakeGlitchTip,
  reportingConfig,
  restoreReporting,
} from '#tests/error_reporting'

/** Personal data that must never reach GlitchTip (D-403). */
const PERSONAL = [
  'Budi Santoso',
  'budi.santoso@example.com',
  '0012345678', // NISN
  '3201234567890001', // NIK
  '0812-3456-7890',
  '+62 812 3456 7890',
  '203.0.113.45',
  '2001:db8:85a3:0:0:8a2e:370:7334',
  'rahasia-sekali',
  'sesi=abc123',
  'Bearer eyJhbGciOiJIUzI1NiJ9.payload.sig',
  'Jl. Melati No. 5',
]

function assertNoPersonalData(assert: { notInclude(a: string, b: string): void }, text: string) {
  for (const value of PERSONAL) {
    assert.notInclude(text, value)
  }
}

function eventWithPersonalData(): Event {
  return {
    event_id: '0123456789abcdef0123456789abcdef',
    message: 'Gagal mengirim ke budi.santoso@example.com dari 203.0.113.45',
    user: {
      id: 42,
      email: 'budi.santoso@example.com',
      username: 'Budi Santoso',
      ip_address: '203.0.113.45',
    },
    request: {
      method: 'POST',
      url: 'https://app.sigrak.test/siswa/cari?nisn=0012345678&token=rahasia-sekali#x',
      data: { nama: 'Budi Santoso', nisn: '0012345678' },
      cookies: { sigrak_app_session: 'sesi=abc123' },
      query_string: 'nisn=0012345678',
      headers: {
        'Cookie': 'sesi=abc123',
        'Authorization': 'Bearer eyJhbGciOiJIUzI1NiJ9.payload.sig',
        'X-Forwarded-For': '203.0.113.45',
        'CF-Connecting-IP': '2001:db8:85a3:0:0:8a2e:370:7334',
        'User-Agent': 'Mozilla/5.0',
        'Referer': 'https://app.sigrak.test/masuk?email=budi.santoso@example.com',
      },
      env: { REMOTE_ADDR: '203.0.113.45' },
    },
    exception: {
      values: [
        {
          type: 'DatabaseError',
          value:
            'duplicate key: Key (nik)=(3201234567890001) already exists; call 0812-3456-7890 or +62 812 3456 7890',
          stacktrace: {
            frames: [
              {
                filename: '/app/build/app/students/import.js',
                function: 'importRow',
                lineno: 10,
                colno: 5,
                vars: { row: { nama: 'Budi Santoso', alamat: 'Jl. Melati No. 5' } },
              },
            ],
          },
        },
      ],
    },
    breadcrumbs: [
      {
        category: 'http',
        message: 'GET /api?email=budi.santoso@example.com',
        data: { url: '/siswa?nisn=0012345678', status_code: 200 },
      },
    ],
    extra: {
      nama_lengkap: 'Budi Santoso',
      studentName: 'Budi Santoso',
      password: 'rahasia-sekali',
      note: 'NISN 0012345678 tidak cocok',
      jobName: 'exports:excel',
      nested: { parent: { phone: '0812-3456-7890' }, ok: 'tetap' },
    },
    tags: { queue: 'exports', area: 'app' },
    contexts: {
      runtime: { name: 'node', version: 'v26.1.0' },
      school: { name: 'SD Negeri 1', address: 'Jl. Melati No. 5' },
    },
  }
}

test.group('Error reporting: scrubber (D-403)', () => {
  test('removes names, NISN, NIK, emails, phones, IPs, cookies, tokens and bodies', ({
    assert,
  }) => {
    const scrubbed = scrubEvent(eventWithPersonalData())
    assertNoPersonalData(assert, JSON.stringify(scrubbed))

    assert.deepEqual(scrubbed.user, { id: 42 })
    assert.deepEqual(scrubbed.request, {
      method: 'POST',
      url: 'https://app.sigrak.test/siswa/cari',
      headers: { 'user-agent': 'Mozilla/5.0', 'referer': 'https://app.sigrak.test/masuk' },
    })
    assert.equal(scrubbed.message, 'Gagal mengirim ke [email] dari [ip]')
    assert.equal(
      scrubbed.exception!.values![0].value,
      `duplicate key: Key (nik)=(${FILTERED}) already exists; call [phone] or [phone]`
    )
    assert.notProperty(scrubbed.exception!.values![0].stacktrace!.frames![0], 'vars')
    assert.equal(scrubbed.breadcrumbs![0].data!.url, '/siswa')
    assert.equal(scrubbed.extra!.nama_lengkap, FILTERED)
    assert.equal(scrubbed.extra!.studentName, FILTERED)
    assert.equal(scrubbed.extra!.password, FILTERED)
    assert.equal(scrubbed.extra!.note, 'NISN [number] tidak cocok')
    assert.equal(scrubbed.contexts!.school!.name, FILTERED)
  })

  test('keeps the technical facts needed to fix the error', ({ assert }) => {
    const scrubbed = scrubEvent(eventWithPersonalData())
    const frame = scrubbed.exception!.values![0].stacktrace!.frames![0]
    assert.equal(scrubbed.exception!.values![0].type, 'DatabaseError')
    assert.equal(frame.filename, '/app/build/app/students/import.js')
    assert.equal(frame.lineno, 10)
    assert.equal(scrubbed.extra!.jobName, 'exports:excel')
    assert.deepEqual((scrubbed.extra!.nested as Record<string, unknown>).ok, 'tetap')
    assert.deepEqual(scrubbed.tags, { queue: 'exports', area: 'app' })
    assert.deepEqual(scrubbed.contexts!.runtime, { name: 'node', version: 'v26.1.0' })
  })

  test('tells personal keys from technical ones', ({ assert }) => {
    for (const key of ['name', 'nama', 'fullName', 'nama_siswa', 'email', 'NISN', 'ipAddress']) {
      assert.isTrue(isSensitiveKey(key), key)
    }
    for (const key of ['jobName', 'queue_name', 'hostname', 'status', 'route', 'version']) {
      assert.isFalse(isSensitiveKey(key), key)
    }
  })

  test('leaves short numbers, times and versions alone', ({ assert }) => {
    assert.equal(
      scrubString('Timeout after 3000 ms at 2026-11-28T10:20:30 on v2026.1.0'),
      'Timeout after 3000 ms at 2026-11-28T10:20:30 on v2026.1.0'
    )
  })
})

test.group('Error reporting: server SDK (D-403)', (group) => {
  group.each.teardown(() => restoreReporting())

  test('stays off without a DSN and sends nothing', async ({ assert }) => {
    const glitchtip = fakeGlitchTip()
    errorReporting.configure(reportingConfig({ dsn: undefined, browserDsn: undefined }), {
      fetch: glitchtip.fetch,
    })
    assert.isFalse(errorReporting.enabled)
    assert.isNull(errorReporting.browserSettings())
    assert.isUndefined(errorReporting.report(new Error('budi.santoso@example.com')))
    await errorReporting.flush(100)
    assert.lengthOf(glitchtip.requests, 0)
  })

  test('the test environment has reporting off', ({ assert }) => {
    assert.isFalse(errorReporting.enabled)
    assert.isNull(errorReporting.browserSettings())
  })

  test('sends a scrubbed event with the CalVer release and environment', async ({ assert }) => {
    const glitchtip = fakeGlitchTip()
    errorReporting.configure(
      reportingConfig({ dsn: SERVER_DSN, environment: 'staging', release: '2027.1.0' }),
      { fetch: glitchtip.fetch }
    )
    assert.isTrue(errorReporting.enabled)

    const error = new Error('Kirim gagal ke budi.santoso@example.com (NISN 0012345678)')
    const eventId = errorReporting.report(error, {
      userId: 42,
      tags: { queue: 'default', job: 'mail:send' },
      extra: { nama: 'Budi Santoso', ip: '203.0.113.45', attempt: 3 },
    })
    assert.isString(eventId)
    assert.isTrue(await errorReporting.flush(2000))

    assert.lengthOf(glitchtip.requests, 1)
    const [request] = glitchtip.requests
    assert.match(request.url, /^http:\/\/glitchtip\.test:8000\/api\/1\/envelope\/\?/)
    assert.include(request.url, 'sentry_key=serverkey')
    assertNoPersonalData(assert, request.body)

    const [, items] = parseEnvelope(request.body)
    const event = items[0][1] as Event
    assert.equal(items[0][0].type, 'event')
    assert.equal(event.release, '2027.1.0')
    assert.equal(event.environment, 'staging')
    assert.equal(event.platform, 'node')
    assert.deepEqual(event.user, { id: 42 })
    assert.equal(event.tags!.job, 'mail:send')
    assert.equal(event.extra!.nama, FILTERED)
    assert.equal(event.extra!.attempt, 3)
    assert.equal(event.exception!.values![0].value, 'Kirim gagal ke [email] (NISN [number])')
    const frames = event.exception!.values![0].stacktrace!.frames!
    assert.isAbove(frames.length, 0)
    assert.isTrue(frames.some((frame) => frame.filename?.endsWith('error_reporting.spec.ts')))
  })

  test('the exception handler sends server errors only, not 404s', async ({ assert }) => {
    const glitchtip = fakeGlitchTip()
    errorReporting.configure(reportingConfig({ dsn: SERVER_DSN }), { fetch: glitchtip.fetch })
    const ctx = await testUtils.createHttpContext()
    // The handler logs first; keep the test output quiet.
    ctx.logger = ctx.logger.child({}, { level: 'silent' })
    const handler = new HttpExceptionHandler()

    await handler.report(new errors.E_ROUTE_NOT_FOUND(['GET', '/tidak-ada']), ctx)
    await handler.report(new Error('Database down for budi.santoso@example.com'), ctx)
    await errorReporting.flush(2000)

    assert.lengthOf(glitchtip.requests, 1)
    assertNoPersonalData(assert, glitchtip.requests[0].body)
    const event = parseEnvelope(glitchtip.requests[0].body)[1][0][1] as Event
    assert.equal(event.tags!.status, 500)
    assert.equal(event.exception!.values![0].value, 'Database down for [email]')
  })
})
