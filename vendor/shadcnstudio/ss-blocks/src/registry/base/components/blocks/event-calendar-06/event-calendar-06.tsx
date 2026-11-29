'use client'

// React Imports
import { useEffect, useId, useMemo, useRef, useState } from 'react'

// Third-party Imports
import {
  DndContext,
  DragOverlay,
  MouseSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent
} from '@dnd-kit/core'
import {
  addDays,
  addMonths,
  differenceInCalendarDays,
  endOfMonth,
  endOfWeek,
  format,
  startOfMonth,
  startOfWeek,
  subMonths
} from 'date-fns'
import { toast } from 'sonner'

// Hook Imports
import { useIsMobile } from '@/hooks/use-mobile'

// Asset Imports
import InstagramIcon from '@/assets/svg/instagram-icon'
import LinkedinIcon from '@/assets/svg/linkedin-icon'
import X from '@/assets/svg/x'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ButtonGroup } from '@/components/ui/button-group'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import AccountSidebar from '@/components/shadcn-studio/blocks/event-calendar-06/content/account-sidebar'
import CalendarGrid from '@/components/shadcn-studio/blocks/event-calendar-06/content/calendar-grid'
import FilterMenu from '@/components/shadcn-studio/blocks/event-calendar-06/content/filter-menu'
import PostDetailSheet from '@/components/shadcn-studio/blocks/event-calendar-06/content/post-detail-sheet'
import PostFormSheet from '@/components/shadcn-studio/blocks/event-calendar-06/content/post-form-sheet'

// Util Imports
import { cn } from '@/lib/utils'

export type CalendarView = 'week' | 'two-weeks' | 'month'

export type Platform = 'x' | 'linkedin' | 'instagram'

export type PostStatus = 'draft' | 'scheduled' | 'published'

export type PostLabel = 'engaging' | 'quick' | 'product' | 'thread'

export interface SocialAccount {
  id: string
  name: string
  handle: string
  avatar: string
  platforms: Platform[]
}

export interface PostMetrics {
  impressions: number
  likes: number
  comments: number
  reposts: number
}

export interface Post {
  id: string
  accountId: string
  content: string
  platforms: Platform[]
  status: PostStatus
  startMinutes: number
  label?: PostLabel
  metrics?: PostMetrics

  /** Day this post belongs to, relative to the day the calendar was first loaded. */
  dayOffset: number
}

export type PostDraft = Omit<Post, 'dayOffset'>

export const PLATFORM_LABELS: Record<Platform, string> = {
  x: 'X',
  linkedin: 'LinkedIn',
  instagram: 'Instagram'
}

export const ALL_PLATFORMS = Object.keys(PLATFORM_LABELS) as Platform[]

export const STATUS_LABELS: Record<PostStatus, string> = {
  scheduled: 'Scheduled',
  published: 'Published',
  draft: 'Draft'
}

export const ALL_STATUSES = Object.keys(STATUS_LABELS) as PostStatus[]

export const STATUS_DOT_CLASSES: Record<PostStatus, string> = {
  scheduled: 'bg-violet-600 dark:bg-violet-400',
  published: 'bg-green-600 dark:bg-green-400',
  draft: 'bg-muted-foreground'
}

export const LABELS: Record<PostLabel, string> = {
  engaging: 'Engaging post',
  quick: 'Quick tweet',
  product: 'Product teaser',
  thread: 'Thread'
}

export const ALL_LABELS = Object.keys(LABELS) as PostLabel[]

export const LABEL_CLASSES: Record<PostLabel, string> = {
  engaging: 'bg-sky-600/15 text-sky-600 dark:bg-sky-400/15 dark:text-sky-400',
  quick: 'bg-amber-600/15 text-amber-600 dark:bg-amber-400/15 dark:text-amber-400',
  product: 'bg-pink-600/15 text-pink-600 dark:bg-pink-400/15 dark:text-pink-400',
  thread: 'bg-teal-600/15 text-teal-600 dark:bg-teal-400/15 dark:text-teal-400'
}

const VIEW_OPTIONS: { value: CalendarView; label: string }[] = [
  { value: 'week', label: 'Week' },
  { value: 'two-weeks', label: '2 Weeks' },
  { value: 'month', label: 'Month' }
]

export const X_CHARACTER_LIMIT = 280

export function getStatusClasses(status: PostStatus): string {
  switch (status) {
    case 'published':
      return 'bg-green-600/5 text-foreground/70 border-green-600/20 dark:bg-green-400/5 dark:border-green-400/20'
    case 'draft':
      return 'bg-muted/30 text-foreground/80 border-dashed border-border'
    case 'scheduled':
    default:
      return 'bg-violet-600/8 text-foreground border-violet-600/25 dark:bg-violet-400/8 dark:border-violet-400/25'
  }
}

export function formatMinutesLabel(minutes: number): string {
  const safeMinutes = Number.isFinite(minutes) ? minutes : 0
  const date = new Date(2000, 0, 1, Math.floor(safeMinutes / 60), safeMinutes % 60)

  return format(date, 'h:mm a')
}

export function getPostDate(post: Pick<Post, 'dayOffset' | 'startMinutes'>, anchorDate: Date): Date {
  const day = addDays(anchorDate, post.dayOffset)

  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, post.startMinutes)
}

export function getEffectiveStatus(post: Post, anchorDate: Date, now: Date | null): PostStatus {
  if (post.status === 'scheduled' && now && getPostDate(post, anchorDate) <= now) return 'published'

  return post.status
}

export function getVisibleDays(currentDate: Date, view: CalendarView): Date[] {
  const weekOptions = { weekStartsOn: 1 } as const

  if (view === 'month') {
    const start = startOfWeek(startOfMonth(currentDate), weekOptions)
    const end = endOfWeek(endOfMonth(currentDate), weekOptions)

    return Array.from({ length: differenceInCalendarDays(end, start) + 1 }, (_, index) => addDays(start, index))
  }

  const start = startOfWeek(currentDate, weekOptions)
  const length = view === 'two-weeks' ? 14 : 7

  return Array.from({ length }, (_, index) => addDays(start, index))
}

interface PlatformIconProps {
  platform: Platform
  className?: string
}

export const PlatformIcon = ({ platform, className }: PlatformIconProps) => {
  switch (platform) {
    case 'x':
      return <X aria-hidden='true' className={cn('size-3', className)} />
    case 'linkedin':
      return <LinkedinIcon className={cn('size-3', className)} />
    case 'instagram':
    default:
      return <InstagramIcon className={cn('size-3', className)} />
  }
}

export interface EventCalendar06Props {
  accounts: SocialAccount[]
  posts: Post[]
  className?: string
}

const EventCalendar06 = ({ accounts: initialAccounts, posts: initialPosts, className }: EventCalendar06Props) => {
  const anchorDateRef = useRef(new Date())
  const isMobile = useIsMobile()
  const dndContextId = useId()
  const [currentDate, setCurrentDate] = useState(() => new Date())
  const [view, setView] = useState<CalendarView>('two-weeks')
  const [accounts, setAccounts] = useState<SocialAccount[]>(initialAccounts)
  const [posts, setPosts] = useState<Post[]>(initialPosts)
  const [now, setNow] = useState<Date | null>(null)
  const [timeZone, setTimeZone] = useState<string | null>(null)

  const [selectedAccountIds, setSelectedAccountIds] = useState<Set<string>>(
    () => new Set(accounts.map(account => account.id))
  )

  const [selectedStatuses, setSelectedStatuses] = useState<Set<PostStatus>>(() => new Set(ALL_STATUSES))
  const [selectedPlatforms, setSelectedPlatforms] = useState<Set<Platform>>(() => new Set(ALL_PLATFORMS))
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const [selectedPost, setSelectedPost] = useState<Post | null>(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [formPost, setFormPost] = useState<Post | null>(null)
  const [formPrefill, setFormPrefill] = useState<{ date?: Date; accountId?: string }>({})
  const [activePost, setActivePost] = useState<Post | null>(null)

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 6 } }),
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  )

  useEffect(() => {
    setNow(new Date())
    setTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone)

    const interval = window.setInterval(() => setNow(new Date()), 60_000)

    return () => window.clearInterval(interval)
  }, [])

  const days = useMemo(() => getVisibleDays(currentDate, view), [currentDate, view])

  const visiblePosts = useMemo(
    () =>
      posts.filter(
        post =>
          selectedAccountIds.has(post.accountId) &&
          selectedStatuses.has(getEffectiveStatus(post, anchorDateRef.current, now)) &&
          post.platforms.some(platform => selectedPlatforms.has(platform))
      ),
    [posts, selectedAccountIds, selectedStatuses, selectedPlatforms, now]
  )

  const postCountByAccount = useMemo(() => {
    const firstOffset = differenceInCalendarDays(days[0], anchorDateRef.current)
    const lastOffset = differenceInCalendarDays(days[days.length - 1], anchorDateRef.current)
    const counts = new Map<string, number>()

    posts.forEach(post => {
      if (post.dayOffset < firstOffset || post.dayOffset > lastOffset) return

      counts.set(post.accountId, (counts.get(post.accountId) ?? 0) + 1)
    })

    return counts
  }, [posts, days])

  const goToToday = () => setCurrentDate(new Date())

  const goToPrevious = () =>
    setCurrentDate(current => {
      if (view === 'month') return subMonths(current, 1)

      return addDays(current, view === 'two-weeks' ? -14 : -7)
    })

  const goToNext = () =>
    setCurrentDate(current => {
      if (view === 'month') return addMonths(current, 1)

      return addDays(current, view === 'two-weeks' ? 14 : 7)
    })

  const toggleInSet = <T,>(setter: (updater: (current: Set<T>) => Set<T>) => void, value: T) => {
    setter(current => {
      const next = new Set(current)

      if (next.has(value)) next.delete(value)
      else next.add(value)

      return next
    })
  }

  const openDetail = (post: Post) => {
    setSelectedPost(post)
    setIsDetailOpen(true)
  }

  const closeDetail = () => {
    setIsDetailOpen(false)
    setSelectedPost(null)
  }

  const openCreateForm = (prefill?: { date?: Date; accountId?: string }) => {
    setFormPost(null)
    setFormPrefill(prefill ?? {})
    setIsFormOpen(true)
  }

  const openEditForm = (post: Post) => {
    setIsDetailOpen(false)
    setFormPost(post)
    setIsFormOpen(true)
  }

  const closeForm = () => {
    setIsFormOpen(false)
    setFormPost(null)
    setFormPrefill({})
  }

  const handleFormSave = (draft: PostDraft, date: Date) => {
    const dayOffset = differenceInCalendarDays(date, anchorDateRef.current)

    if (draft.id) {
      setPosts(current => current.map(item => (item.id === draft.id ? { ...item, ...draft, dayOffset } : item)))
      toast.success('Post updated')
    } else {
      setPosts(current => [...current, { ...draft, id: Math.random().toString(36).slice(2, 10), dayOffset }])
      toast.success(draft.status === 'draft' ? 'Draft saved' : 'Post scheduled')
    }

    closeForm()
  }

  const handleAddAccount = (account: SocialAccount) => {
    setAccounts(current => [...current, account])
    setSelectedAccountIds(current => new Set(current).add(account.id))
    toast.success(`${account.name} added`)
  }

  const handleUpdateAccount = (account: SocialAccount) => {
    setAccounts(current => current.map(item => (item.id === account.id ? account : item)))
    toast.success(`${account.name} updated`)
  }

  const handleDeleteAccount = (id: string) => {
    const removed = accounts.find(item => item.id === id)

    setAccounts(current => current.filter(item => item.id !== id))
    setSelectedAccountIds(current => {
      const next = new Set(current)

      next.delete(id)

      return next
    })
    setPosts(current => current.filter(item => item.accountId !== id))
    closeDetail()
    closeForm()
    if (removed) toast.success(`${removed.name} deleted`)
  }

  const handleDelete = (id: string) => {
    setPosts(current => current.filter(item => item.id !== id))
    closeDetail()
    closeForm()
    toast.success('Post deleted')
  }

  const handleDuplicate = (post: Post) => {
    setPosts(current => [
      ...current,
      { ...post, id: Math.random().toString(36).slice(2, 10), status: 'draft', metrics: undefined }
    ])
    closeDetail()
    toast.success('Post duplicated as a draft')
  }

  const handleDragStart = (event: DragStartEvent) => {
    const dragged = event.active.data.current?.post as Post | undefined

    if (dragged) setActivePost(dragged)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const dragged = event.active.data.current?.post as Post | undefined

    setActivePost(null)

    if (!dragged || !event.over) return

    const targetOffset = Number(event.over.data.current?.dayOffset)

    if (!Number.isFinite(targetOffset) || targetOffset === dragged.dayOffset) return

    const nextDate = getPostDate({ dayOffset: targetOffset, startMinutes: dragged.startMinutes }, anchorDateRef.current)

    if (dragged.status === 'scheduled' && now && nextDate <= now) {
      toast.error("Can't reschedule a post to a time that has already passed")

      return
    }

    setPosts(current => current.map(item => (item.id === dragged.id ? { ...item, dayOffset: targetOffset } : item)))
    toast.success(`Moved to ${format(nextDate, 'EEE, MMM d')} at ${formatMinutesLabel(dragged.startMinutes)}`)
  }

  const dateLabel = view === 'month' ? format(currentDate, 'MMMM yyyy') : `Week of ${format(days[0], 'MMMM d')}`

  const sidebar = (
    <AccountSidebar
      accounts={accounts}
      selectedIds={selectedAccountIds}
      postCounts={postCountByAccount}
      onToggle={id => toggleInSet(setSelectedAccountIds, id)}
      onSelectAll={() => setSelectedAccountIds(new Set(accounts.map(account => account.id)))}
      onClear={() => setSelectedAccountIds(new Set())}
      onAddAccount={handleAddAccount}
      onUpdateAccount={handleUpdateAccount}
      onDeleteAccount={handleDeleteAccount}
    />
  )

  return (
    <section className='p-3'>
      <div className={cn('bg-card flex h-[calc(100dvh-2rem)] min-h-225 overflow-hidden rounded-xl border', className)}>
        {!isMobile && isSidebarOpen && <div className='flex w-72 shrink-0 flex-col border-r'>{sidebar}</div>}

        <div className='flex min-w-0 flex-1 flex-col'>
          <div className='flex h-14 shrink-0 items-center justify-between gap-2 overflow-x-auto border-b px-3'>
            <div className='flex shrink-0 items-center gap-2'>
              <Button
                variant='ghost'
                size='icon-sm'
                onClick={() => setIsSidebarOpen(open => !open)}
                aria-label='Toggle accounts sidebar'
              >
                <IconPlaceholder
                  lucide='PanelLeftIcon'
                  tabler='IconLayoutSidebar'
                  hugeicons='SidebarLeftIcon'
                  phosphor='SidebarSimpleIcon'
                  remixicon='RiLayoutLeftLine'
                  className='size-4'
                />
              </Button>
              <h2 className='text-sm font-semibold sm:text-base'>{dateLabel}</h2>
              {timeZone && (
                <Badge variant='outline' className='hidden gap-1 lg:inline-flex'>
                  <IconPlaceholder
                    lucide='GlobeIcon'
                    tabler='IconWorld'
                    hugeicons='Globe02Icon'
                    phosphor='GlobeIcon'
                    remixicon='RiGlobalLine'
                    className='size-3'
                  />
                  {timeZone.split('/').pop()?.replaceAll('_', ' ')}
                </Badge>
              )}
            </div>

            <div className='flex shrink-0 items-center gap-2'>
              <FilterMenu
                label='Status'
                icon={
                  <IconPlaceholder
                    lucide='FilterIcon'
                    tabler='IconFilter'
                    hugeicons='FilterIcon'
                    phosphor='FunnelIcon'
                    remixicon='RiFilterLine'
                    className='size-4'
                  />
                }
                options={ALL_STATUSES.map(status => ({
                  value: status,
                  label: STATUS_LABELS[status],
                  indicator: <span className={cn('size-2 shrink-0 rounded-full', STATUS_DOT_CLASSES[status])} />
                }))}
                selected={selectedStatuses}
                onToggle={value => toggleInSet(setSelectedStatuses, value)}
                onSelectAll={() => setSelectedStatuses(new Set(ALL_STATUSES))}
                onClear={() => setSelectedStatuses(new Set())}
              />

              <FilterMenu
                label='Platform'
                icon={
                  <IconPlaceholder
                    lucide='Share2Icon'
                    tabler='IconShare'
                    hugeicons='Share08Icon'
                    phosphor='ShareNetworkIcon'
                    remixicon='RiShareLine'
                    className='size-4'
                  />
                }
                options={ALL_PLATFORMS.map(platform => ({
                  value: platform,
                  label: PLATFORM_LABELS[platform],
                  indicator: <PlatformIcon platform={platform} className='size-3.5' />
                }))}
                selected={selectedPlatforms}
                onToggle={value => toggleInSet(setSelectedPlatforms, value)}
                onSelectAll={() => setSelectedPlatforms(new Set(ALL_PLATFORMS))}
                onClear={() => setSelectedPlatforms(new Set())}
              />

              <ButtonGroup>
                {VIEW_OPTIONS.map(option => (
                  <Button
                    key={option.value}
                    variant='outline'
                    size='sm'
                    aria-pressed={view === option.value}
                    className={cn(
                      view === option.value &&
                        'bg-primary text-primary-foreground border-primary hover:bg-primary/90 hover:text-primary-foreground dark:bg-primary dark:border-primary dark:hover:bg-primary/90'
                    )}
                    onClick={() => setView(option.value)}
                  >
                    {option.label}
                  </Button>
                ))}
              </ButtonGroup>

              <ButtonGroup>
                <Button variant='outline' size='icon-sm' onClick={goToPrevious} aria-label='Previous'>
                  <IconPlaceholder
                    lucide='ChevronLeftIcon'
                    tabler='IconChevronLeft'
                    hugeicons='ArrowLeft01Icon'
                    phosphor='CaretLeftIcon'
                    remixicon='RiArrowLeftSLine'
                  />
                </Button>
                <Button variant='outline' size='sm' onClick={goToToday}>
                  Today
                </Button>
                <Button variant='outline' size='icon-sm' onClick={goToNext} aria-label='Next'>
                  <IconPlaceholder
                    lucide='ChevronRightIcon'
                    tabler='IconChevronRight'
                    hugeicons='ArrowRight01Icon'
                    phosphor='CaretRightIcon'
                    remixicon='RiArrowRightSLine'
                  />
                </Button>
              </ButtonGroup>

              <Button size='sm' onClick={() => openCreateForm()}>
                <IconPlaceholder
                  lucide='PlusIcon'
                  tabler='IconPlus'
                  hugeicons='PlusSignIcon'
                  phosphor='PlusIcon'
                  remixicon='RiAddLine'
                />
                <span>New Post</span>
              </Button>
            </div>
          </div>

          <DndContext id={dndContextId} sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
            <CalendarGrid
              days={days}
              view={view}
              currentDate={currentDate}
              anchorDate={anchorDateRef.current}
              now={now}
              accounts={accounts}
              posts={visiblePosts}
              onSelect={openDetail}
              onCreate={date => openCreateForm({ date })}
            />

            <DragOverlay dropAnimation={null}>
              {activePost && (
                <div
                  className={cn(
                    'w-44 rounded-md border px-2 py-1.5 text-left shadow-lg',
                    getStatusClasses(activePost.status)
                  )}
                >
                  <span className='text-muted-foreground block font-mono text-xs uppercase'>
                    {formatMinutesLabel(activePost.startMinutes)}
                  </span>
                  <span className='line-clamp-2 text-xs'>{activePost.content}</span>
                </div>
              )}
            </DragOverlay>
          </DndContext>
        </div>
      </div>

      {isMobile && (
        <Sheet open={isSidebarOpen} onOpenChange={setIsSidebarOpen}>
          <SheetContent side='left' className='flex flex-col gap-0 p-0 sm:max-w-72' showCloseButton={false}>
            <SheetHeader className='sr-only'>
              <SheetTitle>Accounts</SheetTitle>
              <SheetDescription>Choose which accounts appear on the calendar</SheetDescription>
            </SheetHeader>
            {sidebar}
          </SheetContent>
        </Sheet>
      )}

      <PostDetailSheet
        post={selectedPost}
        accounts={accounts}
        anchorDate={anchorDateRef.current}
        now={now}
        isOpen={isDetailOpen}
        onClose={closeDetail}
        onEdit={openEditForm}
        onDuplicate={handleDuplicate}
        onDelete={handleDelete}
      />

      <PostFormSheet
        post={formPost}
        accounts={accounts}
        isOpen={isFormOpen}
        currentDate={currentDate}
        anchorDate={anchorDateRef.current}
        now={now}
        defaultDate={formPrefill.date}
        defaultAccountId={formPrefill.accountId}
        onClose={closeForm}
        onSave={handleFormSave}
        onDelete={handleDelete}
      />
    </section>
  )
}

export default EventCalendar06
