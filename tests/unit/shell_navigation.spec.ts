import { test } from '@japa/runner'
import { registry } from '#configuration/registry'
import {
  APP_NAV_ITEMS,
  CONSOLE_NAV_ITEMS,
  CONSOLE_NAV_SECTIONS,
} from '#configuration/registry/appearance'
import { defaultOf } from '#configuration/types'

type NavItem = {
  key: string
  href: string
  label: string
  icon: string
  section?: string
  feature?: string
}
type Flags = Partial<Record<string, boolean>>
type Crumb = { label: string; href?: string }
type PageCrumbs = {
  title: string | null
  record?: { label: string; href?: string } | null
  tab?: string | null
}

/**
 * inertia/ is a separate composite TypeScript project, so the backend
 * typecheck cannot import its source statically; load it at run time.
 */
const modulePath = '../../inertia/lib/navigation.ts'
const navigation = (await import(modulePath)) as {
  crumbsFor: (
    items: NavItem[],
    url: string,
    page: string | null | PageCrumbs,
    translate: (key: string) => string
  ) => Crumb[]
  parentCrumb: (crumbs: Crumb[]) => Crumb | null
  favoriteItems: (items: NavItem[], keys?: string[]) => NavItem[]
  toggleFavorite: (keys: string[], key: string) => string[]
  moveFavorite: (keys: string[], key: string, step: -1 | 1) => string[]
  canPinMore: (keys: string[]) => boolean
  serviceGroups: (items: NavItem[]) => { section: string; items: NavItem[] }[]
  servicesMatching: (
    items: NavItem[],
    query: string,
    filter: <T extends { value: string; label: string; keywords?: string[] }>(
      options: readonly T[],
      query: string
    ) => T[],
    textOf: (item: NavItem) => { label: string; keywords: string[] }
  ) => NavItem[]
  MAX_FAVORITES: number
  CONSOLE_ITEM_KEYS: readonly string[]
  isActive: (item: NavItem, url: string) => boolean
  appNavFor: (
    role: string | null,
    menus?: Record<string, string[]>,
    features?: Flags,
    homeroom?: boolean
  ) => NavItem[]
  consoleNav: (
    abilities?: readonly string[],
    sections?: Record<string, string[]>,
    features?: Flags,
    mayOpenApprovals?: boolean
  ) => NavItem[]
  CONSOLE_SECTIONS: readonly string[]
}
const { crumbsFor } = navigation

/** The default menus of the settings registry (`nav.*`, RS-73). */
const MENUS = defaultOf(registry.get('nav.app.menus')) as Record<string, string[]>
const SECTIONS = defaultOf(registry.get('nav.console.sections')) as Record<string, string[]>
const appNavFor = (role: string | null) => navigation.appNavFor(role, MENUS)
const consoleNav = (abilities?: readonly string[]) => navigation.consoleNav(abilities, SECTIONS)

const words: Record<string, string> = {
  'nav.sections.school': 'Sekolah',
  'nav.classes': 'Kelas',
  'nav.calendar': 'Kalender',
  'nav.console.home': 'Ringkasan',
}
const translate = (key: string) => words[key] ?? key

test.group('Shell breadcrumb (UX-03)', () => {
  test('a menu page shows its section and its name, not as a link', ({ assert }) => {
    const crumbs = crumbsFor(appNavFor('operator'), '/kelas', 'Kelas', translate)
    assert.deepEqual(crumbs, [{ label: 'Sekolah' }, { label: 'Kelas' }])
  })

  test('a page below a menu item links back to the item and ends with its title', ({ assert }) => {
    const crumbs = crumbsFor(appNavFor('operator'), '/kelas/12?tab=murid', 'Kelas 4A', translate)
    assert.deepEqual(crumbs, [
      { label: 'Sekolah' },
      { label: 'Kelas', href: '/kelas' },
      { label: 'Kelas 4A' },
    ])
  })

  test('a menu item without a section starts the breadcrumb', ({ assert }) => {
    const crumbs = crumbsFor(appNavFor('teacher'), '/kalender', null, translate)
    assert.deepEqual(crumbs, [{ label: 'Kalender' }])
  })

  test('a page outside the menu shows only its title, or nothing', ({ assert }) => {
    assert.deepEqual(crumbsFor(appNavFor('teacher'), '/akun', 'Akun', translate), [
      { label: 'Akun' },
    ])
    assert.deepEqual(crumbsFor(appNavFor('teacher'), '/akun', null, translate), [])
  })

  test('the console home matches only its exact path', ({ assert }) => {
    const items = consoleNav([])
    assert.deepEqual(crumbsFor(items, '/', null, translate), [{ label: 'Ringkasan' }])
    assert.deepEqual(crumbsFor(items, '/tidak-ada', 'Halaman', translate), [{ label: 'Halaman' }])
  })
})

test.group('Shell menus from the settings (nav.*, RS-73)', () => {
  test('the registry knows exactly the items and groups of the code', ({ assert }) => {
    const everyApp = navigation.appNavFor('operator', { operator: [...APP_NAV_ITEMS] })
    assert.deepEqual(
      everyApp.map((item) => item.key),
      [...APP_NAV_ITEMS]
    )
    assert.deepEqual([...navigation.CONSOLE_SECTIONS], [...CONSOLE_NAV_SECTIONS])
    const everyConsole = navigation.consoleNav(
      { includes: () => true } as unknown as string[],
      { schools: [...CONSOLE_NAV_ITEMS] },
      undefined,
      true
    )
    // Persetujuan stays on top even when an older value lists it in a group (D-569).
    assert.deepEqual(
      everyConsole.map((item) => item.key),
      ['home', 'approvals', ...CONSOLE_NAV_ITEMS.filter((key) => key !== 'approvals')]
    )
    assert.sameMembers([...navigation.CONSOLE_ITEM_KEYS], [...CONSOLE_NAV_ITEMS])
  })

  test("the defaults keep today's menus", ({ assert }) => {
    assert.deepEqual(
      appNavFor('principal').map((item) => item.key),
      [
        'calendar',
        'approvals',
        'students',
        'setting_log',
        'school_settings',
        'extracurricular',
        'packages',
        'proposals',
      ]
    )
    assert.deepEqual(
      appNavFor('operator')
        .slice(0, 4)
        .map((item) => item.key),
      ['calendar', 'classes', 'students', 'teachers']
    )
    // Data murid is in the teacher's list, shown only to a Wali kelas (D-694).
    const teacher = ['calendar', 'my_timetable', 'extracurricular', 'proposals']
    assert.deepEqual(
      appNavFor('teacher').map((item) => item.key),
      teacher
    )
    assert.deepEqual(
      navigation.appNavFor('teacher', MENUS, undefined, true).map((item) => item.key),
      teacher.toSpliced(2, 0, 'students')
    )
    assert.deepEqual(
      appNavFor(null).map((item) => item.key),
      ['calendar']
    )
    const forum = consoleNav(['forum.view']).find((item) => item.key === 'forum')
    assert.equal(forum?.section, 'nav.sections.console_support')
  })

  test('a changed order and membership are read; unknown and repeated keys are skipped', ({
    assert,
  }) => {
    const items = navigation.appNavFor('teacher', {
      teacher: ['proposals', 'nowhere', 'calendar', 'proposals'],
    })
    assert.deepEqual(
      items.map((item) => item.key),
      ['proposals', 'calendar']
    )
    assert.deepEqual(navigation.appNavFor('teacher', {}), [])
  })

  test('a console item moves to the group that lists it first; abilities still apply', ({
    assert,
  }) => {
    const sections = { content: ['forum', 'events'], support: ['forum'] }
    const items = navigation.consoleNav(['forum.view'], sections)
    assert.deepEqual(
      items.map((item) => [item.key, item.section ?? null]),
      [
        ['home', null],
        ['forum', 'nav.sections.console_content'],
      ]
    )
  })
})

test.group('Shell menus and feature switches (RS-74, D-577)', () => {
  const every = { includes: () => true } as unknown as string[]
  const allSections = () => ({ schools: [...CONSOLE_NAV_ITEMS, 'features'] })

  test('Sakelar fitur is a console item for features.view', ({ assert }) => {
    const item = navigation
      .consoleNav(['features.view'], allSections())
      .find((entry) => entry.key === 'features')
    assert.equal(item?.href, '/sakelar-fitur')
    assert.equal(item?.label, 'nav.console.features')
    assert.isUndefined(
      navigation.consoleNav(['settings.view'], allSections()).find((e) => e.key === 'features')
    )
  })

  test('an item whose switch is off is dropped; on or missing keeps it', ({ assert }) => {
    const keys = (features?: Flags) =>
      navigation.consoleNav(every, allSections(), features).map((item) => item.key)
    assert.include(keys(), 'map_trial')
    assert.include(keys({ 'features.map_trial': true }), 'map_trial')
    assert.include(keys({}), 'map_trial')
    assert.notInclude(keys({ 'features.map_trial': false }), 'map_trial')
    // Items without a switch never depend on the map.
    assert.include(keys({ 'features.map_trial': false }), 'features')
  })

  test('app menus follow the same rule', ({ assert }) => {
    const menus = { operator: [...APP_NAV_ITEMS] }
    const gated = navigation
      .appNavFor('operator', menus)
      .filter((item) => item.feature)
      .map((item) => item.feature as string)
    const off = Object.fromEntries(gated.map((key) => [key, false]))
    const shown = navigation.appNavFor('operator', menus, off).map((item) => item.key)
    for (const item of navigation.appNavFor('operator', menus)) {
      assert.equal(shown.includes(item.key), !item.feature, item.key)
    }
  })
})

test.group('Data murid in the app menu (RS-91, D-694)', () => {
  const list = ['calendar', 'classes', 'students']
  const menus = { operator: list, principal: list, teacher: list, none: list }
  const keys = (role: string | null, homeroom?: boolean) =>
    navigation.appNavFor(role, menus, undefined, homeroom).map((item) => item.key)
  const item = () =>
    navigation.appNavFor('operator', menus).find((entry) => entry.key === 'students')!

  test('the operator and the principal always see it', ({ assert }) => {
    for (const role of ['operator', 'principal']) {
      assert.include(keys(role), 'students', role)
      assert.include(keys(role, false), 'students', role)
    }
    assert.equal(item().href, '/murid')
    assert.equal(item().label, 'nav.students')
  })

  test('a teacher sees it only as Wali kelas; a missing prop hides it', ({ assert }) => {
    assert.include(keys('teacher', true), 'students')
    assert.deepEqual(keys('teacher', false), ['calendar', 'classes'])
    assert.deepEqual(keys('teacher'), ['calendar', 'classes'])
    assert.notInclude(keys(null, true), 'students')
  })

  test('the import, the detail page and a filtered list belong to it', ({ assert }) => {
    for (const url of ['/murid', '/murid?cari=ani&halaman=2', '/murid/impor', '/murid/01abc']) {
      const active = navigation
        .appNavFor('operator', menus)
        .filter((entry) => navigation.isActive(entry, url))
        .map((entry) => entry.key)
      assert.deepEqual(active, ['students'], url)
    }
    assert.isFalse(navigation.isActive(item(), '/murid-lain'))
  })

  test('the breadcrumb of the import leads back to the list', ({ assert }) => {
    const crumbs = crumbsFor(
      navigation.appNavFor('operator', menus),
      '/murid/impor',
      'Impor data murid',
      (key) => (key === 'nav.students' ? 'Data murid' : translate(key))
    )
    assert.deepEqual(crumbs, [
      { label: 'Sekolah' },
      { label: 'Data murid', href: '/murid' },
      { label: 'Impor data murid' },
    ])
    assert.deepEqual(navigation.parentCrumb(crumbs), { label: 'Data murid', href: '/murid' })
  })
})

test.group('Console structure (RS-77, D-565, D-569)', () => {
  const every = { includes: () => true } as unknown as string[]
  const allItems = () => navigation.consoleNav(every, SECTIONS, undefined, true)

  test('Ringkasan and Persetujuan lead; the groups follow in their order', ({ assert }) => {
    const items = allItems()
    assert.deepEqual(
      items.slice(0, 2).map((item) => [item.key, item.section ?? null]),
      [
        ['home', null],
        ['approvals', null],
      ]
    )
    const order = [...new Set(items.slice(2).map((item) => item.section))]
    const expected = CONSOLE_NAV_SECTIONS.filter((section) => SECTIONS[section]?.length).map(
      (section) => `nav.sections.console_${section}`
    )
    assert.deepEqual(order, expected)
    assert.equal(items.find((item) => item.key === 'integrations')?.section, expected[3])
  })

  test('Persetujuan follows mayOpenApprovals, not an ability; its group never lists it', ({
    assert,
  }) => {
    const keys = (abilities: readonly string[], may?: boolean) =>
      navigation.consoleNav(abilities, SECTIONS, undefined, may).map((item) => item.key)
    // D-594: one server value decides; absent means hidden, whatever the powers.
    assert.notInclude(keys(['settings.view']), 'approvals')
    assert.notInclude(keys(every), 'approvals')
    assert.notInclude(keys(every, false), 'approvals')
    assert.include(keys([], true), 'approvals')
    assert.deepEqual(keys(['forum.view'], true).slice(0, 2), ['home', 'approvals'])
    assert.notInclude(Object.values(SECTIONS).flat(), 'approvals')
  })

  test('Favorit keeps the order, skips unknown, repeated and top items', ({ assert }) => {
    const items = allItems()
    const keys = navigation
      .favoriteItems(items, ['forum', 'home', 'nowhere', 'schools', 'forum', 'approvals'])
      .map((item) => item.key)
    assert.deepEqual(keys, ['forum', 'schools'])
    assert.deepEqual(navigation.favoriteItems(consoleNav(['forum.view']), ['schools']), [])
  })

  test('pinning adds at the end, unpins, and stops at twelve', ({ assert }) => {
    assert.deepEqual(navigation.toggleFavorite(['a'], 'b'), ['a', 'b'])
    assert.deepEqual(navigation.toggleFavorite(['a', 'b'], 'a'), ['b'])
    const full = Array.from({ length: navigation.MAX_FAVORITES }, (_, i) => `k${i}`)
    assert.isFalse(navigation.canPinMore(full))
    assert.isTrue(navigation.canPinMore(full.slice(1)))
    assert.deepEqual(navigation.toggleFavorite(full, 'x'), full)
    assert.deepEqual(navigation.toggleFavorite(full, 'k0'), full.slice(1))
  })

  test('Naikkan and Turunkan move one place; the edges stay', ({ assert }) => {
    assert.deepEqual(navigation.moveFavorite(['a', 'b', 'c'], 'b', -1), ['b', 'a', 'c'])
    assert.deepEqual(navigation.moveFavorite(['a', 'b', 'c'], 'b', 1), ['a', 'c', 'b'])
    assert.deepEqual(navigation.moveFavorite(['a', 'b'], 'a', -1), ['a', 'b'])
    assert.deepEqual(navigation.moveFavorite(['a', 'b'], 'b', 1), ['a', 'b'])
    assert.deepEqual(navigation.moveFavorite(['a'], 'z', 1), ['a'])
  })

  test('Semua layanan lists the grouped services and searches them', ({ assert }) => {
    const items = allItems()
    const groups = navigation.serviceGroups(items)
    assert.notInclude(
      groups.flatMap((group) => group.items.map((item) => item.key)),
      'home'
    )
    assert.notInclude(
      groups.flatMap((group) => group.items.map((item) => item.key)),
      'approvals'
    )
    assert.equal(groups[0].section, 'nav.sections.console_schools')
    const filter = <T extends { label: string; keywords?: string[] }>(
      options: readonly T[],
      query: string
    ) =>
      options.filter((option) =>
        [option.label, ...(option.keywords ?? [])].join(' ').toLowerCase().includes(query)
      )
    const textOf = (item: NavItem) => ({
      label: item.key,
      keywords: item.key === 'forum' ? ['diskusi'] : [],
    })
    const found = navigation.servicesMatching(items, 'diskusi', filter, textOf)
    assert.deepEqual(
      found.map((item) => item.key),
      ['forum']
    )
    assert.lengthOf(navigation.servicesMatching(items, '  ', filter, textOf), items.length - 2)
    assert.deepEqual(navigation.servicesMatching(items, 'tidak-ada', filter, textOf), [])
  })
})

test.group('Console breadcrumb: group, service, record, tab (D-565)', () => {
  const items = navigation.consoleNav(['features.view', 'settings.view'], SECTIONS)
  const t = (key: string) =>
    ({
      'nav.sections.console_settings': 'Pengaturan',
      'nav.console.features': 'Sakelar fitur',
    })[key] ?? key

  test('a record and its open tab follow the service', ({ assert }) => {
    const crumbs = crumbsFor(
      items,
      '/sakelar-fitur/peta?tab=riwayat',
      { title: 'Peta', record: { label: 'Peta', href: '/sakelar-fitur/peta' }, tab: 'Riwayat' },
      t
    )
    assert.deepEqual(crumbs, [
      { label: 'Pengaturan' },
      { label: 'Sakelar fitur', href: '/sakelar-fitur' },
      { label: 'Peta', href: '/sakelar-fitur/peta' },
      { label: 'Riwayat' },
    ])
    assert.deepEqual(navigation.parentCrumb(crumbs), {
      label: 'Peta',
      href: '/sakelar-fitur/peta',
    })
  })

  test('a record without a tab ends the trail; the phone goes back to the service', ({
    assert,
  }) => {
    const crumbs = crumbsFor(
      items,
      '/sakelar-fitur/peta',
      { title: 'x', record: { label: 'Peta' } },
      t
    )
    assert.deepEqual(crumbs, [
      { label: 'Pengaturan' },
      { label: 'Sakelar fitur', href: '/sakelar-fitur' },
      { label: 'Peta' },
    ])
    assert.deepEqual(navigation.parentCrumb(crumbs), {
      label: 'Sakelar fitur',
      href: '/sakelar-fitur',
    })
  })

  test('a service page itself has no parent link on the phone', ({ assert }) => {
    const crumbs = crumbsFor(items, '/sakelar-fitur', { title: 'Sakelar fitur' }, t)
    assert.deepEqual(crumbs, [{ label: 'Pengaturan' }, { label: 'Sakelar fitur' }])
    assert.isNull(navigation.parentCrumb(crumbs))
  })
})

const propsPath = '../../inertia/lib/console_props.ts'
const consoleProps = (await import(propsPath)) as {
  consolePropsOf: (value: Record<string, unknown>) => {
    favorites: string[]
    approvalCount: number
    environment: string
    mayOpenApprovals: boolean
  }
  isStaging: (environment: string) => boolean
  badgeCount: (count: number) => string | null
}

test.group('Console shared props (RS-77, D-567, D-569)', () => {
  test('missing or odd props fall back safely', ({ assert }) => {
    assert.deepEqual(consoleProps.consolePropsOf({}), {
      favorites: [],
      approvalCount: 0,
      environment: 'production',
      mayOpenApprovals: false,
    })
    assert.deepEqual(
      consoleProps.consolePropsOf({
        consoleFavorites: ['forum', 3, 'schools'],
        approvalCount: -2,
        appEnvironment: 'staging',
        mayOpenApprovals: 'yes',
      }),
      {
        favorites: ['forum', 'schools'],
        approvalCount: 0,
        environment: 'staging',
        mayOpenApprovals: false,
      }
    )
    assert.equal(consoleProps.consolePropsOf({ approvalCount: 4 }).approvalCount, 4)
    // D-594: only a real true opens Persetujuan.
    assert.isTrue(consoleProps.consolePropsOf({ mayOpenApprovals: true }).mayOpenApprovals)
  })

  test('only staging is marked; the badge caps at 99+', ({ assert }) => {
    assert.isTrue(consoleProps.isStaging('staging'))
    assert.isFalse(consoleProps.isStaging('production'))
    assert.isFalse(consoleProps.isStaging('development'))
    assert.isNull(consoleProps.badgeCount(0))
    assert.equal(consoleProps.badgeCount(7), '7')
    assert.equal(consoleProps.badgeCount(99), '99')
    assert.equal(consoleProps.badgeCount(100), '99+')
  })
})
