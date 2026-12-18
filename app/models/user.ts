import { UserSchema } from '#database/schema'
import hash from '@adonisjs/core/services/hash'
import { compose } from '@adonisjs/core/helpers'
import { beforeSave, hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'
import { withAuthFinder } from '@adonisjs/auth/mixins/lucid'
import type { LucidModel } from '@adonisjs/lucid/types/model'
import { byEmail } from '#models/email_lookup'
import SchoolMembership from '#models/school_membership'

/**
 * A school user (app.). Roles come from school memberships; the active
 * one is picked per request by the school context middleware (R1-01)
 * and read in tenant transactions (app/accounts/memberships.ts).
 *
 * An account has an email, a username or both (D-681); either one
 * signs in on the same field.
 */
export default class User extends compose(
  UserSchema,
  withAuthFinder(hash, { uids: ['email', 'username'], passwordColumnName: 'password' })
) {
  /**
   * Sign-in lookup: a value with `@` is an email (on the `lower(email)`
   * index, see byEmail), anything else a username (on the
   * `lower(username)` index). Usernames never contain `@`, so the two
   * never overlap. Replaces the mixin's `where email = ? or username = ?`,
   * which scans the table.
   */
  static findForAuth<T extends LucidModel>(this: T, _uids: string[], value: string) {
    if (value.includes('@')) return byEmail(this, value).first()
    return this.query().whereRaw('lower(username) = lower(?)', [value.trim()]).first()
  }

  @beforeSave()
  static normalizeIdentifiers(user: User) {
    if (typeof user.email === 'string') user.email = user.email.trim().toLowerCase()
    if (typeof user.username === 'string') user.username = user.username.trim().toLowerCase()
  }

  @hasMany(() => SchoolMembership)
  declare memberships: HasMany<typeof SchoolMembership>
}
