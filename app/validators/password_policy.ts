import vine from '@vinejs/vine'
import { settings } from '#configuration/settings'
import { isCommonPassword } from '#accounts/common_passwords'

/**
 * The password rules of D-183 and D-612 as settings (Pemilik only):
 * `security.password.min_length.user` (8) for school accounts,
 * `security.password.min_length.staff` (12) for console accounts,
 * `security.password.require_letter_and_digit` (on) for console
 * accounts only (school accounts have no composition rule, D-612), and
 * `security.password.block_common` (on) for both, against the bundled
 * list (app/accounts/common_passwords.ts). Checked by an async rule, so
 * a changed value applies to the next form sent; the errors use the
 * usual `minLength` and `password.regex` messages and
 * `password.common`.
 */
export type PasswordAudience = 'user' | 'staff'

const MIN_LENGTH_KEYS: Record<PasswordAudience, string> = {
  user: 'security.password.min_length.user',
  staff: 'security.password.min_length.staff',
}

const LETTER_AND_DIGIT_KEY = 'security.password.require_letter_and_digit'
const BLOCK_COMMON_KEY = 'security.password.block_common'

/** The minimum length in force for one audience, for the forms' hints. */
export async function passwordMinLength(audience: PasswordAudience) {
  return settings.get<number>(MIN_LENGTH_KEYS[audience])
}

/** The rules in force for one audience. */
export async function passwordPolicy(audience: PasswordAudience) {
  const values = await settings.getMany([
    MIN_LENGTH_KEYS[audience],
    LETTER_AND_DIGIT_KEY,
    BLOCK_COMMON_KEY,
  ])
  return {
    minLength: values[MIN_LENGTH_KEYS[audience]] as number,
    letterAndDigit: audience === 'staff' && values[LETTER_AND_DIGIT_KEY] === true,
    blockCommon: values[BLOCK_COMMON_KEY] === true,
  }
}

const passwordPolicyRule = vine.createRule<{ audience: PasswordAudience }>(
  async (value, { audience }, field) => {
    if (typeof value !== 'string') return
    const policy = await passwordPolicy(audience)
    if (value.length < policy.minLength) {
      field.report(
        'The {{ field }} field must have at least {{ min }} characters',
        'minLength',
        field,
        {
          min: policy.minLength,
        }
      )
      return
    }
    if (policy.letterAndDigit && !(/\p{L}/u.test(value) && /\p{N}/u.test(value))) {
      field.report('The {{ field }} field format is invalid', 'regex', field)
      return
    }
    if (policy.blockCommon && (await isCommonPassword(value))) {
      field.report('The {{ field }} field is too common', 'common', field)
    }
  },
  { name: 'passwordPolicy', isAsync: true }
)

/** A new password with its confirmation, checked against the rules in force. */
export const newPasswordField = (audience: PasswordAudience) =>
  vine
    .string()
    .maxLength(200)
    .use(passwordPolicyRule({ audience }))
    .confirmed({ confirmationField: 'password_confirmation' })
