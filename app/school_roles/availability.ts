import { compareSchoolYears } from '../curriculum/school_year.js'
import {
  defaultProfilesDirectory,
  LevelProfileError,
  loadLevelProfiles,
  type LevelProfile,
} from '../curriculum/policy/level_profiles.js'
import { currentSchoolYear } from '../layers/school_years.js'
import type { AddedRole } from '#models/school_membership'
import { ADDED_ROLES } from './roles.js'

/**
 * The default availability of the added roles per level (D-690, design
 * §3.5): each Profil Jenjang version lists the three added roles with
 * `available`; SMP and MTs turn all on, SD and MI only Guru piket. The
 * profile default is the code default of the role's switch
 * (`features.role_<role>`) for a school of that level; a level, region
 * or school target overrides it (`evaluate.ts`).
 *
 * The profiles are read from disk once per process and school year
 * (they change only with a deploy).
 */

export type RoleAvailability = Record<AddedRole, boolean>

/** Level code → availability per added role, for one school year. */
export type ProfileRoleDefaults = Map<string, RoleAvailability>

let cache: { schoolYear: string; value: Promise<ProfileRoleDefaults> } | null = null

/** The version of a profile in force in `schoolYear` (else the earliest, as the resolver). */
function versionFor(profile: LevelProfile, schoolYear: string) {
  const sorted = [...profile.versions].sort((a, b) =>
    compareSchoolYears(a.applies_from_school_year, b.applies_from_school_year)
  )
  const started = sorted.filter(
    (version) => compareSchoolYears(version.applies_from_school_year, schoolYear) <= 0
  )
  return started.at(-1) ?? sorted[0]
}

/**
 * The roles a profile version lists, checked: every entry names an
 * added role once with a boolean; a role the version leaves out is not
 * available. Throws LevelProfileError on a bad list.
 */
export function roleAvailabilityOf(version: { code: string; school_roles?: unknown }) {
  const out = Object.fromEntries(ADDED_ROLES.map((role) => [role, false])) as RoleAvailability
  const list = version.school_roles
  if (list === undefined) return out
  if (!Array.isArray(list)) {
    throw new LevelProfileError(`${version.code}: "school_roles" must be a list`)
  }
  const seen = new Set<string>()
  for (const entry of list as { role?: unknown; available?: unknown }[]) {
    const role = typeof entry?.role === 'string' ? entry.role : ''
    if (!(ADDED_ROLES as readonly string[]).includes(role) || seen.has(role)) {
      throw new LevelProfileError(
        `${version.code}: "school_roles" names an unknown or repeated role`
      )
    }
    if (typeof entry.available !== 'boolean') {
      throw new LevelProfileError(
        `${version.code}: "school_roles.${role}.available" must be true or false`
      )
    }
    seen.add(role)
    out[role as AddedRole] = entry.available
  }
  return out
}

/** Reads the defaults of every level for `schoolYear` from `directory`. */
export async function readProfileRoleDefaults(
  schoolYear: string,
  directory = defaultProfilesDirectory()
): Promise<ProfileRoleDefaults> {
  const profiles = await loadLevelProfiles(directory)
  const out: ProfileRoleDefaults = new Map()
  for (const [level, profile] of profiles) {
    out.set(level, roleAvailabilityOf(versionFor(profile, schoolYear)))
  }
  return out
}

/** The defaults for the current school year, cached per process. */
export function profileRoleDefaults(
  schoolYear = currentSchoolYear()
): Promise<ProfileRoleDefaults> {
  if (cache?.schoolYear !== schoolYear) {
    const value = readProfileRoleDefaults(schoolYear)
    // A failed read is not kept, so the next call tries again.
    value.catch(() => {
      if (cache?.value === value) cache = null
    })
    cache = { schoolYear, value }
  }
  return cache.value
}

/** Per level, the profile default of one added role (the switch's `levelDefaults`). */
export async function levelDefaultsOf(role: AddedRole): Promise<Record<string, boolean>> {
  const defaults = await profileRoleDefaults()
  return Object.fromEntries([...defaults].map(([level, roles]) => [level, roles[role]]))
}
