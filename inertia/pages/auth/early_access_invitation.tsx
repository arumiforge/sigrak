import { Form, Head, Link, usePage } from '@inertiajs/react'
import { TextField } from '~/components/text_field'
import { PasswordField } from '~/components/password_field'
import { Button } from '~/components/ui/button'
import { ConsentField } from '~/components/early_access/consent_field'
import { SchoolFields, type RegencyOptions } from '~/components/early_access/school_fields'
import { TurnstileWidget } from '~/components/turnstile_widget'
import { useT } from '~/lib/i18n'
import { usePasswordHint } from '~/lib/password_hint'
import { formatShortDate } from '~/lib/format'
import { useRegionLabel, type RegionOption } from '~/components/publishing/target_editor'
import type { SchoolLevel } from '../../../app/levels/school_levels'

type Props = {
  /** Null for an unknown, used, revoked or expired link (one neutral page). */
  invitation: {
    kind: 'school' | 'teacher'
    expiresAt: string
    /** The region the link is limited to (D-502); null: every region. */
    region: RegionOption | null
  } | null
  regions?: RegencyOptions | null
  turnstile?: { siteKey: string } | null
  privacyUrl?: string
  /** Levels a school can choose today (D-618). */
  levelOptions?: SchoolLevel[]
}

/**
 * /daftar/undangan/{token} (RS-32, D-498): a special early-access link.
 * Both kinds ask for the school first (D-502: the school being
 * registered, or the school a teacher teaches at; it must lie inside
 * the link's region), then the account. The invitee is signed in at
 * once.
 */
export default function EarlyAccessInvitation({
  invitation,
  regions,
  turnstile,
  privacyUrl,
  levelOptions = [],
}: Props) {
  const t = useT()
  const passwordHint = usePasswordHint()
  const regionLabel = useRegionLabel()
  const { url } = usePage()

  if (!invitation) {
    return (
      <>
        <Head title={t('early_access.invitation.unavailable_title')} />
        <h1 className="text-2xl font-extrabold tracking-tight text-balance sm:text-3xl">
          {t('early_access.invitation.unavailable_title')}
        </h1>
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
      <h1 className="text-2xl font-extrabold tracking-tight text-balance sm:text-3xl">{title}</h1>
      <p className="mt-2 text-muted-foreground">{t('early_access.invitation.intro')}</p>
      <p className="mt-2 text-sm">
        {t('early_access.invitation.expires', { date: formatShortDate(invitation.expiresAt) })}
      </p>
      {invitation.region && (
        <p className="mt-1 text-sm" data-testid="invitation-region">
          {t('early_access.invitation.region_note', { region: regionLabel(invitation.region) })}
        </p>
      )}

      <Form
        action={url}
        method="post"
        resetOnError={['password', 'password_confirmation']}
        className="mt-6 space-y-6"
      >
        {({ errors, processing }) => (
          <>
            {regions && (
              <section className="space-y-4">
                <h2 className="text-lg font-bold">
                  {t(`early_access.invitation.school_heading_${invitation.kind}`)}
                </h2>
                <SchoolFields
                  regions={regions}
                  errors={errors}
                  levelOptions={levelOptions}
                  mode={invitation.kind}
                />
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
              <TextField
                label={t('early_access.apply.whatsapp')}
                name="whatsapp"
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                required
                maxLength={30}
                hint={t('early_access.invitation.whatsapp_hint')}
                error={errors.whatsapp}
              />
              <PasswordField
                label={t('auth.fields.password')}
                name="password"
                autoComplete="new-password"
                required
                hint={passwordHint}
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
            {errors.quota && (
              <p
                role="alert"
                className="rounded-md border border-warning/35 bg-warning-soft p-3 text-sm"
              >
                {errors.quota}
              </p>
            )}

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
