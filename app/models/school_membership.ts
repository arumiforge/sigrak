import { SchoolMembershipSchema } from '#database/schema'
import { compose } from '@adonisjs/core/helpers'
import { belongsTo } from '@adonisjs/lucid/orm'
import db from '@adonisjs/lucid/services/db'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import School from '#models/school'
import User from '#models/user'
import { withPublicId } from '#models/mixins/with_public_id'
import { TENANT_CONNECTION } from '#tenancy/database_roles'
import { TenancyAdapter } from '#tenancy/tenancy_adapter'

/** Roles picked with the role switch; one is active per request (D-690). */
export type BaseRole = 'principal' | 'operator' | 'teacher'
/** Roles an operator or Tim SIGRAK adds to a teacher; never in the role switch (D-682, D-690). */
export type AddedRole = 'guru_piket' | 'wakil_kepala' | 'guru_bk'
/** Every stored `school_memberships.role`. Wali kelas is derived, never stored. */
export type MembershipRole = BaseRole | AddedRole
export type MembershipStatus = 'active' | 'ended'

/**
 * A user's place in a school. On the tenant connection, inside the open
 * tenant or staff transaction (R3-12): row-level security shows the
 * school's memberships and the user's own ones in every school. No
 * app-side school scope, because the membership lookup reads a user's
 * rows before a school is chosen; callers filter.
 */
export default class SchoolMembership extends compose(SchoolMembershipSchema, withPublicId) {
  static connection = TENANT_CONNECTION
  static $adapter = new TenancyAdapter(db)

  declare role: MembershipRole
  declare status: MembershipStatus

  @belongsTo(() => School)
  declare school: BelongsTo<typeof School>

  @belongsTo(() => User)
  declare user: BelongsTo<typeof User>
}
