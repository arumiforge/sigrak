import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, router, usePage } from '@inertiajs/react'
import { motion } from 'motion/react'
import { historyHref } from '~/components/configuration/feature_draft'
import {
  CHECK_PATH,
  PREVIEW_PATH,
  TEXTS_PATH,
  TEXT_AREAS,
  canReset,
  currentText,
  draftChanges,
  hasFilters,
  initialDraftOf,
  isFlagged,
  pageOf,
  parentNameOf,
  previewsOnScreen,
  proposalOf,
  contextControlsOf,
  nationalPendingNoteOf,
  opensAtContext,
  rowModeOf,
  schoolCanReset,
  schoolDraftChanges,
  schoolFlagged,
  schoolInitialDraftOf,
  textContextOf,
  textsHref,
  type TextArea,
  type TextContext,
  type TextFilters,
  type TextRow,
} from '~/components/configuration/text_draft'
import {
  PreviewNoteLine,
  TextDraftField,
  useTextDraft,
  useTextPreviewOpener,
} from '~/components/configuration/text_editor_parts'
import {
  ContextRowChips,
  PlaceholderChip,
  TextStatusChips,
  TextWithChips,
} from '~/components/configuration/text_parts'
import { Icon } from '~/components/icon'
import { EmptyState } from '~/components/patterns/empty_state'
import { ContextSourceBadge } from '~/components/layers/context_source_badge'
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
import { consoleContextOf } from '~/lib/console_context'
import { formatNumber } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { variants } from '~/lib/motion'
import { useUnsavedEdits } from '~/lib/unsaved_edits'
import { cn } from '~/lib/utils'

/** `filters` as the controller sends them; empty values may come as null. */
type ServerFilters = {
  q?: string | null
  area?: TextArea | '' | null
  namespace?: string | null
  overridden?: boolean | null
  flagged?: boolean | null
  terms?: boolean | null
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
  /** `owner`: the person is Pemilik (a new request then replaces an open one). */
  can: { manage: boolean; owner?: boolean }
  /** True only at Nasional (page-level Nasional editing); at a Sekolah each row decides (RS-83 part b). */
  contextEditable?: boolean
  /** The console context the page shows (RS-83 part b contract). */
  context?: TextContext | null
}

function filtersOf(filters: ServerFilters): TextFilters {
  return {
    q: filters.q ?? '',
    area: filters.area ?? '',
    namespace: filters.namespace ?? '',
    overridden: Boolean(filters.overridden),
    flagged: Boolean(filters.flagged),
    terms: Boolean(filters.terms),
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
 *
 * Below Nasional (RS-83 part b, D-590): a Sekolah edits that school's
 * terms for its own level ("Atur untuk konteks ini", "Kembalikan ke
 * nilai turunan", posted with `konteks`, no preview on the real screen);
 * every other text there, and every text at a Wilayah, is read-only with
 * its reason. "Hanya istilah" narrows the list to terms.
 */
export default function ConsoleTexts(props: Props) {
  const t = useT()
  const { rows, page, lastPage, total } = pageOf(props)
  const filters = filtersOf(props.filters)
  const { areas, namespaces } = props
  const shared = consoleContextOf(usePage().props as Record<string, unknown>)
  const context = textContextOf(props.context, shared)
  const national = context.level === 'global'
  // Nasional edits the page; below it the rows decide (rowModeOf).
  const can = { manage: props.can.manage && props.contextEditable !== false && national }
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

      {national ? (
        !can.manage && (
          <Alert variant="info" className="mb-4" data-testid="texts-read-only">
            <AlertDescription>{t('texts.read_only_note')}</AlertDescription>
          </Alert>
        )
      ) : (
        <Alert
          variant="info"
          icon={context.level === 'school' ? 'school' : 'map'}
          className="mb-4"
          data-testid="texts-context-note"
        >
          <AlertDescription>
            {t(
              context.level === 'school' ? 'texts.context.school_note' : 'texts.context.region_note'
            )}
          </AlertDescription>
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
                  level={context.level}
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
          {openRow &&
            (national ? (
              <TextEditor
                key={openRow.key}
                row={openRow}
                canManage={can.manage}
                owner={props.can.owner === true}
              />
            ) : (
              <ContextTextEditor key={openRow.key} row={openRow} context={context} />
            ))}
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
        <FilterChip
          pressed={filters.terms}
          icon="school"
          label={t('texts.filters.terms')}
          onToggle={() => onChange({ terms: !filters.terms })}
          testId="texts-filter-terms"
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
  testId,
}: {
  pressed: boolean
  icon: 'edit' | 'warning' | 'school'
  label: string
  onToggle: () => void
  testId?: string
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onToggle}
      data-testid={testId}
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
  level,
  canManage,
  buttonRef,
  onOpen,
}: {
  row: TextRow
  level: TextContext['level']
  canManage: boolean
  buttonRef: (element: HTMLButtonElement | null) => void
  onOpen: () => void
}) {
  const t = useT()
  const current = currentText(row)
  // Outside Nasional the row shows the text in force there and its source (§5).
  const local = level !== 'global'
  const contextSource = local ? (row.contextSource ?? null) : null
  // An orphaned school term has no text in force; the row shows the term itself.
  const shown =
    (local ? (row.contextText ?? row.schoolText) : null) ?? row.globalText ?? current ?? ''
  const opens = local ? opensAtContext(rowModeOf(row, level)) : canManage
  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={onOpen}
      aria-label={t(opens ? 'texts.open' : 'texts.view', { key: row.key })}
      data-editable={local ? opens : undefined}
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
        <span className="line-clamp-3 break-words whitespace-pre-line">{shown}</span>
        {contextSource && (
          <span className="mt-1 flex">
            <ContextSourceBadge source={contextSource} />
          </span>
        )}
      </span>
      <span className="min-w-0 text-sm text-muted-foreground">
        <span className="font-semibold lg:sr-only">{t('texts.columns.default')}: </span>
        <span className="line-clamp-3 break-words whitespace-pre-line">
          {row.defaultText ?? t('texts.editor.default_none')}
        </span>
      </span>
      <span className="flex items-start justify-between gap-2 lg:justify-end">
        <span className="flex flex-wrap items-center gap-1.5">
          <TextStatusChips row={row} nationalSource={!local} />
          {local && <ContextRowChips row={row} editable={opens} school={level === 'school'} />}
        </span>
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

function TextEditor({
  row,
  canManage,
  owner,
}: {
  row: TextRow
  canManage: boolean
  owner: boolean
}) {
  const t = useT()
  const pendingNote = canManage ? nationalPendingNoteOf(row, owner) : null
  const readOnly = !canManage || row.defaultText === null
  const state = useTextDraft({
    textKey: row.key,
    initial: initialDraftOf(row),
    placeholders: row.placeholders,
    checkPlaceholders: row.defaultText !== null,
    checkPath: CHECK_PATH,
    readOnly,
  })
  const preview = useTextPreviewOpener(PREVIEW_PATH)
  const [serverErrors, setServerErrors] = useState<Record<string, string>>({})
  const [startsAt, setStartsAt] = useState('')
  const [sending, setSending] = useState<'save' | 'reset' | null>(null)
  const { draft, gaps, localProblems } = state
  const changes = draftChanges(row, draft)
  useUnsavedEdits(!readOnly && Boolean(changes))

  const propose = (value: string | null) => {
    router.post(TEXTS_PATH, proposalOf(row.key, value, startsAt), {
      preserveScroll: true,
      preserveState: true,
      onStart: () => setSending(value === null ? 'reset' : 'save'),
      onFinish: () => setSending(null),
      onError: (errors) => {
        setServerErrors(errors as Record<string, string>)
        state.setServerError((errors as Record<string, string>).value ?? null)
      },
    })
  }

  const save = async () => {
    setServerErrors({})
    state.setServerError(null)
    if (localProblems.length > 0 || !changes) return
    const found = await state.check()
    // Without an answer the server still checks on save.
    if (found && found.length > 0) return
    propose(draft)
  }

  const reset = () => {
    setServerErrors({})
    state.setServerError(null)
    propose(null)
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
        {pendingNote && (
          <p
            className="flex items-start gap-2 rounded-lg border bg-muted px-3 py-2 text-sm"
            data-testid="pending-note"
          >
            <Icon name="calendar" size={16} className="mt-0.5 shrink-0 text-muted-foreground" />
            <span>
              {t(
                pendingNote === 'replace'
                  ? 'texts.editor.pending_replace'
                  : 'texts.editor.pending_open'
              )}
            </span>
          </p>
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
          <TextDraftField
            state={state}
            label={t('texts.editor.draft_label')}
            hint={t('texts.editor.draft_hint')}
            unchanged={!changes}
            onEdit={() => setServerErrors({})}
          />
        )}

        {!readOnly && (
          <div className="space-y-2">
            <h3 className="text-sm font-semibold">{t('texts.editor.preview_title')}</h3>
            <p
              className="rounded-lg border border-dashed px-3 py-2 text-sm"
              data-testid="draft-preview"
            >
              <TextWithChips text={state.text} />
            </p>
            {previewsOnScreen(row) ? (
              <div className="space-y-1.5">
                <Button
                  type="button"
                  variant="outline"
                  loading={preview.previewing}
                  onClick={() => void preview.open(row.key, state)}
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
                <PreviewNoteLine note={preview.note} />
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

/**
 * A row at a Sekolah or Wilayah context (RS-83 part b, D-590). A term of
 * the school's own level opens with "Atur untuk konteks ini" (the draft
 * starts from the text in force) or, when the school has its own term,
 * with that term and "Kembalikan ke nilai turunan", whose hint names
 * what applies after it. Both post `konteks` and open the Ringkasan
 * perubahan. There is no "Lihat di layar asli" here (staff hold no
 * school account, D-583); the checks and placeholders still run. A
 * school override no longer used there (`schoolStatus: 'orphaned'`: its
 * key is gone, or it is no longer a term of the school's level) shows the
 * "Tidak dipakai lagi" alert, the term and only the reset. Every other
 * row shows the text in force, its source and why it is read-only.
 */
function ContextTextEditor({ row, context }: { row: TextRow; context: TextContext }) {
  const t = useT()
  const mode = rowModeOf(row, context.level)
  const reason = mode.mode === 'read_only' ? mode.reason : null
  const [setting, setSetting] = useState(schoolCanReset(row))
  // The school's override is no longer used there: the only step left is the reset.
  const shows = contextControlsOf(row, mode, setting)
  const { editable, resetOnly, ownTerm, open } = shows
  const state = useTextDraft({
    textKey: row.key,
    initial: schoolInitialDraftOf(row),
    placeholders: row.placeholders,
    checkPlaceholders: !resetOnly,
    checkPath: CHECK_PATH,
    readOnly: !open,
    checkContext: context.param,
  })
  const [serverErrors, setServerErrors] = useState<Record<string, string>>({})
  const [startsAt, setStartsAt] = useState('')
  const [sending, setSending] = useState<'save' | 'reset' | null>(null)
  const { draft, localProblems } = state
  const changes = open && schoolDraftChanges(row, draft)
  useUnsavedEdits(changes)
  const parentName = parentNameOf(row.parentSource)
  const inForce = row.contextText ?? currentText(row)

  const propose = (value: string | null) => {
    router.post(TEXTS_PATH, proposalOf(row.key, value, startsAt, context.param), {
      preserveScroll: true,
      preserveState: true,
      onStart: () => setSending(value === null ? 'reset' : 'save'),
      onFinish: () => setSending(null),
      onError: (errors) => {
        setServerErrors(errors as Record<string, string>)
        state.setServerError((errors as Record<string, string>).value ?? null)
      },
    })
  }

  const save = async () => {
    setServerErrors({})
    state.setServerError(null)
    if (localProblems.length > 0 || !changes) return
    const found = await state.check()
    // Without an answer the server still checks on save.
    if (found && found.length > 0) return
    propose(draft)
  }

  const reset = () => {
    setServerErrors({})
    state.setServerError(null)
    propose(null)
  }

  const cancelSet = () => {
    setServerErrors({})
    state.setDraft(schoolInitialDraftOf(row))
    setSetting(false)
  }

  return (
    <>
      <SheetHeader>
        <SheetTitle>
          {t(editable ? 'texts.context.editor_title' : 'texts.editor.view_title')}
        </SheetTitle>
        <SheetDescription className="font-mono text-xs break-all">{row.key}</SheetDescription>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted-foreground">
            {t(`texts.areas.${row.area}`)} · {row.namespace}
          </span>
          <TextStatusChips row={row} nationalSource={false} />
          <ContextRowChips row={row} editable={editable} school={context.level === 'school'} />
        </div>
      </SheetHeader>

      <SheetBody className="space-y-5">
        {reason && (
          <p
            className="flex items-start gap-2 rounded-lg border bg-muted px-3 py-2 text-sm"
            data-testid="context-reason"
          >
            <Icon
              name={reason === 'pending' ? 'calendar' : 'lock'}
              size={16}
              className="mt-0.5 shrink-0 text-muted-foreground"
            />
            <span>{t(`texts.context.reasons.${reason}`)}</span>
          </p>
        )}
        {editable && ownTerm && schoolFlagged(row) && row.schoolStatus && (
          <Alert variant={row.schoolStatus === 'default_changed' ? 'warning' : 'info'}>
            <AlertTitle>{t(`texts.status.${row.schoolStatus}`)}</AlertTitle>
            <AlertDescription>{t(`texts.context.flagged.${row.schoolStatus}`)}</AlertDescription>
          </Alert>
        )}
        {editable && row.pendingRequestId !== null && row.pendingRequestId !== undefined && (
          <p className="text-sm text-muted-foreground">{t('texts.context.pending_replace')}</p>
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

        {shows.schoolText && row.schoolText && (
          <div className="space-y-1.5">
            <h3 className="text-sm font-semibold">{t('texts.context.draft_label')}</h3>
            <p className="rounded-lg border px-3 py-2 text-sm" data-testid="school-text">
              <TextWithChips text={row.schoolText} />
            </p>
          </div>
        )}

        {inForce !== null && (
          <div className="space-y-1.5">
            <h3 className="text-sm font-semibold">{t('texts.context.in_force_label')}</h3>
            <p className="rounded-lg border px-3 py-2 text-sm" data-testid="context-text">
              <TextWithChips text={inForce} />
            </p>
            {row.contextSource && <ContextSourceBadge source={row.contextSource} />}
          </div>
        )}

        {shows.placeholders && (
          <div className="space-y-1.5">
            <h3 className="text-sm font-semibold">{t('texts.editor.placeholders_label')}</h3>
            <p className="flex flex-wrap gap-1" data-testid="placeholder-chips">
              {row.placeholders.map((name) => (
                <PlaceholderChip
                  key={name}
                  name={name}
                  state={
                    open ? (state.gaps.missing.includes(name) ? 'missing' : 'present') : undefined
                  }
                />
              ))}
            </p>
            {open && (
              <p className="text-xs text-muted-foreground">{t('texts.editor.placeholders_hint')}</p>
            )}
          </div>
        )}

        {shows.setHere && (
          <div className="space-y-1.5">
            <Button
              type="button"
              variant="outline"
              onClick={() => setSetting(true)}
              data-testid="set-here"
            >
              <Icon name="edit" size={16} />
              {t('texts.context.set_here')}
            </Button>
            <p className="text-xs text-muted-foreground">{t('texts.context.set_here_hint')}</p>
          </div>
        )}

        {open && (
          <>
            <TextDraftField
              state={state}
              label={t('texts.context.draft_label')}
              hint={t('texts.editor.draft_hint')}
              unchanged={!changes}
              onEdit={() => setServerErrors({})}
            />
            <div className="space-y-2">
              <h3 className="text-sm font-semibold">{t('texts.editor.preview_title')}</h3>
              <p
                className="rounded-lg border border-dashed px-3 py-2 text-sm"
                data-testid="draft-preview"
              >
                <TextWithChips text={state.text} />
              </p>
              <p className="text-xs text-muted-foreground">{t('texts.context.preview_note')}</p>
            </div>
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
          </>
        )}

        {serverErrors.key && (
          <p className="text-sm font-medium text-destructive" role="alert">
            {serverErrors.key}
          </p>
        )}

        {shows.resetHint && (
          <p className="text-xs text-muted-foreground" data-testid="reset-hint">
            {shows.resetHint === 'orphaned'
              ? t('texts.context.reset_hint_orphaned')
              : shows.resetHint === 'named'
                ? t('texts.context.reset_hint', {
                    name: parentName ?? '',
                    text: row.parentText ?? '',
                  })
                : shows.resetHint === 'unknown'
                  ? t('texts.context.reset_hint_unknown', { text: row.parentText ?? '' })
                  : t('texts.context.reset_hint_plain')}
          </p>
        )}

        {(ownTerm || row.globalText !== null) && (
          <Link
            href={historyHref(row.key, 'text')}
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline"
          >
            <Icon name="activity" size={16} />
            {t('texts.editor.history')}
          </Link>
        )}
      </SheetBody>

      {(shows.reset || shows.cancelSet || shows.save) && (
        <SheetFooter>
          {shows.reset && (
            <Button
              type="button"
              variant="outline"
              disabled={sending !== null}
              loading={sending === 'reset'}
              onClick={reset}
              data-testid="reset-text"
            >
              <Icon name="undo" size={18} />
              {t('texts.context.reset')}
            </Button>
          )}
          {shows.cancelSet && (
            <Button type="button" variant="ghost" onClick={cancelSet} data-testid="cancel-set">
              {t('texts.context.cancel_set')}
            </Button>
          )}
          {shows.save && (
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
