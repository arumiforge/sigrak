import { test } from '@japa/runner'
import {
  evaluateFeature,
  NO_SUBJECT,
  type Subject,
  type TargetRow,
} from '#configuration/features/evaluate'
import { FEATURE_ENTRIES } from '#configuration/features/entries'
import {
  LevelProfileError,
  loadLevelProfiles,
} from '../../../app/curriculum/policy/level_profiles.js'
import {
  readProfileRoleDefaults,
  roleAvailabilityOf,
} from '../../../app/school_roles/availability.js'
import {
  ADDED_ROLES,
  roleOfSlug,
  roleSlug,
  roleSwitchKey,
} from '../../../app/school_roles/roles.js'

/**
 * Availability of the added school roles per level (RS-92 part b1;
 * D-690; design §3.5): every Profil Jenjang lists the three added roles
 * (SMP and MTs all on, SD and MI Guru piket only), each role has a
 * switch whose code default for a school is its level's profile value,
 * and a level, region or school target overrides it.
 */

const SCHOOL_YEAR = '2026/2027'

function row(kind: TargetRow['kind'], ref: string | null, state: 'on' | 'off', locked = false) {
  return { kind, ref, state, percent: null, locked } satisfies TargetRow
}

function school(levels: string[]): Subject {
  return {
    ...NO_SUBJECT,
    schoolId: 7,
    levels,
    regions: { province: 1, regency: 2, district: 3 },
  }
}

const BK_DEFAULTS = { sd: false, mi: false, smp: true, mts: true }

function bk(targets: TargetRow[], subject: Subject) {
  return evaluateFeature(
    {
      key: 'features.role_guru_bk',
      defaultValue: false,
      addOn: null,
      targets,
      levelDefaults: BK_DEFAULTS,
    },
    subject
  ).enabled
}

test.group('School roles | Profil Jenjang role lists (D-690)', () => {
  test('every profile version lists exactly the added roles, once each', async ({ assert }) => {
    const profiles = await loadLevelProfiles()
    for (const level of ['sd', 'mi', 'smp', 'mts']) {
      const profile = profiles.get(level)!
      for (const version of profile.versions) {
        const listed = (version.school_roles ?? []).map((entry) => entry.role)
        assert.sameMembers(listed, [...ADDED_ROLES], `${level} ${version.code}`)
        assert.lengthOf(listed, ADDED_ROLES.length)
      }
    }
  })

  test('SMP and MTs turn all three on; SD and MI only Guru piket', async ({ assert }) => {
    const defaults = await readProfileRoleDefaults(SCHOOL_YEAR)
    for (const level of ['smp', 'mts']) {
      assert.deepEqual(defaults.get(level), { guru_piket: true, wakil_kepala: true, guru_bk: true })
    }
    for (const level of ['sd', 'mi']) {
      assert.deepEqual(defaults.get(level), {
        guru_piket: true,
        wakil_kepala: false,
        guru_bk: false,
      })
    }
  })

  test('a bad role list is refused', ({ assert }) => {
    assert.throws(
      () => roleAvailabilityOf({ code: 'X', school_roles: [{ role: 'kepala', available: true }] }),
      LevelProfileError as never
    )
    assert.throws(
      () =>
        roleAvailabilityOf({
          code: 'X',
          school_roles: [
            { role: 'guru_bk', available: true },
            { role: 'guru_bk', available: false },
          ],
        }),
      LevelProfileError as never
    )
    assert.throws(
      () => roleAvailabilityOf({ code: 'X', school_roles: [{ role: 'guru_bk', available: 'ya' }] }),
      LevelProfileError as never
    )
    assert.deepEqual(roleAvailabilityOf({ code: 'X' }), {
      guru_piket: false,
      wakil_kepala: false,
      guru_bk: false,
    })
  })
})

test.group('School roles | availability switches (D-690, D-559)', () => {
  test('each added role has a switch with level, region and school targets', ({ assert }) => {
    for (const role of ADDED_ROLES) {
      const entry = FEATURE_ENTRIES.find((candidate) => candidate.key === roleSwitchKey(role))
      assert.exists(entry, role)
      assert.equal(entry!.profileRole, role)
      assert.sameMembers([...entry!.targets], ['global', 'level', 'region', 'school'])
      assert.equal(roleOfSlug(roleSlug(role)), role)
    }
    assert.isNull(roleOfSlug('kepala'))
  })

  test('the profile gives the default per level; without a level the code default', ({
    assert,
  }) => {
    assert.isFalse(bk([], school(['sd'])))
    assert.isFalse(bk([], school(['mi'])))
    assert.isTrue(bk([], school(['smp'])))
    assert.isTrue(bk([], school(['mts'])))
    // Several levels: on when any is on (D-576).
    assert.isTrue(bk([], school(['sd', 'smp'])))
    // An unknown level or none: the entry's own default.
    assert.isFalse(bk([], school(['sdlb'])))
    assert.isFalse(bk([], NO_SUBJECT))
  })

  test('a school, region or level target overrides the profile; a Global off wins', ({
    assert,
  }) => {
    const sd = school(['sd'])
    assert.isTrue(bk([row('school', '7', 'on')], sd))
    assert.isTrue(bk([row('region', '2', 'on')], sd))
    assert.isTrue(bk([row('level', 'sd', 'on')], sd))
    assert.isFalse(bk([row('school', '7', 'off')], school(['smp'])))
    assert.isFalse(bk([row('level', 'smp', 'off')], school(['smp'])))
    assert.isFalse(bk([row('global', null, 'off'), row('school', '7', 'on')], sd))
    assert.isFalse(bk([row('region', '1', 'off', true), row('school', '7', 'on')], sd))
  })
})
