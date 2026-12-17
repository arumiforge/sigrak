import { useState } from 'react'
import { Form, Link, router } from '@inertiajs/react'
import { RequestStatusChip } from '~/components/configuration/change_list'
import type { FeatureTarget, RolePower } from '~/components/configuration/change_list'
import {
  PACKAGE_SUBJECTS,
  usePackageItemName,
  usePackageScope,
  usePackageValueText,
  type PackageSubject,
} from '~/components/configuration/package_parts'
import { DataTable, type DataColumn } from '~/components/data_table/data_table'
import { Icon } from '~/components/icon'
import { EmptyState } from '~/components/patterns/empty_state'
import { FormField, controlClass } from '~/components/patterns/form_field'
import { PageHeader } from '~/components/patterns/page_header'
import { StatusChip } from '~/components/patterns/status_chip'
import { Section } from '~/components/section'
import { Alert, AlertDescription, AlertTitle } from '~/components/ui/alert'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Checkbox } from '~/components/ui/checkbox'
import { formatDateTime, formatNumber } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { useMayOpenApprovals } from '~/lib/use_approvals_gate'
import { cn } from '~/lib/utils'

type Level = 'global' | 'province' | 'regency' | 'district' | 'school'

/**
 * A stored value that may travel (D-575): a setting at Global, Wilayah or
 * school with its lock, a switch target (D-577) or a Peran cell that
 * differs from the code matrix (D-578).
 */
type Exportable = {
  id: string
  key: string
  scopeLevel: Level
  scopeName: string | null
  /** Kemendagri region code or the school's NPSN. */
  scopeCode: string | null
  valuePreview: string
  locked: boolean
  subject?: PackageSubject
  /** A switch target; null otherwise. */
  featureTarget?: FeatureTarget | null
  /** A Peran cell; null otherwise. */
  rolePower?: RolePower | null
}

/** One row of `setting_packages`, newest first. */
type Recent = {
  id: number
  direction: 'export' | 'import'
  createdAt: string
  createdBy: string
  itemCount: number
  skippedCount: number
  requestId: number | null
  requestStatus: string | null
}

type Props = {
  canExport: boolean
  canImport: boolean
  exportBlocked: 'production' | 'no_key' | 'no_power' | null
  importBlocked: 'no_key' | 'no_power' | null
  exportable: Exportable[]
  recent: Recent[]
}

const EXPORT_PATH = '/pengaturan/paket/ekspor'
const IMPORT_PATH = '/pengaturan/paket/impor'
/** The server refuses larger files too (D-575). */
const MAX_BYTES = 1024 * 1024

/**
 * Konsol /pengaturan/paket (RS-73 part f, D-567, D-575): settings tried
 * on staging travel to production as a signed package. Ekspor picks the
 * stored values and downloads the file; Impor uploads it and opens the
 * Ringkasan perubahan as one usulan that always waits for Pemilik.
 * Secrets and server-specific values never travel. The full screens
 * come with RS-77.
 */
export default function SettingPackages({
  canExport,
  canImport,
  exportBlocked,
  importBlocked,
  exportable,
  recent,
}: Props) {
  const t = useT()

  return (
    <>
      <PageHeader
        title={t('setting_packages.title')}
        description={t('setting_packages.intro')}
        back={{ href: '/pengaturan', label: t('nav.console.settings') }}
      />

      <div className="space-y-4">
        <ExportSection
          canExport={canExport}
          blocked={exportBlocked ?? 'no_power'}
          rows={exportable}
        />
        <ImportSection canImport={canImport} blocked={importBlocked ?? 'no_power'} />
        <HistorySection rows={recent} />
      </div>
    </>
  )
}

function xsrfToken() {
  const cookie = document.cookie.split('; ').find((part) => part.startsWith('XSRF-TOKEN='))
  return cookie ? decodeURIComponent(cookie.slice('XSRF-TOKEN='.length)) : ''
}

/** The file name of a `Content-Disposition: attachment; filename="…"` header. */
function fileNameOf(disposition: string) {
  const encoded = /filename\*=UTF-8''([^;]+)/i.exec(disposition)
  if (encoded) return decodeURIComponent(encoded[1])
  const plain = /filename="?([^";]+)"?/i.exec(disposition)
  return plain ? plain[1] : 'paket-pengaturan.json'
}

/**
 * Posts the chosen ids and saves the package file. The answer is a file,
 * so this is a plain request, not an Inertia visit; the CSRF token goes
 * as a header like Inertia's own. A refusal is a redirect with a flash
 * message: it is not followed here, so the reload after it shows the
 * message.
 */
async function downloadPackage(ids: string[]): Promise<'downloaded' | 'refused'> {
  const body = new URLSearchParams()
  for (const id of ids) body.append('ids[]', id)
  const response = await fetch(EXPORT_PATH, {
    method: 'POST',
    body,
    credentials: 'same-origin',
    redirect: 'manual',
    headers: { 'X-XSRF-TOKEN': xsrfToken() },
  })
  if (response.type === 'opaqueredirect' || (response.status >= 300 && response.status < 400)) {
    return 'refused'
  }
  const disposition = response.headers.get('Content-Disposition') ?? ''
  if (!response.ok || !/attachment/i.test(disposition)) throw new Error('not a package')
  const url = URL.createObjectURL(await response.blob())
  const link = document.createElement('a')
  link.href = url
  link.download = fileNameOf(disposition)
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  return 'downloaded'
}

function BlockedNote({
  title,
  body,
  tone,
}: {
  title: string
  body: string
  tone: 'info' | 'warning'
}) {
  return (
    <Alert variant={tone} data-testid="package-blocked">
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>
        <p>{body}</p>
      </AlertDescription>
    </Alert>
  )
}

function ExportSection({
  canExport,
  blocked,
  rows,
}: {
  canExport: boolean
  blocked: 'production' | 'no_key' | 'no_power'
  rows: Exportable[]
}) {
  const t = useT()
  const itemName = usePackageItemName()
  const packageScope = usePackageScope()
  const valueText = usePackageValueText()
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set())
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  const chosen = rows.filter((row) => selected.has(row.id)).map((row) => row.id)
  const all = rows.length > 0 && chosen.length === rows.length
  const allState = all ? true : chosen.length > 0 ? 'indeterminate' : false

  const toggle = (id: string) =>
    setSelected((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  const toggleAll = () => setSelected(all ? new Set() : new Set(rows.map((row) => row.id)))
  // Settings, switches and role powers each under their own heading once more than one kind is listed.
  const groups = PACKAGE_SUBJECTS.map((group) => ({
    ...group,
    rows: rows.filter((row) => (row.subject ?? 'setting') === group.subject),
  })).filter((group) => group.rows.length > 0)
  const showHeadings = groups.length > 1

  async function download() {
    if (chosen.length === 0 || busy) return
    setBusy(true)
    setFailed(false)
    try {
      const outcome = await downloadPackage(chosen)
      if (outcome === 'downloaded') setSelected(new Set())
      // A full reload: the new history row and the flash message.
      router.reload()
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }

  if (!canExport) {
    return (
      <Section title={t('setting_packages.export.title')}>
        <BlockedNote
          title={t('setting_packages.export.blocked_title')}
          body={t(`setting_packages.export.blocked.${blocked}`)}
          tone={blocked === 'no_key' ? 'warning' : 'info'}
        />
      </Section>
    )
  }

  if (rows.length === 0) {
    return (
      <Section title={t('setting_packages.export.title')}>
        <EmptyState compact icon="packages" description={t('setting_packages.export.empty')} />
      </Section>
    )
  }

  const scopeCell = (row: Exportable) => {
    const text = packageScope(
      row.subject ?? 'setting',
      row.scopeLevel,
      row.scopeName,
      row.scopeCode,
      row.featureTarget
    )
    return (
      <>
        <span className="block break-words">{text.scope}</span>
        {text.code && (
          <span className="block text-xs text-muted-foreground tabular-nums">{text.code}</span>
        )}
      </>
    )
  }
  const valueCell = (row: Exportable) => (
    <span className="flex flex-wrap items-center gap-2">
      <span className="max-w-full rounded-md border bg-muted px-2 py-0.5 break-words">
        {valueText(row.valuePreview, row.subject)}
      </span>
      {row.locked && (
        <Badge variant="outline" title={t('setting_packages.export.locked_help')}>
          <Icon name="lock" size={14} />
          {t('setting_packages.export.locked')}
        </Badge>
      )}
    </span>
  )

  return (
    <Section
      title={t('setting_packages.export.title')}
      description={t('setting_packages.export.intro')}
    >
      <div className="mb-3 flex min-h-11 items-center gap-3">
        <Checkbox
          id="package-select-all"
          checked={allState}
          onCheckedChange={toggleAll}
          data-testid="package-select-all"
        />
        <label htmlFor="package-select-all" className="text-sm font-semibold">
          {t('setting_packages.export.select_all_label', { count: formatNumber(rows.length) })}
        </label>
      </div>

      {/* Laptop: a table. */}
      <div className="hidden overflow-x-auto rounded-lg border sm:block">
        <table className="w-full text-sm">
          <caption className="sr-only">{t('setting_packages.export.caption')}</caption>
          <thead className="bg-muted/50 text-left text-xs font-semibold text-muted-foreground">
            <tr>
              <th scope="col" className="w-12 px-3 py-2">
                <span className="sr-only">{t('setting_packages.export.select_column')}</span>
              </th>
              <th scope="col" className="px-3 py-2">
                {t('setting_packages.export.item')}
              </th>
              <th scope="col" className="px-3 py-2">
                {t('setting_packages.export.scope')}
              </th>
              <th scope="col" className="px-3 py-2">
                {t('setting_packages.export.value')}
              </th>
            </tr>
          </thead>
          {groups.map((group) => (
            <tbody
              key={group.subject}
              className="divide-y border-t first:border-t-0"
              data-testid={`package-group-${group.subject}`}
            >
              {showHeadings && (
                <tr className="bg-muted/30">
                  <th
                    scope="colgroup"
                    colSpan={4}
                    className="px-3 py-2 text-left text-sm font-semibold text-foreground"
                  >
                    {t(group.headingKey)}
                  </th>
                </tr>
              )}
              {group.rows.map((row) => {
                const checked = selected.has(row.id)
                return (
                  <tr
                    key={row.id}
                    className={cn('align-top transition-colors', checked && 'bg-primary/5')}
                    data-testid={`package-row-${row.id}`}
                  >
                    <td className="px-3 py-3">
                      <Checkbox
                        id={`package-${row.id}`}
                        checked={checked}
                        onCheckedChange={() => toggle(row.id)}
                      />
                    </td>
                    <td className="px-3 py-3">
                      <label htmlFor={`package-${row.id}`} className="font-semibold break-words">
                        {itemName(row.key, row.subject, row.rolePower)}
                      </label>
                    </td>
                    <td className="px-3 py-3">{scopeCell(row)}</td>
                    <td className="px-3 py-3">{valueCell(row)}</td>
                  </tr>
                )
              })}
            </tbody>
          ))}
        </table>
      </div>

      {/* Phone: cards, grouped like the table. */}
      <div className="flex flex-col gap-5 sm:hidden">
        {groups.map((group) => {
          const heading = `package-card-group-${group.subject}`
          return (
            <section key={group.subject} aria-labelledby={showHeadings ? heading : undefined}>
              {showHeadings && (
                <h3 id={heading} className="mb-2 text-sm font-semibold text-foreground">
                  {t(group.headingKey)}
                </h3>
              )}
              <ul
                className="flex flex-col gap-3"
                aria-label={showHeadings ? undefined : t('setting_packages.export.caption')}
              >
                {group.rows.map((row) => {
                  const checked = selected.has(row.id)
                  return (
                    <li
                      key={row.id}
                      className={cn(
                        'flex gap-3 rounded-xl border bg-card p-4 shadow-xs transition-colors',
                        checked && 'border-primary/60 bg-primary/5'
                      )}
                    >
                      <Checkbox
                        id={`package-card-${row.id}`}
                        checked={checked}
                        onCheckedChange={() => toggle(row.id)}
                        className="mt-0.5"
                      />
                      <div className="min-w-0 flex-1 space-y-2 text-sm">
                        <label
                          htmlFor={`package-card-${row.id}`}
                          className="block font-bold break-words"
                        >
                          {itemName(row.key, row.subject, row.rolePower)}
                        </label>
                        <div>{scopeCell(row)}</div>
                        <div>{valueCell(row)}</div>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}
      </div>

      {failed && (
        <Alert variant="destructive" role="alert" className="mt-4">
          <AlertDescription>
            <p>{t('setting_packages.export.download_failed')}</p>
          </AlertDescription>
        </Alert>
      )}

      <div className="glass-strong sticky bottom-[calc(var(--table-bar-offset,1rem)+env(safe-area-inset-bottom))] z-10 mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-glass-border p-2 shadow-lg">
        <span className="px-2 text-sm font-semibold tabular-nums" aria-live="polite">
          {chosen.length > 0
            ? t('setting_packages.export.selected', { count: formatNumber(chosen.length) })
            : t('setting_packages.export.none_selected')}
        </span>
        <Button
          type="button"
          onClick={download}
          disabled={chosen.length === 0 || busy}
          className={cn(busy && 'cursor-progress')}
          data-testid="package-download"
        >
          <Icon name={busy ? 'loading' : 'download'} size={16} />
          {busy ? t('setting_packages.export.downloading') : t('setting_packages.export.download')}
        </Button>
      </div>
    </Section>
  )
}

function ImportSection({
  canImport,
  blocked,
}: {
  canImport: boolean
  blocked: 'no_key' | 'no_power'
}) {
  const t = useT()
  const [tooLarge, setTooLarge] = useState(false)

  return (
    <Section
      title={t('setting_packages.import.title')}
      description={canImport ? t('setting_packages.import.intro') : undefined}
    >
      {canImport ? (
        <Form
          action={IMPORT_PATH}
          method="post"
          resetOnError
          onBefore={() => !tooLarge}
          className="max-w-xl space-y-4"
        >
          {({ errors, processing }) => (
            <>
              <FormField
                label={t('setting_packages.import.file_label')}
                hint={t('setting_packages.import.file_hint')}
                error={tooLarge ? t('setting_packages.import.too_large') : errors.file}
              >
                {(field) => (
                  <input
                    {...field}
                    type="file"
                    name="file"
                    accept=".json,application/json"
                    required
                    onChange={(event) =>
                      setTooLarge((event.currentTarget.files?.[0]?.size ?? 0) > MAX_BYTES)
                    }
                    className={cn(
                      controlClass,
                      'h-auto min-h-11 py-1.5 file:mr-3 file:min-h-8 file:rounded-md file:border-0 file:bg-secondary file:px-3 file:text-sm file:font-semibold file:text-secondary-foreground'
                    )}
                    data-testid="package-file"
                  />
                )}
              </FormField>
              <Button
                type="submit"
                disabled={processing || tooLarge}
                className={cn(processing && 'cursor-progress')}
                data-testid="package-import"
              >
                <Icon name={processing ? 'loading' : 'upload'} size={16} />
                {processing
                  ? t('setting_packages.import.checking')
                  : t('setting_packages.import.submit')}
              </Button>
            </>
          )}
        </Form>
      ) : (
        <BlockedNote
          title={t('setting_packages.import.blocked_title')}
          body={t(`setting_packages.import.blocked.${blocked}`)}
          tone={blocked === 'no_key' ? 'warning' : 'info'}
        />
      )}
    </Section>
  )
}

function HistorySection({ rows }: { rows: Recent[] }) {
  const t = useT()
  const mayOpenApprovals = useMayOpenApprovals()

  const columns: DataColumn<Recent>[] = [
    {
      id: 'when',
      header: t('setting_packages.history.when'),
      primary: true,
      cell: (row) => (
        <span className="tabular-nums">
          {t('setting_packages.history.when_value', { datetime: formatDateTime(row.createdAt) })}
        </span>
      ),
    },
    {
      id: 'direction',
      header: t('setting_packages.history.direction'),
      cell: (row) => (
        <StatusChip
          tone={row.direction === 'import' ? 'info' : 'neutral'}
          icon={row.direction === 'import' ? 'upload' : 'download'}
        >
          {t(`setting_packages.history.directions.${row.direction}`)}
        </StatusChip>
      ),
    },
    {
      id: 'who',
      header: t('setting_packages.history.who'),
      cell: (row) => <span className="break-words">{row.createdBy}</span>,
    },
    {
      id: 'contents',
      header: t('setting_packages.history.contents'),
      cell: (row) => (
        <span className="text-sm tabular-nums">
          {t('setting_packages.history.item_count', { count: formatNumber(row.itemCount) })}
          {row.skippedCount > 0 && (
            <span className="block text-muted-foreground">
              {t('setting_packages.history.skipped_count', {
                count: formatNumber(row.skippedCount),
              })}
            </span>
          )}
        </span>
      ),
    },
    {
      id: 'request',
      header: t('setting_packages.history.request'),
      size: 240,
      cell: (row) =>
        row.requestId !== null ? (
          <span className="flex flex-wrap items-center gap-2">
            {mayOpenApprovals ? (
              <Link
                href={`/persetujuan?usulan=${row.requestId}`}
                className="font-semibold text-primary hover:underline"
                data-testid={`package-request-${row.requestId}`}
              >
                {t('setting_packages.history.request_link', { id: row.requestId })}
              </Link>
            ) : (
              <span className="font-semibold" data-testid={`package-request-${row.requestId}`}>
                {t('setting_packages.history.request_link', { id: row.requestId })}
              </span>
            )}
            {row.requestStatus && <RequestStatusChip status={row.requestStatus} />}
          </span>
        ) : (
          <span className="text-sm text-muted-foreground">
            {t('setting_packages.history.no_request')}
          </span>
        ),
    },
  ]

  return (
    <Section
      title={t('setting_packages.history.title')}
      description={t('setting_packages.history.intro')}
    >
      <DataTable
        rows={rows}
        columns={columns}
        getRowId={(row) => String(row.id)}
        caption={t('setting_packages.history.caption')}
        empty={
          <EmptyState compact icon="activity" description={t('setting_packages.history.empty')} />
        }
      />
    </Section>
  )
}
