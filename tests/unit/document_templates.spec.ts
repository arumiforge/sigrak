import { test } from '@japa/runner'
import i18nManager from '@adonisjs/i18n/services/main'
import {
  documentBodyProblems,
  documentDefaultHashOf,
  documentFileDefaultOf,
  documentRegistry,
  FOOTER_KEY,
  LETTERHEAD_KEY,
  normaliseNip,
  SIGNATURE_KEY,
  SIGNERS_KEY,
  templateSideView,
  type Signer,
} from '#configuration/templates/documents'
import {
  checkLetterhead,
  imageOrientation,
  inspectImage,
  stripImageMetadata,
} from '#services/documents/letterhead'
import { firstDiagnostic } from '#services/documents/typst_compiler'
import { jpegHeader, jpegSegment, pngImage, withPngChunks } from '#tests/documents'

/**
 * Document templates (RS-76 part b, D-586, D-031): the frame parts'
 * rules, the signers' rules, the letterhead body and the image checks by
 * content.
 */

const t = (key: string, values?: Record<string, unknown>) => i18nManager.locale('id').t(key, values)

const rulesOf = (key: string, value: unknown) =>
  documentBodyProblems(key, value).map((problem) => [problem.path, problem.rule])

const principal = (overrides: Partial<Signer> = {}): Signer => ({
  role: 'principal',
  title: 'Kepala Sekolah',
  name: 'Siti Aminah',
  nip: null,
  ...overrides,
})

const other = (overrides: Partial<Signer> = {}): Signer => ({
  role: 'other',
  title: 'Wali Kelas',
  name: 'Budi Santoso',
  nip: null,
  ...overrides,
})

const SHA = 'a'.repeat(64)

const letterhead = (overrides: Record<string, unknown> = {}) => ({
  file: {
    path: `letterheads/s1/2026/12/${SHA}.png`,
    sha256: SHA,
    mime: 'image/png',
    width: 2400,
    height: 400,
    bytes: 1000,
    ...overrides,
  },
})

test.group('Document templates | frame parts', () => {
  test('the code defaults pass their own rules and have a stable hash', ({ assert }) => {
    for (const key of [FOOTER_KEY, SIGNATURE_KEY]) {
      const body = documentRegistry.get(key).defaultBody(t)
      assert.isNotNull(body, key)
      assert.deepEqual(rulesOf(key, body), [], key)
      assert.deepEqual(documentFileDefaultOf(key), body)
      assert.match(documentDefaultHashOf(key), /^[0-9a-f]{64}$/)
    }
    assert.deepEqual(documentFileDefaultOf(FOOTER_KEY), {
      text: '{nama_sekolah} | Dicetak {tanggal_cetak} | Halaman {halaman} dari {jumlah_halaman}',
    })
    // A school template has no default; its hash is still fixed.
    assert.isNull(documentFileDefaultOf(SIGNERS_KEY))
    assert.equal(documentDefaultHashOf(SIGNERS_KEY), documentDefaultHashOf(SIGNERS_KEY))
    assert.notEqual(documentDefaultHashOf(SIGNERS_KEY), documentDefaultHashOf(LETTERHEAD_KEY))
  })

  test('the footer needs {halaman}, knows only its fields and stays on one line', ({ assert }) => {
    assert.deepEqual(rulesOf(FOOTER_KEY, { text: 'Halaman {halaman}' }), [])
    assert.deepEqual(rulesOf(FOOTER_KEY, { text: 'Dicetak {tanggal_cetak}' }), [
      ['body', 'required_field'],
    ])
    assert.deepEqual(rulesOf(FOOTER_KEY, { text: 'Halaman {halaman} untuk {nama}' }), [
      ['text', 'unknown_field'],
    ])
    assert.includeDeepMembers(rulesOf(FOOTER_KEY, { text: 'Halaman {halaman}\nbaris dua' }), [
      ['text', 'line_break'],
    ])
  })

  test('the signature line knows {tempat} and {tanggal}; a wrong shape is invalid', ({
    assert,
  }) => {
    assert.deepEqual(
      rulesOf(SIGNATURE_KEY, { placeDate: '{tempat}, {tanggal}', acknowledgement: 'Mengetahui,' }),
      []
    )
    assert.deepEqual(
      rulesOf(SIGNATURE_KEY, { placeDate: '{tempat}, {halaman}', acknowledgement: 'Mengetahui,' }),
      [['placeDate', 'unknown_field']]
    )
    assert.deepEqual(rulesOf(SIGNATURE_KEY, { placeDate: '{tempat}' }), [['body', 'invalid_body']])
    assert.deepEqual(rulesOf(FOOTER_KEY, { text: 'Halaman {halaman}', extra: 1 }), [
      ['body', 'invalid_body'],
    ])
    assert.deepEqual(rulesOf(FOOTER_KEY, 'Halaman {halaman}'), [['body', 'invalid_body']])
  })
})

test.group('Document templates | signers', () => {
  test('the principal first, at most three, names and NIPs checked', ({ assert }) => {
    assert.deepEqual(rulesOf(SIGNERS_KEY, { signers: [principal()] }), [])
    assert.deepEqual(
      rulesOf(SIGNERS_KEY, {
        signers: [principal({ nip: '100000000000000001' }), other(), other({ name: 'Ani' })],
      }),
      []
    )
    assert.deepEqual(rulesOf(SIGNERS_KEY, { signers: [] }), [['signers', 'signers_count']])
    assert.deepEqual(rulesOf(SIGNERS_KEY, { signers: [principal(), other(), other(), other()] }), [
      ['signers', 'signers_count'],
    ])
    assert.deepEqual(rulesOf(SIGNERS_KEY, { signers: [other(), principal()] }), [
      ['signers.0.role', 'signer_role'],
      ['signers.1.role', 'signer_role'],
    ])
    assert.deepEqual(rulesOf(SIGNERS_KEY, { signers: [principal({ name: 'S' })] }), [
      ['signers.0.name', 'name_too_short'],
    ])
    assert.deepEqual(rulesOf(SIGNERS_KEY, { signers: [principal({ name: '' })] }), [
      ['signers.0.name', 'empty'],
    ])
    assert.deepEqual(rulesOf(SIGNERS_KEY, { signers: [principal({ name: 'Siti {nama}' })] }), [
      ['signers.0.name', 'name_braces'],
    ])
    assert.deepEqual(rulesOf(SIGNERS_KEY, { signers: [principal({ name: 'x'.repeat(151) })] }), [
      ['signers.0.name', 'too_long'],
    ])
    assert.deepEqual(rulesOf(SIGNERS_KEY, { signers: [principal({ nip: '12345' })] }), [
      ['signers.0.nip', 'nip_digits'],
    ])
    assert.deepEqual(
      rulesOf(SIGNERS_KEY, { signers: [principal({ title: 'Kepala {nama_sekolah}' })] }),
      [['signers.0.title', 'unknown_field']]
    )
    assert.deepEqual(rulesOf(SIGNERS_KEY, { signers: [{ role: 'principal', name: 'Siti' }] }), [
      ['body', 'invalid_body'],
    ])
  })

  test('a NIP keeps its digits only; empty is none', ({ assert }) => {
    assert.equal(normaliseNip('10000000 000000 0 001'), '100000000000000001')
    assert.isNull(normaliseNip(''))
    assert.isNull(normaliseNip('  '))
    assert.isNull(normaliseNip(null))
  })
})

test.group('Document templates | letterhead', () => {
  test('the body names a stored file of the right shape', ({ assert }) => {
    assert.deepEqual(rulesOf(LETTERHEAD_KEY, letterhead()), [])
    assert.deepEqual(rulesOf(LETTERHEAD_KEY, letterhead({ path: '../etc/passwd' })), [
      ['body', 'invalid_body'],
    ])
    assert.deepEqual(
      rulesOf(LETTERHEAD_KEY, letterhead({ path: `letterheads/s1/2026/12/${'b'.repeat(64)}.png` })),
      [['body', 'invalid_body']]
    )
    assert.deepEqual(rulesOf(LETTERHEAD_KEY, letterhead({ mime: 'image/gif' })), [
      ['body', 'invalid_body'],
    ])
    assert.deepEqual(rulesOf(LETTERHEAD_KEY, letterhead({ width: 1000, height: 200 })), [
      ['letterhead', 'image_too_narrow'],
    ])
    // Side views show the image route, never the storage path.
    const view = templateSideView(LETTERHEAD_KEY, letterhead()) as Record<string, unknown>
    assert.deepEqual(Object.keys(view).sort(), ['height', 'imageUrl', 'width'])
    assert.include(String(view.imageUrl), SHA)
    assert.notInclude(JSON.stringify(view), 'letterheads/')
  })

  test('an image is read by its content, never its name', ({ assert }) => {
    const png = pngImage(2400, 400)
    assert.deepEqual(inspectImage(png), {
      mime: 'image/png',
      width: 2400,
      height: 400,
      bytes: png.length,
    })
    const jpeg = jpegHeader(3000, 500)
    assert.deepEqual(inspectImage(jpeg), {
      mime: 'image/jpeg',
      width: 3000,
      height: 500,
      bytes: jpeg.length,
    })
    assert.deepEqual(checkLetterhead(png).problems, [])
    assert.deepEqual(checkLetterhead(jpeg).problems, [])

    const rules = (bytes: Uint8Array) => checkLetterhead(bytes).problems.map((p) => p.rule)
    assert.deepEqual(rules(Buffer.from('GIF89a not a letterhead')), ['image_type'])
    assert.deepEqual(rules(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>')), [
      'image_type',
    ])
    assert.deepEqual(rules(pngImage(1600, 300)), ['image_too_narrow'])
    assert.deepEqual(rules(pngImage(2000, 1000)), ['image_ratio'])
    assert.deepEqual(rules(pngImage(4500, 500)), ['image_ratio'])
    assert.deepEqual(rules(jpegHeader(9000, 1500)), ['image_too_wide'])
    // A PNG signature with a broken header.
    assert.deepEqual(rules(pngImage(2400, 400).subarray(0, 20)), ['image_unreadable'])
    const big = Buffer.concat([jpegHeader(2400, 400), Buffer.alloc(2 * 1024 * 1024)])
    assert.deepEqual(rules(big), ['image_too_big'])
  })

  test('a PNG keeps only the chunks it draws with', ({ assert }) => {
    const plain = pngImage(2400, 400)
    const tagged = Buffer.concat([
      withPngChunks(plain, [
        ['tEXt', 'Author\0Contoh Penulis'],
        ['sRGB', '\0'],
        ['iCCP', 'Profil contoh\0\0xyz'],
        ['eXIf', 'MM\0*GPS contoh'],
        ['tIME', '\x07\xea\x0c\x0f\x0a\x00\x00'],
        ['iTXt', 'Comment\0\0\0\0\0catatan'],
      ]),
      Buffer.from('sisa setelah IEND'),
    ])
    const clean = stripImageMetadata(tagged, 'image/png')
    assert.deepEqual(clean, withPngChunks(plain, [['sRGB', '\0']]))
    assert.notInclude(clean!.toString('latin1'), 'Contoh Penulis')
    // The ICC profile goes like JPEG APP2; sRGB stays.
    assert.notInclude(clean!.toString('latin1'), 'iCCP')
    assert.deepEqual(stripImageMetadata(plain, 'image/png'), plain)
    assert.deepEqual(checkLetterhead(tagged).problems, [])
    // Chunks that run past the end, or no IEND: unreadable.
    const rules = (bytes: Uint8Array) => checkLetterhead(bytes).problems.map((p) => p.rule)
    assert.deepEqual(rules(plain.subarray(0, plain.length - 12)), ['image_unreadable'])
    assert.deepEqual(rules(plain.subarray(0, plain.length - 20)), ['image_unreadable'])
  })

  test('an image EXIF asks to rotate is refused; upright or without EXIF passes', ({ assert }) => {
    /** EXIF data (a TIFF block, big- or little-endian) with one orientation entry. */
    const tiff = (orientation: number, little = false) => {
      const block = Buffer.alloc(26)
      block.write(little ? 'II' : 'MM', 0, 'latin1')
      const u16 = (value: number, at: number) =>
        little ? block.writeUInt16LE(value, at) : block.writeUInt16BE(value, at)
      const u32 = (value: number, at: number) =>
        little ? block.writeUInt32LE(value, at) : block.writeUInt32BE(value, at)
      u16(42, 2)
      u32(8, 4)
      u16(1, 8)
      u16(0x0112, 10)
      u16(3, 12)
      u32(1, 14)
      u16(orientation, 18)
      u32(0, 22)
      return block
    }
    const jpeg = (orientation: number, little = false) => {
      const plain = jpegHeader(2400, 400)
      const app1 = jpegSegment(
        0xe1,
        Buffer.concat([Buffer.from('Exif\0\0', 'latin1'), tiff(orientation, little)])
      )
      // Right after SOI and APP0 (2 + 18 bytes).
      return Buffer.concat([plain.subarray(0, 20), app1, plain.subarray(20)])
    }
    const rules = (bytes: Uint8Array) => checkLetterhead(bytes).problems.map((p) => p.rule)
    assert.equal(imageOrientation(jpeg(3), 'image/jpeg'), 3)
    assert.deepEqual(rules(jpeg(3)), ['image_rotated'])
    assert.deepEqual(rules(jpeg(6, true)), ['image_rotated'])
    assert.deepEqual(rules(jpeg(1)), [])
    assert.isNull(imageOrientation(jpegHeader(2400, 400), 'image/jpeg'))

    const png = (orientation: number) =>
      withPngChunks(pngImage(2400, 400), [['eXIf', tiff(orientation).toString('latin1')]])
    assert.equal(imageOrientation(png(8), 'image/png'), 8)
    assert.deepEqual(rules(png(8)), ['image_rotated'])
    assert.deepEqual(rules(png(1)), [])
    assert.isNull(imageOrientation(pngImage(2400, 400), 'image/png'))
  })

  test('a JPEG drops APP1–APP13, APP15 and comments; APP0 and APP14 stay', ({ assert }) => {
    const soi = Buffer.from([0xff, 0xd8])
    const eoi = Buffer.from([0xff, 0xd9])
    const app0 = jpegSegment(0xe0, 'JFIF\0\x01\x01\0\0\x01\0\x01\0\0')
    const adobe = jpegSegment(0xee, 'Adobe\0\x64\0\0\0\0\x01')
    const frame = jpegSegment(0xc0, Buffer.from([8, 0x01, 0x90, 0x09, 0x60, 1, 1, 0x11, 0]))
    const scan = jpegSegment(0xda, Buffer.from([1, 1, 0, 0, 63, 0]))
    // Entropy-coded data with a stuffed 0xFF and a restart marker.
    const data = Buffer.from([0x12, 0xff, 0x00, 0x34, 0xff, 0xd0, 0x56])
    const tagged = Buffer.concat([
      soi,
      app0,
      jpegSegment(0xe1, 'Exif\0\0GPS contoh'),
      jpegSegment(0xe2, 'ICC_PROFILE\0contoh'),
      jpegSegment(0xed, 'Photoshop 3.0\0contoh'),
      jpegSegment(0xfe, 'komentar contoh'),
      adobe,
      jpegSegment(0xef, 'contoh'),
      frame,
      scan,
      data,
      eoi,
      Buffer.from('gambar kedua setelah EOI'),
    ])
    const clean = stripImageMetadata(tagged, 'image/jpeg')
    assert.deepEqual(clean, Buffer.concat([soi, app0, adobe, frame, scan, data, eoi]))
    assert.notInclude(clean!.toString('latin1'), 'contoh')
    assert.deepEqual(inspectImage(clean!), {
      mime: 'image/jpeg',
      width: 2400,
      height: 400,
      bytes: clean!.length,
    })
    assert.deepEqual(checkLetterhead(tagged).problems, [])
    // A scan without its end, or a segment past the end: unreadable.
    const rules = (bytes: Uint8Array) => checkLetterhead(bytes).problems.map((p) => p.rule)
    assert.deepEqual(rules(Buffer.concat([soi, app0, frame, scan, data])), ['image_unreadable'])
    assert.deepEqual(
      rules(Buffer.concat([soi, app0, frame, jpegSegment(0xe1, 'x').subarray(0, 4)])),
      ['image_unreadable']
    )
  })
})

test.group('Document templates | Typst log', () => {
  test('only the first diagnostic is logged, at most 300 characters', ({ assert }) => {
    assert.equal(
      firstDiagnostic('\n  main.typ:1:9: error: unclosed delimiter\nframe.typ:2:1: error: other\n'),
      'main.typ:1:9: error: unclosed delimiter'
    )
    assert.lengthOf(firstDiagnostic(`main.typ:1:1: error: ${'x'.repeat(1000)}`)!, 300)
    assert.isUndefined(firstDiagnostic(undefined))
    assert.isUndefined(firstDiagnostic('\n \n'))
  })
})
