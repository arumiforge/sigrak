import { Head } from '@inertiajs/react'
import { Icon, type IconName } from '~/components/icon'
import { Button } from '~/components/ui/button'
import { IconBox } from '~/components/patterns/icon_box'
import { useT } from '~/lib/i18n'

type Kind = 'forbidden' | 'not_found' | 'expired' | 'server_error' | 'unavailable'

type Props = {
  kind: Kind
  /** Better Stack status page (D-426), offered on server errors. */
  statusUrl?: string
}

const codes: Record<Kind, number> = {
  forbidden: 403,
  not_found: 404,
  expired: 419,
  server_error: 500,
  unavailable: 503,
}

const icons: Record<Kind, IconName> = {
  forbidden: 'lock',
  not_found: 'search',
  expired: 'loading',
  server_error: 'warning',
  unavailable: 'settings',
}

/**
 * Friendly error page with a way back (docs/fondasi/web-baseline.md §10;
 * studio `error-page`), rendered on the server (D-503): the code as a
 * large gradient figure, what happened, what to do, a plain link home
 * (not an Inertia visit, so the home page loads afresh), and the status
 * page for server errors. The code is decoration; the title says it.
 */
export default function ErrorPage({ kind, statusUrl }: Props) {
  const t = useT()
  const code = codes[kind]
  const serverSide = kind === 'server_error' || kind === 'unavailable'

  return (
    <>
      <Head title={t(`errors.${kind}.title`)} />
      <div className="flex flex-col items-start gap-5">
        <p
          aria-hidden
          className="text-gradient text-7xl leading-none font-extrabold tracking-tighter tabular-nums sm:text-8xl"
        >
          {code}
        </p>
        <IconBox icon={icons[kind]} size="lg" tone={serverSide ? 'neutral' : 'primary'} />
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-balance sm:text-3xl">
            {t(`errors.${kind}.title`)}
          </h1>
          <p className="text-lg text-pretty text-muted-foreground">{t(`errors.${kind}.body`)}</p>
          <p className="text-sm text-muted-foreground">{t('errors.code', { code })}</p>
        </div>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          {kind === 'expired' ? (
            <Button onClick={() => window.location.reload()}>
              <Icon name="loading" />
              {t('common.actions.reload')}
            </Button>
          ) : (
            <Button asChild>
              <a href="/">{t('errors.home')}</a>
            </Button>
          )}
          <Button variant="outline" onClick={() => window.history.back()}>
            <Icon name="chevron-left" data-nudge="start" />
            {t('errors.back')}
          </Button>
        </div>
        {serverSide && statusUrl && (
          <a
            href={statusUrl}
            rel="noopener"
            className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary hover:underline"
          >
            {t('errors.status_page')}
            <Icon name="external" size={16} />
          </a>
        )}
      </div>
    </>
  )
}
