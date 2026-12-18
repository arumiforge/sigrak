import { useEffect, useId, useRef, useState } from 'react'
import { router, usePage } from '@inertiajs/react'
import { Popover as PopoverPrimitive } from 'radix-ui'
import { Icon } from '~/components/icon'
import { IconBox } from '~/components/patterns/icon_box'
import { ResponsiveDialog } from '~/components/patterns/responsive_dialog'
import { Button } from '~/components/ui/button'
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '~/components/ui/command'
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from '~/components/ui/drawer'
import { LoaderSmall } from '~/components/ui/loader'
import { floatingMotion, floatingSurface } from '~/components/ui/popover'
import {
  CONTEXT_LOOK,
  GLOBAL_PARAM,
  MIN_CONTEXT_QUERY,
  consoleContextOf,
  contextHref,
  contextOptionsOf,
  groupContextOptions,
  type ConsoleContext,
  type ContextKind,
  type ContextOption,
} from '~/lib/console_context'
import { setContextPickerOpen, useContextPickerOpen } from '~/lib/context_picker_ui'
import { useT } from '~/lib/i18n'
import { useIsDesktop } from '~/lib/media'
import { hasUnsavedEdits } from '~/lib/unsaved_edits'
import { cn } from '~/lib/utils'

/** `GET /konteks/cari?q=` and `PUT /akun/konteks-konsol` (RS-77 part b contract). */
const SEARCH_URL = '/konteks/cari'
const REMEMBER_URL = '/akun/konteks-konsol'
const SEARCH_DEBOUNCE = 200

/** Background of the level's colour: the dot in the trigger and the 3 px line under the top bar. */
export const CONTEXT_FILL: Record<ContextKind, string> = {
  global: 'bg-primary',
  region: 'bg-category-4',
  school: 'bg-category-5',
}

/** The console context of the page, or null outside the console. */
export function useConsoleContext(): ConsoleContext | null {
  return consoleContextOf(usePage().props as Record<string, unknown>)
}

function xsrfToken() {
  const cookie = document.cookie.split('; ').find((part) => part.startsWith('XSRF-TOKEN='))
  return cookie ? decodeURIComponent(cookie.slice('XSRF-TOKEN='.length)) : ''
}

/** Remembers the context for the next visit; `refused` when the server says it is out of scope. */
async function rememberContext(param: string): Promise<'saved' | 'refused' | 'failed'> {
  try {
    const response = await fetch(REMEMBER_URL, {
      method: 'PUT',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'X-XSRF-TOKEN': xsrfToken(),
      },
      credentials: 'same-origin',
      body: JSON.stringify({ konteks: param }),
    })
    if (response.status === 422) return 'refused'
    return response.ok ? 'saved' : 'failed'
  } catch {
    return 'failed'
  }
}

type SearchState =
  | { status: 'idle' }
  | { status: 'loading'; query: string }
  | { status: 'done'; query: string; results: ContextOption[] }
  | { status: 'error'; query: string; rateLimited: boolean }

/** The server search, debounced; nothing under two characters. */
function useContextSearch(query: string, attempt: number): SearchState {
  // The answer is kept with the query and attempt it belongs to; idle and
  // loading follow from the query, so the effect only sets state once the
  // server answers.
  const [answer, setAnswer] = useState<{ key: string; state: SearchState } | null>(null)
  const typed = query.trim()
  const key = `${attempt}:${typed}`
  useEffect(() => {
    if (typed.length < MIN_CONTEXT_QUERY) return
    const controller = new AbortController()
    const settle = (state: SearchState) => setAnswer({ key, state })
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(`${SEARCH_URL}?q=${encodeURIComponent(typed)}`, {
          headers: { Accept: 'application/json' },
          credentials: 'same-origin',
          signal: controller.signal,
        })
        if (!response.ok) {
          settle({ status: 'error', query: typed, rateLimited: response.status === 429 })
          return
        }
        const data = (await response.json()) as { results?: unknown }
        settle({ status: 'done', query: typed, results: contextOptionsOf(data.results) })
      } catch {
        if (controller.signal.aborted) return
        settle({ status: 'error', query: typed, rateLimited: false })
      }
    }, SEARCH_DEBOUNCE)
    return () => {
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [typed, key])
  if (typed.length < MIN_CONTEXT_QUERY) return { status: 'idle' }
  if (answer?.key !== key) return { status: 'loading', query: typed }
  return answer.state
}

/**
 * The context picker in the console's top bar (admin-panel.md §5, D-565,
 * D-582, D-588). The trigger shows the level's icon, a colour dot and
 * the full name; its accessible name says the level in words
 * ("Konteks: Wilayah, Kabupaten Kudus"), so the colour only reinforces.
 * It opens a popover from 640 px and a bottom sheet on phones with the
 * search "Cari wilayah, sekolah, atau NPSN", Nasional (only for staff
 * whose scope reaches every school), the last five contexts and the
 * results grouped Provinsi, Kabupaten/kota, Kecamatan, Sekolah.
 *
 * Picking remembers the context (`PUT /akun/konteks-konsol`) and
 * reloads the page with `?konteks=`; with unsaved edits on the page it
 * asks first (tier 4, focus on "Tetap di sini"). A context the server
 * refuses stays in the picker with the reason.
 */
export function ContextPicker({ className }: { className?: string }) {
  const t = useT()
  const context = useConsoleContext()
  const { url } = usePage()
  const desktop = useIsDesktop()
  const open = useContextPickerOpen()
  const [pending, setPending] = useState<ContextOption | null>(null)
  const [switching, setSwitching] = useState<string | null>(null)
  const [refused, setRefused] = useState<string | null>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  // A visit (another page, the new context) closes the picker.
  useEffect(() => router.on('navigate', () => setContextPickerOpen(false)), [])
  useEffect(() => () => setContextPickerOpen(false), [])

  if (!context) return null

  const level = t(`nav.context.levels.${context.kind}`)
  const name = context.kind === 'global' ? t('nav.context.global') : context.name
  const look = CONTEXT_LOOK[context.kind]

  const go = async (option: ContextOption) => {
    setRefused(null)
    setSwitching(option.param)
    const result = await rememberContext(option.param)
    if (result === 'refused') {
      setSwitching(null)
      setRefused(option.param)
      setContextPickerOpen(true)
      return
    }
    // Saving the choice failed (connection): the URL still carries it.
    setContextPickerOpen(false)
    router.visit(contextHref(url, option.param), { onFinish: () => setSwitching(null) })
  }

  const pick = (option: ContextOption) => {
    if (option.param === context.param) {
      setContextPickerOpen(false)
      return
    }
    if (hasUnsavedEdits()) {
      setContextPickerOpen(false)
      setPending(option)
      return
    }
    void go(option)
  }

  const onOpenChange = (next: boolean) => {
    if (next) setRefused(null)
    setContextPickerOpen(next)
  }

  const trigger = (
    <button
      ref={triggerRef}
      type="button"
      aria-label={
        context.kind === 'global'
          ? t('nav.context.trigger_label_global')
          : t('nav.context.trigger_label', { level, name })
      }
      aria-haspopup="dialog"
      // The popover's trigger opens it on desktop; the phone sheet has no trigger of its own.
      onClick={desktop ? undefined : () => onOpenChange(true)}
      data-testid="context-picker"
      data-context={context.param}
      className={cn(
        'inline-flex min-h-11 max-w-full min-w-0 items-center gap-2 rounded-lg border border-border bg-background/60 px-2.5 text-sm font-semibold text-foreground outline-none',
        'transition-colors duration-(--duration-fast) ease-standard hover:bg-background focus-visible:ring-2 focus-visible:ring-ring lg:h-9 lg:min-h-9',
        className
      )}
    >
      <span
        aria-hidden
        className={cn('size-2.5 shrink-0 rounded-full', CONTEXT_FILL[context.kind])}
      />
      <Icon name={look.icon} size={18} className="shrink-0 text-muted-foreground" />
      <span className="min-w-0 truncate">{name}</span>
      {context.kind === 'school' && context.npsn && (
        <span className="hidden shrink-0 text-xs font-medium text-muted-foreground xl:inline">
          {t('nav.context.npsn', { npsn: context.npsn })}
        </span>
      )}
      {switching ? (
        <LoaderSmall size={16} />
      ) : (
        <Icon name="chevron-down" size={16} className="shrink-0 text-muted-foreground" />
      )}
    </button>
  )

  const body = (
    <PickerBody
      context={context}
      desktop={desktop}
      switching={switching}
      refused={refused}
      onPick={pick}
    />
  )

  return (
    <>
      {desktop ? (
        <PopoverPrimitive.Root open={open} onOpenChange={onOpenChange}>
          <PopoverPrimitive.Trigger asChild>{trigger}</PopoverPrimitive.Trigger>
          <PopoverPrimitive.Portal>
            <PopoverPrimitive.Content
              align="end"
              sideOffset={8}
              collisionPadding={8}
              aria-label={t('nav.context.title')}
              data-testid="context-picker-panel"
              className={cn(
                floatingSurface,
                floatingMotion,
                'flex max-h-[min(32rem,calc(100dvh-6rem))] w-[26rem] max-w-[calc(100vw-1rem)] origin-(--radix-popover-content-transform-origin) flex-col overflow-hidden'
              )}
            >
              {body}
            </PopoverPrimitive.Content>
          </PopoverPrimitive.Portal>
        </PopoverPrimitive.Root>
      ) : (
        <>
          {trigger}
          <Drawer open={open} onOpenChange={onOpenChange} repositionInputs={false}>
            <DrawerContent
              data-testid="context-picker-panel"
              // Someone who opens the picker wants to find a place: the search field gets
              // the focus, as in the command palette's sheet (RS-87).
              onOpenAutoFocus={(event) => {
                const field = (
                  event.currentTarget as HTMLElement | null
                )?.querySelector<HTMLInputElement>('[data-slot="command-input"]')
                if (!field) return
                event.preventDefault()
                field.focus()
              }}
              onCloseAutoFocus={(event) => {
                event.preventDefault()
                triggerRef.current?.focus()
              }}
              className="h-[min(40rem,calc(100dvh-2rem))] [&>[data-slot=drawer-body]]:flex [&>[data-slot=drawer-body]]:flex-col [&>[data-slot=drawer-body]]:overflow-hidden [&>[data-slot=drawer-body]]:px-0"
            >
              <DrawerTitle className="px-4 pb-1">{t('nav.context.title')}</DrawerTitle>
              <DrawerDescription className="px-4 text-sm text-muted-foreground">
                {t('nav.context.description')}
              </DrawerDescription>
              {body}
            </DrawerContent>
          </Drawer>
        </>
      )}

      <ResponsiveDialog
        open={pending !== null}
        onOpenChange={(next) => {
          if (!next) {
            setPending(null)
            // Back to where the person started.
            window.requestAnimationFrame(() => triggerRef.current?.focus())
          }
        }}
        role="alertdialog"
        title={t('nav.context.unsaved.title')}
        description={t('nav.context.unsaved.description', {
          name: pending ? optionName(pending, t) : '',
        })}
        footer={
          <>
            <Button
              variant="outline"
              data-testid="context-leave"
              onClick={() => {
                const option = pending
                setPending(null)
                if (option) void go(option)
              }}
            >
              {t('nav.context.unsaved.leave')}
            </Button>
            {/* Enter or a quick tap keeps the edits: the safe choice has the focus. */}
            <Button autoFocus data-testid="context-stay" onClick={() => setPending(null)}>
              {t('nav.context.unsaved.stay')}
            </Button>
          </>
        }
      />
    </>
  )
}

function optionName(option: ContextOption, t: ReturnType<typeof useT>) {
  return option.kind === 'global' ? t('nav.context.global') : option.name
}

/** Search field, Nasional, the recent contexts and the grouped results. */
function PickerBody({
  context,
  desktop,
  switching,
  refused,
  onPick,
}: {
  context: ConsoleContext
  desktop: boolean
  switching: string | null
  refused: string | null
  onPick: (option: ContextOption) => void
}) {
  const t = useT()
  const inputId = useId()
  const [query, setQuery] = useState('')
  const [attempt, setAttempt] = useState(0)
  const search = useContextSearch(query, attempt)
  const typed = query.trim()
  const searching = typed.length >= MIN_CONTEXT_QUERY

  const global: ContextOption = {
    param: GLOBAL_PARAM,
    kind: 'global',
    name: t('nav.context.global'),
    subtitle: t('nav.context.global_hint'),
    group: 'global',
  }

  const row = (option: ContextOption, prefix: string) => {
    const current = option.param === context.param
    const look = CONTEXT_LOOK[option.kind]
    const subtitle =
      option.param === refused
        ? t('nav.context.refused_note')
        : current
          ? [option.subtitle, t('nav.context.current')].filter(Boolean).join(' · ')
          : option.subtitle
    return (
      <CommandItem
        key={`${prefix}:${option.param}`}
        value={`${prefix}:${option.param}`}
        onSelect={() => onPick(option)}
        disabled={switching !== null}
        aria-current={current ? 'true' : undefined}
        data-testid={`context-option-${option.param}`}
      >
        <IconBox icon={look.icon} size="sm" tone={look.tone} />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">{optionName(option, t)}</span>
          {subtitle && (
            <span
              className={cn(
                'block truncate text-xs',
                option.param === refused ? 'text-destructive' : 'text-muted-foreground'
              )}
            >
              {subtitle}
            </span>
          )}
        </span>
        {switching === option.param ? (
          <LoaderSmall size={16} />
        ) : (
          current && <Icon name="check" size={18} className="shrink-0 text-primary" />
        )}
      </CommandItem>
    )
  }

  const groups = search.status === 'done' ? groupContextOptions(search.results) : []
  const status =
    search.status === 'loading'
      ? t('nav.context.searching')
      : search.status === 'done' && groups.length === 0
        ? t('nav.context.no_results_note', { query: search.query })
        : ''

  return (
    <Command
      label={t('nav.context.search_label')}
      shouldFilter={false}
      loop
      className="min-h-0 flex-1 bg-transparent"
    >
      <label htmlFor={inputId} className="px-4 pt-3 text-xs font-semibold text-foreground">
        {t('nav.context.search_label')}
      </label>
      <CommandInput
        id={inputId}
        value={query}
        onValueChange={setQuery}
        placeholder={t('nav.context.search_placeholder')}
        autoFocus={desktop}
        trailing={
          <span className="flex size-5 shrink-0 items-center justify-center text-muted-foreground">
            {search.status === 'loading' && <LoaderSmall size={16} />}
          </span>
        }
      />
      <p className="sr-only" role="status" aria-live="polite">
        {status}
      </p>
      <CommandList className="min-h-0 flex-1 pb-1.5">
        {!searching && (
          <>
            {context.globalAllowed && (
              <CommandGroup heading={t('nav.context.groups.global')}>
                {row(global, 'global')}
              </CommandGroup>
            )}
            {context.recent.length > 0 && (
              <CommandGroup heading={t('nav.context.groups.recent')}>
                {context.recent.map((option) => row(option, 'recent'))}
              </CommandGroup>
            )}
          </>
        )}
        {searching && search.status === 'error' && (
          <CommandGroup>
            <CommandItem value="context:retry" onSelect={() => setAttempt((n) => n + 1)}>
              <IconBox icon="warning" size="sm" tone="warning" />
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{t('common.actions.retry')}</span>
                <span className="block text-xs text-muted-foreground">
                  {search.rateLimited
                    ? t('nav.context.rate_limited_note')
                    : t('nav.context.search_error_note')}
                </span>
              </span>
            </CommandItem>
          </CommandGroup>
        )}
        {searching &&
          groups.map(({ group, options }) => (
            <CommandGroup key={group} heading={t(`nav.context.groups.${group}`)}>
              {options.map((option) => row(option, group))}
            </CommandGroup>
          ))}
        {searching && search.status === 'done' && groups.length === 0 && (
          <p className="px-4 py-6 text-center text-sm text-muted-foreground">
            {t('nav.context.no_results_note', { query: search.query })}
          </p>
        )}
      </CommandList>
    </Command>
  )
}
