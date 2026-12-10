import { PublicHead } from '~/components/marketing/public_head'
import { IconBox } from '~/components/patterns/icon_box'
import { Reveal } from '~/components/marketing/parts'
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
} from '~/components/marketing/sections'
import peranPengawas from '~/images/hero/peran-pengawas.svg?url'
import pengawasBinaan from '~/images/section/pengawas-binaan.svg?url'
import pengawasPkks from '~/images/section/pengawas-pkks.svg?url'
import { useT } from '~/lib/i18n'

const k = (key: string) => `marketing.role_pages.supervisor.${key}`

/**
 * sigrak.com/untuk-pengawas (copy: docs/drafts/marketing-site/pages/
 * untuk-pengawas.md, updated for D-500): what the pengawas portal shows
 * (school totals, read-only), how sekolah binaan are requested and the
 * SIGRAK Pengawas rule. D-500 replaced the draft's "not sold": the plan
 * can be bought and is free while at least N supervised schools have
 * SIGRAK Sekolah; N is a console setting, so the page names no number,
 * like /harga. The draft's KKG/KKM line waits for the partner
 * programme (D-342). The whole portal is slice 7: "Segera hadir".
 */
export default function ForSupervisors() {
  const t = useT()

  return (
    <>
      <PublicHead
        title={t(k('meta_title'))}
        description={t(k('meta_description'))}
        path="/untuk-pengawas"
        image="/og/bagikan-pengawas.jpg"
        imageAlt={t('marketing.site.share_alt_supervisors')}
      />
      <StoryHero
        eyebrow={t(k('eyebrow'))}
        title={t(k('headline'))}
        lead={t(k('lead'))}
        icon="access"
        category={4}
        scene={{ src: peranPengawas, alt: t(k('hero_alt')) }}
        soon="supervisor"
        actions={
          <>
            <ContactButton />
            <PageButton href="/harga#sigrak-pengawas">{t(k('pricing_link'))}</PageButton>
          </>
        }
      />

      <Band id="kunjungan" title={t(k('visit.headline'))} soon="supervisor">
        <Steps
          label={(number) => t('marketing.home.how.step', { number })}
          steps={(['pick', 'view', 'validate', 'report'] as const).map((step) => ({
            body: t(k(`visit.${step}`)),
          }))}
        />
      </Band>

      <Band id="yang-dilihat" title={t(k('sees.headline'))} muted>
        <div className="grid gap-4 md:grid-cols-2">
          {(
            [
              ['yours', 'eye', 'primary'],
              ['school', 'lock', 'neutral'],
            ] as const
          ).map(([key, icon, tone], index) => (
            <Reveal
              key={key}
              index={index}
              className="space-y-3 rounded-2xl border bg-background p-6 shadow-xs"
            >
              <div className="flex items-center gap-3">
                <IconBox icon={icon} tone={tone} />
                <h3 className="text-lg font-bold">{t(k(`sees.${key}`))}</h3>
              </div>
              <p className="text-pretty text-muted-foreground">{t(k(`sees.${key}_body`))}</p>
            </Reveal>
          ))}
        </div>
      </Band>

      <SplitBand
        id="sekolah-binaan"
        title={t(k('add.headline'))}
        aside={<IconPanel icon="directory" category={7} scene={pengawasBinaan} />}
      >
        <p>{t(k('add.body'))}</p>
      </SplitBand>

      <SplitBand
        id="pkks"
        title={t(k('pkks.headline'))}
        reverse
        muted
        aside={<IconPanel icon="document" category={8} scene={pengawasPkks} />}
      >
        <p>{t(k('pkks.body'))}</p>
      </SplitBand>

      <Band id="harga-pengawas" title={t(k('price.headline'))} intro={<p>{t(k('price.body'))}</p>}>
        <MoreLink href="/harga#sigrak-pengawas">{t('marketing.cta.see_pricing')}</MoreLink>
      </Band>

      <ClosingCta title={t(k('closing.headline'))} body={t(k('closing.body'))}>
        <ContactButton variant="secondary" />
        <ClosingLink href="/fitur#portal">{t('marketing.cta.see_features')}</ClosingLink>
      </ClosingCta>
    </>
  )
}
