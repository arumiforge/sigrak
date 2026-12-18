import { PublicHead } from '~/components/marketing/public_head'
import {
  Band,
  ClosingCta,
  ClosingLink,
  ContactButton,
  NoteBox,
  PageButton,
  Steps,
  StoryHero,
  TermGrid,
} from '~/components/marketing/sections'
import peranOperator from '~/images/hero/peran-operator.svg?url'
import { usePriceParams } from '~/components/marketing/site'
import { useT } from '~/lib/i18n'

const k = (key: string) => `marketing.role_pages.operator.${key}`

/**
 * sigrak.com/untuk-operator (copy: docs/drafts/marketing-site/pages/
 * untuk-operator.md). The start-of-year work (school year, classes,
 * invitations, timetable, calendar) is slice 1 and has shipped; pupil
 * transfers and the school inventory carry "Segera hadir". Dapodik sync
 * and Buku Induk are named only in the "Segera hadir" note.
 */
export default function ForOperators() {
  const t = useT()
  const prices = usePriceParams(t)

  return (
    <>
      <PublicHead
        title={t(k('meta_title'))}
        description={t(k('meta_description'))}
        path="/untuk-operator"
        image="/og/bagikan-operator.jpg"
        imageAlt={t('marketing.site.share_alt_operators')}
      />
      <StoryHero
        eyebrow={t(k('eyebrow'))}
        title={t(k('headline'))}
        lead={t(k('lead'))}
        icon="settings"
        category={3}
        scene={{ src: peranOperator, alt: t(k('hero_alt')) }}
        actions={
          <>
            <ContactButton />
            <PageButton href="/fitur#portal">{t('marketing.cta.see_features')}</PageButton>
          </>
        }
      />

      <Band id="empat-langkah" title={t(k('start.headline'))} soon="operator">
        <Steps
          label={(number) => t('marketing.home.how.step', { number })}
          steps={(['year', 'invite', 'timetable', 'calendar'] as const).map((step) => ({
            body: t(k(`start.${step}`)),
          }))}
        />
      </Band>

      <Band
        id="data-sekolah"
        title={t(k('data.headline'))}
        intro={<p>{t(k('data.body'))}</p>}
        muted
      >
        <TermGrid
          terms={[
            {
              key: 'transfers',
              title: t(k('data.transfers')),
              body: t(k('data.transfers_body')),
              icon: 'switch',
              soon: 'pupils',
            },
            {
              key: 'calendar',
              title: t(k('data.calendar')),
              body: t(k('data.calendar_body')),
              icon: 'calendar',
            },
            {
              key: 'inventory',
              title: t(k('data.inventory')),
              body: t(k('data.inventory_body')),
              icon: 'packages',
              soon: 'inventory',
            },
          ]}
        />
      </Band>

      {/* Buku Induk and Dapodik sync are in v1 (D-654) but not built yet: the
          note stays until P4-01 ships, then it goes and the page names them. */}
      <section aria-label={t('marketing.site.soon')} className="px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <NoteBox icon="sparkles" title={t('marketing.site.soon')}>
            <p>{t(k('soon.body'))}</p>
          </NoteBox>
        </div>
      </section>

      <ClosingCta title={t(k('closing.headline'))} body={t(k('closing.body'), prices)}>
        <ContactButton variant="secondary" />
        <ClosingLink href="/harga#sigrak-sekolah">{t('marketing.cta.see_pricing')}</ClosingLink>
      </ClosingCta>
    </>
  )
}
