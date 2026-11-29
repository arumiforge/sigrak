import vine from '@vinejs/vine'
import { TRIAL_INPUT_RANGE } from '#accounts/settings'
import { QUOTA_RANGE } from '#early_access/settings'

/**
 * Forms of early access (RS-32, D-498). Names follow the sign-up form;
 * the server re-reads the school directory whatever the page sent.
 */
const email = () => vine.string().trim().toLowerCase().email().maxLength(254)
const personName = () => vine.string().trim().minLength(2).maxLength(150)
const npsn = () =>
  vine
    .string()
    .trim()
    .regex(/^[0-9]{8}$/)
const optionalText = (max: number) =>
  vine
    .string()
    .trim()
    .maxLength(max)
    .optional()
    .transform((value) => value || null)

/** Same password rule as the sign-up (D-183). */
const newPassword = () =>
  vine
    .string()
    .minLength(8)
    .maxLength(200)
    .regex(/\p{L}/u)
    .regex(/\p{N}/u)
    .confirmed({ confirmationField: 'password_confirmation' })

/** /daftar while early access is on: a school (its operator) or a teacher applies. */
export const applicationValidator = vine.create({
  applicant_kind: vine.enum(['school', 'teacher'] as const),
  name: personName(),
  email: email(),
  npsn: npsn().optional().requiredWhen('applicant_kind', '=', 'school'),
  school_name: vine.string().trim().minLength(3).maxLength(150).optional(),
  level: vine.enum(['sd', 'mi'] as const).optional(),
  regency: vine.number().withoutDecimals().positive().optional(),
  message: optionalText(500),
  consent: vine.accepted(),
})

/** /daftar/undangan/:token, school kind: the school, then the operator's account. */
export const invitedSchoolValidator = vine.create({
  npsn: npsn(),
  school_name: vine.string().trim().minLength(3).maxLength(150).optional(),
  level: vine.enum(['sd', 'mi'] as const).optional(),
  regency: vine.number().withoutDecimals().positive().optional(),
  name: personName(),
  email: email(),
  password: newPassword(),
  consent: vine.accepted(),
})

/** /daftar/undangan/:token, teacher kind. */
export const invitedTeacherValidator = vine.create({
  name: personName(),
  email: email(),
  password: newPassword(),
  consent: vine.accepted(),
})

/** Konsol: decline with an optional reason, mailed as written. */
export const declineValidator = vine.create({
  reason: optionalText(500),
})

/** Konsol: a new invitation link. */
export const invitationValidator = vine.create({
  applicant_kind: vine.enum(['school', 'teacher'] as const),
  note: optionalText(300),
})

/** Konsol: list filters (Indonesian query keys, like Log aktivitas). */
export const applicationFilterValidator = vine.create({
  status: vine.enum(['pending', 'approved', 'declined'] as const).optional(),
  jenis: vine.enum(['school', 'teacher'] as const).optional(),
  q: vine.string().trim().maxLength(100).optional(),
})

/** Konsol › Pengaturan: one quota. */
export const quotaValidator = vine.create({
  applicant_kind: vine.enum(['school', 'teacher'] as const),
  quota: vine.number().withoutDecimals().range([QUOTA_RANGE.min, QUOTA_RANGE.max]),
})

/** Konsol › Pengaturan: early access on or off. */
export const earlyAccessSwitchValidator = vine.create({
  enabled: vine.enum(['on', 'off'] as const),
})

/** "Tambah hari akses awal" on a school or a user. */
export const betaExtendValidator = vine.create({
  days: vine.number().withoutDecimals().min(TRIAL_INPUT_RANGE.min).max(TRIAL_INPUT_RANGE.max),
})
