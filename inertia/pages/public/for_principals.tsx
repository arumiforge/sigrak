import { PublicHead } from '~/components/marketing/public_head'
import {
  Band,
  ClosingCta,
  ClosingLink,
  ContactButton,
  IconPanel,
  MoreLink,
  PageButton,
  SplitBand,
  Steps,
  StoryHero,
  TermGrid,
  type Term,
} from '~/components/marketing/sections'
import { siteLinks } from '~/components/marketing/site_links'
import peranKepalaSekolah from '~/images/hero/peran-kepala-sekolah.svg?url'
import kepsekData from '~/images/section/kepsek-data.svg?url'
import kepsekMengajar from '~/images/section/kepsek-mengajar.svg?url'
import { usePriceParams } from '~/components/marketing/site'
import { useT } from '~/lib/i18n'

const k = (key: string) => `marketing.role_pages.principal.${key}`

const portalParts: Omit<Term, 'title' | 'body'>[] = [
  { key: 'approval', icon: 'success' },
  { key: 'supervision', icon: 'school-view' },
  { key: 'admin_files', icon: 'document' },
  { key: 'ledger', icon: 'list' },
  { key: 'duties', icon: 'teachers' },
  { key: 'program', icon: 'curriculum' },
  { key: 'follow_up', icon: 'activity' },
  { key: 'agenda', icon: 'event' },
  { key: 'safe_school', icon: 'lock' },
  { key: 'settings', icon: 'settings' },
]

/**
 * sigrak.com/untuk-kepala-sekolah (copy: docs/drafts/marketing-site/
 * pages/untuk-kepala-sekolah.md): the weekly routine first, then the
 * other parts of the portal. The portal is slice 7, so it carries
 * "Segera hadir". The school call to action goes to /kontak once it
 * exists (UX-12c), until then to the sign-up. Buku Sekolah stays on
 * /harga as an add-on.
 */
export default function ForPrincipals() {
  const t = useT()
  const prices = usePriceParams(t)

  return (
    <>
      <PublicHead
        title={t(k('meta_title'))}
        description={t(k('meta_description'))}
        path="/untuk-kepala-sekolah"
        image="/og/bagikan-kepala-sekolah.jpg"
        imageAlt={t('marketing.site.share_alt_principals')}
      />
      <StoryHero
        eyebrow={t(k('eyebrow'))}
        title={t(k('headline'))}
        lead={t(k('lead'))}
        icon="school-view"
        category={2}
        scene={{ src: peranKepalaSekolah, alt: t(k('hero_alt')) }}
        soon="principal"
        actions={
          <>
            <ContactButton />
            <PageButton href="/harga#sigrak-sekolah">{t(k('pricing_link'))}</PageButton>
          </>
        }
      />

      <Band id="rutinitas" title={t(k('routine.headline'))} soon="principal">
        <Steps
          label={(number) => t('marketing.home.how.step', { number })}
          steps={(['summary', 'monitor', 'validation'] as const).map((step) => ({
            title: t(k(`routine.${step}`)),
            body: t(k(`routine.${step}_body`)),
          }))}
        />
        <p className="mt-6 max-w-3xl text-pretty text-muted-foreground">{t(k('routine.note'))}</p>
      </Band>

      <Band id="portal" title={t(k('portal.headline'))} soon="principal" muted>
        <TermGrid
          terms={portalParts.map((part) => ({
            ...part,
            title: t(k(`portal.${part.key}`)),
            body: t(k(`portal.${part.key}_body`)),
          }))}
        />
      </Band>

      <SplitBand
        id="masih-mengajar"
        title={t(k('teaching.headline'))}
        aside={<IconPanel icon="switch" category={1} scene={kepsekMengajar} />}
      >
        <p>{t(k('teaching.body'))}</p>
      </SplitBand>

      <SplitBand
        id="data-sekolah"
        title={t(k('data.headline'))}
        reverse
        muted
        aside={<IconPanel icon="lock" category={6} scene={kepsekData} />}
      >
        <p>{t(k('data.body'))}</p>
        <MoreLink href={siteLinks.studentData.href}>{t(k('data.link'))}</MoreLink>
      </SplitBand>

      <Band
        id="harga-sekolah"
        title={t(k('price.headline'))}
        intro={
          <>
            <p>{t(k('price.body'), prices)}</p>
            <p className="mt-3">{t(k('price.body_2'))}</p>
          </>
        }
      >
        <MoreLink href="/harga">{t(k('price.link'))}</MoreLink>
      </Band>

      <ClosingCta title={t(k('closing.headline'))} body={t(k('closing.body'))}>
        <ContactButton variant="secondary" />
        <ClosingLink href="/harga#sigrak-sekolah">{t(k('pricing_link'))}</ClosingLink>
      </ClosingCta>
    </>
  )
}
