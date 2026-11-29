// Next Imports
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

type PlanName = 'starter' | 'pro' | 'business' | 'enterprise'
type BillingCycle = 'monthly' | 'yearly'
type TransactionStatus = 'paid' | 'pending' | 'failed' | 'refunded'
type MethodType = 'visa' | 'mastercard' | 'amex' | 'paypal' | 'apple-pay' | 'bank-transfer'
type SortKey = 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc' | 'renewal-desc' | 'renewal-asc'

type Transaction = {
  id: string
  subscriber: { name: string; email: string; avatar: string }
  plan: { name: PlanName; cycle: BillingCycle }
  amount: number
  status: TransactionStatus
  method: { type: MethodType; last4?: string }
  date: string
  renewalDate: string | null
}

type FilterRule = { fieldId: string; operator: string; value: string }

const TOTAL_TRANSACTIONS = 12000
const DEFAULT_LIMIT = 30
const MAX_LIMIT = 100
const SIMULATED_LATENCY_MS = 600

const MINUTE_MS = 60 * 1000
const NEWEST_TIMESTAMP = Date.UTC(2026, 9, 12, 14, 4, 10)
const AVATAR_BASE_URL = 'https://cdn.shadcnstudio.com/ss-assets/avatar'

const FIRST_NAMES = [
  'Olivia',
  'Liam',
  'Emma',
  'Noah',
  'Ava',
  'Elijah',
  'Sophia',
  'Lucas',
  'Mia',
  'Mason',
  'Isla',
  'Ethan',
  'Zara',
  'Aarav',
  'Priya',
  'Mateo',
  'Chloe',
  'Hiro',
  'Fatima',
  'Leo'
]

const LAST_NAMES = [
  'Smith',
  'Johnson',
  'Garcia',
  'Brown',
  'Davis',
  'Martinez',
  'Patel',
  'Nguyen',
  'Kim',
  'Silva',
  'Rossi',
  'Muller',
  'Tanaka',
  'Khan',
  'Lopez',
  'Anderson',
  'Okafor',
  'Dubois',
  'Novak',
  'Haddad'
]

const EMAIL_DOMAINS = ['gmail.com', 'outlook.com', 'proton.me', 'icloud.com', 'company.io']

const PLAN_PRICES: Record<PlanName, Record<BillingCycle, number>> = {
  starter: { monthly: 9, yearly: 90 },
  pro: { monthly: 29, yearly: 290 },
  business: { monthly: 79, yearly: 790 },
  enterprise: { monthly: 249, yearly: 2490 }
}

const PLANS: PlanName[] = ['starter', 'starter', 'pro', 'pro', 'pro', 'business', 'business', 'enterprise']

const STATUSES: TransactionStatus[] = [
  ...Array<TransactionStatus>(78).fill('paid'),
  ...Array<TransactionStatus>(8).fill('pending'),
  ...Array<TransactionStatus>(8).fill('failed'),
  ...Array<TransactionStatus>(6).fill('refunded')
]

const METHODS: MethodType[] = [
  'visa',
  'visa',
  'mastercard',
  'mastercard',
  'amex',
  'paypal',
  'apple-pay',
  'bank-transfer'
]

const FIELD_IDS = ['transactionId', 'subscriber', 'plan', 'amount', 'status', 'method', 'date', 'renewalDate']

const OPERATORS = [
  'contains',
  'doesNotContain',
  'startsWith',
  'endsWith',
  'is',
  'isNot',
  'isEmpty',
  'isNotEmpty',
  'gt',
  'lt',
  'isBefore',
  'isAfter'
]

const SORT_KEYS: SortKey[] = ['date-desc', 'date-asc', 'amount-desc', 'amount-asc', 'renewal-desc', 'renewal-asc']

const hash = (value: number) => {
  const mixed = Math.imul(value ^ 0x9e3779b9, 0x85ebca6b)

  return (mixed ^ (mixed >>> 13)) >>> 0
}

const addMonths = (timestamp: number, months: number) => {
  const date = new Date(timestamp)

  date.setUTCMonth(date.getUTCMonth() + months)

  return date.toISOString()
}

const buildTransactions = (): Transaction[] => {
  const transactions: Transaction[] = []
  let current = NEWEST_TIMESTAMP

  for (let index = 0; index < TOTAL_TRANSACTIONS; index++) {
    const firstName = FIRST_NAMES[hash(index + 1) % FIRST_NAMES.length]
    const lastName = LAST_NAMES[hash(index + 2) % LAST_NAMES.length]
    const plan = PLANS[hash(index + 3) % PLANS.length]
    const cycle: BillingCycle = hash(index + 4) % 10 < 3 ? 'yearly' : 'monthly'
    const status = STATUSES[hash(index + 5) % STATUSES.length]
    const method = METHODS[hash(index + 6) % METHODS.length]
    const isProrated = hash(index + 7) % 10 === 0
    const price = PLAN_PRICES[plan][cycle]
    const hasRenewal = status === 'paid' || status === 'pending'

    transactions.push({
      id: `txn_${(hash(index + 8) % 0xffff).toString(16).padStart(4, '0')}${(index + 1).toString(36).padStart(4, '0')}`,
      subscriber: {
        name: `${firstName} ${lastName}`,
        email:
          `${firstName}.${lastName}${hash(index + 9) % 90}@${EMAIL_DOMAINS[hash(index + 10) % EMAIL_DOMAINS.length]}`.toLowerCase(),
        avatar: `${AVATAR_BASE_URL}/avatar-${74 + (hash(index + 11) % 22)}.png`
      },
      plan: { name: plan, cycle },
      amount: isProrated ? Math.round(price * (0.4 + (hash(index + 12) % 50) / 100) * 100) / 100 : price,
      status,
      method: {
        type: method,
        last4: ['visa', 'mastercard', 'amex'].includes(method) ? String(1000 + (hash(index + 13) % 9000)) : undefined
      },
      date: new Date(current).toISOString(),
      renewalDate: hasRenewal ? addMonths(current, cycle === 'yearly' ? 12 : 1) : null
    })

    current -= (2 + (hash(index + 14) % 28)) * MINUTE_MS
  }

  return transactions
}

const TRANSACTIONS = buildTransactions()

const compareBy = (key: SortKey) => (a: Transaction, b: Transaction) => {
  const direction = key.endsWith('desc') ? -1 : 1
  const field = key.split('-')[0]

  if (field === 'amount') return (a.amount - b.amount) * direction

  const left = (field === 'date' ? a.date : a.renewalDate) ?? ''
  const right = (field === 'date' ? b.date : b.renewalDate) ?? ''

  if (left === right) return 0
  if (left === '') return 1
  if (right === '') return -1

  return left < right ? -direction : direction
}

const SORTED = Object.fromEntries(SORT_KEYS.map(key => [key, [...TRANSACTIONS].sort(compareBy(key))])) as Record<
  SortKey,
  Transaction[]
>

const RANKS = Object.fromEntries(
  SORT_KEYS.map(key => [key, new Map(SORTED[key].map((transaction, index) => [transaction.id, index]))])
) as Record<SortKey, Map<string, number>>

const getFieldValue = (transaction: Transaction, fieldId: string): string | number | null => {
  switch (fieldId) {
    case 'transactionId':
      return transaction.id
    case 'subscriber':
      return transaction.subscriber.name
    case 'plan':
      return transaction.plan.name
    case 'amount':
      return transaction.amount
    case 'status':
      return transaction.status
    case 'method':
      return transaction.method.type
    case 'date':
      return transaction.date.slice(0, 10)
    case 'renewalDate':
      return transaction.renewalDate ? transaction.renewalDate.slice(0, 10) : null
    default:
      return null
  }
}

const matchesRule = (transaction: Transaction, rule: FilterRule) => {
  const raw = getFieldValue(transaction, rule.fieldId)

  if (rule.fieldId === 'date' || rule.fieldId === 'renewalDate') {
    if (!rule.value) return true
    if (raw === null) return false

    const item = String(raw)

    if (rule.operator === 'isBefore') return item < rule.value
    if (rule.operator === 'isAfter') return item > rule.value

    return item === rule.value
  }

  if (rule.fieldId === 'amount') {
    if (!rule.value) return true

    const filterNumber = Number(rule.value)

    if (Number.isNaN(filterNumber)) return true

    const amount = Number(raw)

    if (rule.operator === 'isNot') return amount !== filterNumber
    if (rule.operator === 'gt') return amount > filterNumber
    if (rule.operator === 'lt') return amount < filterNumber

    return amount === filterNumber
  }

  if (rule.fieldId === 'plan' || rule.fieldId === 'status' || rule.fieldId === 'method') {
    if (!rule.value) return true

    return rule.operator === 'isNot' ? String(raw) !== rule.value : String(raw) === rule.value
  }

  const text = String(raw ?? '').toLowerCase()

  if (rule.operator === 'isEmpty') return text.trim().length === 0
  if (rule.operator === 'isNotEmpty') return text.trim().length > 0

  const query = rule.value.toLowerCase()

  if (!query) return true
  if (rule.operator === 'doesNotContain') return !text.includes(query)
  if (rule.operator === 'startsWith') return text.startsWith(query)
  if (rule.operator === 'endsWith') return text.endsWith(query)
  if (rule.operator === 'is') return text === query
  if (rule.operator === 'isNot') return text !== query

  return text.includes(query)
}

const parseFilters = (raw: string | null): FilterRule[] | null => {
  if (raw === null || raw === '') return []

  try {
    const parsed: unknown = JSON.parse(raw)

    if (!Array.isArray(parsed)) return null

    const rules: FilterRule[] = []

    for (const entry of parsed) {
      if (typeof entry !== 'object' || entry === null) return null

      const { fieldId, operator, value } = entry as Record<string, unknown>

      if (typeof fieldId !== 'string' || !FIELD_IDS.includes(fieldId)) return null
      if (typeof operator !== 'string' || !OPERATORS.includes(operator)) return null
      if (typeof value !== 'string') return null

      rules.push({ fieldId, operator, value })
    }

    return rules
  } catch {
    return null
  }
}

const parseCursor = (cursor: string | null) => {
  if (cursor === null || cursor === '') return -1

  const index = Number(cursor)

  return Number.isInteger(index) && index >= 0 && index < TOTAL_TRANSACTIONS ? index : null
}

const parseLimit = (limit: string | null) => {
  if (limit === null) return DEFAULT_LIMIT

  const value = Number(limit)

  return Number.isInteger(value) && value > 0 ? Math.min(value, MAX_LIMIT) : null
}

const parseSort = (sort: string | null): SortKey | null => {
  if (sort === null || sort === '') return 'date-desc'

  return SORT_KEYS.includes(sort as SortKey) ? (sort as SortKey) : null
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl

  const after = parseCursor(searchParams.get('cursor'))
  const limit = parseLimit(searchParams.get('limit'))
  const sort = parseSort(searchParams.get('sort'))
  const rules = parseFilters(searchParams.get('filters'))

  if (after === null) {
    return NextResponse.json({ error: 'Invalid cursor' }, { status: 400 })
  }

  if (limit === null) {
    return NextResponse.json({ error: 'Invalid limit' }, { status: 400 })
  }

  if (sort === null) {
    return NextResponse.json({ error: 'Invalid sort' }, { status: 400 })
  }

  if (rules === null) {
    return NextResponse.json({ error: 'Invalid filters' }, { status: 400 })
  }

  await new Promise(resolve => setTimeout(resolve, SIMULATED_LATENCY_MS))

  const ranks = RANKS[sort]
  const matches = SORTED[sort].filter(transaction => rules.every(rule => matchesRule(transaction, rule)))

  const startAt = matches.findIndex(transaction => (ranks.get(transaction.id) ?? -1) > after)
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
