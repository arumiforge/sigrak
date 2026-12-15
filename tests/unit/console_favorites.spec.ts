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

  test('a value of the six old groups reads as the new default as a whole (D-587)', ({
    assert,
  }) => {
    const resolved = resolveSetting(SECTIONS, [
      { level: 'global', value: OLD_SECTIONS, locked: false, scopeId: null },
    ])
    assert.deepEqual(resolved.value, defaultOf(SECTIONS))
    assert.isTrue(isValidValue(SECTIONS.type, resolved.value))
    // Even matching groups take the default, not their stored order.
    assert.notDeepEqual((resolved.value as Record<string, string[]>).schools, OLD_SECTIONS.schools)
    // The default is copied, never shared.
    const upgraded = upgradeConsoleSections(OLD_SECTIONS) as Record<string, string[]>
    upgraded.team.push('schools')
    assert.notInclude(CONSOLE_SECTION_DEFAULTS.team, 'schools')
  })

  test('any unknown group means the old shape; a broken value is still skipped', ({ assert }) => {
    const upgraded = upgradeConsoleSections({
      ...CONSOLE_SECTION_DEFAULTS,
      team: ['staff'],
      reports: ['users'],
    })
    assert.deepEqual(upgraded, defaultOf(SECTIONS))

    for (const broken of ['menu', ['schools'], null, { schools: ['schools', 'gone_page'] }]) {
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
