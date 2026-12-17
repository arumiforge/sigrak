import type { ReactNode } from 'react'
import { usePage } from '@inertiajs/react'
import { ActivityLog } from '~/components/activity/activity_log'
import { ResourceSettings } from '~/components/resource/resource_settings'
import { ResourceTabs } from '~/components/resource/resource_tabs'
import { VersionHistory } from '~/components/resource/version_history'
import {
  activityPageOf,
  pageHref,
  tabOf,
  tabsOf,
  versionHistoryOf,
  type ActivityPage,
  type ResourceSettingsPayload,
  type TabKey,
  type VersionHistory as VersionHistoryPayload,
} from '~/lib/console_resource'
import { useT } from '~/lib/i18n'

/**
 * The tab props every resource detail page shares (RS-77 part c
 * contract): the open tab, the tabs this person may open, and only the
 * open tab's payload. Read again with fallbacks before drawing.
 */
export type ResourceTabProps = {
  tab?: TabKey
  tabs?: TabKey[]
  activity?: ActivityPage
  versions?: VersionHistoryPayload
  settings?: ResourceSettingsPayload
}

/** The open tab and the tabs this person sees, read from the page props. */
export function resourceTabsOf(props: ResourceTabProps): { tab: TabKey; tabs: TabKey[] } {
  const tabs = tabsOf(props.tabs)
  return { tab: tabOf(props.tab, tabs), tabs }
}

/**
 * The tabs of a resource detail page with their content: the page
 * passes its Ringkasan as `summary`; Pengaturan, Aktivitas and Riwayat
 * versi come from the shared props. Only the open tab's payload is sent,
 * so a tab switch is a visit.
 */
export function ResourceTabPanels({
  props,
  record,
  summary,
}: {
  props: ResourceTabProps
  /** The record's name: the breadcrumb and the restore question. */
  record: string
  /** The Ringkasan tab (today's page content). */
  summary: () => ReactNode
}) {
  const t = useT()
  const { url } = usePage()
  const { tab, tabs } = resourceTabsOf(props)

  return (
    <ResourceTabs tabs={tabs} active={tab} record={record}>
      {tab === 'ringkasan' && summary()}
      {tab === 'pengaturan' && <ResourceSettings settings={props.settings} />}
      {tab === 'aktivitas' && (
        <ActivityLog
          activity={activityPageOf(props.activity)}
          pageHref={(page) => pageHref(url, page)}
          caption={t('console_resource.log.caption_record', { name: record })}
        />
      )}
      {tab === 'riwayat-versi' && (
        <VersionHistory history={versionHistoryOf(props.versions)} name={record} />
      )}
    </ResourceTabs>
  )
}
