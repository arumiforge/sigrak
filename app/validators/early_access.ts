import vine from '@vinejs/vine'
import { TRIAL_INPUT_RANGE } from '#accounts/settings'
import { QUOTA_RANGE } from '#early_access/settings'
import { normalizeWhatsApp } from '#accounts/phone'
import { offeredLevels } from '#levels/level_service'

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

/**
 * An Indonesian mobile number for WhatsApp (D-502, web-baseline §5):
 * accepted as 08…, 628… or +628… with spaces or hyphens; the value
 * becomes the stored form `+628…`.
 */
const whatsappRule = vine.createRule((value, _options, field) => {
  if (typeof value !== 'string') return
  const stored = normalizeWhatsApp(value)
  if (!stored) {
    field.report('The {{ field }} field must be an Indonesian mobile number', 'whatsapp', field)
    return
  }
  field.mutate(stored, field)
})
export const whatsapp = () => vine.string().trim().maxLength(30).use(whatsappRule())

/** The school by NPSN; name, level and kabupaten/kota only for an NPSN the directory does not know. */
const schoolFields = {
  npsn: npsn(),
  school_name: vine.string().trim().minLength(3).maxLength(150).optional(),
  // A new school chooses from the offered levels only (D-618).
  level: vine.enum(() => offeredLevels()).optional(),
  regency: vine.number().withoutDecimals().positive().optional(),
}

/** Same password rule as the sign-up (D-183). */
const newPassword = () =>
  vine
    .string()
    .minLength(8)
    .maxLength(200)
    .regex(/\p{L}/u)
    .regex(/\p{N}/u)
    .confirmed({ confirmationField: 'password_confirmation' })

/**
 * /daftar while early access is on: a school (its operator) or a
 * teacher applies. Both name a school by NPSN (D-502: a teacher's
 * region comes from their school) and give a WhatsApp number.
 */
export const applicationValidator = vine.create({
  applicant_kind: vine.enum(['school', 'teacher'] as const),
  name: personName(),
  email: email(),
  whatsapp: whatsapp(),
  ...schoolFields,
  message: optionalText(500),
  consent: vine.accepted(),
})

/**
 * /daftar/undangan/:token: the school (the school being registered, or
 * the one a teacher teaches at, D-502), then the account.
 */
export const invitedValidator = vine.create({
  ...schoolFields,
  name: personName(),
  email: email(),
  // D-504: the same WhatsApp field as the application.
  whatsapp: whatsapp(),
  password: newPassword(),
  consent: vine.accepted(),
})

/** Konsol: decline with an optional reason, mailed as written. */
export const declineValidator = vine.create({
  reason: optionalText(500),
})

/**
 * Konsol: a new invitation link, limited to one region or (empty) valid
 * everywhere (D-502), with the invitee's WhatsApp number when staff
 * know it (optional, same rule as the application, D-504).
 */
export const invitationValidator = vine.create({
  applicant_kind: vine.enum(['school', 'teacher'] as const),
  note: optionalText(300),
  whatsapp: whatsapp()
    .optional()
    .transform((value) => value || null),
  region_id: vine.number().withoutDecimals().positive().optional(),
})

/** Konsol: region search for the pickers. */
export const regionSearchValidator = vine.create({
  q: vine.string().trim().minLength(2).maxLength(100),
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

/** Konsol › Pengaturan: may invitations go over the quota (D-502). */
export const invitationsBypassValidator = vine.create({
  bypass: vine.enum(['on', 'off'] as const),
})

/** Konsol › Pengaturan: early access on or off. */
export const earlyAccessSwitchValidator = vine.create({
  enabled: vine.enum(['on', 'off'] as const),
})

/** "Tambah hari akses awal" on a school or a user. */
export const betaExtendValidator = vine.create({
  days: vine.number().withoutDecimals().min(TRIAL_INPUT_RANGE.min).max(TRIAL_INPUT_RANGE.max),
})
