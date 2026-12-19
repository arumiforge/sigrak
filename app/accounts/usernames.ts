import { randomInt } from 'node:crypto'
import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import db from '@adonisjs/lucid/services/db'
import { SchoolContext } from '#tenancy/school_context'

/**
 * Usernames of school accounts (D-688): unique across SIGRAK on
 * `lower(username)`, 3 to 30 characters, a lowercase letter first, then
 * lowercase letters, digits, `.`, `_` or `-` (the `users` CHECK of
 * migration 1766592000001). No `@`, so the one sign-in field tells an
 * email from a username. The app suggests one from the person's name;
 * it can be changed.
 */
export const USERNAME_PATTERN = /^[a-z][a-z0-9._-]{2,29}$/

export const USERNAME_MAX_LENGTH = 30

/**
 * Usernames no account may take, so no one poses as Tim SIGRAK or the
 * system on the sign-in page or in a list of accounts. Refused by the
 * validator and never suggested; the check ignores case.
 */
export const RESERVED_USERNAMES: readonly string[] = [
  'admin',
  'administrator',
  'root',
  'sigrak',
  'tim.sigrak',
  'timsigrak',
  'support',
  'operator',
  'system',
  'sistem',
  'null',
  'undefined',
]

const RESERVED = new Set(RESERVED_USERNAMES)

export function isReservedUsername(username: string) {
  return RESERVED.has(username.trim().toLowerCase())
}

/** Titles that open a name and do not make a good username (Dra. Hj. Siti → siti). */
const LEADING_TITLES = new Set(['dr', 'dra', 'drs', 'hj', 'h', 'ir', 'prof', 'ust', 'ustadz'])

/** `users` has no row-level security; read in the open transaction when there is one. */
function clientOf(client?: QueryClientContract): QueryClientContract {
  return client ?? SchoolContext.current()?.trx ?? db.connection()
}

/**
 * The base of a suggestion: the first two words of the name, without
 * academic degrees (after a comma) and leading titles, in plain
 * lowercase letters and digits, joined by a dot.
 */
export function usernameBase(name: string): string {
  const beforeDegrees = name.split(',')[0] ?? ''
  const words = beforeDegrees
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
  while (words.length > 1 && LEADING_TITLES.has(words[0])) words.shift()

  let base = words.slice(0, 2).join('.')
  if (base !== '' && !/^[a-z]/.test(base)) base = `guru.${base}`
  if (base.length < 3) base = base === '' ? 'guru' : `guru.${base}`
  return base.slice(0, USERNAME_MAX_LENGTH - 4).replace(/[._-]+$/, '')
}

/** Whether no account uses this username yet (any case) and it is not reserved. */
export async function usernameAvailable(username: string, client?: QueryClientContract) {
  if (isReservedUsername(username)) return false
  const row = await clientOf(client)
    .from('users')
    .whereRaw('lower(username) = lower(?)', [username])
    .select('id')
    .first()
  return !row
}

/**
 * A free username for this name: the base, then the base with 2, 3, …
 * and finally with three random digits. The answer is a suggestion; the
 * unique index decides when the account is saved.
 */
export async function suggestUsername(name: string, client?: QueryClientContract) {
  const base = usernameBase(name)
  const taken = new Set(
    (
      (await clientOf(client)
        .from('users')
        .whereRaw('lower(username) LIKE ?', [`${base.replace(/[\\%_]/g, '\\$&')}%`])
        .select('username')
        .limit(200)) as { username: string }[]
    ).map((row) => row.username.toLowerCase())
  )
  for (const reserved of RESERVED_USERNAMES) taken.add(reserved)
  if (!taken.has(base)) return base
  for (let number = 2; number < 100; number++) {
    const candidate = `${base}${number}`
    if (!taken.has(candidate)) return candidate
  }
  return `${base}${randomInt(100, 1000)}`
}
