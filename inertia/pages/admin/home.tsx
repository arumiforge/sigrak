import { Link, usePage } from '@inertiajs/react'
import { Icon, type IconName } from '~/components/icon'
import { PageHeader } from '~/components/patterns/page_header'
import { DeferredSection, SkeletonCards } from '~/components/patterns/skeletons'
import { formatNumber } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { useFeatureFlags } from '~/lib/features'
import { consoleNav, groupBySection } from '~/lib/navigation'
import { useMayOpenApprovals } from '~/lib/use_approvals_gate'
import { cn } from '~/lib/utils'

type AttentionKey =
  | 'help_new'
  | 'problems_new'
  | 'problems_triaged'
  | 'curriculum_signoff'
  | 'curriculum_publish'
  | 'failed_jobs'

type AttentionItem = { key: AttentionKey; count: number; href: string }

type Props = {
  /** Deferred: the counts the viewer's roles can act on. */
  attention?: AttentionItem[]
}

const attentionIcons: Record<AttentionKey, IconName> = {
  help_new: 'support',
  problems_new: 'problem',
  problems_triaged: 'problem',
  curriculum_signoff: 'curriculum',
  curriculum_publish: 'curriculum',
  failed_jobs: 'health',
}

function Attention({ items }: { items: AttentionItem[] }) {
  const t = useT()
  if (items.length === 0) return null
  const waiting = items.filter((item) => item.count > 0)

  return (
    <section aria-labelledby="attention-title" className="mb-8">
      <h2 id="attention-title" className="text-xl font-bold">
        {t('console.home.attention_title')}
      </h2>
      {waiting.length === 0 && (
        <p className="mt-1 text-sm text-muted-foreground">{t('console.home.attention_empty')}</p>
      )}
      <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <li key={item.key}>
            <Link
              href={item.href}
              prefetch
              data-testid={`attention-${item.key}`}
              className={cn(
                'flex min-h-20 flex-col justify-center gap-1 rounded-xl border bg-card p-4 shadow-xs hover:border-primary hover:bg-accent',
                item.count > 0 && 'border-warning/45'
              )}
            >
              <span className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Icon name={attentionIcons[item.key]} size={18} />
                {t(`console.home.attention.${item.key}`)}
              </span>
              <span
                className={cn(
                  'text-2xl font-bold tabular-nums',
                  item.count === 0 && 'text-muted-foreground'
                )}
              >
                {formatNumber(item.count)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

/**
 * Konsol home (R2-09): "Perlu ditindaklanjuti" with the counts the
 * viewer's roles act on, then every console page they may open,
 * grouped like the sidebar.
 */
export default function AdminHome({ attention }: Props) {
  const t = useT()
  const { viewer, staffAbilities, navigation } = usePage().props
  const features = useFeatureFlags()
  const mayOpenApprovals = useMayOpenApprovals()
  const groups = groupBySection(
    consoleNav(staffAbilities, navigation?.consoleSections, features, mayOpenApprovals).filter(
      (item) => item.href !== '/'
    )
  )

  return (
    <>
      <PageHeader
        title={t('areas.admin.title')}
        description={t('areas.admin.greeting', { name: viewer?.name ?? '' })}
      >
        <p className="mt-1 max-w-3xl text-muted-foreground">{t('console.home.intro')}</p>
      </PageHeader>

      <DeferredSection
        data="attention"
        fallback={<SkeletonCards cards={3} className="mb-8 lg:grid-cols-3" />}
      >
        <Attention items={attention ?? []} />
      </DeferredSection>

      <div className="space-y-6">
        {groups.map((group) => (
          <section
            key={group.section ?? 'main'}
            aria-label={group.section ? t(group.section) : undefined}
          >
            {group.section && (
              <h2 className="mb-2 text-sm font-semibold text-muted-foreground">
                {t(group.section)}
              </h2>
            )}
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {group.items.map((item) => (
                <li key={item.key}>
                  <Link
                    href={item.href}
                    prefetch
                    className="flex min-h-14 items-center gap-3 rounded-xl border bg-card shadow-xs p-4 font-semibold hover:border-primary hover:bg-accent hover:text-primary"
                  >
                    <Icon name={item.icon} />
                    {t(item.label)}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  )
}
