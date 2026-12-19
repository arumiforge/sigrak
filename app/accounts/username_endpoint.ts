import type { HttpContext } from '@adonisjs/core/http'
import { suggestUsername, usernameAvailable, USERNAME_PATTERN } from '#accounts/usernames'
import { usernameQueryValidator } from '#validators/accounts'

/**
 * The username endpoint's answer: `suggestion` for `nama` (null without
 * one); for `nama_pengguna`, whether it has the right form (`valid`) and
 * no account uses it (`available`; null when not asked or not valid).
 */
export async function usernameAnswer(ctx: HttpContext) {
  const query = await usernameQueryValidator.validate(ctx.request.qs())
  const suggestion = query.nama ? await suggestUsername(query.nama) : null
  if (!query.nama_pengguna) return { suggestion, valid: null, available: null }
  const valid = USERNAME_PATTERN.test(query.nama_pengguna)
  return {
    suggestion,
    valid,
    available: valid ? await usernameAvailable(query.nama_pengguna) : null,
  }
}
