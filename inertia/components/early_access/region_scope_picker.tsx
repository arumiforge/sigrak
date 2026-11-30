import { useEffect, useId, useState } from 'react'
import { FormField, controlClass } from '~/components/patterns/form_field'
import { Icon } from '~/components/icon'
import { useRegionLabel, type RegionOption } from '~/components/publishing/target_editor'
import { useT } from '~/lib/i18n'
import { cn } from '~/lib/utils'

/**
 * One region a console item is limited to (D-502: invitation links and
 * community links): a province, kabupaten/kota or kecamatan, found by
 * typing; empty means every region when that is allowed. Posts the id
 * as `name` (empty when none). `searchUrl` answers `{ regions }` and
 * only offers regions the staff member may pick; the server checks
 * again on save.
 */
export function RegionScopePicker({
  searchUrl,
  name = 'region_id',
  label,
  hint,
  error,
  initial = null,
  disabled = false,
  allowAll = true,
}: {
  searchUrl: string
  name?: string
  label: string
  hint?: string
  error?: string
  initial?: RegionOption | null
  disabled?: boolean
  /** Empty means every region (Owner and Admin); false for region-bound staff. */
  allowAll?: boolean
}) {
  const t = useT()
  const regionLabel = useRegionLabel()
  const [chosen, setChosen] = useState<RegionOption | null>(initial)
  const [query, setQuery] = useState('')
  const term = query.trim()
  const [answer, setAnswer] = useState<{ term: string; items: RegionOption[] } | null>(null)
  const listId = useId()

  useEffect(() => {
    if (term.length < 2) return
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`${searchUrl}?q=${encodeURIComponent(term)}`, {
          headers: { Accept: 'application/json' },
          signal: controller.signal,
        })
        if (response.ok) {
          const body = (await response.json()) as { regions: RegionOption[] }
          setAnswer({ term, items: body.regions })
        }
      } catch {
        // An aborted or failed search leaves the last answer.
      }
    }, 250)
    return () => {
      controller.abort()
      clearTimeout(timer)
    }
  }, [searchUrl, term])

  const ready = term.length >= 2 && answer?.term === term
  const results = ready ? answer.items : null
  const loading = term.length >= 2 && !ready

  return (
    <div className="space-y-2">
      <input type="hidden" name={name} value={chosen ? String(chosen.id) : ''} />
      {chosen ? (
        <div className="space-y-1.5">
          <p className="text-sm font-semibold">{label}</p>
          <p className="inline-flex max-w-full items-center gap-1 rounded-full border bg-accent py-0.5 pr-0.5 pl-3 text-sm font-medium text-primary">
            <span className="break-words">{regionLabel(chosen)}</span>
            {!disabled && (
              <button
                type="button"
                onClick={() => setChosen(null)}
                aria-label={t('early_access.region_picker.remove', { name: regionLabel(chosen) })}
                className="inline-flex size-9 shrink-0 items-center justify-center rounded-full hover:bg-card"
              >
                <Icon name="close" size={16} />
              </button>
            )}
          </p>
          {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
          {error && <p className="text-sm font-medium text-destructive">{error}</p>}
        </div>
      ) : (
        <>
          <FormField label={label} hint={hint} error={error}>
            {(field) => (
              <input
                {...field}
                type="search"
                value={query}
                disabled={disabled}
                onChange={(event) => setQuery(event.target.value)}
                aria-controls={listId}
                autoComplete="off"
                placeholder={allowAll ? t('early_access.region_picker.all') : undefined}
                required={!allowAll}
                className={cn(controlClass, 'h-11')}
              />
            )}
          </FormField>
          <div id={listId} aria-live="polite">
            {loading && (
              <p className="text-sm text-muted-foreground">
                {t('early_access.region_picker.searching')}
              </p>
            )}
            {results !== null && results.length === 0 && (
              <p className="text-sm text-muted-foreground">
                {t('early_access.region_picker.no_matches')}
              </p>
            )}
            {results !== null && results.length > 0 && (
              <ul className="max-h-56 divide-y overflow-y-auto rounded-md border">
                {results.map((region) => (
                  <li key={region.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setChosen(region)
                        setQuery('')
                      }}
                      aria-label={t('early_access.region_picker.pick', {
                        name: regionLabel(region),
                      })}
                      className="flex min-h-11 w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-accent"
                    >
                      <Icon name="add" size={16} />
                      <span className="min-w-0 break-words">{regionLabel(region)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  )
}
