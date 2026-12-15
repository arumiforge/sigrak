/**
 * The console context of RS-77 part b (admin-panel.md §5, D-565, D-582,
 * D-588): Nasional, one Wilayah or one Sekolah, chosen in the top bar
 * and carried in the URL as `?konteks=global`, `wilayah-<id>` or
 * `sekolah-<id>`. The server resolves and scope-checks it and sends the
 * shared `consoleContext` prop; this file reads that prop with a safe
 * fallback (a page sent without it still draws), keeps links on the
 * same context, lists the pages that follow it and turns a setting's
 * source into the state its badge shows. Only plain code, so the unit
 * tests load this file in Node.
 */

export const CONTEXT_PARAM = 'konteks'
export const GLOBAL_PARAM = 'global'

export type ContextKind = 'global' | 'region' | 'school'
export type RegionLevel = 'province' | 'regency' | 'district'
export type ContextGroup = 'global' | RegionLevel | 'school'

/** One context the picker offers (recent ones and search results). */
export type ContextOption = {
  param: string
  kind: ContextKind
  name: string
  subtitle: string | null
  group: ContextGroup
}

/** The shared `consoleContext` prop on admin. pages (task RS-77, part b contract). */
export type ConsoleContext = {
  param: string
  kind: ContextKind
  id: number | null
  name: string
  regionLevel: RegionLevel | null
  npsn: string | null
  globalAllowed: boolean
  recent: ContextOption[]
}

/** Result groups of the picker, in the order it shows them. */
export const OPTION_GROUPS: readonly Exclude<ContextGroup, 'global'>[] = [
  'province',
  'regency',
  'district',
  'school',
]

/** The most recent contexts the picker lists (the server keeps five). */
export const MAX_RECENT = 5

/** The context search answers from two characters. */
export const MIN_CONTEXT_QUERY = 2

/**
 * Console pages whose content follows the context (part b contract).
 * Every other console page shows "Sama untuk semua konteks".
 */
export const CONTEXT_PAGES: readonly string[] = [
  'console/settings',
  'console/features',
  'console/feature',
  'console/texts',
  'console/templates',
  'console/template_edit',
  'console/schools',
]

/**
 * Console pages that get no chip: the person's own account, and the
 * Ringkasan perubahan, which names its own target.
 */
const NO_CHIP_PAGES: readonly string[] = [
  'console/account',
  'console/two_factor_setup',
  'console/setting_change_summary',
]

const KINDS: readonly ContextKind[] = ['global', 'region', 'school']
const GROUPS: readonly ContextGroup[] = ['global', 'province', 'regency', 'district', 'school']
const LEVELS: readonly RegionLevel[] = ['province', 'regency', 'district']

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const stringOrNull = (value: unknown) => (typeof value === 'string' && value !== '' ? value : null)

/** One `ContextOption` from the server, or null when it does not fit. */
export function contextOptionOf(raw: unknown): ContextOption | null {
  if (!isRecord(raw)) return null
  const { param, kind, name, group } = raw
  if (typeof param !== 'string' || !parseContextParam(param)) return null
  if (typeof name !== 'string' || name === '') return null
  const parsedKind = KINDS.includes(kind as ContextKind)
    ? (kind as ContextKind)
    : parseContextParam(param)!.kind
  const parsedGroup = GROUPS.includes(group as ContextGroup)
    ? (group as ContextGroup)
    : parsedKind === 'region'
      ? 'regency'
      : parsedKind
  return { param, kind: parsedKind, name, subtitle: stringOrNull(raw.subtitle), group: parsedGroup }
}

/** The options of a list from the server; anything malformed is dropped. */
export function contextOptionsOf(raw: unknown): ContextOption[] {
  if (!Array.isArray(raw)) return []
  return raw.map(contextOptionOf).filter((option): option is ContextOption => option !== null)
}

/**
 * The `consoleContext` prop, or null when the page came without one (app.,
 * a guest page, an older server during a deploy): the picker and every
 * context mark stay hidden then.
 */
export function consoleContextOf(props: Record<string, unknown>): ConsoleContext | null {
  const raw = props.consoleContext
  if (!isRecord(raw)) return null
  const param = typeof raw.param === 'string' ? raw.param : ''
  const parsed = parseContextParam(param)
  if (!parsed) return null
  const kind = KINDS.includes(raw.kind as ContextKind) ? (raw.kind as ContextKind) : parsed.kind
  const id = typeof raw.id === 'number' && Number.isFinite(raw.id) ? raw.id : parsed.id
  const regionLevel = LEVELS.includes(raw.regionLevel as RegionLevel)
    ? (raw.regionLevel as RegionLevel)
    : null
  const recent = contextOptionsOf(raw.recent)
    .filter((option) => option.param !== param)
    .slice(0, MAX_RECENT)
  return {
    param,
    kind,
    id,
    name: typeof raw.name === 'string' ? raw.name : '',
    regionLevel,
    npsn: stringOrNull(raw.npsn),
    globalAllowed: raw.globalAllowed === true,
    recent,
  }
}

/** `global`, `wilayah-3319`, `sekolah-12` → kind and id; anything else → null. */
export function parseContextParam(param: string): { kind: ContextKind; id: number | null } | null {
  if (param === GLOBAL_PARAM) return { kind: 'global', id: null }
  const match = /^(wilayah|sekolah)-([1-9][0-9]*)$/.exec(param)
  if (!match) return null
  return { kind: match[1] === 'wilayah' ? 'region' : 'school', id: Number(match[2]) }
}

/** Whether a page's content follows the context. */
export function followsContext(component: string) {
  return CONTEXT_PAGES.includes(component)
}

/**
 * Whether a console page shows the chip "Sama untuk semua konteks"
 * next to its title: a console page that does not follow the context.
 */
export function showsSameEverywhere(component: string) {
  if (!component.startsWith('console/') && !component.startsWith('admin/')) return false
  return !followsContext(component) && !NO_CHIP_PAGES.includes(component)
}

/** Query parameters that do not survive a change of context. */
const RESET_ON_CHANGE = ['page', 'cari']

/**
 * The same page in another context: `?konteks=` set, the page number
 * and a one-time `?cari=` dropped, every other parameter kept.
 *
 *   contextHref('/sekolah?q=jati&page=3', 'wilayah-3319') → '/sekolah?q=jati&konteks=wilayah-3319'
 */
export function contextHref(url: string, param: string): string {
  const [pathAndQuery, hash = ''] = url.split('#')
  const [path, query = ''] = pathAndQuery.split('?')
  const params = new URLSearchParams(query)
  for (const name of RESET_ON_CHANGE) params.delete(name)
  params.set(CONTEXT_PARAM, param)
  return `${path}?${params.toString()}${hash ? `#${hash}` : ''}`
}

/** A link on the given context, unless it already names one. */
export function withContext(href: string, param: string | null): string {
  if (!param || !href.startsWith('/')) return href
  const [path, query = ''] = href.split('#')[0].split('?')
  const params = new URLSearchParams(query)
  if (params.has(CONTEXT_PARAM)) return href
  params.set(CONTEXT_PARAM, param)
  const hash = href.includes('#') ? `#${href.split('#')[1]}` : ''
  return `${path}?${params.toString()}${hash}`
}

/**
 * The context an Inertia GET visit carries: the current page's
 * `?konteks=` when the page has one and the target names none. A page
 * without the parameter is on the remembered context already, so its
 * links stay clean. Links to other sites are left alone.
 */
export function carriedContext(href: string, currentSearch: string): string | null {
  const current = new URLSearchParams(currentSearch).get(CONTEXT_PARAM)
  if (!current || !parseContextParam(current)) return null
  if (/^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith('//')) return null
  const query = href.split('#')[0].split('?')[1] ?? ''
  if (new URLSearchParams(query).has(CONTEXT_PARAM)) return null
  return current
}

/** Search results by group in the picker's order; empty groups are dropped. */
export function groupContextOptions(options: readonly ContextOption[]) {
  return OPTION_GROUPS.map((group) => ({
    group,
    options: options.filter((option) => option.group === group),
  })).filter((entry) => entry.options.length > 0)
}

/** Icon and colour of a level (D-588): Nasional globe, Wilayah map, Sekolah school. */
export const CONTEXT_LOOK: Record<
  ContextKind,
  { icon: 'globe' | 'map' | 'school'; tone: 'primary' | 'category-4' | 'category-5' }
> = {
  global: { icon: 'globe', tone: 'primary' },
  region: { icon: 'map', tone: 'category-4' },
  school: { icon: 'school', tone: 'category-5' },
}

/* ----------------------------------------------------------------------
 * Value sources for a context (admin-panel.md §5, "Value states")
 * -------------------------------------------------------------------- */

export type SourceLevel = 'global' | RegionLevel | 'school' | 'user'

/**
 * Where a value in force comes from (`Source` of
 * app/configuration/resolve.ts), with the name of the level's region
 * or school when the server adds it. `here` and `label` are optional
 * answers from the server; without them the state is worked out here.
 */
export type SourceView = (
  | { kind: 'env'; name?: string | null }
  | { kind: 'default' }
  | {
      kind: 'value'
      level: SourceLevel
      scopeId: number | null
      /** "Kabupaten Kudus", "SDN Jati 1"; null for Nasional. */
      scopeName?: string | null
      /** A lockable value locked at this level (§4.3). */
      locked?: boolean
    }
) & { here?: boolean; label?: string | null }

const SOURCE_LEVELS: readonly SourceLevel[] = [
  'global',
  'province',
  'regency',
  'district',
  'school',
  'user',
]

/** A source from the server in any of the shapes it may come in, or null. */
export function sourceViewOf(raw: unknown): SourceView | null {
  if (!isRecord(raw)) return null
  const extra = {
    ...(typeof raw.here === 'boolean' ? { here: raw.here } : {}),
    ...(stringOrNull(raw.label) ? { label: stringOrNull(raw.label) } : {}),
  }
  if (raw.kind === 'env') return { kind: 'env', name: stringOrNull(raw.name), ...extra }
  if (raw.kind === 'default') return { kind: 'default', ...extra }
  if (raw.kind === 'value' && SOURCE_LEVELS.includes(raw.level as SourceLevel)) {
    return {
      kind: 'value',
      level: raw.level as SourceLevel,
      scopeId: typeof raw.scopeId === 'number' ? raw.scopeId : null,
      scopeName:
        stringOrNull(raw.scopeName) ?? stringOrNull(raw.regionName) ?? stringOrNull(raw.name),
      locked: raw.locked === true || typeof raw.lockedAt === 'string',
      ...extra,
    }
  }
  return null
}

export type SourceState =
  | { state: 'here' }
  | { state: 'default' }
  | { state: 'env' }
  | { state: 'inherited'; level: SourceLevel; name: string | null }
  | { state: 'locked'; level: SourceLevel; name: string | null }

function setHere(source: Extract<SourceView, { kind: 'value' }>, context: ConsoleContext | null) {
  if (typeof source.here === 'boolean') return source.here
  const kind = context?.kind ?? 'global'
  if (source.level === 'global') return kind === 'global'
  if (source.level === 'school') return kind === 'school' && source.scopeId === context?.id
  if (source.level === 'user') return false
  return kind === 'region' && source.scopeId === context?.id
}

/** The badge state of a value for the context (§5, "Value states every page shows"). */
export function sourceStateOf(source: SourceView, context: ConsoleContext | null): SourceState {
  if (source.kind === 'env') return { state: 'env' }
  if (source.kind === 'default') return { state: 'default' }
  if (setHere(source, context)) return { state: 'here' }
  const name = source.scopeName ?? null
  if (source.locked) return { state: 'locked', level: source.level, name }
  return { state: 'inherited', level: source.level, name }
}

/**
 * One setting field of a page as `{ value, source }`: the page may send
 * the plain value with the source in `sources[key]`, or the value as an
 * object `{ value, source }`. A field without a source gets null.
 */
export function settingFieldOf<V>(
  raw: unknown,
  key: string,
  sources?: unknown
): { value: V; source: SourceView | null } {
  const fromMap = isRecord(sources) ? sourceViewOf(sources[key]) : null
  if (isRecord(raw) && 'value' in raw) {
    return { value: raw.value as V, source: sourceViewOf(raw.source) ?? fromMap }
  }
  return { value: raw as V, source: fromMap }
}

/**
 * Whether a feature is on for the console context, from whichever field
 * the list sends (`context.enabled`, `context.on`, `contextEnabled`);
 * null when the list does not say.
 */
export function contextEnabledOf(raw: unknown): boolean | null {
  if (!isRecord(raw)) return null
  const context = raw.context
  if (isRecord(context)) {
    if (typeof context.enabled === 'boolean') return context.enabled
    if (typeof context.on === 'boolean') return context.on
  }
  if (typeof raw.contextEnabled === 'boolean') return raw.contextEnabled
  return null
}
