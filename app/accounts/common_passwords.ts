import { readFile } from 'node:fs/promises'
import app from '@adonisjs/core/services/app'

/**
 * The bundled list of common passwords (D-612), refused for new
 * passwords while `security.password.block_common` is on. The file
 * (`app/accounts/data/common_passwords.txt`, sources and licence in its
 * header) is read once, at the first check, and kept as a Set of
 * lower-case entries; a password is compared in lower case, so
 * `Bismillah` counts as `bismillah`.
 */
const LIST_PATH = 'app/accounts/data/common_passwords.txt'

let loaded: Promise<ReadonlySet<string>> | undefined

async function load(): Promise<ReadonlySet<string>> {
  const text = await readFile(app.makePath(LIST_PATH), 'utf8')
  const entries = new Set<string>()
  for (const line of text.split('\n')) {
    const entry = line.trim()
    if (entry === '' || entry.startsWith('#')) continue
    entries.add(entry.toLowerCase())
  }
  return entries
}

function commonPasswords(): Promise<ReadonlySet<string>> {
  if (!loaded) {
    loaded = load().catch((error: unknown) => {
      // A failed read is tried again on the next check, not cached.
      loaded = undefined
      throw error
    })
  }
  return loaded
}

/** Whether the password is on the common list (case-insensitive). */
export async function isCommonPassword(password: string): Promise<boolean> {
  const list = await commonPasswords()
  return list.has(password.trim().toLowerCase())
}
