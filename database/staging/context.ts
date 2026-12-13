import type { DateTime } from 'luxon'
import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import { Dice } from './random.js'
import type { Scale } from './scales.js'

/**
 * Shared state of one staging seed run (RS-31): the owner connection
 * (row-level security does not apply to the owner, D-489), the scale,
 * the run's fixed seed, the one password hash every synthetic account
 * shares, and what earlier steps made for later ones.
 */

export type SchoolState = 'full' | 'partial' | 'empty'
export type SchoolRole = 'principal' | 'operator' | 'teacher'

export interface SeededMember {
  userId: number
  membershipId: number
  role: SchoolRole
  name: string
  email: string
}

export interface SeededSchool {
  id: number
  name: string
  level: 'sd' | 'mi'
  state: SchoolState
  regencyId: number
  regencyCode: string
  districtId: number | null
  provinceId: number
  provinceName: string
  members: SeededMember[]
  /** Teachers (user ids) without a class or subject in the current year. */
  spareTeacherIds: number[]
  /** The school's own trial length, seeded with the console settings; null follows the default. */
  trialDays: number | null
  /** academic_years.id per school-year name. */
  yearIds: Map<string, number>
  /** Class ids of the current school year with their grade and homeroom teacher. */
  currentClasses: { id: number; grade: number; name: string; homeroomId: number | null }[]
}

export interface SeededStaff {
  id: number
  key: string
  name: string
  email: string
  roles: string[]
}

export interface DemoAccount {
  area: 'app' | 'admin' | 'ujian'
  role: string
  scope: string
  login: string
}

export interface SeedContext {
  seed: number
  scale: Scale
  now: DateTime
  owner: QueryClientContract
  password: string
  passwordHash: string
  /** Current school year (`2026/2027`) and the two before it, oldest first. */
  schoolYears: { name: string; startYear: number; current: boolean }[]
  schools: SeededSchool[]
  staff: Map<string, SeededStaff>
  demo: DemoAccount[]
  counts: Map<string, number>
  log: (message: string) => void
}

export function dice(ctx: Pick<SeedContext, 'seed'>, stream: string) {
  return new Dice(ctx.seed, stream)
}

export function addCount(ctx: SeedContext, area: string, count: number) {
  ctx.counts.set(area, (ctx.counts.get(area) ?? 0) + count)
}

const CHUNK = 1000

/**
 * Inserts `rows` in chunks of 1,000 and returns the `id` of each row in
 * order (Postgres returns multi-row inserts in VALUES order).
 */
export async function insertRows(
  client: QueryClientContract,
  table: string,
  rows: Record<string, unknown>[]
): Promise<number[]> {
  const ids: number[] = []
  for (let start = 0; start < rows.length; start += CHUNK) {
    const chunk = rows.slice(start, start + CHUNK)
    const result = (await client.insertQuery().table(table).multiInsert(chunk).returning('id')) as {
      id: number | string
    }[]
    for (const row of result) ids.push(Number(row.id))
  }
  return ids
}

/** insertRows, returning how many rows were written. */
export async function insertCount(
  client: QueryClientContract,
  table: string,
  rows: Record<string, unknown>[]
) {
  const ids = await insertRows(client, table, rows)
  return ids.length
}

/** Inserts `rows` in chunks without reading anything back (tables without an id). */
export async function insertPlain(
  client: QueryClientContract,
  table: string,
  rows: Record<string, unknown>[]
) {
  for (let start = 0; start < rows.length; start += CHUNK) {
    await client
      .insertQuery()
      .table(table)
      .multiInsert(rows.slice(start, start + CHUNK))
  }
}
