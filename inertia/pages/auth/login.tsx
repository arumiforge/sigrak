import { useState } from 'react'
import { Form, Head, Link, usePage } from '@inertiajs/react'
import { TextField } from '~/components/text_field'
import { Button } from '~/components/ui/button'
import { Icon } from '~/components/icon'
import { TurnstileWidget } from '~/components/turnstile_widget'
import { useT } from '~/lib/i18n'

type Props = {
  /**
   * email: app. (email or username, field `login`) and admin. (email,
   * field `email`); exam_card: ujian. (username).
   */
  kind: 'email' | 'exam_card'
  /** Cloudflare Turnstile while it is on (app. and admin., D-502); absent on ujian. */
  turnstile?: { siteKey: string } | null
}

/**
 * /masuk on each host. The form posts to the same host, so a login only
 * ever opens the area of that host.
 */
export default function Login({ kind, turnstile = null }: Props) {
  const t = useT()
  const { area } = usePage().props
  const [showPassword, setShowPassword] = useState(false)

  const titleKey =
    area === 'admin'
      ? 'auth.titles.staff_login'
      : area === 'exam'
        ? 'auth.titles.exam_login'
        : 'auth.titles.login'
  const introKey =
    area === 'admin'
      ? 'auth.intro.staff_login'
      : area === 'exam'
        ? 'auth.intro.exam_login'
        : 'auth.intro.login'

  return (
    <>
      <Head title={t(titleKey)} />
      <h1 className="text-2xl font-extrabold tracking-tight text-balance sm:text-3xl">
        {t(titleKey)}
      </h1>
      <p className="mt-2 text-muted-foreground">{t(introKey)}</p>

      <Form
        action="/masuk"
        method="post"
        resetOnError={['password']}
        setDefaultsOnSuccess
        className="mt-6 space-y-4"
        onError={(errors) => {
          const first = Object.keys(errors)[0]
          if (first) {
            document.querySelector<HTMLInputElement>(`input[name="${first}"]`)?.focus()
          }
        }}
      >
        {({ errors, processing }) => (
          <>
            {kind === 'exam_card' ? (
              <TextField
                label={t('auth.fields.username')}
                name="username"
                type="text"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                required
                autoFocus
                error={errors.username}
              />
            ) : area === 'admin' ? (
              <TextField
                label={t('auth.fields.email')}
                name="email"
                type="email"
                autoComplete="username"
                inputMode="email"
                required
                autoFocus
                error={errors.email}
              />
            ) : (
              // School accounts sign in with an email or a username (D-688).
              <TextField
                label={t('auth.fields.login')}
                name="login"
                type="text"
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                required
                autoFocus
                error={errors.login}
              />
            )}
            <TextField
              label={t('auth.fields.password')}
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              error={errors.password}
              trailing={
                <button
                  type="button"
                  className="flex size-11 items-center justify-center text-muted-foreground hover:text-foreground"
                  aria-label={
                    showPassword ? t('auth.actions.hide_password') : t('auth.actions.show_password')
                  }
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((value) => !value)}
                >
                  <Icon name={showPassword ? 'eye-off' : 'eye'} />
                </button>
              }
            />
            <TurnstileWidget widget={turnstile} error={errors.turnstile} />
            <Button type="submit" className="w-full" disabled={processing}>
              {processing ? t('auth.actions.logging_in') : t('auth.actions.login')}
            </Button>
          </>
        )}
      </Form>

      {area === 'app' && (
        <div className="mt-6 space-y-3 text-sm">
          <p>
            <Link href="/lupa-kata-sandi" className="font-semibold text-primary underline">
              {t('auth.links.forgot_password')}
            </Link>
          </p>
          <p className="text-muted-foreground">
            {t('auth.links.no_account')}{' '}
            <Link href="/daftar" className="font-semibold text-primary underline">
              {t('auth.links.sign_up')}
            </Link>
          </p>
        </div>
      )}
    </>
  )
}
