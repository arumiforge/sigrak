'use client'

// Third-party Imports
import { useDroppable } from '@dnd-kit/core'
import { differenceInCalendarDays, format, isBefore, isSameDay, isSameMonth, startOfDay } from 'date-fns'

// Type Imports
import type {
  CalendarView,
  Post,
  SocialAccount
} from '@/components/shadcn-studio/blocks/event-calendar-06/event-calendar-06'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import PostCard from '@/components/shadcn-studio/blocks/event-calendar-06/content/post-card'

// Util Imports
import { cn } from '@/lib/utils'
import { getEffectiveStatus, getPostDate } from '@/components/shadcn-studio/blocks/event-calendar-06/event-calendar-06'

interface DayCellProps {
  day: Date
  view: CalendarView
  currentDate: Date
  anchorDate: Date
  now: Date | null
  accounts: SocialAccount[]
  posts: Post[]
  onSelect: (post: Post) => void
  onCreate: (date: Date) => void
}

const DayCell = ({ day, view, currentDate, anchorDate, now, accounts, posts, onSelect, onCreate }: DayCellProps) => {
  const dayOffset = differenceInCalendarDays(day, anchorDate)
  const { setNodeRef, isOver } = useDroppable({ id: `day-${dayOffset}`, data: { dayOffset } })

  const isToday = isSameDay(day, anchorDate)
  const isOutsideMonth = view === 'month' && !isSameMonth(day, currentDate)
  const isPast = isBefore(day, startOfDay(anchorDate))

  const dayPosts = posts.filter(post => post.dayOffset === dayOffset).sort((a, b) => a.startMinutes - b.startMinutes)
  const nowIndex = isToday && now ? dayPosts.findIndex(post => getPostDate(post, anchorDate) > now) : -1
  const nowPosition = isToday && now ? (nowIndex === -1 ? dayPosts.length : nowIndex) : -1

  const nowMarker = (
    <div key='now' className='relative flex items-center py-1' aria-label='Current time'>
      <span className='bg-primary h-px flex-1' />
      <span className='bg-primary text-primary-foreground mx-1 rounded-full px-1.5 text-[10px] leading-4 font-medium'>
        Now
      </span>
      <span className='bg-primary h-px flex-1' />
    </div>
  )

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'group flex flex-col gap-1.5 border-r border-b p-1.5 transition-colors nth-[7n]:border-r-0',
        view === 'week' ? 'min-h-120' : 'min-h-44',
        isOutsideMonth && 'bg-muted/30',
        isPast && !isOutsideMonth && 'bg-muted/10',
        isOver && 'bg-accent/60'
      )}
    >
      <div className='flex h-6 items-center justify-between px-1'>
        <span
          className={cn(
            'flex h-5 items-center text-xs font-medium',
            isToday
              ? 'bg-primary text-primary-foreground min-w-5 justify-center rounded-full px-1.5'
              : 'text-muted-foreground',
            isOutsideMonth && 'opacity-60'
          )}
        >
          {format(day, 'MMM d')}
        </span>
        <Button
          variant='ghost'
          size='icon-xs'
          className='opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100'
          onClick={() => onCreate(day)}
          aria-label={`Create post on ${format(day, 'MMMM d')}`}
        >
          <IconPlaceholder
            lucide='PlusIcon'
            tabler='IconPlus'
            hugeicons='PlusSignIcon'
            phosphor='PlusIcon'
            remixicon='RiAddLine'
            className='size-3.5'
          />
        </Button>
      </div>

      {dayPosts.map((post, index) => (
        <div key={post.id} className='flex flex-col gap-1.5'>
          {index === nowPosition && nowMarker}
          <PostCard
            post={post}
            account={accounts.find(account => account.id === post.accountId)}
            status={getEffectiveStatus(post, anchorDate, now)}
            date={day}
            onSelect={onSelect}
          />
        </div>
      ))}
      {nowPosition === dayPosts.length && nowPosition !== -1 && nowMarker}
    </div>
  )
}

interface CalendarGridProps {
  days: Date[]
  view: CalendarView
  currentDate: Date
  anchorDate: Date
  now: Date | null
  accounts: SocialAccount[]
  posts: Post[]
  onSelect: (post: Post) => void
  onCreate: (date: Date) => void
}

const CalendarGrid = ({
  days,
  view,
  currentDate,
  anchorDate,
  now,
  accounts,
  posts,
  onSelect,
  onCreate
}: CalendarGridProps) => {
  return (
    <div className='flex-1 overflow-auto'>
      <div className='flex min-h-full min-w-4xl flex-col'>
        <div className='bg-card sticky top-0 z-20 grid grid-cols-7 border-b'>
          {days.slice(0, 7).map(day => (
            <div
              key={differenceInCalendarDays(day, anchorDate)}
              className='text-muted-foreground border-r px-2.5 py-2 text-xs font-medium last:border-r-0'
            >
              {format(day, 'EEE')}
            </div>
          ))}
        </div>

        <div className='grid flex-1 auto-rows-fr grid-cols-7'>
          {days.map(day => (
            <DayCell
              key={differenceInCalendarDays(day, anchorDate)}
              day={day}
              view={view}
              currentDate={currentDate}
              anchorDate={anchorDate}
              now={now}
              accounts={accounts}
              posts={posts}
              onSelect={onSelect}
              onCreate={onCreate}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

export default CalendarGrid
