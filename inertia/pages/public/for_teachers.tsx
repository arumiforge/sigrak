import { PublicHead } from '~/components/marketing/public_head'
import { Tag } from '~/components/marketing/parts'
import {
  Band,
  ClosingCta,
  ClosingLink,
  IconPanel,
  MoreLink,
  NoteBox,
  PageButton,
  SplitBand,
  StoryHero,
  TermGrid,
  Ticks,
  TrialButton,
} from '~/components/marketing/sections'
import { siteLinks } from '~/components/marketing/site_links'
import peranGuru from '~/images/hero/peran-guru.svg?url'
import guruDiKelas from '~/images/section/guru-di-kelas.svg?url'
import guruNilai from '~/images/section/guru-nilai.svg?url'
import { usePriceParams, useTrialParams } from '~/components/marketing/site'
import { useT } from '~/lib/i18n'

const k = (key: string) => `marketing.role_pages.teacher.${key}`

/**
 * sigrak.com/untuk-guru (copy: docs/drafts/marketing-site/pages/
 * untuk-guru.md). Starts from the teacher's week, not a feature grid;
 * sections alternate sides on laptops. Content, Di Kelas and Asesmen
 * carry "Segera hadir" until their slices ship. The draft's line that
 * Panduan shows how to make a key waits for /panduan.
 */
export default function ForTeachers() {
  const t = useT()
  const prices = usePriceParams(t)
  const trials = useTrialParams()

  return (
    <>
      <PublicHead
        title={t(k('meta_title'))}
        description={t(k('meta_description'))}
        path="/untuk-guru"
        image="/og/bagikan-guru.jpg"
        imageAlt={t('marketing.site.share_alt_teachers')}
      />
      <StoryHero
        eyebrow={t(k('eyebrow'))}
        title={t(k('headline'))}
        lead={t(k('lead'))}
        icon="teachers"
        category={1}
        scene={{ src: peranGuru, alt: t(k('hero_alt')) }}
        actions={
          <>
            <TrialButton />
            <PageButton href="/harga#sigrak-guru">{t(k('pricing_link'))}</PageButton>
          </>
        }
      />

      <Band id="untuk-siapa" title={t(k('who.headline'))}>
        <TermGrid
          columns={2}
          terms={[
            {
              key: 'class',
              title: t(k('who.class_teacher')),
              body: t(k('who.class_teacher_body')),
              icon: 'classes',
              tone: 'category-1',
            },
            {
              key: 'subject',
              title: t(k('who.subject_teacher')),
              body: t(k('who.subject_teacher_body')),
              icon: 'curriculum',
              tone: 'category-2',
            },
          ]}
        />
      </Band>

      <SplitBand
        id="bahan-ajar"
        title={t(k('materials.headline'))}
        soon="rpm"
        muted
        aside={
          <IconPanel icon="write" category={3}>
            <p className="font-semibold text-foreground">{t(k('materials.list_intro'))}</p>
            <Ticks
              items={[
                t(k('materials.change')),
                t(k('materials.fix')),
                t(k('materials.download')),
                t(k('materials.canva')),
                <>
                  {t(k('materials.quiz'), trials)}{' '}
                  <Tag tone="info">{t('marketing.site.add_on')}</Tag>
                </>,
              ]}
            />
          </IconPanel>
        }
      >
        <p>{t(k('materials.body'))}</p>
      </SplitBand>

      <SplitBand
        id="di-kelas"
        title={t(k('classroom.headline'))}
        soon="attendance"
        reverse
        aside={<IconPanel icon="offline" category={4} scene={guruDiKelas} />}
      >
        <p>{t(k('classroom.body'))}</p>
        <p>{t(k('classroom.body_2'))}</p>
      </SplitBand>

      <SplitBand
        id="nilai-rapor"
        title={t(k('scores.headline'))}
        soon="scores"
        muted
        aside={<IconPanel icon="chart" category={5} scene={guruNilai} />}
      >
        <p>{t(k('scores.body'))}</p>
        <p>
          {t(k('scores.body_2'))} <Tag tone="info">{t('marketing.site.add_on')}</Tag>
        </p>
      </SplitBand>

      <Band id="kunci-ai" title={t(k('ai_key.headline'))}>
        <div className="max-w-3xl">
          <NoteBox icon="key" title={t(k('ai_key.body'))}>
            <p>{t(k('ai_key.list_intro'))}</p>
            <Ticks
              items={[
                t(k('ai_key.cost')),
                t(k('ai_key.limit')),
                t(k('ai_key.several')),
                t(k('ai_key.no_pupils')),
                t(k('ai_key.without')),
              ]}
            />
            <MoreLink href={siteLinks.aiPolicy.href}>{t(k('ai_key.link'))}</MoreLink>
          </NoteBox>
        </div>
      </Band>

      <Band
        id="harga-guru"
        title={t(k('price.headline'))}
        muted
        intro={
          <>
            <p>{t(k('price.body'), prices)}</p>
            <p className="mt-3">{t(k('price.body_2'))}</p>
          </>
        }
      >
        <MoreLink href="/harga">{t('marketing.home.prices.link')}</MoreLink>
      </Band>

      <ClosingCta title={t(k('closing.headline'))} body={t(k('closing.body'))}>
        <TrialButton variant="secondary" />
        <ClosingLink href="/harga#sigrak-guru">{t(k('pricing_link'))}</ClosingLink>
      </ClosingCta>
    </>
  )
}
