import { useState } from 'react'
import { Link } from '@inertiajs/react'
import { toast } from 'sonner'
import { postAsPromise } from '~/components/data_table/data_table'
import { refusalMessage } from '~/components/data_table/bulk'
import { Icon } from '~/components/icon'
import { StatusChip } from '~/components/patterns/status_chip'
import { Alert, AlertActions, AlertDescription, AlertTitle } from '~/components/ui/alert'
import { Button } from '~/components/ui/button'
import { formatDateTime, formatNumber } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { cn } from '~/lib/utils'

/**
 * The Arsip of Acara and Cerita Sekolah on the console (D-510): the
 * tabs between the list and its Arsip, when and by whom a post was
 * archived, and the banner on an archived post's editor.
 */

/** "Daftar" and "Arsip (n)" above the table; each tab is a link. */
export function ArchiveTabs({
  base,
  archive,
  count,
}: {
  base: '/acara' | '/cerita-sekolah'
  archive: boolean
  count: number
}) {
  const t = useT()
  const tabs = [
    { href: base, current: !archive, label: t('publishing.archive.list'), icon: 'list' as const },
    {
      href: `${base}/arsip`,
      current: archive,
      label: t('publishing.archive.archive'),
      icon: 'archive' as const,
      count,
    },
  ]
  return (
    <nav aria-label={t('publishing.archive.views_label')} className="mb-4">
      <ul className="flex gap-1 border-b">
        {tabs.map((tab) => (
          <li key={tab.href}>
            <Link
              href={tab.href}
              prefetch
              aria-current={tab.current ? 'page' : undefined}
              className={cn(
                '-mb-px inline-flex min-h-11 items-center gap-2 border-b-2 px-3 text-sm font-semibold',
                tab.current
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              )}
            >
              <Icon name={tab.icon} size={16} />
              {tab.label}
              {tab.count !== undefined && tab.count > 0 && (
                <StatusChip tone={tab.current ? 'primary' : 'neutral'}>
                  {formatNumber(tab.count)}
                </StatusChip>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/** "1 Des 2026 07.30 oleh Rina", or only the time when the account is gone. */
export function archivedWhen(
  t: ReturnType<typeof useT>,
  archivedAt: string,
  archivedBy: string | null
) {
  const date = formatDateTime(archivedAt)
  return archivedBy ? t('publishing.archive.archived_on_by', { date, name: archivedBy }) : date
}

/**
 * The page banner on an archived post's editor, with "Pulihkan". The
 * post stays editable; restoring brings it back to the list and, when
 * it is published, to sigrak.com.
 */
export function ArchivedBanner({
  title,
  archivedAt,
  archivedBy,
  body,
  restoreUrl,
  id,
  restoredMessage,
}: {
  title: string
  archivedAt: string
  archivedBy: string | null
  body: (when: string) => string
  restoreUrl: string
  id: number
  restoredMessage: string
}) {
  const t = useT()
  const [busy, setBusy] = useState(false)
  const restore = () => {
    setBusy(true)
    postAsPromise(restoreUrl, { ids: [id] })
      .then(() => toast.success(restoredMessage))
      .catch((error: unknown) => toast.error(refusalMessage(error, t('errors.save_failed'))))
      .finally(() => setBusy(false))
  }
  return (
    <Alert variant="warning" icon="archive" className="mb-6" data-testid="archived-banner">
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>
        <p>{body(archivedWhen(t, archivedAt, archivedBy))}</p>
      </AlertDescription>
      <AlertActions>
        <Button type="button" size="sm" variant="outline" onClick={restore} disabled={busy}>
          <Icon name={busy ? 'loading' : 'undo'} size={16} />
          {t('publishing.archive.restore')}
        </Button>
      </AlertActions>
    </Alert>
  )
}
