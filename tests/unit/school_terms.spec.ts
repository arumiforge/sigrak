import { test } from '@japa/runner'

/**
 * Istilah in Pengaturan sekolah (RS-75 part c, D-581, D-584): where the
 * term in force comes from, the draft rules, the `text` item of the
 * school draft and the refusal messages. The inertia/ module is loaded
 * at run time (separate TypeScript project).
 */
type Source = 'school' | 'national' | 'profile' | 'default'
type Row = {
  key: string
  defaultText: string
  nationalText: string | null
  schoolText: string | null
  inForce: string | { text: string; source: Source }
  status: 'active' | 'default_changed' | 'orphaned' | null
  placeholders: string[]
  pendingRequestId: number | null
}

const terms = (await import(`../../inertia/${'components/configuration/term_draft.ts'}`)) as {
  TERM_CHECK_PATH: string
  TERM_PREVIEW_PATH: string
  TERM_PREVIEW_END_PATH: string
  termInForce: (row: Row) => string
  termSourceOf: (row: Row) => Source
  termFlagged: (row: Row) => boolean
  termNameOf: (key: string) => { term: string; variant: string | null }
  isTermKey: (key: string) => boolean
  initialTermDraftOf: (row: Row) => string
  termDraftChanges: (row: Row, draft: string) => boolean
  termCanReset: (row: Row) => boolean
  termEditable: (row: Row, canPropose: boolean) => boolean
  termItemOf: (key: string, draft: string | null) => { items: Record<string, unknown>[] }
  refusalMessagesOf: (errors: Record<string, string | string[] | undefined>) => string[]
  previewRefusalOf: (body: unknown) => string | null
}

const row = (over: Partial<Row> = {}): Row => ({
  key: 'common.terms.homeroom_teacher.sd',
  defaultText: 'Guru kelas',
  nationalText: null,
  schoolText: null,
  inForce: 'Guru kelas',
  status: null,
  placeholders: [],
  pendingRequestId: null,
  ...over,
})

test.group('Istilah sekolah | term rows', () => {
  test('the routes are the ones of the school settings', ({ assert }) => {
    assert.equal(terms.TERM_CHECK_PATH, '/pengaturan-sekolah/istilah/periksa')
    assert.equal(terms.TERM_PREVIEW_PATH, '/pengaturan-sekolah/istilah/pratinjau')
    assert.equal(terms.TERM_PREVIEW_END_PATH, '/pengaturan-sekolah/istilah/pratinjau/akhiri')
  })

  test('the source is the active school term, then Nasional, then the default', ({ assert }) => {
    assert.equal(terms.termSourceOf(row()), 'default')
    assert.equal(terms.termSourceOf(row({ nationalText: 'Wali' })), 'national')
    assert.equal(
      terms.termSourceOf(row({ nationalText: 'Wali', schoolText: 'Guru wali', status: 'active' })),
      'school'
    )
    // A flagged school term is not applied (D-581).
    assert.equal(
      terms.termSourceOf(row({ schoolText: 'Guru wali', status: 'default_changed' })),
      'default'
    )
  })

  test('the server may send the text in force with its source', ({ assert }) => {
    const sent = row({ inForce: { text: 'Wali kelas', source: 'profile' } })
    assert.equal(terms.termSourceOf(sent), 'profile')
    assert.equal(terms.termInForce(sent), 'Wali kelas')
    assert.equal(terms.termInForce(row()), 'Guru kelas')
  })

  test('a key is read as term and variant', ({ assert }) => {
    assert.deepEqual(terms.termNameOf('common.terms.homeroom_teacher.sd'), {
      term: 'homeroom_teacher',
      variant: 'sd',
    })
    assert.deepEqual(terms.termNameOf('common.terms.principal'), {
      term: 'principal',
      variant: null,
    })
    assert.isTrue(terms.isTermKey('common.terms.homeroom_teacher.sd'))
    assert.isFalse(terms.isTermKey('common.terms.'))
    assert.isFalse(terms.isTermKey('nav.home'))
  })

  test('flags, reset and editing', ({ assert }) => {
    assert.isTrue(terms.termFlagged(row({ schoolText: 'x', status: 'default_changed' })))
    assert.isTrue(terms.termFlagged(row({ schoolText: 'x', status: 'orphaned' })))
    assert.isFalse(terms.termFlagged(row({ schoolText: 'x', status: 'active' })))
    assert.isFalse(terms.termCanReset(row()))
    assert.isTrue(terms.termCanReset(row({ schoolText: 'Guru wali', status: 'active' })))
    assert.isTrue(terms.termEditable(row(), true))
    assert.isFalse(terms.termEditable(row(), false))
    assert.isFalse(terms.termEditable(row({ pendingRequestId: 12 }), true))
  })
})

test.group('Istilah sekolah | draft', () => {
  test('the editor starts from the school term, else the term in force', ({ assert }) => {
    assert.equal(terms.initialTermDraftOf(row({ inForce: 'Wali kelas' })), 'Wali kelas')
    assert.equal(
      terms.initialTermDraftOf(row({ schoolText: 'Guru wali', status: 'active' })),
      'Guru wali'
    )
  })

  test('only a different, non-empty text is a change', ({ assert }) => {
    assert.isFalse(terms.termDraftChanges(row(), '  Guru kelas '))
    assert.isFalse(terms.termDraftChanges(row(), '   '))
    assert.isTrue(terms.termDraftChanges(row(), 'Guru wali'))
    const own = row({ schoolText: 'Guru wali', status: 'active', inForce: 'Guru wali' })
    assert.isFalse(terms.termDraftChanges(own, 'Guru wali'))
    assert.isTrue(terms.termDraftChanges(own, 'Wali kelas'))
  })

  test('a flagged school term saved unchanged is a change (D-568)', ({ assert }) => {
    const flagged = row({ schoolText: 'Guru wali', status: 'default_changed' })
    assert.isTrue(terms.termDraftChanges(flagged, 'Guru wali'))
  })

  test('the draft item is a text item, trimmed, or a clear', ({ assert }) => {
    assert.deepEqual(terms.termItemOf('common.terms.homeroom_teacher.sd', ' Guru wali\r\n'), {
      items: [{ subject: 'text', key: 'common.terms.homeroom_teacher.sd', value: 'Guru wali' }],
    })
    assert.deepEqual(terms.termItemOf('common.terms.homeroom_teacher.sd', null), {
      items: [{ subject: 'text', key: 'common.terms.homeroom_teacher.sd', clear: true }],
    })
  })

  test('refusals are read from any field, once each', ({ assert }) => {
    assert.deepEqual(
      terms.refusalMessagesOf({
        'items.0.value': 'Hapus spasi ganda.',
        'items': ['Hapus spasi ganda.', 'Tulis dengan EYD V.'],
        'key': undefined,
      }),
      ['Hapus spasi ganda.', 'Tulis dengan EYD V.']
    )
  })

  test('a refused preview brings its problem messages, once each', ({ assert }) => {
    const message = 'Tidak ada halaman yang bisa menampilkan istilah ini untuk Anda.'
    assert.equal(
      terms.previewRefusalOf({
        problems: [
          { rule: 'no_preview_page', message },
          { rule: 'no_preview_page', message },
        ],
      }),
      message
    )
    assert.isNull(terms.previewRefusalOf({ problems: [] }))
    assert.isNull(terms.previewRefusalOf({ problems: [{ rule: 'x' }, { message: '  ' }] }))
    assert.isNull(terms.previewRefusalOf({}))
    assert.isNull(terms.previewRefusalOf(null))
    assert.isNull(terms.previewRefusalOf('Forbidden'))
  })
})
