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
import jenjangSdHero from '~/images/hero/jenjang-sd-hero.svg?url'
import sdAgama from '~/images/section/sd-agama.svg?url'
import sdGuru from '~/images/section/sd-guru.svg?url'
import sdKurikulum from '~/images/section/sd-kurikulum.svg?url'
import sdMuatanLokal from '~/images/section/sd-muatan-lokal.svg?url'
import sdRapor from '~/images/section/sd-rapor.svg?url'
import { useT } from '~/lib/i18n'

const k = (key: string) => `marketing.level_pages.sd.${key}`

/**
 * sigrak.com/sd (copy: docs/drafts/marketing-site/pages/sd.md): SD
 * rules built in. Region-neutral (D-459): no region is named as the
 * pilot. Curriculum, classes, timetable and calendar have shipped
 * (slice 1); the e-Rapor SD export carries "Segera hadir".
 */
export default function LevelSd() {
  const t = useT()

  return (
    <>
      <PublicHead
        title={t(k('meta_title'))}
        description={t(k('meta_description'))}
        path="/sd"
        image="/og/bagikan-sd.jpg"
        imageAlt={t('marketing.site.share_alt_sd')}
      />
      <StoryHero
        eyebrow={t(k('eyebrow'))}
        title={t(k('headline'))}
        lead={t(k('lead'))}
        icon="school"
        category={1}
        scene={{ src: jenjangSdHero, alt: t(k('hero_alt')) }}
        actions={<TrialButton />}
      />

      <SplitBand
        id="kurikulum"
        title={t(k('structure.headline'))}
        soon="curriculum"
        aside={<IconPanel icon="curriculum" category={1} scene={sdKurikulum} />}
      >
        <p>{t(k('structure.body'))}</p>
        <p>{t(k('structure.body_2'))}</p>
      </SplitBand>

      <SplitBand
        id="agama"
        title={t(k('religion.headline'))}
        soon="curriculum"
        reverse
        muted
        aside={<IconPanel icon="book" category={2} scene={sdAgama} />}
      >
        <p>{t(k('religion.body'))}</p>
      </SplitBand>

      <SplitBand
        id="guru"
        title={t(k('teachers.headline'))}
        soon="timetable"
        aside={<IconPanel icon="teachers" category={3} scene={sdGuru} />}
      >
        <p>{t(k('teachers.body'))}</p>
      </SplitBand>

      <SplitBand
        id="muatan-lokal"
        title={t(k('local.headline'))}
        reverse
        muted
        aside={<IconPanel icon="region" category={4} scene={sdMuatanLokal} />}
      >
        <p>{t(k('local.body'))}</p>
      </SplitBand>

      <SplitBand
        id="rapor"
        title={t(k('report.headline'))}
        soon="report"
        aside={<IconPanel icon="graduation" category={5} scene={sdRapor} />}
      >
        <p>
          {t(k('report.body'))} <Tag tone="info">{t('marketing.site.add_on')}</Tag>
        </p>
      </SplitBand>

      <ClosingCta title={t(k('closing.headline'))}>
        <TrialButton variant="secondary" />
        <ClosingLink href="/madrasah">{t(k('closing.other'))}</ClosingLink>
      </ClosingCta>
    </>
  )
}
