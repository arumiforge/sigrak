import { readFileSync } from 'node:fs'
import { test } from '@japa/runner'
import { registry } from '#configuration/registry'
import { defaultOf } from '#configuration/types'
import app from '@adonisjs/core/services/app'

type NavItem = { key: string; href: string; label: string; icon: string; exact?: boolean }
type CreateAction = { id: string; area: 'app' | 'admin'; label: string; href: string }
type Result = {
  group: string
  id: string
  title: string
  subtitle: null
  href: string
  icon: string
}

/**
 * inertia/ is a separate composite TypeScript project, so the backend
 * typecheck cannot import its source statically; load it at run time.
 */
const logicPath = '../../inertia/components/command/palette_logic.ts'
const actionsPath = '../../inertia/components/command/actions.ts'
const navigationPath = '../../inertia/lib/navigation.ts'
const titlePath = '../../inertia/lib/page_title.ts'

const logic = (await import(logicPath)) as {
  keywordsFor: (messages: Record<string, string>, scope: string, key: string) => string[]
  goToItems: (items: NavItem[], extra: NavItem[]) => NavItem[]
  sequenceKeys: (hint: string | undefined) => string[]
  titleFromDocument: (title: string) => string
  cleanSearch: (search: string, pathname: string) => string
  buildRecentEntry: (
    visit: {
      pathname: string
      search: string
      documentTitle: string
      component: string
      previousHref?: string | null
    },
    items: NavItem[],
    isActive: (item: NavItem, url: string) => boolean
  ) => { href: string; title: string; icon: string; kind: string } | null
  groupSearchResults: (results: Result[]) => { group: string; results: Result[] }[]
  knownIcon: (name: string, known: string[]) => string
}
const { actionsFor, createActions } = (await import(actionsPath)) as {
  createActions: CreateAction[]
  actionsFor: (
    area: 'app' | 'admin',
    who: { role?: string | null; abilities?: string[] }
  ) => CreateAction[]
}
const navigation = (await import(navigationPath)) as {
  isActive: (item: NavItem, url: string) => boolean
  appNavFor: (role: string | null, menus?: Record<string, string[]>) => NavItem[]
  consoleNav: (
    abilities?: { includes: (ability: string) => boolean },
    sections?: Record<string, string[]>,
    features?: Record<string, boolean>,
    mayOpenApprovals?: boolean
  ) => NavItem[]
}
const { isActive } = navigation
// The default menus of the settings registry (`nav.*`, RS-73).
const appNavFor = (role: string | null) =>
  navigation.appNavFor(role, defaultOf(registry.get('nav.app.menus')) as Record<string, string[]>)
const consoleNav = (abilities?: { includes: (ability: string) => boolean }) =>
  navigation.consoleNav(
    abilities,
    defaultOf(registry.get('nav.console.sections')) as Record<string, string[]>,
    undefined,
    true
  )
const titles = (await import(titlePath)) as {
  pageTitle: (title: string, environment?: string) => string
}
const { pageTitle } = titles

const palette = JSON.parse(
  readFileSync(app.makePath('resources/lang/id/palette.json'), 'utf8')
) as { keywords: Record<string, Record<string, string>>; actions: Record<string, string> }

function flatMessages() {
  const messages: Record<string, string> = {}
  for (const [scope, entries] of Object.entries(palette.keywords)) {
    for (const [key, value] of Object.entries(entries)) {
      messages[`palette.keywords.${scope}.${key}`] = value
    }
  }
  return messages
}

const ids = (actions: CreateAction[]) => actions.map((action) => action.id)

test.group('Palette: Buat actions', () => {
  test('the operator gets the school actions; other roles and no school get none', ({ assert }) => {
    assert.deepEqual(ids(actionsFor('app', { role: 'operator' })), [
      'create_class',
      'invite_teacher',
      'create_school_event',
      'create_school_year',
    ])
    assert.deepEqual(actionsFor('app', { role: 'teacher' }), [])
    assert.deepEqual(actionsFor('app', { role: 'principal' }), [])
    assert.deepEqual(actionsFor('app', { role: null }), [])
  })

  test('the console shows an action only with one of its abilities', ({ assert }) => {
    assert.deepEqual(actionsFor('admin', { abilities: [] }), [])
    assert.deepEqual(ids(actionsFor('admin', { abilities: ['events.manage'] })), ['create_event'])
    assert.deepEqual(ids(actionsFor('admin', { abilities: ['announcements.public'] })), [
      'write_kabar',
    ])
    assert.deepEqual(
      ids(
        actionsFor('admin', {
          abilities: ['announcements.write', 'events.manage', 'stories.manage'],
        })
      ),
      ['write_kabar', 'create_event', 'create_story']
    )
    // An app role never opens console actions, and the other way round.
    assert.deepEqual(actionsFor('admin', { role: 'operator' }), [])
    assert.deepEqual(actionsFor('app', { abilities: ['events.manage'] }), [])
  })

  test('every action has a label and synonyms in palette.json', ({ assert }) => {
    for (const action of createActions) {
      assert.equal(action.label, `palette.actions.${action.id}`)
      assert.property(palette.actions, action.id)
      assert.property(palette.keywords.actions, action.id)
    }
  })
})

test.group('Palette: Pergi ke', () => {
  test('keywords come from palette.json, split on commas', ({ assert }) => {
    const messages = flatMessages()
    assert.deepEqual(logic.keywordsFor(messages, 'app', 'classes'), [
      'rombel',
      'rombongan belajar',
      'daftar kelas',
    ])
    assert.include(logic.keywordsFor(messages, 'app', 'calendar'), 'kaldik')
    assert.include(logic.keywordsFor(messages, 'admin', 'calendar'), 'kalender daerah')
    assert.deepEqual(logic.keywordsFor(messages, 'app', 'nowhere'), [])
  })

  test('every menu item of every role and of the console has synonyms', ({ assert }) => {
    const appKeys = new Set(
      ['operator', 'principal', 'teacher', null].flatMap((role) =>
        appNavFor(role).map((item) => item.key)
      )
    )
    for (const key of [...appKeys, 'news', 'account']) {
      assert.property(palette.keywords.app, key, `palette.keywords.app.${key}`)
    }
    // Every console item, whatever ability it needs.
    for (const item of consoleNav({ includes: () => true })) {
      assert.property(palette.keywords.admin, item.key, `palette.keywords.admin.${item.key}`)
    }
  })

  test('pages outside the menu are added once', ({ assert }) => {
    const menu: NavItem[] = [
      { key: 'calendar', href: '/kalender', label: 'nav.calendar', icon: 'calendar' },
    ]
    const extra: NavItem[] = [
      { key: 'news', href: '/kabar', label: 'nav.news', icon: 'news' },
      { key: 'calendar', href: '/kalender', label: 'nav.calendar', icon: 'calendar' },
    ]
    assert.deepEqual(
      logic.goToItems(menu, extra).map((item) => item.key),
      ['calendar', 'news']
    )
  })

  test('a G sequence becomes its keys', ({ assert }) => {
    assert.deepEqual(logic.sequenceKeys('G L'), ['G', 'L'])
    assert.deepEqual(logic.sequenceKeys(undefined), [])
  })
})

test.group('Palette: Terakhir dibuka', () => {
  const items: NavItem[] = [
    { key: 'classes', href: '/kelas', label: 'nav.classes', icon: 'classes' },
    { key: 'settings', href: '/pengaturan', label: 'x', icon: 'settings', exact: true },
    { key: 'integrations', href: '/pengaturan/integrasi', label: 'x', icon: 'integrations' },
  ]
  const visit = (pathname: string, documentTitle: string, extra = {}) =>
    logic.buildRecentEntry(
      { pathname, search: '', documentTitle, component: 'school_year/classes', ...extra },
      items,
      isActive
    )

  test('the tab title loses the product name', ({ assert }) => {
    assert.equal(logic.titleFromDocument(pageTitle('Kelas 4A')), 'Kelas 4A')
    assert.equal(logic.titleFromDocument(pageTitle('')), '')
    assert.equal(logic.titleFromDocument('Kelas'), 'Kelas')
  })

  test('the staging mark is not part of the page title (D-567)', ({ assert }) => {
    assert.equal(pageTitle('Kelas 4A', 'staging'), '[Staging] Kelas 4A · SIGRAK')
    assert.equal(pageTitle('', 'staging'), '[Staging] SIGRAK')
    assert.equal(pageTitle('Kelas 4A', 'production'), 'Kelas 4A · SIGRAK')
    assert.equal(logic.titleFromDocument(pageTitle('Kelas 4A', 'staging')), 'Kelas 4A')
    assert.equal(logic.titleFromDocument(pageTitle('', 'staging')), '')
  })

  test('a menu page is a page, a page below it a record with the menu icon', ({ assert }) => {
    assert.deepEqual(visit('/kelas', pageTitle('Kelas')), {
      href: '/kelas',
      title: 'Kelas',
      icon: 'classes',
      kind: 'page',
    })
    assert.deepEqual(visit('/kelas/abc', pageTitle('Kelas 4A')), {
      href: '/kelas/abc',
      title: 'Kelas 4A',
      icon: 'classes',
      kind: 'record',
    })
    assert.equal(visit('/pengaturan/integrasi', pageTitle('Integrasi'))?.icon, 'integrations')
    assert.equal(visit('/lain', pageTitle('Lain'))?.icon, 'document')
  })

  test('error pages, untitled pages and the same address twice are skipped', ({ assert }) => {
    assert.isNull(visit('/kelas', pageTitle('Tidak ditemukan'), { component: 'errors/error' }))
    assert.isNull(visit('/kelas', pageTitle('')))
    assert.isNull(visit('/kelas', pageTitle('Kelas'), { previousHref: '/kelas' }))
  })

  test('the query string stays, without the one-time create flag', ({ assert }) => {
    assert.equal(logic.cleanSearch('?aksi=buat', '/kelas'), '')
    assert.equal(logic.cleanSearch('?aksi=buat&tahun=2', '/kelas'), '?tahun=2')
    assert.equal(
      visit('/kelas', pageTitle('Kelas'), { search: '?tahun=2&aksi=buat' })?.href,
      '/kelas?tahun=2'
    )
  })

  test('the search word of the pupil pages is not kept (D-694)', ({ assert }) => {
    const open = (pathname: string, search: string, previousHref?: string) =>
      visit(pathname, pageTitle('Data murid'), { search, previousHref })
    assert.equal(open('/murid', '?cari=Budi+Santoso')?.href, '/murid')
    assert.equal(open('/murid/', '?cari=0123456789')?.href, '/murid/')
    assert.equal(open('/murid/draf', '?cari=Budi')?.href, '/murid/draf')
    assert.equal(
      open('/murid', '?cari=Budi&kelas=k1&cari=Santoso&halaman=2')?.href,
      '/murid?kelas=k1&halaman=2'
    )
    // Another search word is the same address, so it is not sent again.
    assert.isNull(open('/murid', '?cari=Siti', '/murid'))
    assert.isNull(open('/murid', '?cari=Siti&kelas=k1', '/murid?kelas=k1'))
  })

  test('pages about one pupil are not kept, the others below /murid are (D-694)', ({ assert }) => {
    const id = '01890000-0000-7000-8000-000000000000'
    const href = (pathname: string) => visit(pathname, pageTitle('Murid'))?.href ?? null
    for (const pathname of [
      `/murid/${id}`,
      `/murid/${id}/`,
      `/murid/${id}/draf/buat`,
      `/murid/draf/${id}`,
      `/murid/draf/${id}/ubah`,
    ]) {
      assert.isNull(href(pathname), pathname)
    }
    for (const pathname of ['/murid', '/murid/', '/murid/impor', '/murid/draf', '/murid-baru']) {
      assert.equal(href(pathname), pathname)
    }
  })

  test('other pages keep their search word', ({ assert }) => {
    for (const pathname of ['/pengaturan', '/murid-baru', '/kelas/murid']) {
      assert.equal(
        visit(pathname, pageTitle('Lain'), { search: '?cari=nav.app.menus' })?.href,
        `${pathname}?cari=nav.app.menus`
      )
    }
  })
})

test.group('Palette: Cari', () => {
  test('server results follow the group order; unknown groups are dropped', ({ assert }) => {
    const result = (group: string, id: string): Result => ({
      group,
      id,
      title: id,
      subtitle: null,
      href: `/${id}`,
      icon: 'classes',
    })
    const grouped = logic.groupSearchResults([
      result('teachers', 't1'),
      result('mystery', 'm1'),
      result('classes', 'c1'),
      result('teachers', 't2'),
    ])
    assert.deepEqual(
      grouped.map(({ group, results }) => [group, results.map((r) => r.id)]),
      [
        ['classes', ['c1']],
        ['teachers', ['t1', 't2']],
      ]
    )
  })

  test('an icon the client does not bundle falls back', ({ assert }) => {
    assert.equal(logic.knownIcon('classes', ['classes']), 'classes')
    assert.equal(logic.knownIcon('rocket', ['classes']), 'document')
  })
})
