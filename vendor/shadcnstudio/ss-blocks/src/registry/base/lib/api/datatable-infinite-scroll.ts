// Next Imports
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE'
type StatusGroup = '2xx' | '4xx' | '5xx'

type TimingPhases = {
  dns: number
  connection: number
  tls: number
  response: number
}

type RequestLog = {
  id: string
  timestamp: string
  status: number
  method: Method
  host: string
  pathname: string
  latency: number
  region: { code: string; city: string }
  timing: TimingPhases
}

type HistogramBucket = {
  start: string
  total: number
  clientErrors: number
  serverErrors: number
}

const TOTAL_LOGS = 20000
const REPEATS_PER_REQUEST = 6
const DEFAULT_LIMIT = 30
const MAX_LIMIT = 100
const SIMULATED_LATENCY_MS = 600

const MINUTE_MS = 60 * 1000
const HOUR_MS = 60 * MINUTE_MS
const BUCKET_MS = 6 * HOUR_MS
const NEWEST_TIMESTAMP = Date.UTC(2026, 9, 12, 14, 4, 10)
const REQUEST_INTERVAL_MS = 5.6 * MINUTE_MS
const MIN_TRAFFIC_LOAD = 0.55
const TRAFFIC_LOAD_RANGE = 0.9

const REGIONS = [
  { code: 'ams', city: 'Amsterdam' },
  { code: 'iad', city: 'Washington D.C.' },
  { code: 'gru', city: 'Sao Paulo' },
  { code: 'syd', city: 'Sydney' },
  { code: 'fra', city: 'Frankfurt' },
  { code: 'hkg', city: 'Hong Kong' }
]

const ENDPOINTS: { method: Method; host: string; pathname: string }[] = [
  { method: 'POST', host: 'api.acme-shop.com', pathname: '/v1/customers' },
  { method: 'GET', host: 'acme-shop.com', pathname: '/bikes/city/cargo' },
  { method: 'GET', host: 'acme-shop.com', pathname: '/bikes/racing/tt' },
  { method: 'PUT', host: 'api.acme-shop.com', pathname: '/v1/orders/8841' },
  { method: 'GET', host: 'api.acme-shop.com', pathname: '/v1/products' },
  { method: 'DELETE', host: 'api.acme-shop.com', pathname: '/v1/carts/2209' },
  { method: 'POST', host: 'api.acme-shop.com', pathname: '/v1/payments' }
]

const hash = (value: number) => {
  const mixed = Math.imul(value ^ 0x9e3779b9, 0x85ebca6b)

  return (mixed ^ (mixed >>> 13)) >>> 0
}

const getStatus = (requestIndex: number) => {
  const roll = hash(requestIndex) % 100

  if (roll < 7) return 500
  if (roll < 19) return 404

  return 200
}

const getStatusGroup = (status: number): StatusGroup => (status >= 500 ? '5xx' : status >= 400 ? '4xx' : '2xx')

const REQUEST_TIMESTAMPS: number[] = (() => {
  const timestamps: number[] = []
  let current = NEWEST_TIMESTAMP

  for (let requestIndex = 0; requestIndex < TOTAL_LOGS / REPEATS_PER_REQUEST; requestIndex++) {
    timestamps.push(current)

    const load = MIN_TRAFFIC_LOAD + ((hash(Math.floor(current / BUCKET_MS)) % 100) / 100) * TRAFFIC_LOAD_RANGE
    const jitter = 0.7 + (hash(requestIndex + 7) % 60) / 100

    current -= (REQUEST_INTERVAL_MS / load) * jitter
  }

  return timestamps
})()

const createLog = (index: number): RequestLog => {
  const requestIndex = Math.floor(index / REPEATS_PER_REQUEST)
  const endpoint = ENDPOINTS[hash(requestIndex + 101) % ENDPOINTS.length]
  const region = REGIONS[index % REGIONS.length]
  const latency = 600 + (hash(index) % 900)
  const dns = 20 + (hash(index + 1) % 40)
  const connection = 40 + (hash(index + 2) % 80)
  const tls = 30 + (hash(index + 3) % 60)

  return {
    id: `req-${String(index + 1).padStart(5, '0')}`,
    timestamp: new Date(REQUEST_TIMESTAMPS[requestIndex]).toISOString(),
    status: getStatus(requestIndex * REPEATS_PER_REQUEST + (index % REPEATS_PER_REQUEST) * 7),
    ...endpoint,
    latency,
    region,
    timing: { dns, connection, tls, response: Math.max(latency - dns - connection - tls, 50) }
  }
}

const LOGS: RequestLog[] = Array.from({ length: TOTAL_LOGS }, (_, index) => createLog(index))

const parseCursor = (cursor: string | null) => {
  if (cursor === null || cursor === '') return -1

  const index = Number(cursor)

  return Number.isInteger(index) && index >= 0 && index < TOTAL_LOGS ? index : null
}

const parseLimit = (limit: string | null) => {
  if (limit === null) return DEFAULT_LIMIT

  const value = Number(limit)

  return Number.isInteger(value) && value > 0 ? Math.min(value, MAX_LIMIT) : null
}

const getHistogram = (logs: RequestLog[]): HistogramBucket[] => {
  const oldest = new Date(LOGS[LOGS.length - 1].timestamp).getTime()
  const firstBucketStart = Math.floor(oldest / BUCKET_MS) * BUCKET_MS
  const bucketCount = Math.floor((NEWEST_TIMESTAMP - firstBucketStart) / BUCKET_MS) + 1

  const buckets: HistogramBucket[] = Array.from({ length: bucketCount }, (_, index) => ({
    start: new Date(firstBucketStart + index * BUCKET_MS).toISOString(),
    total: 0,
    clientErrors: 0,
    serverErrors: 0
  }))

  logs.forEach(log => {
    const bucket = buckets[Math.floor((new Date(log.timestamp).getTime() - firstBucketStart) / BUCKET_MS)]
    const group = getStatusGroup(log.status)

    bucket.total += 1
    if (group === '4xx') bucket.clientErrors += 1
    if (group === '5xx') bucket.serverErrors += 1
  })

  return buckets
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl

  const after = parseCursor(searchParams.get('cursor'))
  const limit = parseLimit(searchParams.get('limit'))
  const query = (searchParams.get('q') ?? '').trim().toLowerCase()
  const status = searchParams.get('status')
  const method = searchParams.get('method')

  if (after === null) {
    return NextResponse.json({ error: 'Invalid cursor' }, { status: 400 })
  }

  if (limit === null) {
    return NextResponse.json({ error: 'Invalid limit' }, { status: 400 })
  }

  await new Promise(resolve => setTimeout(resolve, SIMULATED_LATENCY_MS))

  const matches = LOGS.filter(
    log =>
      (!status || getStatusGroup(log.status) === status) &&
      (!method || log.method === method) &&
      (!query ||
        log.pathname.includes(query) ||
        log.host.includes(query) ||
        log.region.city.toLowerCase().includes(query))
  )

  if (searchParams.get('view') === 'histogram') {
    return NextResponse.json({ buckets: getHistogram(matches), total: matches.length })
  }

  const startAt = matches.findIndex(log => Number(log.id.slice(4)) - 1 > after)
  const start = startAt === -1 ? matches.length : startAt
  const data = matches.slice(start, start + limit)
  const hasMore = start + limit < matches.length
  const lastItem = data[data.length - 1]

  return NextResponse.json({
    data,
    nextCursor: hasMore && lastItem ? String(Number(lastItem.id.slice(4)) - 1) : null,
    total: matches.length
  })
}
