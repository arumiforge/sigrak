import { useState } from 'react'
import { Form } from '@inertiajs/react'
import { EmptyState } from '~/components/patterns/empty_state'
import { PageHeader } from '~/components/patterns/page_header'
import { TextField } from '~/components/text_field'
import { TrialForm } from '~/components/trial_form'
import { BetaPeriod } from '~/components/early_access/beta_extend_form'
import { Button } from '~/components/ui/button'
import { Icon } from '~/components/icon'
import { OnceShownResults } from '~/components/accounts/once_shown'
import { ResetPasswordDialog } from '~/components/accounts/reset_password_dialog'
import type { OnceShownProps } from '~/components/accounts/types'
import { useT } from '~/lib/i18n'
import { formatShortDate } from '~/lib/format'

type Props = OnceShownProps & {
  q: string
  users: {
    id: number
    name: string
    /** An account has an email, a username or both (D-688). */
    email: string | null
    username: string | null
    trial: {
      started: boolean
      active: boolean
      days: number
      source: 'user' | 'school' | 'default'
      endsAt: string | null
    }
    betaEndsAt: string | null
  }[]
  can: { manageTrials: boolean; extendTrials: boolean; resetPasswords: boolean }
  trialExtendMaxDays: number
  extendDefaultDays: { trial: number; beta: number }
}

/**
 * Konsol /pengguna: find a school user by name, email or username,
 * change their own trial (D-459) and reset their password (D-688): a
 * new initial password or a WhatsApp set-password link, shown once at
 * the top of the page.
 */
export default function ConsoleUsers({
  q,
  users,
  can,
  trialExtendMaxDays,
  extendDefaultDays,
  issuedPassword,
  whatsAppLink,
}: Props) {
  const t = useT()
  const [resetting, setResetting] = useState<{ id: number; name: string } | null>(null)

  return (
    <>
      <PageHeader title={t('console.users.title')} description={t('console.users.intro')} />

      <OnceShownResults issuedPassword={issuedPassword} whatsAppLink={whatsAppLink} />

      <Form action="/pengguna" method="get" className="flex max-w-xl items-end gap-2">
        <div className="flex-1">
          <TextField
            label={t('console.users.search_label')}
            name="q"
            type="search"
            data-page-search
            defaultValue={q}
            placeholder={t('console.users.search_placeholder')}
          />
        </div>
        <Button type="submit" variant="outline">
          <Icon name="search" />
          {t('console.search.submit')}
        </Button>
      </Form>

      {!q ? (
        <EmptyState className="mt-6" icon="search" description={t('console.users.hint')} />
      ) : users.length === 0 ? (
        <EmptyState className="mt-6" icon="users" description={t('console.users.empty')} />
      ) : (
        <ul className="mt-6 space-y-3">
          {users.map((user) => (
            <li key={user.id} className="rounded-xl border bg-card shadow-xs p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <p className="font-semibold">{user.name}</p>
                  {user.username && <p className="font-mono text-sm break-all">{user.username}</p>}
                  {user.email && (
                    <p className="text-sm break-all text-muted-foreground">{user.email}</p>
                  )}
                </div>
                {can.resetPasswords && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="shrink-0"
                    aria-label={t('accounts.reset.action_for', { name: user.name })}
                    onClick={() => setResetting({ id: user.id, name: user.name })}
                    data-testid="user-reset"
                  >
                    <Icon name="key" />
                    {t('accounts.reset.action')}
                  </Button>
                )}
              </div>
              <p className="mt-2 text-sm" data-testid="user-trial">
                <span className="font-semibold">{t('console.trial.title')}: </span>
                {!user.trial.started || !user.trial.endsAt
                  ? t('console.trial.status_not_started')
                  : user.trial.active
                    ? t('console.trial.status_active', {
                        date: formatShortDate(user.trial.endsAt),
                      })
                    : t('console.trial.status_ended', { date: formatShortDate(user.trial.endsAt) })}
                {' · '}
                {t('console.trial.length', {
                  days: user.trial.days,
                  source: t(`console.trial.sources.${user.trial.source}`),
                })}
              </p>
              {user.betaEndsAt && (
                <div className="mt-3 border-t pt-3">
                  <p className="mb-2 text-sm font-semibold">{t('early_access.beta.title')}</p>
                  <BetaPeriod
                    endsAt={user.betaEndsAt}
                    action={`/pengguna/${user.id}/akses-awal`}
                    canExtend={can.manageTrials || can.extendTrials}
                    maxDays={can.manageTrials ? 365 : trialExtendMaxDays}
                    defaultDays={extendDefaultDays.beta}
                  />
                </div>
              )}
              {(can.manageTrials || can.extendTrials) && (
                <div className="mt-3 border-t pt-3">
                  <p className="mb-3 text-sm text-muted-foreground">
                    {t('console.trial.user_intro')}
                  </p>
                  <TrialForm
                    action={`/pengguna/${user.id}/uji-coba`}
                    extendMaxDays={can.manageTrials ? undefined : trialExtendMaxDays}
                    defaultDays={extendDefaultDays.trial}
                  />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <ResetPasswordDialog
        target={
          resetting
            ? { action: `/pengguna/${resetting.id}/atur-ulang-kata-sandi`, name: resetting.name }
            : null
        }
        onClose={() => setResetting(null)}
      />
    </>
  )
}
