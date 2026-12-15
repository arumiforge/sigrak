import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Admin no longer holds `access.manage` (RS-104, D-578, D-579): only
 * Pemilik edits the power matrix, and Pemilik's powers live in code,
 * never in `role_powers`.
 *
 * The seed of 1765700000001 stored the Admin cell as granted, and a
 * stored row wins over `POWERS` in code (D-578), so changing code alone
 * would leave Admin holding the power; this forward migration changes
 * the stored cell (D-579).
 *
 * - Up: the Admin `access.manage` row turns to not granted (the table
 *   keeps one row per cell, so the row stays with `granted = false`
 *   rather than being deleted). Only a row still granted and never
 *   written by a change request (`change_request_id IS NULL`, the seed
 *   state) changes, so a grant Pemilik approved through the change flow
 *   on purpose stays. The changed row's `version` rises by one so a change drafted against the old cell
 *   meets a conflict, and `updated_at` moves. No request and no staff
 *   member made the change, so `change_request_id` and
 *   `updated_by_staff_id` become null. No row (an emptied table) means
 *   the code value, which no longer grants it either.
 * - Down: the same row turns back to granted, with the same version
 *   rule, whatever its `change_request_id`; nothing changes when no row
 *   is stored. Down re-grants the cell even when up changed nothing (a
 *   later matrix choice is overwritten); acceptable since migrations are
 *   forward-only and down is never run in production (D-085).
 *
 * The `role_powers_bump` statement trigger bumps the `powers` stamp of
 * `config_stamps` on these updates, so a cached matrix is read again.
 * Migrations write no `config_versions` history: that is the change
 * flow's record of approved requests.
 */

const ROLE = 'admin'
const ABILITY = 'access.manage'

/**
 * Sets the stored Admin `access.manage` cell to `granted` when it
 * differs; un-granting skips a cell written by a change request.
 */
export function adminAccessManageSql(granted: boolean) {
  const seedOnly = granted ? '' : 'AND change_request_id IS NULL'
  return `
    UPDATE role_powers
       SET granted = ${granted ? 'true' : 'false'},
           version = version + 1,
           change_request_id = NULL,
           updated_by_staff_id = NULL,
           updated_at = now()
     WHERE role = '${ROLE}'
       AND ability = '${ABILITY}'
       AND granted = ${granted ? 'false' : 'true'}
       ${seedOnly}
  `
}

export default class extends BaseSchema {
  async up() {
    this.schema.raw(adminAccessManageSql(false))
  }

  async down() {
    this.schema.raw(adminAccessManageSql(true))
  }
}
