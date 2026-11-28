import { test } from '@japa/runner'
import { parseEnvelope, type Event } from '@sentry/core'
import errorReporting from '#error_reporting/main'
import { FILTERED } from '#error_reporting/scrubber'
import { visit } from '#tests/helpers'
import {
  BROWSER_DSN,
  fakeGlitchTip,
  reportingConfig,
  restoreReporting,
} from '#tests/error_reporting'

const relayUrl = () => `http://${process.env.HOST}:${process.env.PORT}/galat`

/** What @sentry/browser sends through its tunnel: an event, a replay and user feedback. */
function browserEnvelope() {
  const event = {
    event_id: 'fedcba9876543210fedcba9876543210',
    platform: 'javascript',
    message: 'TypeError at siswa budi.santoso@example.com',
    user: { id: 7, email: 'budi.santoso@example.com', ip_address: '{{auto}}' },
    request: {
      url: 'https://app.sigrak.test/siswa?nisn=0012345678',
      headers: { 'User-Agent': 'Mozilla/5.0', 'Cookie': 'sesi=abc123' },
    },
    extra: { nama: 'Budi Santoso' },
  }
  const feedback = { contexts: { feedback: { name: 'Budi Santoso', message: 'Tolong' } } }
  return [
    JSON.stringify({
      event_id: event.event_id,
      dsn: 'https://evil@attacker.example/9',
      sent_at: new Date().toISOString(),
    }),
    JSON.stringify({ type: 'event' }),
    JSON.stringify(event),
    JSON.stringify({ type: 'replay_event' }),
    JSON.stringify({ replay_id: 'x', urls: ['https://app.sigrak.test/siswa?nisn=0012345678'] }),
    JSON.stringify({ type: 'feedback' }),
    JSON.stringify(feedback),
  ].join('\n')
}

function post(body: string, headers: Record<string, string> = {}) {
  return fetch(relayUrl(), {
    method: 'POST',
    body,
    headers: { 'Content-Type': 'text/plain;charset=UTF-8', ...headers },
  })
}

test.group('Error reporting: browser relay (D-403)', (group) => {
  group.each.teardown(() => restoreReporting())

  test('off without a browser DSN: no relay and no SDK in the page', async ({ client, assert }) => {
    const response = await post(browserEnvelope())
    assert.equal(response.status, 404)
    const page = await visit(client, 'app', '/masuk')
    assert.notInclude(page.text(), 'sigrak-error-reporting')
  })

  test('the page carries the SDK settings but never the DSN', async ({ client, assert }) => {
    errorReporting.configure(reportingConfig({ browserDsn: BROWSER_DSN, release: '2027.1.0' }))
    const page = await visit(client, 'app', '/masuk')
    assert.include(page.text(), '<meta name="sigrak-error-reporting"')
    assert.include(page.text(), '2027.1.0')
    assert.notInclude(page.text(), 'browserkey')
  })

  test('forwards only the scrubbed error event, with the server DSN', async ({ assert }) => {
    const glitchtip = fakeGlitchTip()
    errorReporting.configure(reportingConfig({ browserDsn: BROWSER_DSN, environment: 'staging' }), {
      fetch: glitchtip.fetch,
    })

    const response = await post(browserEnvelope())
    assert.equal(response.status, 200)
    assert.lengthOf(glitchtip.requests, 1)

    const [request] = glitchtip.requests
    assert.match(request.url, /^http:\/\/glitchtip\.test:8000\/api\/2\/envelope\/\?/)
    assert.include(request.url, 'sentry_key=browserkey')
    for (const value of ['budi.santoso', 'Budi Santoso', '0012345678', 'sesi=abc123', 'evil']) {
      assert.notInclude(request.body, value)
    }

    const [header, items] = parseEnvelope(request.body)
    assert.equal(header.dsn, BROWSER_DSN)
    assert.lengthOf(items, 1)
    assert.equal(items[0][0].type, 'event')
    const event = items[0][1] as Event
    assert.equal(event.environment, 'staging')
    assert.deepEqual(event.user, { id: 7 })
    assert.equal(event.request!.url, 'https://app.sigrak.test/siswa')
    assert.deepEqual(event.request!.headers, { 'user-agent': 'Mozilla/5.0' })
    assert.equal(event.extra!.nama, FILTERED)
  })

  test('drops envelopes without an error event, refuses junk and large bodies', async ({
    assert,
  }) => {
    const glitchtip = fakeGlitchTip()
    errorReporting.configure(reportingConfig({ browserDsn: BROWSER_DSN }), {
      fetch: glitchtip.fetch,
    })

    const sessionOnly = [
      JSON.stringify({ sent_at: new Date().toISOString() }),
      JSON.stringify({ type: 'session' }),
      JSON.stringify({ sid: 'x', status: 'ok' }),
    ].join('\n')
    const dropped = await post(sessionOnly)
    const junk = await post('not an envelope {')
    const large = await post('x'.repeat(300 * 1024))
    assert.equal(dropped.status, 200)
    assert.equal(junk.status, 400)
    assert.equal(large.status, 413)
    assert.lengthOf(glitchtip.requests, 0)
  })

  test('a GlitchTip outage never fails the page', async ({ assert }) => {
    const glitchtip = fakeGlitchTip(503)
    errorReporting.configure(reportingConfig({ browserDsn: BROWSER_DSN }), {
      fetch: glitchtip.fetch,
    })
    const response = await post(browserEnvelope())
    assert.equal(response.status, 200)
    assert.lengthOf(glitchtip.requests, 1)
  })
})
