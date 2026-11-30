import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { usePage } from '@inertiajs/react'

/**
 * What a page tells the persistent shell (UX-03): its title, for the
 * last breadcrumb in the header. The title is stored with the URL it
 * belongs to, so a page without a PageHeader never shows the previous
 * page's title. Outside a shell (public, sign-in, exam pages) the
 * setter does nothing.
 */
type PageTitle = { url: string; title: string } | null

const ShellTitleContext = createContext<{
  title: PageTitle
  setTitle: (value: PageTitle) => void
} | null>(null)

export function ShellStateProvider({ children }: { children: ReactNode }) {
  const [title, setTitle] = useState<PageTitle>(null)
  const value = useMemo(() => ({ title, setTitle }), [title])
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

/** The current page's title, or null when the page did not give one. */
export function useCurrentPageTitle(): string | null {
  const context = useContext(ShellTitleContext)
  const { url } = usePage()
  return context?.title && context.title.url === url ? context.title.title : null
}
