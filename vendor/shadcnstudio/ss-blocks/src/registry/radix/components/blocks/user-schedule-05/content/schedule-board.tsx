'use client'

// Third-party Imports
import { format, isSameDay } from 'date-fns'
import type { DayButton } from 'react-day-picker'

// Type Imports
import type {
  InstrumentId,
  Lesson,
  LessonStatus,
  Room,
  Teacher
} from '@/components/shadcn-studio/blocks/user-schedule-05/user-schedule-05'

// Component Imports
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { CalendarDayButton } from '@/components/ui/calendar'

// Util Imports
import { cn } from '@/lib/utils'

// Data Imports
import {
  toMinutes,
  formatTime,
  formatDuration,
  getLessonEnd,
  getInstrument
} from '@/components/shadcn-studio/blocks/user-schedule-05/content/schedule-configs'

// Props
interface LessonDayButtonProps extends React.ComponentProps<typeof DayButton> {
  instrumentsByDay: Map<string, InstrumentId[]>
}

export function LessonDayButton({ day, instrumentsByDay, className, modifiers, ...props }: LessonDayButtonProps) {
  // Vars
  const dayKey = format(day.date, 'yyyy-MM-dd')
  const instruments = instrumentsByDay.get(dayKey) ?? []

  return (
    <CalendarDayButton
      day={day}
      modifiers={modifiers}
      className={cn(
        'hover:bg-primary/15 dark:hover:bg-primary/15 size-auto! min-w-0 justify-between gap-0.5 rounded-lg px-0 py-1.5 group-data-[focused=true]/day:ring-0',
        'text-muted-foreground data-[selected-single=true]:text-primary-foreground data-[selected-single=true]:bg-primary!',
        '[&>span]:opacity-100',
        className
      )}
      {...props}
    >
      <span className='text-xs leading-none'>{day.date.getDate()}</span>
      <span className='flex min-h-1.5 items-center justify-center gap-px'>
        {instruments.map(instrument => (
          <span
            key={`${dayKey}-${instrument}`}
            className={cn('size-1 shrink-0 rounded-full', getInstrument(instrument).dotClass)}
            aria-hidden='true'
          />
        ))}
      </span>
    </CalendarDayButton>
  )
}

const STATUS_STYLES: Record<LessonStatus, { label: string; className: string; dotClass: string }> = {
  confirmed: {
    label: 'Confirmed',
    className: 'bg-emerald-600/10 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-400',
    dotClass: 'bg-emerald-600 dark:bg-emerald-400'
  },
  pending: {
    label: 'Pending',
    className: 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400',
    dotClass: 'bg-amber-600 dark:bg-amber-400'
  },
  completed: { label: 'Completed', className: 'bg-muted text-muted-foreground', dotClass: 'bg-muted-foreground/60' },
  cancelled: { label: 'Cancelled', className: 'bg-muted text-muted-foreground', dotClass: 'bg-muted-foreground/60' }
}

const INSTRUMENT_ACCENTS: Record<InstrumentId, string> = {
  piano: 'border-t-violet-500 dark:border-t-violet-400',
  guitar: 'border-t-amber-500 dark:border-t-amber-400',
  drums: 'border-t-sky-500 dark:border-t-sky-400',
  violin: 'border-t-emerald-500 dark:border-t-emerald-400'
}

const LESSON_CARD_CLASS =
  'bg-card ring-border focus-visible:ring-ring cursor-pointer gap-0 rounded-xl border-t-2 shadow-sm ring-1 transition-shadow hover:shadow-md focus-visible:ring-2 focus-visible:outline-none data-[size=sm]:[--card-spacing:--spacing(3)]'

// Props
interface DayListProps {
  date: Date
  lessons: Lesson[]
  teachers: Teacher[]
  rooms: Room[]
  conflictIds: Set<string>
  onSelectLesson: (lesson: Lesson) => void
}

// Props
interface WeekBoardProps {
  days: Date[]
  selectedDate: Date
  lessons: Lesson[]
  conflictIds: Set<string>
  onSelectDay: (date: Date) => void
  onSelectLesson: (lesson: Lesson) => void
}

export function DayList({ date, lessons, teachers, rooms, conflictIds, onSelectLesson }: DayListProps) {
  // Vars
  const sorted = [...lessons].sort((a, b) => toMinutes(a.startTime) - toMinutes(b.startTime))
  const activeLessons = sorted.filter(lesson => lesson.status !== 'cancelled')
  const hours = Math.round((activeLessons.reduce((total, lesson) => total + lesson.duration, 0) / 60) * 10) / 10

  return (
    <div className='absolute inset-0 flex flex-col'>
      <div className='bg-muted/60 flex items-center justify-between gap-3 border-b px-4 py-3'>
        <p className='text-sm'>
          <span className='font-semibold'>{format(date, 'EEEE')}</span>
          <span className='text-muted-foreground'>
            {' '}
            · {activeLessons.length} {activeLessons.length === 1 ? 'lesson' : 'lessons'} · {hours}h
          </span>
        </p>
      </div>

      {sorted.length === 0 ? (
        <div className='text-muted-foreground flex min-h-0 flex-1 items-center justify-center px-4 text-sm'>
          Nothing scheduled for this day.
        </div>
      ) : (
        <ul className='grid min-h-0 flex-1 content-start gap-4 overflow-y-auto p-4 [scrollbar-width:none] sm:grid-cols-2 xl:grid-cols-3 [&::-webkit-scrollbar]:hidden'>
          {sorted.map(lesson => {
            const instrument = getInstrument(lesson.instrument)
            const teacher = teachers.find(item => item.id === lesson.teacherId)
            const room = rooms.find(item => item.id === lesson.roomId)
            const hasConflict = conflictIds.has(lesson.id)
            const status = STATUS_STYLES[lesson.status]

            return (
              <li key={lesson.id}>
                <Card
                  size='sm'
                  role='button'
                  tabIndex={0}
                  onClick={() => onSelectLesson(lesson)}
                  onKeyDown={event => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      onSelectLesson(lesson)
                    }
                  }}
                  className={cn(
                    LESSON_CARD_CLASS,
                    'h-full',
                    hasConflict ? 'border-t-destructive ring-destructive/30' : INSTRUMENT_ACCENTS[lesson.instrument],
                    lesson.status === 'cancelled' && 'opacity-60'
                  )}
                >
                  <CardContent className='flex h-full flex-col gap-3'>
                    <div className='flex items-center justify-between gap-2'>
                      <span className='text-muted-foreground inline-flex items-center gap-1.5 text-xs font-medium'>
                        <IconPlaceholder
                          lucide='ClockIcon'
                          tabler='IconClock'
                          hugeicons='Clock01Icon'
                          phosphor='ClockIcon'
                          remixicon='RiTimeLine'
                          className='size-3.5'
                        />
                        {formatTime(lesson.startTime)} - {formatTime(getLessonEnd(lesson))}
                      </span>
                      <Badge variant='secondary' className={cn('gap-1.5', status.className)}>
                        <span className={cn('size-1.5 rounded-full', status.dotClass)} />
                        {status.label}
                      </Badge>
                    </div>

                    <div className='flex flex-col gap-1'>
                      <div className='flex items-center gap-2'>
                        <span
                          className={cn(
                            'truncate text-sm font-semibold',
                            lesson.status === 'cancelled' && 'line-through'
                          )}
                        >
                          {lesson.student}
                        </span>
                        {hasConflict && (
                          <Badge variant='destructive' className='shrink-0'>
                            Conflict
                          </Badge>
                        )}
                      </div>
                      <span className='text-muted-foreground flex items-center gap-1.5 text-xs'>
                        <span className={cn('size-2 rounded-full', instrument.dotClass)} />
                        {instrument.label} · {formatDuration(lesson.duration)}
                      </span>
                    </div>

                    <div className='mt-auto flex items-center justify-between gap-2 border-t pt-3'>
                      {teacher && (
                        <span className='flex min-w-0 items-center gap-2'>
                          <Avatar size='sm'>
                            <AvatarImage
                              src={`${teacher.avatar}?width=32&format=auto`}
                              alt={teacher.name}
                              loading='lazy'
                            />
                            <AvatarFallback>{teacher.initials}</AvatarFallback>
                          </Avatar>
                          <span className='truncate text-xs font-medium'>{teacher.name}</span>
                        </span>
                      )}
                      <span className='text-muted-foreground inline-flex shrink-0 items-center gap-1 text-xs'>
                        <IconPlaceholder
                          lucide='MapPinIcon'
                          tabler='IconMapPin'
                          hugeicons='Location01Icon'
                          phosphor='MapPinIcon'
                          remixicon='RiMapPinLine'
                          className='size-3.5'
                        />
                        {room?.name}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export function WeekBoard({ days, selectedDate, lessons, conflictIds, onSelectDay, onSelectLesson }: WeekBoardProps) {
  return (
    <div className='absolute inset-0 overflow-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'>
      <div className='grid min-h-full min-w-[40rem] grid-cols-7 divide-x'>
        {days.map(day => {
          const dayKey = format(day, 'yyyy-MM-dd')

          const columnLessons = lessons
            .filter(lesson => lesson.date === dayKey)
            .sort((a, b) => toMinutes(a.startTime) - toMinutes(b.startTime))

          return (
            <div key={dayKey} className='flex min-h-0 flex-col'>
              <div className='bg-muted sticky top-0 z-10 shrink-0 border-b'>
                <Button
                  variant='ghost'
                  onClick={() => onSelectDay(day)}
                  className={cn('h-auto w-full gap-1.5 py-2.5', isSameDay(day, selectedDate) && 'bg-accent')}
                >
                  <span className='text-muted-foreground text-xs font-medium uppercase'>{format(day, 'EEE')}</span>
                  <Badge
                    variant={isSameDay(day, new Date()) ? 'default' : 'ghost'}
                    className='size-6 justify-center p-0 text-xs font-semibold'
                  >
                    {format(day, 'd')}
                  </Badge>
                </Button>
              </div>
              <div className='flex flex-1 flex-col gap-2 p-2'>
                {columnLessons.length === 0 ? (
                  <p className='text-muted-foreground/60 py-4 text-center text-xs'>No lessons</p>
                ) : (
                  columnLessons.map(lesson => {
                    const instrument = getInstrument(lesson.instrument)

                    return (
                      <Card
                        key={lesson.id}
                        size='sm'
                        role='button'
                        tabIndex={0}
                        onClick={() => onSelectLesson(lesson)}
                        onKeyDown={event => {
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault()
                            onSelectLesson(lesson)
                          }
                        }}
                        className={cn(
                          LESSON_CARD_CLASS,
                          'shrink-0',
                          conflictIds.has(lesson.id)
                            ? 'border-t-destructive ring-destructive/30'
                            : INSTRUMENT_ACCENTS[lesson.instrument],
                          lesson.status === 'cancelled' && 'opacity-60'
                        )}
                      >
                        <CardContent className='flex min-w-0 flex-col gap-2'>
                          <span
                            className={cn(
                              'truncate text-sm font-semibold',
                              lesson.status === 'cancelled' && 'line-through'
                            )}
                          >
                            {lesson.student}
                          </span>
                          <span className='text-muted-foreground flex items-center gap-1.5 text-xs'>
                            <span className={cn('size-1.5 shrink-0 rounded-full', instrument.dotClass)} />
                            <span className='truncate'>
                              {instrument.label} · {formatDuration(lesson.duration)}
                            </span>
                          </span>
                          <span className='text-muted-foreground flex items-center gap-1.5 text-xs'>
                            <IconPlaceholder
                              lucide='ClockIcon'
                              tabler='IconClock'
                              hugeicons='Clock01Icon'
                              phosphor='ClockIcon'
                              remixicon='RiTimeLine'
                              className='size-3.5 shrink-0'
                            />
                            <span className='truncate'>
                              {formatTime(lesson.startTime)} - {formatTime(getLessonEnd(lesson))}
                            </span>
                          </span>
                        </CardContent>
                      </Card>
                    )
                  })
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
