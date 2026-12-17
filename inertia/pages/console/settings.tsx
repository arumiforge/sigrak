import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, router, usePage } from '@inertiajs/react'
import type { RequestPayload } from '@inertiajs/core'
import { toast } from 'sonner'
import { Icon } from '~/components/icon'
import { EmptyState } from '~/components/patterns/empty_state'
import { PageHeader } from '~/components/patterns/page_header'
import { EditsBar } from '~/components/settings_editor/edits_bar'
import { SettingCard, useProblemText } from '~/components/settings_editor/setting_card'
import {
  EMPTY_FILTERS,
  MAX_ITEMS,
  SOURCE_FILTERS,
  changedKeys,
  dirtyGroups,
  draftOf,
  editorPropsOf,
  errorsByKey,
  filterFields,
  groupFields,
  hasFilters,
  problemsOf,
  type Edit,
  type EditorProps,
  type Edits,
  type Filters,
  type SettingField,
  type SourceFilter,
} from '~/components/settings_editor/settings_draft'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '~/components/ui/accordion'
import { Alert, AlertDescription } from '~/components/ui/alert'
import { Button } from '~/components/ui/button'
import { Input, InputGroup } from '~/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select'
import { Switch } from '~/components/ui/switch'
import { consoleContextOf, withContext } from '~/lib/console_context'
import { formatNumber } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { SIDEBAR_QUERY, useMediaQuery } from '~/lib/media'
import { motionIsReduced } from '~/lib/motion_preference'
import { undoMs } from '~/lib/preferences'
import { useUnsavedEdits } from '~/lib/unsaved_edits'
import { cn } from '~/lib/utils'

/** Where the editor posts its draft (task RS-83, part a contract). */
const SETTINGS_PATH = '/pengaturan'

/** How long the field found by `?cari=` stays highlighted. */
const HIGHLIGHT_MS = 4000

/** The laptop layout: the group list, then the cards; the edits bar repeats it to centre on the cards. */
const DESKTOP_COLUMNS =
  'grid grid-cols-[13rem_minmax(0,1fr)] gap-6 xl:grid-cols-[15rem_minmax(0,1fr)]'
const CARDS_COLUMN = 'max-w-3xl'

/** The "Grup" select's value for every group (a Radix select item needs a non-empty value). */
const ALL_GROUPS = '__all__'

/**
 * Scrolls to the field of `?cari=<key>`, moves the focus into it and
 * highlights it for a few seconds (palette "Pengaturan", admin-panel.md
 * §4). Under reduced motion the jump is instant.
 */
function useSearchHighlight(search: string | null) {
  const [highlighted, setHighlighted] = useState<string | null>(null)
  useEffect(() => {
    if (!search) return
    const show = window.setTimeout(() => {
      const slot = document.querySelector<HTMLElement>(`[data-setting-key="${CSS.escape(search)}"]`)
      if (!slot) return
      slot.scrollIntoView({ block: 'center', behavior: motionIsReduced() ? 'auto' : 'smooth' })
      slot
        .querySelector<HTMLElement>('input:not([type=hidden]), button, a[href]')
        ?.focus({ preventScroll: true })
      setHighlighted(search)
    }, 0)
    const hide = window.setTimeout(() => setHighlighted(null), HIGHLIGHT_MS)
    return () => {
      window.clearTimeout(show)
      window.clearTimeout(hide)
    }
  }, [search])
  return highlighted
}

/**
 * Konsol /pengaturan, the settings editor (RS-83 part a, admin-panel.md
 * §7 with the value states of §5, D-589): every registry entry the
 * person may view, grouped and searchable, at the level of the console
 * context (Nasional, a Wilayah or a Sekolah). Edits collect in the page
 * and nothing saves per field: the sticky bar sends them as one draft
 * and the Ringkasan perubahan opens. The server offers only what the
 * change flow would accept (`editable`, `reason`).
 */
export default function ConsoleSettings(pageProps: EditorProps) {
  const t = useT()
  const problemText = useProblemText()
  const { props } = usePage()
  const context = consoleContextOf(props as Record<string, unknown>)
  // Read again with fallbacks: a broken field is dropped, never drawn half.
  const { groups, fields, search, level, canSend } = useMemo(
    () => editorPropsOf(pageProps as unknown as Record<string, unknown>),
    [pageProps]
  )
  const searchField = search ? fields.find((field) => field.key === search) : undefined

  const [filters, setFilters] = useState<Filters>(() => ({
    ...EMPTY_FILTERS,
    // A field found from the palette shows even when this level does not allow it.
    showAll: searchField?.state === 'level_not_allowed',
  }))
  const [edits, setEdits] = useState<Edits>({})
  const [serverErrors, setServerErrors] = useState<{
    byKey: Record<string, string>
    general: string[]
  }>({ byKey: {}, general: [] })
  const [showProblems, setShowProblems] = useState(false)
  const [sending, setSending] = useState(false)
  const highlighted = useSearchHighlight(search)
  const desktop = useMediaQuery(SIDEBAR_QUERY, true)
  /** Open groups of the phone accordion: the group of `?cari=`, else the first. */
  const [openGroups, setOpenGroups] = useState<string[]>(() => {
    const first = searchField?.group ?? groups[0]?.key
    return first ? [first] : []
  })

  const changed = useMemo(() => changedKeys(fields, edits, level), [fields, edits, level])
  const problems = useMemo(() => problemsOf(fields, edits, level), [fields, edits, level])
  const problemCount = Object.keys(problems).length
  const dirty = useMemo(() => dirtyGroups(fields, edits, level), [fields, edits, level])
  const visible = useMemo(
    () => filterFields(fields, filters, edits, level),
    [fields, filters, edits, level]
  )
  const grouped = useMemo(() => groupFields(groups, visible), [groups, visible])
  useUnsavedEdits(changed.length > 0)

  /** A new filter opens every matching group on phones, so nothing found stays folded. */
  const changeFilters = (next: Filters) => {
    setFilters(next)
    if (hasFilters(next)) {
      setOpenGroups(
        groupFields(groups, filterFields(fields, next, edits, level)).map((group) => group.key)
      )
    }
  }

  const onEdit = useCallback((key: string, edit: Edit | undefined) => {
    setEdits((current) => {
      const next = { ...current }
      if (edit) next[key] = edit
      else delete next[key]
      return next
    })
    setServerErrors((current) => {
      if (!(key in current.byKey)) return current
      const byKey = { ...current.byKey }
      delete byKey[key]
      return { ...current, byKey }
    })
  }, [])

  const cancel = () => {
    const saved = edits
    setEdits({})
    setShowProblems(false)
    setServerErrors({ byKey: {}, general: [] })
    toast.success(t('settings_editor.bar.discarded'), {
      action: { label: t('settings_editor.bar.undo'), onClick: () => setEdits(saved) },
      duration: undoMs(),
    })
  }

  const review = () => {
    setShowProblems(true)
    if (problemCount > 0) {
      const first = fields.find((field) => field.key in problems)
      if (first) {
        // Clear filters that would hide the field to fix, and open its group on phones.
        if (!visible.some((field) => field.key === first.key)) setFilters(EMPTY_FILTERS)
        setOpenGroups((open) => (open.includes(first.group) ? open : [...open, first.group]))
        window.setTimeout(() => {
          document
            .querySelector<HTMLElement>(`[data-setting-key="${CSS.escape(first.key)}"]`)
            ?.scrollIntoView({ block: 'center', behavior: motionIsReduced() ? 'auto' : 'smooth' })
        }, 0)
      }
      return
    }
    if (!context) return
    const body = draftOf(context.param, fields, edits, level)
    if (body.items.length === 0) return
    const sentKeys = body.items.map((item) => item.key)
    setServerErrors({ byKey: {}, general: [] })
    router.post(SETTINGS_PATH, body as unknown as RequestPayload, {
      preserveScroll: true,
      preserveState: true,
      onStart: () => setSending(true),
      onFinish: () => setSending(false),
      onError: (errors) => setServerErrors(errorsByKey(errors as Record<string, string>, sentKeys)),
    })
  }

  const tooMany = changed.length > MAX_ITEMS
  const anyFilter = hasFilters(filters)

  const cards = (list: SettingField[]) => (
    <div className="space-y-3">
      {list.map((field) => (
        <SettingCard
          key={field.key}
          field={field}
          edit={edits[field.key]}
          level={level}
          problem={showProblems && problems[field.key] ? problemText(problems[field.key]) : null}
          serverError={serverErrors.byKey[field.key] ?? null}
          highlighted={highlighted === field.key}
          onEdit={onEdit}
        />
      ))}
    </div>
  )

  return (
    <div>
      <PageHeader
        title={t('settings_editor.title')}
        description={t('settings_editor.intro', {
          context: context?.name || t(`settings_editor.levels.${level}`),
        })}
        actions={
          <Button asChild variant="outline" size="sm">
            <Link href={withContext('/pengaturan/riwayat', context?.param ?? null)}>
              <Icon name="activity" size={16} />
              {t('settings_editor.history')}
            </Link>
          </Button>
        }
      />

      {fields.length > 0 && !canSend && (
        <Alert variant="info" className="mb-4 max-w-2xl" data-testid="editor-read-only">
          <AlertDescription>{t('settings_editor.read_only_page')}</AlertDescription>
        </Alert>
      )}

      {serverErrors.general.length > 0 && (
        <Alert variant="destructive" className="mb-4 max-w-2xl" role="alert">
          <AlertDescription>
            <p>{t('settings_editor.send_error')}</p>
            <ul className="mt-1 list-disc ps-5">
              {serverErrors.general.map((message) => (
                <li key={message}>{message}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      {fields.length === 0 ? (
        <EmptyState icon="settings" description={t('settings_editor.empty.none')} />
      ) : (
        <>
          <Toolbar
            filters={filters}
            onChange={changeFilters}
            groups={groups}
            count={visible.length}
          />
          {grouped.length === 0 ? (
            <EmptyState
              icon="search"
              description={t('settings_editor.empty.filtered')}
              action={
                anyFilter && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => changeFilters(EMPTY_FILTERS)}
                  >
                    {t('settings_editor.empty.clear')}
                  </Button>
                )
              }
            />
          ) : desktop ? (
            <div className={DESKTOP_COLUMNS}>
              <GroupNav groups={grouped} dirty={dirty} />
              <div className={cn(CARDS_COLUMN, 'space-y-8')}>
                {grouped.map((group) => (
                  <section
                    key={group.key}
                    id={`grup-${group.key}`}
                    aria-labelledby={`grup-${group.key}-title`}
                    className="scroll-mt-28 space-y-3"
                  >
                    <h2 id={`grup-${group.key}-title`} className="text-lg font-semibold">
                      {group.label}
                    </h2>
                    {cards(group.fields)}
                  </section>
                ))}
              </div>
            </div>
          ) : (
            <PhoneGroups
              groups={grouped}
              dirty={dirty}
              open={openGroups}
              onOpenChange={setOpenGroups}
              renderCards={cards}
            />
          )}
        </>
      )}

      {tooMany && (
        <p className="mt-4 text-sm font-medium text-destructive" role="alert">
          {t('settings_editor.bar.too_many', { max: MAX_ITEMS })}
        </p>
      )}

      <EditsBar
        count={changed.length}
        problems={showProblems ? problemCount : 0}
        sending={sending}
        disabled={!canSend || !context || tooMany}
        onCancel={cancel}
        onReview={review}
        // On a laptop the bar centres over the cards, not the window (RS-83 part b).
        className={desktop && fields.length > 0 ? DESKTOP_COLUMNS : undefined}
        columnClassName={desktop && fields.length > 0 ? cn(CARDS_COLUMN, 'col-start-2') : undefined}
      />
    </div>
  )
}

/** Search, "Grup", "Sumber", "Hanya yang diubah" and "Tampilkan semua" (admin-panel.md §7). */
function Toolbar({
  filters,
  onChange,
  groups,
  count,
}: {
  filters: Filters
  onChange: (filters: Filters) => void
  groups: { key: string; label: string }[]
  count: number
}) {
  const t = useT()
  const set = <K extends keyof Filters>(name: K, value: Filters[K]) =>
    onChange({ ...filters, [name]: value })
  return (
    <div
      role="search"
      aria-label={t('settings_editor.toolbar.label')}
      className="mb-5 space-y-3 rounded-xl border bg-card p-3 shadow-xs sm:p-4"
    >
      <div className="grid gap-3 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-1.5">
          <label htmlFor="settings-search" className="block text-sm font-semibold">
            {t('settings_editor.toolbar.search')}
          </label>
          <InputGroup start={<Icon name="search" size={18} />}>
            <Input
              id="settings-search"
              type="search"
              value={filters.query}
              onChange={(event) => set('query', event.target.value)}
              placeholder={t('settings_editor.toolbar.search_placeholder')}
              autoComplete="off"
            />
          </InputGroup>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="settings-group" className="block text-sm font-semibold">
            {t('settings_editor.toolbar.group')}
          </label>
          <Select
            value={filters.group ?? ALL_GROUPS}
            onValueChange={(value) => set('group', value === ALL_GROUPS ? null : value)}
          >
            <SelectTrigger id="settings-group">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_GROUPS}>{t('settings_editor.toolbar.group_all')}</SelectItem>
              {groups.map((group) => (
                <SelectItem key={group.key} value={group.key}>
                  {group.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="settings-source" className="block text-sm font-semibold">
            {t('settings_editor.toolbar.source')}
          </label>
          <Select
            value={filters.source}
            onValueChange={(value) => set('source', value as SourceFilter)}
          >
            <SelectTrigger id="settings-source">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SOURCE_FILTERS.map((source) => (
                <SelectItem key={source} value={source}>
                  {t(`settings_editor.toolbar.sources.${source}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
        <label className="flex min-h-11 items-center gap-3 text-sm font-semibold">
          <Switch
            checked={filters.onlyChanged}
            onCheckedChange={(value) => set('onlyChanged', value)}
          />
          {t('settings_editor.toolbar.only_changed')}
        </label>
        <label className="flex min-h-11 items-center gap-3 text-sm font-semibold">
          <Switch checked={filters.showAll} onCheckedChange={(value) => set('showAll', value)} />
          {t('settings_editor.toolbar.show_all')}
        </label>
        <p className="ms-auto text-sm text-muted-foreground tabular-nums" aria-live="polite">
          {t('settings_editor.toolbar.count', { count: formatNumber(count) })}
        </p>
      </div>
    </div>
  )
}

/** A dot for groups with unsaved edits, with words for screen readers. */
function DirtyDot({ show }: { show: boolean }) {
  const t = useT()
  if (!show) return null
  return (
    <span className="inline-flex items-center" data-testid="group-dirty">
      <span className="size-2 rounded-full bg-primary" aria-hidden />
      <span className="sr-only">{t('settings_editor.groups.unsaved')}</span>
    </span>
  )
}

/** The group list on the left (laptop): jumps to a group; a dot marks unsaved edits. */
function GroupNav({
  groups,
  dirty,
}: {
  groups: { key: string; label: string; fields: SettingField[] }[]
  dirty: Set<string>
}) {
  const t = useT()
  return (
    <nav aria-label={t('settings_editor.groups.label')} className="sticky top-24 self-start">
      <ul className="space-y-0.5">
        {groups.map((group) => (
          <li key={group.key}>
            <a
              href={`#grup-${group.key}`}
              onClick={(event) => {
                event.preventDefault()
                document.getElementById(`grup-${group.key}`)?.scrollIntoView({
                  block: 'start',
                  behavior: motionIsReduced() ? 'auto' : 'smooth',
                })
              }}
              className="flex min-h-10 items-center justify-between gap-2 rounded-md px-3 text-sm font-medium text-foreground hover:bg-accent focus-visible:bg-accent"
            >
              <span className="min-w-0 truncate">{group.label}</span>
              <span className="flex items-center gap-2">
                <DirtyDot show={dirty.has(group.key)} />
                <span className="text-xs text-muted-foreground tabular-nums">
                  {formatNumber(group.fields.length)}
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/** Groups as an accordion on phones (admin-panel.md §7); a dot marks unsaved edits. */
function PhoneGroups({
  groups,
  dirty,
  open,
  onOpenChange,
  renderCards,
}: {
  groups: { key: string; label: string; fields: SettingField[] }[]
  dirty: Set<string>
  open: string[]
  onOpenChange: (open: string[]) => void
  renderCards: (fields: SettingField[]) => ReactNode
}) {
  return (
    <Accordion
      type="multiple"
      variant="card"
      value={open}
      onValueChange={onOpenChange}
      // One column no wider than the screen: a long key never widens the page.
      className="grid-cols-[minmax(0,1fr)]"
    >
      {groups.map((group) => (
        <AccordionItem key={group.key} value={group.key}>
          <AccordionTrigger>
            <span className="flex items-center gap-2">
              {group.label}
              <DirtyDot show={dirty.has(group.key)} />
            </span>
          </AccordionTrigger>
          <AccordionContent>{renderCards(group.fields)}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}
