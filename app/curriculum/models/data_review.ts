import { DataReviewSchema } from '#database/schema'
import { compose } from '@adonisjs/core/helpers'
import { column } from '@adonisjs/lucid/orm'
import { withTenantConnection } from '#layers/models/with_tenant_connection'

export type ReviewParty = 'owner' | 'validator'
export type ReviewVerdict = 'approved' | 'changes_requested' | 'rejected'
export type ReviewSource = 'console' | 'file'

/** The checklist answers of a verdict, with the version of the list (§9). */
export interface ChecklistAnswers {
  version: number
  items: Record<string, 'ok' | 'na'>
}

/**
 * One verdict on a portion (§10.2). Append-only: the staff role may
 * neither update nor delete it.
 */
export default class DataReview extends compose(DataReviewSchema, withTenantConnection) {
  static table = 'data_reviews'

  declare party: ReviewParty
  declare verdict: ReviewVerdict
  declare source: ReviewSource

  @column({
    prepare: (value: ChecklistAnswers | null | undefined) => (value ? JSON.stringify(value) : null),
  })
  declare checklist: (ChecklistAnswers & Record<string, unknown>) | null
}
