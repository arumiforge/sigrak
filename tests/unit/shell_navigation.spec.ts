import { test } from '@japa/runner'
import { registry } from '#configuration/registry'
import {
  APP_NAV_ITEMS,
  CONSOLE_NAV_ITEMS,
  CONSOLE_NAV_SECTIONS,
} from '#configuration/registry/appearance'
import { defaultOf } from '#configuration/types'

type NavItem = { key: string; href: string; label: string; icon: string; section?: string }
type Crumb = { label: string; href?: string }

/**
 * inertia/ is a separate composite TypeScript project, so the backend
 * typecheck cannot import its source statically; load it at run time.
 */
const modulePath = '../../inertia/lib/navigation.ts'
const navigation = (await import(modulePath)) as {
  crumbsFor: (
    items: NavItem[],
    url: string,
    pageTitle: string | null,
    translate: (key: string) => string
  ) => Crumb[]
  appNavFor: (role: string | null, menus?: Record<string, string[]>) => NavItem[]
  consoleNav: (abilities?: readonly string[], sections?: Record<string, string[]>) => NavItem[]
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
    const everyConsole = navigation.consoleNav({ includes: () => true } as unknown as string[], {
      schools: [...CONSOLE_NAV_ITEMS],
    })
    assert.deepEqual(
      everyConsole.map((item) => item.key),
      ['home', ...CONSOLE_NAV_ITEMS]
    )
  })

  test("the defaults keep today's menus", ({ assert }) => {
    assert.deepEqual(
      appNavFor('principal').map((item) => item.key),
      [
        'calendar',
        'approvals',
        'setting_log',
        'school_settings',
        'extracurricular',
        'packages',
        'proposals',
      ]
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
