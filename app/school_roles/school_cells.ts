import db from '@adonisjs/lucid/services/db'
import { SchoolContext } from '#tenancy/school_context'
import { tenantTransaction } from '#tenancy/tenant_transaction'

/**
 * A school's stored matrix cells in memory (RS-92 part b2; D-690; design
 * §3.6), one entry per school.
 *
 * Before a request uses them, `of()` reads the school's stamp
 * `powers:school:<id>` of `config_stamps` (bumped by a trigger on every
 * write to `school_role_powers`) and reads the rows again only when the
 * stamp moved, so a change applies on the next request in every process.
 * The rows are read in that school's own tenant transaction.
 *
 * The cells are kept as stored: `scopeOf` (powers.ts) decides which of
 * them count. A row for a locked cell, or with a scope the catalogue
 * dropped, reads as the code default. That can widen a right: a cell the
 * school had narrowed falls back to a wider default. So removing a scope
 * from a power needs a data migration for its stored rows in the same
 * change. A failed read is not hidden: the request fails instead of
 * answering from an old or empty matrix.
 */

/** The stored scope per `<role>:<power>` of one school. */
export type SchoolCells = ReadonlyMap<string, string>

/** The key of a cell, also its subject key in the change flow. */
export function cellKey(role: string, power: string) {
  return `${role}:${power}`
}

/** The stamp of a school's cells in `config_stamps`. */
export function schoolPowersStamp(schoolId: number) {
  return `powers:school:${schoolId}`
}

/** How many schools stay in memory; the least recently used one leaves first. */
export const MAX_SCHOOLS = 500

class SchoolCellsCache {
  #entries = new Map<number, { stamp: string; cells: SchoolCells }>()

  /** The stored cells of `schoolId`, for a request of one of its members. */
  async of(schoolId: number, userId: number): Promise<SchoolCells> {
    // The stamp first: rows written after it are read again on the next check.
    const stamp = await this.#stampOf(schoolId)
    const known = this.#entries.get(schoolId)
    if (known?.stamp === stamp) {
      // Most recently used last.
      this.#entries.delete(schoolId)
      this.#entries.set(schoolId, known)
      return known.cells
    }
    // An open transaction may hold uncommitted cells: read them, never keep them.
    const keep = !SchoolContext.current()?.trx
    const cells = await tenantTransaction(
      async (trx) => {
        const rows = (await trx
          .from('school_role_powers')
          .where('school_id', schoolId)
          .select('role', 'power', 'scope')) as { role: string; power: string; scope: string }[]
        return new Map(rows.map((row) => [cellKey(row.role, row.power), row.scope]))
      },
      { schoolId, userId }
    )
    if (keep) {
      this.#entries.delete(schoolId)
      this.#entries.set(schoolId, { stamp, cells })
      if (this.#entries.size > MAX_SCHOOLS) {
        this.#entries.delete(this.#entries.keys().next().value!)
      }
    }
    return cells
  }

  /** Forgets one school, or every school, so the next check reads the rows again. */
  forget(schoolId?: number) {
    if (schoolId === undefined) this.#entries.clear()
    else this.#entries.delete(schoolId)
  }

  /** Tests: how many schools are in memory. */
  get size() {
    return this.#entries.size
  }

  async #stampOf(schoolId: number) {
    // config_stamps is readable by the app login; the stamp holds no school data.
    const row = (await db
      .from('config_stamps')
      .where('scope_key', schoolPowersStamp(schoolId))
      .select('stamp')
      .first()) as { stamp: string | number } | undefined
    return row ? String(row.stamp) : '0'
  }
}

export const schoolCells = new SchoolCellsCache()
