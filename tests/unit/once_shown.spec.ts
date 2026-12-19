import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import { IncomingMessage, ServerResponse } from 'node:http'
import { Socket } from 'node:net'
import { mayEncryptHistory } from '#accounts/once_shown'

/**
 * History encryption of once-shown secrets (D-688) is asked for only
 * where the browser has Web Crypto: https, or localhost on plain http.
 */
async function contextFor(host: string, secure = false) {
  const socket = new Socket()
  if (secure) Object.assign(socket, { encrypted: true })
  const req = new IncomingMessage(socket)
  req.headers.host = host
  const res = new ServerResponse(req)
  return testUtils.createHttpContext({ req, res })
}

test.group('Accounts | once-shown history encryption needs a secure context', () => {
  test('https and loopback hosts encrypt; a plain-http development host does not', async ({
    assert,
  }) => {
    assert.isTrue(mayEncryptHistory(await contextFor('app.sigrak.id', true)))
    assert.isTrue(mayEncryptHistory(await contextFor('192.168.1.20:3333', true)))
    for (const host of ['localhost:3333', '127.0.0.1:3333', '[::1]:3333', 'app.localhost']) {
      assert.isTrue(mayEncryptHistory(await contextFor(host)), host)
    }
    for (const host of ['app.sigrak.test', '192.168.1.20:3333', 'localhost.evil.test']) {
      assert.isFalse(mayEncryptHistory(await contextFor(host)), host)
    }
  })
})
