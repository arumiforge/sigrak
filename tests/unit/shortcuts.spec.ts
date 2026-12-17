import { test } from '@japa/runner'
import { registry } from '#configuration/registry'
import { defaultOf } from '#configuration/types'

type KeyEvent = {
  key: string
  code?: string
  metaKey: boolean
  ctrlKey: boolean
  altKey: boolean
  shiftKey: boolean
  isComposing?: boolean
  keyCode?: number
  defaultPrevented?: boolean
}
type Def = {
  id: string
  keys: string
  label: string
  group: 'general' | 'navigation' | 'page'
  run: (event: KeyboardEvent) => void
  allowInFields?: boolean
}
type Pending = { combo: unknown; at: number } | null
type Context = {
  singleKeyEnabled: boolean
  apple: boolean
  typing: boolean
  foreignLayerOpen: boolean
  pending: Pending
  now: number
  sequenceMs: number
}
type NavItem = { key: string }

/**
 * inertia/ is a separate composite TypeScript project, so the backend
 * typecheck cannot import its source statically; load it at run time.
 */
const shortcutsPath = '../../inertia/lib/shortcuts.ts'
const navShortcutsPath = '../../inertia/lib/nav_shortcuts.ts'
const navigationPath = '../../inertia/lib/navigation.ts'

const shortcuts = (await import(shortcutsPath)) as {
  parseKeys: (keys: string) => { key: string; mod: boolean; shift: boolean }[]
  matchEvent: (keys: string, event: KeyEvent, apple?: boolean) => boolean
  isSingleKey: (def: { keys: string }) => boolean
  isTypingTarget: (target: object | null) => boolean
  isComposing: (event: KeyEvent) => boolean
  isForbidden: (keys: string) => boolean
  findClashes: (
    defs: { id: string; keys: string }[]
  ) => { keys: string; ids: string[]; reason: string }[]
  resolveKeydown: (
    defs: Def[],
    event: KeyEvent,
    context: Context
  ) => { def: Def | null; pending: Pending }
}
const navModule = (await import(navShortcutsPath)) as {
  RESERVED_APP_LETTERS: readonly string[]
  navShortcut: (letters: Record<string, string>, key: string) => string | undefined
  extraNavTargets: (area: 'app' | 'admin') => { key: string; href: string }[]
}
const navigationModule = (await import(navigationPath)) as {
  appNavFor: (
    role: 'principal' | 'operator' | 'teacher' | null,
    menus?: Record<string, string[]>
  ) => NavItem[]
  consoleNav: (
    abilities?: readonly string[],
    sections?: Record<string, string[]>,
    features?: Record<string, boolean>,
    mayOpenApprovals?: boolean
  ) => NavItem[]
}

/** The default letters and menus of the settings registry (`nav.*`, RS-73). */
const LETTERS = defaultOf(registry.get('nav.shortcut_letters')) as Record<
  'app' | 'admin',
  Record<string, string>
>
const MENUS = defaultOf(registry.get('nav.app.menus')) as Record<string, string[]>
const SECTIONS = defaultOf(registry.get('nav.console.sections')) as Record<string, string[]>
const nav = {
  ...navModule,
  APP_NAV_LETTERS: LETTERS.app,
  ADMIN_NAV_LETTERS: LETTERS.admin,
  navShortcut: (area: 'app' | 'admin', key: string) => navModule.navShortcut(LETTERS[area], key),
}
const navigation = {
  appNavFor: (role: 'principal' | 'operator' | 'teacher' | null) =>
    navigationModule.appNavFor(role, MENUS),
  // Persetujuan shows only with mayOpenApprovals (D-594); these checks want every item.
  consoleNav: (abilities?: readonly string[]) =>
    navigationModule.consoleNav(abilities, SECTIONS, undefined, true),
}

const press = (key: string, extra: Partial<KeyEvent> = {}): KeyEvent => ({
  key,
  metaKey: false,
  ctrlKey: false,
  altKey: false,
  shiftKey: false,
  ...extra,
})

const def = (id: string, keys: string, extra: Partial<Def> = {}): Def => ({
  id,
  keys,
  label: `common.shortcuts.${id}`,
  group: 'general',
  run: () => {},
  ...extra,
})

const context = (extra: Partial<Context> = {}): Context => ({
  singleKeyEnabled: true,
  apple: false,
  typing: false,
  foreignLayerOpen: false,
  pending: null,
  now: 10_000,
  sequenceMs: 1200,
  ...extra,
})

test.group('Shortcuts | parsing and matching', () => {
  test('keys parse into presses, a space makes a sequence', ({ assert }) => {
    assert.lengthOf(shortcuts.parseKeys('G L'), 2)
    const [combo] = shortcuts.parseKeys('Mod+Shift+Z')
    assert.equal(combo.key, 'z')
    assert.isTrue(combo.mod)
    assert.isTrue(combo.shift)
  })

  test('Mod is ⌘ on Apple and Ctrl elsewhere', ({ assert }) => {
    assert.isTrue(shortcuts.matchEvent('Mod+K', press('k', { metaKey: true }), true))
    assert.isFalse(shortcuts.matchEvent('Mod+K', press('k', { ctrlKey: true }), true))
    assert.isTrue(shortcuts.matchEvent('Mod+K', press('k', { ctrlKey: true }), false))
    assert.isFalse(shortcuts.matchEvent('Mod+K', press('k', { metaKey: true }), false))
    assert.isFalse(shortcuts.matchEvent('Mod+K', press('k'), false))
  })

  test('letters ignore case, but Shift must match', ({ assert }) => {
    assert.isTrue(shortcuts.matchEvent('C', press('c')))
    assert.isTrue(shortcuts.matchEvent('C', press('C', { shiftKey: false })))
    assert.isFalse(shortcuts.matchEvent('C', press('C', { shiftKey: true })))
    assert.isTrue(shortcuts.matchEvent('Shift+X', press('X', { shiftKey: true })))
  })

  test('"?" matches the character whatever Shift does', ({ assert }) => {
    assert.isTrue(shortcuts.matchEvent('?', press('?', { shiftKey: true })))
    assert.isTrue(shortcuts.matchEvent('?', press('?')))
    assert.isFalse(shortcuts.matchEvent('?', press('/', { shiftKey: true })))
    assert.isTrue(shortcuts.matchEvent('/', press('/')))
  })

  test('a letter follows the physical key on non-Latin layouts', ({ assert }) => {
    assert.isTrue(shortcuts.matchEvent('Mod+K', press('л', { code: 'KeyK', ctrlKey: true }), false))
    assert.isFalse(
      shortcuts.matchEvent('Mod+K', press('j', { code: 'KeyK', ctrlKey: true }), false)
    )
  })

  test('single-key means no Mod, Ctrl, Alt or Meta', ({ assert }) => {
    assert.isTrue(shortcuts.isSingleKey({ keys: 'C' }))
    assert.isTrue(shortcuts.isSingleKey({ keys: '?' }))
    assert.isTrue(shortcuts.isSingleKey({ keys: 'G L' }))
    assert.isTrue(shortcuts.isSingleKey({ keys: 'Shift+X' }))
    assert.isFalse(shortcuts.isSingleKey({ keys: 'Mod+K' }))
    assert.isFalse(shortcuts.isSingleKey({ keys: 'Mod+Enter' }))
  })
})

test.group('Shortcuts | typing targets and IME', () => {
  test('text fields, select, contenteditable and textbox roles count as typing', ({ assert }) => {
    assert.isTrue(shortcuts.isTypingTarget({ tagName: 'INPUT', type: 'text' }))
    assert.isTrue(shortcuts.isTypingTarget({ tagName: 'INPUT', type: 'search' }))
    assert.isTrue(shortcuts.isTypingTarget({ tagName: 'INPUT' }))
    assert.isTrue(shortcuts.isTypingTarget({ tagName: 'TEXTAREA' }))
    assert.isTrue(shortcuts.isTypingTarget({ tagName: 'SELECT' }))
    assert.isTrue(shortcuts.isTypingTarget({ tagName: 'DIV', isContentEditable: true }))
    assert.isTrue(
      shortcuts.isTypingTarget({
        tagName: 'DIV',
        getAttribute: (name: string) => (name === 'role' ? 'textbox' : null),
      })
    )
    assert.isTrue(shortcuts.isTypingTarget({ tagName: 'SPAN', closest: () => ({}) }))
  })

  test('buttons, checkboxes and the page itself do not', ({ assert }) => {
    for (const type of ['checkbox', 'radio', 'button', 'submit', 'range', 'reset', 'file']) {
      assert.isFalse(shortcuts.isTypingTarget({ tagName: 'INPUT', type }), type)
    }
    assert.isFalse(shortcuts.isTypingTarget({ tagName: 'BUTTON' }))
    assert.isFalse(shortcuts.isTypingTarget({ tagName: 'BODY', closest: () => null }))
    assert.isFalse(shortcuts.isTypingTarget(null))
  })

  test('IME composition is recognised, also by keyCode 229', ({ assert }) => {
    assert.isTrue(shortcuts.isComposing(press('g', { isComposing: true })))
    assert.isTrue(shortcuts.isComposing(press('Process', { keyCode: 229 })))
    assert.isFalse(shortcuts.isComposing(press('g')))
  })
})

test.group('Shortcuts | dispatch', () => {
  const defs = [
    def('palette', 'Mod+K', { allowInFields: true }),
    def('save', 'Mod+S'),
    def('sheet', '?'),
    def('create', 'C'),
    def('nav-calendar', 'G L', { group: 'navigation' }),
    def('nav-teachers', 'G G', { group: 'navigation' }),
  ]
  const resolve = (event: KeyEvent, extra: Partial<Context> = {}) =>
    shortcuts.resolveKeydown(defs, event, context(extra))

  test('a single key runs on the page', ({ assert }) => {
    assert.equal(resolve(press('c')).def?.id, 'create')
    assert.equal(resolve(press('?', { shiftKey: true })).def?.id, 'sheet')
  })

  test('single keys never run in fields, in other layers or with the switch off', ({ assert }) => {
    assert.isNull(resolve(press('c'), { typing: true }).def)
    assert.isNull(resolve(press('c'), { foreignLayerOpen: true }).def)
    assert.isNull(resolve(press('c'), { singleKeyEnabled: false }).def)
    assert.isNull(resolve(press('g'), { singleKeyEnabled: false }).pending)
  })

  test('Mod+K works everywhere, other Mod keys only outside fields', ({ assert }) => {
    const modK = press('k', { ctrlKey: true })
    assert.equal(resolve(modK, { typing: true }).def?.id, 'palette')
    assert.equal(resolve(modK, { singleKeyEnabled: false }).def?.id, 'palette')
    assert.equal(resolve(modK, { foreignLayerOpen: true }).def?.id, 'palette')
    assert.isNull(resolve(press('s', { ctrlKey: true }), { typing: true }).def)
    assert.equal(resolve(press('s', { ctrlKey: true })).def?.id, 'save')
  })

  test('nothing runs during IME composition or after another handler', ({ assert }) => {
    assert.isNull(resolve(press('k', { ctrlKey: true, isComposing: true })).def)
    assert.isNull(resolve(press('c', { keyCode: 229 })).def)
    assert.isNull(resolve(press('c', { defaultPrevented: true })).def)
  })

  test('G then a letter within the time runs the sequence', ({ assert }) => {
    const first = resolve(press('g'))
    assert.isNull(first.def)
    assert.isNotNull(first.pending)
    const second = resolve(press('l'), { pending: first.pending, now: 10_000 + 800 })
    assert.equal(second.def?.id, 'nav-calendar')
    assert.isNull(second.pending)
    const twice = resolve(press('g'), { pending: first.pending, now: 10_100 })
    assert.equal(twice.def?.id, 'nav-teachers')
  })

  test('the sequence lapses after the timeout', ({ assert }) => {
    const first = resolve(press('g'))
    const late = resolve(press('l'), { pending: first.pending, now: 10_000 + 1200 + 1 })
    assert.isNull(late.def)
  })

  test('a longer gap setting keeps the sequence waiting longer', ({ assert }) => {
    const first = resolve(press('g'), { sequenceMs: 3000 })
    const later = resolve(press('l'), {
      pending: first.pending,
      now: 10_000 + 2500,
      sequenceMs: 3000,
    })
    assert.equal(later.def?.id, 'nav-calendar')
  })

  test('holding Shift keeps a waiting sequence; another key drops it', ({ assert }) => {
    const first = resolve(press('g'))
    assert.deepEqual(resolve(press('Shift'), { pending: first.pending }).pending, first.pending)
    assert.isNull(resolve(press('x'), { pending: first.pending }).pending)
  })

  test('forbidden keys never run, even when registered', ({ assert }) => {
    const result = shortcuts.resolveKeydown(
      [def('tab', 'Mod+T')],
      press('t', { ctrlKey: true }),
      context()
    )
    assert.isNull(result.def)
  })
})

test.group('Shortcuts | clashes and forbidden keys', () => {
  test('the same keys twice is a clash, whatever the spelling', ({ assert }) => {
    const clashes = shortcuts.findClashes([
      { id: 'a', keys: 'Mod+K' },
      { id: 'b', keys: 'mod+k' },
      { id: 'c', keys: 'C' },
    ])
    assert.lengthOf(clashes, 1)
    assert.deepEqual(clashes[0].ids, ['a', 'b'])
    assert.equal(clashes[0].reason, 'same-keys')
  })

  test('a single key that starts a sequence is a clash', ({ assert }) => {
    const clashes = shortcuts.findClashes([
      { id: 'g', keys: 'G' },
      { id: 'nav', keys: 'G L' },
    ])
    assert.lengthOf(clashes, 1)
    assert.equal(clashes[0].reason, 'sequence-prefix')
  })

  test('distinct shortcuts do not clash', ({ assert }) => {
    assert.deepEqual(
      shortcuts.findClashes([
        { id: 'a', keys: 'G L' },
        { id: 'b', keys: 'G G' },
        { id: 'c', keys: 'C' },
        { id: 'd', keys: '?' },
      ]),
      []
    )
  })

  test('browser, OS and screen-reader keys are forbidden', ({ assert }) => {
    for (const keys of ['Mod+T', 'Mod+W', 'Mod+N', 'Mod+L', 'Mod+R', 'Mod+D', 'Mod+F', 'Mod+P']) {
      assert.isTrue(shortcuts.isForbidden(keys), keys)
    }
    assert.isTrue(shortcuts.isForbidden('Mod+Shift+T'))
    assert.isTrue(shortcuts.isForbidden('Alt+S'))
    assert.isTrue(shortcuts.isForbidden('F6'))
    assert.isTrue(shortcuts.isForbidden('Tab'))
    assert.isTrue(shortcuts.isForbidden('Shift+Tab'))
    for (const keys of ['Mod+K', 'Mod+S', 'Mod+Enter', '?', '/', 'C', 'G L', 'Esc']) {
      assert.isFalse(shortcuts.isForbidden(keys), keys)
    }
  })
})

test.group('Shortcuts | G letters per menu (D-506)', () => {
  const appRoles = ['operator', 'principal', 'teacher', null] as const

  test('menus shown together never share a letter', ({ assert }) => {
    for (const role of appRoles) {
      const keys = [...navigation.appNavFor(role), ...nav.extraNavTargets('app')]
        .map((item) => nav.navShortcut('app', item.key))
        .filter(Boolean)
      assert.equal(new Set(keys).size, keys.length, `app. ${role}`)
    }
    // A staff member with every ability sees every console item.
    const consoleKeys = [...navigation.consoleNav(everyAbility()), ...nav.extraNavTargets('admin')]
      .map((item) => nav.navShortcut('admin', item.key))
      .filter(Boolean)
    assert.equal(new Set(consoleKeys).size, consoleKeys.length)
  })

  test('each letter map has no duplicates (app. Jadwal and Jadwal mengajar never show together)', ({
    assert,
  }) => {
    const admin = Object.values(nav.ADMIN_NAV_LETTERS)
    assert.equal(new Set(admin).size, admin.length)

    const app = Object.entries(nav.APP_NAV_LETTERS).filter(([key]) => key !== 'my_timetable')
    assert.equal(new Set(app.map(([, letter]) => letter)).size, app.length)
    assert.equal(nav.APP_NAV_LETTERS.my_timetable, nav.APP_NAV_LETTERS.timetable)
    for (const role of appRoles) {
      const keys = navigation.appNavFor(role).map((item) => item.key)
      assert.isFalse(keys.includes('timetable') && keys.includes('my_timetable'), `${role}`)
    }
  })

  test('app. never uses the reserved letters H, D, B, A and K', ({ assert }) => {
    assert.deepEqual([...nav.RESERVED_APP_LETTERS], ['H', 'D', 'B', 'A', 'K'])
    for (const [key, letter] of Object.entries(nav.APP_NAV_LETTERS)) {
      assert.notInclude(nav.RESERVED_APP_LETTERS, letter, key)
    }
  })

  test('letters are single capital letters and map to "G x"', ({ assert }) => {
    for (const letter of [
      ...Object.values(nav.APP_NAV_LETTERS),
      ...Object.values(nav.ADMIN_NAV_LETTERS),
    ]) {
      assert.match(letter, /^[A-Z]$/)
    }
    assert.equal(nav.navShortcut('app', 'calendar'), 'G L')
    assert.equal(nav.navShortcut('admin', 'home'), 'G H')
    assert.isUndefined(nav.navShortcut('app', 'ai_demo'))
  })

  test('a changed letter is read, and anything but one capital letter gives none', ({ assert }) => {
    assert.equal(navModule.navShortcut({ calendar: 'Q' }, 'calendar'), 'G Q')
    for (const letter of ['q', 'QQ', '', 'Mod+T', '1']) {
      assert.isUndefined(navModule.navShortcut({ calendar: letter }, 'calendar'), letter)
    }
    assert.isUndefined(navModule.navShortcut({}, 'toString'))
  })

  test('every lettered key is a real menu item or an extra target', ({ assert }) => {
    const appKeys = new Set([
      ...appRoles.flatMap((role) => navigation.appNavFor(role).map((item) => item.key)),
      ...nav.extraNavTargets('app').map((item) => item.key),
    ])
    for (const key of Object.keys(nav.APP_NAV_LETTERS)) assert.isTrue(appKeys.has(key), key)
    const adminKeys = new Set([
      ...navigation.consoleNav(everyAbility()).map((item) => item.key),
      ...nav.extraNavTargets('admin').map((item) => item.key),
    ])
    for (const key of Object.keys(nav.ADMIN_NAV_LETTERS)) assert.isTrue(adminKeys.has(key), key)
  })
})

/** Every ability a console menu item asks for. */
function everyAbility(): string[] {
  return [
    'schools.view',
    'users.view',
    'early_access.view',
    'regions.review',
    'layers.propose',
    'announcements.write',
    'events.manage',
    'stories.manage',
    'legal_pages.manage',
    'help_requests.view',
    'support_sessions.view',
    'problems.view',
    'forum.view',
    'curriculum.view',
    'good_practices.view',
    'settings.view',
    'integrations.view',
    'ai_models.view',
    'community_links.manage',
    'system_health.view',
    'ip_allowlist.manage',
    'staff.view',
    'audit.view',
    'access.view',
  ]
}
