import type { IconName } from '~/components/icon'
import { IconBox } from '~/components/patterns/icon_box'
import { categoryTone } from '~/components/patterns/icon_box_tones'
import { PublicHead } from '~/components/marketing/public_head'
import { Reveal } from '~/components/marketing/parts'
import { Band, MoreLink, NoteBox, StoryHero, Ticks } from '~/components/marketing/sections'
import { SiteAnchor } from '~/components/marketing/navbar'
import { siteLinks } from '~/components/marketing/site_links'
import { useT } from '~/lib/i18n'
import { Icon } from '~/components/icon'

const k = (key: string) => `marketing.security.${key}`

const groups: { key: string; icon: IconName; items: string[] }[] = [
  { key: 'where', icon: 'region', items: ['server', 'files', 'backups'] },
  { key: 'access', icon: 'access', items: ['schools', 'roles', 'support'] },
  { key: 'backup', icon: 'cloud-upload', items: ['keep', 'drill', 'target'] },
  { key: 'sign_in', icon: 'lock', items: ['https', 'limits', 'two_factor'] },
  { key: 'practice', icon: 'done', items: ['staging', 'logs', 'changes', 'breach'] },
]

/**
 * sigrak.com/keamanan (sitemap.md "Trust"): how data is protected, in
 * plain words, from the controls decided in D-398, D-400, D-404, D-405,
 * D-343 and D-430 and the privacy policy draft (§6, §8). Recovery is
 * written as a target, not a measured result. Reporting a security
 * problem points to /kontak once it exists (UX-12c); the security.txt
 * address is still a placeholder, so it is not shown.
 */
export default function Security() {
  const t = useT()

  return (
    <>
      <PublicHead
        title={t(k('meta_title'))}
        description={t(k('meta_description'))}
        path="/keamanan"
      />
      <StoryHero
        eyebrow={t(k('eyebrow'))}
        title={t(k('headline'))}
        lead={t(k('lead'))}
        icon="lock"
        category={6}
      />

      <section aria-label={t(k('headline'))} className="px-4 pb-6 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-4 md:grid-cols-2 xl:grid-cols-3">
          {groups.map((group, index) => (
            <Reveal
              key={group.key}
              as="article"
              index={index}
              className="space-y-4 rounded-3xl border bg-card p-6 shadow-xs"
            >
              <div className="flex items-center gap-3">
                <IconBox icon={group.icon} size="lg" tone={categoryTone(index)} />
                <h2 className="text-xl font-bold text-balance">{t(k(`${group.key}.headline`))}</h2>
              </div>
              <Ticks items={group.items.map((item) => t(k(`${group.key}.${item}`)))} />
            </Reveal>
          ))}
        </div>
      </section>

      {siteLinks.contact.ready && (
        <Band id="laporkan" title={t(k('report.headline'))}>
          <div className="max-w-3xl">
            <NoteBox icon="warning">
              <p>{t(k('report.body'))}</p>
              <MoreLink href={siteLinks.contact.href}>{t('marketing.nav.contact')}</MoreLink>
            </NoteBox>
          </div>
        </Band>
      )}

      <Band id="baca-juga" title={t(k('links.headline'))} muted>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {(
            [
              [siteLinks.studentData, 'student_data'],
              [siteLinks.privacy, 'privacy'],
              [siteLinks.aiPolicy, 'ai_policy'],
              [siteLinks.status, 'status'],
            ] as const
          ).map(([entry, key]) => (
            <li key={key}>
              <SiteAnchor
                entry={entry}
                className="flex min-h-14 items-center justify-between gap-3 rounded-2xl border bg-background px-5 py-3 font-semibold transition-shadow hover:shadow-md"
              >
                {t(k(`links.${key}`))}
                <Icon
                  name={entry.external ? 'external' : 'chevron-right'}
                  size={16}
                  className="shrink-0 text-primary"
                  label={entry.external ? t('marketing.site.external') : undefined}
                />
              </SiteAnchor>
            </li>
          ))}
        </ul>
      </Band>
    </>
  )
}
