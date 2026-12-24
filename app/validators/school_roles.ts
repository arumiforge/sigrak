import vine from '@vinejs/vine'
import { LIST_LIMIT } from '../school_roles/events.js'
import { ADDED_ROLES } from '../school_roles/roles.js'

/** Giving an added school role (D-691): Guru piket, Wakil kepala or Guru BK. */
export const giveRoleValidator = vine.create({
  role: vine.enum(ADDED_ROLES),
})

/** "Tandai sudah dibaca" on Perubahan peran: the public ids of the rows the page showed. */
export const markRoleChangesSeenValidator = vine.create({
  ids: vine.array(vine.string().trim().uuid()).minLength(1).maxLength(LIST_LIMIT),
})
