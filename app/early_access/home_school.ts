import db from '@adonisjs/lucid/services/db'
import type { QueryClientContract, TransactionClientContract } from '@adonisjs/lucid/types/database'
import { DateTime } from 'luxon'
import Region from '#models/region'
import type { SchoolLevel } from '#models/school'
import type { HomeSchoolSource } from '#models/teacher_home_school'
import { SchoolDirectory } from '#regions/school_directory'
import { offeredLevels } from '#levels/level_service'
import {
  LevelNotOfferedError,
  SchoolLevelMissingError,
  UnknownRegionError,
} from '#early_access/errors'

/**
 * The school of an application or invitation (D-502), resolved the same
 * way for schools and individual teachers: the NPSN is looked up in
 * the school directory; a known school brings its name, level,
 * kabupaten/kota and kecamatan; an unknown NPSN needs the name, level
 * and kabupaten/kota typed in (UnknownRegionError without a known
 * kabupaten/kota). The region always comes from the school. A
 * directory school of a level SIGRAK does not offer yet (SMP/MTs before
 * the joint launch) is refused with LevelNotOfferedError (D-520, D-618).
 *
 * For an individual teacher the school is kept as their home school
 * (`teacher_home_schools`): it gives them an area for Penjualan
 * (approval, free month, trial; app/staff/access.ts) and community
 * links.
 *
 * TODO(B-01, D-500): unclaimed school workspaces. Teachers whose home
 * school NPSN has no SIGRAK school yet join that school's unclaimed
 * workspace; B-01 reads `teacher_home_schools` by NPSN and adds its
 * own link to the workspace. Nothing here builds workspaces yet.
 */
export type SchoolChoice = {
  npsn: string
  schoolName: string
  level: SchoolLevel | null
  regionId: number
  districtId: number | null
  fromDirectory: boolean
}

export type SchoolChoiceInput = {
  npsn: string
  schoolName: string | null
  level: SchoolLevel | null
  regionId: number | null
}

async function regency(regionId: number | null) {
  if (regionId === null) return null
  const region = await Region.find(regionId)
  return region && region.level === 'regency' && region.status === 'active' ? region : null
}

/** Whether early access takes a school of this level (offered levels only, D-618). */
export function isOffered(level: SchoolLevel | null) {
  return level !== null && offeredLevels().includes(level)
}

/** The level of a school being provisioned; a school without one is refused (D-618). */
export function requireLevel(level: SchoolLevel | null): SchoolLevel {
  if (level === null) throw new SchoolLevelMissingError()
  return level
}

/** The school behind an NPSN (directory first, else what was typed). */
export async function resolveSchool(input: SchoolChoiceInput): Promise<SchoolChoice> {
  const entry = await SchoolDirectory.find(input.npsn)
  if (entry && !isOffered(entry.level)) throw new LevelNotOfferedError()
  if (entry && entry.regionId !== null) {
    return {
      npsn: entry.npsn,
      schoolName: entry.name,
      level: entry.level,
      regionId: entry.regionId,
      districtId: entry.districtId,
      fromDirectory: true,
    }
  }
  const region = await regency(input.regionId)
  if (!region) throw new UnknownRegionError()
  return {
    npsn: input.npsn,
    schoolName: (input.schoolName ?? '').trim(),
    level: input.level,
    regionId: region.id,
    districtId: null,
    fromDirectory: false,
  }
}

/** Keeps (or replaces) a teacher's home school, in the caller's transaction. */
export async function saveHomeSchool(
  trx: TransactionClientContract,
  userId: number,
  school: SchoolChoice,
  source: HomeSchoolSource
) {
  const now = DateTime.now().toJSDate()
  await trx
    .table('teacher_home_schools')
    .insert({
      user_id: userId,
      npsn: school.npsn,
      school_name: school.schoolName,
      level: school.level,
      region_id: school.regionId,
      district_id: school.districtId,
      from_directory: school.fromDirectory,
      source,
      created_at: now,
      updated_at: now,
    })
    .onConflict('user_id')
    .merge([
      'npsn',
      'school_name',
      'level',
      'region_id',
      'district_id',
      'from_directory',
      'source',
      'updated_at',
    ])
}

/** A teacher's home school as stored, or null. */
export async function homeSchoolOf(userId: number, client: QueryClientContract = db.connection()) {
  const row = (await client
    .from('teacher_home_schools')
    .where('user_id', userId)
    .select('npsn', 'school_name', 'level', 'region_id', 'district_id')
    .first()) as {
    npsn: string
    school_name: string
    level: SchoolLevel | null
    region_id: number | null
    district_id: number | null
  } | null
  if (!row) return null
  return {
    npsn: row.npsn,
    schoolName: row.school_name,
    level: row.level,
    regionId: row.region_id === null ? null : Number(row.region_id),
    districtId: row.district_id === null ? null : Number(row.district_id),
  }
}
