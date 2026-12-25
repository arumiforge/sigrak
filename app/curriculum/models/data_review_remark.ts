import { DataReviewRemarkSchema } from '#database/schema'

/** One remark of a verdict, on one part of the portion (§10.3). Append-only. */
export default class DataReviewRemark extends DataReviewRemarkSchema {
  static table = 'data_review_remarks'
}
