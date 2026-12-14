import logger from '@adonisjs/core/services/logger'
import db from '@adonisjs/lucid/services/db'
import { staffReadTransaction } from '#tenancy/tenant_transaction'
import { isStaffAbility } from './abilities.js'
import { setPowerCells, type PowerCell } from './powers.js'
import { isStaffRole } from './roles.js'

/**
 * The stored Peran matrix in memory (D-578, configuration-model §16).
 *
 * `role_powers` rows override the code matrix of powers.ts. Before a
 * staff request uses the matrix, `check()` reads the one `powers` stamp
 * of `config_stamps` (bumped by a trigger on every insert, update,
 * delete and truncate) and reads the rows again only when the stamp
 * moved, so a change applies on the next request on every process.
 *
 * When the database cannot be read the last loaded matrix stays (the
 * code matrix before any load succeeded) and a warning is logged; the
 * next check tries again.
 *
 * Outside a request (a queue job, a scheduled task, an ace command) no
 * middleware refreshes the matrix: code there that checks staff powers
 * (`staffCan`, `roleHas`, `grantsFor`, `kindsForRole`, ...) must call
 * `powerMatrix.check()` first (D-579), or go through `loadStaffAccess`,
 * which checks before it loads the roles. Today the only such path is
 * `applyScheduledChanges` (app/configuration/changes.ts), which loads
 * every approver and proposer with `loadStaffAccess`.
 */

const STAMP_KEY = 'powers'

type Source = {
  stamp: () => Promise<string>
  cells: () => Promise<PowerCell[]>
}

const databaseSource: Source = {
  async stamp() {
    // config_stamps is readable by the app login; the stamp holds no school data.
    const row = (await db
      .from('config_stamps')
      .where('scope_key', STAMP_KEY)
      .select('stamp')
      .first()) as { stamp: string | number } | undefined
    return row ? String(row.stamp) : '0'
  },
  async cells() {
    const rows = (await staffReadTransaction((trx) =>
      trx.from('role_powers').select('role', 'ability', 'granted')
    )) as { role: string; ability: string; granted: boolean }[]
    return rows.flatMap((row) =>
      isStaffRole(row.role) && row.role !== 'owner' && isStaffAbility(row.ability)
        ? [{ role: row.role, ability: row.ability, granted: row.granted }]
        : []
    )
  },
}

class PowerMatrix {
  #source: Source = databaseSource
  #stamp: string | null = null

  /** Reads the rows again when the `powers` stamp moved since the last load. */
  async check() {
    try {
      const stamp = await this.#source.stamp()
      if (stamp === this.#stamp) return
      setPowerCells(await this.#source.cells())
      this.#stamp = stamp
    } catch (error) {
      logger.warn({ err: error }, 'Power matrix read failed; last matrix kept')
    }
  }

  /** Forgets the loaded stamp so the next check reads the rows again. */
  forget() {
    this.#stamp = null
  }

  /** Reads the rows now (after the change flow applied role powers). */
  async reload() {
    this.forget()
    await this.check()
  }

  /** Tests: read from another source (null puts the database back). */
  useSource(source: Source | null) {
    this.#source = source ?? databaseSource
    this.#stamp = null
  }

  /** Tests: back to the code matrix and no loaded stamp. */
  reset() {
    setPowerCells([])
    this.#source = databaseSource
    this.#stamp = null
  }
}

export const powerMatrix = new PowerMatrix()
