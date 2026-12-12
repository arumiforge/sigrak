import { PublicHead } from '~/components/marketing/public_head'
import { Tag } from '~/components/marketing/parts'
import {
  ClosingCta,
  ClosingLink,
  IconPanel,
  SplitBand,
  StoryHero,
  TrialButton,
} from '~/components/marketing/sections'
import jenjangMiHero from '~/images/hero/jenjang-mi-hero.svg?url'
import miAgama from '~/images/section/mi-agama.svg?url'
import miKbc from '~/images/section/mi-kbc.svg?url'
import miKurikulum from '~/images/section/mi-kurikulum.svg?url'
import miRapor from '~/images/section/mi-rapor.svg?url'
import miWaliKelas from '~/images/section/mi-wali-kelas.svg?url'
import { useT } from '~/lib/i18n'

const k = (key: string) => `marketing.level_pages.madrasah.${key}`

/**
 * sigrak.com/madrasah (copy: docs/drafts/marketing-site/pages/
 * madrasah.md): MI as a first-class level. The path says "madrasah"
 * (D-435) while v1 covers MI only, so the copy says MI where it matters
 * (D-396). The draft's sentence on Arabic text in PDFs waits for the
 * D-450 path to ship, as the draft asks. KBC in the RPM, the wali kelas
 * workload (Pembagian Tugas) and the RDM export carry "Segera hadir".
 */
export default function LevelMadrasah() {
  const t = useT()

  return (
    <>
      <PublicHead
        title={t(k('meta_title'))}
        description={t(k('meta_description'))}
        path="/madrasah"
        image="/og/bagikan-madrasah.jpg"
        imageAlt={t('marketing.site.share_alt_madrasah')}
      />
      <StoryHero
        eyebrow={t(k('eyebrow'))}
        title={t(k('headline'))}
        lead={t(k('lead'))}
        icon="story"
        category={5}
        scene={{ src: jenjangMiHero, alt: t(k('hero_alt')) }}
        actions={<TrialButton />}
      />

      <SplitBand
        id="kurikulum"
        title={t(k('structure.headline'))}
        soon="curriculum"
        aside={<IconPanel icon="curriculum" category={5} scene={miKurikulum} />}
      >
        <p>{t(k('structure.body'))}</p>
      </SplitBand>

      <SplitBand
        id="agama"
        title={t(k('religion.headline'))}
        soon="curriculum"
        reverse
        muted
        aside={<IconPanel icon="book" category={6} scene={miAgama} />}
      >
        <p>{t(k('religion.body'))}</p>
      </SplitBand>

      <SplitBand
        id="kbc"
        title={t(k('kbc.headline'))}
        soon="rpm"
        aside={<IconPanel icon="write" category={7} scene={miKbc} />}
      >
        <p>{t(k('kbc.body'))}</p>
        <p className="text-base">{t(k('kbc.note'))}</p>
      </SplitBand>

      <SplitBand
        id="wali-kelas"
        title={t(k('homeroom.headline'))}
        soon="principal"
        reverse
        muted
        aside={<IconPanel icon="teachers" category={8} scene={miWaliKelas} />}
      >
        <p>{t(k('homeroom.body'))}</p>
      </SplitBand>

      <SplitBand
        id="rapor"
        title={t(k('report.headline'))}
        soon="report"
        aside={<IconPanel icon="graduation" category={2} scene={miRapor} />}
      >
        <p>
          {t(k('report.body'))} <Tag tone="info">{t('marketing.site.add_on')}</Tag>
        </p>
      </SplitBand>

      <ClosingCta title={t(k('closing.headline'))}>
        <TrialButton variant="secondary" />
        <ClosingLink href="/sd">{t(k('closing.other'))}</ClosingLink>
      </ClosingCta>
    </>
  )
}
