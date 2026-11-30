import { DateTime } from 'luxon'
import hash from '@adonisjs/core/services/hash'
import db from '@adonisjs/lucid/services/db'
import { withOwnerConnection } from '#tenancy/owner_connection'
import { OWNER_CONNECTION } from '#tenancy/database_roles'
import type { DemoAccount, SeedContext } from './context.js'
import { loadReference } from './reference.js'
import { seedSchools, seedPeople } from './schools.js'
import { seedTimetables } from './timetable.js'
import { seedStaff } from './staff.js'
import { seedLayerProposals, seedSchoolCalendars } from './calendar_layers.js'
import { seedAi, seedExams } from './exams_ai.js'
import { seedConsoleContent } from './console.js'
import { SCALES, type ScaleName } from './scales.js'

/**
 * Synthetic staging data (D-497, RS-31): fills an EMPTY database with
 * invented schools, people and records across every feature, so the
 * owner never needs real data on staging. Fresh only: it refuses a
 * database that already has schools (reset = `pnpm db:reset` locally,
 * a new database on staging; docs/server/data-contoh-staging.md).
 *
 * Deterministic: the same seed and scale give the same schools,
 * names, counts and states; dates are relative to the moment it runs
 * (so overdue items and trials stay meaningful). The caller checks
 * the environment first (guard.ts); this module never runs on its own.
 *
 * Extension point for later tables (for example RS-32's early-access
 * applicants): add a step module that takes the SeedContext and call
 * it in STEPS below; it gets the schools, people and staff made before
 * it and reports its counts with addCount.
 */

export interface StagingSeedOptions {
  scale: ScaleName
  seed: number
  password: string
  /** Skips the reference import when the database already holds it (tests). */
  skipReference?: boolean
  log?: (message: string) => void
}

export interface StagingSeedResult {
  counts: [string, number][]
  demo: DemoAccount[]
  timings: [string, number][]
  totalMs: number
}

export class StagingDatabaseNotEmptyException extends Error {
  constructor(schools: number) {
    super(
      `The database already has ${schools} school(s). staging:seed fills an empty database only: reset it first (pnpm db:reset locally; on staging see docs/server/data-contoh-staging.md).`
    )
  }
}

const STEPS: [string, (ctx: SeedContext) => Promise<void>][] = [
  ['schools', seedSchools],
  ['people and school years', seedPeople],
  ['timetables', seedTimetables],
  ['staff', seedStaff],
  ['school calendars', seedSchoolCalendars],
  ['layer proposals', seedLayerProposals],
  ['exams', seedExams],
  ['AI keys and generations', seedAi],
  ['console content', seedConsoleContent],
  // RS-32 early-access applicants: add their step here once the tables exist.
]

export async function seedStaging(options: StagingSeedOptions): Promise<StagingSeedResult> {
  return withOwnerConnection(async () => {
    const owner = db.connection(OWNER_CONNECTION)
    const existing = Number(
      ((await owner.from('schools').count('* as count').first()) as { count: string }).count
    )
    if (existing > 0) throw new StagingDatabaseNotEmptyException(existing)

    const now = DateTime.now().setZone('Asia/Jakarta')
    const startYear = now.month >= 7 ? now.year : now.year - 1
    const ctx: SeedContext = {
      seed: options.seed,
      scale: SCALES[options.scale],
      now,
      owner,
      password: options.password,
      passwordHash: await hash.make(options.password),
      schoolYears: [startYear - 2, startYear - 1, startYear].map((year) => ({
        name: `${year}/${year + 1}`,
        startYear: year,
        current: year === startYear,
      })),
      schools: [],
      staff: new Map(),
      demo: [],
      counts: new Map(),
      log: options.log ?? (() => {}),
    }

    const timings: [string, number][] = []
    const started = Date.now()
    if (!options.skipReference) {
      const begin = Date.now()
      await loadReference(ctx)
      timings.push(['reference data', Date.now() - begin])
    }
    for (const [name, step] of STEPS) {
      const begin = Date.now()
      await step(ctx)
      timings.push([name, Date.now() - begin])
    }
    return {
      counts: [...ctx.counts.entries()],
      demo: ctx.demo,
      timings,
      totalMs: Date.now() - started,
    }
  })
}
