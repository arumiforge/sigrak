import { test } from '@japa/runner'
import type { Assert } from '@japa/assert'
import writeXlsxFile, { type Row } from 'write-excel-file/node'
import { readSheet } from 'read-excel-file/universal-single-thread'
import { crc32 } from 'node:zlib'
import { ImportFileError, type ImportFileReason } from '../../app/imports/errors.js'
import { readImportSheet, type ImportColumn } from '../../app/imports/sheet.js'
import { importTemplate } from '../../app/imports/template.js'
import {
  NumberText,
  dateOf,
  digitsOf,
  enumOf,
  headingKey,
  labelMap,
  textOf,
  yesNoOf,
} from '../../app/imports/values.js'
import {
  checkSheetBounds,
  checkTextLengths,
  MAX_CELL_TEXT,
  MAX_SHEET_COLUMNS,
} from '../../app/imports/xlsx_guard.js'

/**
 * The shared import reader (D-150, D-687): headings matched without
 * letter case, extra spaces, a trailing `*` or `:` and in any order,
 * with aliases; Ya/Tidak, enum labels, dates as text and as date
 * cells; NISN digits; the file checks (extension, zip signature, size,
 * unpacked size, sheet bounds, row cap).
 */

type Key = 'name' | 'nisn' | 'born' | 'active'
const COLUMNS: ImportColumn<Key>[] = [
  { key: 'name', heading: 'Nama', aliases: ['Nama Lengkap'], required: true },
  { key: 'nisn', heading: 'NISN' },
  { key: 'born', heading: 'Tanggal Lahir', aliases: ['Tgl Lahir'] },
  { key: 'active', heading: 'Aktif' },
]

function xlsx(rows: Row[]) {
  return writeXlsxFile(rows, { dateFormat: 'dd/mm/yyyy' }).toBuffer()
}

function read(bytes: Buffer, maxRows = 100, fileName = 'murid.xlsx') {
  return readImportSheet(bytes, fileName, COLUMNS, { maxRows })
}

async function refusedWith(
  assert: Assert,
  work: Promise<unknown> | (() => unknown),
  reason: ImportFileReason
) {
  try {
    await (typeof work === 'function' ? work() : work)
  } catch (error) {
    assert.instanceOf(error, ImportFileError)
    assert.equal((error as ImportFileError).reason, reason)
    return (error as ImportFileError).params
  }
  assert.fail(`expected ${reason}`)
}

/** A zip of text files, stored without compression. */
function storedZip(files: Record<string, string>) {
  const locals: Buffer[] = []
  const centrals: Buffer[] = []
  let offset = 0
  for (const [name, text] of Object.entries(files)) {
    const nameBytes = Buffer.from(name)
    const data = Buffer.from(text)
    const crc = crc32(data)
    const local = Buffer.alloc(30)
    local.writeUInt32LE(0x04034b50, 0)
    local.writeUInt16LE(20, 4)
    local.writeUInt32LE(crc, 14)
    local.writeUInt32LE(data.length, 18)
    local.writeUInt32LE(data.length, 22)
    local.writeUInt16LE(nameBytes.length, 26)
    const central = Buffer.alloc(46)
    central.writeUInt32LE(0x02014b50, 0)
    central.writeUInt16LE(20, 4)
    central.writeUInt16LE(20, 6)
    central.writeUInt32LE(crc, 16)
    central.writeUInt32LE(data.length, 20)
    central.writeUInt32LE(data.length, 24)
    central.writeUInt16LE(nameBytes.length, 28)
    central.writeUInt32LE(offset, 42)
    locals.push(local, nameBytes, data)
    centrals.push(central, nameBytes)
    offset += 30 + nameBytes.length + data.length
  }
  const directory = Buffer.concat(centrals)
  const end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50, 0)
  end.writeUInt16LE(locals.length / 3, 8)
  end.writeUInt16LE(locals.length / 3, 10)
  end.writeUInt32LE(directory.length, 12)
  end.writeUInt32LE(offset, 16)
  return Buffer.concat([...locals, directory, end])
}

/** A minimal workbook whose one sheet lives at `sheetPath` (under `xl/`). */
function workbookWithSheet(sheetPath: string, sheetData: string, sharedStrings?: string[]) {
  const main = 'http://schemas.openxmlformats.org'
  const strings: Record<string, string> = sharedStrings
    ? {
        'xl/sharedStrings.xml': `<?xml version="1.0"?><sst xmlns="${main}/spreadsheetml/2006/main">${sharedStrings.map((text) => `<si><t xml:space="preserve">${text}</t></si>`).join('')}</sst>`,
      }
    : {}
  const stringsLink = sharedStrings
    ? `<Relationship Id="rId2" Type="${main}/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/>`
    : ''
  return storedZip({
    ...strings,
    '[Content_Types].xml': `<?xml version="1.0"?><Types xmlns="${main}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/></Types>`,
    '_rels/.rels': `<?xml version="1.0"?><Relationships xmlns="${main}/package/2006/relationships"><Relationship Id="rId1" Type="${main}/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    'xl/workbook.xml': `<?xml version="1.0"?><workbook xmlns="${main}/spreadsheetml/2006/main" xmlns:r="${main}/officeDocument/2006/relationships"><sheets><sheet name="Data" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    'xl/_rels/workbook.xml.rels': `<?xml version="1.0"?><Relationships xmlns="${main}/package/2006/relationships"><Relationship Id="rId1" Type="${main}/officeDocument/2006/relationships/worksheet" Target="${sheetPath}"/>${stringsLink}</Relationships>`,
    [`xl/${sheetPath}`]: `<?xml version="1.0"?><worksheet xmlns="${main}/spreadsheetml/2006/main"><sheetData>${sheetData}</sheetData></worksheet>`,
  })
}

/** A zip's central directory entry sizes set to `size` (the first entry). */
function withDeclaredSize(bytes: Buffer, size: number) {
  const copy = Buffer.from(bytes)
  const central = copy.indexOf(Buffer.from([0x50, 0x4b, 0x01, 0x02]))
  copy.writeUInt32LE(size, central + 24)
  return copy
}

test.group('Imports | headings and rows', () => {
  test('headings match without case, extra spaces, a trailing * or :, in any order', async ({
    assert,
  }) => {
    assert.equal(headingKey('  TANGGAL   lahir * '), 'tanggal lahir')
    assert.equal(headingKey('Nama Orang Tua / Wali:'), 'nama orang tua/wali')

    const sheet = await read(
      await xlsx([
        ['  aktif:', 'nisn', 'NAMA*', 'Catatan lain'],
        ['Ya', '0012345678', 'Budi', 'diabaikan'],
      ])
    )
    assert.sameMembers(sheet.columns, ['active', 'nisn', 'name'])
    assert.deepEqual(sheet.rows[0].row, 2)
    assert.equal(sheet.rows[0].cells.name, 'Budi')
    assert.equal(sheet.rows[0].cells.active, 'Ya')
    assert.notProperty(sheet.rows[0].cells, 'born')
  })

  test('aliases are accepted and a title above the headings is fine', async ({ assert }) => {
    const sheet = await read(
      await xlsx([
        ['Data murid kelas 4'],
        [],
        ['Nama Lengkap', 'Tgl Lahir'],
        ['Ani', '31/01/2015'],
        [null, null],
        ['Budi', null],
      ])
    )
    assert.sameMembers(sheet.columns, ['name', 'born'])
    // Empty rows are skipped; row numbers are the sheet's.
    assert.deepEqual(
      sheet.rows.map((row) => row.row),
      [4, 6]
    )
  })

  test('a missing required heading, a heading twice and a file without rows are refused', async ({
    assert,
  }) => {
    const missing = await refusedWith(
      assert,
      read(await xlsx([['NISN'], ['0012345678']])),
      'missing_columns'
    )
    assert.equal(missing?.columns, 'Nama')
    const twice = await refusedWith(
      assert,
      read(
        await xlsx([
          ['Nama', 'NISN', 'nisn'],
          ['Ani', '1', '2'],
        ])
      ),
      'duplicate_column'
    )
    assert.equal(twice?.column, 'nisn')
    await refusedWith(assert, read(await xlsx([['Nama*', 'NISN']])), 'empty')
  })

  test('more data rows than the cap are refused', async ({ assert }) => {
    const rows: Row[] = [['Nama'], ['A1'], ['A2'], ['A3'], ['A4']]
    const fits = await read(await xlsx(rows), 4)
    assert.lengthOf(fits.rows, 4)
    const params = await refusedWith(assert, read(await xlsx(rows), 3), 'too_many_rows')
    assert.equal(params?.max, 3)
  })

  test('the template has the headings with * on required ones and reads back as empty', async ({
    assert,
  }) => {
    const template = await importTemplate(
      'Data Murid',
      COLUMNS.map((column) => ({
        ...column,
        width: 12,
        format: column.key === 'born' ? ('date' as const) : undefined,
      })),
      50
    )
    const [heading] = await readSheet(template)
    assert.deepEqual(heading, ['Nama*', 'NISN', 'Tanggal Lahir', 'Aktif'])
    await refusedWith(assert, read(template), 'empty')
  })
})

test.group('Imports | cell values', () => {
  test('dates: date cells, dd/mm/yyyy text, day numbers; impossible dates refused', async ({
    assert,
  }) => {
    const sheet = await read(
      await xlsx([
        ['Nama', 'Tanggal Lahir'],
        ['Ani', new Date(Date.UTC(2015, 0, 31))],
      ])
    )
    const fromCell = dateOf(sheet.rows[0].cells.born!)
    assert.isTrue(fromCell.ok)
    if (fromCell.ok) assert.equal(fromCell.value.toISODate(), '2015-01-31')

    for (const [cell, iso] of [
      ['31/01/2015', '2015-01-31'],
      [' 1-2-2015 ', '2015-02-01'],
      ['05.11.2014', '2014-11-05'],
      [new NumberText('42035'), '2015-01-31'],
    ] as const) {
      const parsed = dateOf(cell)
      assert.isTrue(parsed.ok, String(cell))
      if (parsed.ok) assert.equal(parsed.value.toISODate(), iso)
    }
    for (const cell of ['31/02/2015', '2015-01-31', 'kemarin', true, new NumberText('1.5')]) {
      const parsed = dateOf(cell)
      assert.isFalse(parsed.ok, String(cell))
      if (!parsed.ok) assert.equal(parsed.reason, 'date_format')
    }
  })

  test('Ya/Tidak and enum labels are read back; anything else is refused', ({ assert }) => {
    assert.deepEqual(yesNoOf('Ya'), { ok: true, value: true })
    assert.deepEqual(yesNoOf('  TIDAK '), { ok: true, value: false })
    assert.deepEqual(yesNoOf(true), { ok: true, value: true })
    assert.deepEqual(yesNoOf('mungkin'), { ok: false, reason: 'yes_no' })

    const labels = labelMap([
      ['Laki-laki', 'l'],
      ['Perempuan', 'p'],
      ['L', 'l'],
    ])
    assert.deepEqual(enumOf('laki laki', labels, ['Laki-laki', 'Perempuan']), {
      ok: true,
      value: 'l',
    })
    assert.deepEqual(enumOf(' l ', labels, []), { ok: true, value: 'l' })
    const refused = enumOf('Pria', labels, ['Laki-laki', 'Perempuan'])
    assert.deepEqual(refused, {
      ok: false,
      reason: 'not_in_list',
      params: { choices: 'Laki-laki, Perempuan' },
    })
  })

  test('NISN keeps its leading zeros, also from a number cell', async ({ assert }) => {
    const sheet = await read(
      await xlsx([
        ['Nama', 'NISN'],
        ['Ani', 12345678],
        ['Budi', '0012345678'],
        ['Cici', '12345678'],
      ])
    )
    const [ani, budi, cici] = sheet.rows.map((row) => digitsOf(row.cells.nisn!, 10))
    assert.deepEqual(ani, { ok: true, value: '0012345678' })
    assert.deepEqual(budi, { ok: true, value: '0012345678' })
    assert.deepEqual(cici, { ok: false, reason: 'digits', params: { length: 10 } })
    assert.isFalse(digitsOf(new NumberText('12345678901'), 10).ok)
    // Only two lost zeros are put back: a shorter number is a wrong NISN.
    assert.deepEqual(digitsOf(new NumberText('123456789'), 10), { ok: true, value: '0123456789' })
    assert.deepEqual(digitsOf(new NumberText('1234567'), 10), {
      ok: false,
      reason: 'digits',
      params: { length: 10 },
    })
    assert.isFalse(digitsOf(new NumberText('1.2E+9'), 10).ok)
  })

  test('text: outer spaces go, names squeeze inner spaces, the length is capped', ({ assert }) => {
    assert.deepEqual(textOf('  Siti   Aminah ', { max: 20, squeezeSpaces: true }), {
      ok: true,
      value: 'Siti Aminah',
    })
    assert.deepEqual(textOf(new NumberText('4501'), { max: 20 }), { ok: true, value: '4501' })
    assert.deepEqual(textOf('x'.repeat(21), { max: 20 }), {
      ok: false,
      reason: 'too_long',
      params: { max: 20 },
    })
    assert.deepEqual(textOf(true, { max: 20 }), { ok: false, reason: 'not_text' })
  })
})

test.group('Imports | file checks', () => {
  test('the extension and the zip signature are both checked', async ({ assert }) => {
    const csv = Buffer.from('Nama;NISN\r\nAni;0012345678\r\n')
    await refusedWith(assert, read(csv), 'not_xlsx')
    const good = await xlsx([['Nama'], ['Ani']])
    await refusedWith(assert, read(good, 100, 'murid.xls'), 'not_xlsx')
    await refusedWith(assert, read(good, 100, 'murid'), 'not_xlsx')
    // An old .xls renamed: the OLE signature, not a zip.
    const ole = Buffer.concat([Buffer.from('d0cf11e0a1b11ae1', 'hex'), Buffer.alloc(100)])
    await refusedWith(assert, read(ole), 'not_xlsx')
    const upper = await read(good, 100, 'MURID.XLSX')
    assert.lengthOf(upper.rows, 1)
  })

  test('a file over 2 MB is refused before it is opened', async ({ assert }) => {
    const big = Buffer.concat([
      Buffer.from([0x50, 0x4b, 0x03, 0x04]),
      Buffer.alloc(2 * 1024 * 1024),
    ])
    const params = await refusedWith(assert, read(big), 'too_large')
    assert.equal(params?.max_mb, 2)
  })

  test('a broken zip or one that declares a huge unpacked size is unreadable', async ({
    assert,
  }) => {
    const good = await xlsx([['Nama'], ['Ani']])
    await refusedWith(assert, read(good.subarray(0, good.length - 30)), 'unreadable')
    await refusedWith(assert, read(withDeclaredSize(good, 0x7fffffff)), 'unreadable')
    // A zip without any sheet.
    const noSheet = Buffer.concat([Buffer.from([0x50, 0x4b, 0x03, 0x04]), Buffer.alloc(40)])
    await refusedWith(assert, read(noSheet), 'unreadable')
  })

  test('cells far down or far right are refused before the sheet is built', async ({ assert }) => {
    await refusedWith(
      assert,
      () => checkSheetBounds('<sheetData><row r="1"><c r="A1"/><c r="A60000"/></row></sheetData>'),
      'too_many_rows'
    )
    await refusedWith(
      assert,
      () => checkSheetBounds('<x:sheetData><x:row r="1048576"/></x:sheetData>'),
      'too_many_rows'
    )
    await refusedWith(
      assert,
      () => checkSheetBounds('<sheetData><row><c r="XFD1"><v>1</v></c></row></sheetData>'),
      'too_wide'
    )
    // Cells without an address follow the one before.
    const many = `<sheetData><row>${'<c><v>1</v></c>'.repeat(MAX_SHEET_COLUMNS + 1)}</row></sheetData>`
    await refusedWith(assert, () => checkSheetBounds(many), 'too_wide')
    assert.doesNotThrow(() =>
      checkSheetBounds('<sheetData><row r="2"><c r="J2"/></row><row/></sheetData>')
    )

    const wide = await xlsx([['Nama', ...Array.from({ length: MAX_SHEET_COLUMNS }, () => 'x')]])
    await refusedWith(assert, read(wide), 'too_wide')
  })
  test('a > inside a quoted attribute, a prefixed r or odd markup cannot hide an address', async ({
    assert,
  }) => {
    const bounds = (xml: string) => () => checkSheetBounds(`<sheetData>${xml}</sheetData>`)
    await refusedWith(
      assert,
      bounds('<row x=">" r="70000"><c x=">" r="A70000"/></row>'),
      'too_many_rows'
    )
    await refusedWith(assert, bounds(`<row><c x='a>b' r="DA1"/></row>`), 'too_wide')
    // A comment, CDATA or processing instruction is skipped as the parser skips it.
    await refusedWith(assert, bounds('<!-- <c x=" --><row><c r="DA1"/></row><?pi "?>'), 'too_wide')
    // What the library would read differently is refused outright.
    for (const xml of [
      '<row><c r="A1" x:r="DA1"/></row>',
      '<row><c r = "A1"/></row>',
      '<row><c r=A1/></row>',
      '<row><c r="&#68;A1"/></row>',
      '<row><c r="A1"x="1"/></row>',
      '<row><c r="A1" r="DA1"/></row>',
      '<!DOCTYPE x [<!ENTITY a "b">]><row/>',
      '<row><c r="A1" x="/>',
    ]) {
      await refusedWith(assert, bounds(xml), 'unreadable')
    }
    assert.doesNotThrow(
      bounds(
        '<x:row r="1" spans="1:2" x14ac:dyDescent="0.25"><x:c r="B1" t="s"><x:v>0</x:v></x:c></x:row>'
      )
    )
  })

  test('a sheet stored under any name is bounded, also one linked as .xml.rels', async ({
    assert,
  }) => {
    const header = '<row r="1"><c r="A1" t="inlineStr"><is><t>Nama</t></is></c></row>'
    const far = `${header}<row r="60000"><c r="A60000" t="inlineStr"><is><t>Ani</t></is></c></row>`
    await refusedWith(
      assert,
      read(workbookWithSheet('worksheets/s.xml.rels', far)),
      'too_many_rows'
    )
    await refusedWith(assert, read(workbookWithSheet('worksheets/s.bin', far)), 'too_many_rows')
    const near = `${header}<row r="2"><c r="A2" t="inlineStr"><is><t>Ani</t></is></c></row>`
    const sheet = await read(workbookWithSheet('worksheets/s.xml.rels', near))
    assert.lengthOf(sheet.rows, 1)
  })
  test('a long text is refused before any cell is looked at, also a shared one', async ({
    assert,
  }) => {
    const header = '<row><c t="s"><v>0</v></c></row>'
    const many = '<row><c t="s"><v>1</v></c></row>'.repeat(2000)
    // Over the raw cap: refused by the guard without reading the sheet.
    const huge = workbookWithSheet('worksheets/sheet1.xml', header + many, [
      'Nama',
      ' '.repeat(50_000) + 'x',
    ])
    const params = await refusedWith(assert, read(huge), 'text_too_long')
    assert.deepEqual(params, { max: MAX_CELL_TEXT })
    // Under the raw cap but over the cell cap once read: refused before any squeeze.
    const long = workbookWithSheet('worksheets/sheet1.xml', header + many, [
      'Nama',
      '&amp;'.repeat(1500),
    ])
    const started = performance.now()
    await refusedWith(assert, read(long), 'text_too_long')
    assert.isBelow(performance.now() - started, 2000)
    // An inline string, rich-text runs together, CDATA: all counted.
    const raw = 'a'.repeat(10_001)
    for (const xml of [
      `<sheetData><row><c t="inlineStr"><is><t>${raw}</t></is></c></row></sheetData>`,
      `<sst><si>${'<r><t>aaaaaaaaaa</t></r>'.repeat(1001)}</si></sst>`,
      `<sst><si><t><![CDATA[${'a<'.repeat(5001)}]]></t></si></sst>`,
    ]) {
      await refusedWith(assert, () => checkTextLengths(xml), 'text_too_long')
    }
    assert.doesNotThrow(() => checkTextLengths(`<sst><si><t>${'a'.repeat(1000)}</t></si></sst>`))
    // A cell of exactly the cap is read.
    const fits = workbookWithSheet(
      'worksheets/sheet1.xml',
      header + '<row><c t="s"><v>1</v></c></row>',
      ['Nama', 'b'.repeat(MAX_CELL_TEXT)]
    )
    const fitting = await read(fits)
    assert.lengthOf(fitting.rows, 1)
  })

  test('control characters in text are refused; tabs and line breaks are not', async ({
    assert,
  }) => {
    assert.deepEqual(textOf('Jl\u0000an', { max: 50 }), { ok: false, reason: 'control_chars' })
    assert.deepEqual(textOf('a\u001fb', { max: 50 }), { ok: false, reason: 'control_chars' })
    assert.deepEqual(textOf('Jalan\nMelati', { max: 50 }), { ok: true, value: 'Jalan\nMelati' })
    assert.deepEqual(textOf('Budi\tSantoso', { max: 50, squeezeSpaces: true }), {
      ok: true,
      value: 'Budi Santoso',
    })
    // Excel's escape `_x0000_` is read as NUL by the library and refused here.
    const sheet = await read(
      workbookWithSheet(
        'worksheets/sheet1.xml',
        '<row><c t="inlineStr"><is><t>Nama</t></is></c></row><row><c t="inlineStr"><is><t>Jl_x0000_an</t></is></c></row>'
      )
    )
    assert.deepEqual(textOf(sheet.rows[0].cells.name!, { max: 50 }), {
      ok: false,
      reason: 'control_chars',
    })
  })
})
