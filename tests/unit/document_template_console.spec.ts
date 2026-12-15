import { test } from '@japa/runner'

/**
 * Document and PDF templates in the UI (RS-76 part b, D-586): the print
 * frame parts in the Templat console (body paths, local rules, the list
 * URL with the kind, the diff of a signature item) and "Kop dan tanda
 * tangan" in Pengaturan sekolah (the letterhead checks before upload,
 * the signer rules, the proposal bodies, refusals by row, and the
 * letterhead and signer items on Ringkasan and Aktivitas). The inertia/
 * modules are loaded at run time (separate TypeScript project).
 */
type SignatureBody = { placeDate: string; acknowledgement: string }
type Body = SignatureBody | { text: string }
type Field = { name: string; label: string; required: boolean }
type Signer = { role: 'principal' | 'other'; title: string; name: string; nip: string | null }
type Rules = {
  minWidth: number
  maxWidth: number
  minRatio: number
  maxRatio: number
  maxBytes: number
  types: string[]
}
type Facts = { type: string | null; bytes: number; width: number | null; height: number | null }

const draft = (await import(`../../inertia/${'components/configuration/template_draft.ts'}`)) as {
  textsOf: (body: Body) => { path: string; value: string }[]
  withText: (body: Body, path: string, value: string) => Body
  normaliseBody: (body: Body) => Body
  isDocument: (template: { kind?: string; channel: string | null }) => boolean
  localProblemsOf: (body: Body, fields: Field[]) => Record<string, unknown>[]
  templatesHref: (filters: Record<string, unknown>) => string
  templateHref: (key: string, target?: unknown, regional?: boolean) => string
  regionMarksOf: (row: Record<string, unknown>) => { overrides: number; flagged: number }
  pathLabelOf: (path: string) => { key: string; number: number | null }
  bodyDiff: (
    old: unknown,
    next: unknown
  ) => { path: string; old: string | null; next: string | null }[]
}
const print = (await import(`../../inertia/${'components/configuration/print_draft.ts'}`)) as {
  imageTypeOf: (head: Uint8Array) => string | null
  storedSizeOf: (bytes: Uint8Array) => { width: number; height: number } | null
  letterheadProblemsOf: (facts: Facts, rules: Rules) => Record<string, unknown>[]
  ratioText: (ratio: number) => string
  sizeText: (bytes: number) => string
  initialSignersOf: (signers: Signer[], headTitle: string) => Signer[]
  normaliseSigners: (signers: Signer[]) => Signer[]
  signerProblemsOf: (signers: Signer[]) => { path: string; rule: string }[]
  sameSigners: (a: Signer[], b: Signer[]) => boolean
  withSignerAdded: (signers: Signer[]) => Signer[]
  withSignerRemoved: (signers: Signer[], index: number) => Signer[]
  withSignerChanged: (
    signers: Signer[],
    index: number,
    part: 'title' | 'name' | 'nip',
    value: string
  ) => Signer[]
  signersProposalOf: (signers: Signer[] | null) => Record<string, unknown>
  splitErrors: (errors: Record<string, string>) => {
    byPath: Record<string, string>
    general: string[]
  }
  isSchoolTemplateKey: (key: string) => boolean
  signersOf: (value: unknown) => Signer[] | null
  letterheadSideOf: (value: unknown) => { imageUrl: string; width: number; height: number } | null
  signersDiff: (
    old: unknown,
    next: unknown
  ) => { index: number; old: Signer | null; next: Signer | null }[]
}
const navigation = (await import(`../../inertia/${'lib/navigation.ts'}`)) as {
  consoleNav: (
    abilities: string[],
    sections: Record<string, string[]>
  ) => { key: string; href: string }[]
}

const footerFields: Field[] = [
  { name: 'nama_sekolah', label: 'Nama sekolah', required: false },
  { name: 'halaman', label: 'Nomor halaman', required: true },
  { name: 'jumlah_halaman', label: 'Jumlah halaman', required: false },
]

const rules: Rules = {
  minWidth: 2000,
  maxWidth: 8000,
  minRatio: 4,
  maxRatio: 8,
  maxBytes: 2097152,
  types: ['image/png', 'image/jpeg'],
}

const principal: Signer = {
  role: 'principal',
  title: 'Kepala Sekolah',
  name: 'Siti Aminah, S.Pd.',
  nip: '000000000000000001',
}
const clerk: Signer = { role: 'other', title: 'Bendahara', name: 'Yohanes Bria', nip: null }

test.group('Templat dokumen | print frame parts', () => {
  test('a signature body has two paths, a footer one', ({ assert }) => {
    const signature = { placeDate: '{tempat}, {tanggal}', acknowledgement: 'Mengetahui,' }
    assert.deepEqual(
      draft.textsOf(signature).map((entry) => entry.path),
      ['placeDate', 'acknowledgement']
    )
    assert.deepEqual(draft.withText(signature, 'acknowledgement', 'Menyetujui,'), {
      placeDate: '{tempat}, {tanggal}',
      acknowledgement: 'Menyetujui,',
    })
    assert.deepEqual(draft.withText(signature, 'text', 'x'), signature)
    assert.deepEqual(
      draft.normaliseBody({ placeDate: '  {tempat}\r\n', acknowledgement: ' Mengetahui, ' }),
      { placeDate: '{tempat}', acknowledgement: 'Mengetahui,' }
    )
  })

  test('a document is told by its kind or the missing channel', ({ assert }) => {
    assert.isTrue(draft.isDocument({ kind: 'document', channel: null }))
    assert.isTrue(draft.isDocument({ channel: null }))
    assert.isFalse(draft.isDocument({ kind: 'message', channel: 'email' }))
  })

  test('the footer keeps its required page number and known fields', ({ assert }) => {
    assert.deepEqual(
      draft.localProblemsOf({ text: 'Halaman {halaman} dari {jumlah_halaman}' }, footerFields),
      []
    )
    const found = draft
      .localProblemsOf({ text: '{nama_sekolah} {kelas}' }, footerFields)
      .map((problem) => problem.rule)
    assert.sameMembers(found, ['unknown_field', 'required_field'])
    assert.deepEqual(
      draft
        .localProblemsOf({ placeDate: '', acknowledgement: 'Mengetahui,' }, [])
        .map((problem) => [problem.path, problem.rule]),
      [['placeDate', 'empty']]
    )
  })

  test('the list URL carries the kind; the channel only for messages', ({ assert }) => {
    assert.equal(draft.templatesHref({ kind: 'message' }), '/templat')
    assert.equal(draft.templatesHref({ kind: 'document' }), '/templat?kind=document')
    assert.equal(
      draft.templatesHref({ kind: 'document', q: 'kaki', channel: 'email' }),
      '/templat?kind=document&q=kaki'
    )
    assert.equal(draft.templatesHref({ channel: 'email' }), '/templat?channel=email')
  })

  test('a frame part opens on Nasional and has no Wilayah marks', ({ assert }) => {
    const target = { level: 'regency', regionId: 3319 }
    assert.equal(
      draft.templateHref('print_frame.footer', target, false),
      '/templat/print_frame.footer'
    )
    assert.deepEqual(draft.regionMarksOf({ regionOverrides: 0 }), { overrides: 0, flagged: 0 })
  })

  test('signature paths read as their parts; the diff lists what changed', ({ assert }) => {
    assert.deepEqual(draft.pathLabelOf('placeDate'), {
      key: 'templates.paths.place_date',
      number: null,
    })
    assert.equal(draft.pathLabelOf('acknowledgement').key, 'templates.paths.acknowledgement')
    assert.deepEqual(
      draft.bodyDiff(
        { placeDate: '{tempat}, {tanggal}', acknowledgement: 'Mengetahui,' },
        { placeDate: '{tempat}, {tanggal}', acknowledgement: 'Menyetujui,' }
      ),
      [{ path: 'acknowledgement', old: 'Mengetahui,', next: 'Menyetujui,' }]
    )
    assert.lengthOf(
      draft.bodyDiff(null, { placeDate: '{tempat}', acknowledgement: 'Mengetahui,' }),
      2
    )
  })

  test('the Templat entry also opens with document_templates.manage', ({ assert }) => {
    const sections = { system: ['templates'] }
    const item = navigation
      .consoleNav(['document_templates.manage'], sections)
      .find((entry) => entry.key === 'templates')
    assert.equal(item?.href, '/templat')
  })
})

test.group('Kop dan tanda tangan | letterhead', () => {
  test('the type comes from the first bytes, not the name', ({ assert }) => {
    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0])
    const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0])
    const gif = new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61])
    assert.equal(print.imageTypeOf(png), 'image/png')
    assert.equal(print.imageTypeOf(jpeg), 'image/jpeg')
    assert.isNull(print.imageTypeOf(gif))
    assert.isNull(print.imageTypeOf(new Uint8Array([0x89, 0x50])))
  })

  test('the stored size comes from the PNG and JPEG headers, EXIF ignored', ({ assert }) => {
    // PNG: signature, IHDR length 13, "IHDR", width 2400, height 400.
    const png = new Uint8Array([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52, 0, 0,
      0x09, 0x60, 0, 0, 0x01, 0x90,
    ])
    assert.deepEqual(print.storedSizeOf(png), { width: 2400, height: 400 })
    // JPEG: SOI, an APP1 (EXIF) segment of 6 bytes, a DQT segment of 4, then SOF0
    // with height 400 and width 2400; an orientation tag in APP1 changes nothing.
    const jpeg = new Uint8Array([
      0xff, 0xd8, 0xff, 0xe1, 0, 6, 0x45, 0x78, 0x69, 0x66, 0xff, 0xdb, 0, 4, 0, 0, 0xff, 0xc0, 0,
      17, 8, 0x01, 0x90, 0x09, 0x60, 3,
    ])
    assert.deepEqual(print.storedSizeOf(jpeg), { width: 2400, height: 400 })
    // Progressive (SOF2) reads the same; DHT (C4) is not a frame header.
    const progressive = new Uint8Array([
      0xff, 0xd8, 0xff, 0xc4, 0, 4, 0, 0, 0xff, 0xc2, 0, 17, 8, 0x00, 0xc8, 0x07, 0xd0, 3,
    ])
    assert.deepEqual(print.storedSizeOf(progressive), { width: 2000, height: 200 })
    // A scan before any frame header, a cut-off file, and a GIF give null.
    assert.isNull(print.storedSizeOf(new Uint8Array([0xff, 0xd8, 0xff, 0xda, 0, 2, 0, 0])))
    assert.isNull(print.storedSizeOf(png.slice(0, 20)))
    assert.isNull(print.storedSizeOf(new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61])))
  })

  test('a good letterhead passes', ({ assert }) => {
    const facts = { type: 'image/png', bytes: 800_000, width: 2400, height: 400 }
    assert.deepEqual(print.letterheadProblemsOf(facts, rules), [])
  })

  test('wrong type, too big, too narrow and the wrong ratio are found', ({ assert }) => {
    const rulesOf = (facts: Facts) =>
      print.letterheadProblemsOf(facts, rules).map((problem) => problem.rule)
    assert.deepEqual(rulesOf({ type: null, bytes: 1000, width: null, height: null }), ['type'])
    assert.deepEqual(rulesOf({ type: 'image/jpeg', bytes: 3_000_000, width: 2400, height: 400 }), [
      'too_big',
    ])
    assert.deepEqual(rulesOf({ type: 'image/png', bytes: 1000, width: 1600, height: 300 }), [
      'too_narrow',
    ])
    // 3:1 is too tall, 10:1 too flat; 4:1 and 8:1 are the limits and pass.
    assert.deepEqual(rulesOf({ type: 'image/png', bytes: 1000, width: 2400, height: 800 }), [
      'ratio',
    ])
    assert.deepEqual(rulesOf({ type: 'image/png', bytes: 1000, width: 3000, height: 300 }), [
      'ratio',
    ])
    assert.deepEqual(rulesOf({ type: 'image/png', bytes: 1000, width: 2000, height: 500 }), [])
    assert.deepEqual(rulesOf({ type: 'image/png', bytes: 1000, width: 2400, height: 300 }), [])
    assert.deepEqual(rulesOf({ type: 'image/png', bytes: 1000, width: null, height: null }), [
      'unreadable',
    ])
  })

  test('a letterhead wider than maxWidth is found, maxWidth itself passes', ({ assert }) => {
    const problems = print.letterheadProblemsOf(
      { type: 'image/png', bytes: 1000, width: 8001, height: 1500 },
      rules
    )
    assert.deepEqual(problems, [{ rule: 'too_wide', width: 8001 }])
    assert.deepEqual(
      print.letterheadProblemsOf(
        { type: 'image/png', bytes: 1000, width: 8000, height: 1500 },
        rules
      ),
      []
    )
  })

  test('ratio and size read the Indonesian way', ({ assert }) => {
    assert.equal(print.ratioText(6.2), '6,2:1')
    assert.equal(print.ratioText(4), '4:1')
    assert.equal(print.sizeText(2097152), '2 MB')
    assert.equal(print.sizeText(1_500_000), '1,4 MB')
    assert.equal(print.sizeText(840 * 1024), '840 KB')
  })
})

test.group('Kop dan tanda tangan | signers', () => {
  test('a school without signers starts from the principal with its term', ({ assert }) => {
    assert.deepEqual(print.initialSignersOf([], 'Kepala Madrasah'), [
      { role: 'principal', title: 'Kepala Madrasah', name: '', nip: null },
    ])
    assert.deepEqual(print.initialSignersOf([principal, clerk], 'Kepala Sekolah'), [
      principal,
      clerk,
    ])
  })

  test('signers are stored trimmed, NIP without spaces, the first the principal', ({ assert }) => {
    assert.deepEqual(
      print.normaliseSigners([
        { role: 'other', title: ' Kepala Sekolah ', name: 'Siti ', nip: '0000 0000 0000 0000 01' },
        { role: 'principal', title: 'Bendahara', name: 'Yohanes', nip: '  ' },
      ]),
      [
        { role: 'principal', title: 'Kepala Sekolah', name: 'Siti', nip: '000000000000000001' },
        { role: 'other', title: 'Bendahara', name: 'Yohanes', nip: null },
      ]
    )
  })

  test('good signers pass; empty, short, two-line and NIP problems are found', ({ assert }) => {
    assert.deepEqual(print.signerProblemsOf([principal, clerk]), [])
    assert.deepEqual(
      print.signerProblemsOf([
        { ...principal, title: '', nip: '12345' },
        { ...clerk, name: 'A', title: 'Wali\nKelas' },
      ]),
      [
        { path: 'signers.0.title', rule: 'empty' },
        { path: 'signers.0.nip', rule: 'nip' },
        { path: 'signers.1.title', rule: 'multiline' },
        { path: 'signers.1.name', rule: 'too_short' },
      ]
    )
    assert.deepEqual(print.signerProblemsOf([{ ...principal, name: 'x'.repeat(151) }]), [
      { path: 'signers.0.name', rule: 'too_long' },
    ])
  })

  test('at most three signers; the principal cannot be removed', ({ assert }) => {
    const three = print.withSignerAdded(print.withSignerAdded([principal]))
    assert.lengthOf(three, 3)
    assert.lengthOf(print.withSignerAdded(three), 3)
    assert.deepEqual(print.withSignerRemoved(three, 0), three)
    assert.lengthOf(print.withSignerRemoved(three, 2), 2)
    assert.equal(print.withSignerChanged([principal], 0, 'nip', '')[0].nip, null)
    assert.equal(print.withSignerChanged([principal], 0, 'name', 'Budi')[0].name, 'Budi')
  })

  test('a change is told apart once stored', ({ assert }) => {
    assert.isTrue(print.sameSigners([principal], [{ ...principal, name: ' Siti Aminah, S.Pd. ' }]))
    assert.isFalse(print.sameSigners([principal], [principal, clerk]))
  })

  test('a proposal sends the signers as JSON, or the reset', ({ assert }) => {
    assert.deepEqual(print.signersProposalOf(null), { reset: 1 })
    const body = print.signersProposalOf([principal])
    assert.deepEqual(JSON.parse(body.signers as string), [principal])
  })

  test('refusals land on their row, the rest in one list', ({ assert }) => {
    assert.deepEqual(
      print.splitErrors({
        'signers.1.nip': 'NIP harus 18 angka.',
        'signers': 'Paling banyak tiga penanda tangan.',
      }),
      {
        byPath: { 'signers.1.nip': 'NIP harus 18 angka.' },
        general: ['Paling banyak tiga penanda tangan.'],
      }
    )
  })
})

test.group('Kop dan tanda tangan | change items', () => {
  test('the school template keys are known', ({ assert }) => {
    assert.isTrue(print.isSchoolTemplateKey('school_letterhead'))
    assert.isTrue(print.isSchoolTemplateKey('school_signers'))
    assert.isFalse(print.isSchoolTemplateKey('print_frame.footer'))
  })

  test('signers are read from a signers side', ({ assert }) => {
    assert.deepEqual(print.signersOf({ signers: [principal, clerk] }), [principal, clerk])
    assert.isNull(print.signersOf([clerk]))
    assert.isNull(print.signersOf(null))
    assert.isNull(print.signersOf('x'))
  })

  test('the letterhead side is its image URL and size', ({ assert }) => {
    const imageUrl = `/pengaturan-sekolah/kop/${'a'.repeat(64)}/gambar`
    assert.deepEqual(print.letterheadSideOf({ imageUrl, width: 2400, height: 400 }), {
      imageUrl,
      width: 2400,
      height: 400,
    })
    assert.isNull(print.letterheadSideOf({ file: { path: 'x' } }))
    assert.isNull(print.letterheadSideOf({ imageUrl: 'javascript:alert(1)' }))
    assert.isNull(print.letterheadSideOf(null))
  })

  test('the signer diff lists changed, added and removed rows', ({ assert }) => {
    const changed = { ...principal, name: 'Siti Aminah, M.Pd.' }
    assert.deepEqual(print.signersDiff({ signers: [principal, clerk] }, { signers: [changed] }), [
      { index: 0, old: principal, next: changed },
      { index: 1, old: clerk, next: null },
    ])
    assert.deepEqual(print.signersDiff(null, { signers: [principal] }), [
      { index: 0, old: null, next: principal },
    ])
    assert.deepEqual(print.signersDiff({ signers: [principal] }, { signers: [principal] }), [])
  })
})
