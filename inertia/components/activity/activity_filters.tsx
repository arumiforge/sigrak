import { useEffect, useState, type FormEvent } from 'react'
import { Link, router } from '@inertiajs/react'
import { toast } from 'sonner'
import {
  createView,
  deleteView,
  fetchViews,
  ViewRequestError,
  type SavedView,
} from '~/components/data_table/views_api'
import { Icon } from '~/components/icon'
import { FormField, controlClass } from '~/components/patterns/form_field'
import { ResponsiveDialog } from '~/components/patterns/responsive_dialog'
import { Autocomplete } from '~/components/ui/autocomplete'
import { Button } from '~/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '~/components/ui/dropdown_menu'
import { Input } from '~/components/ui/input'
import { contextOptionsOf, MIN_CONTEXT_QUERY } from '~/lib/console_context'
import {
  activeLogFilterCount,
  EMPTY_LOG_FILTERS,
  LOG_PATH,
  LOG_TABLE_KEY,
  logFiltersOfView,
  logHref,
  logViewStateOf,
  sameLogFilters,
  type LogContext,
  type LogFilters,
} from '~/lib/console_resource'
import { useT } from '~/lib/i18n'
import { bulkUndoMs } from '~/lib/preferences'
import { cn } from '~/lib/utils'

export type FilterOption = { value: string; label: string }

const CONTEXTS: LogContext[] = ['global', 'region', 'school']

/** `GET /konteks/cari?q=` (part b): the schools in the person's scope. */
const SCHOOL_SEARCH_URL = '/konteks/cari'
const SCHOOL_PARAM = /^sekolah-([1-9][0-9]*)$/

/**
 * The central log's filters (admin-panel.md §10, D-591): staff, kind of
 * change, dates (WIB), school, data type and level (Nasional, Wilayah,
 * Sekolah). The server filters; "Terapkan" visits the page with the
 * query (`staf`, `aksi`, `dari`, `sampai`, `sekolah`, `jenis`,
 * `konteks-log`). On phones the form folds under one "Filter" button
 * that counts the active filters.
 */
export function ActivityFilters({
  filters,
  schoolName,
  staffOptions,
  actionOptions,
  typeOptions,
}: {
  filters: LogFilters
  /** The chosen school's name, when the server sends it. */
  schoolName: string | null
  staffOptions: { id: number; name: string }[]
  actionOptions: FilterOption[]
  typeOptions: FilterOption[]
}) {
  const t = useT()
  const [draft, setDraft] = useState<LogFilters>(filters)
  const [schoolText, setSchoolText] = useState(
    filters.school !== null
      ? (schoolName ?? t('console_resource.filters.school_selected', { id: filters.school }))
      : ''
  )
  const [showOnPhone, setShowOnPhone] = useState(false)
  const count = activeLogFilterCount(filters)
  const set = <K extends keyof LogFilters>(key: K, value: LogFilters[K]) =>
    setDraft((current) => ({ ...current, [key]: value }))
  const schools = useSchoolSearch(draft.school === null ? schoolText : '')

  const submit = (event: FormEvent) => {
    event.preventDefault()
    router.get(logHref(draft))
  }

  return (
    <div className="mb-4">
      <Button
        variant="outline"
        className="mb-3 w-full sm:hidden"
        aria-expanded={showOnPhone}
        aria-controls="log-filters"
        onClick={() => setShowOnPhone((value) => !value)}
      >
        <Icon name="filter" />
        {count > 0
          ? t('console_resource.filters.toggle_count', { count })
          : t('console_resource.filters.toggle')}
      </Button>
      <form
        id="log-filters"
        onSubmit={submit}
        className={cn(
          'grid gap-3 rounded-xl border bg-card p-4 shadow-xs sm:grid sm:grid-cols-2 lg:grid-cols-4',
          showOnPhone ? 'grid' : 'hidden'
        )}
        data-testid="log-filters"
      >
        <FormField label={t('console_resource.filters.staff')}>
          {(field) => (
            <select
              {...field}
              value={draft.staff === null ? '' : String(draft.staff)}
              onChange={(event) =>
                set('staff', event.target.value ? Number(event.target.value) : null)
              }
              className={controlClass}
            >
              <option value="">{t('console_resource.filters.all_staff')}</option>
              {staffOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.name}
                </option>
              ))}
            </select>
          )}
        </FormField>
        <FormField label={t('console_resource.filters.action')}>
          {(field) => (
            <select
              {...field}
              value={draft.action}
              onChange={(event) => set('action', event.target.value)}
              className={controlClass}
            >
              <option value="">{t('console_resource.filters.all_actions')}</option>
              {actionOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          )}
        </FormField>
        <FormField label={t('console_resource.filters.type')}>
          {(field) => (
            <select
              {...field}
              value={draft.type}
              onChange={(event) => set('type', event.target.value)}
              className={controlClass}
            >
              <option value="">{t('console_resource.filters.all_types')}</option>
              {typeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          )}
        </FormField>
        <FormField
          label={t('console_resource.filters.context')}
          hint={t('console_resource.filters.context_hint')}
        >
          {(field) => (
            <select
              {...field}
              value={draft.context}
              onChange={(event) => set('context', event.target.value as LogContext)}
              className={controlClass}
            >
              <option value="">{t('console_resource.filters.all_contexts')}</option>
              {CONTEXTS.map((context) => (
                <option key={context} value={context}>
                  {t(`console_resource.levels.${context}`)}
                </option>
              ))}
            </select>
          )}
        </FormField>
        <FormField
          label={t('console_resource.filters.school')}
          hint={
            draft.school === null
              ? t('console_resource.filters.school_hint')
              : t('console_resource.filters.school_chosen')
          }
          className="sm:col-span-2"
        >
          {(field) => (
            <div className="flex gap-2">
              <Autocomplete
                {...field}
                className="flex-1"
                filter={false}
                options={schools}
                value={schoolText}
                readOnly={draft.school !== null}
                onValueChange={(value) => {
                  setSchoolText(value)
                  if (draft.school !== null) set('school', null)
                }}
                onOptionSelect={(option) => set('school', Number(option.value))}
              />
              {(draft.school !== null || schoolText !== '') && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={t('console_resource.filters.school_clear')}
                  onClick={() => {
                    setSchoolText('')
                    set('school', null)
                  }}
                >
                  <Icon name="close" />
                </Button>
              )}
            </div>
          )}
        </FormField>
        <FormField label={t('console_resource.filters.from')}>
          {(field) => (
            <input
              {...field}
              type="date"
              value={draft.from}
              onChange={(event) => set('from', event.target.value)}
              className={controlClass}
            />
          )}
        </FormField>
        <FormField label={t('console_resource.filters.to')}>
          {(field) => (
            <input
              {...field}
              type="date"
              value={draft.to}
              min={draft.from || undefined}
              onChange={(event) => set('to', event.target.value)}
              className={controlClass}
            />
          )}
        </FormField>
        <div className="flex flex-wrap items-end gap-2 sm:col-span-2 lg:col-span-4">
          <Button type="submit" data-testid="log-apply">
            {t('console_resource.filters.apply')}
          </Button>
          {count > 0 && (
            <Button asChild variant="ghost">
              <Link href={LOG_PATH}>{t('console_resource.log.clear_filters')}</Link>
            </Button>
          )}
        </div>
      </form>
    </div>
  )
}

/** Schools in scope for the school filter, from two characters on. */
function useSchoolSearch(query: string): FilterOption[] {
  const [answer, setAnswer] = useState<{ query: string; options: FilterOption[] } | null>(null)
  const typed = query.trim()
  useEffect(() => {
    if (typed.length < MIN_CONTEXT_QUERY) return
    const controller = new AbortController()
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(`${SCHOOL_SEARCH_URL}?q=${encodeURIComponent(typed)}`, {
          headers: { Accept: 'application/json' },
          credentials: 'same-origin',
          signal: controller.signal,
        })
        if (!response.ok) return setAnswer({ query: typed, options: [] })
        const data = (await response.json()) as { results?: unknown }
        const options = contextOptionsOf(data.results).flatMap((option) => {
          const match = SCHOOL_PARAM.exec(option.param)
          return match
            ? [{ value: match[1], label: option.name, description: option.subtitle ?? undefined }]
            : []
        })
        setAnswer({ query: typed, options })
      } catch {
        if (!controller.signal.aborted) setAnswer({ query: typed, options: [] })
      }
    }, 200)
    return () => {
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [typed])
  return answer && answer.query === typed && typed.length >= MIN_CONTEXT_QUERY ? answer.options : []
}

type ViewsState =
  { status: 'loading' } | { status: 'ready'; views: SavedView[] } | { status: 'error' }

/**
 * Saved views of the central log ("Tampilan", table key
 * `console.activity_log`): a view keeps the filters; picking one
 * visits the log with them. Saving asks for a name in a dialog;
 * deleting offers "Urungkan" (one toast).
 */
export function ActivityViews({ filters }: { filters: LogFilters }) {
  const t = useT()
  const [state, setState] = useState<ViewsState>({ status: 'loading' })
  const [saving, setSaving] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    fetchViews(LOG_TABLE_KEY)
      .then((views) => !cancelled && setState({ status: 'ready', views }))
      .catch(() => !cancelled && setState({ status: 'error' }))
    return () => {
      cancelled = true
    }
  }, [attempt])

  const views = state.status === 'ready' ? state.views : []
  const active = views.find((view) => sameLogFilters(logFiltersOfView(view.state), filters))
  const allActive = sameLogFilters(filters, EMPTY_LOG_FILTERS)
  const label = active
    ? active.name
    : allActive
      ? t('table.saved_views.all')
      : t('console_resource.views.custom')

  const remove = async (view: SavedView) => {
    try {
      await deleteView(view.id)
      setState({ status: 'ready', views: views.filter((item) => item.id !== view.id) })
      toast.success(t('table.saved_views.deleted', { name: view.name }), {
        duration: bulkUndoMs(),
        action: {
          label: t('common.actions.undo'),
          onClick: async () => {
            try {
              const restored = await createView(LOG_TABLE_KEY, {
                name: view.name,
                state: view.state,
                isDefault: view.isDefault,
              })
              setState((current) =>
                current.status === 'ready'
                  ? { status: 'ready', views: [...current.views, restored] }
                  : current
              )
            } catch (failure) {
              toast.error(viewErrorText(t, failure))
            }
          },
        },
      })
    } catch (failure) {
      toast.error(viewErrorText(t, failure))
    }
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" data-testid="log-views">
            <Icon name="bookmark" />
            <span className="sr-only">{t('table.saved_views.label')}: </span>
            {label}
            <Icon name="chevron-down" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-72">
          <DropdownMenuLabel>{t('table.saved_views.label')}</DropdownMenuLabel>
          <DropdownMenuItem asChild>
            <Link href={LOG_PATH}>
              {allActive && <Icon name="check" />}
              {t('table.saved_views.all')}
            </Link>
          </DropdownMenuItem>
          {state.status === 'loading' && (
            <DropdownMenuItem disabled>{t('table.saved_views.loading')}</DropdownMenuItem>
          )}
          {state.status === 'error' && (
            <DropdownMenuItem
              onSelect={(event) => {
                event.preventDefault()
                setState({ status: 'loading' })
                setAttempt((value) => value + 1)
              }}
            >
              <Icon name="warning" />
              {t('table.saved_views.load_failed')}
            </DropdownMenuItem>
          )}
          {views.map((view) => (
            <DropdownMenuItem key={view.id} asChild>
              <Link href={logHref(logFiltersOfView(view.state))}>
                {active?.id === view.id && <Icon name="check" />}
                <span className="break-words">{view.name}</span>
              </Link>
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            disabled={allActive || active !== undefined}
            onSelect={() => setSaving(true)}
            data-testid="log-view-save"
          >
            <Icon name="add" />
            {t('table.saved_views.save')}
          </DropdownMenuItem>
          {active && (
            <DropdownMenuItem variant="destructive" onSelect={() => void remove(active)}>
              <Icon name="delete" />
              {t('table.saved_views.delete')}
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      {saving && (
        <SaveViewDialog
          filters={filters}
          onClose={() => setSaving(false)}
          onSaved={(view) => {
            setState((current) =>
              current.status === 'ready'
                ? { status: 'ready', views: [...current.views, view] }
                : { status: 'ready', views: [view] }
            )
            toast.success(t('table.saved_views.saved', { name: view.name }))
          }}
        />
      )}
    </>
  )
}

function viewErrorText(t: ReturnType<typeof useT>, failure: unknown) {
  if (failure instanceof ViewRequestError) {
    if (failure.code === 'network') return t('table.saved_views.errors.network')
    return failure.message || t('table.saved_views.errors.failed')
  }
  return t('table.saved_views.errors.failed')
}

function SaveViewDialog({
  filters,
  onClose,
  onSaved,
}: {
  filters: LogFilters
  onClose: () => void
  onSaved: (view: SavedView) => void
}) {
  const t = useT()
  const [name, setName] = useState('')
  const [error, setError] = useState<string | undefined>()
  const [processing, setProcessing] = useState(false)

  const save = async (event: FormEvent) => {
    event.preventDefault()
    if (name.trim() === '') {
      setError(t('console_resource.views.name_required_note'))
      return
    }
    setProcessing(true)
    try {
      const view = await createView(LOG_TABLE_KEY, {
        name: name.trim(),
        state: logViewStateOf(filters),
        isDefault: false,
      })
      onSaved(view)
      onClose()
    } catch (failure) {
      setError(viewErrorText(t, failure))
    } finally {
      setProcessing(false)
    }
  }

  return (
    <ResponsiveDialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={t('table.saved_views.save')}
      description={t('console_resource.views.save_intro')}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            {t('common.actions.cancel')}
          </Button>
          <Button type="submit" form="log-view-form" disabled={processing}>
            {t('table.saved_views.save')}
          </Button>
        </>
      }
    >
      <form id="log-view-form" onSubmit={save} className="px-4 pb-2 sm:px-0">
        <FormField
          label={t('table.saved_views.name')}
          hint={t('table.saved_views.name_hint')}
          error={error}
        >
          {(field) => (
            <Input
              {...field}
              autoFocus
              maxLength={60}
              value={name}
              onChange={(event) => {
                setName(event.target.value)
                setError(undefined)
              }}
            />
          )}
        </FormField>
      </form>
    </ResponsiveDialog>
  )
}
