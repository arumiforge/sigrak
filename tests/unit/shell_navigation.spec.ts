import { test } from '@japa/runner'

type NavItem = { key: string; href: string; label: string; icon: string; section?: string }
type Crumb = { label: string; href?: string }

/**
 * inertia/ is a separate composite TypeScript project, so the backend
 * typecheck cannot import its source statically; load it at run time.
 */
const modulePath = '../../inertia/lib/navigation.ts'
const { crumbsFor, appNavFor, consoleNav } = (await import(modulePath)) as {
  crumbsFor: (
    items: NavItem[],
    url: string,
    pageTitle: string | null,
    translate: (key: string) => string
  ) => Crumb[]
  appNavFor: (role: string | null) => NavItem[]
  consoleNav: (abilities?: readonly string[]) => NavItem[]
}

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
