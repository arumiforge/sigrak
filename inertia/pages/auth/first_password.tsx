import { useEffect, useRef } from 'react'
import { Form, Head } from '@inertiajs/react'
import { Icon } from '~/components/icon'
import { PasswordField } from '~/components/password_field'
import { IconBox } from '~/components/patterns/icon_box'
import { Button } from '~/components/ui/button'
import { useT } from '~/lib/i18n'
import { usePasswordHint } from '~/lib/password_hint'

type Props = {
  name: string
  username: string | null
}

const FIELDS = ['password', 'password_confirmation'] as const
type FieldName = (typeof FIELDS)[number]

/**
 * /akun/kata-sandi-awal: an account the operator or Tim SIGRAK made with
 * an initial password sets its own before any other page (D-611, D-688).
 * The auth middleware sends every app. page here until it is saved; the
 * Keluar form below means nobody is ever stuck on this page. School
 * accounts have no letter-and-digit rule (D-612), only the minimum length
 * and the common-password check, which the hint says.
 */
export default function FirstPassword({ name, username }: Props) {
  const t = useT()
  const passwordHint = usePasswordHint()

  return (
    <>
      <Head title={t('auth.first_password.title')} />
      <IconBox icon="key" size="lg" tone="primary" className="mb-4" />
      <h1 className="text-2xl font-extrabold tracking-tight text-balance sm:text-3xl">
        {t('auth.first_password.title')}
      </h1>
      <p className="mt-2 text-muted-foreground">{t('auth.first_password.intro')}</p>

      <div className="mt-5 flex items-center gap-3 rounded-xl border bg-muted/40 p-3">
        <IconBox icon="user" shape="circle" />
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">{t('auth.first_password.signed_in_as')}</p>
          <p className="truncate font-semibold">{name}</p>
          {username && (
            <p className="truncate text-sm text-muted-foreground">
              {t('auth.fields.username')}: <span className="font-mono">{username}</span>
            </p>
          )}
        </div>
      </div>

      <Form
        action="/akun/kata-sandi-awal"
        method="post"
        resetOnError={['password', 'password_confirmation']}
        className="mt-6 space-y-4"
      >
        {({ errors, processing }) => (
          <>
            <ErrorSummary errors={errors} />
            {/* Lets password managers save the new password for this account. */}
            <input
              type="text"
              name="username"
              value={username ?? ''}
              autoComplete="username"
              readOnly
              hidden
            />
            <PasswordField
              label={t('auth.fields.new_password')}
              name="password"
              autoComplete="new-password"
              required
              autoFocus
              hint={passwordHint}
              error={errors.password}
            />
            <PasswordField
              label={t('auth.fields.new_password_confirmation')}
              name="password_confirmation"
              autoComplete="new-password"
              required
              error={errors.password_confirmation}
            />
            <Button type="submit" className="w-full" disabled={processing}>
              {processing ? t('auth.first_password.saving') : t('auth.first_password.submit')}
            </Button>
          </>
        )}
      </Form>

      <div className="mt-6 border-t pt-4 text-sm">
        <p className="text-muted-foreground">{t('auth.first_password.sign_out_note')}</p>
        <Form action="/keluar" method="post" className="mt-2">
          {({ processing }) => (
            <Button type="submit" variant="outline" className="w-full" disabled={processing}>
              <Icon name="logout" />
              {t('auth.actions.sign_out')}
            </Button>
          )}
        </Form>
      </div>
    </>
  )
}

/**
 * Tier-3 error summary (docs/fondasi/feedback.md): after a failed save it
 * takes focus and lists each error as a link to its field.
 */
function ErrorSummary({ errors }: { errors: Partial<Record<string, string>> }) {
  const t = useT()
  const ref = useRef<HTMLDivElement>(null)
  const items = FIELDS.filter((field) => errors[field]).map((field) => ({
    field,
    message: errors[field] as string,
  }))
  const signature = items.map((item) => `${item.field}:${item.message}`).join('|')

  useEffect(() => {
    if (signature) ref.current?.focus()
  }, [signature])

  if (items.length === 0) return null

  const focusField = (field: FieldName) => {
    const input = document.querySelector<HTMLInputElement>(`input[name="${field}"]`)
    input?.scrollIntoView({ block: 'center' })
    input?.focus()
  }

  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="alert"
      aria-labelledby="first-password-errors"
      className="rounded-xl border border-destructive/40 bg-destructive/5 p-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <p id="first-password-errors" className="flex items-center gap-2 font-semibold">
        <Icon name="warning" className="text-destructive" />
        {t('auth.first_password.errors_title')}
      </p>
      <ul className="mt-2 list-disc space-y-1 pl-6">
        {items.map((item) => (
          <li key={item.field}>
            <a
              href={`#${item.field}`}
              className="text-foreground underline underline-offset-2"
              onClick={(event) => {
                event.preventDefault()
                focusField(item.field)
              }}
            >
              {item.message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
