import { IconBox } from '~/components/patterns/icon_box'
import { PublicHead } from '~/components/marketing/public_head'
import { Reveal, Tag } from '~/components/marketing/parts'
import {
  Band,
  IconPanel,
  MoreLink,
  NoteBox,
  SplitBand,
  StoryHero,
} from '~/components/marketing/sections'
import { siteLinks } from '~/components/marketing/site_links'
import aiGuru from '~/images/section/ai-guru.svg?url'
import aiKunci from '~/images/section/ai-kunci.svg?url'
import aiMurid from '~/images/section/ai-murid.svg?url'
import { useT } from '~/lib/i18n'

const k = (key: string) => `marketing.ai_policy.${key}`

/**
 * sigrak.com/kebijakan-ai (sitemap.md "Trust"): the teacher's own Kunci
 * AI (D-012, D-023), what is sent and what never is (privacy policy
 * draft §4, D-347), pupils never use AI (D-010), the teacher decides,
 * the public chatbot without AI (D-443, D-460) and the in-app assistant
 * for staff (D-393). Both assistants are not built yet: "Segera hadir".
 */
export default function AiPolicy() {
  const t = useT()

  return (
    <>
      <PublicHead
        title={t(k('meta_title'))}
        description={t(k('meta_description'))}
        path="/kebijakan-ai"
      />
      <StoryHero
        eyebrow={t(k('eyebrow'))}
        title={t(k('headline'))}
        lead={t(k('lead'))}
        icon="ai-models"
        category={3}
      />

      <SplitBand
        id="kunci-ai"
        title={t(k('keys.headline'))}
        aside={<IconPanel icon="key" category={3} scene={aiKunci} />}
      >
        <p>{t(k('keys.body'))}</p>
        <p>{t(k('keys.body_2'))}</p>
      </SplitBand>

      <Band id="dikirim" title={t(k('sent.headline'))} muted>
        <div className="grid gap-4 lg:grid-cols-2">
          <Reveal className="space-y-3 rounded-2xl border bg-background p-6 shadow-xs">
            <div className="flex items-center gap-3">
              <IconBox icon="cloud-upload" tone="primary" />
              <h3 className="text-lg font-bold">{t(k('sent.headline'))}</h3>
            </div>
            <p className="text-pretty text-muted-foreground">{t(k('sent.body'))}</p>
            <p className="text-pretty text-muted-foreground">{t(k('sent.body_2'))}</p>
          </Reveal>
          <Reveal index={1} className="space-y-3 rounded-2xl border bg-background p-6 shadow-xs">
            <div className="flex items-center gap-3">
              <IconBox icon="lock" tone="neutral" />
              <h3 className="text-lg font-bold">{t(k('never.headline'))}</h3>
            </div>
            <p className="text-pretty text-muted-foreground">{t(k('never.body'))}</p>
            <p className="text-pretty text-muted-foreground">{t(k('never.body_2'))}</p>
          </Reveal>
        </div>
        <div className="mt-6 max-w-3xl">
          <NoteBox icon="warning">
            <p>{t(k('never.ask'))}</p>
          </NoteBox>
        </div>
      </Band>

      <SplitBand
        id="murid"
        title={t(k('pupils.headline'))}
        reverse
        aside={<IconPanel icon="users" category={5} scene={aiMurid} />}
      >
        <p>{t(k('pupils.body'))}</p>
      </SplitBand>

      <SplitBand
        id="guru"
        title={t(k('teacher.headline'))}
        muted
        aside={<IconPanel icon="write" category={1} scene={aiGuru} />}
      >
        <p>{t(k('teacher.body'))}</p>
      </SplitBand>

      <Band id="asisten" title={t(k('assistants.headline'))}>
        <ul className="grid gap-4 md:grid-cols-2">
          {(
            [
              ['site', 'globe'],
              ['app', 'support'],
            ] as const
          ).map(([key, icon], index) => (
            <Reveal
              as="li"
              key={key}
              index={index}
              className="space-y-3 rounded-2xl border bg-card p-6 shadow-xs"
            >
              <h3 className="flex flex-wrap items-center gap-3 text-lg font-bold">
                <IconBox icon={icon} tone="primary" />
                {t(k(`assistants.${key}`))}
                <Tag>{t('marketing.site.soon')}</Tag>
              </h3>
              <p className="text-pretty text-muted-foreground">{t(k(`assistants.${key}_body`))}</p>
            </Reveal>
          ))}
        </ul>
        <MoreLink href={siteLinks.privacy.href} className="mt-6">
          {t(k('link'))}
        </MoreLink>
      </Band>
    </>
  )
}
