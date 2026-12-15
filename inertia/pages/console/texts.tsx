import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { Link, router } from '@inertiajs/react'
import { motion } from 'motion/react'
import { historyHref } from '~/components/configuration/feature_draft'
import {
  CHECK_PATH,
  PREVIEW_PATH,
  TEXTS_PATH,
  TEXT_AREAS,
  TEXT_MAX,
  canReset,
  currentText,
  draftChanges,
  hasFilters,
  initialDraftOf,
  isFlagged,
  normaliseText,
  pageOf,
  placeholderGaps,
  previewsOnScreen,
  proposalOf,
  textLength,
  textsHref,
  type TextArea,
  type TextFilters,
  type TextProblem,
  type TextRow,
} from '~/components/configuration/text_draft'
import {
  PlaceholderChip,
  TextStatusChips,
  TextWithChips,
  postText,
} from '~/components/configuration/text_parts'
import { Icon } from '~/components/icon'
import { EmptyState } from '~/components/patterns/empty_state'
import { FormField, controlClass } from '~/components/patterns/form_field'
import { PageHeader } from '~/components/patterns/page_header'
import { Alert, AlertDescription, AlertTitle } from '~/components/ui/alert'
import { Button } from '~/components/ui/button'
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '~/components/ui/sheet'
import { Textarea } from '~/components/ui/textarea'
import { formatNumber } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { variants } from '~/lib/motion'
import { cn } from '~/lib/utils'

/** `filters` as the controller sends them; empty values may come as null. */
type ServerFilters = {
  q?: string | null
  area?: TextArea | '' | null
  namespace?: string | null
  overridden?: boolean | null
  flagged?: boolean | null
}

type Props = {
  /** 50 a page; orphaned overrides are listed too (key gone, text kept). */
  rows:
    | TextRow[]
    | { data: TextRow[]; meta: { currentPage?: number; lastPage?: number; total?: number } }
  page?: number
  lastPage?: number
  total?: number
  filters: ServerFilters
  areas: TextArea[]
  namespaces: string[]
  can: { manage: boolean }
}

function filtersOf(filters: ServerFilters): TextFilters {
  return {
    q: filters.q ?? '',
    area: filters.area ?? '',
    namespace: filters.namespace ?? '',
    overridden: Boolean(filters.overridden),
    flagged: Boolean(filters.flagged),
  }
}

/**
 * Konsol /teks-istilah (RS-75 part b, admin-panel.md §13, D-581,
 * D-583): every UI text with its default and Global override, searched
 * by text or key and filtered by area, group, "Hanya yang diganti" and
 * "Perlu ditinjau". A row opens the editor in a side sheet: default text
 * read-only, placeholders as chips, the EYD V checks on blur and save,
 * the preview on the real screen, Jadwalkan and "Kembalikan ke teks
 * bawaan". Saving opens the Ringkasan perubahan like every change.
 * Reading needs `settings.view` or `texts.manage`; changing `texts.manage`.
 */
export default function ConsoleTexts(props: Props) {
  const t = useT()
  const { rows, page, lastPage, total } = pageOf(props)
  const filters = filtersOf(props.filters)
  const { areas, namespaces, can } = props
  const [openKey, setOpenKey] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const rowButtons = useRef(new Map<string, HTMLButtonElement>())
  const lastOpened = useRef<string | null>(null)
  const openRow = openKey ? (rows.find((row) => row.key === openKey) ?? null) : null

  const visit = (next: Partial<TextFilters>, nextPage = 1) =>
    router.get(
      textsHref({ ...filters, ...next }, nextPage),
      {},
      {
        preserveState: true,
        preserveScroll: nextPage === page,
        replace: true,
        onStart: () => setLoading(true),
        onFinish: () => setLoading(false),
      }
    )

  const filtered = hasFilters(filters)

  return (
    <>
      <PageHeader title={t('texts.title')} description={t('texts.intro')} />

      {!can.manage && (
        <Alert variant="info" className="mb-4">
          <AlertDescription>{t('texts.read_only_note')}</AlertDescription>
        </Alert>
      )}

      <TextFilterBar
        filters={filters}
        areas={areas.length > 0 ? areas : [...TEXT_AREAS]}
        namespaces={namespaces}
        onChange={visit}
      />

      <p
        className="mb-3 text-sm text-muted-foreground"
        aria-live="polite"
        data-testid="texts-count"
      >
        {loading ? t('texts.loading') : t('texts.count', { count: formatNumber(total) })}
      </p>

      {rows.length === 0 ? (
        <EmptyState
          icon="search"
          description={filtered ? t('texts.empty_filtered') : t('texts.empty')}
          action={
            filtered ? (
              <Button asChild variant="outline">
                <Link href={TEXTS_PATH}>{t('texts.filters.reset')}</Link>
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div
          aria-busy={loading || undefined}
          className={cn(
            'overflow-hidden rounded-xl border bg-card shadow-xs transition-opacity duration-(--duration-fast)',
            loading && 'opacity-60'
          )}
        >
          <div
            aria-hidden
            className="hidden border-b bg-muted/60 px-4 py-2 text-xs font-semibold text-muted-foreground lg:grid lg:grid-cols-[minmax(0,16rem)_minmax(0,1fr)_minmax(0,1fr)_11rem] lg:gap-4"
          >
            <span>{t('texts.columns.key')}</span>
            <span>{t('texts.columns.current')}</span>
            <span>{t('texts.columns.default')}</span>
            <span />
          </div>
          <motion.ul
            aria-label={t('texts.list_label')}
            className="divide-y"
            variants={variants.list}
            initial="hidden"
            animate="visible"
          >
            {rows.map((row, index) => (
              <motion.li key={row.key} variants={variants.listItem} custom={index}>
                <TextRowButton
                  row={row}
                  canManage={can.manage}
                  buttonRef={(element) => {
                    if (element) rowButtons.current.set(row.key, element)
                    else rowButtons.current.delete(row.key)
                  }}
                  onOpen={() => {
                    lastOpened.current = row.key
                    setOpenKey(row.key)
                  }}
                />
              </motion.li>
            ))}
          </motion.ul>
        </div>
      )}

      {lastPage > 1 && (
        <nav
          aria-label={t('texts.pages')}
          className="mt-4 flex flex-wrap items-center justify-between gap-2"
        >
          {page > 1 ? (
            <Button asChild variant="outline">
              <Link href={textsHref(filters, page - 1)} preserveState data-testid="texts-previous">
                <Icon name="chevron-left" size={16} />
                {t('texts.previous')}
              </Link>
            </Button>
          ) : (
            <span />
          )}
          <span className="text-sm text-muted-foreground tabular-nums">
            {t('texts.page', { page: formatNumber(page), last: formatNumber(lastPage) })}
          </span>
          {page < lastPage ? (
            <Button asChild variant="outline">
              <Link href={textsHref(filters, page + 1)} preserveState data-testid="texts-next">
                {t('texts.next')}
                <Icon name="chevron-right" size={16} />
              </Link>
            </Button>
          ) : (
            <span />
          )}
        </nav>
      )}

      <Sheet open={openRow !== null} onOpenChange={(open) => !open && setOpenKey(null)}>
        <SheetContent
          side="right"
          className="sm:max-w-xl"
          closeLabel={t('common.actions.close')}
          onCloseAutoFocus={(event) => {
            const button = lastOpened.current && rowButtons.current.get(lastOpened.current)
            if (button) {
              event.preventDefault()
              button.focus()
            }
          }}
        >
          {openRow && <TextEditor key={openRow.key} row={openRow} canManage={can.manage} />}
        </SheetContent>
      </Sheet>
    </>
  )
}

/* ----------------------------------------------------------------------
 * Filters
 * -------------------------------------------------------------------- */

function TextFilterBar({
  filters,
  areas,
  namespaces,
  onChange,
}: {
  filters: TextFilters
  areas: TextArea[]
  namespaces: string[]
  onChange: (next: Partial<TextFilters>) => void
}) {
  const t = useT()
  const [q, setQ] = useState(filters.q)
  const [qBase, setQBase] = useState(filters.q)
  // A visit from elsewhere (back button, "Hapus filter") brings its own search.
  if (qBase !== filters.q) {
    setQBase(filters.q)
    setQ(filters.q)
  }
  const pending = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(pending.current), [])

  const search = (value: string) => {
    setQ(value)
    window.clearTimeout(pending.current)
    pending.current = window.setTimeout(() => {
      if (value.trim() !== filters.q.trim()) onChange({ q: value })
    }, 350)
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    window.clearTimeout(pending.current)
    onChange({ q })
  }

  return (
    <form
      role="search"
      aria-label={t('texts.filters.label')}
      onSubmit={submit}
      className="mb-4 grid gap-3 rounded-xl border bg-card p-4 shadow-xs md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)] md:items-start"
    >
      <FormField label={t('texts.filters.search_label')} hint={t('texts.filters.search_hint')}>
        {(field) => (
          <div className="relative">
            <Icon
              name="search"
              size={18}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
            />
            <input
              {...field}
              type="search"
              name="q"
              value={q}
              onChange={(event) => search(event.target.value)}
              autoComplete="off"
              enterKeyHint="search"
              className={cn(controlClass, 'pl-9')}
              data-testid="texts-search"
            />
          </div>
        )}
      </FormField>
      <FormField label={t('texts.filters.area_label')}>
        {(field) => (
          <select
            {...field}
            name="area"
            value={filters.area ?? ''}
            onChange={(event) => onChange({ area: event.target.value as TextArea | '' })}
            className={controlClass}
          >
            <option value="">{t('texts.filters.all_areas')}</option>
            {areas.map((area) => (
              <option key={area} value={area}>
                {t(`texts.areas.${area}`)}
              </option>
            ))}
          </select>
        )}
      </FormField>
      <FormField label={t('texts.filters.namespace_label')}>
        {(field) => (
          <select
            {...field}
            name="namespace"
            value={filters.namespace}
            onChange={(event) => onChange({ namespace: event.target.value })}
            className={controlClass}
          >
            <option value="">{t('texts.filters.all_namespaces')}</option>
            {namespaces.map((namespace) => (
              <option key={namespace} value={namespace}>
                {namespace}
              </option>
            ))}
          </select>
        )}
      </FormField>
      <div className="flex flex-wrap items-center gap-2 md:col-span-3">
        <FilterChip
          pressed={filters.overridden}
          icon="edit"
          label={t('texts.filters.overridden')}
          onToggle={() => onChange({ overridden: !filters.overridden })}
        />
        <FilterChip
          pressed={filters.flagged}
          icon="warning"
          label={t('texts.filters.flagged')}
          onToggle={() => onChange({ flagged: !filters.flagged })}
        />
        {hasFilters(filters) && (
          <Button asChild variant="ghost" size="sm">
            <Link href={TEXTS_PATH}>{t('texts.filters.reset')}</Link>
          </Button>
        )}
      </div>
    </form>
  )
}

function FilterChip({
  pressed,
  icon,
  label,
  onToggle,
}: {
  pressed: boolean
  icon: 'edit' | 'warning'
  label: string
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onToggle}
      className={cn(
        'inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3.5 text-sm font-semibold transition-colors md:min-h-9',
        pressed
          ? 'border-primary/40 bg-accent text-primary'
          : 'border-input/60 bg-card text-foreground hover:bg-accent'
      )}
    >
      <Icon name={pressed ? 'check' : icon} size={16} />
      {label}
    </button>
  )
}

/* ----------------------------------------------------------------------
 * List row
 * -------------------------------------------------------------------- */

function TextRowButton({
  row,
  canManage,
  buttonRef,
  onOpen,
}: {
  row: TextRow
  canManage: boolean
  buttonRef: (element: HTMLButtonElement | null) => void
  onOpen: () => void
}) {
  const t = useT()
  const current = currentText(row)
  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={onOpen}
      aria-label={t(canManage ? 'texts.open' : 'texts.view', { key: row.key })}
      className="group grid w-full gap-2 px-4 py-3 text-left transition-colors hover:bg-accent/50 focus-visible:bg-accent/50 lg:grid-cols-[minmax(0,16rem)_minmax(0,1fr)_minmax(0,1fr)_11rem] lg:gap-4"
      data-testid={`text-row-${row.key}`}
    >
      <span className="min-w-0">
        <span className="block font-mono text-xs break-all text-foreground group-hover:underline">
          {row.key}
        </span>
        <span className="mt-0.5 block text-xs text-muted-foreground">
          {t(`texts.areas.${row.area}`)} · {row.namespace}
        </span>
      </span>
      <span className="min-w-0 text-sm">
        <span className="sr-only">{t('texts.columns.current')}: </span>
        <span className="line-clamp-3 break-words whitespace-pre-line">
          {row.globalText ?? current ?? ''}
        </span>
      </span>
      <span className="min-w-0 text-sm text-muted-foreground">
        <span className="font-semibold lg:sr-only">{t('texts.columns.default')}: </span>
        <span className="line-clamp-3 break-words whitespace-pre-line">
          {row.defaultText ?? t('texts.editor.default_none')}
        </span>
      </span>
      <span className="flex items-start justify-between gap-2 lg:justify-end">
        <TextStatusChips row={row} />
        <Icon
          name="chevron-right"
          size={18}
          className="mt-1 hidden shrink-0 text-muted-foreground lg:block"
        />
      </span>
    </button>
  )
}

/* ----------------------------------------------------------------------
 * Editor
 * -------------------------------------------------------------------- */

type CheckState = 'idle' | 'checking' | 'ok' | 'failed'

/** "{nama}, {tanggal}" for a message. */
const nameList = (names: string[]) => names.map((name) => `{${name}}`).join(', ')

function TextEditor({ row, canManage }: { row: TextRow; canManage: boolean }) {
  const t = useT()
  const fieldId = useId()
  const [draft, setDraft] = useState(() => initialDraftOf(row))
  const [problems, setProblems] = useState<TextProblem[]>([])
  const [checked, setChecked] = useState<string | null>(null)
  const [checkState, setCheckState] = useState<CheckState>('idle')
  const [serverErrors, setServerErrors] = useState<Record<string, string>>({})
  const [startsAt, setStartsAt] = useState('')
  const [sending, setSending] = useState<'save' | 'reset' | null>(null)
  const [previewing, setPreviewing] = useState(false)
  const [previewNote, setPreviewNote] = useState<{
    kind: 'failed' | 'fix' | 'ready'
    url?: string
  } | null>(null)
  const checkAbort = useRef<AbortController | null>(null)
  useEffect(() => () => checkAbort.current?.abort(), [])

  const length = textLength(draft)
  const over = length - TEXT_MAX
  const gaps =
    row.defaultText === null ? { missing: [], extra: [] } : placeholderGaps(row.placeholders, draft)
  const empty = normaliseText(draft) === ''
  const changes = draftChanges(row, draft)
  const localProblems = [
    ...(empty ? [t('texts.editor.empty')] : []),
    ...(over > 0
      ? [t('texts.editor.too_long', { max: formatNumber(TEXT_MAX), count: formatNumber(over) })]
      : []),
    ...(gaps.missing.length > 0
      ? [t('texts.editor.placeholders_missing', { names: nameList(gaps.missing) })]
      : []),
    ...(gaps.extra.length > 0
      ? [t('texts.editor.placeholders_extra', { names: nameList(gaps.extra) })]
      : []),
  ]
  // Server problems belong to the text they were found in.
  const shownProblems = checked === normaliseText(draft) ? problems : []
  const allProblems = [
    ...localProblems,
    ...shownProblems.map((problem) => problem.message),
    ...(serverErrors.value ? [serverErrors.value] : []),
  ]
  const problemsId = `${fieldId}-problems`
  const statusId = `${fieldId}-status`
  const readOnly = !canManage || row.defaultText === null

  /** The checks of the server (`POST /teks-istilah/periksa`); the problems, or null when it did not answer. */
  const check = async (): Promise<TextProblem[] | null> => {
    const text = normaliseText(draft)
    if (text === '' || over > 0) return []
    checkAbort.current?.abort()
    const controller = new AbortController()
    checkAbort.current = controller
    setCheckState('checking')
    try {
      const response = await postText(CHECK_PATH, { key: row.key, value: text }, controller.signal)
      if (!response.ok) throw new Error(`answered ${response.status}`)
      const body = (await response.json()) as { problems?: TextProblem[] }
      const found = body.problems ?? []
      setProblems(found)
      setChecked(text)
      setCheckState(found.length === 0 ? 'ok' : 'idle')
      return found
    } catch (error) {
      if ((error as Error).name === 'AbortError') return null
      setCheckState('failed')
      return null
    }
  }

  const onBlur = () => {
    if (readOnly) return
    if (normaliseText(draft) !== checked) void check()
  }

  const propose = (value: string | null) => {
    router.post(TEXTS_PATH, proposalOf(row.key, value, startsAt), {
      preserveScroll: true,
      preserveState: true,
      onStart: () => setSending(value === null ? 'reset' : 'save'),
      onFinish: () => setSending(null),
      onError: (errors) => setServerErrors(errors as Record<string, string>),
    })
  }

  const save = async () => {
    setServerErrors({})
    if (localProblems.length > 0 || !changes) return
    const found = await check()
    // Without an answer the server still checks on save.
    if (found && found.length > 0) return
    propose(draft)
  }

  const reset = () => {
    setServerErrors({})
    propose(null)
  }

  const preview = async () => {
    setPreviewNote(null)
    if (localProblems.length > 0) {
      setPreviewNote({ kind: 'fix' })
      return
    }
    // Opened now, while the click still counts, so the browser does not block it.
    const tab = window.open('', '_blank')
    setPreviewing(true)
    try {
      const response = await postText(PREVIEW_PATH, {
        key: row.key,
        value: normaliseText(draft),
      })
      if (response.status === 422) {
        tab?.close()
        const body = (await response.json().catch(() => ({}))) as { problems?: TextProblem[] }
        if (body.problems) {
          setProblems(body.problems)
          setChecked(normaliseText(draft))
        }
        setPreviewNote({ kind: 'fix' })
        return
      }
      if (!response.ok) throw new Error(`answered ${response.status}`)
      const { previewUrl } = (await response.json()) as { previewUrl: string }
      if (tab) {
        tab.opener = null
        tab.location.href = previewUrl
      } else {
        setPreviewNote({ kind: 'ready', url: previewUrl })
      }
      // The banner of a console preview shows here too.
      router.reload({ only: ['textPreview'] })
    } catch {
      tab?.close()
      setPreviewNote({ kind: 'failed' })
    } finally {
      setPreviewing(false)
    }
  }

  return (
    <>
      <SheetHeader>
        <SheetTitle>{t(readOnly ? 'texts.editor.view_title' : 'texts.editor.title')}</SheetTitle>
        <SheetDescription className="font-mono text-xs break-all">{row.key}</SheetDescription>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted-foreground">
            {t(`texts.areas.${row.area}`)} · {row.namespace}
          </span>
          <TextStatusChips row={row} />
        </div>
      </SheetHeader>

      <SheetBody className="space-y-5">
        {isFlagged(row) && (
          <Alert variant={row.status === 'default_changed' ? 'warning' : 'info'}>
            <AlertTitle>{t(`texts.status.${row.status}`)}</AlertTitle>
            <AlertDescription>
              <p>{t(`texts.status_help.${row.status}`)}</p>
              {canManage && (
                <p className="mt-1">
                  {t(
                    row.status === 'default_changed'
                      ? 'texts.editor.flagged_default_changed'
                      : 'texts.editor.flagged_orphaned'
                  )}
                </p>
              )}
            </AlertDescription>
          </Alert>
        )}
        {row.isTerm && <p className="text-sm text-muted-foreground">{t('texts.term_hint')}</p>}
        {!canManage && (
          <p className="text-sm text-muted-foreground">{t('texts.editor.read_only')}</p>
        )}

        <div className="space-y-1.5">
          <h3 className="text-sm font-semibold">{t('texts.editor.default_label')}</h3>
          <p
            className="rounded-lg border bg-muted px-3 py-2 text-sm text-muted-foreground"
            data-testid="default-text"
          >
            {row.defaultText === null ? (
              t('texts.editor.default_none')
            ) : (
              <TextWithChips text={row.defaultText} />
            )}
          </p>
        </div>

        {row.placeholders.length > 0 && row.defaultText !== null && (
          <div className="space-y-1.5">
            <h3 className="text-sm font-semibold">{t('texts.editor.placeholders_label')}</h3>
            <p className="flex flex-wrap gap-1" data-testid="placeholder-chips">
              {row.placeholders.map((name) => (
                <PlaceholderChip
                  key={name}
                  name={name}
                  state={readOnly ? undefined : gaps.missing.includes(name) ? 'missing' : 'present'}
                />
              ))}
            </p>
            <p className="text-xs text-muted-foreground">{t('texts.editor.placeholders_hint')}</p>
          </div>
        )}

        {readOnly ? (
          row.globalText !== null && (
            <div className="space-y-1.5">
              <h3 className="text-sm font-semibold">{t('texts.columns.current')}</h3>
              <p className="rounded-lg border px-3 py-2 text-sm">
                <TextWithChips text={row.globalText} />
              </p>
            </div>
          )
        ) : (
          <div className="space-y-1.5">
            <label htmlFor={fieldId} className="block text-sm font-semibold">
              {t('texts.editor.draft_label')}
            </label>
            <Textarea
              id={fieldId}
              value={draft}
              onChange={(event) => {
                setDraft(event.target.value)
                setServerErrors({})
                if (checkState !== 'checking') setCheckState('idle')
              }}
              onBlur={onBlur}
              rows={4}
              aria-invalid={allProblems.length > 0 ? true : undefined}
              aria-describedby={[
                `${fieldId}-hint`,
                statusId,
                allProblems.length > 0 ? problemsId : null,
              ]
                .filter(Boolean)
                .join(' ')}
              data-testid="text-draft"
            />
            <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
              <p id={`${fieldId}-hint`} className="min-w-0 flex-1 text-xs text-muted-foreground">
                {t('texts.editor.draft_hint')}
              </p>
              <p
                id={statusId}
                aria-live={length >= TEXT_MAX * 0.9 ? 'polite' : 'off'}
                className={cn(
                  'text-xs tabular-nums',
                  over > 0 ? 'font-semibold text-destructive' : 'text-muted-foreground'
                )}
                data-testid="text-counter"
              >
                {over > 0
                  ? t('common.components.characters_over', { count: formatNumber(over) })
                  : t('common.components.characters', {
                      count: formatNumber(length),
                      max: formatNumber(TEXT_MAX),
                    })}
              </p>
            </div>
            <CheckLine state={checkState} hasProblems={shownProblems.length > 0} />
            {allProblems.length > 0 && (
              <div
                id={problemsId}
                className="rounded-lg border border-destructive/30 bg-destructive-soft px-3 py-2"
                data-testid="text-problems"
              >
                <p className="text-sm font-semibold text-destructive">
                  {t('texts.editor.problems_title')}
                </p>
                <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm text-foreground">
                  {allProblems.map((message, index) => (
                    <li key={`${index}-${message}`}>{message}</li>
                  ))}
                </ul>
              </div>
            )}
            {!changes && !empty && localProblems.length === 0 && (
              <p className="text-xs text-muted-foreground">{t('texts.editor.no_change')}</p>
            )}
          </div>
        )}

        {!readOnly && (
          <div className="space-y-2">
            <h3 className="text-sm font-semibold">{t('texts.editor.preview_title')}</h3>
            <p
              className="rounded-lg border border-dashed px-3 py-2 text-sm"
              data-testid="draft-preview"
            >
              <TextWithChips text={normaliseText(draft)} />
            </p>
            {previewsOnScreen(row) ? (
              <div className="space-y-1.5">
                <Button
                  type="button"
                  variant="outline"
                  loading={previewing}
                  onClick={() => void preview()}
                  data-testid="open-preview"
                >
                  <Icon name="external" size={18} />
                  {t('texts.editor.preview_open')}
                </Button>
                <p className="text-xs text-muted-foreground">
                  {/* A site preview is a signed link anyone holding it can open (D-583). */}
                  {t(
                    row.area === 'site'
                      ? 'texts.editor.preview_site_hint'
                      : 'texts.editor.preview_hint'
                  )}
                </p>
                {previewNote?.kind === 'ready' && previewNote.url && (
                  <p className="text-sm" role="status">
                    {t('texts.editor.preview_ready')}{' '}
                    <a
                      href={previewNote.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-primary underline-offset-4 hover:underline"
                    >
                      {t('texts.editor.preview_open_link')}
                    </a>
                  </p>
                )}
                {previewNote?.kind === 'failed' && (
                  <p className="text-sm font-medium text-destructive" role="alert">
                    {t('texts.editor.preview_failed')}
                  </p>
                )}
                {previewNote?.kind === 'fix' && (
                  <p className="text-sm font-medium text-destructive" role="alert">
                    {t('texts.editor.preview_needs_fix')}
                  </p>
                )}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">{t('texts.editor.preview_app_note')}</p>
            )}
          </div>
        )}

        {canManage && (
          <FormField
            label={t('texts.editor.schedule_label')}
            hint={t('texts.editor.schedule_hint')}
            error={serverErrors.starts_at}
          >
            {(field) => (
              <input
                {...field}
                type="datetime-local"
                name="starts_at"
                value={startsAt}
                onChange={(event) => setStartsAt(event.target.value)}
                onFocus={(event) => setScheduleBounds(event.currentTarget)}
                className={cn(controlClass, 'max-w-64')}
                data-testid="text-starts-at"
              />
            )}
          </FormField>
        )}

        {serverErrors.key && (
          <p className="text-sm font-medium text-destructive" role="alert">
            {serverErrors.key}
          </p>
        )}

        {canReset(row) && canManage && (
          <p className="text-xs text-muted-foreground">{t('texts.editor.reset_hint')}</p>
        )}

        {row.globalText !== null && (
          <Link
            href={historyHref(row.key, 'text')}
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline"
          >
            <Icon name="activity" size={16} />
            {t('texts.editor.history')}
          </Link>
        )}
      </SheetBody>

      {canManage && (canReset(row) || !readOnly) && (
        <SheetFooter>
          {canReset(row) && (
            <Button
              type="button"
              variant="outline"
              disabled={sending !== null}
              loading={sending === 'reset'}
              onClick={reset}
              data-testid="reset-text"
            >
              <Icon name="undo" size={18} />
              {t('texts.editor.reset')}
            </Button>
          )}
          {!readOnly && (
            <Button
              type="button"
              disabled={sending !== null || !changes || localProblems.length > 0}
              loading={sending === 'save'}
              onClick={() => void save()}
              data-testid="save-text"
            >
              {t('texts.editor.save')}
            </Button>
          )}
        </SheetFooter>
      )}
    </>
  )
}

function CheckLine({ state, hasProblems }: { state: CheckState; hasProblems: boolean }) {
  const t = useT()
  if (state === 'checking') {
    return (
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground" role="status">
        <Icon name="loading" size={14} className="motion-safe:animate-spin" />
        {t('texts.editor.checking')}
      </p>
    )
  }
  if (state === 'ok' && !hasProblems) {
    return (
      <p className="flex items-center gap-1.5 text-xs text-success" role="status">
        <Icon name="success" size={14} />
        {t('texts.editor.check_ok')}
      </p>
    )
  }
  if (state === 'failed') {
    return (
      <p className="flex items-center gap-1.5 text-xs text-warning" role="status">
        <Icon name="warning" size={14} />
        {t('texts.editor.check_failed')}
      </p>
    )
  }
  return null
}

/** `YYYY-MM-DDTHH:mm` in WIB, the value of a `datetime-local` field. */
function wibInput(date: Date) {
  return new Date(date.getTime() + 7 * 3600 * 1000).toISOString().slice(0, 16)
}

/** Now to 12 months ahead, like the Ringkasan's start time (§10); set on focus so both renders agree. */
function setScheduleBounds(input: HTMLInputElement) {
  const now = new Date()
  const latest = new Date(now)
  latest.setMonth(latest.getMonth() + 12)
  input.min = wibInput(now)
  input.max = wibInput(latest)
}
