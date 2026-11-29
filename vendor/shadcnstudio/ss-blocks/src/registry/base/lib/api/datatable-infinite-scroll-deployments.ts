// Next Imports
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

type Environment = 'staging' | 'production'
type DeploymentStatus = 'succeeded' | 'failed' | 'in-progress' | 'rolled-back'
type SortKey = 'started-desc' | 'started-asc' | 'duration-desc' | 'duration-asc'

type Deployment = {
  id: string
  service: string
  version: string
  commit: string
  environment: Environment
  status: DeploymentStatus
  region: string
  triggeredBy: { name: string; isBot: boolean; avatar?: string }
  startedAt: string
  durationSeconds: number | null
}

const TOTAL_DEPLOYMENTS = 10000
const DEFAULT_LIMIT = 30
const MAX_LIMIT = 100
const SIMULATED_LATENCY_MS = 600

const MINUTE_MS = 60 * 1000
const HOUR_MS = 60 * MINUTE_MS
const NEWEST_TIMESTAMP = Date.UTC(2026, 9, 12, 14, 4, 10)

const RANGE_MS: Record<string, number> = { '24h': 24 * HOUR_MS, '7d': 7 * 24 * HOUR_MS, '30d': 30 * 24 * HOUR_MS }
const SORT_KEYS: SortKey[] = ['started-desc', 'started-asc', 'duration-desc', 'duration-asc']
const STATUSES: DeploymentStatus[] = ['succeeded', 'failed', 'in-progress', 'rolled-back']

const SERVICES = [
  { name: 'web-app', major: 4 },
  { name: 'api-gateway', major: 2 },
  { name: 'auth-service', major: 3 },
  { name: 'billing-service', major: 1 },
  { name: 'checkout', major: 5 },
  { name: 'notifications', major: 2 },
  { name: 'search-indexer', major: 1 },
  { name: 'analytics-worker', major: 3 }
]

const REGIONS = ['us-east-1', 'us-west-2', 'eu-west-1', 'eu-central-1', 'ap-south-1', 'ap-southeast-1']

const AVATAR_BASE_URL = 'https://cdn.shadcnstudio.com/ss-assets/avatar'

const PEOPLE: Deployment['triggeredBy'][] = [
  { name: 'Olivia Smith', isBot: false, avatar: `${AVATAR_BASE_URL}/avatar-86.png` },
  { name: 'Liam Nguyen', isBot: false, avatar: `${AVATAR_BASE_URL}/avatar-74.png` },
  { name: 'Priya Patel', isBot: false, avatar: `${AVATAR_BASE_URL}/avatar-74.png` },
  { name: 'Mateo Silva', isBot: false, avatar: `${AVATAR_BASE_URL}/avatar-75.png` },
  { name: 'Hiro Tanaka', isBot: false, avatar: `${AVATAR_BASE_URL}/avatar-76.png` },
  { name: 'Emma Johnson', isBot: false, avatar: `${AVATAR_BASE_URL}/avatar-77.png` },
  { name: 'Noah Garcia', isBot: false, avatar: `${AVATAR_BASE_URL}/avatar-78.png` },
  { name: 'Ava Martinez', isBot: false, avatar: `${AVATAR_BASE_URL}/avatar-79.png` },
  { name: 'Lucas Rossi', isBot: false, avatar: `${AVATAR_BASE_URL}/avatar-80.png` },
  { name: 'Mia Muller', isBot: false, avatar: `${AVATAR_BASE_URL}/avatar-81.png` },
  { name: 'Ethan Kim', isBot: false, avatar: `${AVATAR_BASE_URL}/avatar-82.png` },
  { name: 'Zara Khan', isBot: false, avatar: `${AVATAR_BASE_URL}/avatar-83.png` },
  { name: 'Aarav Mehta', isBot: false, avatar: `${AVATAR_BASE_URL}/avatar-84.png` },
  { name: 'Chloe Dubois', isBot: false, avatar: `${AVATAR_BASE_URL}/avatar-85.png` },
  { name: 'Leo Novak', isBot: false, avatar: `${AVATAR_BASE_URL}/avatar-86.png` },
  { name: 'Fatima Haddad', isBot: false, avatar: `${AVATAR_BASE_URL}/avatar-87.png` },
  { name: 'Sofia Lopez', isBot: false, avatar: `${AVATAR_BASE_URL}/avatar-88.png` },
  { name: 'Daniel Okafor', isBot: false, avatar: `${AVATAR_BASE_URL}/avatar-89.png` },
  { name: 'Isla Anderson', isBot: false, avatar: `${AVATAR_BASE_URL}/avatar-90.png` },
  { name: 'Mason Brown', isBot: false, avatar: `${AVATAR_BASE_URL}/avatar-91.png` },
  { name: 'Nora Davis', isBot: false, avatar: `${AVATAR_BASE_URL}/avatar-92.png` },
  { name: 'Kai Yamamoto', isBot: false, avatar: `${AVATAR_BASE_URL}/avatar-93.png` }
]

const BOTS: Deployment['triggeredBy'][] = [
  { name: 'GitHub Actions', isBot: true },
  { name: 'Scheduled Release', isBot: true }
]

const getTrigger = (index: number) => {
  const roll = hash(index + 6)

  return roll % 10 < 3 ? BOTS[roll % BOTS.length] : PEOPLE[roll % PEOPLE.length]
}

const hash = (value: number) => {
  const mixed = Math.imul(value ^ 0x9e3779b9, 0x85ebca6b)

  return (mixed ^ (mixed >>> 13)) >>> 0
}

const toHex = (value: number, length: number) => hash(value).toString(16).padStart(8, '0').slice(0, length)

const getStatus = (index: number): DeploymentStatus => {
  if (index < 2) return 'in-progress'

  const roll = hash(index + 11) % 100

  if (roll < 9) return 'failed'
  if (roll < 14) return 'rolled-back'

  return 'succeeded'
}

const buildDeployments = (): Deployment[] => {
  const serviceCounters = new Map<string, number>()
  const deployments: Deployment[] = []
  const timestamps: number[] = []
  let current = NEWEST_TIMESTAMP

  for (let index = 0; index < TOTAL_DEPLOYMENTS; index++) {
    timestamps.push(current)
    current -= (4 + (hash(index + 5) % 36)) * MINUTE_MS
  }

  for (let index = TOTAL_DEPLOYMENTS - 1; index >= 0; index--) {
    const service = SERVICES[hash(index + 1) % SERVICES.length]
    const build = (serviceCounters.get(service.name) ?? 0) + 1
    const status = getStatus(index)

    serviceCounters.set(service.name, build)

    deployments.unshift({
      id: `dpl_${toHex(index + 3, 4)}${(index + 1).toString(36).padStart(4, '0')}`,
      service: service.name,
      version: `v${service.major}.${Math.floor(build / 10)}.${build % 10}`,
      commit: toHex(index + 7, 7),
      environment: hash(index + 2) % 10 < 4 ? 'production' : 'staging',
      status,
      region: REGIONS[hash(index + 4) % REGIONS.length],
      triggeredBy: getTrigger(index),
      startedAt: new Date(timestamps[index]).toISOString(),
      durationSeconds: status === 'in-progress' ? null : 45 + (hash(index + 9) % 600)
    })
  }

  return deployments
}

const DEPLOYMENTS = buildDeployments()

const parseCursor = (cursor: string | null) => {
  if (cursor === null || cursor === '') return -1

  const index = Number(cursor)

  return Number.isInteger(index) && index >= 0 && index < TOTAL_DEPLOYMENTS ? index : null
}

const parseLimit = (limit: string | null) => {
  if (limit === null) return DEFAULT_LIMIT

  const value = Number(limit)

  return Number.isInteger(value) && value > 0 ? Math.min(value, MAX_LIMIT) : null
}

const compareDuration = (a: Deployment, b: Deployment) => {
  const left = a.durationSeconds ?? Infinity
  const right = b.durationSeconds ?? Infinity

  return left === right ? 0 : left < right ? -1 : 1
}

const SORTED: Record<SortKey, Deployment[]> = {
  'started-desc': DEPLOYMENTS,
  'started-asc': [...DEPLOYMENTS].reverse(),
  'duration-desc': [...DEPLOYMENTS].sort((a, b) => compareDuration(b, a)),
  'duration-asc': [...DEPLOYMENTS].sort(compareDuration)
}

const RANKS = Object.fromEntries(
  SORT_KEYS.map(key => [key, new Map(SORTED[key].map((deployment, index) => [deployment.id, index]))])
) as Record<SortKey, Map<string, number>>

const parseSort = (sort: string | null): SortKey | null => {
  if (sort === null || sort === '') return 'started-desc'

  return SORT_KEYS.includes(sort as SortKey) ? (sort as SortKey) : null
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl

  const after = parseCursor(searchParams.get('cursor'))
  const limit = parseLimit(searchParams.get('limit'))
  const sort = parseSort(searchParams.get('sort'))
  const query = (searchParams.get('q') ?? '').trim().toLowerCase()
  const environment = searchParams.get('environment')
  const status = searchParams.get('status')
  const service = searchParams.get('service')
  const region = searchParams.get('region')
  const trigger = searchParams.get('trigger')
  const range = searchParams.get('range')
  const rangeMs = range ? RANGE_MS[range] : undefined

  if (after === null) {
    return NextResponse.json({ error: 'Invalid cursor' }, { status: 400 })
  }

  if (limit === null) {
    return NextResponse.json({ error: 'Invalid limit' }, { status: 400 })
  }

  if (sort === null) {
    return NextResponse.json({ error: 'Invalid sort' }, { status: 400 })
  }

  if (range && rangeMs === undefined) {
    return NextResponse.json({ error: 'Invalid range' }, { status: 400 })
  }

  await new Promise(resolve => setTimeout(resolve, SIMULATED_LATENCY_MS))

  const cutoff = rangeMs === undefined ? null : new Date(NEWEST_TIMESTAMP - rangeMs).toISOString()

  const matchesFacets = (deployment: Deployment) =>
    (!environment || deployment.environment === environment) &&
    (!service || deployment.service === service) &&
    (!region || deployment.region === region) &&
    (!trigger || (trigger === 'bot') === deployment.triggeredBy.isBot) &&
    (cutoff === null || deployment.startedAt >= cutoff) &&
    (!query ||
      deployment.id.includes(query) ||
      deployment.service.includes(query) ||
      deployment.commit.includes(query) ||
      deployment.version.includes(query) ||
      deployment.triggeredBy.name.toLowerCase().includes(query))

  if (searchParams.get('view') === 'summary') {
    const faceted = DEPLOYMENTS.filter(matchesFacets)
    const byStatus = Object.fromEntries(STATUSES.map(key => [key, 0])) as Record<DeploymentStatus, number>
    let durationSum = 0
    let durationCount = 0

    faceted.forEach(deployment => {
      byStatus[deployment.status] += 1

      if (deployment.durationSeconds !== null) {
        durationSum += deployment.durationSeconds
        durationCount += 1
      }
    })

    const finished = faceted.length - byStatus['in-progress']

    return NextResponse.json({
      total: faceted.length,
      byStatus,
      successRate: finished === 0 ? null : byStatus.succeeded / finished,
      averageDurationSeconds: durationCount === 0 ? null : Math.round(durationSum / durationCount)
    })
  }

  const ranks = RANKS[sort]

  const matches = SORTED[sort].filter(
    deployment => (!status || deployment.status === status) && matchesFacets(deployment)
  )

  const startAt = matches.findIndex(deployment => (ranks.get(deployment.id) ?? -1) > after)
  const start = startAt === -1 ? matches.length : startAt
  const data = matches.slice(start, start + limit)
  const hasMore = start + limit < matches.length
  const lastItem = data[data.length - 1]

  return NextResponse.json({
    data,
    nextCursor: hasMore && lastItem ? String(ranks.get(lastItem.id)) : null,
    total: matches.length
  })
}
