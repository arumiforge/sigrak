import { test } from '@japa/runner'
import { readFileSync } from 'node:fs'

/**
 * The once-shown secrets leave the browser history (D-688): the page
 * replaces its history entry with `issuedPassword` and `whatsAppLink`
 * nulled, client-side and keeping state, scroll and flash. The
 * password hint takes the minimum from the shared prop. The inertia/
 * modules are loaded at run time (separate TypeScript project).
 */
type Props = Record<string, unknown>
type ReplaceParams = {
  props: (props: Props) => Props
  preserveState: boolean
  preserveScroll: boolean
  preserveFlash: boolean
}

const modulePath = '../../inertia/components/accounts/once_shown_history.ts'
const { hasOnceShown, withoutOnceShown, scrubOnceShownFromHistory } = (await import(
  modulePath
)) as {
  hasOnceShown: (props: Props) => boolean
  withoutOnceShown: (props: Props) => Props
  scrubOnceShownFromHistory: (router: { replace: (params: ReplaceParams) => void }) => void
}

const issued = {
  name: 'Siti Rahmawati',
  username: 'siti.r',
  email: null,
  password: 'kuda-biru-73',
  loginUrl: 'https://app.example.test/masuk',
  purpose: 'created',
}
const link = {
  url: 'https://app.example.test/undangan/abc',
  message: 'Halo',
  waUrl: 'https://wa.me/6281234567890',
  name: 'Yohanes Lado',
  purpose: 'invitation',
}

test.group('Once-shown secrets | history entry', () => {
  test('props with a secret are recognised, nulled props are not', ({ assert }) => {
    assert.isTrue(hasOnceShown({ issuedPassword: issued, whatsAppLink: null }))
    assert.isTrue(hasOnceShown({ issuedPassword: null, whatsAppLink: link }))
    assert.isFalse(hasOnceShown({ issuedPassword: null, whatsAppLink: null }))
    assert.isFalse(hasOnceShown({}))
  })

  test('nulling keeps every other prop', ({ assert }) => {
    const props = { issuedPassword: issued, whatsAppLink: link, teachers: [1, 2], errors: {} }
    assert.deepEqual(withoutOnceShown(props), {
      issuedPassword: null,
      whatsAppLink: null,
      teachers: [1, 2],
      errors: {},
    })
    assert.equal(props.issuedPassword, issued, 'the original props object is not changed')
  })

  test('the history replace is client-side and keeps state, scroll and flash', ({ assert }) => {
    const calls: ReplaceParams[] = []
    scrubOnceShownFromHistory({ replace: (params) => calls.push(params) })

    assert.lengthOf(calls, 1)
    const [call] = calls
    assert.isTrue(call.preserveState)
    assert.isTrue(call.preserveScroll)
    assert.isTrue(call.preserveFlash)
    assert.notProperty(call, 'url', 'same URL, no server visit')
    const next = call.props({ issuedPassword: issued, whatsAppLink: link, page: 2 })
    assert.isFalse(hasOnceShown(next))
    assert.equal(next.page, 2)
  })
})

test.group('Password hint | minimum from the setting', () => {
  test('the hint takes the minimum as {min}, not a fixed number', async ({ assert }) => {
    const auth = JSON.parse(readFileSync('resources/lang/id/auth.json', 'utf8')) as {
      fields: Record<string, string>
    }
    const { translate } = (await import('../../inertia/lib/i18n.ts' as string)) as {
      translate: (messages: Record<string, string>, key: string, values?: object) => string
    }
    const hint = auth.fields.password_hint
    assert.include(hint, '{min}')
    assert.notInclude(hint, 'Minimal 8')
    assert.match(
      translate({ 'auth.fields.password_hint': hint }, 'auth.fields.password_hint', { min: 12 }),
      /^Minimal 12 karakter\./
    )
  })
})
