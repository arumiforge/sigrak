import vine from '@vinejs/vine'
import { DAYS_TECHNICAL_MAX } from '#accounts/settings'
import { MOTION_MODES } from '#accounts/display_settings'
import { newPasswordField } from '#validators/password_policy'
import { RESERVED_USERNAMES, USERNAME_PATTERN } from '#accounts/usernames'
import { whatsapp } from '#validators/early_access'

/**
 * School account passwords: at least 8 characters and not a common
 * password, by default (D-183, D-612, `security.password.*`).
 */
const newPassword = () => newPasswordField('user')

const email = () => vine.string().trim().toLowerCase().email().maxLength(254)
const personName = () => vine.string().trim().minLength(2).maxLength(150)

export const signUpValidator = vine.create({
  name: personName(),
  email: email(),
  password: newPassword(),
})

export const forgotPasswordValidator = vine.create({
  email: email(),
})

export const resetPasswordValidator = vine.create({
  password: newPassword(),
})

/**
 * Accepting an invitation: a new account names itself and picks a
 * password; an existing account signs in with its password.
 */
export const acceptNewAccountValidator = vine.create({
  name: personName(),
  password: newPassword(),
})

export const acceptExistingAccountValidator = vine.create({
  password: vine.string().minLength(1).maxLength(200),
})

export const profileValidator = vine.create({
  name: personName(),
  nip: vine
    .string()
    .trim()
    .regex(/^[0-9]{18}$/)
    .optional()
    .transform((value) => value || null),
})

/** Ganti kata sandi awal (D-611): the new password and its confirmation. */
export const firstPasswordValidator = vine.create({
  password: newPassword(),
})

export const changePasswordValidator = vine.create({
  current_password: vine.string().minLength(1).maxLength(200),
  password: newPassword(),
})

/**
 * Akun > Tampilan: the *Animasi* switch (D-503) and the *Pintasan
 * keyboard* switch (UX-04), each from its own small form; at least one
 * of them is sent, and only what is sent is saved.
 */
export const displaySettingsValidator = vine.create({
  motion: vine.enum(MOTION_MODES).optional().requiredIfMissing('keyboard_shortcuts'),
  keyboard_shortcuts: vine.boolean().optional(),
})

/** The collapsed sidebar of the app shell (UX-03, D-505). */
export const sidebarSettingValidator = vine.create({
  collapsed: vine.boolean(),
})

/**
 * Favorit in the console (D-569): the whole ordered list of pins. Only
 * a body without a list is refused; unknown, duplicate or not-permitted
 * keys and any beyond 12 are dropped on save (console_favorites.ts).
 */
export const consoleFavoritesValidator = vine.create({
  keys: vine.array(vine.any()),
})

/**
 * The settings editor's draft (RS-83, D-589): the context it was made
 * in and 1 to 50 items, one per key. A value's type is checked by the
 * change flow (`structuralRefusal`); the context by console_context.ts.
 */
export const settingsDraftValidator = vine.create({
  konteks: vine.string().trim().maxLength(40),
  items: vine
    .array(
      vine.object({
        // A registry key as is, untrimmed: `distinct` compares what is kept.
        key: vine
          .string()
          .maxLength(120)
          .regex(/^[a-z0-9_.]+$/),
        value: vine.any().optional(),
        clear: vine.boolean().optional(),
        locked: vine.boolean().optional(),
      })
    )
    .minLength(1)
    .maxLength(50)
    .distinct('key'),
})

/**
 * The console context picked in the top bar (D-565): `global`,
 * `wilayah-<id>` or `sekolah-<id>`; the format and the scope are
 * checked by console_context.ts, so any short text is taken here.
 */
export const consoleContextValidator = vine.create({
  konteks: vine.string().trim().maxLength(40),
})

export const switchRoleValidator = vine.create({
  membership: vine.string().uuid(),
})

/** The operator invites teachers only (D-182). */
export const inviteTeacherValidator = vine.create({
  email: email(),
})

/** Tim SIGRAK invites any role (D-182). */
export const staffInviteValidator = vine.create({
  email: email(),
  role: vine.enum(['principal', 'operator', 'teacher'] as const),
})

/**
 * A username (D-688): 3 to 30 characters, a lowercase letter first, then
 * lowercase letters, digits, `.`, `_` or `-`; typed in any case. A
 * reserved one (`RESERVED_USERNAMES`: admin, sigrak, sistem, …) is
 * refused with `username.notIn`.
 */
const username = () =>
  vine
    .string()
    .trim()
    .toLowerCase()
    .maxLength(30)
    .regex(USERNAME_PATTERN)
    .notIn([...RESERVED_USERNAMES])

/** An optional email on a username account (D-688); empty means none. */
const optionalEmail = () =>
  vine
    .string()
    .trim()
    .toLowerCase()
    .email()
    .maxLength(254)
    .optional()
    .transform((value) => value || null)

const schoolRole = () => vine.enum(['principal', 'operator', 'teacher'] as const)

/** Guru: a teacher account with a username and an initial password the app makes (D-688). */
export const createUsernameAccountValidator = vine.create({
  name: personName(),
  username: username(),
  email: optionalEmail(),
})

/** Console: the same for any role (D-688). */
export const staffCreateUsernameAccountValidator = vine.create({
  name: personName(),
  username: username(),
  email: optionalEmail(),
  role: schoolRole(),
})

/** Guru: a WhatsApp invitation link for a teacher (D-688). */
export const whatsAppInviteValidator = vine.create({
  name: personName(),
  whatsapp: whatsapp(),
})

/** Console: the same for any role. */
export const staffWhatsAppInviteValidator = vine.create({
  name: personName(),
  whatsapp: whatsapp(),
  role: schoolRole(),
})

/** A reset by the operator or Tim SIGRAK: a new initial password, or a WhatsApp link to that number. */
export const accountResetValidator = vine.create({
  method: vine.enum(['initial_password', 'whatsapp_link'] as const),
  whatsapp: whatsapp().optional().requiredWhen('method', '=', 'whatsapp_link'),
})

/** The username endpoint: a suggestion for `nama`, the availability of `nama_pengguna`. */
export const usernameQueryValidator = vine.create({
  nama: vine.string().trim().maxLength(150).optional(),
  nama_pengguna: vine.string().trim().toLowerCase().maxLength(60).optional(),
})

/** Accepting a WhatsApp invitation link: the person's name, username and password (D-688). */
export const acceptWhatsAppAccountValidator = vine.create({
  name: personName(),
  username: username(),
  password: newPassword(),
})

/** Type check only (D-559): whole days from 1, below the technical ceiling. */
const trialDays = () => vine.number().withoutDecimals().min(1).max(DAYS_TECHNICAL_MAX)

/**
 * Console trial changes: add days, set a length, or clear the own
 * length (follow the school or the default).
 */
export const trialChangeValidator = vine.create({
  mode: vine.enum(['extend', 'set', 'clear'] as const),
  days: trialDays().optional().requiredWhen('mode', 'in', ['extend', 'set']),
})
