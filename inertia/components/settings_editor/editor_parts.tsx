import { useEffect, useState, type ReactNode } from 'react'
import { Icon } from '~/components/icon'
import { EmptyState } from '~/components/patterns/empty_state'
import { Button } from '~/components/ui/button'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '~/components/ui/accordion'
import { Input, InputGroup } from '~/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select'
import { Switch } from '~/components/ui/switch'
import { formatNumber } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { motionIsReduced } from '~/lib/motion_preference'
import {
  EMPTY_FILTERS,
  SOURCE_FILTERS,
  hasFilters,
  type Filters,
  type SourceFilter,
} from './settings_draft'

/**
 * The parts the settings editors share (admin-panel.md §7): the console
 * /pengaturan and Pengaturan sekolah in the app (RS-77 part e, D-593).
 * Toolbar, the group list on a laptop, the accordion on a phone, the
 * unsaved-edits dot and the `?cari=` highlight.
 */

/** How long the field found by `?cari=` stays highlighted. */
const HIGHLIGHT_MS = 4000

/** The laptop layout: the group list, then the cards; the edits bar repeats it to centre on the cards. */
export const DESKTOP_COLUMNS =
  'grid grid-cols-[13rem_minmax(0,1fr)] gap-6 xl:grid-cols-[15rem_minmax(0,1fr)]'
export const CARDS_COLUMN = 'max-w-3xl'

/** The "Grup" select's value for every group (a Radix select item needs a non-empty value). */
const ALL_GROUPS = '__all__'

/** A group of the editor with the fields it shows. */
export type EditorGroup<F> = { key: string; label: string; fields: F[] }

/**
 * Scrolls to the field of `?cari=<key>`, moves the focus into it and
 * highlights it for a few seconds (palette "Pengaturan", admin-panel.md
 * §4). Under reduced motion the jump is instant.
 */
export function useSearchHighlight(search: string | null) {
  const [highlighted, setHighlighted] = useState<string | null>(null)
  useEffect(() => {
    if (!search) return
    const show = window.setTimeout(() => {
      const slot = document.querySelector<HTMLElement>(`[data-setting-key="${CSS.escape(search)}"]`)
      if (!slot) return
      slot.scrollIntoView({ block: 'center', behavior: motionIsReduced() ? 'auto' : 'smooth' })
      slot
        .querySelector<HTMLElement>('input:not([type=hidden]), select, button, a[href]')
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

/** Scrolls a field into view after the next paint (its group may open first on a phone). */
export function scrollToField(key: string) {
  window.setTimeout(() => {
    document
      .querySelector<HTMLElement>(`[data-setting-key="${CSS.escape(key)}"]`)
      ?.scrollIntoView({ block: 'center', behavior: motionIsReduced() ? 'auto' : 'smooth' })
  }, 0)
}

/**
 * Search, "Grup", "Sumber", "Hanya yang diubah" and, where levels can be
 * hidden, "Tampilkan semua" (admin-panel.md §7).
 */
export function EditorToolbar({
  filters,
  onChange,
  groups,
  count,
  showAllSwitch = true,
  sourceLabels,
}: {
  filters: Filters
  onChange: (filters: Filters) => void
  groups: { key: string; label: string }[]
  count: number
  /** Pengaturan sekolah has no hidden levels, so no "Tampilkan semua". */
  showAllSwitch?: boolean
  /** Words for the "Sumber" choices where the page names them its own way. */
  sourceLabels?: Partial<Record<SourceFilter, string>>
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
                  {sourceLabels?.[source] ?? t(`settings_editor.toolbar.sources.${source}`)}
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
        {showAllSwitch && (
          <label className="flex min-h-11 items-center gap-3 text-sm font-semibold">
            <Switch checked={filters.showAll} onCheckedChange={(value) => set('showAll', value)} />
            {t('settings_editor.toolbar.show_all')}
          </label>
        )}
        <p className="ms-auto text-sm text-muted-foreground tabular-nums" aria-live="polite">
          {t('settings_editor.toolbar.count', { count: formatNumber(count) })}
        </p>
      </div>
    </div>
  )
}

/** A dot for groups with unsaved edits, with words for screen readers. */
export function DirtyDot({ show }: { show: boolean }) {
  const t = useT()
  if (!show) return null
  return (
    <span className="inline-flex items-center" data-testid="group-dirty">
      <span className="size-2 rounded-full bg-primary" aria-hidden />
      <span className="sr-only">{t('settings_editor.groups.unsaved')}</span>
    </span>
  )
}

function jumpTo(id: string) {
  document.getElementById(id)?.scrollIntoView({
    block: 'start',
    behavior: motionIsReduced() ? 'auto' : 'smooth',
  })
}

const GROUP_LINK =
  'flex min-h-10 items-center justify-between gap-2 rounded-md px-3 text-sm font-medium text-foreground hover:bg-accent focus-visible:bg-accent'

/**
 * The group list on the left (laptop): jumps to a group; a dot marks
 * unsaved edits. `extra` adds sections after the groups (Istilah on
 * Pengaturan sekolah).
 */
export function GroupNav<F>({
  groups,
  dirty,
  extra = [],
}: {
  groups: EditorGroup<F>[]
  dirty: Set<string>
  extra?: { id: string; label: string; count?: number }[]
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
                jumpTo(`grup-${group.key}`)
              }}
              className={GROUP_LINK}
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
        {extra.map((section) => (
          <li key={section.id}>
            <a
              href={`#${section.id}`}
              onClick={(event) => {
                event.preventDefault()
                jumpTo(section.id)
              }}
              className={GROUP_LINK}
            >
              <span className="min-w-0 truncate">{section.label}</span>
              {section.count !== undefined && (
                <span className="text-xs text-muted-foreground tabular-nums">
                  {formatNumber(section.count)}
                </span>
              )}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/** Groups as an accordion on phones (admin-panel.md §7); a dot marks unsaved edits. */
export function PhoneGroups<F>({
  groups,
  dirty,
  open,
  onOpenChange,
  renderCards,
}: {
  groups: EditorGroup<F>[]
  dirty: Set<string>
  open: string[]
  onOpenChange: (open: string[]) => void
  renderCards: (fields: F[]) => ReactNode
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
        <AccordionItem key={group.key} value={group.key} data-testid={`group-${group.key}`}>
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

/** The groups as sections in the cards column (laptop). */
export function GroupSections<F>({
  groups,
  renderCards,
}: {
  groups: EditorGroup<F>[]
  renderCards: (fields: F[]) => ReactNode
}) {
  return (
    <>
      {groups.map((group) => (
        <section
          key={group.key}
          id={`grup-${group.key}`}
          aria-labelledby={`grup-${group.key}-title`}
          className="scroll-mt-28 space-y-3"
        >
          <h2 id={`grup-${group.key}-title`} className="text-lg font-semibold">
            {group.label}
          </h2>
          {renderCards(group.fields)}
        </section>
      ))}
    </>
  )
}

/**
 * Nothing matches the search or the filters (admin-panel.md §17): a
 * search alone names the words and offers "Hapus pencarian"; other
 * filters say so and offer "Hapus saringan".
 */
export function EditorFilteredEmpty({
  filters,
  onChange,
}: {
  filters: Filters
  onChange: (next: Filters) => void
}) {
  const t = useT()
  const query = filters.query.trim()
  const searchOnly =
    query !== '' &&
    filters.group === null &&
    filters.source === 'all' &&
    !filters.onlyChanged &&
    !filters.showAll
  return (
    <EmptyState
      icon="search"
      description={
        searchOnly
          ? t('settings_editor.empty.no_match', { query })
          : t('settings_editor.empty.filtered')
      }
      action={
        // Nothing to clear when no filter or search is set (e.g. only the hidden
        // ones are left): no button then.
        hasFilters(filters) && (
          <Button
            type="button"
            variant="outline"
            data-testid="clear-filters"
            onClick={() => onChange(searchOnly ? { ...filters, query: '' } : EMPTY_FILTERS)}
          >
            {searchOnly
              ? t('settings_editor.empty.clear_search')
              : t('settings_editor.empty.clear')}
          </Button>
        )
      }
    />
  )
}
