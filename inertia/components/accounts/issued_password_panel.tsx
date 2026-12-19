import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'motion/react'
import { Icon } from '~/components/icon'
import { IconBox } from '~/components/patterns/icon_box'
import { Button } from '~/components/ui/button'
import { useT } from '~/lib/i18n'
import { variants } from '~/lib/motion'
import { CopyButton } from './copy_button'
import type { IssuedPassword } from './types'

/**
 * The initial password of an account just made or reset (D-688), shown
 * once: it came in the session flash, so a reload drops it. The panel
 * takes focus and scrolls into view when it appears, offers "Salin data
 * masuk" (name, sign-in address, username or email, password) and
 * "Cetak", which prints a one-page sheet for the account holder and
 * nothing else of the page: the sheet is a direct child of `body`
 * (`data-print-area`, app.css), so the rest is left out with
 * `display: none` and a long page prints no blank pages. "Selesai"
 * closes it. Give it `key={issued.password}` so a new result opens again.
 */
const noSubscribe = () => () => {}

export function IssuedPasswordPanel({ issued }: { issued: IssuedPassword }) {
  const t = useT()
  const ref = useRef<HTMLElement>(null)
  const [open, setOpen] = useState(true)
  // The sheet goes into `body` through a portal, so only in the browser.
  const mounted = useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false
  )

  useEffect(() => {
    ref.current?.scrollIntoView({ block: 'start' })
    ref.current?.focus({ preventScroll: true })
  }, [])

  if (!open) return null

  const login = issued.username ?? issued.email ?? ''
  const loginLabel = issued.username ? t('auth.fields.username') : t('auth.fields.email')
  const copyText = [
    t('accounts.issued.print_title', { name: issued.name }),
    `${t('accounts.issued.login_url_label')}: ${issued.loginUrl}`,
    `${loginLabel}: ${login}`,
    `${t('accounts.issued.password_label')}: ${issued.password}`,
    t('accounts.issued.print_step_change'),
  ].join('\n')
  const title = t(
    issued.purpose === 'reset' ? 'accounts.issued.title_reset' : 'accounts.issued.title_created',
    { name: issued.name }
  )

  const print = () => {
    const root = document.documentElement
    const clear = () => {
      delete root.dataset.printScope
      window.removeEventListener('afterprint', clear)
    }
    root.dataset.printScope = 'issued-password'
    window.addEventListener('afterprint', clear)
    window.print()
  }

  return (
    <>
      <motion.section
        ref={ref}
        tabIndex={-1}
        aria-labelledby="issued-password-title"
        variants={variants.fadeUp}
        initial="hidden"
        animate="visible"
        className="mb-4 scroll-mt-24 rounded-2xl border border-primary/40 bg-card p-4 shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-5"
        data-testid="issued-password"
      >
        <div className="flex items-start gap-3">
          <IconBox icon="key" tone="primary" />
          <div className="min-w-0 flex-1">
            <h2 id="issued-password-title" className="text-lg font-bold text-balance">
              {title}
            </h2>
            <p className="mt-1 flex items-start gap-1.5 text-sm font-medium">
              <Icon name="warning" size={16} className="mt-0.5 shrink-0 text-warning" />
              <span>{t('accounts.issued.once')}</span>
            </p>
          </div>
        </div>

        <dl className="mt-4 grid gap-3 rounded-xl border bg-muted/40 p-3 sm:grid-cols-2 sm:p-4">
          <div className="min-w-0">
            <dt className="text-xs text-muted-foreground">{loginLabel}</dt>
            <dd className="font-mono text-base font-semibold break-all">{login}</dd>
          </div>
          {issued.username && issued.email && (
            <div className="min-w-0">
              <dt className="text-xs text-muted-foreground">{t('auth.fields.email')}</dt>
              <dd className="break-all">{issued.email}</dd>
            </div>
          )}
          <div className="min-w-0 sm:col-span-2">
            <dt className="text-xs text-muted-foreground">{t('accounts.issued.password_label')}</dt>
            <dd
              className="font-mono text-2xl font-bold tracking-wider break-all select-all"
              data-testid="issued-password-value"
            >
              {issued.password}
            </dd>
          </div>
          <div className="min-w-0 sm:col-span-2">
            <dt className="text-xs text-muted-foreground">
              {t('accounts.issued.login_url_label')}
            </dt>
            <dd className="break-all">{issued.loginUrl}</dd>
          </div>
        </dl>

        <p className="mt-3 text-sm text-muted-foreground">
          {t('accounts.issued.next', { name: issued.name })}
        </p>

        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          <CopyButton text={copyText} label={t('accounts.issued.copy')} variant="default" />
          <Button type="button" variant="outline" onClick={print}>
            <Icon name="printer" />
            {t('common.actions.print')}
          </Button>
          <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
            {t('accounts.issued.done')}
          </Button>
        </div>
      </motion.section>

      {/* The printed sheet: only this reaches the paper while printing (app.css). */}
      {mounted &&
        createPortal(
          <PrintSheet issued={issued} login={login} loginLabel={loginLabel} />,
          document.body
        )}
    </>
  )
}

function PrintSheet({
  issued,
  login,
  loginLabel,
}: {
  issued: IssuedPassword
  login: string
  loginLabel: string
}) {
  const t = useT()

  return (
    <div data-print-area className="hidden p-8 text-foreground">
      <h1 className="text-2xl font-bold">
        {t('accounts.issued.print_title', { name: issued.name })}
      </h1>
      <ol className="mt-4 list-decimal space-y-1 pl-6">
        <li>{t('accounts.issued.print_step_open', { url: issued.loginUrl })}</li>
        <li>{t('accounts.issued.print_step_sign_in')}</li>
        <li>{t('accounts.issued.print_step_change')}</li>
      </ol>
      <dl className="mt-6 space-y-3 rounded-lg border border-foreground p-4">
        <div>
          <dt className="text-sm">{loginLabel}</dt>
          <dd className="font-mono text-xl font-bold">{login}</dd>
        </div>
        <div>
          <dt className="text-sm">{t('accounts.issued.password_label')}</dt>
          <dd className="font-mono text-xl font-bold tracking-wider">{issued.password}</dd>
        </div>
      </dl>
      <p className="mt-6 text-sm">{t('accounts.issued.print_keep')}</p>
    </div>
  )
}
