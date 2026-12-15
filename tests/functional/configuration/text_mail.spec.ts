import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import emitter from '@adonisjs/core/services/emitter'
import i18nManager from '@adonisjs/i18n/services/main'
import db from '@adonisjs/lucid/services/db'
import mail from '@adonisjs/mail/services/main'
import type { MailEvents } from '@adonisjs/mail/types'
import { DateTime } from 'luxon'
import { defaultTextOf, hashOf, texts } from '#configuration/texts'
import { ActionMail } from '#mails/action_mail'
import InvitationMail from '#mails/invitation_mail'
import PasswordResetMail from '#mails/password_reset_mail'
import { createSchool } from '#tests/helpers'
import { messageTemplates } from '#configuration/templates/resolver'

/**
 * Text overrides in mail (RS-75 part c, D-581): every mail takes its
 * strings from `texts.translatorFor`, so a Nasional override reaches it;
 * the Edge views escape the text, and numbers read as `i18n.t` writes
 * them.
 */

const HEADING = 'accounts.mail.invitation.heading'
const TERM = 'common.terms.homeroom_teacher.sd'

/** A mail with content of the test's choosing, in the one transactional layout. */
class TermMail extends ActionMail {}

async function writeOverride(key: string, value: string, schoolId: number | null = null) {
  await db
    .connection('owner')
    .table('text_overrides')
    .insert({
      lang_key: key,
      school_id: schoolId,
      value,
      default_hash: hashOf(defaultTextOf(key)!),
      created_at: new Date(),
      updated_at: new Date(),
    })
  texts.clearCache()
}

/** Sends through the json mailer (nothing leaves the test) and returns the rendered parts. */
async function rendered(message: ActionMail) {
  const sent: { subject: string; html: string; text: string }[] = []
  const listener = (event: MailEvents['mail:sent']) => {
    sent.push({
      subject: String(event.message.subject),
      html: String(event.message.html),
      text: String(event.message.text),
    })
  }
  emitter.on('mail:sent', listener)
  try {
    await mail.use('json').send(message)
  } finally {
    emitter.off('mail:sent', listener)
  }
  if (sent.length !== 1) throw new Error(`Expected one mail, got ${sent.length}`)
  return sent[0]
}

function invitation(schoolName: string) {
  return {
    email: 'guru@uji.test',
    schoolName,
    role: 'teacher' as const,
    inviterName: 'Pak Operator',
    url: 'http://app.sigrak.test/undangan/abc',
    expiresAt: DateTime.fromISO('2026-12-05T10:00:00+07:00'),
  }
}

test.group('Configuration | text overrides in mail', (group) => {
  group.each.setup(async () => {
    texts.clearCache()
    const truncate = await testUtils.db('owner').truncate()
    return async () => {
      texts.clearCache()
      await truncate()
    }
  })

  test('a Nasional override reaches the mail, escaped in HTML, as written in plain text', async ({
    assert,
  }) => {
    await writeOverride(HEADING, 'Selamat datang di <b>{school}</b> & "SIGRAK" Jum\'at')
    const school = await createSchool('SD Surat')

    for (const schoolId of [null, school.id]) {
      const sent = await rendered(
        new InvitationMail(invitation('SD <i>Satu</i>'), await messageTemplates.writerFor(schoolId))
      )
      assert.include(sent.html, 'Selamat datang di &lt;b&gt;SD &lt;i&gt;Satu&lt;/i&gt;&lt;/b&gt;')
      assert.include(sent.html, '&amp; &quot;SIGRAK&quot;')
      assert.notInclude(sent.html, '<b>')
      assert.notInclude(sent.html, '<i>Satu')
      assert.notInclude(sent.html, "Jum'at")
      // The plain-text part is not HTML: no escapes, the text as written.
      assert.include(sent.text, 'Selamat datang di <b>SD <i>Satu</i></b> & "SIGRAK" Jum\'at')
      for (const escaped of ['&amp;', '&lt;', '&gt;', '&quot;', '&#39;', '&#x27;']) {
        assert.notInclude(sent.text, escaped)
      }
      // The rest of the mail keeps the lang file's text.
      assert.include(sent.html, 'Pak Operator mengundang Anda')
      assert.include(sent.text, 'Pak Operator mengundang Anda')
    }
  })

  test("a school's own term reaches that school's mail only", async ({ assert }) => {
    const school = await createSchool('SD Surat')
    const other = await createSchool('SD Surat Lain')
    await writeOverride(TERM, 'Guru pendamping', school.id)

    const termMail = async (schoolId: number | null) => {
      const translate = await texts.translatorFor(schoolId)
      return rendered(
        new TermMail('guru@uji.test', {
          subject: translate(TERM),
          heading: translate(TERM),
          paragraphs: [],
          footnotes: [],
        })
      )
    }
    const ours = await termMail(school.id)
    assert.equal(ours.subject, 'Guru pendamping')
    assert.include(ours.html, 'Guru pendamping')
    assert.include(ours.text, 'Guru pendamping')
    for (const schoolId of [other.id, null]) {
      const theirs = await termMail(schoolId)
      assert.equal(theirs.subject, defaultTextOf(TERM))
      assert.notInclude(theirs.html, 'Guru pendamping')
      assert.notInclude(theirs.text, 'Guru pendamping')
    }
  })

  test('a mail without an override reads the lang file', async ({ assert }) => {
    const sent = await rendered(
      new PasswordResetMail(
        {
          email: 'guru@uji.test',
          name: 'Bu Guru',
          url: 'http://app.sigrak.test/kata-sandi-baru/abc',
          expiresAt: DateTime.fromISO('2026-12-05T10:00:00+07:00'),
        },
        await messageTemplates.writerFor(null)
      )
    )
    assert.equal(sent.subject, i18nManager.locale('id').t('auth.mail.reset.subject'))
    assert.include(sent.html, '05/12/2026 10.00 WIB')
  })

  test('a number reads the same with or without an override', async ({ assert }) => {
    const key = 'configuration.texts.preview_too_many'
    const i18n = i18nManager.locale('id')
    const plain = await texts.translatorFor(null)
    for (const count of [7, 1500, 12345.6789]) {
      assert.equal(plain(key, { count }), i18n.t(key, { count }))
    }

    const defaultText = defaultTextOf(key)!
    await writeOverride(key, defaultText)
    const overridden = await texts.translatorFor(null)
    for (const count of [7, 1500, 12345.6789]) {
      assert.equal(overridden(key, { count }), i18n.t(key, { count }), String(count))
    }
  })
})
