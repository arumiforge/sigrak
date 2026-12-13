import { useEffect, useState, type ReactNode } from 'react'
import { Icon } from '~/components/icon'
import { Button } from '~/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '~/components/ui/dropdown_menu'
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '~/components/ui/drawer'
import { Input, InputGroup, controlClass } from '~/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '~/components/ui/popover'
import { RadioGroup, RadioGroupItem } from '~/components/ui/radio_group'
import { useT } from '~/lib/i18n'
import { usePreferences } from '~/lib/preferences'
import { ColumnSettings } from './column_settings'
import { FilterEditor } from './filters'
import { DENSITIES, type Density, type FilterValue, type ViewState } from './table_state'
import { ALL_VIEW, type TableStateApi } from './use_table_state'
import { ViewsMenu } from './views_menu'
import type { BuiltInView, DataColumn } from './types'

type ToolbarProps<Row> = {
  api: TableStateApi
  columns: DataColumn<Row>[]
  lockedIds: string[]
  defaults: ViewState
  builtInViews: BuiltInView[]
  searchable: boolean
  filterCount: number
  desktop: boolean
  /** Extra controls at the end (page actions that belong to the table). */
  extra?: ReactNode
  /** Phones: the "Pilih" button when the table has bulk actions. */
  selectToggle?: ReactNode
}

/** A search field that writes to the table after a short pause; `/` focuses it. */
function SearchField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const t = useT()
  const [text, setText] = useState(value)
  const [last, setLast] = useState(value)
  // A view or "Hapus semua filter" changes the search from outside.
  if (value !== last) {
    setLast(value)
    setText(value)
  }
  useEffect(() => {
    if (text === value) return
    const timer = setTimeout(() => onChange(text), 150)
    return () => clearTimeout(timer)
  }, [text, value, onChange])

  return (
    <InputGroup
      className="min-w-0 flex-1 sm:max-w-xs"
      start={<Icon name="search" size={18} />}
      end={
        text ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={t('table.search.clear')}
            onClick={() => {
              setText('')
              onChange('')
            }}
          >
            <Icon name="close" size={16} />
          </Button>
        ) : undefined
      }
    >
      <Input
        type="search"
        value={text}
        maxLength={100}
        aria-label={t('table.search.label')}
        placeholder={t('table.search.placeholder')}
        data-page-search
        data-testid="table-search"
        className="h-11 md:h-9 md:min-h-9"
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && text) {
            event.stopPropagation()
            setText('')
            onChange('')
          }
        }}
      />
    </InputGroup>
  )
}

function FilterList<Row>({
  columns,
  filters,
  onChange,
}: {
  columns: DataColumn<Row>[]
  filters: Record<string, FilterValue>
  onChange: (id: string, value: FilterValue | undefined) => void
}) {
  return (
    <div className="space-y-5">
      {columns
        .filter((column) => column.filter)
        .map((column) => (
          <FilterEditor
            key={column.id}
            column={column}
            value={filters[column.id]}
            onChange={(value) => onChange(column.id, value)}
          />
        ))}
    </div>
  )
}

/**
 * The toolbar above the table (studio `datatable-filtering`,
 * `datatable-columns`): search, Filter, Kolom, Kerapatan and Tampilan
 * inline on laptops; on phones the search stays and the rest opens in
 * one bottom sheet ("Atur tabel"), per interaction-patterns.md.
 */
export function Toolbar<Row>({
  api,
  columns,
  lockedIds,
  defaults,
  builtInViews,
  searchable,
  filterCount,
  desktop,
  extra,
  selectToggle,
}: ToolbarProps<Row>) {
  const t = useT()
  const [sheetOpen, setSheetOpen] = useState(false)
  const state = api.state
  const hasFilters = columns.some((column) => column.filter)
  const preferences = usePreferences()
  const density = state.density ?? preferences.tableDensity

  const setFilter = (id: string, value: FilterValue | undefined) =>
    api.setState((current) => {
      const filters = { ...current.filters }
      if (value === undefined) delete filters[id]
      else filters[id] = value
      return { ...current, filters }
    })
  const setSearch = (search: string) => api.setState((current) => ({ ...current, search }))
  const filterLabel =
    filterCount > 0
      ? t('table.toolbar.filters_count', { count: filterCount })
      : t('table.toolbar.filters')

  if (!desktop) {
    const sortable = columns.filter((column) => column.value && column.sortable !== false)
    const sort = state.sort?.[0]
    return (
      <div className="flex flex-wrap items-center gap-2">
        {searchable && (
          <div className="flex basis-full">
            <SearchField value={state.search ?? ''} onChange={setSearch} />
          </div>
        )}
        <Button
          type="button"
          variant="outline"
          className="shrink-0"
          onClick={() => setSheetOpen(true)}
          data-testid="table-settings"
        >
          <Icon name="filter" size={18} />
          {filterCount > 0 ? filterLabel : t('table.toolbar.settings')}
        </Button>
        {selectToggle}
        <Drawer open={sheetOpen} onOpenChange={setSheetOpen}>
          <DrawerContent className="max-h-[90dvh]">
            <DrawerHeader>
              <DrawerTitle>{t('table.toolbar.settings_title')}</DrawerTitle>
              <DrawerDescription>{t('table.toolbar.settings_description')}</DrawerDescription>
            </DrawerHeader>
            <div className="space-y-6 overflow-y-auto pb-2">
              {api.enabled && (
                <fieldset>
                  <legend className="mb-2 text-sm font-semibold">
                    {t('table.saved_views.label')}
                  </legend>
                  <RadioGroup
                    value={api.activeView.id}
                    onValueChange={api.applyView}
                    className="gap-1"
                  >
                    {[
                      { id: ALL_VIEW, name: t('table.saved_views.all') },
                      ...builtInViews,
                      ...api.views,
                    ].map((view) => (
                      <div key={view.id} className="flex min-h-11 items-center gap-3">
                        <RadioGroupItem value={view.id} id={`table-view-${view.id}`} />
                        <label htmlFor={`table-view-${view.id}`} className="text-sm">
                          {view.name}
                        </label>
                      </div>
                    ))}
                  </RadioGroup>
                </fieldset>
              )}
              {sortable.length > 0 && (
                <fieldset className="space-y-2">
                  <legend className="text-sm font-semibold">
                    <label htmlFor="table-sort-select">{t('table.sort.title')}</label>
                  </legend>
                  <select
                    id="table-sort-select"
                    className={controlClass}
                    value={sort ? `${sort.id}:${sort.desc ? 'desc' : 'asc'}` : ''}
                    onChange={(event) => {
                      const [id, direction] = event.target.value.split(':')
                      api.setState((current) => ({
                        ...current,
                        sort: id ? [{ id, desc: direction === 'desc' }] : [],
                      }))
                    }}
                  >
                    <option value="">{t('table.sort.none')}</option>
                    {sortable.flatMap((column) => [
                      <option key={`${column.id}:asc`} value={`${column.id}:asc`}>
                        {column.header} – {t('table.sort.ascending')}
                      </option>,
                      <option key={`${column.id}:desc`} value={`${column.id}:desc`}>
                        {column.header} – {t('table.sort.descending')}
                      </option>,
                    ])}
                  </select>
                </fieldset>
              )}
              {hasFilters && (
                <FilterList columns={columns} filters={state.filters ?? {}} onChange={setFilter} />
              )}
              <Button type="button" className="w-full" onClick={() => setSheetOpen(false)}>
                {t('table.filters.done')}
              </Button>
            </div>
          </DrawerContent>
        </Drawer>
      </div>
    )
  }

  return (
    <div
      className="flex flex-wrap items-center gap-2"
      role="toolbar"
      aria-label={t('table.toolbar.label')}
    >
      {searchable && <SearchField value={state.search ?? ''} onChange={setSearch} />}
      {hasFilters && (
        <Popover>
          <PopoverTrigger asChild>
            <Button type="button" variant="outline" size="sm" data-testid="table-filters">
              <Icon name="filter" size={18} />
              {filterLabel}
            </Button>
          </PopoverTrigger>
          <PopoverContent align="start" className="max-h-[70vh] w-80 overflow-y-auto">
            <FilterList columns={columns} filters={state.filters ?? {}} onChange={setFilter} />
          </PopoverContent>
        </Popover>
      )}
      <Popover>
        <PopoverTrigger asChild>
          <Button type="button" variant="outline" size="sm" data-testid="table-columns">
            <Icon name="columns" size={18} />
            {t('table.toolbar.columns')}
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-80">
          <p className="mb-2 text-sm font-semibold">{t('table.columns.title')}</p>
          <ColumnSettings
            columns={columns}
            state={state}
            lockedIds={lockedIds}
            onChange={(update) => api.setState((current) => ({ ...current, ...update }))}
            onReset={() =>
              api.setState((current) => ({
                ...current,
                order: undefined,
                hidden: defaults.hidden,
                pinned: undefined,
                sizes: undefined,
              }))
            }
          />
        </PopoverContent>
      </Popover>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="outline" size="sm" data-testid="table-density">
            <Icon name="density" size={18} />
            {t(`table.density.${density}`)}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-64">
          <DropdownMenuLabel>{t('table.density.title')}</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={density}
            onValueChange={(next) =>
              api.setState((current) => ({ ...current, density: next as Density }))
            }
          >
            {DENSITIES.map((item) => (
              <DropdownMenuRadioItem key={item} value={item}>
                {t(`table.density.${item}`)}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
          <p className="px-2 pt-1 pb-1.5 text-xs text-muted-foreground">
            {t('table.density.compact_note')}
          </p>
        </DropdownMenuContent>
      </DropdownMenu>
      {api.enabled && <ViewsMenu api={api} builtInViews={builtInViews} />}
      {extra && <div className="ms-auto flex flex-wrap gap-2">{extra}</div>}
    </div>
  )
}
