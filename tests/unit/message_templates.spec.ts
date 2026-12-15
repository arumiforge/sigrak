import { test } from '@japa/runner'
import { whatsAppUrl } from '#accounts/phone'
import {
  bodyHash,
  bodyProblems,
  parseBody,
  previewOf,
  renderEmail,
  renderText,
  sameBody,
  type EmailBody,
} from '#configuration/templates/body'
import { templateStructuralRefusal } from '#configuration/templates/flow'
import {
  defaultHashOf,
  fileDefaultOf,
  templateNameKey,
  templateRegistry,
} from '#configuration/templates/registry'
import i18nManager from '@adonisjs/i18n/services/main'

/**
 * Message templates (RS-76 part a, D-585): the body shape, the rules a
 * saved body must pass, the preview segments and the rendering the
 * mails and WhatsApp links use.
 */

const RESET = 'email.password_reset'

function mail(overrides: Partial<EmailBody> = {}): EmailBody {
  return {
    subject: 'Buat kata sandi baru',
    heading: 'Halo, {nama}',
    paragraphs: ['Tekan tombol di bawah.'],
    actionLabel: 'Buat kata sandi',
    footnotes: ['Berlaku sampai {batas_waktu} WIB.'],
    ...overrides,
  }
}

const rulesOf = (body: EmailBody, key = RESET) =>
  bodyProblems(body, templateRegistry.get(key)).map((problem) => [problem.path, problem.rule])

test.group('Message templates | registry and defaults', () => {
  test('every code default passes its own rules and has a name and field labels', ({ assert }) => {
    const i18n = i18nManager.locale('id')
    assert.isAbove(templateRegistry.all().length, 10)
    for (const definition of templateRegistry.all()) {
      const body = fileDefaultOf(definition.key)
      assert.deepEqual(bodyProblems(body, definition), [], definition.key)
      assert.isNotNull(parseBody(definition.channel, body), definition.key)
      assert.isTrue(i18n.hasMessage(templateNameKey(definition.key)), definition.key)
      assert.isTrue(
        i18n.hasMessage(`configuration.templates.items.${definition.key}.description`),
        definition.key
      )
      for (const field of definition.fields) {
        assert.isTrue(i18n.hasMessage(`configuration.templates.fields.${field.name}`), field.name)
      }
      assert.match(defaultHashOf(definition.key), /^[0-9a-f]{64}$/)
    }
  })

  test('the hash reads the body, not its key order or line endings', ({ assert }) => {
    const body = mail()
    const shuffled = {
      footnotes: body.footnotes,
      actionLabel: body.actionLabel,
      paragraphs: body.paragraphs,
      heading: body.heading,
      subject: body.subject,
    }
    assert.equal(bodyHash(body), bodyHash(shuffled))
    assert.notEqual(bodyHash(body), bodyHash(mail({ heading: 'Halo' })))
    assert.isTrue(sameBody(body, parseBody('email', { ...body, heading: ' Halo, {nama}\r\n' })!))
  })

  test('structural refusals: unknown key, level and region, body shape', ({ assert }) => {
    const global = { level: 'global' }
    assert.equal(
      templateStructuralRefusal({ key: 'email.nothing', target: global })?.reason,
      'unknown_template'
    )
    assert.equal(
      templateStructuralRefusal({ key: RESET, target: { level: 'school', schoolId: 1 } })?.reason,
      'level_not_allowed'
    )
    assert.equal(
      templateStructuralRefusal({ key: RESET, target: { level: 'regency' }, clear: true })?.reason,
      'invalid_value'
    )
    assert.isNull(
      templateStructuralRefusal({
        key: RESET,
        target: { level: 'regency', regionId: 3 },
        clear: true,
      })
    )
    const shape = templateStructuralRefusal({ key: RESET, target: global, body: { text: 'Halo' } })
    assert.equal(shape?.reason, 'copy_check')
    assert.deepEqual(
      shape?.problems?.map((problem) => problem.rule),
      ['invalid_body']
    )
    assert.isNull(templateStructuralRefusal({ key: RESET, target: global, body: mail() }))
  })
})

test.group('Message templates | body rules', () => {
  test('the shape is strict: known keys, strings, at most 12 paragraphs and 6 notes', ({
    assert,
  }) => {
    assert.isNull(parseBody('email', { ...mail(), extra: 'x' }))
    assert.isNull(parseBody('email', { ...mail(), paragraphs: 'Satu' }))
    assert.isNull(parseBody('email', { ...mail(), paragraphs: [1] }))
    assert.isNull(parseBody('email', { ...mail(), paragraphs: Array(13).fill('Satu.') }))
    assert.isNull(parseBody('email', { ...mail(), footnotes: Array(7).fill('Satu.') }))
    assert.isNull(parseBody('email', { text: 'Halo' }))
    assert.isNull(parseBody('whatsapp', { text: 'Halo', extra: 1 }))
    assert.isNull(parseBody('whatsapp', ['Halo']))
    assert.deepEqual(parseBody('whatsapp', { text: '  Halo\r\nApa kabar ' }), {
      text: 'Halo\nApa kabar',
    })
  })

  test('each text is checked: empty, length, fields well-formed and from the whitelist', ({
    assert,
  }) => {
    assert.deepEqual(rulesOf(mail()), [])
    assert.deepEqual(rulesOf(mail({ subject: '' })), [['subject', 'empty']])
    assert.deepEqual(rulesOf(mail({ paragraphs: ['a'.repeat(2001)] })), [
      ['paragraphs.0', 'too_long'],
    ])
    assert.deepEqual(rulesOf(mail({ heading: 'Halo, {nama' })), [['heading', 'malformed_field']])
    assert.deepEqual(rulesOf(mail({ heading: 'Halo, {Nama}' })), [['heading', 'malformed_field']])
    const unknown = bodyProblems(
      mail({ paragraphs: ['Sekolah {nama_sekolah}.'] }),
      templateRegistry.get(RESET)
    )
    assert.deepEqual(
      unknown.map((problem) => [problem.path, problem.rule, problem.params]),
      [['paragraphs.0', 'unknown_field', { names: '{nama_sekolah}' }]]
    )
  })

  test('the whole body: a paragraph, the required fields, a button exactly when the mail has one', ({
    assert,
  }) => {
    assert.deepEqual(rulesOf(mail({ paragraphs: [] })), [['body', 'no_paragraph']])
    assert.deepEqual(rulesOf(mail({ footnotes: [] })), [['body', 'required_field']])
    assert.deepEqual(rulesOf(mail({ actionLabel: null })), [['body', 'action_missing']])
    const declined = fileDefaultOf('email.early_access_declined') as EmailBody
    assert.deepEqual(rulesOf({ ...declined, actionLabel: 'Buka' }, 'email.early_access_declined'), [
      ['body', 'action_unexpected'],
    ])
  })

  test('the copy rules of D-563 run on each text', ({ assert }) => {
    const rules = rulesOf(mail({ paragraphs: ['Data siswa Anda aman.'] }))
    assert.deepEqual(rules, [['paragraphs.0', 'banned_word']])
  })
})

test.group('Message templates | preview and render', () => {
  test('the preview cuts each text into fixed parts and fields, filled with a record', ({
    assert,
  }) => {
    const labels = new Map([
      ['nama', 'Nama penerima'],
      ['batas_waktu', 'Batas waktu'],
    ])
    const chips = previewOf(mail(), labels)
    assert.deepEqual(chips.heading, [
      { type: 'text', value: 'Halo, ' },
      { type: 'field', name: 'nama', label: 'Nama penerima' },
    ])
    assert.deepEqual(Object.keys(chips), [
      'subject',
      'heading',
      'paragraphs.0',
      'actionLabel',
      'footnotes.0',
    ])
    const filled = previewOf(mail(), labels, { nama: 'Bu Rina' })
    assert.deepEqual(filled.heading[1], {
      type: 'field',
      name: 'nama',
      label: 'Nama penerima',
      filled: 'Bu Rina',
    })
    assert.notProperty(filled['footnotes.0'][1], 'filled')
  })

  test('a mail fills its fields, drops a text whose fields are all empty, adds the button with a URL', ({
    assert,
  }) => {
    const body = mail({
      paragraphs: ['Tekan tombol di bawah.', 'Catatan dari Tim SIGRAK: {alasan}'],
    })
    const sent = renderEmail(
      body,
      { nama: 'Bu <b>Rina</b>', batas_waktu: '5/12' },
      'https://x.test/a'
    )
    assert.equal(sent.heading, 'Halo, Bu <b>Rina</b>')
    assert.deepEqual(sent.paragraphs, ['Tekan tombol di bawah.'])
    assert.deepEqual(sent.action, { label: 'Buat kata sandi', url: 'https://x.test/a' })
    assert.deepEqual(sent.footnotes, ['Berlaku sampai 5/12 WIB.'])
    // A field's value is never read as a field again.
    assert.equal(renderEmail(body, { nama: '{batas_waktu}' }).heading, 'Halo, {batas_waktu}')
    assert.notProperty(renderEmail(body, { nama: 'A' }), 'action')
    assert.equal(renderEmail(body, {}).heading, 'Halo, ')
  })

  test('WhatsApp: the text is filled and the wa.me link carries it encoded', ({ assert }) => {
    const text = renderText(
      { text: 'Halo, {nama}. Ada yang bisa kami bantu?' },
      { nama: 'Pak Budi & Co' }
    )
    assert.equal(text, 'Halo, Pak Budi & Co. Ada yang bisa kami bantu?')
    assert.equal(
      whatsAppUrl('+62 812-3456-7890', text),
      `https://wa.me/6281234567890?text=${encodeURIComponent(text)}`
    )
    assert.equal(whatsAppUrl('081234567890'), 'https://wa.me/081234567890')
    assert.isNull(whatsAppUrl(null, text))
  })
})
