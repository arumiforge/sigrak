import { extname } from 'node:path'
import { inflateRawSync } from 'node:zlib'
import { ImportFileError } from './errors.js'

/**
 * Checks on an uploaded `.xlsx` before `read-excel-file` opens it
 * (web baseline §2, D-687): the extension, the zip signature, the byte
 * cap, and bounds on what the zip unpacks to.
 *
 * `read-excel-file` (its `universal-single-thread` build) unzips with
 * fflate's `unzipSync`, which follows the zip's central directory and
 * allocates each `.xml` entry at the size the directory declares, and
 * then builds every sheet row up to the last cell it meets. Neither has
 * a limit, so a 2 MB file could ask for gigabytes. This guard reads the
 * same central directory the same way (end record found from the back,
 * no ZIP64), refuses too many entries or too many unpacked bytes, and
 * walks each worksheet's rows and cells as the library does to refuse a
 * cell address far down or far right. Anything malformed is
 * `unreadable`.
 */

/** The byte cap of an import file (D-687). */
export const MAX_FILE_BYTES = 2 * 1024 * 1024
/** Entries a workbook may hold (a plain workbook has about a dozen). */
const MAX_ENTRIES = 500
/** Bytes all entries may unpack to together. */
const MAX_UNPACKED_BYTES = 30 * 1024 * 1024
/** The last sheet row and column the reader builds. */
export const MAX_SHEET_ROWS = 50_000
export const MAX_SHEET_COLUMNS = 100

const LOCAL_HEADER = 0x04034b50
const CENTRAL_HEADER = 0x02014b50
const END_RECORD = 0x06054b50
const ZIP64_LOCATOR = 0x07064b50
const ZIP_SIGNATURE = Buffer.from([0x50, 0x4b, 0x03, 0x04])

interface ZipEntry {
  name: string
  method: number
  compressedSize: number
  size: number
  localOffset: number
}

function unreadable(): never {
  throw new ImportFileError('unreadable')
}

function u16(data: Buffer, at: number) {
  if (at < 0 || at + 2 > data.length) unreadable()
  return data.readUInt16LE(at)
}

function u32(data: Buffer, at: number) {
  if (at < 0 || at + 4 > data.length) unreadable()
  return data.readUInt32LE(at)
}

/** Extension, signature and byte cap; the first checks, before any unpacking. */
export function checkXlsxUpload(bytes: Buffer, fileName: string, maxBytes = MAX_FILE_BYTES) {
  if (bytes.length > maxBytes) {
    throw new ImportFileError('too_large', { max_mb: Math.round(maxBytes / (1024 * 1024)) })
  }
  if (extname(fileName).toLowerCase() !== '.xlsx') throw new ImportFileError('not_xlsx')
  if (bytes.length < 22 || !bytes.subarray(0, 4).equals(ZIP_SIGNATURE)) {
    throw new ImportFileError('not_xlsx')
  }
}

/** The central directory, read as fflate's `unzipSync` reads it. */
function zipEntries(data: Buffer): ZipEntry[] {
  let end = data.length - 22
  while (u32(data, end) !== END_RECORD) {
    end--
    if (end < 0 || data.length - end > 65558) unreadable()
  }
  if (end >= 20 && data.readUInt32LE(end - 20) === ZIP64_LOCATOR) unreadable()
  const count = u16(data, end + 8)
  if (count > MAX_ENTRIES) unreadable()
  let at = u32(data, end + 16)
  const entries: ZipEntry[] = []
  let total = 0
  for (let index = 0; index < count; index++) {
    if (u32(data, at) !== CENTRAL_HEADER) unreadable()
    const flags = u16(data, at + 8)
    const nameLength = u16(data, at + 28)
    if (at + 46 + nameLength > data.length) unreadable()
    const name = data
      .subarray(at + 46, at + 46 + nameLength)
      .toString(flags & 0x0800 ? 'utf8' : 'latin1')
    const entry: ZipEntry = {
      name,
      method: u16(data, at + 10),
      compressedSize: u32(data, at + 20),
      size: u32(data, at + 24),
      localOffset: u32(data, at + 42),
    }
    if (entry.method !== 0 && entry.method !== 8) unreadable()
    total += entry.size
    if (total > MAX_UNPACKED_BYTES) unreadable()
    entries.push(entry)
    at += 46 + nameLength + u16(data, at + 30) + u16(data, at + 32)
  }
  return entries
}

/** One entry's bytes, never more than its declared size. */
function entryBytes(data: Buffer, entry: ZipEntry): Buffer {
  if (u32(data, entry.localOffset) !== LOCAL_HEADER) unreadable()
  const start =
    entry.localOffset + 30 + u16(data, entry.localOffset + 26) + u16(data, entry.localOffset + 28)
  const stored = data.subarray(start, start + entry.compressedSize)
  if (stored.length !== entry.compressedSize) unreadable()
  if (entry.method === 0) return stored
  if (entry.size === 0) return Buffer.alloc(0)
  try {
    return inflateRawSync(stored, { maxOutputLength: entry.size })
  } catch {
    return unreadable()
  }
}

const COLUMN_LETTERS = /^([A-Z]{1,3})(\d{1,7})$/i
const SHEET_TAG = /<(\/?)(?:[A-Za-z_][\w.-]*:)?(row|c)(?=[\s/>])([^>]*?)(\/?)>/g
const ADDRESS = /\sr\s*=\s*["']([^"']*)["']/

function columnNumber(letters: string) {
  let number = 0
  for (const letter of letters.toUpperCase()) number = number * 26 + (letter.charCodeAt(0) - 64)
  return number
}

/**
 * Walks `<row>` and `<c>` as the library places them (a row or cell
 * without an address follows the one before) and refuses a row past
 * `MAX_SHEET_ROWS` or a column past `MAX_SHEET_COLUMNS`.
 */
export function checkSheetBounds(xml: string) {
  let previousRow = 0
  let rowNumber: number | undefined
  let previousCell: [number, number] = [0, 0]
  const tooFar = (row: number, column: number) => {
    if (row > MAX_SHEET_ROWS) throw new ImportFileError('too_many_rows', { max: MAX_SHEET_ROWS })
    if (column > MAX_SHEET_COLUMNS) {
      throw new ImportFileError('too_wide', { max: MAX_SHEET_COLUMNS })
    }
  }
  const closeRow = () => {
    const number = rowNumber ?? previousRow + 1
    tooFar(number, 0)
    previousRow = Math.max(previousRow, number)
    rowNumber = undefined
  }
  for (const match of xml.matchAll(SHEET_TAG)) {
    const [, closing, tag, attributes, selfClosing] = match
    const address = ADDRESS.exec(attributes)?.[1]
    if (tag === 'row') {
      if (closing) {
        closeRow()
        continue
      }
      rowNumber = undefined
      if (address !== undefined) {
        if (!/^\d{1,7}$/.test(address)) unreadable()
        rowNumber = Number(address)
      }
      if (selfClosing) closeRow()
      continue
    }
    if (closing) continue
    let cell: [number, number]
    if (address !== undefined) {
      const parts = COLUMN_LETTERS.exec(address)
      if (!parts) unreadable()
      cell = [Number(parts[2]), columnNumber(parts[1])]
    } else {
      const row = rowNumber ?? previousRow + 1
      cell = [row, previousCell[0] === row ? previousCell[1] + 1 : 1]
    }
    tooFar(cell[0], cell[1])
    rowNumber ??= cell[0]
    previousCell = cell
  }
}

/**
 * The zip bounds and every worksheet's cell bounds. Run after
 * `checkXlsxUpload`.
 */
export function checkXlsxContents(bytes: Buffer) {
  // Every `.xml` part with sheet data, wherever the workbook's links put it.
  let sheets = 0
  for (const entry of zipEntries(bytes)) {
    if (!entry.name.toLowerCase().endsWith('.xml')) continue
    const xml = entryBytes(bytes, entry).toString('utf8')
    if (!/<(?:[A-Za-z_][\w.-]*:)?sheetData[\s/>]/.test(xml)) continue
    sheets++
    checkSheetBounds(xml)
  }
  if (sheets === 0) unreadable()
}
