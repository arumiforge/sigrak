import { test } from '@japa/runner'

/**
 * Templat console (RS-76 part a, D-585): the body paths, the local
 * field and length rules, the chip preview, "Sisipkan isian", the URLs
 * with `?konteks=` (none for a Nasional-only template), the Wilayah
 * marks of a list row, the proposal body, the diff of a template item and
 * the menu entry. The inertia/ modules are loaded at run time (separate
 * TypeScript project).
 */
type EmailBody = {
  subject: string
  heading: string
  paragraphs: string[]
  actionLabel: string | null
  footnotes: string[]
}
type Body = EmailBody | { text: string }
type Field = { name: string; label: string; required: boolean }
type Target = {
  level: 'global' | 'province' | 'regency' | 'district'
  regionId: number | null
  regionName: string | null
}
type Detail = {
  source: 'default' | 'national' | 'region'
  sourceRegionName?: string | null
  status: 'active' | 'default_changed' | null
  currentBody: Body
}

const draft = (await import(`../../inertia/${'components/configuration/template_draft.ts'}`)) as {
  TEMPLATE_TEXT_MAX: number
  textsOf: (body: Body) => { path: string; value: string }[]
  textAt: (body: Body, path: string) => string | null
  withText: (body: Body, path: string, value: string) => Body
  withItemAdded: (body: EmailBody, part: 'paragraphs' | 'footnotes') => EmailBody
  withItemRemoved: (body: EmailBody, part: 'paragraphs' | 'footnotes', index: number) => EmailBody
  normaliseBody: (body: Body) => Body
  fieldsOf: (text: string) => string[]
  hasMalformedField: (text: string) => boolean
  localProblemsOf: (body: Body, fields: Field[]) => Record<string, unknown>[]
  segmentsOf: (text: string, fields: Field[]) => Record<string, unknown>[]
  sameBody: (a: Body, b: Body) => boolean
  templateNameOf: (key: string) => string
  draftChanges: (template: Detail, target: Target, draft: Body) => boolean
  canReset: (template: Pick<Detail, 'source' | 'sourceRegionName'>, target: Target) => boolean
  insertField: (
    text: string,
    start: number,
    end: number,
    name: string
  ) => { text: string; caret: number }
  templatesHref: (filters: Record<string, unknown>) => string
  templateHref: (
    key: string,
    target?: Pick<Target, 'level' | 'regionId'>,
    regional?: boolean
  ) => string
  regionMarksOf: (row: { regional: boolean; regionOverrides: number; regionFlagged: number }) => {
    overrides: number
    flagged: number
  }
  proposalOf: (
    key: string,
    target: Target,
    body: Body | null,
    startsAt?: string
  ) => Record<string, unknown>
  pathLabelOf: (path: string) => { key: string; number: number | null }
  bodyDiff: (
    old: unknown,
    next: unknown
  ) => { path: string; old: string | null; next: string | null }[]
}
const featureDraft = (await import(
  `../../inertia/${'components/configuration/feature_draft.ts'}`
)) as {
  historyHref: (key: string | null, subject?: string, page?: number) => string
}
const navigation = (await import(`../../inertia/${'lib/navigation.ts'}`)) as {
  consoleNav: (
    abilities: string[],
    sections: Record<string, string[]>
  ) => { key: string; href: string; label: string }[]
}

const fields: Field[] = [
  { name: 'nama', label: 'Nama penerima', required: false },
  { name: 'tautan', label: 'Tautan verifikasi', required: true },
]

const mail = (over: Partial<EmailBody> = {}): EmailBody => ({
  subject: 'Konfirmasi email Anda',
  heading: 'Halo, {nama}',
  paragraphs: ['Pilih tombol di bawah untuk konfirmasi.', 'Tautan: {tautan}'],
  actionLabel: 'Konfirmasi email',
  footnotes: ['Abaikan email ini kalau Anda tidak mendaftar.'],
  ...over,
})

const national: Target = { level: 'global', regionId: null, regionName: null }
const kudus: Target = { level: 'regency', regionId: 3319, regionName: 'Kabupaten Kudus' }

test.group('Templat | body', () => {
  test('every text has a path, in reading order', ({ assert }) => {
    assert.deepEqual(
      draft.textsOf(mail()).map((entry) => entry.path),
      ['subject', 'heading', 'paragraphs.0', 'paragraphs.1', 'actionLabel', 'footnotes.0']
    )
    assert.deepEqual(
      draft.textsOf(mail({ actionLabel: null, footnotes: [] })).map((entry) => entry.path),
      ['subject', 'heading', 'paragraphs.0', 'paragraphs.1']
    )
    assert.deepEqual(draft.textsOf({ text: 'Halo' }), [{ path: 'text', value: 'Halo' }])
  })

  test('a text is read and replaced by its path', ({ assert }) => {
    const body = draft.withText(mail(), 'paragraphs.1', 'Baru')
    assert.equal(draft.textAt(body, 'paragraphs.1'), 'Baru')
    assert.equal(draft.textAt(body, 'paragraphs.0'), 'Pilih tombol di bawah untuk konfirmasi.')
    assert.equal(draft.textAt(body, 'footnotes.4'), null)
    // A path the body does not have changes nothing.
    assert.deepEqual(draft.withText(mail(), 'paragraphs.9', 'x'), mail())
    assert.deepEqual(draft.withText({ text: 'a' }, 'text', 'b'), { text: 'b' })
  })

  test('paragraphs and notes are added at the end and removed by number', ({ assert }) => {
    assert.deepEqual(draft.withItemAdded(mail(), 'footnotes').footnotes.at(-1), '')
    assert.deepEqual(draft.withItemRemoved(mail(), 'paragraphs', 0).paragraphs, [
      'Tautan: {tautan}',
    ])
  })

  test('the body is stored trimmed with uniform line endings', ({ assert }) => {
    const body = draft.normaliseBody(mail({ heading: '  Halo\r\n{nama} ' })) as EmailBody
    assert.equal(body.heading, 'Halo\n{nama}')
    assert.isTrue(draft.sameBody(mail({ subject: ' Konfirmasi email Anda ' }), mail()))
  })
})

test.group('Templat | fields and checks', () => {
  test('fields are read once each; a stray brace is malformed', ({ assert }) => {
    assert.deepEqual(draft.fieldsOf('{nama} dan {tautan}, lagi {nama}'), ['nama', 'tautan'])
    assert.isFalse(draft.hasMalformedField('Halo {nama}'))
    assert.isTrue(draft.hasMalformedField('Halo {nama'))
    assert.isTrue(draft.hasMalformedField('Halo {Nama Lengkap}'))
    assert.isTrue(draft.hasMalformedField('Halo }'))
  })

  test('a good body has no local problem', ({ assert }) => {
    assert.deepEqual(draft.localProblemsOf(mail(), fields), [])
  })

  test('unknown, malformed and missing required fields are found', ({ assert }) => {
    const problems = draft.localProblemsOf(
      mail({ heading: 'Halo {sekolah}', paragraphs: ['Isi {nama'] }),
      fields
    )
    assert.deepInclude(problems, { path: 'heading', rule: 'unknown_field', names: ['sekolah'] })
    assert.deepInclude(problems, { path: 'paragraphs.0', rule: 'malformed_field' })
    assert.deepInclude(problems, { path: null, rule: 'required_field', names: ['tautan'] })
  })

  test('empty texts, a mail with no paragraph and texts over 2,000 characters', ({ assert }) => {
    const long = 'a'.repeat(draft.TEMPLATE_TEXT_MAX + 3)
    const problems = draft.localProblemsOf(
      mail({ subject: ' ', paragraphs: [], footnotes: [long, '{tautan}'] }),
      fields
    )
    assert.deepInclude(problems, { path: 'subject', rule: 'empty' })
    assert.deepInclude(problems, { path: null, rule: 'no_paragraph' })
    assert.deepInclude(problems, { path: 'footnotes.0', rule: 'too_long', count: 3 })
    assert.deepEqual(draft.localProblemsOf({ text: '' }, []), [{ path: 'text', rule: 'empty' }])
  })

  test('fields become chips with their labels', ({ assert }) => {
    assert.deepEqual(draft.segmentsOf('Halo {nama}, buka {lain}.', fields), [
      { type: 'text', value: 'Halo ' },
      { type: 'field', name: 'nama', label: 'Nama penerima' },
      { type: 'text', value: ', buka ' },
      { type: 'field', name: 'lain', label: 'lain' },
      { type: 'text', value: '.' },
    ])
  })

  test('Sisipkan isian puts the field at the caret or over the selection', ({ assert }) => {
    assert.deepEqual(draft.insertField('Halo !', 5, 5, 'nama'), { text: 'Halo {nama}!', caret: 11 })
    assert.deepEqual(draft.insertField('Halo Budi!', 5, 9, 'nama'), {
      text: 'Halo {nama}!',
      caret: 11,
    })
    assert.deepEqual(draft.insertField('Halo', 99, 99, 'nama'), { text: 'Halo{nama}', caret: 10 })
  })
})

test.group('Templat | change and reset', () => {
  test('a change differs from the template in force', ({ assert }) => {
    const detail: Detail = { source: 'default', status: null, currentBody: mail() }
    assert.isFalse(
      draft.draftChanges(detail, national, mail({ subject: 'Konfirmasi email Anda ' }))
    )
    assert.isTrue(draft.draftChanges(detail, national, mail({ subject: 'Baru' })))
  })

  test('a version whose default changed counts when saved again unchanged', ({ assert }) => {
    const detail: Detail = { source: 'national', status: 'default_changed', currentBody: mail() }
    assert.isTrue(draft.draftChanges(detail, national, mail()))
    // A Wilayah that follows Nasional holds no version of its own.
    assert.isFalse(draft.draftChanges(detail, kudus, mail()))
  })

  test('reset needs a version at this level', ({ assert }) => {
    assert.isTrue(draft.canReset({ source: 'national' }, national))
    assert.isFalse(draft.canReset({ source: 'default' }, national))
    assert.isFalse(draft.canReset({ source: 'national' }, kudus))
    assert.isTrue(draft.canReset({ source: 'region', sourceRegionName: null }, kudus))
    // A version inherited from the province is not the regency's own.
    assert.isFalse(draft.canReset({ source: 'region', sourceRegionName: 'Jawa Tengah' }, kudus))
  })

  test('an inherited Wilayah version flagged default_changed is no change here', ({ assert }) => {
    const detail: Detail = {
      source: 'region',
      sourceRegionName: 'Jawa Tengah',
      status: 'default_changed',
      currentBody: mail(),
    }
    assert.isFalse(draft.draftChanges(detail, kudus, mail()))
    assert.equal(
      draft.templateNameOf('mail.verify'),
      'configuration.templates.items.mail.verify.name'
    )
  })

  test('a proposal carries the target and the body as JSON, or the reset', ({ assert }) => {
    assert.deepEqual(draft.proposalOf('mail.verify', national, { text: ' Halo ' }), {
      key: 'mail.verify',
      level: 'global',
      body: '{"text":"Halo"}',
    })
    assert.deepEqual(draft.proposalOf('mail.verify', kudus, null, '2027-01-05T07:30'), {
      key: 'mail.verify',
      level: 'regency',
      region_id: 3319,
      reset: 1,
      starts_at: '2027-01-05T07:30',
    })
  })
})

test.group('Templat | URLs and change items', () => {
  test('the list URL carries only the filters that are set', ({ assert }) => {
    assert.equal(draft.templatesHref({ q: ' ', channel: '' }), '/templat')
    assert.equal(
      draft.templatesHref({ q: 'verifikasi', channel: 'email' }),
      '/templat?q=verifikasi&channel=email'
    )
  })

  test('the editor URL carries a Wilayah as the console context', ({ assert }) => {
    assert.equal(draft.templateHref('mail.verify'), '/templat/mail.verify')
    assert.equal(draft.templateHref('mail.verify', national), '/templat/mail.verify')
    assert.equal(
      draft.templateHref('mail.verify', kudus),
      '/templat/mail.verify?konteks=wilayah-3319'
    )
  })

  test('a Nasional-only template never opens in a Wilayah context', ({ assert }) => {
    assert.equal(draft.templateHref('mail.verify', kudus, false), '/templat/mail.verify')
    assert.equal(
      draft.templateHref('mail.invite', kudus, true),
      '/templat/mail.invite?konteks=wilayah-3319'
    )
  })

  test('a list row counts Wilayah versions and flags only for a regional template', ({
    assert,
  }) => {
    assert.deepEqual(
      draft.regionMarksOf({ regional: true, regionOverrides: 3, regionFlagged: 2 }),
      { overrides: 3, flagged: 2 }
    )
    // Nasional-only: no Wilayah count or flag, whatever the row says.
    assert.deepEqual(
      draft.regionMarksOf({ regional: false, regionOverrides: 3, regionFlagged: 2 }),
      { overrides: 0, flagged: 0 }
    )
    assert.deepEqual(
      draft.regionMarksOf({ regional: true, regionOverrides: 0, regionFlagged: 0 }),
      { overrides: 0, flagged: 0 }
    )
  })

  test('Riwayat versi links a template with subject=template', ({ assert }) => {
    assert.equal(
      featureDraft.historyHref('mail.verify', 'template'),
      '/pengaturan/riwayat?subject=template&key=mail.verify'
    )
  })

  test('paths read as Subjek, Paragraf 2, Label tombol', ({ assert }) => {
    assert.deepEqual(draft.pathLabelOf('subject'), { key: 'templates.paths.subject', number: null })
    assert.deepEqual(draft.pathLabelOf('paragraphs.1'), {
      key: 'templates.paths.paragraphs',
      number: 2,
    })
    assert.deepEqual(draft.pathLabelOf('actionLabel'), {
      key: 'templates.paths.action_label',
      number: null,
    })
  })

  test('a template item shows only the texts that changed, in reading order', ({ assert }) => {
    const next = mail({ subject: 'Baru', paragraphs: ['Pilih tombol di bawah untuk konfirmasi.'] })
    assert.deepEqual(draft.bodyDiff(mail(), next), [
      { path: 'subject', old: 'Konfirmasi email Anda', next: 'Baru' },
      { path: 'paragraphs.1', old: 'Tautan: {tautan}', next: null },
    ])
    // From the code default (no version) every text is new.
    assert.lengthOf(draft.bodyDiff(null, { text: 'Halo' }), 1)
    assert.deepEqual(draft.bodyDiff({ text: 'a' }, { text: 'a' }), [])
  })

  test('the entry opens with settings.view or message_templates.manage', ({ assert }) => {
    const sections = { system: ['templates'] }
    for (const ability of ['settings.view', 'message_templates.manage']) {
      const item = navigation.consoleNav([ability], sections).find((e) => e.key === 'templates')
      assert.equal(item?.href, '/templat')
      assert.equal(item?.label, 'nav.console.templates')
    }
    assert.isUndefined(
      navigation.consoleNav(['features.view'], sections).find((e) => e.key === 'templates')
    )
  })
})
