import vine from '@vinejs/vine'
import { LIST_LIMIT } from '../school_roles/events.js'
import { ADDED_ROLES } from '../school_roles/roles.js'

/** Giving an added school role (D-691): Guru piket, Wakil kepala or Guru BK. */
export const giveRoleValidator = vine.create({
  role: vine.enum(ADDED_ROLES),
})

/** "Tandai sudah dibaca" on Perubahan peran dan kata sandi: the public ids of the rows the page showed. */
export const markRoleChangesSeenValidator = vine.create({
  ids: vine.array(vine.string().trim().uuid()).minLength(1).maxLength(LIST_LIMIT),
})

/**
 * The most cells one draft may change: at least every editable cell of
 * the catalogue, so the whole matrix fits one draft (a unit test compares
 * them). The page's `MAX_MATRIX_CHANGES` is the same number.
 */
export const MAX_CELL_CHANGES = 150

/**
 * "Tinjau perubahan" on Peran sekolah (D-690): the cells to change, each
 * once. `scope` null goes back to the default; `version` is the one the
 * page showed (null: the cell was never changed). Names and scopes are
 * checked against the catalogue by the change flow.
 */
export const matrixChangesValidator = vine.create({
  changes: vine
    .array(
      vine.object({
        role: vine.string().trim().maxLength(40),
        power: vine.string().trim().maxLength(80),
        scope: vine.string().trim().maxLength(40).nullable(),
        version: vine.number().withoutDecimals().min(0).nullable(),
      })
    )
    .minLength(1)
    .maxLength(MAX_CELL_CHANGES)
    .distinct(['role', 'power']),
})
