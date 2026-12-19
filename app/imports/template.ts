import writeXlsxFile, { type Cell } from 'write-excel-file/node'
import type { DateTime } from 'luxon'
import type { ImportColumn } from './sheet.js'

/**
 * Import templates (D-150, D-687): an `.xlsx` with one heading row in
 * Indonesian, required headings marked `*`, no example rows, the
 * heading row frozen, and column widths for the content. The empty
 * cells below the headings carry their column's format for
 * `formatRows` rows: date columns `dd/mm/yyyy`, so what is typed there
 * becomes a real date cell, and code columns text, so a NISN keeps its
 * leading zeros. The reader accepts exactly these headings back.
 */

export interface TemplateColumn<K extends string> extends ImportColumn<K> {
  /** Column width in characters. */
  width: number
  /** `text` for codes (NISN, NIS, phone numbers), `date` for dates. */
  format?: 'text' | 'date'
}

/** Rows below the headings that get the column formats, at most. */
const MAX_FORMAT_ROWS = 5000

export async function importTemplate<K extends string>(
  sheetName: string,
  columns: readonly TemplateColumn<K>[],
  formatRows: number
): Promise<Buffer> {
  const heading: Cell[] = columns.map((column) => ({
    value: column.required ? `${column.heading}*` : column.heading,
    fontWeight: 'bold' as const,
  }))
  const blank: Cell[] = columns.map((column) => {
    if (column.format === 'text') return { type: String, format: '@' }
    if (column.format === 'date') return { type: Date, format: 'dd/mm/yyyy' }
    return null
  })
  const rows = Array.from({ length: Math.min(formatRows, MAX_FORMAT_ROWS) }, () => blank)
  return writeXlsxFile([heading, ...rows], {
    sheet: sheetName.slice(0, 31),
    columns: columns.map((column) => ({ width: column.width })),
    dateFormat: 'dd/mm/yyyy',
    stickyRowsCount: 1,
  }).toBuffer()
}

/** `templat-impor-data-murid-2026-12-19.xlsx`: the name in Indonesian with the date (D-103). */
export function templateFileName(base: string, now: DateTime) {
  return `${base}-${now.toISODate()}.xlsx`
}
