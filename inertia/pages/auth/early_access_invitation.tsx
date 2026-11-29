import { Form, Head, Link, usePage } from '@inertiajs/react'
import { TextField } from '~/components/text_field'
import { PasswordField } from '~/components/password_field'
import { Button } from '~/components/ui/button'
import { ConsentField } from '~/components/early_access/consent_field'
import { SchoolFields, type RegencyOptions } from '~/components/early_access/school_fields'
import { TurnstileWidget } from '~/components/early_access/turnstile'
import { useT } from '~/lib/i18n'
import { formatShortDate } from '~/lib/format'

type Props = {
  /** Null for an unknown, used, revoked or expired link (one neutral page). */
  invitation: { kind: 'school' | 'teacher'; expiresAt: string } | null
  regions?: RegencyOptions | null
  turnstile?: { siteKey: string } | null
  privacyUrl?: string
}

/**
 * /daftar/undangan/{token} (RS-32, D-498): a special early-access link.
 * School links ask for the school first, then the operator's account;
 * teacher links only for the account. The invitee is signed in at once.
 */
export default function EarlyAccessInvitation({
  invitation,
  regions,
  turnstile,
  privacyUrl,
}: Props) {
  const t = useT()
  const { url } = usePage()

  if (!invitation) {
    return (
      <>
        <Head title={t('early_access.invitation.unavailable_title')} />
        <h1 className="text-2xl font-bold">{t('early_access.invitation.unavailable_title')}</h1>
        <p className="mt-2 text-muted-foreground">
          {t('early_access.invitation.unavailable_body')}
        </p>
        <div className="mt-6 grid gap-2">
          <Button asChild>
            <Link href="/daftar">{t('early_access.invitation.apply_instead')}</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/masuk">{t('auth.links.login')}</Link>
          </Button>
        </div>
      </>
    )
  }

  const title = t(`early_access.invitation.title_${invitation.kind}`)

  return (
    <>
      <Head title={title} />
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="mt-2 text-muted-foreground">{t('early_access.invitation.intro')}</p>
      <p className="mt-2 text-sm">
        {t('early_access.invitation.expires', { date: formatShortDate(invitation.expiresAt) })}
      </p>

      <Form
        action={url}
        method="post"
        resetOnError={['password', 'password_confirmation']}
        className="mt-6 space-y-6"
      >
        {({ errors, processing }) => (
          <>
            {invitation.kind === 'school' && regions && (
              <section className="space-y-4">
                <h2 className="text-lg font-bold">{t('early_access.apply.school_heading')}</h2>
                <SchoolFields regions={regions} errors={errors} />
              </section>
            )}

            <section className="space-y-4">
              <h2 className="text-lg font-bold">
                {invitation.kind === 'school'
                  ? t('early_access.apply.person_heading_school')
                  : t('early_access.invitation.account_heading')}
              </h2>
              <TextField
                label={t('early_access.apply.name')}
                name="name"
                autoComplete="name"
                required
                maxLength={150}
                error={errors.name}
              />
              <TextField
                label={t('early_access.apply.email')}
                name="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                required
                error={errors.email}
              />
              <PasswordField
                label={t('auth.fields.password')}
                name="password"
                autoComplete="new-password"
                required
                hint={t('auth.fields.password_hint')}
                error={errors.password}
              />
              <PasswordField
                label={t('auth.fields.password_confirmation')}
                name="password_confirmation"
                autoComplete="new-password"
                required
                error={errors.password_confirmation}
              />
            </section>

            <ConsentField privacyUrl={privacyUrl ?? '#'} error={errors.consent} />
            <TurnstileWidget widget={turnstile ?? null} error={errors.turnstile} />

            <Button type="submit" className="w-full" disabled={processing}>
              {processing
                ? t('early_access.invitation.submitting')
                : t('early_access.invitation.submit')}
            </Button>
          </>
        )}
      </Form>
    </>
  )
}
