import { Icon, type IconName } from '~/components/icon'
import { ClosingBand } from '~/components/marketing/early_access_block'
import { Reveal, Tag } from '~/components/marketing/parts'
import { IconBox } from '~/components/patterns/icon_box'
import { CATEGORY_TONES } from '~/components/patterns/icon_box_tones'
import { PageHero } from '~/components/marketing/page_hero'
import { PublicHead } from '~/components/marketing/public_head'
import type { ShippedFeature } from '~/components/marketing/ship_status'
import { usePrices, useShipped } from '~/components/marketing/site'
import type { AddOn } from '~/components/public_tools/price_quote'
import { useT } from '~/lib/i18n'

/** `addOn`: the add-on the feature belongs to; tagged while `prices.add_ons` sells it. */
type Item = { key: ShippedFeature; group: string; addOn?: AddOn; note?: string }

type Group = {
  id: string
  label: string
  headline: string
  intro?: string
  icon: IconName
  category: number
  items?: Item[]
  body?: string[]
}

const item = (group: string, key: ShippedFeature, extra: Partial<Item> = {}): Item => ({
  key,
  group,
  ...extra,
})

const ADD_ON = {
  games: 'games',
  tka: 'tka',
  report: 'report',
  finance: 'finance',
} as const satisfies Record<string, AddOn>

/**
 * Feature groups of /fitur in the app's own order: the five teacher
 * menus, then the portals, documents and Kunci AI
 * (docs/drafts/marketing-site/pages/fitur.md).
 */
const groups: Group[] = [
  {
    id: 'buat',
    label: 'marketing.features.groups.create',
    headline: 'marketing.features.create.headline',
    intro: 'marketing.features.create.intro',
    icon: 'write',
    category: 1,
    items: [
      item('create', 'rpm'),
      item('create', 'cocurricular'),
      item('create', 'question_bank'),
      item('create', 'worksheet'),
      item('create', 'quiz', { addOn: ADD_ON.games }),
      item('create', 'tka_package', { addOn: ADD_ON.tka }),
      item('create', 'instruments'),
      item('create', 'curriculum'),
      item('create', 'fix_part'),
      item('create', 'policy'),
    ],
  },
  {
    id: 'di-kelas',
    label: 'marketing.features.groups.classroom',
    headline: 'marketing.features.classroom.headline',
    intro: 'marketing.features.classroom.intro',
    icon: 'offline',
    category: 2,
    items: [
      item('classroom', 'attendance'),
      item('classroom', 'journal'),
      item('classroom', 'notes'),
      item('classroom', 'observation'),
      item('classroom', 'offline_rpm'),
    ],
  },
  {
    id: 'asesmen',
    label: 'marketing.features.groups.assessment',
    headline: 'marketing.features.assessment.headline',
    icon: 'chart',
    category: 3,
    items: [
      item('assessment', 'plan'),
      item('assessment', 'scores'),
      item('assessment', 'scan'),
      item('assessment', 'analysis'),
      item('assessment', 'report', { addOn: ADD_ON.report }),
      item('assessment', 'tka', {
        addOn: ADD_ON.tka,
        note: 'marketing.features.assessment.tka_note',
      }),
    ],
  },
  {
    id: 'kelas-saya',
    label: 'marketing.features.groups.classes',
    headline: 'marketing.features.classes.headline',
    icon: 'classes',
    category: 4,
    items: [
      item('classes', 'pupils'),
      item('classes', 'timetable'),
      item('classes', 'duty'),
      item('classes', 'extracurricular'),
      item('classes', 'finance', { addOn: ADD_ON.finance }),
      item('classes', 'inventory', { addOn: ADD_ON.finance }),
      item('classes', 'parents'),
    ],
  },
  {
    id: 'hari-ini',
    label: 'marketing.features.groups.today',
    headline: 'marketing.features.today.headline',
    icon: 'today',
    category: 5,
    body: ['marketing.features.today.body'],
  },
  {
    id: 'portal',
    label: 'marketing.features.groups.portal',
    headline: 'marketing.features.portal.headline',
    intro: 'marketing.features.portal.intro',
    icon: 'school',
    category: 6,
    items: [item('portal', 'principal'), item('portal', 'operator'), item('portal', 'supervisor')],
  },
  {
    id: 'dokumen',
    label: 'marketing.features.groups.documents',
    headline: 'marketing.features.documents.headline',
    icon: 'printer',
    category: 7,
    items: [
      item('documents', 'letterhead'),
      item('documents', 'paper'),
      item('documents', 'download'),
      item('documents', 'my_documents'),
      item('documents', 'admin_files'),
    ],
  },
  {
    id: 'kunci-ai',
    label: 'marketing.features.groups.ai_keys',
    headline: 'marketing.features.ai_keys.headline',
    icon: 'key',
    category: 8,
    body: ['marketing.features.ai_keys.body', 'marketing.features.ai_keys.body_2'],
  },
]

const upcoming = ['student_book', 'parents', 'fees', 'meals', 'library'] as const

/**
 * sigrak.com/fitur (D-435): every v1 feature grouped like the app, a
 * sticky index on laptops and a scrollable chip row on phones. Each
 * claim not yet shipped says "Segera hadir"; add-ons link to the price
 * list (text tags, not colour alone). Studio sources:
 * features-section (grouped lists with icon boxes), bento-grid.
 */
export default function Features() {
  const t = useT()
  const { addOns } = usePrices()
  const isShipped = useShipped()

  return (
    <>
      <PublicHead
        title={t('marketing.features.meta_title')}
        description={t('marketing.features.meta_description')}
        path="/fitur"
        image="/og/bagikan-fitur.jpg"
        imageAlt={t('marketing.site.share_alt_features')}
      />
      <PageHero title={t('marketing.features.headline')} intro={t('marketing.features.intro')}>
        {/* Phones and tablets: the index as a chip row (works without JavaScript). */}
        <nav aria-label={t('marketing.features.index_label')} className="-mx-4 lg:hidden">
          <ul className="flex gap-2 overflow-x-auto px-4 pt-2 pb-1">
            {[
              ...groups.map((group) => [group.id, group.label]),
              ['segera-hadir', 'marketing.features.groups.soon'],
            ].map(([id, label]) => (
              <li key={id} className="shrink-0">
                <a
                  href={`#${id}`}
                  className="inline-flex min-h-11 items-center rounded-full border bg-card px-4 text-sm font-semibold whitespace-nowrap hover:bg-accent"
                >
                  {t(label)}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </PageHero>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 pb-8 sm:px-6 lg:grid-cols-[14rem_1fr] lg:px-8">
        <aside className="hidden lg:block">
          <nav aria-label={t('marketing.features.index_label')} className="sticky top-24">
            <ul className="space-y-0.5 border-l">
              {groups.map((group) => (
                <li key={group.id}>
                  <a
                    href={`#${group.id}`}
                    className="-ml-px flex min-h-10 items-center gap-2 border-l-2 border-transparent pl-4 text-sm font-semibold text-foreground hover:border-primary hover:text-primary"
                  >
                    <Icon name={group.icon} size={16} />
                    {t(group.label)}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="#segera-hadir"
                  className="-ml-px flex min-h-10 items-center gap-2 border-l-2 border-transparent pl-4 text-sm font-semibold text-foreground hover:border-primary hover:text-primary"
                >
                  <Icon name="sparkles" size={16} />
                  {t('marketing.features.groups.soon')}
                </a>
              </li>
            </ul>
          </nav>
        </aside>

        <div className="min-w-0 space-y-6">
          {groups.map((group) => (
            <section
              key={group.id}
              id={group.id}
              aria-labelledby={`${group.id}-judul`}
              className="scroll-mt-24 rounded-3xl border bg-card p-5 shadow-xs sm:p-8"
            >
              <Reveal className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <IconBox icon={group.icon} size="lg" tone={CATEGORY_TONES[group.category - 1]} />
                <header className="space-y-2">
                  <h2
                    id={`${group.id}-judul`}
                    className="text-2xl font-bold tracking-tight text-balance"
                  >
                    {t(group.headline)}
                  </h2>
                  {group.intro && (
                    <p className="text-lg text-pretty text-muted-foreground">{t(group.intro)}</p>
                  )}
                </header>
              </Reveal>
              {group.body && (
                <div className="mt-4 space-y-3 sm:pl-16">
                  {group.body.map((paragraph) => (
                    <p key={paragraph} className="text-pretty text-muted-foreground">
                      {t(paragraph)}
                    </p>
                  ))}
                </div>
              )}
              {group.items && (
                <dl className="mt-6 grid gap-x-8 gap-y-5 sm:pl-16 md:grid-cols-2">
                  {group.items.map((entry, index) => (
                    <Reveal key={entry.key} index={index} className="space-y-1">
                      <dt className="flex flex-wrap items-center gap-2 font-bold">
                        {t(`marketing.features.names.${entry.key}`)}
                        {!isShipped(entry.key) && <Tag>{t('marketing.site.soon')}</Tag>}
                        {entry.addOn && addOns.includes(entry.addOn) && (
                          <Tag tone="info" href="/harga#fitur-tambahan">
                            {t('marketing.site.add_on')}:{' '}
                            {t(`marketing.pricing.add_ons.names.${entry.addOn}`)}
                          </Tag>
                        )}
                      </dt>
                      <dd className="text-pretty text-muted-foreground">
                        {t(`marketing.features.${entry.group}.${entry.key}`)}
                        {entry.note && <span className="mt-1 block text-sm">{t(entry.note)}</span>}
                      </dd>
                    </Reveal>
                  ))}
                </dl>
              )}
            </section>
          ))}

          <section
            id="segera-hadir"
            aria-labelledby="segera-hadir-judul"
            className="scroll-mt-24 rounded-3xl border border-dashed bg-gradient-brand-soft p-5 sm:p-8"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
              <IconBox icon="sparkles" size="lg" tone="glass" />
              <div className="space-y-3">
                <h2 id="segera-hadir-judul" className="text-2xl font-bold tracking-tight">
                  {t('marketing.features.upcoming.headline')}
                </h2>
                <ul className="flex flex-wrap gap-2">
                  {upcoming.map((key) => (
                    <li
                      key={key}
                      className="glass-strong inline-flex min-h-9 items-center rounded-full border border-glass-border px-3 text-sm font-semibold"
                    >
                      {t(`marketing.features.upcoming.items.${key}`)}
                    </li>
                  ))}
                </ul>
                <p className="text-pretty">{t('marketing.features.upcoming.body')}</p>
              </div>
            </div>
          </section>
        </div>
      </div>

      <ClosingBand headingKey="marketing.features.closing.headline" bodyKey={null} noteKey={null} />
    </>
  )
}
