import { test } from '@japa/runner'
import { registry } from '#configuration/registry'
import { resolveSetting } from '#configuration/resolve'
import { defaultOf, isValidValue, type SettingValue } from '#configuration/types'
import {
  CONSOLE_FAVORITE_ITEMS,
  CONSOLE_NAV_ITEMS,
  CONSOLE_NAV_SECTIONS,
  CONSOLE_SECTION_DEFAULTS,
  upgradeConsoleSections,
} from '#configuration/registry/appearance'
import {
  CONSOLE_FAVORITES_LIMIT,
  CONSOLE_ITEM_ABILITIES,
  cleanFavorites,
} from '#configuration/shared/console_favorites'
import { STAFF_ABILITIES } from '#staff/abilities'

type NavItem = { key: string; ability?: string | readonly string[] }

/** inertia/ is its own TypeScript project; load the menu at run time (as shell_navigation.spec.ts). */
const modulePath = '../../inertia/lib/navigation.ts'
const navigation = (await import(modulePath)) as {
  consoleNav: (
    abilities?: readonly string[],
    sections?: Record<string, string[]>,
    features?: Record<string, boolean>
  ) => NavItem[]
}

const SECTIONS = registry.get('nav.console.sections')

/** The six groups of R2-09 as they were stored before D-569. */
const OLD_SECTIONS = {
  schools: ['users', 'schools', 'early_access', 'directory', 'region_changes', 'area_proposals'],
  content: ['announcements', 'events', 'stories', 'legal'],
  support: ['help_requests', 'contact_messages', 'support_sessions', 'problems', 'forum'],
  curriculum: ['curriculum', 'good_practices'],
  system: ['settings', 'approvals', 'integrations', 'system_health'],
  team: ['staff', 'activity_log', 'access'],
}

test.group('Console groups (D-565, D-569)', () => {
  test('the default lists the groups in order and every grouped item once', ({ assert }) => {
    const value = defaultOf(SECTIONS) as Record<string, string[]>
    assert.deepEqual(Object.keys(value), [...CONSOLE_NAV_SECTIONS])
    assert.deepEqual(
      [...CONSOLE_NAV_SECTIONS],
      ['schools', 'content', 'support', 'business', 'settings', 'team', 'system']
    )
    const listed = Object.values(value).flat()
    assert.equal(new Set(listed).size, listed.length)
    // Persetujuan is the top item, never in a group; every other item has a home.
    assert.notInclude(listed, 'approvals')
    assert.sameMembers(listed, [...CONSOLE_FAVORITE_ITEMS])
    assert.deepEqual(value.business, [])
    assert.deepEqual(value.settings.slice(0, 4), [
      'settings',
      'integrations',
      'ai_models',
      'community_links',
    ])
    assert.includeMembers(value.schools, ['ip_allowlist'])
    assert.includeMembers(value.content, ['curriculum', 'good_practices'])
  })

  test('a value with the current groups reads as stored, hidden items stay hidden', ({
    assert,
  }) => {
    const stored = { ...CONSOLE_SECTION_DEFAULTS, team: ['staff'] }
    assert.strictEqual(upgradeConsoleSections(stored), stored)
    const resolved = resolveSetting(SECTIONS, [
      { level: 'global', value: stored, locked: false, scopeId: null },
    ])
    assert.deepEqual((resolved.value as Record<string, string[]>).team, ['staff'])
    assert.deepEqual(resolved.source, { kind: 'value', level: 'global', scopeId: null })
  })

  test('a value of the six old groups still loads without losing an item', ({ assert }) => {
    const resolved = resolveSetting(SECTIONS, [
      { level: 'global', value: OLD_SECTIONS, locked: false, scopeId: null },
    ])
    assert.deepEqual(resolved.source, { kind: 'value', level: 'global', scopeId: null })
    const value = resolved.value as Record<string, string[]>
    assert.deepEqual(Object.keys(value), [...CONSOLE_NAV_SECTIONS])
    // Known groups keep their stored order; the default group's other items follow.
    assert.deepEqual(value.schools.slice(0, 6), OLD_SECTIONS.schools)
    assert.includeMembers(value.schools, ['calendar', 'ip_allowlist'])
    // The skipped `curriculum` group's items go to their default group.
    assert.deepEqual(value.content, [
      'announcements',
      'events',
      'stories',
      'legal',
      'curriculum',
      'good_practices',
    ])
    // `system` keeps what it listed; the rest of the settings pages land in Pengaturan.
    assert.deepEqual(value.system, [
      'settings',
      'approvals',
      'integrations',
      'system_health',
      'map_trial',
    ])
    assert.notInclude(value.settings, 'settings')
    assert.include(value.settings, 'features')
    for (const item of CONSOLE_FAVORITE_ITEMS) {
      assert.isTrue(
        Object.values(value).some((items) => items.includes(item)),
        item
      )
    }
    assert.isTrue(isValidValue(SECTIONS.type, value))
  })

  test('unknown items and groups are skipped; a broken value is still skipped', ({ assert }) => {
    const upgraded = upgradeConsoleSections({
      schools: ['schools', 'gone_page', 7] as unknown as SettingValue[],
      reports: ['users'],
    }) as Record<string, string[]>
    assert.equal(upgraded.schools[0], 'schools')
    assert.notInclude(upgraded.schools, 'gone_page')
    assert.include(upgraded.schools, 'users')
    assert.notProperty(upgraded, 'reports')

    for (const broken of ['menu', ['schools'], null]) {
      const resolved = resolveSetting(SECTIONS, [
        { level: 'global', value: broken as SettingValue, locked: false, scopeId: null },
      ])
      assert.deepEqual(resolved.source, { kind: 'default' })
    }
  })
})

test.group('Console favourites (D-569)', () => {
  test('the setting is a per-person list of grouped items, empty by default', ({ assert }) => {
    const entry = registry.get('display.console_favorites')
    assert.deepEqual(entry.levels, ['user'])
    assert.deepEqual(entry.changeBy, {})
    assert.deepEqual(defaultOf(entry), [])
    assert.isTrue(isValidValue(entry.type, ['schools', 'features']))
    assert.isFalse(isValidValue(entry.type, ['approvals']))
  })

  test('cleaning keeps order and drops unknown, repeated, top and not-permitted keys', ({
    assert,
  }) => {
    const abilities = ['schools.view', 'settings.view', 'features.view']
    assert.deepEqual(
      cleanFavorites(
        ['features', 'nope', 'schools', 'features', 'approvals', 'staff', 42, null, 'settings'],
        abilities
      ),
      ['features', 'schools', 'settings']
    )
    const all = [...STAFF_ABILITIES]
    const many = cleanFavorites([...CONSOLE_FAVORITE_ITEMS], all)
    assert.lengthOf(many, CONSOLE_FAVORITES_LIMIT)
    assert.deepEqual(many, CONSOLE_FAVORITE_ITEMS.slice(0, CONSOLE_FAVORITES_LIMIT))
  })

  test('the server opens an item with the same abilities as the menu', ({ assert }) => {
    const features = { 'features.map_trial': true, 'features.help_requests': true }
    for (const item of CONSOLE_NAV_ITEMS) {
      if (item === 'approvals') continue
      for (const ability of STAFF_ABILITIES) {
        const shown = navigation
          .consoleNav([ability], { schools: [item] }, features)
          .some((navItem) => navItem.key === item)
        assert.equal(
          CONSOLE_ITEM_ABILITIES[item].includes(ability),
          shown,
          `${item} with ${ability}`
        )
      }
    }
  })
})
