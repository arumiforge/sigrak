import { useEffect, useState } from 'react'
import { Link, router, usePage } from '@inertiajs/react'
import { AnimatePresence, motion } from 'motion/react'
import { Tabs as TabsPrimitive } from 'radix-ui'
import { ApprovalDetail } from '~/components/approvals/approval_detail'
import {
  CodeField,
  ContextLabel,
  KindLabel,
  ReasonField,
  ResultReason,
  ProposerLabel,
  SchoolChip,
  SourceFilter,
  UrgentChip,
  useRequestSummary,
  type ConsoleRequest,
} from '~/components/approvals/approval_parts'
import { postDecision, type DecisionOutcome } from '~/components/approvals/decide'
import { RequestStatusChip, useFormatWhen } from '~/components/configuration/change_list'
import { DataTable, type DataColumn } from '~/components/data_table/data_table'
import { Icon } from '~/components/icon'
import { EmptyState } from '~/components/patterns/empty_state'
import { PageHeader } from '~/components/patterns/page_header'
import { ResponsiveDialog } from '~/components/patterns/responsive_dialog'
import { Alert, AlertActions, AlertDescription } from '~/components/ui/alert'
import { Button } from '~/components/ui/button'
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '~/components/ui/sheet'
import { Tabs, TabsList, TabsTrigger } from '~/components/ui/tabs'
import {
  approvalHref,
  approvalTabHref,
  bulkIds,
  bySource,
  codeOf,
  failedById,
  findRequest,
  hasSchoolRows,
  isCodeComplete,
  isSchoolRequest,
  keepSelected,
  NOTE_MAX,
  noteProblem,
  pinUrgent,
  resultsOf,
  selectedOf,
  selectHref,
  sourceCounts,
  sourceHref,
  sourceOf,
  tabOf,
  tabOfRequest,
  tabsFor,
  type ApprovalResult,
  type ApprovalSource,
  type ApprovalTab,
} from '~/lib/console_approvals'
import { formatNumber } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { useIsDesktop } from '~/lib/media'
import { spring } from '~/lib/motion'

type Props = {
  waiting: ConsoleRequest[]
  /**
   * Approved changes that wait for their start time. For Pemilik also
   * the schools' own (`origin: 'school'`, with `school`), RS-88, D-594.
   */
  scheduled: ConsoleRequest[]
  /** The last 50 decided (Pemilik). */
  decided: ConsoleRequest[]
  /** The person's own usulan, every status, newest first, at most 50 (D-592). */
  mine?: ConsoleRequest[]
  can: { decide: boolean; propose: boolean }
  staffId: number
  twoFactorEnabled: boolean
  /** `?usulan=` as the server read it; the page reads the URL itself. */
  selected?: number | null
  /** Per-row results of the last decision (flash), D-592. */
  results?: ApprovalResult[] | null
}

type BulkDialog = 'approve' | 'reject' | null

const TAB_KEYS: Record<ApprovalTab, 'waiting' | 'scheduled' | 'decided' | 'mine'> = {
  'menunggu': 'waiting',
  'terjadwal': 'scheduled',
  'selesai': 'decided',
  'usulan-saya': 'mine',
}

const TAB_ICONS = {
  'menunggu': 'inbox',
  'terjadwal': 'calendar',
  'selesai': 'done',
  'usulan-saya': 'user',
} as const

/**
 * Konsol /persetujuan (RS-77 part d, admin-panel.md §9, D-561, D-592):
 * tabs Menunggu, Terjadwal, Selesai and Usulan saya (`?tab=`; staff
 * other than Pemilik see Usulan saya only). A data table on laptops,
 * cards on phones; Darurat usulan pinned on top of Menunggu. A row
 * opens the detail in a 560 px side sheet (`?usulan=`) on laptops and
 * the detail page on phones. Pemilik selects rows and approves them
 * with one code or rejects them with one reason; the rows that did not
 * go through stay selected with the reason at the row, and the server's
 * one toast says the rest.
 *
 * RS-88 (D-594): Terjadwal also lists the schools' scheduled changes for
 * Pemilik, with a "Sekolah" chip and a Sumber filter (`?sumber=`) shown
 * only when there are school rows; "Batalkan jadwal" in the detail
 * cancels one through the withdraw route. A school row never joins the
 * bulk selection.
 */
export default function ConsoleApprovals({
  waiting,
  scheduled,
  decided,
  mine = [],
  can,
  staffId,
  twoFactorEnabled,
  results: rawResults,
}: Props) {
  const t = useT()
  const { url } = usePage()
  const desktop = useIsDesktop()
  const summary = useRequestSummary()

  const tabs = tabsFor(can.decide)
  const lists = { waiting: pinUrgent(waiting), scheduled, decided, mine }
  const openId = selectedOf(url)
  const tab = tabOf(url, tabs, tabOfRequest(openId, lists, tabs))
  const results = resultsOf(rawResults)
  const failed = failedById(results)

  // --- Selection and the bulk decision ------------------------------------
  const [selection, setSelection] = useState<number[]>([])
  const [dialog, setDialog] = useState<BulkDialog>(null)
  const [code, setCode] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [processing, setProcessing] = useState(false)
  // Usulan decided elsewhere drop out of the selection on reload; a school row never joins it.
  const ids = bulkIds(selection, lists.waiting)
  const selectable = can.decide && tab === 'menunggu'
  const keptCount = ids.filter((id) => failed.has(id)).length

  /** The decision redirects to the bare inbox; put the open tab and sheet back without a request. */
  const keepView = (kept: string) => {
    if (kept === `${window.location.pathname}${window.location.search}`) return
    router.replace({ url: kept, preserveScroll: true, preserveState: true, preserveFlash: true })
  }

  const openDialog = (next: BulkDialog) => {
    setError(null)
    setCode('')
    setDialog(next)
  }

  const submitBulk = () => {
    const sent = ids
    const kept = url
    const onOutcome = (outcome: DecisionOutcome) => {
      if (outcome.kind === 'answered') {
        setSelection(keepSelected(sent, outcome.results))
        setDialog(null)
        setNote('')
      } else {
        setError(
          outcome.errors.code ??
            outcome.errors.note ??
            Object.values(outcome.errors)[0] ??
            outcome.message ??
            t('errors.save_failed')
        )
      }
      keepView(kept)
    }
    const handlers = {
      onStart: () => setProcessing(true),
      onFinish: () => {
        setProcessing(false)
        setCode('')
      },
      onOutcome,
    }
    if (dialog === 'approve') {
      if (!isCodeComplete(code)) return setError(t('console_approvals.code.incomplete'))
      postDecision('/persetujuan/setujui', { ids: sent, code: codeOf(code) }, handlers)
    } else if (dialog === 'reject') {
      const problem = noteProblem(note)
      if (problem === 'required') return setError(t('console_approvals.reason.required'))
      if (problem === 'too_long')
        return setError(t('console_approvals.reason.too_long', { max: formatNumber(NOTE_MAX) }))
      postDecision('/persetujuan/tolak', { ids: sent, note: note.trim() }, handlers)
    }
  }

  // --- Tabs and the open usulan ---------------------------------------------
  const openTab = (next: ApprovalTab) => {
    if (next === tab) return
    router.replace({
      url: approvalTabHref(url, next, tabs),
      preserveScroll: true,
      preserveState: true,
      preserveFlash: true,
    })
  }
  const openRequest = (request: ConsoleRequest) => {
    if (!desktop) {
      router.visit(approvalHref(request.id))
      return
    }
    router.replace({
      url: selectHref(url, request.id),
      preserveScroll: true,
      preserveState: true,
      preserveFlash: true,
    })
  }
  const closeRequest = () =>
    router.replace({
      url: selectHref(url, null),
      preserveScroll: true,
      preserveState: true,
      preserveFlash: true,
    })

  // A link with ?usulan= on a phone opens the detail page instead of a sheet.
  useEffect(() => {
    if (!desktop && openId !== null) router.visit(approvalHref(openId), { replace: true })
  }, [desktop, openId])

  // The Sumber filter of Terjadwal shows only when schools have scheduled changes (D-594).
  const schoolRows = hasSchoolRows(lists.scheduled)
  const source: ApprovalSource = schoolRows ? sourceOf(url) : 'semua'
  const shownRows = tab === 'terjadwal' ? bySource(lists.scheduled, source) : lists[TAB_KEYS[tab]]
  const pickSource = (next: ApprovalSource) => {
    if (next === source) return
    router.replace({
      url: sourceHref(url, next),
      preserveScroll: true,
      preserveState: true,
      preserveFlash: true,
    })
  }

  const counts: Record<ApprovalTab, number> = {
    'menunggu': lists.waiting.length,
    'terjadwal': lists.scheduled.length,
    'selesai': lists.decided.length,
    'usulan-saya': lists.mine.length,
  }

  return (
    <>
      <PageHeader
        title={t('console_approvals.title')}
        description={
          can.decide ? t('console_approvals.intro_owner') : t('console_approvals.intro_staff')
        }
        actions={
          <Button asChild variant="outline">
            <Link href="/pengaturan/riwayat" data-testid="history-link">
              <Icon name="activity" size={16} />
              {t('console_approvals.history_link')}
            </Link>
          </Button>
        }
      />

      <div className="space-y-5 pb-28">
        {can.decide && !twoFactorEnabled && lists.waiting.length > 0 && (
          <Alert variant="warning">
            <AlertDescription>
              <p>{t('console_approvals.two_factor.missing')}</p>
            </AlertDescription>
            <AlertActions>
              <Button asChild variant="outline" size="sm">
                <Link href="/akun/verifikasi-dua-langkah">
                  {t('console_approvals.two_factor.link')}
                </Link>
              </Button>
            </AlertActions>
          </Alert>
        )}

        <Tabs value={tab} onValueChange={(next) => openTab(next as ApprovalTab)} className="gap-5">
          {tabs.length > 1 && (
            // Phones: a 2 × 2 grid, so all four tabs show at 360 px without a hidden scroll.
            <div className="sm:overflow-x-auto">
              <TabsList
                aria-label={t('console_approvals.tabs.label')}
                className="grid w-full grid-cols-2 sm:inline-flex sm:w-fit"
                data-testid="approval-tabs"
              >
                {tabs.map((key) => (
                  <TabsTrigger
                    key={key}
                    value={key}
                    className="min-w-0 sm:min-w-fit"
                    data-testid={`tab-${key}`}
                  >
                    <Icon name={TAB_ICONS[key]} />
                    {t(`console_approvals.tabs.${TAB_KEYS[key]}`)}
                    <span className="text-muted-foreground tabular-nums">
                      {formatNumber(counts[key])}
                    </span>
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>
          )}
          <TabsPrimitive.Content
            value={tab}
            className="rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
            data-testid="approval-panel"
          >
            {tab === 'terjadwal' && schoolRows && (
              <div className="mb-4">
                <SourceFilter
                  value={source}
                  counts={sourceCounts(lists.scheduled)}
                  onChange={pickSource}
                />
              </div>
            )}
            {keptCount > 0 && selectable && (
              <p className="mb-3 text-sm font-semibold text-destructive" role="status">
                {t('console_approvals.results.kept', { count: formatNumber(keptCount) })}
              </p>
            )}
            <RequestTable
              key={tab === 'terjadwal' ? `${tab}-${source}` : tab}
              tab={tab}
              rows={shownRows}
              filtered={
                tab === 'terjadwal' && source !== 'semua' && lists.scheduled.length > 0
                  ? { source, onClear: () => pickSource('semua') }
                  : undefined
              }
              summary={summary}
              failed={failed}
              desktop={desktop}
              onOpen={openRequest}
              selection={
                selectable
                  ? {
                      ids: ids.map(String),
                      onChange: (next) => setSelection(next.map(Number)),
                    }
                  : undefined
              }
            />
          </TabsPrimitive.Content>
        </Tabs>
      </div>

      <AnimatePresence>
        {selectable && ids.length > 0 && (
          <motion.div
            key="approval-bar"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={spring.smooth}
            className="pointer-events-none fixed inset-x-0 z-30 flex justify-center px-3 sm:px-4 bottom-[calc(var(--table-bar-offset,1.5rem)+env(safe-area-inset-bottom))]"
          >
            <div
              role="toolbar"
              aria-label={t('console_approvals.bar.label')}
              className="glass-strong pointer-events-auto flex max-w-full items-center gap-1 rounded-2xl border border-glass-border p-2 shadow-lg sm:flex-wrap sm:gap-2"
              data-testid="approval-bar"
            >
              {/* On a 360 px phone the buttons carry the count ("Setujui 12"); the words stay for screen readers. */}
              <span className="sr-only text-sm font-semibold whitespace-nowrap tabular-nums sm:not-sr-only sm:px-2">
                {t('table.selection.selected', { count: formatNumber(ids.length) })}
              </span>
              <Button
                type="button"
                size="sm"
                className="px-2.5 sm:px-3"
                disabled={!twoFactorEnabled}
                onClick={() => openDialog('approve')}
                data-testid="approve-selected"
              >
                <Icon name="check" size={16} />
                {t('console_approvals.bar.approve', { count: formatNumber(ids.length) })}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="destructive-soft"
                className="px-2.5 sm:px-3"
                onClick={() => openDialog('reject')}
                data-testid="reject-selected"
              >
                <Icon name="close" size={16} />
                {t('console_approvals.bar.reject', { count: formatNumber(ids.length) })}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="w-9 px-0 sm:w-auto sm:px-3"
                onClick={() => setSelection([])}
                aria-label={t('table.selection.clear')}
              >
                <Icon name="close" size={16} />
                <span className="hidden sm:inline">{t('table.selection.clear')}</span>
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <ResponsiveDialog
        open={dialog === 'approve'}
        onOpenChange={(open) => !open && setDialog(null)}
        title={t('console_approvals.approve.title', { count: formatNumber(ids.length) })}
        description={t('console_approvals.approve.description')}
        footer={
          <>
            <Button type="button" variant="outline" onClick={() => setDialog(null)}>
              {t('common.actions.cancel')}
            </Button>
            <Button
              type="submit"
              form="approve-form"
              disabled={processing}
              data-testid="approve-confirm"
            >
              {processing && <Icon name="loading" size={16} className="animate-spin" />}
              {t('console_approvals.approve.confirm', { count: formatNumber(ids.length) })}
            </Button>
          </>
        }
      >
        <form
          id="approve-form"
          noValidate
          className="space-y-4 px-4 pb-2 sm:px-0"
          onSubmit={(event) => {
            event.preventDefault()
            submitBulk()
          }}
        >
          <CodeField
            value={code}
            onChange={setCode}
            error={error ?? undefined}
            hint={t('console_approvals.code.hint_bulk')}
          />
        </form>
      </ResponsiveDialog>

      <ResponsiveDialog
        open={dialog === 'reject'}
        onOpenChange={(open) => !open && setDialog(null)}
        title={t('console_approvals.reject.title', { count: formatNumber(ids.length) })}
        description={t('console_approvals.reject.description')}
        role="alertdialog"
        footer={
          <>
            <Button type="button" variant="outline" onClick={() => setDialog(null)}>
              {t('common.actions.cancel')}
            </Button>
            <Button
              type="submit"
              form="reject-form"
              variant="destructive"
              disabled={processing}
              data-testid="reject-confirm"
            >
              {processing && <Icon name="loading" size={16} className="animate-spin" />}
              {t('console_approvals.reject.confirm', { count: formatNumber(ids.length) })}
            </Button>
          </>
        }
      >
        <form
          id="reject-form"
          noValidate
          className="space-y-4 px-4 pb-2 sm:px-0"
          onSubmit={(event) => {
            event.preventDefault()
            submitBulk()
          }}
        >
          <ReasonField value={note} onChange={setNote} error={error ?? undefined} />
        </form>
      </ResponsiveDialog>

      {desktop && (
        <DetailSheet
          openId={openId}
          request={findRequest(openId, lists)}
          summary={summary}
          onClose={closeRequest}
          onOutcome={(outcome) => {
            const open = findRequest(openId, lists)
            // A cancelled school row leaves every list: close the sheet instead of "not found".
            keepView(
              outcome.kind === 'answered' && open && isSchoolRequest(open)
                ? selectHref(url, null)
                : url
            )
          }}
          can={can}
          staffId={staffId}
          twoFactorEnabled={twoFactorEnabled}
          result={openId !== null ? (failed.get(openId) ?? null) : null}
        />
      )}
    </>
  )
}

/** One tab's usulan: data table on laptops, cards on phones. */
function RequestTable({
  tab,
  rows,
  summary,
  failed,
  desktop,
  onOpen,
  selection,
  filtered,
}: {
  tab: ApprovalTab
  rows: ConsoleRequest[]
  /** Terjadwal narrowed by Sumber: an empty result says so and offers Semua. */
  filtered?: { source: Exclude<ApprovalSource, 'semua'>; onClear: () => void }
  summary: (request: ConsoleRequest) => string
  failed: Map<number, ApprovalResult>
  desktop: boolean
  onOpen: (request: ConsoleRequest) => void
  selection?: { ids: string[]; onChange: (ids: string[]) => void }
}) {
  const t = useT()
  const when = useFormatWhen()
  const key = TAB_KEYS[tab]
  const dash = <span className="text-muted-foreground">–</span>

  const columns: DataColumn<ConsoleRequest>[] = [
    {
      id: 'summary',
      header: t('console_approvals.columns.summary'),
      primary: true,
      sortable: false,
      size: 220,
      value: (request) => summary(request),
      cell: (request) => {
        const result = failed.get(request.id)
        const text = summary(request)
        return (
          <div className="min-w-0">
            {desktop ? (
              <button
                type="button"
                onClick={() => onOpen(request)}
                className="text-left font-semibold break-words text-primary underline-offset-4 hover:underline"
                aria-label={t('console_approvals.open_detail', { id: request.id })}
                data-testid={`open-${request.id}`}
              >
                {text}
              </button>
            ) : (
              <Link
                href={approvalHref(request.id)}
                className="inline-flex min-h-11 items-center font-semibold break-words text-primary underline-offset-4 hover:underline"
                data-testid={`open-${request.id}`}
              >
                {text}
              </Link>
            )}
            {!desktop && request.urgent && (
              <div className="mt-1">
                <UrgentChip />
              </div>
            )}
            {result && <ResultReason result={result} />}
          </div>
        )
      },
    },
    {
      id: 'kind',
      header: t('console_approvals.columns.kind'),
      sortable: false,
      size: 150,
      value: (request) => t(`console_approvals.kinds.${request.kind ?? 'setting'}`),
      cell: (request) => (
        <span className="flex flex-wrap items-center gap-1.5">
          <KindLabel request={request} compact />
          {desktop && request.urgent && <UrgentChip />}
          <SchoolChip request={request} short />
        </span>
      ),
    },
    {
      id: 'context',
      header: t('console_approvals.columns.context'),
      sortable: false,
      size: 130,
      value: (request) => request.context?.name ?? '',
      cell: (request) => <ContextLabel request={request} />,
    },
    {
      id: 'author',
      header: t('console_approvals.columns.author'),
      sortable: false,
      size: 140,
      value: (request) => request.proposedByName ?? request.school?.name ?? '',
      cell: (request) => <ProposerLabel request={request} />,
      hideOnCard: tab === 'usulan-saya',
    },
    {
      id: 'sent',
      header: t('console_approvals.columns.sent'),
      sortable: false,
      size: 230,
      cell: (request) => <span className="whitespace-nowrap">{when(request.createdAt)}</span>,
    },
  ]
  if (tab !== 'selesai') {
    columns.push({
      id: 'starts',
      header: t('console_approvals.columns.starts'),
      sortable: false,
      size: 200,
      // Off by default on laptops so no tab scrolls sideways at 1280 px (Kolom shows it); cards keep it.
      hidden: desktop,
      hideOnCard: tab !== 'terjadwal',
      cell: (request) =>
        request.startsAt ? (
          <span className="whitespace-nowrap">{when(request.startsAt)}</span>
        ) : (
          dash
        ),
    })
  }
  if (tab === 'menunggu' || tab === 'terjadwal') {
    columns.push({
      id: 'earlier',
      header: t('console_approvals.columns.earlier'),
      sortable: false,
      size: 220,
      hidden: desktop,
      hideOnCard: true,
      cell: (request) =>
        request.layer?.areaApproverName
          ? t('console_approvals.earlier_area', { name: request.layer.areaApproverName })
          : dash,
    })
  }
  if (tab === 'selesai' || tab === 'usulan-saya') {
    columns.push({
      id: 'status',
      header: t('console_approvals.columns.status'),
      sortable: false,
      size: 180,
      hidden: desktop,
      cell: (request) => <RequestStatusChip status={request.status} />,
    })
  }

  return (
    <DataTable
      rows={rows}
      columns={columns}
      getRowId={(request) => String(request.id)}
      caption={t(`console_approvals.captions.${key}`)}
      search={rows.length > 5 || selection !== undefined}
      selection={selection}
      onOpenRow={onOpen}
      empty={
        filtered ? (
          <EmptyState
            icon="filter"
            description={t(`console_approvals.empty.scheduled_${filtered.source}`)}
            action={
              <Button
                type="button"
                variant="outline"
                onClick={filtered.onClear}
                data-testid="source-clear"
              >
                {t('console_approvals.source.show_all')}
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={tab === 'menunggu' ? 'done' : TAB_ICONS[tab]}
            description={t(`console_approvals.empty.${key}`)}
          />
        )
      }
    />
  )
}

/**
 * The detail as a 560 px side sheet (laptops). The usulan stays shown
 * after a decision (it moves to Selesai or Terjadwal, or stays waiting
 * with the new comparison); the focus goes back to its row on close.
 */
function DetailSheet({
  openId,
  request,
  summary,
  onClose,
  onOutcome,
  can,
  staffId,
  twoFactorEnabled,
  result,
}: {
  openId: number | null
  request: ConsoleRequest | null
  summary: (request: ConsoleRequest) => string
  onClose: () => void
  onOutcome: (outcome: DecisionOutcome) => void
  can: { decide: boolean; propose: boolean }
  staffId: number
  twoFactorEnabled: boolean
  result: ApprovalResult | null
}) {
  const t = useT()
  // The last usulan stays drawn while the sheet slides out.
  const [last, setLast] = useState<{ id: number; request: ConsoleRequest | null } | null>(null)
  if (openId !== null && (last?.id !== openId || last.request !== request))
    setLast({ id: openId, request })
  const shown = openId !== null ? { id: openId, request } : last

  const focusRow = (event: Event) => {
    if (!shown) return
    const button = document.querySelector<HTMLElement>(`[data-testid="open-${shown.id}"]`)
    if (!button) return
    event.preventDefault()
    button.focus({ preventScroll: true })
  }

  return (
    <Sheet open={openId !== null} onOpenChange={(next) => !next && onClose()}>
      <SheetContent
        side="right"
        className="sm:max-w-[560px]"
        onCloseAutoFocus={focusRow}
        closeLabel={t('common.actions.close')}
      >
        <SheetHeader>
          <SheetTitle>
            {shown
              ? t('console_approvals.detail.title', { id: shown.id })
              : t('console_approvals.title')}
          </SheetTitle>
          <SheetDescription>{shown?.request ? summary(shown.request) : ''}</SheetDescription>
        </SheetHeader>
        <SheetBody>
          {shown?.request ? (
            <ApprovalDetail
              key={shown.id}
              request={shown.request}
              can={can}
              twoFactorEnabled={twoFactorEnabled}
              staffId={staffId}
              result={result}
              panel="inline"
              onOutcome={onOutcome}
            />
          ) : (
            <EmptyState icon="search" description={t('console_approvals.detail.not_found')} />
          )}
        </SheetBody>
      </SheetContent>
    </Sheet>
  )
}
