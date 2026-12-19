import { useCallback, useEffect, useLayoutEffect, useRef, type RefObject } from 'react'
import { Link } from '@inertiajs/react'
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
} from '@dnd-kit/core'
import { restrictToParentElement, restrictToVerticalAxis } from '@dnd-kit/modifiers'
import {
  SortableContext,
  defaultAnimateLayoutChanges,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { toast } from 'sonner'
import { motion } from 'motion/react'
import { Icon } from '~/components/icon'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '~/components/ui/dropdown_menu'
import { Hint, Tooltip, TooltipContent, TooltipTrigger } from '~/components/ui/tooltip'
import { openAllServices, useAllServicesOpen } from '~/lib/all_services_ui'
import { useT } from '~/lib/i18n'
import { SIDEBAR_QUERY, useMediaQuery } from '~/lib/media'
import { duration, ease, spring } from '~/lib/motion'
import { useReducedMotionPreference } from '~/lib/motion_preference'
import { isActive, type NavItem } from '~/lib/navigation'
import { cn } from '~/lib/utils'
import { useConsoleFavorites } from './console_favorites'

/**
 * The console's parts of the sidebar list (D-565, D-569): the "Semua
 * layanan" button at the top and the Favorit group under Ringkasan and
 * Persetujuan. Both sit inside the dark `.sidebar-console` and use only
 * `sidebar-*` tokens.
 */

/** One toast per failure, never a stack of the same message. */
const FAILED_TOAST = 'console-favorites-failed'

const rowClass =
  'relative flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-semibold outline-none transition-colors duration-(--duration-fast) ease-standard focus-visible:ring-2 focus-visible:ring-sidebar-ring'

/** "Semua layanan": a full row, or the icon alone with a tooltip in the rail. */
export function AllServicesButton({
  collapsed = false,
  onOpen,
}: {
  collapsed?: boolean
  /**
   * Runs before the panel opens (the phone menu closes itself first) and
   * may name the control that gets the focus back when it closes.
   */
  onOpen?: () => HTMLElement | null | void
}) {
  const t = useT()
  const label = t('nav.all_services.open')
  const button = (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-label={collapsed ? label : undefined}
      data-testid="all-services-trigger"
      onClick={(event) => {
        const returnTo = onOpen?.()
        openAllServices(returnTo ?? event.currentTarget)
      }}
      className={cn(
        rowClass,
        'mb-3 border border-sidebar-border bg-sidebar-accent/40 text-sidebar-foreground hover:bg-sidebar-accent/70',
        collapsed && 'justify-center px-0'
      )}
    >
      <Icon name="grid" />
      {!collapsed && <span className="min-w-0 truncate">{label}</span>}
    </button>
  )
  if (!collapsed) return button
  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  )
}

/**
 * The Favorit group: the pinned services in the person's order, each
 * with a menu "Naikkan", "Turunkan", "Lepas dari favorit" (the keyboard
 * and touch path for the order). In the expanded sidebar (`sortable`)
 * the rows are also dragged by a handle that shows on hover, focus and
 * touch screens (D-587, RS-84); the icon rail and the phone sheet keep
 * the menu only (no room for a handle in the rail, and a drag in the
 * sheet would fight its swipe to close). Empty, it says where pinning
 * happens; in the rail it shows only the icons, and nothing while
 * empty. A failed save is said here, under the heading.
 */
export function FavoritesGroup({
  items,
  url,
  collapsed = false,
  sortable = false,
  onNavigate,
}: {
  /** The pinned items the person may open, in order (`favoriteItems`). */
  items: NavItem[]
  url: string
  collapsed?: boolean
  /** Drag and drop as well as the menu; only where the rows are wide enough. */
  sortable?: boolean
  onNavigate?: () => void
}) {
  const t = useT()
  const { failed } = useConsoleFavorites()
  const panelOpen = useAllServicesOpen()
  /** Below `lg` this sidebar is in the page but hidden; the phone menu speaks there. */
  const sidebarShown = useMediaQuery(SIDEBAR_QUERY)
  /** The current failure was already said (toast or the open panel). */
  const failureShown = useRef(false)
  /**
   * The rail has no room for the note: a failed save shows as a toast
   * there, unless "Semua layanan" is open and says it itself; closing
   * the panel later does not say it again.
   */
  useEffect(() => {
    if (!failed) {
      failureShown.current = false
      return
    }
    if (failureShown.current || !collapsed || !sidebarShown) return
    failureShown.current = true
    if (!panelOpen) toast.error(t('nav.favorites.save_failed_note'), { id: FAILED_TOAST })
    // `t` reads the page's messages only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [failed, collapsed, sidebarShown, panelOpen])
  if (collapsed && items.length === 0) return null
  const heading = t('nav.sections.console_favorites')
  const rowProps = { items, url, collapsed, onNavigate }

  return (
    <div className="flex flex-col gap-0.5" data-testid="favorites-group">
      {collapsed ? (
        <div aria-hidden className="mx-3 mb-2 h-px bg-sidebar-border" />
      ) : (
        <p className="flex items-center gap-1.5 px-3 pt-1 pb-1.5 text-xs font-semibold tracking-[0.06em] text-sidebar-foreground/70 uppercase">
          <Icon name="star" size={14} active />
          {heading}
        </p>
      )}
      {/* Always in the page, only the text changes, so screen readers announce it. */}
      {!collapsed && (
        <p role="status" className="px-3 pb-1.5 text-xs text-sidebar-foreground empty:sr-only">
          {failed ? t('nav.favorites.save_failed_note') : ''}
        </p>
      )}
      {items.length === 0 ? (
        <p className="px-3 pb-1 text-xs leading-relaxed text-sidebar-foreground/70">
          {t('nav.favorites.empty_note')}
        </p>
      ) : sortable && !collapsed ? (
        <SortableFavorites {...rowProps} label={heading} />
      ) : (
        <ul aria-label={heading} className="flex flex-col gap-0.5">
          {items.map((item, index) => (
            <motion.li
              key={item.key}
              layout="position"
              transition={spring.snappy}
              className="group/fav relative"
            >
              <FavoriteRow {...rowProps} item={item} index={index} />
            </motion.li>
          ))}
        </ul>
      )}
    </div>
  )
}

type RowProps = {
  items: NavItem[]
  url: string
  collapsed: boolean
  onNavigate?: () => void
}

/** The list in the expanded sidebar: dnd-kit sortable, vertical, kept inside the list. */
function SortableFavorites({ label, ...rowProps }: RowProps & { label: string }) {
  const t = useT()
  const { place } = useConsoleFavorites()
  const { items } = rowProps
  const keys = items.map((item) => item.key)
  const byKey = new Map(items.map((item) => [item.key, item]))
  const name = (id: string | number) => {
    const item = byKey.get(String(id))
    return item ? t(item.label) : String(id)
  }
  const position = (id: string | number) => keys.indexOf(String(id)) + 1

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const announcements: Announcements = {
    onDragStart: ({ active }) => t('console.favorites.dnd_picked', { name: name(active.id) }),
    onDragOver: ({ active, over }) =>
      over
        ? t('console.favorites.dnd_over', {
            name: name(active.id),
            position: position(over.id),
            total: keys.length,
          })
        : undefined,
    onDragEnd: ({ active, over }) =>
      t('console.favorites.dnd_dropped', {
        name: name(active.id),
        position: position(over?.id ?? active.id),
        total: keys.length,
      }),
    onDragCancel: ({ active }) => t('console.favorites.dnd_cancelled', { name: name(active.id) }),
  }

  /**
   * Set when a drop reorders the list. By then the other rows already
   * stand in their new places (dnd-kit moved them during the drag), and
   * the dropped row snaps the rest of the way from where it was let go
   * (dnd-kit 10 has no slide on the drop render); a slide from the old
   * slot would replay the move, so the rows skip it on that one render.
   */
  const dropped = useRef(false)
  // Child layout effects run first, so the flag is cleared after the rows read it.
  useLayoutEffect(() => {
    dropped.current = false
  })

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    dropped.current = true
    place(String(active.id), String(over.id))
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[restrictToVerticalAxis, restrictToParentElement]}
      onDragEnd={onDragEnd}
      accessibility={{
        announcements,
        screenReaderInstructions: { draggable: t('console.favorites.dnd_instructions') },
      }}
    >
      <SortableContext items={keys} strategy={verticalListSortingStrategy}>
        <ul aria-label={label} className="relative flex flex-col gap-0.5">
          {items.map((item, index) => (
            <SortableFavorite
              key={item.key}
              {...rowProps}
              item={item}
              index={index}
              dropped={dropped}
            />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  )
}

/**
 * One sortable row. While dragging, the dragged row follows the pointer
 * (direct manipulation) and the others make room with the motion
 * tokens; on the drop the dragged row snaps into its slot (no drop
 * animation). Every other change of place (Naikkan, Turunkan, a failed
 * save putting the list back, a pin added or removed) slides from where
 * the row was shown (FLIP), since dnd-kit measures rows only while
 * dragging. Under reduced motion rows jump to their place.
 */
function SortableFavorite({
  item,
  index,
  dropped,
  ...rowProps
}: RowProps & { item: NavItem; index: number; dropped: RefObject<boolean> }) {
  const t = useT()
  const reduced = useReducedMotionPreference()
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
    isSorting,
  } = useSortable({
    id: item.key,
    transition: reduced ? null : SORT_TRANSITION,
    animateLayoutChanges: (args) => !reduced && defaultAnimateLayoutChanges(args),
    attributes: { roleDescription: t('console.favorites.drag_role') },
  })
  const name = t(item.label)

  const row = useRef<HTMLLIElement | null>(null)
  const setRowRef = useCallback(
    (node: HTMLLIElement | null) => {
      row.current = node
      setNodeRef(node)
    },
    [setNodeRef]
  )
  /** The row's layout offset in the list (the `relative` ul) after the last render; transforms do not count. */
  const lastTop = useRef<number | null>(null)
  useLayoutEffect(() => {
    // dnd-kit moves the rows during a drag; the drop render measures again.
    if (isSorting) return
    const node = row.current
    const list = node?.parentElement
    // Hidden (the sidebar below `lg`): nothing to measure, so no slide from a fake place.
    if (!node || !list || node.offsetParent === null) {
      lastTop.current = null
      return
    }
    const top = node.offsetTop
    const before = lastTop.current
    lastTop.current = top
    if (before === null || before === top || reduced || dropped.current) return
    // Where the row is shown now, against its new layout: a slide still running (two quick
    // Naikkan, a rollback mid-slide) moves it, so the next slide starts there, not from a jump.
    const shift = node.getBoundingClientRect().top - list.getBoundingClientRect().top - top
    const from = before + shift - top
    for (const running of node.getAnimations()) if (running.id === SLIDE_ID) running.cancel()
    if (Math.abs(from) < 1) return
    node.animate([{ transform: `translateY(${from}px)` }, { transform: 'none' }], {
      id: SLIDE_ID,
      duration: SORT_TRANSITION.duration,
      easing: SORT_TRANSITION.easing,
    })
  })

  return (
    <li
      ref={setRowRef}
      style={{ transform: CSS.Translate.toString(transform), transition: transition ?? undefined }}
      className={cn(
        'group/fav relative rounded-lg',
        isDragging && 'z-10 bg-sidebar shadow-lg ring-1 ring-sidebar-ring'
      )}
    >
      <FavoriteRow {...rowProps} item={item} index={index} handleSpace />
      <Hint label={t('console.favorites.drag_hint')} side="right">
        <button
          type="button"
          ref={setActivatorNodeRef}
          aria-label={t('console.favorites.drag', { name })}
          data-testid="favorite-drag-handle"
          {...attributes}
          {...listeners}
          className={cn(
            'absolute top-0 right-11 inline-flex h-11 w-8 any-pointer-coarse:w-11 cursor-grab touch-none items-center justify-center rounded-lg text-sidebar-foreground/70 opacity-0 outline-none hover:bg-sidebar-accent/60 hover:text-sidebar-foreground focus-visible:text-sidebar-foreground focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-sidebar-ring active:cursor-grabbing group-focus-within/fav:opacity-100 group-hover/fav:opacity-100 any-pointer-coarse:opacity-100',
            isDragging && 'opacity-100'
          )}
        >
          <Icon name="drag-handle" size={18} />
        </button>
      </Hint>
    </li>
  )
}

/** The FLIP slide of a row, so a newer slide can cancel it. */
const SLIDE_ID = 'favorite-slide'

/** `--duration-base` with `--ease-standard`, as dnd-kit wants it. */
const SORT_TRANSITION = {
  duration: duration.base * 1000,
  easing: `cubic-bezier(${ease.standard.join(', ')})`,
}

/** The link and its menu (the link alone with a tooltip in the rail). */
function FavoriteRow({
  item,
  index,
  items,
  url,
  collapsed,
  onNavigate,
  handleSpace = false,
}: RowProps & { item: NavItem; index: number; handleSpace?: boolean }) {
  const t = useT()
  const { move, toggle } = useConsoleFavorites()
  const active = isActive(item, url)
  const name = t(item.label)
  const link = (
    <Link
      href={item.href}
      prefetch
      onClick={onNavigate}
      aria-current={active ? 'page' : undefined}
      aria-label={collapsed ? name : undefined}
      className={cn(
        rowClass,
        collapsed && 'justify-center px-0',
        !collapsed && 'pr-11',
        // Room for the drag handle only while it shows (44 px on touch), so names stay whole at rest.
        !collapsed &&
          handleSpace &&
          'group-focus-within/fav:pr-19 group-hover/fav:pr-19 any-pointer-coarse:pr-22',
        active
          ? 'bg-sidebar-accent text-sidebar-accent-foreground'
          : 'text-sidebar-foreground hover:bg-sidebar-accent/60'
      )}
    >
      <Icon name={item.icon} active={active} />
      {!collapsed && <span className="min-w-0 truncate">{name}</span>}
    </Link>
  )
  if (collapsed) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>{link}</TooltipTrigger>
        <TooltipContent side="right">{name}</TooltipContent>
      </Tooltip>
    )
  }
  return (
    <>
      {link}
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={t('nav.favorites.menu', { name })}
          className="absolute top-0 right-0 inline-flex size-11 items-center justify-center rounded-lg text-sidebar-foreground/70 outline-none group-hover/fav:text-sidebar-foreground hover:bg-sidebar-accent/60 focus-visible:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring data-[state=open]:text-sidebar-foreground"
        >
          <Icon name="more" size={18} />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" side="right">
          <DropdownMenuItem disabled={index === 0} onSelect={() => move(item.key, -1)}>
            <Icon name="arrow-up" size={16} />
            {t('nav.favorites.move_up')}
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={index === items.length - 1}
            onSelect={() => move(item.key, 1)}
          >
            <Icon name="arrow-down" size={16} />
            {t('nav.favorites.move_down')}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => toggle(item.key)}>
            <Icon name="star" size={16} />
            {t('nav.favorites.unpin')}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  )
}

/**
 * Persetujuan in the top bar (admin-panel.md §2): an icon button with
 * the count of waiting usulan, so the number is in sight on phones too,
 * where the sidebar sits in the menu sheet.
 */
export function ApprovalsButton({
  href,
  count,
  countLabel,
}: {
  href: string
  /** "3", "99+", or null with nothing waiting. */
  count: string | null
  countLabel: string | null
}) {
  const t = useT()
  const name = t('nav.console.approvals')
  const label = countLabel ? `${name}, ${countLabel}` : name
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Link
          href={href}
          aria-label={label}
          data-testid="approvals-button"
          className="relative inline-flex size-11 items-center justify-center rounded-lg text-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Icon name="done" />
          {count && (
            <span
              aria-hidden
              className="absolute top-1 right-0.5 inline-flex min-w-4.5 items-center justify-center rounded-full bg-primary px-1 text-[10px] leading-4.5 font-bold text-primary-foreground tabular-nums"
            >
              {count}
            </span>
          )}
        </Link>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}
