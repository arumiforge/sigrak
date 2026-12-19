import { Form, Link } from '@inertiajs/react'
import { PageHeader } from '~/components/patterns/page_header'
import { StatusChip } from '~/components/patterns/status_chip'
import { Section } from '~/components/section'
import { TextField } from '~/components/text_field'
import { PasswordField } from '~/components/password_field'
import { Button } from '~/components/ui/button'
import { Icon } from '~/components/icon'
import { DisplaySettings } from '~/components/display_settings'
import { useT } from '~/lib/i18n'
import { usePasswordHint } from '~/lib/password_hint'
import { formatShortDate } from '~/lib/format'

type Role = 'principal' | 'operator' | 'teacher'

type Props = {
  profile: {
    name: string
    /** An account has an email, a username or both (D-688). */
    email: string | null
    username: string | null
    nip: string | null
    emailVerified: boolean
  }
  memberships: { publicId: string; role: Role; schoolName: string; active: boolean }[]
  trial: {
    started: boolean
    active: boolean
    days: number
    daysLeft: number
    endsAt: string | null
    inBeta: boolean
    betaEndsAt: string | null
  }
  /** SIGRAK community links for the person's role and region (D-502). */
  communityLinks: { id: number; label: string; url: string }[]
}

/**
 * /akun: name and NIP, password, roles (with the switch), the trial
 * (D-183, D-459) and "Komunitas SIGRAK" when links match the person's
 * role and region (D-502). The email is shown read-only.
 */
export default function Account({ profile, memberships, trial, communityLinks = [] }: Props) {
  const t = useT()
  const passwordHint = usePasswordHint()

  return (
    <>
      <PageHeader title={t('accounts.account.title')} />

      <div className="grid gap-4 lg:grid-cols-2">
        <Section title={t('accounts.account.profile_title')}>
          <Form
            action="/akun"
            method="post"
            className="space-y-4"
            options={{ preserveScroll: true }}
          >
            {({ errors, processing }) => (
              <>
                <TextField
                  label={t('auth.fields.name')}
                  name="name"
                  defaultValue={profile.name}
                  autoComplete="name"
                  required
                  error={errors.name}
                />
                {profile.username && (
                  <TextField
                    label={t('auth.fields.username')}
                    value={profile.username}
                    readOnly
                    className="font-mono"
                    hint={t('accounts.account.username_hint')}
                  />
                )}
                {profile.email ? (
                  <TextField
                    label={t('auth.fields.email')}
                    type="email"
                    value={profile.email}
                    readOnly
                    hint={
                      profile.emailVerified
                        ? t('accounts.account.email_hint')
                        : `${t('accounts.account.email_hint')} ${t('accounts.account.email_unverified')}`
                    }
                  />
                ) : (
                  <p className="text-sm text-muted-foreground" data-testid="account-no-email">
                    {t('accounts.account.no_email')}
                  </p>
                )}
                <TextField
                  label={t('accounts.account.nip')}
                  name="nip"
                  defaultValue={profile.nip ?? ''}
                  inputMode="numeric"
                  maxLength={18}
                  hint={t('accounts.account.nip_hint')}
                  error={errors.nip}
                />
                <Button type="submit" disabled={processing}>
                  {t('accounts.account.save_profile')}
                </Button>
              </>
            )}
          </Form>
          {profile.email && !profile.emailVerified && (
            <Form
              action="/akun/konfirmasi-email"
              method="post"
              options={{ preserveScroll: true }}
              className="mt-4 border-t pt-4"
            >
              {({ processing }) => (
                <Button type="submit" variant="outline" disabled={processing}>
                  <Icon name="mail" />
                  {processing ? t('auth.confirm.sending') : t('auth.confirm.resend')}
                </Button>
              )}
            </Form>
          )}
        </Section>

        <div className="space-y-4">
          <Section title={t('accounts.account.trial_title')}>
            {trial.inBeta && trial.betaEndsAt && (
              <p className="mb-2" data-testid="beta-status">
                {t('accounts.account.beta_active', { date: formatShortDate(trial.betaEndsAt) })}
              </p>
            )}
            <p data-testid="trial-status">
              {trial.inBeta && trial.endsAt
                ? t('accounts.account.beta_then_trial', { date: formatShortDate(trial.endsAt) })
                : !trial.started || !trial.endsAt
                  ? t('accounts.account.trial_not_started')
                  : trial.active
                    ? t('accounts.account.trial_active', {
                        date: formatShortDate(trial.endsAt),
                        days: trial.daysLeft,
                      })
                    : t('accounts.account.trial_ended', { date: formatShortDate(trial.endsAt) })}
            </p>
          </Section>

          {communityLinks.length > 0 && (
            <Section
              title={t('accounts.account.community_title')}
              description={t('accounts.account.community_intro')}
            >
              <ul className="space-y-2" data-testid="community-links">
                {communityLinks.map((link) => (
                  <li key={link.id}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex min-h-11 items-center justify-between gap-3 rounded-lg border bg-card px-3 py-2 font-semibold text-primary hover:bg-accent"
                    >
                      <span className="min-w-0 break-words">{link.label}</span>
                      <Icon name="chevron-right" size={16} />
                      <span className="sr-only">{t('accounts.account.community_new_tab')}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          <Section title={t('accounts.account.roles_title')}>
            {memberships.length === 0 ? (
              <p className="text-muted-foreground">{t('accounts.account.no_roles')}</p>
            ) : (
              <>
                <ul className="divide-y">
                  {memberships.map((membership) => (
                    <li
                      key={membership.publicId}
                      className="flex flex-wrap items-center justify-between gap-2 py-2"
                    >
                      <span>
                        <span className="font-semibold">
                          {t(`accounts.roles.${membership.role}`)}
                        </span>
                        <span className="text-muted-foreground"> · {membership.schoolName}</span>
                      </span>
                      {membership.active && (
                        <StatusChip tone="primary">{t('accounts.account.active_role')}</StatusChip>
                      )}
                    </li>
                  ))}
                </ul>
                {memberships.length > 1 && (
                  <Button asChild variant="outline" className="mt-4">
                    <Link href="/ganti-peran">
                      <Icon name="switch" />
                      {t('nav.switch_role')}
                    </Link>
                  </Button>
                )}
              </>
            )}
          </Section>
        </div>

        <Section title={t('accounts.account.password_title')}>
          <Form
            action="/akun/kata-sandi"
            method="post"
            resetOnSuccess
            resetOnError={['current_password', 'password', 'password_confirmation']}
            options={{ preserveScroll: true }}
            className="space-y-4"
          >
            {({ errors, processing }) => (
              <>
                <input
                  type="text"
                  name="username"
                  value={profile.email ?? profile.username ?? ''}
                  autoComplete="username"
                  readOnly
                  hidden
                />
                <PasswordField
                  label={t('accounts.account.current_password')}
                  name="current_password"
                  autoComplete="current-password"
                  required
                  error={errors.current_password}
                />
                <PasswordField
                  label={t('auth.fields.new_password')}
                  name="password"
                  autoComplete="new-password"
                  required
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
                <Button type="submit" disabled={processing}>
                  {t('accounts.account.save_password')}
                </Button>
              </>
            )}
          </Form>
        </Section>

        <DisplaySettings />
      </div>
    </>
  )
}
