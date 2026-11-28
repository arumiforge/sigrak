import { GenerationSchema } from '#database/schema'
import { compose } from '@adonisjs/core/helpers'
import db from '@adonisjs/lucid/services/db'
import { hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'
import GenerationStep from '#models/generation_step'
import { withPublicId } from '#models/mixins/with_public_id'
import { TENANT_CONNECTION } from '#tenancy/database_roles'
import { TenancyAdapter } from '#tenancy/tenancy_adapter'

export type GenerationStatus = 'queued' | 'running' | 'succeeded' | 'failed' | 'cancelled'

/** Statuses of a generation that still has work to do. */
export const activeStatuses: GenerationStatus[] = ['queued', 'running']

/**
 * One run of a template for one teacher (content-engine.md). Status:
 * queued → running (step i of n) → succeeded | failed | cancelled.
 *
 * On the tenant connection, so row-level security filters every query:
 * rows of the school set in the transaction, or the user's own rows
 * without a school (`school_id` may be NULL, D-459). No app-side school
 * scope; callers filter by user as well. Every read and write runs
 * inside tenantTransaction() (R2-12); outside one no row is visible.
 */
export default class Generation extends compose(GenerationSchema, withPublicId) {
  static connection = TENANT_CONNECTION
  static $adapter = new TenancyAdapter(db)

  declare status: GenerationStatus

  @hasMany(() => GenerationStep)
  declare steps: HasMany<typeof GenerationStep>

  get isActive() {
    return activeStatuses.includes(this.status)
  }
}
