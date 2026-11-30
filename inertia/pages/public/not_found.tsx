import { Head, Link } from '@inertiajs/react'
import { Icon } from '~/components/icon'
import { Button } from '~/components/ui/button'
import { HeroBackdrop } from '~/components/marketing/parts'
import { IconBox } from '~/components/patterns/icon_box'
import { useT } from '~/lib/i18n'

/**
 * 404 on sigrak.com (sitemap.md "Utility", studio `error-page`): what
 * happened and where to go, inside the site's header and footer.
 */
export default function NotFound() {
  const t = useT()
  return (
    <>
      <Head title={t('marketing.not_found.meta_title')} />
      <section className="relative isolate px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
        <HeroBackdrop />
        <div className="mx-auto max-w-xl space-y-5 text-center">
          <IconBox icon="search" size="xl" tone="brand" className="mx-auto" />
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            {t('marketing.not_found.headline')}
          </h1>
          <p className="text-lg text-pretty text-muted-foreground">
            {t('marketing.not_found.body')}
          </p>
          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/">{t('marketing.not_found.home')}</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/fitur">
                {t('marketing.nav.features')}
                <Icon name="arrow-right" data-nudge="end" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  )
}
