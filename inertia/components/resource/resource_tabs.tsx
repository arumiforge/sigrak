import { useState, type ReactNode } from 'react'
import { router, usePage } from '@inertiajs/react'
import { Icon, type IconName } from '~/components/icon'
import { SkeletonList } from '~/components/patterns/skeletons'
import { useRegisterPageRecord } from '~/components/shell/shell_state'
import { Button } from '~/components/ui/button'
import { Tabs as TabsPrimitive } from 'radix-ui'
import { Tabs, TabsList, TabsTrigger } from '~/components/ui/tabs'
import { FIRST_TAB, tabHref, tabLabelKey, type TabKey } from '~/lib/console_resource'
import { useT } from '~/lib/i18n'
import { cn } from '~/lib/utils'

const TAB_ICONS: Record<TabKey, IconName> = {
  'ringkasan': 'grid',
  'pengaturan': 'settings',
  'aktivitas': 'activity',
  'riwayat-versi': 'archive',
}

type Status =
  { state: 'idle' } | { state: 'loading'; tab: TabKey } | { state: 'error'; tab: TabKey }

/**
 * The fixed tabs of a resource page (admin-panel.md §6, D-565, D-591)
 * in the `motion-tabs` look: Ringkasan, Pengaturan, Aktivitas, Riwayat
 * versi, only those the server sent. Each tab has its own URL
 * (`?tab=`); the server sends only the open tab's data, so a switch is
 * an Inertia visit that keeps the scroll and replaces the history
 * entry. While it loads the panel shows a skeleton; a failed load says
 * so in the panel with "Coba lagi". The open tab goes into the
 * breadcrumb (record › tab); on phones the tab row scrolls sideways.
 */
export function ResourceTabs({
  tabs,
  active,
  record,
  children,
}: {
  tabs: TabKey[]
  active: TabKey
  /** The record's name for the breadcrumb ("SDN Jati 1"). */
  record: string
  /** The open tab's content. */
  children: ReactNode
}) {
  const t = useT()
  const { url } = usePage()
  const [status, setStatus] = useState<Status>({ state: 'idle' })
  useRegisterPageRecord({ label: record }, active === FIRST_TAB ? null : t(tabLabelKey(active)))

  const visit = (tab: TabKey) => {
    let failed = false
    router.get(
      tabHref(url, tab),
      {},
      {
        preserveScroll: true,
        // Same page component: keep it mounted, so the keyboard focus stays on the tab.
        preserveState: true,
        replace: true,
        onStart: () => setStatus({ state: 'loading', tab }),
        onHttpException: () => {
          failed = true
          return false
        },
        onNetworkError: () => {
          failed = true
          return false
        },
        onFinish: () => setStatus(failed ? { state: 'error', tab } : { state: 'idle' }),
      }
    )
  }

  /** Another tab is a visit; the open one again does nothing. */
  const open = (tab: TabKey) => {
    if (tab === active && status.state === 'idle') return
    visit(tab)
  }

  const shown = status.state === 'idle' ? active : status.tab

  // One tab needs no tab row; the page is its Ringkasan.
  if (tabs.length < 2) return <div data-testid="resource-panel">{children}</div>

  return (
    <Tabs value={shown} onValueChange={(next) => open(next as TabKey)} className="gap-5">
      <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <TabsList aria-label={t('console_resource.tabs.label')} data-testid="resource-tabs">
          {tabs.map((tab) => (
            <TabsTrigger key={tab} value={tab} data-testid={`tab-${tab}`}>
              <Icon name={TAB_ICONS[tab]} />
              {t(tabLabelKey(tab))}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {/* The Radix panel without the fade-in: the content is there on the server's first paint. */}
      <TabsPrimitive.Content
        value={shown}
        className="rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
        data-testid="resource-panel"
        aria-busy={status.state === 'loading'}
      >
        {status.state === 'loading' ? (
          <SkeletonList rows={5} />
        ) : status.state === 'error' ? (
          <TabError onRetry={() => visit(status.tab)} />
        ) : (
          children
        )}
      </TabsPrimitive.Content>
    </Tabs>
  )
}

/** A panel that could not load: plain words and "Coba lagi" (§17). */
export function TabError({ onRetry, className }: { onRetry: () => void; className?: string }) {
  const t = useT()
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-start gap-3 rounded-xl border bg-card p-5 sm:flex-row sm:items-center',
        className
      )}
      data-testid="tab-error"
    >
      <Icon name="warning" className="text-warning" />
      <p className="flex-1">{t('console_resource.tabs.error')}</p>
      <Button variant="outline" onClick={onRetry}>
        <Icon name="loading" />
        {t('common.actions.retry')}
      </Button>
    </div>
  )
}
