import { Form, Head, Link, usePage } from '@inertiajs/react'
import { PasswordField } from '~/components/password_field'
import { Button } from '~/components/ui/button'
import { useT } from '~/lib/i18n'
import { usePasswordHint } from '~/lib/password_hint'

type Props = {
  valid: boolean
  email: string | null
  /** A school account may have only a username (D-688): a link the operator sent by WhatsApp. */
  username?: string | null
  /** admin.: a staff member's set-password link (R2-01), 12 characters and no self-service request. */
  staff?: boolean
}

/**
 * /kata-sandi-baru/{token}: set a new password from the mailed link.
 * An unknown, used or expired link shows one neutral message.
 */
export default function ResetPassword({ valid, email, username = null, staff = false }: Props) {
  const t = useT()
  const passwordHint = usePasswordHint()
  const { url, props } = usePage()
  const min = props.passwordMinLength

  if (!valid) {
    return (
      <>
        <Head title={t('auth.reset.invalid_title')} />
        <h1 className="text-2xl font-extrabold tracking-tight text-balance sm:text-3xl">
          {t('auth.reset.invalid_title')}
        </h1>
        <p className="mt-2 text-muted-foreground">
          {staff ? t('staff.password.invalid_body') : t('auth.reset.invalid_body')}
        </p>
        <Button asChild className="mt-6 w-full">
          {staff ? (
            <Link href="/masuk">{t('staff.password.back_to_login')}</Link>
          ) : (
            <Link href="/lupa-kata-sandi">{t('auth.reset.request_new')}</Link>
          )}
        </Button>
      </>
    )
  }

  return (
    <>
      <Head title={t('auth.titles.reset_password')} />
      <h1 className="text-2xl font-extrabold tracking-tight text-balance sm:text-3xl">
        {t('auth.titles.reset_password')}
      </h1>
      <p className="mt-2 text-muted-foreground">
        {!staff && !email && username
          ? t('auth.reset.intro_username', { username, min })
          : t(staff ? 'staff.password.intro' : 'auth.reset.intro', { email: email ?? '', min })}
      </p>

      <Form
        action={url}
        method="post"
        resetOnError={['password', 'password_confirmation']}
        className="mt-6 space-y-4"
      >
        {({ errors, processing }) => (
          <>
            {/* Lets password managers save the new password for the right account. */}
            <input
              type="text"
              name="username"
              value={email ?? username ?? ''}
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
              hint={staff ? undefined : passwordHint}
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
              {processing ? t('auth.reset.saving') : t('auth.reset.submit')}
            </Button>
          </>
        )}
      </Form>
    </>
  )
}
