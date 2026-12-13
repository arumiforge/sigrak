import vine from '@vinejs/vine'
import { settings } from '#configuration/settings'

/**
 * The password rules of D-183 as settings (Pemilik only):
 * `security.password.min_length.user` (8) for school accounts,
 * `security.password.min_length.staff` (12) for console accounts, and
 * `security.password.require_letter_and_digit` (on). Checked by an
 * async rule, so a changed value applies to the next form sent; the
 * errors use the usual `minLength` and `password.regex` messages.
 */
export type PasswordAudience = 'user' | 'staff'

const MIN_LENGTH_KEYS: Record<PasswordAudience, string> = {
  user: 'security.password.min_length.user',
  staff: 'security.password.min_length.staff',
}

const LETTER_AND_DIGIT_KEY = 'security.password.require_letter_and_digit'

/** The rules in force for one audience. */
export async function passwordPolicy(audience: PasswordAudience) {
  const values = await settings.getMany([MIN_LENGTH_KEYS[audience], LETTER_AND_DIGIT_KEY])
  return {
    minLength: values[MIN_LENGTH_KEYS[audience]] as number,
    letterAndDigit: values[LETTER_AND_DIGIT_KEY] === true,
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
