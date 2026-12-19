import { randomInt } from 'node:crypto'

/**
 * Initial passwords (D-681): made by the app, never typed by the
 * operator, shown once to copy or print, and changed at the first
 * sign-in (D-611). Ten characters from an alphabet without look-alikes
 * (lowercase letters without i, l, o and z; the digits 3, 4, 6, 7 and
 * 9), about 47 bits, read aloud or typed from paper without mistakes.
 * Only its hash is stored (`users.password`); it is never logged.
 */
export const INITIAL_PASSWORD_ALPHABET = 'abcdefghjkmnpqrstuvwxy34679'

export const INITIAL_PASSWORD_LENGTH = 10

export function generateInitialPassword(): string {
  let password = ''
  for (let index = 0; index < INITIAL_PASSWORD_LENGTH; index++) {
    password += INITIAL_PASSWORD_ALPHABET[randomInt(INITIAL_PASSWORD_ALPHABET.length)]
  }
  return password
}
