import string from '@adonisjs/core/helpers/string'
import encryption from '@adonisjs/core/services/encryption'
import type { RowLevel, SettingValue } from './types.js'

/**
 * Encryption of secret-bearing values (RS-73 part c; configuration-model
 * §3.1, §17). The value is encrypted whole with the app key; the
 * purpose binds it to its key and scope, so a payload copied to another
 * row or setting does not decrypt.
 *
 * - `setting:<key>:<scope>`: the value in force (`setting_values.value_encrypted`).
 * - `setting_change:<request id>:<key>:<scope>`: a proposed value
 *   (`setting_change_items.new_value_encrypted`), bound to its request
 *   too, wiped once the request is applied or closed.
 * - `setting_draft:<staff id>`: a value kept in the session between the
 *   form and the Ringkasan perubahan, bound to the staff member and
 *   valid for two hours.
 *
 * Only the staff database role reads the encrypted columns (the grants
 * of the part c migration), so decrypting happens inside a
 * `staffTransaction`.
 */

export interface ScopeOf {
  level: RowLevel
  region_id?: number | null
  school_id?: number | null
  user_id?: number | null
  staff_user_id?: number | null
}

/** `global`, `region:<id>`, `school:<id>`, `user:<id>`, `staff:<id>` (the `config_stamps` key). */
export function scopeKeyOf(scope: ScopeOf) {
  if (scope.level === 'global') return 'global'
  if (scope.level === 'school') return `school:${scope.school_id}`
  if (scope.level === 'user') {
    return scope.user_id ? `user:${scope.user_id}` : `staff:${scope.staff_user_id}`
  }
  return `region:${scope.region_id}`
}

export class SecretUnreadableError extends Error {
  constructor(key: string) {
    // Never the payload or the value.
    super(`The encrypted value of "${key}" cannot be decrypted`)
  }
}

/** How long a Ringkasan draft stays valid, its secrets included. */
const DRAFT_LIFETIME = '2h'
let draftLifetime = DRAFT_LIFETIME

/** Test seam: a shorter draft lifetime (e.g. `'1s'`), so expiry can be seen. */
export const draftSeams = {
  lifetime(value: string) {
    draftLifetime = value
  },
  restore() {
    draftLifetime = DRAFT_LIFETIME
  },
}

/** The draft lifetime in milliseconds. */
export function draftLifetimeMs() {
  return string.milliseconds.parse(draftLifetime)
}

function seal(purpose: string, value: SettingValue, expiresIn?: string) {
  return encryption.encrypt({ value }, expiresIn, purpose)
}

function open(purpose: string, key: string, payload: string): SettingValue {
  const opened = encryption.decrypt<{ value: SettingValue }>(payload, purpose)
  if (!opened || typeof opened !== 'object' || !('value' in opened)) {
    throw new SecretUnreadableError(key)
  }
  return opened.value
}

export const secretValues = {
  seal: (key: string, scope: ScopeOf, value: SettingValue) =>
    seal(`setting:${key}:${scopeKeyOf(scope)}`, value),
  open: (key: string, scope: ScopeOf, payload: string) =>
    open(`setting:${key}:${scopeKeyOf(scope)}`, key, payload),

  sealProposed: (requestId: number, key: string, scope: ScopeOf, value: SettingValue) =>
    seal(`setting_change:${requestId}:${key}:${scopeKeyOf(scope)}`, value),
  openProposed: (requestId: number, key: string, scope: ScopeOf, payload: string) =>
    open(`setting_change:${requestId}:${key}:${scopeKeyOf(scope)}`, key, payload),

  sealDraft: (staffId: number, value: SettingValue) =>
    seal(`setting_draft:${staffId}`, value, draftLifetime),
  openDraft: (staffId: number, key: string, payload: string) =>
    open(`setting_draft:${staffId}`, key, payload),
}
