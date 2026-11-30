import { Icon } from '~/components/icon'
import { Button } from '~/components/ui/button'
import { Pill, Reveal, TickItem } from '~/components/marketing/parts'
import { IconBox } from '~/components/patterns/icon_box'
import { primaryCtaKey, useSite } from '~/components/marketing/site'
import { useT } from '~/lib/i18n'

/**
 * The early-access block (studio `waitlist-component`, D-498, D-502):
 * who can join, the free month, and one button to the application on
 * app.sigrak.com/daftar. The public site holds no form (it has no
 * session or CSRF): the application, its Turnstile check and its
 * consent live on the app host. While early access is off the same
 * block becomes the plain "Coba gratis" band.
 */
export function EarlyAccessBlock() {
  const t = useT()
  const site = useSite()

  if (!site.earlyAccess) return <ClosingBand />

  return (
    <section aria-labelledby="akses-awal" className="px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <Reveal className="marketing-beam mx-auto max-w-5xl overflow-hidden rounded-3xl bg-card shadow-lg">
        <div className="relative grid gap-10 p-6 sm:p-10 md:grid-cols-[1.2fr_1fr] md:p-12">
          <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-brand-soft opacity-70" />
          <div className="space-y-5">
            <Pill icon="sparkles">{t('marketing.early_access.badge')}</Pill>
            <h2
              id="akses-awal"
              className="text-2xl font-bold tracking-tight text-balance sm:text-3xl"
            >
              {t('marketing.early_access.headline')}
            </h2>
            <p className="text-lg text-pretty text-muted-foreground">
              {t('marketing.early_access.body')}
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button asChild size="lg" className="marketing-shine shadow-glow">
                <a href={site.signUpUrl}>
                  {t(primaryCtaKey(site))}
                  <Icon name="arrow-right" data-nudge="end" />
                </a>
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">{t('marketing.early_access.note')}</p>
          </div>
          <div className="glass-strong space-y-4 rounded-2xl border border-glass-border p-5 sm:p-6">
            <IconBox icon="school" tone="brand" size="lg" />
            <ul className="space-y-3">
              <TickItem>{t('marketing.early_access.school')}</TickItem>
              <TickItem>{t('marketing.early_access.teacher')}</TickItem>
              <TickItem>{t('marketing.early_access.after')}</TickItem>
            </ul>
          </div>
        </div>
      </Reveal>
    </section>
  )
}

/** The closing band with the main call to action (home, Fitur, Harga). */
export function ClosingBand({
  headingKey = 'marketing.home.closing.headline',
  bodyKey = 'marketing.home.closing.body',
  noteKey = 'marketing.home.closing.note',
}: {
  headingKey?: string
  bodyKey?: string | null
  noteKey?: string | null
}) {
  const t = useT()
  const site = useSite()

  return (
    <section aria-labelledby="penutup" className="px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <Reveal className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl bg-gradient-brand p-8 text-primary-foreground shadow-lg sm:p-12">
        <div aria-hidden className="absolute inset-0 bg-dots-fade opacity-40 mix-blend-overlay" />
        <div className="relative max-w-2xl space-y-4">
          <h2 id="penutup" className="text-2xl font-bold tracking-tight text-balance sm:text-3xl">
            {t(headingKey)}
          </h2>
          {bodyKey && <p className="text-lg text-pretty">{t(bodyKey)}</p>}
          <Button asChild size="lg" variant="secondary" className="mt-2">
            <a href={site.signUpUrl}>
              {t(primaryCtaKey(site))}
              <Icon name="arrow-right" data-nudge="end" />
            </a>
          </Button>
          {noteKey && <p className="text-sm">{t(noteKey)}</p>}
        </div>
      </Reveal>
    </section>
  )
}
