/**
 * Why an uploaded import file was refused as a whole (D-150, D-687).
 * `reason` is stable for callers and tests; each import names its own
 * lang key for it (`<import>.import.file_errors.<reason>`), with
 * `params` as the message parameters.
 */
export type ImportFileReason =
  /** No file in the request. */
  | 'file_required'
  /** Not an `.xlsx` file: wrong extension or not a zip (an old `.xls`, a CSV, a renamed file). */
  | 'not_xlsx'
  /** Larger than the import's byte cap (`params.max_mb`). */
  | 'too_large'
  /** A zip that does not unpack as a workbook, or one that unpacks far beyond its size. */
  | 'unreadable'
  /** A cell's text longer than any column takes (`params.max`). */
  | 'text_too_long'
  /** No rows below the headings. */
  | 'empty'
  /** More data rows than the import's row cap (`params.max`). */
  | 'too_many_rows'
  /** Cells beyond the last column the reader accepts (`params.max`). */
  | 'too_wide'
  /** Required headings not found (`params.columns`, comma separated). */
  | 'missing_columns'
  /** A heading appears twice (`params.column`). */
  | 'duplicate_column'

export class ImportFileError extends Error {
  constructor(
    readonly reason: ImportFileReason,
    readonly params: Record<string, string | number> = {}
  ) {
    super(reason)
  }
}
