import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { usePage } from '@inertiajs/react'
import type { PageCrumbs } from '~/lib/navigation'

/**
 * What a page tells the persistent shell (UX-03): its title, for the
 * last breadcrumb in the header, and on a resource page the record and
 * the open tab (D-565: group › service › record › tab). Each value is
 * stored with the URL it belongs to, so a page that does not give one
 * never shows the previous page's. Outside a shell (public, sign-in,
 * exam pages) the setters do nothing.
 */
type PageTitle = { url: string; title: string } | null
type PageRecord = {
  url: string
  record: { label: string; href?: string }
  tab: string | null
} | null

type ShellState = {
  title: PageTitle
  setTitle: (value: PageTitle) => void
  record: PageRecord
  setRecord: (value: PageRecord) => void
}

const ShellTitleContext = createContext<ShellState | null>(null)

export function ShellStateProvider({ children }: { children: ReactNode }) {
  const [title, setTitle] = useState<PageTitle>(null)
  const [record, setRecord] = useState<PageRecord>(null)
  const value = useMemo(() => ({ title, setTitle, record, setRecord }), [title, record])
  return <ShellTitleContext.Provider value={value}>{children}</ShellTitleContext.Provider>
}

/** Called by PageHeader: this page's title for the header breadcrumb. */
export function useRegisterPageTitle(title: string) {
  const context = useContext(ShellTitleContext)
  const { url } = usePage()
  const setTitle = context?.setTitle
  useEffect(() => {
    setTitle?.({ url, title })
  }, [setTitle, url, title])
}

/**
 * Called by a resource detail page: the record it shows (its name, and
 * the link to its first tab when that is not the page's own path) and
 * the label of the open tab, or null on the first tab.
 *
 *   useRegisterPageRecord({ label: school.name }, t('resource.tabs.activity'))
 */
export function useRegisterPageRecord(
  record: { label: string; href?: string },
  tab: string | null = null
) {
  const context = useContext(ShellTitleContext)
  const { url } = usePage()
  const setRecord = context?.setRecord
  const { label, href } = record
  useEffect(() => {
    setRecord?.({ url, record: { label, href }, tab })
  }, [setRecord, url, label, href, tab])
}

/** The current page's title, or null when the page did not give one. */
export function useCurrentPageTitle(): string | null {
  const context = useContext(ShellTitleContext)
  const { url } = usePage()
  return context?.title && context.title.url === url ? context.title.title : null
}

/** The current page's breadcrumb parts for `crumbsFor` (lib/navigation.ts). */
export function useCurrentPageCrumbs(): PageCrumbs {
  const context = useContext(ShellTitleContext)
  const { url } = usePage()
  const title = useCurrentPageTitle()
  const record = context?.record && context.record.url === url ? context.record : null
  return { title, record: record?.record ?? null, tab: record?.tab ?? null }
}
