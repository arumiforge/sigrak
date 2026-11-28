import type { Breadcrumb, Event, Exception, StackFrame } from '@sentry/core'

/**
 * Removes personal data from an error event before it leaves the app
 * (D-403): no names, NISN or other identity numbers, emails, phone
 * numbers, IP addresses, cookies, tokens or request bodies. Used by the
 * server SDK (beforeSend) and by the browser relay (POST /galat), so a
 * browser event is scrubbed here even if the browser skipped it.
 *
 * Two layers: values under a personal or secret key (`nama`, `email`,
 * `password`, `nisn`, …) are replaced whole; every other string is
 * searched for patterns (emails, IPs, long digit runs, phone numbers,
 * bearer tokens, PostgreSQL `Key (col)=(value)` details). A name typed
 * into free text cannot be recognised, which is why request bodies and
 * user objects are never sent at all.
 */

export const FILTERED = '[filtered]'

const MAX_DEPTH = 8
const MAX_STRING = 4000

/** Key parts (after splitting camelCase, snake_case, kebab-case) that mark a value as personal or secret. */
const SENSITIVE_PARTS = new Set([
  'password',
  'passwd',
  'pass',
  'pwd',
  'secret',
  'token',
  'authorization',
  'auth',
  'cookie',
  'cookies',
  'session',
  'csrf',
  'xsrf',
  'apikey',
  'signature',
  'otp',
  'nisn',
  'nik',
  'nip',
  'nuptk',
  'nis',
  'kk',
  'ktp',
  'email',
  'mail',
  'phone',
  'telepon',
  'telp',
  'hp',
  'whatsapp',
  'wa',
  'address',
  'alamat',
  'birth',
  'birthday',
  'birthdate',
  'lahir',
  'ip',
  'body',
  'payload',
  'username',
  'user',
  'student',
  'siswa',
  'murid',
  'parent',
  'wali',
  'guardian',
])

/** Words before "name" that make it the name of a thing, not a person (`jobName`, `hostname`). */
const THING_NAME_PREFIXES = new Set([
  'job',
  'queue',
  'route',
  'event',
  'file',
  'host',
  'server',
  'type',
  'table',
  'column',
  'schema',
  'constraint',
  'function',
  'module',
  'class',
  'component',
  'page',
  'layout',
  'step',
  'plan',
  'browser',
  'os',
  'device',
  'runtime',
  'sdk',
  'app',
  'model',
  'provider',
  'content',
])

/** Contexts the SDKs fill with technical facts; their keys (`name`, `version`) are safe. */
const TECHNICAL_CONTEXTS = new Set([
  'os',
  'runtime',
  'app',
  'device',
  'browser',
  'culture',
  'trace',
])

/** Request headers worth keeping; every other header (cookies, forwarded IPs, auth) is dropped. */
const SAFE_HEADERS = new Set(['user-agent', 'content-type', 'accept', 'accept-language', 'referer'])

function keyParts(key: string): string[] {
  return key
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
}

/** True when a value under this key must not be sent at all. */
export function isSensitiveKey(key: string): boolean {
  const parts = keyParts(key)
  if (parts.some((part) => SENSITIVE_PARTS.has(part))) {
    return true
  }
  const nameAt = parts.findIndex((part) => part === 'name' || part === 'nama')
  if (nameAt === -1) {
    return false
  }
  // `jobName` and `queue_name` name things; `name`, `fullName` and `nama_lengkap` name people.
  return !(nameAt > 0 && THING_NAME_PREFIXES.has(parts[nameAt - 1]))
}

const PATTERNS: Array<[RegExp, string]> = [
  // PostgreSQL detail: Key (email)=(budi@example.com) already exists.
  [/(Key \([^)]*\)=\()([^)]*)(\))/g, `$1${FILTERED}$3`],
  [/\bBearer\s+[\w.~+/=-]+/gi, `Bearer ${FILTERED}`],
  [/[\w.%+-]+@[\w-]+(?:\.[\w-]+)+/g, '[email]'],
  [/\b(?:\d{1,3}\.){3}\d{1,3}\b/g, '[ip]'],
  [/\b(?:[0-9a-f]{1,4}:){4,7}[0-9a-f]{1,4}\b/gi, '[ip]'],
  [
    /(?<![\w:])(?:[0-9a-f]{1,4}:){1,6}:(?:[0-9a-f]{1,4}(?::[0-9a-f]{1,4}){0,5})?(?![\w:])/gi,
    '[ip]',
  ],
  // Indonesian phone numbers: +62 812-3456-7890, 0812 3456 7890.
  [/(?:\+62|\b62|\b0)[\s.-]?8\d{1,3}[\s.-]?\d{3,4}[\s.-]?\d{3,5}\b/g, '[phone]'],
  // NISN (10 digits), NIK and KK (16), NIP (18), NUPTK (16) and any other long number.
  [/\b\d{8,}\b/g, '[number]'],
]

/** Replaces personal patterns inside a free-text string. */
export function scrubString(value: string): string {
  let result = value.length > MAX_STRING ? `${value.slice(0, MAX_STRING)}…` : value
  for (const [pattern, replacement] of PATTERNS) {
    result = result.replace(pattern, replacement)
  }
  return result
}

/** Keeps only the path of a URL: query strings and fragments often carry tokens or emails. */
export function scrubUrl(value: string): string {
  const cut = value.search(/[?#]/)
  return scrubString(cut === -1 ? value : value.slice(0, cut))
}

/**
 * Scrubs any JSON-like value: strings by pattern, objects key by key.
 * With `byKey` false (technical contexts) keys are trusted and only
 * the strings are searched.
 */
export function scrubValue(value: unknown, byKey = true, depth = 0): unknown {
  if (typeof value === 'string') {
    return scrubString(value)
  }
  if (value === null || typeof value !== 'object') {
    return typeof value === 'function' || typeof value === 'symbol' ? undefined : value
  }
  if (depth >= MAX_DEPTH) {
    return FILTERED
  }
  if (Array.isArray(value)) {
    return value.map((item) => scrubValue(item, byKey, depth + 1))
  }
  const result: Record<string, unknown> = {}
  for (const [key, item] of Object.entries(value)) {
    result[key] = byKey && isSensitiveKey(key) ? FILTERED : scrubValue(item, byKey, depth + 1)
  }
  return result
}

function scrubRecord<T>(value: T | undefined): T | undefined {
  return value === undefined ? undefined : (scrubValue(value) as T)
}

function scrubFrame(frame: StackFrame): StackFrame {
  // Local variables can hold anything; file names and lines are code, not people.
  const rest = { ...frame }
  delete rest.vars
  return rest
}

function scrubException(exception: Exception): Exception {
  return {
    ...exception,
    value: exception.value === undefined ? undefined : scrubString(exception.value),
    stacktrace: exception.stacktrace && {
      ...exception.stacktrace,
      frames: exception.stacktrace.frames?.map(scrubFrame),
    },
  }
}

function scrubBreadcrumb(crumb: Breadcrumb): Breadcrumb {
  const data = crumb.data ? (scrubValue(crumb.data) as Record<string, unknown>) : undefined
  if (data && typeof data.url === 'string') {
    data.url = scrubUrl(data.url)
  }
  if (data && typeof data.from === 'string') {
    data.from = scrubUrl(data.from)
  }
  if (data && typeof data.to === 'string') {
    data.to = scrubUrl(data.to)
  }
  return {
    ...crumb,
    message: crumb.message === undefined ? undefined : scrubString(crumb.message),
    data,
  }
}

function scrubHeaders(headers: Record<string, string> | undefined) {
  if (!headers) {
    return undefined
  }
  const kept: Record<string, string> = {}
  for (const [name, value] of Object.entries(headers)) {
    const lower = name.toLowerCase()
    if (SAFE_HEADERS.has(lower) && typeof value === 'string') {
      kept[lower] = lower === 'referer' ? scrubUrl(value) : scrubString(value)
    }
  }
  return kept
}

/**
 * Returns a scrubbed copy of the event. The user is reduced to its
 * numeric or string id (pseudonymous, needed to count how many people
 * an error hits); the request keeps method, path and a few headers.
 */
export function scrubEvent<T extends Event>(event: T): T {
  const scrubbed: T = { ...event }

  if (event.user) {
    const id = event.user.id
    scrubbed.user = typeof id === 'string' || typeof id === 'number' ? { id } : undefined
  }
  if (event.request) {
    scrubbed.request = {
      method: event.request.method,
      url: event.request.url === undefined ? undefined : scrubUrl(event.request.url),
      headers: scrubHeaders(event.request.headers),
    }
  }
  if (event.message !== undefined) {
    scrubbed.message = scrubString(event.message)
  }
  if (event.logentry) {
    scrubbed.logentry = {
      message:
        event.logentry.message === undefined ? undefined : scrubString(event.logentry.message),
      params: event.logentry.params?.map((param) => scrubValue(param)),
    }
  }
  if (event.transaction !== undefined) {
    scrubbed.transaction = scrubUrl(event.transaction)
  }
  if (event.exception?.values) {
    scrubbed.exception = { ...event.exception, values: event.exception.values.map(scrubException) }
  }
  if (event.breadcrumbs) {
    scrubbed.breadcrumbs = event.breadcrumbs.map(scrubBreadcrumb)
  }
  scrubbed.extra = scrubRecord(event.extra)
  scrubbed.tags = scrubRecord(event.tags)
  if (event.contexts) {
    const contexts: NonNullable<Event['contexts']> = {}
    for (const [name, context] of Object.entries(event.contexts)) {
      contexts[name] = scrubValue(context, !TECHNICAL_CONTEXTS.has(name)) as typeof context
    }
    scrubbed.contexts = contexts
  }
  // Internal SDK data and anything that could carry the raw request.
  delete scrubbed.sdkProcessingMetadata
  delete (scrubbed as Record<string, unknown>).modules

  return scrubbed
}
