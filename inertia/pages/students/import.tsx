import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, router, usePage } from '@inertiajs/react'
import { AnimatePresence, motion } from 'motion/react'
import { DataTable, type DataColumn } from '~/components/data_table/data_table'
import { Icon, type IconName } from '~/components/icon'
import { ConfirmDialog } from '~/components/patterns/confirm_dialog'
import { EmptyState } from '~/components/patterns/empty_state'
import { FormField, controlClass } from '~/components/patterns/form_field'
import type { IconBoxTone } from '~/components/patterns/icon_box_tones'
import { PageHeader } from '~/components/patterns/page_header'
import { SkeletonList } from '~/components/patterns/skeletons'
import { StatCard } from '~/components/patterns/stat_card'
import { StatusChip } from '~/components/patterns/status_chip'
import { Section } from '~/components/section'
import { Alert, AlertActions, AlertDescription, AlertTitle } from '~/components/ui/alert'
import { Button } from '~/components/ui/button'
import { Skeleton } from '~/components/ui/skeleton'
import { formatNumber } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { variants } from '~/lib/motion'
import { cn } from '~/lib/utils'

type Issue = {
  row: number
  column: string | null
  kind: 'error' | 'warning'
  reason: string
  message: string
}

type Counts = { add: number; update: number; unchanged: number; wrong: number; placed: number }

type Report = {
  saved: boolean
  counts: Counts
  issues: Issue[]
  issuesHidden: number
}

type Props = {
  maxRows: number
  maxSizeMb: number
  currentYear: string | null
  hasClasses: boolean
  report: Report | null
}

const PAGE = '/murid/impor'
const PREVIEW = '/murid/impor/pratinjau'
const TEMPLATE = '/murid/impor/templat'
const MB = 1024 * 1024

const COUNT_CARDS: { key: keyof Counts; icon: IconName; tone: IconBoxTone }[] = [
  { key: 'add', icon: 'add', tone: 'primary' },
  { key: 'update', icon: 'edit', tone: 'info' },
  { key: 'unchanged', icon: 'check', tone: 'neutral' },
  { key: 'placed', icon: 'classes', tone: 'category-3' },
  { key: 'wrong', icon: 'error', tone: 'destructive' },
]

/**
 * /murid/impor (operator, RS-91, D-686, D-687): download the template,
 * choose an .xlsx, check it (the preview counts and lists wrong rows),
 * then *Simpan* saves the rows that pass. The browser keeps the chosen
 * file between the preview and *Simpan*; the server never stores it, so
 * both requests send it again.
 */
export default function StudentImport({
  maxRows,
  maxSizeMb,
  currentYear,
  hasClasses,
  report,
}: Props) {
  const t = useT()
  const serverError = (usePage().props.errors as Record<string, string> | undefined)?.file
  const inputRef = useRef<HTMLInputElement>(null)
  const summaryRef = useRef<HTMLDivElement>(null)
  const fieldAnchor = useId()
  const [file, setFile] = useState<File | null>(null)
  const [clientError, setClientError] = useState<string | null>(null)
  const [summaryShown, setSummaryShown] = useState(false)
  const [busy, setBusy] = useState<'check' | 'save' | null>(null)
  const [checkedFile, setCheckedFile] = useState<File | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)

  const fileError = clientError ?? serverError
  const showSummary = Boolean(fileError) && (summaryShown || Boolean(serverError))

  // Feedback tier 3: after a refused submit the summary takes the focus.
  useEffect(() => {
    if (showSummary) summaryRef.current?.focus()
  }, [showSummary, fileError])

  function fileProblem(chosen: File | null): string | null {
    if (!chosen) return t('students.import.file_errors.file_required')
    if (!chosen.name.toLowerCase().endsWith('.xlsx')) {
      return t('students.import.file_errors.not_xlsx')
    }
    if (chosen.size > maxSizeMb * MB) {
      return t('students.import.page.file_too_large', {
        size: formatNumber(chosen.size / MB, { decimals: 1 }),
        max_mb: maxSizeMb,
      })
    }
    return null
  }

  function choose(chosen: File | null) {
    setFile(chosen)
    setSummaryShown(false)
    setClientError(chosen ? fileProblem(chosen) : null)
  }

  function send(kind: 'check' | 'save') {
    const problem = fileProblem(file)
    if (problem || !file) {
      setClientError(problem)
      setSummaryShown(true)
      return
    }
    const sent = file
    router.post(
      kind === 'check' ? PREVIEW : PAGE,
      { file: sent },
      {
        forceFormData: true,
        preserveState: true,
        preserveScroll: true,
        onStart: () => setBusy(kind),
        onFinish: () => {
          setBusy(null)
          setConfirmOpen(false)
        },
        onError: () => setSummaryShown(true),
        onSuccess: (page) => {
          const next = (page.props as unknown as Props).report
          if (kind === 'check') {
            setCheckedFile(sent)
            return
          }
          if (next?.saved) {
            // Saved: the next import starts from a fresh choice.
            setFile(null)
            setCheckedFile(null)
            if (inputRef.current) inputRef.current.value = ''
          }
        },
      }
    )
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    send('check')
  }

  function startOver() {
    setFile(null)
    setCheckedFile(null)
    setClientError(null)
    setSummaryShown(false)
    if (inputRef.current) inputRef.current.value = ''
    router.visit(PAGE, { preserveScroll: false })
  }

  const preview = report && !report.saved && file !== null && checkedFile === file ? report : null
  const saved = report?.saved ? report : null
  const classNote = !currentYear
    ? {
        body: t('students.import.page.class_no_year'),
        href: '/tahun-ajaran',
        link: t('students.import.page.to_years'),
      }
    : !hasClasses
      ? {
          body: t('students.import.page.class_no_classes', { year: currentYear }),
          href: '/kelas',
          link: t('students.import.page.to_classes'),
        }
      : null
  const required = [t('students.import.columns.name'), t('students.import.columns.gender')]

  return (
    <>
      <PageHeader
        title={t('students.import.page.title')}
        eyebrow={t('students.import.page.eyebrow')}
        eyebrowIcon="users"
        description={t('students.import.page.intro')}
        back={{ href: '/murid', label: t('nav.students') }}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <StepSection number={1} title={t('students.import.page.template_title')}>
          <p className="text-sm text-muted-foreground">{t('students.import.page.template_body')}</p>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            <li>{t('students.import.page.required_columns', { columns: required.join(', ') })}</li>
            <li>
              {t('students.import.page.limits', { rows: formatNumber(maxRows), max_mb: maxSizeMb })}
            </li>
            <li>{t('students.import.page.matching')}</li>
            {currentYear && hasClasses && (
              <li>{t('students.import.page.class_note', { year: currentYear })}</li>
            )}
          </ul>
          {classNote && (
            <Alert variant="info" data-testid="class-note">
              <AlertTitle>{t('students.import.page.class_note_title')}</AlertTitle>
              <AlertDescription>
                <p>{classNote.body}</p>
              </AlertDescription>
              <AlertActions>
                <Button asChild variant="outline" size="sm">
                  <Link href={classNote.href}>{classNote.link}</Link>
                </Button>
              </AlertActions>
            </Alert>
          )}
          <Button asChild variant="outline" className="w-full sm:w-auto">
            {/* A plain link: the download is a file, not an Inertia visit. */}
            <a href={TEMPLATE} download data-testid="download-template">
              <Icon name="download" size={16} />
              {t('students.import.page.download_template')}
            </a>
          </Button>
        </StepSection>

        <StepSection number={2} title={t('students.import.page.file_title')}>
          <p className="text-sm text-muted-foreground">{t('students.import.page.file_body')}</p>
          <form onSubmit={submit} noValidate className="space-y-4">
            {showSummary && fileError && (
              <div ref={summaryRef} tabIndex={-1} className="outline-none">
                <Alert variant="destructive" role="alert" data-testid="error-summary">
                  <AlertTitle>{t('students.import.page.error_summary_title')}</AlertTitle>
                  <AlertDescription>
                    {/* Tier 3 summary as on /kontak: each error is the link to its field. */}
                    <ul className="list-disc space-y-1 pl-5">
                      <li>
                        <a
                          href={`#${fieldAnchor}`}
                          className="font-medium underline underline-offset-4"
                          onClick={(event) => {
                            event.preventDefault()
                            inputRef.current?.focus()
                          }}
                        >
                          {fileError}
                        </a>
                      </li>
                    </ul>
                  </AlertDescription>
                </Alert>
              </div>
            )}
            <div id={fieldAnchor}>
              <FormField
                label={t('students.import.page.file_label')}
                hint={t('students.import.page.file_hint', { max_mb: maxSizeMb })}
                error={fileError}
              >
                {(field) => (
                  <div className="relative">
                    <input
                      {...field}
                      ref={inputRef}
                      type="file"
                      name="file"
                      accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                      disabled={busy !== null}
                      onChange={(event) => choose(event.currentTarget.files?.[0] ?? null)}
                      className="peer sr-only"
                      data-testid="import-file"
                    />
                    {/* The visible picker; the input above keeps the keyboard and screen-reader path. */}
                    <div
                      aria-hidden
                      onClick={() => busy === null && inputRef.current?.click()}
                      className={cn(
                        controlClass,
                        'flex cursor-pointer items-center gap-3 py-1.5',
                        'peer-focus-visible:border-ring peer-focus-visible:ring-[3px] peer-focus-visible:ring-ring/25',
                        'peer-aria-invalid:border-destructive peer-disabled:cursor-not-allowed peer-disabled:bg-muted'
                      )}
                    >
                      <span className="inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-md bg-secondary px-3 text-sm font-semibold text-secondary-foreground">
                        <Icon name="document" size={16} />
                        {t('students.import.page.choose_file')}
                      </span>
                      <span
                        className={cn(
                          'min-w-0 text-sm',
                          // A file name truncates; the "no file" note wraps so phones show all of it.
                          file ? 'truncate' : 'leading-snug text-muted-foreground'
                        )}
                      >
                        {file ? file.name : t('students.import.page.no_file')}
                      </span>
                    </div>
                  </div>
                )}
              </FormField>
            </div>
            <Button
              type="submit"
              disabled={busy !== null}
              aria-busy={busy === 'check' || undefined}
              className={cn('w-full sm:w-auto', busy === 'check' && 'cursor-progress')}
              data-testid="check-file"
            >
              <Icon name={busy === 'check' ? 'loading' : 'upload'} size={16} />
              {busy === 'check' ? t('common.status.checking') : t('students.import.page.check')}
            </Button>
          </form>
        </StepSection>
      </div>

      <p role="status" className="sr-only">
        {saved
          ? t('students.import.page.saved_title')
          : preview
            ? t('students.import.page.preview_title')
            : ''}
      </p>
      <div className="mt-4">
        <AnimatePresence mode="wait" initial={false}>
          {busy === 'check' ? (
            <motion.div
              key="loading"
              variants={variants.fade}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <ReportSkeleton label={t('students.import.page.checking_label')} />
            </motion.div>
          ) : saved ? (
            <motion.div
              key="saved"
              variants={variants.fadeUp}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <SavedResult report={saved} onAgain={startOver} />
            </motion.div>
          ) : preview ? (
            <motion.div
              key="preview"
              variants={variants.fadeUp}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <PreviewResult
                report={preview}
                fileName={file?.name ?? ''}
                saving={busy === 'save'}
                onSave={() => setConfirmOpen(true)}
              />
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              variants={variants.fade}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <EmptyState
                illustration="murid"
                title={t('students.import.page.empty_title')}
                description={t('students.import.page.empty_body')}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {preview && (
        <ConfirmDialog
          open={confirmOpen}
          onOpenChange={(open) => busy === null && setConfirmOpen(open)}
          title={t('students.import.page.confirm_title')}
          description={
            <>
              <span className="block">
                {t('students.import.page.confirm_body', {
                  add: formatNumber(preview.counts.add),
                  update: formatNumber(preview.counts.update),
                })}
              </span>
              {preview.counts.wrong > 0 && (
                <span className="mt-2 block">
                  {t('students.import.page.confirm_wrong', {
                    wrong: formatNumber(preview.counts.wrong),
                  })}
                </span>
              )}
            </>
          }
          confirmLabel={
            busy === 'save' ? t('common.status.saving') : t('students.import.page.confirm_action')
          }
          processing={busy === 'save'}
          onConfirm={() => send('save')}
        />
      )}
    </>
  )
}

function StepSection({
  number,
  title,
  children,
}: {
  number: number
  title: string
  children: ReactNode
}) {
  const t = useT()
  const id = useId()
  return (
    <section
      aria-labelledby={`${id}-title`}
      className="flex min-w-0 flex-col gap-4 rounded-xl border bg-card p-4 shadow-xs sm:p-6"
    >
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-bold text-accent-foreground"
        >
          {number}
        </span>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-muted-foreground">
            {t('students.import.page.step', { number })}
          </p>
          <h2 id={`${id}-title`} className="text-lg font-bold">
            {title}
          </h2>
        </div>
      </div>
      {children}
    </section>
  )
}

function CountCards({ counts, saved }: { counts: Counts; saved: boolean }) {
  const t = useT()
  const group = saved ? 'saved_counts' : 'counts'
  return (
    <div
      className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5"
      data-testid="import-counts"
    >
      {COUNT_CARDS.map(({ key, icon, tone }) => (
        <StatCard
          key={key}
          label={t(`students.import.page.${group}.${key}`)}
          value={counts[key]}
          icon={icon}
          tone={tone}
          hint={
            !saved && key === 'wrong' && counts.wrong > 0
              ? t('students.import.page.wrong_hint')
              : undefined
          }
          className={cn(
            // Two narrow cards per row on phones: the label needs the icon's room.
            'p-4 max-sm:[&_[data-slot=icon-box]]:hidden',
            key === 'wrong' && 'col-span-2 md:col-span-1'
          )}
        />
      ))}
    </div>
  )
}

function PreviewResult({
  report,
  fileName,
  saving,
  onSave,
}: {
  report: Report
  fileName: string
  saving: boolean
  onSave: () => void
}) {
  const t = useT()
  const ready = report.counts.add + report.counts.update
  return (
    <Section
      title={t('students.import.page.preview_title')}
      description={t('students.import.page.preview_intro')}
    >
      <div className="space-y-5">
        <p className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
          <Icon name="document" size={16} />
          <span className="truncate">
            {t('students.import.page.file_chosen', { name: fileName })}
          </span>
        </p>
        <CountCards counts={report.counts} saved={false} />
        <div
          className="flex flex-col gap-3 rounded-xl border bg-muted/40 p-4 sm:flex-row sm:items-center sm:justify-between"
          data-testid="save-bar"
        >
          <p className="text-sm font-medium">
            {ready > 0
              ? t('students.import.page.save_ready', { count: formatNumber(ready) })
              : t(
                  report.counts.wrong > 0
                    ? 'students.import.page.save_blocked'
                    : 'students.import.page.save_nothing'
                )}
          </p>
          <Button
            type="button"
            onClick={onSave}
            disabled={ready === 0 || saving}
            className="w-full shrink-0 sm:w-auto"
            data-testid="save-import"
          >
            <Icon name={saving ? 'loading' : 'check'} size={16} />
            {saving ? t('common.status.saving') : t('students.import.page.save')}
          </Button>
        </div>
        <IssueList report={report} />
      </div>
    </Section>
  )
}

function SavedResult({ report, onAgain }: { report: Report; onAgain: () => void }) {
  const t = useT()
  return (
    <Section title={t('students.import.page.saved_title')}>
      <div className="space-y-5">
        <Alert variant="success" data-testid="import-saved">
          <AlertDescription>
            <p>{t('students.import.page.saved_body')}</p>
            {report.counts.wrong > 0 && (
              <p>
                {t('students.import.page.saved_wrong', {
                  wrong: formatNumber(report.counts.wrong),
                })}
              </p>
            )}
          </AlertDescription>
        </Alert>
        <CountCards counts={report.counts} saved />
        <Button type="button" variant="outline" onClick={onAgain} className="w-full sm:w-auto">
          <Icon name="upload" size={16} />
          {t('students.import.page.import_another')}
        </Button>
        {report.issues.length > 0 && <IssueList report={report} />}
      </div>
    </Section>
  )
}

type IssueRow = Issue & { id: string }

function IssueList({ report }: { report: Report }) {
  const t = useT()
  const rows: IssueRow[] = report.issues.map((issue, index) => ({ ...issue, id: String(index) }))
  const kindLabel = (kind: Issue['kind']) => t(`students.import.page.kind_${kind}`)

  const columns: DataColumn<IssueRow>[] = [
    {
      id: 'row',
      header: t('students.import.page.column_row'),
      primary: true,
      value: (issue) => issue.row,
      size: 110,
      cell: (issue) => (
        <span className="font-semibold tabular-nums">
          {t('students.import.page.row_label', { row: issue.row })}
        </span>
      ),
    },
    {
      id: 'kind',
      header: t('students.import.page.column_kind'),
      value: (issue) => issue.kind,
      searchable: false,
      size: 140,
      filter: {
        kind: 'select',
        options: [
          { value: 'error', label: kindLabel('error') },
          { value: 'warning', label: kindLabel('warning') },
        ],
      },
      cell: (issue) => (
        <StatusChip tone={issue.kind === 'error' ? 'destructive' : 'warning'} icon>
          {kindLabel(issue.kind)}
        </StatusChip>
      ),
    },
    {
      id: 'column',
      header: t('students.import.page.column_column'),
      value: (issue) => issue.column ?? t('students.import.page.whole_row'),
      size: 200,
      cell: (issue) =>
        issue.column ?? (
          <span className="text-muted-foreground">{t('students.import.page.whole_row')}</span>
        ),
    },
    {
      id: 'message',
      header: t('students.import.page.column_message'),
      value: (issue) => issue.message,
      sortable: false,
      size: 420,
      cell: (issue) => <span className="whitespace-normal">{issue.message}</span>,
    },
  ]

  return (
    <div className="space-y-3" data-testid="import-issues">
      <div>
        <h3 className="font-bold">{t('students.import.page.issues_title')}</h3>
        <p className="text-sm text-muted-foreground">{t('students.import.page.issues_intro')}</p>
      </div>
      <DataTable
        id="student_import_issues"
        rows={rows}
        columns={columns}
        getRowId={(issue) => issue.id}
        caption={t('students.import.page.issues_title')}
        empty={
          <EmptyState compact icon="success" description={t('students.import.page.issues_empty')} />
        }
      />
      {report.issuesHidden > 0 && (
        <Alert variant="info" data-testid="issues-hidden">
          <AlertDescription>
            <p>
              {t('students.import.page.issues_hidden', {
                count: formatNumber(report.issuesHidden),
              })}
            </p>
          </AlertDescription>
        </Alert>
      )}
    </div>
  )
}

function ReportSkeleton({ label }: { label: string }) {
  return (
    <section className="space-y-5 rounded-xl border bg-card p-4 shadow-xs sm:p-6">
      <div role="status" className="space-y-2">
        <span className="sr-only">{label}</span>
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-4 w-72 max-w-full" />
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {Array.from({ length: 5 }, (_, index) => (
          <div
            key={index}
            className={cn(
              'space-y-3 rounded-xl border bg-card p-4 shadow-xs',
              index === 4 && 'col-span-2 md:col-span-1'
            )}
          >
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-8 w-16" />
          </div>
        ))}
      </div>
      <SkeletonList rows={4} />
    </section>
  )
}
