import { IconBox } from '~/components/patterns/icon_box'
import { categoryTone } from '~/components/patterns/icon_box_tones'
import type { IconName } from '~/components/icon'
import { PublicHead } from '~/components/marketing/public_head'
import { Reveal } from '~/components/marketing/parts'
import {
  Band,
  ClosingCta,
  ClosingLink,
  IconPanel,
  SplitBand,
  StoryHero,
  Ticks,
  TrialButton,
} from '~/components/marketing/sections'
import tentangKebijakan from '~/images/section/tentang-kebijakan.svg?url'
import tentangMisi from '~/images/section/tentang-misi.svg?url'
import { useT } from '~/lib/i18n'

const k = (key: string) => `marketing.about.${key}`

const missions = ['routine', 'content', 'rules', 'leaders', 'signal', 'ownership'] as const

const values: { key: string; icon: IconName }[] = [
  { key: 'quick', icon: 'today' },
  { key: 'clear', icon: 'search' },
  { key: 'reliable', icon: 'success' },
  { key: 'grounded', icon: 'region' },
  { key: 'respect', icon: 'teachers' },
]

/**
 * sigrak.com/tentang (sitemap.md "Company"): why SIGRAK exists (the
 * vision), what we do (the mission), the five values and the position
 * "Berpijak pada kebijakan, leluasa berinovasi" (D-352), all from
 * docs/final/product-concept.md. The company identity ([Nama PT],
 * address) joins once it exists (D-460); no name or address is guessed.
 */
export default function About() {
  const t = useT()

  return (
    <>
      <PublicHead
        title={t(k('meta_title'))}
        description={t(k('meta_description'))}
        path="/tentang"
      />
      <StoryHero
        eyebrow={t(k('eyebrow'))}
        title={t(k('headline'))}
        lead={t(k('lead'))}
        icon="idea"
        category={6}
        actions={<TrialButton />}
      />

      <SplitBand
        id="yang-kami-kerjakan"
        title={t(k('mission.headline'))}
        muted
        aside={<IconPanel icon="done" category={1} scene={tentangMisi} />}
      >
        <Ticks items={missions.map((key) => t(k(`mission.${key}`)))} />
      </SplitBand>

      <Band id="nilai" title={t(k('values.headline'))} intro={<p>{t(k('values.intro'))}</p>}>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {values.map((value, index) => (
            <Reveal
              as="li"
              key={value.key}
              index={index}
              className="flex flex-col gap-3 rounded-2xl border bg-card p-5 shadow-xs"
            >
              <IconBox icon={value.icon} size="lg" tone={categoryTone(index)} />
              <h3 className="text-lg font-bold">{t(k(`values.${value.key}`))}</h3>
              <p className="text-pretty text-muted-foreground">
                {t(k(`values.${value.key}_body`))}
              </p>
            </Reveal>
          ))}
        </ul>
      </Band>

      <SplitBand
        id="kebijakan"
        title={t(k('position.headline'))}
        reverse
        muted
        aside={<IconPanel icon="legal" category={3} scene={tentangKebijakan} />}
      >
        <p>{t(k('position.body'))}</p>
        <p>{t(k('position.body_2'))}</p>
      </SplitBand>

      <ClosingCta title={t(k('closing.headline'))}>
        <TrialButton variant="secondary" />
        <ClosingLink href="/fitur">{t('marketing.cta.see_features')}</ClosingLink>
      </ClosingCta>
    </>
  )
}
