import { useEffect, useRef, useState, type ReactNode } from 'react'
import { router, usePage } from '@inertiajs/react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AnimatePresence, motion } from 'motion/react'
import { Dialog as DialogPrimitive } from 'radix-ui'
import { toast } from 'sonner'
import { actionsFor, consoleActionsFor, type PaletteArea } from '~/components/command/actions'
import { helpEntries, type PaletteEntry } from '~/components/command/help_sources'
import { useRegisteredPageCommands } from '~/components/command/page_commands'
import {
  clearRecent,
  fetchRecent,
  PaletteRequestError,
  paletteKeys,
  searchRecords,
} from '~/components/command/palette_api'
import {
  goToItems,
  groupSearchResults,
  keywordsFor,
  knownIcon,
  MIN_SEARCH_LENGTH,
  sequenceKeys,
  settingResults,
} from '~/components/command/palette_logic'
import { iconNames } from '~/components/icon'
import { IconBox } from '~/components/patterns/icon_box'
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from '~/components/ui/command'
import { Button } from '~/components/ui/button'
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from '~/components/ui/drawer'
import { Kbd, keyLabel, Shortcut } from '~/components/ui/kbd'
import { Skeleton } from '~/components/ui/skeleton'
import { openAllServices } from '~/lib/all_services_ui'
import { closeCommandLayer, takeOpener, useCommandLayer } from '~/lib/command_ui'
import { paletteHref } from '~/lib/console_approvals'
import { canPickContext, consoleContextOf } from '~/lib/console_context'
import { consolePropsOf } from '~/lib/console_props'
import { openContextPicker } from '~/lib/context_picker_ui'
import { useFeatureFlags } from '~/lib/features'
import { useT } from '~/lib/i18n'
import { useIsDesktop } from '~/lib/media'
import { variants } from '~/lib/motion'
import type { NavItem, SchoolRole } from '~/lib/navigation'
import { extraNavTargets, navShortcut } from '~/lib/nav_shortcuts'
import { filterOptions } from '~/lib/option_filter'
import { LoaderSmall } from '~/components/ui/loader'

/**
 * The command palette (interaction-patterns.md, Command palette; UX-04,
 * D-506). `Mod+K`, the header's search button or `openPalette()` open
 * it. Laptops: a dialog in the top third over the glass overlay
 * (elevation 5), entering with the `scaleIn` motion; phones (below
 * 640 px): a full-height Vaul sheet. Under reduced motion Motion keeps
 * only the fade (MotionRoot).
 *
 * Groups, in order: Terakhir dibuka (empty query only), Perintah
 * halaman, Pergi ke, Buat, Cari (server search, from two characters,
 * debounced 150 ms), Pengaturan (server results, admin.), Tindakan
 * (admin.: actions that open a page or the context picker, never apply
 * a change; RS-77, admin-panel.md §4), Bantuan. Local groups are filtered here with the
 * app's forgiving matcher (accents, case, synonyms from palette.json);
 * cmdk's own filter is off so server results are never hidden by it.
 * Enter opens; the palette closes first.
 */
export function CommandPalette({ items }: { items: NavItem[] }) {
  const t = useT()
  const { open, query } = useCommandLayer()
  const isDesktop = useIsDesktop()
  const isOpen = open === 'palette'
  // A command that opens another layer keeps the focus there instead of
  // sending it back to the trigger.
  const keepFocus = useRef(false)

  const onOpenChange = (next: boolean) => {
    if (!next) closeCommandLayer()
  }
  const onCloseAutoFocus = (event: Event) => {
    // Opened from code, so Radix has no trigger to return to: send focus
    // back to whatever opened the palette (WCAG 2.4.3).
    const opener = takeOpener()
    if (keepFocus.current) event.preventDefault()
    else if (opener) {
      event.preventDefault()
      opener.focus()
    }
    keepFocus.current = false
  }
  // Someone who taps "Cari" wants to type: the field gets the focus,
  // not the first control the sheet would pick on its own.
  const focusSearchField = (event: Event) => {
    const field = (event.currentTarget as HTMLElement | null)?.querySelector<HTMLInputElement>(
      '[data-slot="command-input"]'
    )
    if (!field) return
    event.preventDefault()
    field.focus()
  }
  const onRunCommand = () => {
    keepFocus.current = true
  }

  if (!isDesktop) {
    return (
      <Drawer open={isOpen} onOpenChange={onOpenChange} repositionInputs={false}>
        <DrawerContent
          onCloseAutoFocus={onCloseAutoFocus}
          onOpenAutoFocus={focusSearchField}
          className="h-[calc(100dvh-1rem)] data-[vaul-drawer-direction=bottom]:max-h-[calc(100dvh-1rem)] [&>[data-slot=drawer-body]]:flex [&>[data-slot=drawer-body]]:flex-col [&>[data-slot=drawer-body]]:overflow-hidden [&>[data-slot=drawer-body]]:px-0"
        >
          <DrawerTitle className="sr-only">{t('palette.title')}</DrawerTitle>
          <DrawerDescription className="sr-only">{t('palette.description')}</DrawerDescription>
          {/* Vaul mounts the content only while open, so each opening starts fresh. */}
          <PaletteBody
            items={items}
            initialQuery={query}
            desktop={false}
            onRunCommand={onRunCommand}
          />
        </DrawerContent>
      </Drawer>
    )
  }

  return (
    <DialogPrimitive.Root open={isOpen} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {isOpen && (
          <DialogPrimitive.Portal forceMount>
            <DialogPrimitive.Overlay asChild forceMount>
              <motion.div
                data-slot="palette-overlay"
                className="fixed inset-0 z-50 overlay-glass"
                variants={variants.fade}
                initial="hidden"
                animate="visible"
                exit="exit"
              />
            </DialogPrimitive.Overlay>
            <DialogPrimitive.Content asChild forceMount onCloseAutoFocus={onCloseAutoFocus}>
              <motion.div
                data-slot="palette"
                className="fixed inset-x-0 top-[12dvh] z-50 mx-auto flex max-h-[min(36rem,76dvh)] w-[min(40rem,calc(100%-2rem))] flex-col overflow-hidden rounded-2xl border border-glass-border glass-strong text-popover-foreground shadow-2xl outline-none"
                variants={variants.scaleIn}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                <DialogPrimitive.Title className="sr-only">
                  {t('palette.title')}
                </DialogPrimitive.Title>
                <DialogPrimitive.Description className="sr-only">
                  {t('palette.description')}
                </DialogPrimitive.Description>
                <PaletteBody
                  items={items}
                  initialQuery={query}
                  desktop
                  onRunCommand={onRunCommand}
                />
              </motion.div>
            </DialogPrimitive.Content>
          </DialogPrimitive.Portal>
        )}
      </AnimatePresence>
    </DialogPrimitive.Root>
  )
}

/** A palette row: a recent page, a menu page, an action, a result. */
type Entry = PaletteEntry & {
  /** A `G` sequence such as "G L" (lib/nav_shortcuts.ts). */
  sequence?: string
  /** The palette stays open after it runs (Hapus riwayat). */
  keepOpen?: boolean
}

function useDebouncedValue<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return debounced
}

const SEARCH_DEBOUNCE = 150
const SEARCH_STALE_TIME = 30_000

function isRateLimited(error: unknown) {
  return error instanceof PaletteRequestError && error.status === 429
}

/** Mounted while the palette is open, so each opening starts fresh. */
function PaletteBody({
  items,
  initialQuery,
  desktop,
  onRunCommand,
}: {
  items: NavItem[]
  initialQuery: string
  desktop: boolean
  onRunCommand: () => void
}) {
  const t = useT()
  const { props, url } = usePage()
  const { messages } = props
  const features = useFeatureFlags()
  const area: PaletteArea = props.area === 'admin' ? 'admin' : 'app'
  const queryClient = useQueryClient()
  const pageCommands = useRegisteredPageCommands()

  const [search, setSearch] = useState(initialQuery)
  const typed = search.trim()
  const debounced = useDebouncedValue(typed, SEARCH_DEBOUNCE)
  const wantsSearch = typed.length >= MIN_SEARCH_LENGTH
  const searchEnabled = debounced.length >= MIN_SEARCH_LENGTH

  const recent = useQuery({
    queryKey: paletteKeys.recent(area),
    queryFn: ({ signal }) => fetchRecent(signal),
  })

  const results = useQuery({
    queryKey: paletteKeys.search(area, debounced),
    queryFn: ({ signal }) => searchRecords(debounced, signal),
    enabled: searchEnabled,
    staleTime: SEARCH_STALE_TIME,
    placeholderData: keepPreviousData,
    retry: (count, error) => !isRateLimited(error) && count < 1,
  })

  const clear = useMutation({
    mutationFn: clearRecent,
    onSuccess: () => {
      queryClient.setQueryData(paletteKeys.recent(area), [])
      toast.success(t('palette.recent.cleared'))
    },
    onError: () => toast.error(t('palette.recent.clear_error')),
  })

  /* Local groups ------------------------------------------------------ */

  const rank = (entries: Entry[]) =>
    filterOptions(
      entries.map((entry) => ({ ...entry, value: entry.id })),
      typed
    )

  // The open page is never listed; with nothing else to show, the group
  // (and its "Hapus riwayat" row) stays hidden.
  const recentShown = typed === '' ? (recent.data ?? []).filter((item) => item.href !== url) : []
  const recentEntries: Entry[] =
    recentShown.length > 0
      ? [
          ...recentShown.map((item) => ({
            id: `recent:${item.href}`,
            label: item.title,
            icon: knownIcon(item.icon, iconNames),
            keywords: [],
            href: item.href,
          })),
          {
            id: 'recent:clear',
            label: t('palette.recent.clear'),
            subtitle: t('palette.recent.clear_hint'),
            icon: 'delete',
            keywords: [],
            keepOpen: true,
            run: () => clear.mutate(),
          },
        ]
      : []

  const pageEntries = rank(
    pageCommands.map((command) => ({
      id: `page:${command.id}`,
      label: command.label,
      icon: command.icon,
      keywords: command.keywords ?? [],
      shortcut: command.shortcut,
      run: command.run,
    }))
  )

  const goEntries = rank([
    ...goToItems(items, extraNavTargets(area)).map((item) => ({
      id: `go:${item.key}`,
      label: t(item.label),
      subtitle: item.section ? t(item.section) : undefined,
      icon: item.icon,
      keywords: keywordsFor(messages, area, item.key),
      sequence: navShortcut(props.navigation?.shortcutLetters ?? {}, item.key),
      href: item.href,
    })),
    // "Semua layanan" (D-565): the console's panel of every service, opened after the palette closes.
    ...(area === 'admin'
      ? [
          {
            id: 'go:all_services',
            label: t('nav.all_services.title'),
            icon: 'grid' as const,
            keywords: keywordsFor(messages, 'admin', 'all_services'),
            // The palette is gone when the panel closes: focus its header button.
            run: () =>
              openAllServices(
                document.querySelector<HTMLElement>('[data-testid="palette-trigger"]')
              ),
          },
        ]
      : []),
  ])

  const createEntries = rank(
    actionsFor(area, {
      role: (props.role ?? null) as SchoolRole | null,
      abilities: props.staffAbilities ?? [],
    }).map((action) => ({
      id: `create:${action.id}`,
      label: t(action.label),
      icon: action.icon,
      keywords: keywordsFor(messages, 'actions', action.id),
      href: action.href,
    }))
  )

  // "Tindakan" (admin.): each opens the page that holds the change, or the context picker.
  const actionEntries = rank(
    area === 'admin'
      ? consoleActionsFor({
          abilities: props.staffAbilities ?? [],
          hasContext: canPickContext(consoleContextOf(props as Record<string, unknown>)),
          mayOpenApprovals: consolePropsOf(props as Record<string, unknown>).mayOpenApprovals,
        })
          // A page the menu hides (no ability, switched off) is not offered either.
          .filter((action) => !action.href || items.some((item) => item.href === action.href))
          .map((action) => ({
            id: `action:${action.id}`,
            label: t(`palette.console_actions.${action.id}`),
            subtitle: t(`palette.console_actions.${action.id}_hint`),
            icon: action.icon,
            keywords: keywordsFor(messages, 'console_actions', action.id),
            href: action.href,
            run: action.run === 'context' ? openContextPicker : undefined,
          }))
      : []
  )

  const allHelp = helpEntries({ area, url, query: typed, t, messages, features })
  const helpRows = rank(allHelp)

  /* Server search ----------------------------------------------------- */

  const searchPending = wantsSearch && (debounced !== typed || results.isFetching)
  const searchGroups = wantsSearch && results.data ? groupSearchResults(results.data) : []
  const settingRows =
    wantsSearch && results.data && !results.isError ? settingResults(results.data) : []
  const searchCount =
    searchGroups.reduce((sum, group) => sum + group.results.length, 0) + settingRows.length
  const searchFailed = wantsSearch && results.isError && !results.isFetching
  const firstLoad = wantsSearch && !results.data && !searchFailed

  const localCount =
    recentEntries.length +
    pageEntries.length +
    goEntries.length +
    createEntries.length +
    actionEntries.length +
    helpRows.length
  const nothingFound =
    typed !== '' &&
    localCount === 0 &&
    searchCount === 0 &&
    !searchPending &&
    !firstLoad &&
    !searchFailed
  const askEntry = allHelp.find((entry) => entry.id === 'help:ask')

  const status = searchPending
    ? t('palette.states.searching')
    : nothingFound
      ? t('palette.states.no_results', { query: typed })
      : typed !== ''
        ? t('palette.states.results', { count: localCount + searchCount })
        : ''

  /* Running a row ----------------------------------------------------- */

  const select = (entry: Entry) => {
    if (entry.keepOpen) {
      entry.run?.()
      return
    }
    if (entry.href) {
      closeCommandLayer()
      // An usulan row opens its page on phones and its side sheet on laptops (D-592).
      router.visit(paletteHref(entry.href, desktop))
      return
    }
    if (entry.run) {
      const run = entry.run
      onRunCommand()
      closeCommandLayer()
      // After the palette has let go of the focus.
      window.requestAnimationFrame(() => run())
    }
  }

  const row = (entry: Entry) => (
    <PaletteRow key={entry.id} entry={entry} desktop={desktop} onSelect={select} />
  )

  return (
    <Command
      label={t('palette.input_label')}
      shouldFilter={false}
      vimBindings={false}
      loop
      className="min-h-0 flex-1 bg-transparent"
    >
      <CommandInput
        value={search}
        onValueChange={setSearch}
        placeholder={t('palette.placeholder')}
        trailing={
          <>
            <span className="flex size-5 shrink-0 items-center justify-center text-muted-foreground">
              {searchPending && <LoaderSmall size={16} />}
            </span>
            {!desktop && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="-mr-2 shrink-0"
                onClick={closeCommandLayer}
              >
                {t('common.actions.close')}
              </Button>
            )}
          </>
        }
      />
      <p className="sr-only" role="status" aria-live="polite">
        {status}
      </p>

      <CommandList className="min-h-0 flex-1 pb-1.5">
        {recentEntries.length > 0 && (
          <CommandGroup heading={t('palette.groups.recent')}>{recentEntries.map(row)}</CommandGroup>
        )}
        {pageEntries.length > 0 && (
          <CommandGroup heading={t('palette.groups.page')}>{pageEntries.map(row)}</CommandGroup>
        )}
        {goEntries.length > 0 && (
          <CommandGroup heading={t('palette.groups.go')}>{goEntries.map(row)}</CommandGroup>
        )}
        {createEntries.length > 0 && (
          <CommandGroup heading={t('palette.groups.create')}>{createEntries.map(row)}</CommandGroup>
        )}

        {wantsSearch && (firstLoad || searchFailed || searchGroups.length > 0) && (
          <SearchSection heading={t('palette.groups.search')}>
            {firstLoad && <SearchSkeleton />}
            {searchFailed && (
              <CommandGroup>
                <CommandItem value="search:retry" onSelect={() => void results.refetch()}>
                  <IconBox icon="warning" size="sm" tone="warning" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{t('common.actions.retry')}</span>
                    <span className="block text-xs text-muted-foreground">
                      {isRateLimited(results.error)
                        ? t('palette.states.rate_limited')
                        : t('palette.states.error')}
                    </span>
                  </span>
                </CommandItem>
              </CommandGroup>
            )}
            {!searchFailed &&
              searchGroups.map(({ group, results: rows }) => (
                <CommandGroup key={group} heading={t(`palette.search_groups.${group}`)}>
                  {rows.map((result) =>
                    row({
                      id: `search:${result.group}:${result.id}`,
                      label: result.title,
                      subtitle: result.subtitle ?? undefined,
                      icon: knownIcon(result.icon, iconNames),
                      keywords: [],
                      href: result.href,
                    })
                  )}
                </CommandGroup>
              ))}
          </SearchSection>
        )}

        {settingRows.length > 0 && (
          <CommandGroup heading={t('palette.groups.settings')}>
            {settingRows.map((result) =>
              row({
                id: `setting:${result.id}`,
                label: result.title,
                subtitle: result.subtitle ?? undefined,
                icon: knownIcon(result.icon, iconNames),
                keywords: [],
                href: result.href,
              })
            )}
          </CommandGroup>
        )}
        {actionEntries.length > 0 && (
          <CommandGroup heading={t('palette.groups.actions')}>
            {actionEntries.map(row)}
          </CommandGroup>
        )}

        {helpRows.length > 0 && (
          <CommandGroup heading={t('palette.groups.help')}>{helpRows.map(row)}</CommandGroup>
        )}

        {nothingFound && (
          <div className="px-4 pt-6 pb-2 text-center">
            <p className="font-medium">{t('palette.states.no_results', { query: typed })}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {askEntry ? t('palette.states.no_results_help') : t('palette.states.no_results_hint')}
            </p>
          </div>
        )}
        {nothingFound && askEntry && (
          <CommandGroup heading={t('palette.groups.help')}>{row(askEntry)}</CommandGroup>
        )}
      </CommandList>

      {desktop && <PaletteFooter />}
    </Command>
  )
}

function PaletteRow({
  entry,
  desktop,
  onSelect,
}: {
  entry: Entry
  desktop: boolean
  onSelect: (entry: Entry) => void
}) {
  const t = useT()
  const sequence = sequenceKeys(entry.sequence)

  return (
    <CommandItem value={entry.id} onSelect={() => onSelect(entry)}>
      <IconBox icon={entry.icon} size="sm" tone="neutral" />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{entry.label}</span>
        {entry.subtitle && (
          <span className="block truncate text-xs text-muted-foreground">{entry.subtitle}</span>
        )}
      </span>
      {desktop && entry.shortcut && (
        <CommandShortcut>
          <Shortcut keys={entry.shortcut} />
        </CommandShortcut>
      )}
      {desktop && !entry.shortcut && sequence.length > 0 && (
        <CommandShortcut>
          {sequence.map((key, index) => (
            <span key={`${key}-${index}`} className="inline-flex items-center gap-1">
              {index > 0 && (
                <span className="text-xs text-muted-foreground">{t('palette.then')}</span>
              )}
              <Kbd>{keyLabel(key)}</Kbd>
            </span>
          ))}
        </CommandShortcut>
      )}
    </CommandItem>
  )
}

/** "Cari" over the server's result groups (Kelas, Guru, …). */
function SearchSection({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <div data-slot="palette-search" className="border-t first:border-t-0">
      <p aria-hidden className="px-4 pt-3 text-xs font-semibold text-foreground">
        {heading}
      </p>
      {children}
    </div>
  )
}

/** Two rows in the shape of results, so nothing jumps when they arrive. */
function SearchSkeleton() {
  return (
    <div className="space-y-1 p-1.5" aria-hidden>
      {[0, 1].map((index) => (
        <div key={index} className="flex min-h-11 items-center gap-3 px-2.5 py-1.5">
          <Skeleton className="size-8 rounded-lg" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-3.5 w-2/5" />
            <Skeleton className="h-3 w-1/4" />
          </div>
        </div>
      ))}
    </div>
  )
}

/** Laptop key hints under the list. */
function PaletteFooter() {
  const t = useT()
  const hints: [keys: string[], label: string][] = [
    [['↑', '↓'], t('palette.footer.move')],
    [['Enter'], t('palette.footer.open')],
    [['Esc'], t('palette.footer.close')],
  ]
  return (
    <div
      aria-hidden
      className="flex items-center gap-4 border-t px-4 py-2.5 text-xs text-muted-foreground"
    >
      {hints.map(([keys, label]) => (
        <span key={label} className="inline-flex items-center gap-1.5">
          {keys.map((key) => (
            <Kbd key={key}>{keyLabel(key)}</Kbd>
          ))}
          {label}
        </span>
      ))}
    </div>
  )
}
