import { DataReviewRemarkSchema } from '#database/schema'
import { compose } from '@adonisjs/core/helpers'
import { withTenantConnection } from '#layers/models/with_tenant_connection'

/** One remark of a verdict, on one part of the portion (§10.3). Append-only. */
export default class DataReviewRemark extends compose(
  DataReviewRemarkSchema,
  withTenantConnection
) {
  static table = 'data_review_remarks'
}
