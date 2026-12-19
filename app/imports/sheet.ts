import { readSheet } from 'read-excel-file/universal-single-thread'
import { ImportFileError } from './errors.js'
import { type Cell, NumberText, headingKey, isBlank } from './values.js'
import { checkXlsxContents, checkXlsxUpload, MAX_CELL_TEXT, MAX_FILE_BYTES } from './xlsx_guard.js'

/**
 * The shared reader of import sheets (D-150, D-687): the first sheet of
 * an `.xlsx`, its heading row found and matched to the import's columns,
 * and its data rows as raw cells with the row number the spreadsheet
 * shows. Value parsing is the import's job (`./values.ts`), so each
 * import names its own reasons. The bytes are never written anywhere.
 */

export interface ImportColumn<K extends string> {
  key: K
  /** The heading the template writes (without the `*`). */
  heading: string
  /** Older or common headings also accepted (D-150: old labels stay valid). */
  aliases?: readonly string[]
  /** The heading must be present; the template marks it with `*`. */
  required?: boolean
}

export interface SheetRow<K extends string> {
  /** The row number as the spreadsheet shows it (1 is the first row). */
  row: number
  /** The cells of the columns found; a column the file lacks is absent. */
  cells: Partial<Record<K, Cell>>
}

export interface ImportSheet<K extends string> {
  /** The import's columns the file has. */
  columns: K[]
  rows: SheetRow<K>[]
}

export interface ReadOptions {
  /** The most data rows accepted (`too_many_rows` above it). */
  maxRows: number
  maxBytes?: number
}

/** The heading row is looked for among the first rows, so a title above it is fine. */
const HEADING_SEARCH_ROWS = 10

/**
 * `isBlank` remembered per text: one shared string referenced by many
 * cells is the same string, so it is looked at once.
 */
function blankCheck() {
  const known = new Map<string, boolean>()
  return (cell: Cell | undefined) => {
    if (typeof cell !== 'string') return isBlank(cell)
    let answer = known.get(cell)
    if (answer === undefined) {
      answer = isBlank(cell)
      known.set(cell, answer)
    }
    return answer
  }
}

async function cellsOf(bytes: Buffer): Promise<Cell[][]> {
  try {
    return (await readSheet<NumberText>(bytes, {
      parseNumber: (text: string) => new NumberText(text),
    })) as Cell[][]
  } catch {
    // The library's own errors (not a workbook, a broken sheet) and
    // anything else it throws on hostile input: never its message.
    throw new ImportFileError('unreadable')
  }
}

function lookupOf<K extends string>(columns: readonly ImportColumn<K>[]) {
  const lookup = new Map<string, K>()
  for (const column of columns) {
    for (const heading of [column.heading, ...(column.aliases ?? [])]) {
      lookup.set(headingKey(heading), column.key)
    }
  }
  return lookup
}

function headingsOf<K extends string>(row: Cell[], lookup: Map<string, K>) {
  const found = new Map<K, number>()
  const duplicates: number[] = []
  row.forEach((cell, index) => {
    if (typeof cell !== 'string') return
    const key = lookup.get(headingKey(cell))
    if (key === undefined) return
    if (found.has(key)) duplicates.push(index)
    else found.set(key, index)
  })
  return { found, duplicates }
}

/**
 * Reads `bytes` (an upload named `fileName`) against `columns`. Throws
 * `ImportFileError` for a file that cannot be read as a whole; rows
 * without any value are skipped.
 */
export async function readImportSheet<K extends string>(
  bytes: Buffer,
  fileName: string,
  columns: readonly ImportColumn<K>[],
  options: ReadOptions
): Promise<ImportSheet<K>> {
  checkXlsxUpload(bytes, fileName, options.maxBytes ?? MAX_FILE_BYTES)
  checkXlsxContents(bytes)
  const data = await cellsOf(bytes)
  // Before any regular expression runs on a cell (each is linear in it).
  for (const row of data) {
    for (const cell of row) {
      const length =
        typeof cell === 'string' ? cell.length : cell instanceof NumberText ? cell.text.length : 0
      if (length > MAX_CELL_TEXT) throw new ImportFileError('text_too_long', { max: MAX_CELL_TEXT })
    }
  }
  const lookup = lookupOf(columns)
  const required = columns.filter((column) => column.required)

  // The heading row: the first of the first non-empty rows that has
  // every required heading; else the first non-empty row, to name
  // what is missing.
  const blank = blankCheck()
  const candidates: { row: Cell[]; index: number }[] = []
  for (let index = 0; index < data.length && candidates.length < HEADING_SEARCH_ROWS; index++) {
    if (data[index].some((cell) => !blank(cell))) candidates.push({ row: data[index], index })
  }
  if (candidates.length === 0) throw new ImportFileError('empty')
  const heading =
    candidates.find(({ row }) => {
      const { found } = headingsOf(row, lookup)
      return required.every((column) => found.has(column.key))
    }) ?? candidates[0]
  const { found, duplicates } = headingsOf(heading.row, lookup)
  const missing = required.filter((column) => !found.has(column.key))
  if (missing.length > 0) {
    throw new ImportFileError('missing_columns', {
      columns: missing.map((column) => column.heading).join(', '),
    })
  }
  if (duplicates.length > 0) {
    throw new ImportFileError('duplicate_column', {
      column: String(heading.row[duplicates[0]]).trim(),
    })
  }

  const rows: SheetRow<K>[] = []
  for (let index = heading.index + 1; index < data.length; index++) {
    const line = data[index]
    const cells: Partial<Record<K, Cell>> = {}
    let filled = false
    for (const [key, position] of found) {
      const cell = line[position] ?? null
      cells[key] = cell
      if (!blank(cell)) filled = true
    }
    if (!filled) continue
    rows.push({ row: index + 1, cells })
    if (rows.length > options.maxRows) {
      throw new ImportFileError('too_many_rows', { max: options.maxRows })
    }
  }
  if (rows.length === 0) throw new ImportFileError('empty')
  return { columns: [...found.keys()], rows }
}
