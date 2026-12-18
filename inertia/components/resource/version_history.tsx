import { useState } from 'react'
import { Link, usePage } from '@inertiajs/react'
import { Icon } from '~/components/icon'
import { EmptyState } from '~/components/patterns/empty_state'
import { StatusChip } from '~/components/patterns/status_chip'
import { RestoreDialog } from '~/components/resource/restore_dialog'
import { Button } from '~/components/ui/button'
import { Checkbox } from '~/components/ui/checkbox'
import {
  closeCompareHref,
  compareHref,
  hasPendingVersion,
  togglePick,
  versionChangesText,
  type CompareRow,
  type Version,
  type VersionHistory as History,
} from '~/lib/console_resource'
import { formatDateTime } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { useMayOpenApprovals } from '~/lib/use_approvals_gate'

/** Proposals waiting for approval (RS-73). */
const APPROVALS_PATH = '/persetujuan'

/**
 * The Riwayat versi tab (admin-panel.md §17, D-591): the versions of
 * a record's settings, "Belum berlaku" ones (waiting for approval or
 * scheduled) on top. Two picks open "Bandingkan" side by side
 * (stacked on phones); "Pulihkan versi ini" opens the Ringkasan
 * perubahan through the RS-73 restore route, and stays closed while
 * a proposal for these settings is still open.
 */
export function VersionHistory({ history, name }: { history: History; name: string }) {
  const t = useT()
  const { url } = usePage()
  const [picks, setPicks] = useState<number[]>(() =>
    history.compare ? [history.compare.a, history.compare.b] : []
  )
  const [restoring, setRestoring] = useState<Version | null>(null)
  const pending = hasPendingVersion(history)
  const applied = history.versions.filter((version) => version.state === 'applied')
  const current = applied[0]?.number ?? null
  const href = picks.length === 2 ? compareHref(url, picks[0], picks[1]) : null

  if (history.versions.length === 0) {
    return <EmptyState icon="archive" compact description={t('console_resource.versions.none')} />
  }

  return (
    <div className="space-y-4">
      {history.compare && (
        <ComparePanel compare={history.compare} closeHref={closeCompareHref(url)} />
      )}
      {pending && (
        <p
          id="versions-pending-note"
          role="note"
          className="flex items-start gap-2 rounded-lg border bg-muted/40 p-3 text-sm"
          data-testid="versions-pending-note"
        >
          <Icon name="info" className="mt-0.5 shrink-0 text-muted-foreground" />
          {t('console_resource.versions.pending_block')}
        </p>
      )}
      {applied.length >= 2 ? (
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {t('console_resource.versions.pick_hint', { count: picks.length })}
          </p>
          {href ? (
            <Button asChild size="sm" variant="outline" data-testid="versions-compare">
              <Link href={href} preserveScroll>
                <Icon name="columns" />
                {t('console_resource.versions.compare')}
              </Link>
            </Button>
          ) : (
            <Button size="sm" variant="outline" disabled data-testid="versions-compare">
              <Icon name="columns" />
              {t('console_resource.versions.compare')}
            </Button>
          )}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">{t('console_resource.versions.only_one')}</p>
      )}
      <ol className="divide-y rounded-xl border bg-card" data-testid="versions-list">
        {history.versions.map((version, index) => (
          <VersionRow
            key={version.versionId ?? `pending-${version.requestId ?? index}`}
            version={version}
            current={version.number !== null && version.number === current}
            picked={version.number !== null && picks.includes(version.number)}
            canPick={applied.length >= 2}
            canRestore={!pending}
            onPick={(number) => setPicks((value) => togglePick(value, number))}
            onRestore={() => setRestoring(version)}
          />
        ))}
      </ol>
      {restoring?.restoreHref && restoring.number !== null && (
        <RestoreDialog
          open
          onOpenChange={(open) => !open && setRestoring(null)}
          href={restoring.restoreHref}
          title={t('console_resource.restore.version_title', { number: restoring.number, name })}
          confirmLabel={t('console_resource.restore.version_confirm')}
        />
      )}
    </div>
  )
}

function VersionRow({
  version,
  current,
  picked,
  canPick,
  canRestore,
  onPick,
  onRestore,
}: {
  version: Version
  current: boolean
  picked: boolean
  canPick: boolean
  canRestore: boolean
  onPick: (number: number) => void
  onRestore: () => void
}) {
  const t = useT()
  const mayOpenApprovals = useMayOpenApprovals()
  const number = version.number
  const title =
    number === null
      ? t('console_resource.versions.not_yet')
      : t('console_resource.versions.number', { number })
  const checkboxId = number === null ? undefined : `version-pick-${number}`

  return (
    <li
      className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center"
      data-testid={`version-${number ?? 'pending'}`}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        {canPick && number !== null && (
          <Checkbox
            id={checkboxId}
            className="mt-1"
            checked={picked}
            onCheckedChange={() => onPick(number)}
            aria-label={t('console_resource.versions.pick', { number })}
          />
        )}
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-semibold">{title}</p>
            {current && (
              <StatusChip tone="success" icon="check">
                {t('console_resource.versions.current')}
              </StatusChip>
            )}
            {version.state === 'waiting' && (
              <StatusChip tone="warning" icon="git-pull-request">
                {t('console_resource.versions.waiting')}
              </StatusChip>
            )}
            {version.state === 'scheduled' && (
              <StatusChip tone="info" icon="calendar">
                {t('console_resource.versions.scheduled')}
              </StatusChip>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            {formatDateTime(version.at)}
            {' · '}
            {version.staff ?? t('console_resource.log.system')}
            {version.approver &&
              ` · ${t('console_resource.versions.approved_by', { name: version.approver })}`}
          </p>
          <p className="text-sm break-words" data-testid={`version-changes-${number ?? 'pending'}`}>
            {versionChangesText(version, t)}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 sm:justify-end">
        {version.requestId !== null && version.state === 'waiting' && !mayOpenApprovals && (
          // No right to open Persetujuan (D-594): no link, the plain fact instead.
          <span
            className="inline-flex min-h-11 items-center text-sm text-muted-foreground md:min-h-9"
            data-testid={`version-waiting-owner-${number}`}
          >
            {t('nav.approvals_waiting_owner')}
          </span>
        )}
        {version.requestId !== null && version.state !== 'applied' && mayOpenApprovals && (
          <Link
            href={APPROVALS_PATH}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-md text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:min-h-9"
          >
            {t('console_resource.versions.open_approvals')}
            <Icon name="arrow-right" size={16} />
          </Link>
        )}
        {version.restoreHref && !current && (
          <Button
            size="sm"
            variant="outline"
            disabled={!canRestore}
            onClick={onRestore}
            aria-describedby={canRestore ? undefined : 'versions-pending-note'}
            data-testid={`version-restore-${number}`}
          >
            <Icon name="undo" />
            {t('console_resource.versions.restore')}
          </Button>
        )}
      </div>
    </li>
  )
}

/** Two versions side by side; stacked on phones, each value labelled. */
function ComparePanel({
  compare,
  closeHref,
}: {
  compare: NonNullable<History['compare']>
  closeHref: string
}) {
  const t = useT()
  const a = t('console_resource.versions.number', { number: compare.a })
  const b = t('console_resource.versions.number', { number: compare.b })
  return (
    <section
      aria-labelledby="versions-compare-title"
      className="rounded-xl border bg-card"
      data-testid="versions-compare-panel"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b p-4">
        <h3 id="versions-compare-title" className="font-semibold">
          {t('console_resource.versions.compare_title', { a: compare.a, b: compare.b })}
        </h3>
        <Button asChild size="sm" variant="ghost">
          <Link href={closeHref} preserveScroll>
            <Icon name="close" />
            {t('console_resource.versions.compare_close')}
          </Link>
        </Button>
      </div>
      {compare.rows.length === 0 ? (
        <p className="p-4 text-sm text-muted-foreground">
          {t('console_resource.versions.compare_same')}
        </p>
      ) : (
        <>
          <div className="hidden grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] gap-3 border-b px-4 py-2 text-xs font-semibold text-muted-foreground sm:grid">
            <span>{t('console_resource.versions.compare_setting')}</span>
            <span>{a}</span>
            <span>{b}</span>
          </div>
          <dl className="divide-y">
            {compare.rows.map((row, index) => (
              <CompareLine key={`${row.label}-${index}`} row={row} a={a} b={b} />
            ))}
          </dl>
        </>
      )}
    </section>
  )
}

function CompareLine({ row, a, b }: { row: CompareRow; a: string; b: string }) {
  const t = useT()
  const value = (text: string | null) =>
    row.secret ? (
      <span className="inline-flex items-center gap-1 text-muted-foreground">
        <Icon name="lock" size={14} />
        {t('console_resource.detail.secret')}
      </span>
    ) : text === null || text === '' ? (
      <span className="text-muted-foreground">{t('console_resource.detail.empty_value')}</span>
    ) : (
      <span className="break-words">{text}</span>
    )
  return (
    <div className="grid gap-2 p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] sm:gap-3">
      <dt className="font-medium">{row.label}</dt>
      {[
        { label: a, text: row.a },
        { label: b, text: row.b },
      ].map((side) => (
        <dd key={side.label} className="text-sm">
          <span className="block text-xs font-semibold text-muted-foreground sm:sr-only">
            {side.label}
          </span>
          {value(side.text)}
        </dd>
      ))}
    </div>
  )
}
