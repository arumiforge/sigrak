import vine from '@vinejs/vine'
import { SCOPE_FIELDS, STAFF_ROLES } from './roles.js'
import { SCHOOL_LEVELS } from '#levels/school_levels'
import { newPasswordField } from '#validators/password_policy'
import { ACTIVITY_SUBJECTS } from '#models/staff_activity_log'

const ids = () => vine.array(vine.number().withoutDecimals().positive()).maxLength(500).optional()

/** A scope as the Staf page sends it (D-338); app/staff/staff_accounts.ts cleans it per role. */
const scopeFields = {
  region_ids: ids(),
  school_ids: ids(),
  levels: vine.array(vine.enum(SCHOOL_LEVELS)).maxLength(SCHOOL_LEVELS.length).optional(),
  fields: vine.array(vine.enum(SCOPE_FIELDS)).maxLength(SCOPE_FIELDS.length).optional(),
}

export const createStaffValidator = vine.create({
  name: vine.string().trim().minLength(2).maxLength(150),
  email: vine.string().trim().toLowerCase().email().maxLength(254),
  role: vine.enum(STAFF_ROLES),
  ...scopeFields,
})

export const grantRoleValidator = vine.create({
  role: vine.enum(STAFF_ROLES),
  ...scopeFields,
})

/** A scope change from the Staf page, with the version the page showed (D-580). */
export const scopeChangeValidator = vine.create({
  ...scopeFields,
  base_version: vine.number().withoutDecimals().min(0).optional(),
})

/**
 * Staff passwords: at least 12 characters with letters and numbers by
 * default, longer than school accounts (D-183, `security.password.*`)
 * because a console account reaches every school.
 */
export const staffPasswordValidator = vine.create({
  password: newPasswordField('staff'),
})

export const scopeSearchValidator = vine.create({
  wilayah: vine.string().trim().minLength(2).maxLength(100).optional(),
  sekolah: vine.string().trim().minLength(2).maxLength(100).optional(),
})

export const activityFilterValidator = vine.create({
  'staf': vine.number().withoutDecimals().positive().optional(),
  'aksi': vine.string().trim().maxLength(40).optional(),
  'dari': vine
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  'sampai': vine
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  'halaman': vine.number().withoutDecimals().min(1).max(10000).optional(),
  // RS-77 part c (D-591): school, type (`subject_type`) and context (the level of a setting change).
  'sekolah': vine.number().withoutDecimals().positive().optional(),
  'jenis': vine.enum(ACTIVITY_SUBJECTS).optional(),
  'konteks-log': vine.enum(['global', 'region', 'school'] as const).optional(),
})
