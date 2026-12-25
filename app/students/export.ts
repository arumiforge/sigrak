import writeXlsxFile, { type Cell } from 'write-excel-file/node'
import { formatPhone } from '#accounts/phone'
import { IMPORT_LANG, importColumns, type ImportField, type Translate } from './import.js'
import type { ExportPupil } from './pupils.js'

/**
 * The pupil list as an `.xlsx` in the import's layout (D-150, D-694):
 * the same columns and headings, the import's labels for gender and
 * religion, real date cells, and codes as text cells, so the import
 * reads the file back with every row unchanged. Built in memory, never
 * stored.
 */

/** Midnight UTC of a `YYYY-MM-DD` day, which the writer turns into that day's date cell. */
const dateCell = (iso: string) => new Date(`${iso}T00:00:00Z`)

function valueOf(pupil: ExportPupil, field: ImportField, t: Translate): string | Date | null {
  switch (field) {
    case 'gender':
      return t(`${IMPORT_LANG}.values.gender.${pupil.gender}`)
    case 'religion':
      return pupil.religion ? t(`${IMPORT_LANG}.values.religion.${pupil.religion}`) : null
    case 'birthDate':
      return pupil.birthDate ? dateCell(pupil.birthDate) : null
    case 'parentWhatsapp':
      return formatPhone(pupil.parentWhatsapp)
    default:
      return pupil[field]
  }
}

export async function exportWorkbook(pupils: ExportPupil[], t: Translate): Promise<Buffer> {
  const columns = importColumns(t)
  const heading: Cell[] = columns.map((column) => ({
    value: column.required ? `${column.heading}*` : column.heading,
    fontWeight: 'bold' as const,
  }))
  const rows = pupils.map((pupil) =>
    columns.map((column): Cell => {
      const value = valueOf(pupil, column.key, t)
      if (value === null) return null
      if (value instanceof Date) return { value, type: Date, format: 'dd/mm/yyyy' }
      // Always a text cell: "=1+1" in a name is text, and a NISN keeps its zeros.
      return column.format === 'text'
        ? { value, type: String, format: '@' }
        : { value, type: String }
    })
  )
  return writeXlsxFile([heading, ...rows], {
    sheet: t(`${IMPORT_LANG}.template.sheet`).slice(0, 31),
    columns: columns.map((column) => ({ width: column.width })),
    dateFormat: 'dd/mm/yyyy',
    stickyRowsCount: 1,
  }).toBuffer()
}
