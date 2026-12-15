import { useId, useMemo, useRef, useState } from 'react'
import { Link, usePage } from '@inertiajs/react'
import { motion } from 'motion/react'
import { keywordsFor } from '~/components/command/palette_logic'
import { Icon } from '~/components/icon'
import { IconBox } from '~/components/patterns/icon_box'
import { Button } from '~/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '~/components/ui/dialog'
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from '~/components/ui/drawer'
import { Input } from '~/components/ui/input'
import { Tooltip, TooltipContent, TooltipTrigger } from '~/components/ui/tooltip'
import {
  closeAllServices,
  setAllServicesOpen,
  takeAllServicesReturn,
  useAllServicesOpen,
} from '~/lib/all_services_ui'
import { useT } from '~/lib/i18n'
import { useIsDesktop } from '~/lib/media'
import { spring } from '~/lib/motion'
import {
  canPinMore,
  MAX_FAVORITES,
  serviceGroups,
  servicesMatching,
  type NavItem,
} from '~/lib/navigation'
import { filterOptions } from '~/lib/option_filter'
import { cn } from '~/lib/utils'
import { useConsoleFavorites } from './console_favorites'

/**
 * "Semua layanan" (D-565): every service the person may open, by group,
 * with a search over the names, the one-line descriptions and the
 * palette keywords, and a star to pin each one to Favorit. A wide panel
 * from 640 px, a full-height sheet on phones; the search field has the
 * focus when it opens, Esc closes it, a link closes it on the way out.
 */
export function AllServicesPanel({ items }: { items: NavItem[] }) {
  const t = useT()
  const open = useAllServicesOpen()
  const desktop = useIsDesktop()
  const searchRef = useRef<HTMLInputElement>(null)
  // A link leads to another page: its content gets the focus.
  const close = () => closeAllServices(document.getElementById('isi'))
  // Opened from code, so Radix and Vaul have no trigger to return to.
  const returnFocus = (event: Event) => {
    event.preventDefault()
    takeAllServicesReturn()?.focus()
  }
  const title = t('nav.all_services.title')
  const description = t('nav.all_services.description')

  if (!desktop) {
    return (
      <Drawer open={open} onOpenChange={setAllServicesOpen} repositionInputs={false}>
        <DrawerContent
          data-testid="all-services"
          onOpenAutoFocus={(event) => {
            event.preventDefault()
            searchRef.current?.focus()
          }}
          onCloseAutoFocus={returnFocus}
          className="h-[calc(100dvh-1rem)] data-[vaul-drawer-direction=bottom]:max-h-[calc(100dvh-1rem)]"
        >
          <DrawerTitle>{title}</DrawerTitle>
          <DrawerDescription className="mt-1 mb-3">{description}</DrawerDescription>
          <ServicesBody items={items} searchRef={searchRef} onNavigate={close} />
        </DrawerContent>
      </Drawer>
    )
  }

  return (
    <Dialog open={open} onOpenChange={setAllServicesOpen}>
      <DialogContent
        data-testid="all-services"
        closeLabel={t('common.actions.close')}
        onOpenAutoFocus={(event) => {
          event.preventDefault()
          searchRef.current?.focus()
        }}
        onCloseAutoFocus={returnFocus}
        className="top-[6dvh] max-h-[88dvh] max-w-5xl translate-y-0 gap-5 shadow-2xl"
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2.5">
            <IconBox icon="grid" size="sm" tone="primary" />
            {title}
          </DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <ServicesBody items={items} searchRef={searchRef} onNavigate={close} desktop />
      </DialogContent>
    </Dialog>
  )
}

/** Mounted while the panel is open, so each opening starts with an empty search. */
function ServicesBody({
  items,
  searchRef,
  onNavigate,
  desktop = false,
}: {
  items: NavItem[]
  searchRef: React.RefObject<HTMLInputElement | null>
  onNavigate: () => void
  desktop?: boolean
}) {
  const t = useT()
  const { messages } = usePage().props
  const { keys, failed, toggle } = useConsoleFavorites()
  const [query, setQuery] = useState('')
  const fieldId = useId()

  const describe = (item: NavItem) => {
    const key = `nav.console.descriptions.${item.key}`
    return messages[key] === undefined ? null : t(key)
  }
  const groups = useMemo(
    () =>
      serviceGroups(
        servicesMatching(items, query, filterOptions, (item) => ({
          label: t(item.label),
          keywords: [
            describe(item) ?? '',
            item.section ? t(item.section) : '',
            ...keywordsFor(messages, 'admin', item.key),
          ],
        }))
      ),
    // `t` and `describe` read `messages` only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items, query, messages]
  )
  const full = !canPinMore(keys)

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor={fieldId} className="text-sm font-semibold">
          {t('nav.all_services.search_label')}
        </label>
        <div className="relative">
          <Icon
            name="search"
            size={18}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            id={fieldId}
            ref={searchRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('nav.all_services.search_placeholder')}
            autoComplete="off"
            enterKeyHint="search"
            className="pl-10"
          />
        </div>
      </div>
      {/* Always in the page, only the text changes, so screen readers announce it. */}
      <p role="status" className="text-sm text-muted-foreground empty:sr-only">
        {failed
          ? t('nav.favorites.save_failed_note')
          : full
            ? t('nav.all_services.full_note', { count: MAX_FAVORITES })
            : ''}
      </p>

      <div
        className={cn('-mx-1 min-h-0 flex-1 overflow-y-auto px-1 pb-1', desktop && '-mr-3 pr-3')}
      >
        {groups.length === 0 ? (
          <div className="flex flex-col items-start gap-3 py-6 sm:items-center sm:text-center">
            <p className="text-sm text-muted-foreground">
              {t('nav.all_services.empty_note', { query: query.trim() })}
            </p>
            <Button
              variant="outline"
              onClick={() => {
                setQuery('')
                searchRef.current?.focus()
              }}
            >
              {t('nav.all_services.clear')}
            </Button>
          </div>
        ) : (
          <div className="gap-6 sm:columns-2 lg:columns-3" data-testid="all-services-groups">
            {groups.map((group) => (
              <motion.section
                key={group.section}
                layout="position"
                transition={spring.snappy}
                aria-labelledby={`${fieldId}-${group.section}`}
                className="mb-6 break-inside-avoid"
              >
                <h3
                  id={`${fieldId}-${group.section}`}
                  className="mb-2 px-2 text-xs font-semibold tracking-[0.06em] text-muted-foreground uppercase"
                >
                  {t(group.section)}
                </h3>
                <ul className="flex flex-col gap-0.5">
                  {group.items.map((item) => (
                    <ServiceRow
                      key={item.key}
                      item={item}
                      description={describe(item)}
                      pinned={keys.includes(item.key)}
                      pinDisabled={full && !keys.includes(item.key)}
                      onToggle={() => toggle(item.key)}
                      onNavigate={onNavigate}
                    />
                  ))}
                </ul>
              </motion.section>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function ServiceRow({
  item,
  description,
  pinned,
  pinDisabled,
  onToggle,
  onNavigate,
}: {
  item: NavItem
  description: string | null
  pinned: boolean
  pinDisabled: boolean
  onToggle: () => void
  onNavigate: () => void
}) {
  const t = useT()
  const name = t(item.label)
  const hint = pinned ? t('nav.all_services.unpin') : t('nav.all_services.pin')
  return (
    <li className="group/service flex items-start gap-1 rounded-xl transition-colors duration-(--duration-fast) ease-standard hover:bg-muted/70">
      <Link
        href={item.href}
        prefetch
        onClick={onNavigate}
        className="flex min-h-11 min-w-0 flex-1 items-start gap-3 rounded-xl p-2 outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <IconBox icon={item.icon} size="sm" tone="primary" />
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="text-sm leading-snug font-semibold">{name}</span>
          {description && (
            <span className="text-xs leading-relaxed text-muted-foreground">{description}</span>
          )}
        </span>
      </Link>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            onClick={onToggle}
            disabled={pinDisabled}
            aria-label={
              pinned
                ? t('nav.all_services.unpin_item', { name })
                : t('nav.all_services.pin_item', { name })
            }
            data-pinned={pinned || undefined}
            className={cn(
              'mt-0.5 inline-flex size-11 shrink-0 items-center justify-center rounded-lg outline-none',
              'transition-[color,transform] duration-(--duration-fast) ease-standard focus-visible:ring-2 focus-visible:ring-ring active:scale-90 motion-reduce:active:scale-100',
              'disabled:cursor-not-allowed disabled:opacity-50',
              pinned ? 'text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            <Icon name="star" active={pinned} />
          </button>
        </TooltipTrigger>
        <TooltipContent>{hint}</TooltipContent>
      </Tooltip>
    </li>
  )
}
