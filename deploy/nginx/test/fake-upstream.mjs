// Fake web/exam upstream for deploy/nginx/test/run.sh. Echoes what nginx
// sends, streams SSE slowly, serves a hashed asset. Not used in production.
import { createServer } from 'node:http'
import { hostname } from 'node:os'

const role = process.env.ROLE ?? 'web'
const port = Number(process.env.PORT ?? 3333)

function json(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify(body))
}

function stream(res, count) {
  res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' })
  let sent = 0
  const timer = setInterval(() => {
    sent += 1
    res.write(`data: ${sent}\n\n`)
    if (sent >= count) {
      clearInterval(timer)
      res.end()
    }
  }, 200)
  res.on('close', () => clearInterval(timer))
}

createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://upstream')
  let bytes = 0
  req.on('data', (chunk) => {
    bytes += chunk.length
  })
  req.on('end', () => {
    if (url.pathname === '/healthz') {
      return json(res, 200, { status: 'ok', role })
    }
    // Ten events, one every 200 ms: an unbuffered proxy shows the first at once.
    if (url.pathname === '/__transmit/events') {
      return stream(res, 10)
    }
    if (url.pathname === '/assets/assets/app-AbCd1234.js') {
      res.writeHead(200, {
        'Content-Type': 'text/javascript',
        'Cache-Control': 'no-cache',
        'Set-Cookie': 'leak=1',
      })
      return res.end(`console.log(${JSON.stringify(role)})\n`.repeat(100))
    }
    if (url.pathname.startsWith('/assets/')) {
      return json(res, 404, { error: 'not found' })
    }
    if (url.pathname === '/big') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
      return res.end('<p>SIGRAK</p>\n'.repeat(400))
    }
    json(res, 200, {
      role,
      replica: hostname(),
      method: req.method,
      path: url.pathname,
      host: req.headers.host ?? null,
      xff: req.headers['x-forwarded-for'] ?? null,
      xfp: req.headers['x-forwarded-proto'] ?? null,
      xfh: req.headers['x-forwarded-host'] ?? null,
      forwarded: req.headers.forwarded ?? null,
      xRealIp: req.headers['x-real-ip'] ?? null,
      requestId: req.headers['x-request-id'] ?? null,
      bodyBytes: bytes,
    })
  })
}).listen(port, () => {
  console.log(`fake ${role} upstream on ${port}`)
})
