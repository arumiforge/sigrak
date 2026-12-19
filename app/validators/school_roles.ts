import vine from '@vinejs/vine'
import { ADDED_ROLES } from '../school_roles/roles.js'

/** Giving an added school role (D-691): Guru piket, Wakil kepala or Guru BK. */
export const giveRoleValidator = vine.create({
  role: vine.enum(ADDED_ROLES),
})

/** "Tandai sudah dibaca" on Perubahan peran: up to the newest row the page showed. */
export const markRoleChangesSeenValidator = vine.create({
  through: vine.string().trim().uuid().optional(),
})
