import router from '@adonisjs/core/services/router'
import env from '#start/env'
import { hosts, publicHost } from '#config/hosts'
import { SHARED_NAMESPACES } from '#middleware/translations_middleware'
import { staffReadTransaction } from '#tenancy/tenant_transaction'
import {
  defaultTextOf,
  isTermKey,
  isTextKeyShape,
  isServerOnlyKey,
  placeholdersInOrder,
  textDefaults,
  textOverridesOf,
  type TextStatus,
} from './texts.js'

/**
 * Konsol › Teks dan istilah (RS-75 part b, D-581, D-583): the list of
 * every UI text with its default and Global override, the area each
 * text shows in, the editor's checks and where "Lihat di layar asli"
 * opens.
 *
 * Areas come from the routes: a namespace is `site` when only the
 * public site (and console pages that manage it) load it, `app` when
 * only the school app or the exam site do, `admin` when only the console
 * does, and `shared` when every page gets it, both the app and the site
 * or the app and the console load it, or no route names it. The
 * `validation` messages are read by VineJS on the server, where
 * overrides do not reach, so they are not listed.
 */

export const TEXT_AREAS = ['app', 'admin', 'site', 'shared'] as const
export type TextArea = (typeof TEXT_AREAS)[number]

export const TEXTS_PER_PAGE = 50

type HostKind = 'app' | 'admin' | 'site'

interface RouteInfo {
  name?: string
  methods: string[]
  pattern: string
  namespaces: string[]
  guest: boolean
}

interface StoredMiddleware {
  name?: string
  args?: unknown
}

/** The routes of a host with the translation namespaces their middleware names. */
function routesOf(domain: string): RouteInfo[] {
  const routes = router.toJSON()[domain] ?? []
  return routes.map((route) => {
    const middleware = [...route.middleware.all()] as unknown as StoredMiddleware[]
    const namespaces = middleware
      .filter((entry) => typeof entry === 'object' && entry?.name === 'translations')
      .flatMap((entry) => (Array.isArray(entry.args) ? (entry.args as unknown[]) : []))
      .filter((namespace): namespace is string => typeof namespace === 'string')
    return {
      name: route.name,
      methods: route.methods,
      pattern: route.pattern,
      namespaces,
      guest: middleware.some((entry) => typeof entry === 'object' && entry?.name === 'guest'),
    }
  })
}

const HOST_KINDS: [string, HostKind][] = [
  [hosts.app, 'app'],
  [hosts.exam, 'app'],
  [hosts.admin, 'admin'],
  [publicHost, 'site'],
]

let areaCache: { routes: unknown; areas: Map<string, TextArea> } | null = null

/** Each namespace a route loads, with its area (kept while the route table is the same). */
export function namespaceAreas(): ReadonlyMap<string, TextArea> {
  const table = router.toJSON()
  if (areaCache && areaCache.routes === table) return areaCache.areas
  const loadedOn = new Map<string, Set<HostKind>>()
  for (const [domain, kind] of HOST_KINDS) {
    for (const route of routesOf(domain)) {
      for (const namespace of route.namespaces) {
        const set = loadedOn.get(namespace) ?? new Set<HostKind>()
        set.add(kind)
        loadedOn.set(namespace, set)
      }
    }
  }
  const areas = new Map<string, TextArea>()
  for (const [namespace, kinds] of loadedOn) areas.set(namespace, areaOf(kinds))
  for (const namespace of SHARED_NAMESPACES) areas.set(namespace, 'shared')
  areaCache = { routes: table, areas }
  return areas
}

function areaOf(kinds: Set<HostKind>): TextArea {
  if (kinds.has('site')) return kinds.has('app') ? 'shared' : 'site'
  if (kinds.has('app')) return kinds.has('admin') ? 'shared' : 'app'
  return kinds.has('admin') ? 'admin' : 'shared'
}

export function namespaceOf(key: string) {
  return key.split('.')[0]
}

export function areaOfKey(key: string): TextArea {
  return namespaceAreas().get(namespaceOf(key)) ?? 'shared'
}

/** Whether a key is listed and may be edited here (not a server-only validation message). */
export function isListedKey(key: string) {
  return !isServerOnlyKey(key)
}

/* ----------------------------------------------------------------------
 * Rows
 * -------------------------------------------------------------------- */

export interface TextRow {
  key: string
  area: TextArea
  namespace: string
  /** The lang-file text; null for an orphaned override (key gone). */
  defaultText: string | null
  globalText: string | null
  status: TextStatus | null
  isTerm: boolean
  /** The `{placeholder}` names of the default text, in order of first use. */
  placeholders: string[]
}

export interface TextFilters {
  q: string
  area: TextArea | null
  namespace: string
  overridden: boolean
  flagged: boolean
  /** "Hanya istilah": term keys only (D-590). */
  terms: boolean
}

/**
 * Every listed text with its Global override, and the orphaned Global
 * overrides (key gone, text kept), sorted by key. Read as read-only
 * staff (RLS shows every row to that role).
 */
export async function allTextRows(): Promise<TextRow[]> {
  const defaults = textDefaults()
  const overrides = await staffReadTransaction((client) => textOverridesOf(client, null))
  const byKey = new Map(overrides.map((row) => [row.key, row]))
  const keys = new Set<string>()
  for (const [key, value] of Object.entries(defaults)) {
    if (typeof value === 'string' && isListedKey(key)) keys.add(key)
  }
  for (const row of overrides) if (isListedKey(row.key)) keys.add(row.key)
  return [...keys].sort().map((key) => {
    const defaultText = defaultTextOf(key)
    const override = byKey.get(key) ?? null
    return {
      key,
      area: areaOfKey(key),
      namespace: namespaceOf(key),
      defaultText,
      globalText: override?.value ?? null,
      status: override?.status ?? null,
      isTerm: isTermKey(key),
      placeholders: placeholdersInOrder(defaultText ?? override?.value ?? ''),
    }
  })
}

/**
 * The rows the filters keep. `orphanTerms` are a Sekolah's own overrides
 * that no longer apply there (D-583): they count as terms and as flagged there.
 */
export function filterRows(
  rows: TextRow[],
  filters: TextFilters,
  orphanTerms: ReadonlySet<string> = new Set()
) {
  const q = filters.q.trim().toLocaleLowerCase('id')
  return rows.filter(
    (row) =>
      (!filters.area || row.area === filters.area) &&
      (!filters.namespace || row.namespace === filters.namespace) &&
      (!filters.overridden || row.globalText !== null) &&
      (!filters.terms || row.isTerm || orphanTerms.has(row.key)) &&
      (!filters.flagged ||
        row.status === 'default_changed' ||
        row.status === 'orphaned' ||
        orphanTerms.has(row.key)) &&
      (!q ||
        row.key.toLocaleLowerCase('id').includes(q) ||
        (row.defaultText ?? '').toLocaleLowerCase('id').includes(q) ||
        (row.globalText ?? '').toLocaleLowerCase('id').includes(q))
  )
}

/* ----------------------------------------------------------------------
 * Checks
 * -------------------------------------------------------------------- */

/** A key the editor takes: the right shape, in the lang files and listed. */
export function isEditableKey(key: unknown): key is string {
  return isTextKeyShape(key) && isListedKey(key) && defaultTextOf(key) !== null
}

/* ----------------------------------------------------------------------
 * Where a preview opens (D-583)
 * -------------------------------------------------------------------- */

const hasParams = (pattern: string) => /[:*]/.test(pattern)

/**
 * The console page for a key: the first parameterless GET route on
 * admin. whose translations load the key's namespace (sign-in pages
 * left out), else the console home.
 */
export function consolePathFor(key: string) {
  const namespace = namespaceOf(key)
  const route = routesOf(hosts.admin).find(
    (entry) =>
      entry.methods.includes('GET') &&
      !hasParams(entry.pattern) &&
      !entry.guest &&
      entry.namespaces.includes(namespace)
  )
  return route?.pattern ?? '/'
}

/**
 * Route names of public pages for sections whose name differs from the
 * page's (`marketing.role_pages.*` shows first on Untuk guru).
 */
const SITE_SECTION_PAGES: Record<string, string> = {
  calculator: 'pricing_calculator',
  role_pages: 'for_teachers',
  level_pages: 'level_sd',
  legal: 'terms',
}

/**
 * The public page for a site key: the page named after the key's
 * section (`marketing.pricing.*` → /harga), else the home page.
 */
export function sitePathFor(key: string) {
  const section = key.split('.')[1] ?? ''
  const wanted = `public.${SITE_SECTION_PAGES[section] ?? section}`
  const route = routesOf(publicHost).find(
    (entry) => entry.name === wanted && entry.methods.includes('GET') && !hasParams(entry.pattern)
  )
  return route?.pattern ?? '/'
}

/** An absolute URL on the public site. */
export function siteUrl(path: string, query: Record<string, string> = {}) {
  const url = new URL(`${env.get('APP_SCHEME')}://${publicHost}${path}`)
  for (const [name, value] of Object.entries(query)) url.searchParams.set(name, value)
  return url.toString()
}
