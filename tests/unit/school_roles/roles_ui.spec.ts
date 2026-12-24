import { test } from '@japa/runner'
import { SCOPES } from '../../../app/school_roles/powers.js'

type Held = { role: string; available: boolean }
type Power = {
  key: string
  group: string
  scopes: string[]
  locked: boolean
  available: boolean
  cells: { role: string; scope: string; editable: boolean }[]
}
type Group = { group: string; unavailable: boolean; powers: Power[] }

/** inertia/ is its own TypeScript project; load the plain code at run time (as shell_navigation.spec.ts). */
const modulePath = '../../../inertia/components/accounts/added_roles.ts'
const roles = (await import(modulePath)) as {
  READ_CHANGES_SHOWN: number
  roleActionOf: (choice: Held, held: Held[]) => string
  removeRolePath: (action: string, role: string) => string
  ROLE_CHANGES_LIMIT: number
  unreadIdsOf: (changes: { publicId: string; seen: boolean }[]) => string[]
  shownChanges: <T extends { seen: boolean }>(changes: T[], showAll: boolean) => T[]
  powerGroupsOf: (powers: Power[]) => Group[]
  heldGroupsOf: (groups: Group[], role: string) => Group[]
  scopeOf: (power: Power, role: string) => string
  usedScopesOf: (powers: Power[]) => string[]
}

type Item = { key: string; href: string; label: string }
const navigationPath = '../../../inertia/lib/navigation.ts'
const navigation = (await import(navigationPath)) as {
  appNavFor: (role: string, menus: Record<string, string[]>) => Item[]
  isActive: (item: Item, url: string) => boolean
  crumbsFor: (
    items: Item[],
    url: string,
    title: string,
    translate: (key: string) => string
  ) => { label: string; href?: string }[]
}

const power = (key: string, available: boolean, cells: Record<string, string>): Power => ({
  key,
  group: key.split('.')[0],
  scopes: [],
  locked: false,
  available,
  cells: Object.entries(cells).map(([role, scope]) => ({ role, scope, editable: false })),
})

const POWERS = [
  power('attendance.log', false, { teacher: 'none', guru_piket: 'today', principal: 'all' }),
  power('accounts.manage', true, { teacher: 'none', guru_piket: 'none', principal: 'yes' }),
  power('accounts.matrix_propose', false, { teacher: 'none', principal: 'none' }),
]

test.group('Atur peran (RS-92 part b1)', () => {
  test('a role that is held can be removed, also while its switch is off', ({ assert }) => {
    const on = { role: 'guru_piket', available: true }
    const off = { role: 'guru_bk', available: false }
    assert.equal(roles.roleActionOf(on, [on]), 'remove')
    assert.equal(roles.roleActionOf(off, [off]), 'remove')
  })

  test('a role that is not held is given only while its switch is on', ({ assert }) => {
    const other = [{ role: 'wakil_kepala', available: true }]
    assert.equal(roles.roleActionOf({ role: 'guru_piket', available: true }, other), 'give')
    assert.equal(roles.roleActionOf({ role: 'guru_bk', available: false }, other), 'none')
  })

  test('the removal URL uses the kebab-case role name', ({ assert }) => {
    assert.equal(roles.removeRolePath('/guru/a/peran', 'guru_bk'), '/guru/a/peran/guru-bk/cabut')
    assert.equal(
      roles.removeRolePath('/sekolah/1/anggota/a/peran', 'wakil_kepala'),
      '/sekolah/1/anggota/a/peran/wakil-kepala/cabut'
    )
  })
})

test.group('Perubahan peran dan kata sandi (RS-92 part b)', () => {
  test('every unread change shows; read ones fold after the first few', ({ assert }) => {
    const unread = Array.from({ length: 12 }, (_, id) => ({ id, seen: false }))
    const read = Array.from({ length: 9 }, (_, id) => ({ id: 100 + id, seen: true }))
    const all = [...unread, ...read]
    assert.lengthOf(roles.shownChanges(all, false), 12 + roles.READ_CHANGES_SHOWN)
    assert.isTrue(unread.every((change) => roles.shownChanges(all, false).includes(change)))
    assert.deepEqual(roles.shownChanges(all, true), all)
    assert.lengthOf(roles.shownChanges(unread, false), 12)
  })

  test('marking read sends only the unread rows on screen, at most the limit', ({ assert }) => {
    const rows = (count: number, seen: boolean) =>
      Array.from({ length: count }, (_, id) => ({
        publicId: `${seen ? 'read' : 'new'}-${id}`,
        seen,
      }))
    assert.deepEqual(roles.unreadIdsOf([...rows(2, false), ...rows(9, true)]), ['new-0', 'new-1'])
    assert.deepEqual(roles.unreadIdsOf(rows(3, true)), [])
    assert.lengthOf(
      roles.unreadIdsOf(rows(roles.ROLE_CHANGES_LIMIT + 1, false)),
      roles.ROLE_CHANGES_LIMIT
    )
  })
})

test.group('Peran sekolah matrix (RS-92 part b1)', () => {
  test('the page belongs to Pengaturan sekolah in the menu and the breadcrumb', ({ assert }) => {
    const items = navigation.appNavFor('operator', {
      operator: ['teachers', 'setting_log', 'school_settings'],
    })
    const active = (url: string) =>
      items.filter((item) => navigation.isActive(item, url)).map(({ key }) => key)
    assert.deepEqual(active('/peran-sekolah'), ['school_settings'])
    assert.deepEqual(active('/pengaturan-sekolah/kop'), ['school_settings'])
    assert.deepEqual(active('/log-pengaturan'), ['setting_log'])
    assert.deepEqual(active('/peran-sekolah-lain'), [])
    assert.deepEqual(
      navigation.crumbsFor(items, '/peran-sekolah', 'Peran sekolah', (key) => key),
      [
        { label: 'nav.sections.school' },
        { label: 'nav.school_settings', href: '/pengaturan-sekolah' },
        { label: 'Peran sekolah' },
      ]
    )
  })

  test('powers group in the server order; a group is unavailable only as a whole', ({ assert }) => {
    const groups = roles.powerGroupsOf(POWERS)
    assert.deepEqual(
      groups.map(({ group, unavailable, powers }) => [group, unavailable, powers.length]),
      [
        ['attendance', true, 1],
        ['accounts', false, 2],
      ]
    )
  })

  test('a role shows only the powers it holds, without empty groups', ({ assert }) => {
    const groups = roles.powerGroupsOf(POWERS)
    const keys = (role: string) =>
      roles.heldGroupsOf(groups, role).flatMap(({ powers }) => powers.map(({ key }) => key))
    assert.deepEqual(keys('teacher'), [])
    assert.deepEqual(keys('guru_piket'), ['attendance.log'])
    assert.deepEqual(keys('principal'), ['attendance.log', 'accounts.manage'])
  })

  test('a missing cell reads as no access; the legend lists only used scopes', ({ assert }) => {
    assert.equal(roles.scopeOf(POWERS[2], 'guru_piket'), 'none')
    assert.deepEqual(roles.usedScopesOf(POWERS), ['yes', 'today', 'all'])
    const counselling = power('counselling.records', true, {
      guru_bk: 'handled_pupils',
      principal: 'all_any_date',
    })
    assert.deepEqual(roles.usedScopesOf([counselling]), ['handled_pupils', 'all_any_date'])
  })

  test('the legend can list every scope of the catalogue', ({ assert }) => {
    const every = SCOPES.map((scope) => power(`attendance.${scope}`, true, { teacher: scope }))
    assert.sameMembers(
      roles.usedScopesOf(every),
      SCOPES.filter((scope) => scope !== 'none')
    )
  })
})
