import type { ReactNode } from 'react'
import { usePage } from '@inertiajs/react'
import FlashToasts from '~/components/flash_toasts'
import { Icon } from '~/components/icon'
import { SkipLink, Wordmark } from '~/components/shell/shell_parts'
import { HeroBackdrop, TickItem } from '~/components/marketing/parts'
import { IconBox } from '~/components/patterns/icon_box'
import kkgUrl from '~/images/hero/masuk-kkg.svg?url'
import { useT } from '~/lib/i18n'

/**
 * Guest shell: sign-in, sign-up, password reset, 2FA, invitations and
 * email confirmation on every host, rendered on the server (D-503).
 * Studio `login-page` (-04: form on one side, brand panel on the other).
 * The form comes first in the DOM and on phones; the brand panel (a
 * gradient with drifting light, the brand line and three real claims)
 * joins beside it from 1024 px and never holds anything the form needs.
 * The exam site (ujian.) keeps its plain, distraction-free style
 * (design-system.md "Exam site style").
 *
 * The KKG illustration (ai/prompts/001-masuk-kkg.md, Codex job J-04)
 * fills the brand panel for schools; on phones the sign-in and
 * forgot-password pages show it as a band above the form, cropped to
 * the centre where the three teachers sit. The console keeps its icon.
 */
export default function AuthLayout({ children }: { children: ReactNode }) {
  const t = useT()
  const { props, component } = usePage()
  const area = props.area
  const plain = area === 'exam'
  const band = !plain && area !== 'admin' && PHONE_BAND_PAGES.has(component)

  return (
    <div className="relative isolate flex min-h-dvh flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <SkipLink />
      <div className="relative flex min-h-dvh flex-col">
        {!plain && <HeroBackdrop className="opacity-60 lg:hidden" />}
        <header className="px-4 pt-3 sm:px-8 sm:pt-5">
          <Wordmark label={t(`common.areas.${area}`)} />
        </header>
        <main
          id="isi"
          tabIndex={-1}
          data-page-content
          className="flex flex-1 items-start justify-center px-4 pt-4 pb-12 outline-none sm:items-center sm:pt-8"
        >
          <div className="w-full max-w-md sm:rounded-2xl sm:border sm:bg-card sm:p-8 sm:shadow-lg">
            {band && (
              <img
                src={kkgUrl}
                alt={t('auth.panel.illustration_alt')}
                width={1200}
                height={800}
                className="mb-6 aspect-[2/1] w-full rounded-2xl bg-gradient-surface object-cover lg:hidden"
              />
            )}
            {children}
          </div>
        </main>
      </div>
      {!plain && <BrandPanel admin={area === 'admin'} />}
      <FlashToasts />
    </div>
  )
}

const PHONE_BAND_PAGES = new Set(['auth/login', 'auth/forgot_password'])

function BrandPanel({ admin }: { admin: boolean }) {
  const t = useT()
  return (
    <aside
      aria-hidden
      className="relative hidden overflow-hidden bg-gradient-brand text-primary-foreground lg:flex lg:flex-col lg:justify-center lg:p-12 xl:p-16"
    >
      <div className="absolute inset-0 bg-dots-fade opacity-40 mix-blend-overlay" />
      <div className="marketing-orb marketing-orb--info -top-20 -right-24 size-96 opacity-40" />
      <div className="marketing-orb marketing-orb--primary -bottom-24 -left-20 size-96 opacity-40" />
      {admin ? (
        <div className="relative max-w-md space-y-8">
          <IconBox icon="staff" size="xl" tone="glass" className="text-foreground" />
          <p className="text-3xl font-extrabold tracking-tight text-balance">
            {t('auth.panel.console_intro')}
          </p>
          <Icon name="sparkles" size={24} className="opacity-70" />
        </div>
      ) : (
        <div className="relative mx-auto w-full max-w-xl space-y-8">
          <img
            src={kkgUrl}
            alt={t('auth.panel.illustration_alt')}
            width={1200}
            height={800}
            className="w-full"
          />
          <div className="space-y-3">
            <p className="text-4xl font-extrabold tracking-tight">{t('auth.panel.tagline')}</p>
            <p className="text-xl font-semibold text-pretty">{t('auth.panel.promise')}</p>
          </div>
          <ul className="space-y-3 text-lg [&_li>span:first-child]:bg-primary-foreground/20 [&_li>span:first-child]:text-primary-foreground">
            <TickItem>{t('auth.panel.no_ai')}</TickItem>
            <TickItem>{t('auth.panel.roles')}</TickItem>
            <TickItem>{t('auth.panel.indonesia')}</TickItem>
          </ul>
        </div>
      )}
    </aside>
  )
}
