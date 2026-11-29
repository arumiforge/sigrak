'use client'

// React Imports
import { useMemo, useState } from 'react'

// Third-party Imports
import { addDays, endOfMonth, format, isSameMonth, parseISO, startOfDay, startOfMonth, startOfWeek } from 'date-fns'

// Component Imports
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Input } from '@/components/ui/input'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import {
  DayList,
  WeekBoard,
  LessonDayButton
} from '@/components/shadcn-studio/blocks/user-schedule-05/content/schedule-board'
import { LessonSheet } from '@/components/shadcn-studio/blocks/user-schedule-05/content/lesson-sheet'

// Util Imports
import { cn } from '@/lib/utils'

// Data Imports
import {
  OPEN_MINUTES,
  INSTRUMENTS,
  formatTime,
  getConflictsFor,
  findFreeSlot,
  getConflictPairs
} from '@/components/shadcn-studio/blocks/user-schedule-05/content/schedule-configs'

export type InstrumentId = 'piano' | 'guitar' | 'drums' | 'violin'
export type LessonStatus = 'confirmed' | 'pending' | 'completed' | 'cancelled'

export interface Teacher {
  id: string
  name: string
  role: string
  avatar: string
  initials: string
}

export interface Room {
  id: string
  name: string
}

export interface Lesson {
  id: string
  student: string
  instrument: InstrumentId
  teacherId: string
  roomId: string
  date: string
  startTime: string
  duration: number
  status: LessonStatus
  notes?: string
}

// Props
export interface UserSchedule05Props {
  academyName: string
  teachers: Teacher[]
  rooms: Room[]
  lessons: Lesson[]
  className?: string
}

type ScheduleView = 'day' | 'week'

interface SheetState {
  key: number
  lessonId: string | null
  startTime?: string
}

const UserSchedule05 = ({ academyName, teachers, rooms, lessons: initialLessons, className }: UserSchedule05Props) => {
  // States
  const [lessons, setLessons] = useState<Lesson[]>(initialLessons)
  const [selectedDate, setSelectedDate] = useState(() => startOfDay(new Date()))
  const [month, setMonth] = useState(() => startOfDay(new Date()))
  const [view, setView] = useState<ScheduleView>('day')
  const [activeInstruments, setActiveInstruments] = useState<InstrumentId[]>([])
  const [teacherFilter, setTeacherFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [sheet, setSheet] = useState<SheetState>({ key: 0, lessonId: null })
  const [sheetOpen, setSheetOpen] = useState(false)

  // Vars
  const selectedKey = format(selectedDate, 'yyyy-MM-dd')

  const visibleLessons = useMemo(
    () =>
      lessons.filter(
        lesson =>
          (activeInstruments.length === 0 || activeInstruments.includes(lesson.instrument)) &&
          (teacherFilter === 'all' || lesson.teacherId === teacherFilter) &&
          (!query.trim() || lesson.student.toLowerCase().includes(query.trim().toLowerCase()))
      ),
    [lessons, activeInstruments, teacherFilter, query]
  )

  const dayLessons = useMemo(
    () => visibleLessons.filter(lesson => lesson.date === selectedKey),
    [visibleLessons, selectedKey]
  )

  const dayPairs = useMemo(() => getConflictPairs(dayLessons, lessons), [dayLessons, lessons])
  const totalPairs = useMemo(() => getConflictPairs(lessons, lessons), [lessons])

  const conflictIds = useMemo(
    () => new Set(lessons.filter(lesson => getConflictsFor(lesson, lessons).length > 0).map(lesson => lesson.id)),
    [lessons]
  )

  const weekDays = useMemo(() => {
    const start = startOfWeek(selectedDate, { weekStartsOn: 1 })

    return Array.from({ length: 7 }, (_, index) => addDays(start, index))
  }, [selectedDate])

  const monthCounts = useMemo(() => {
    const start = format(startOfMonth(month), 'yyyy-MM-dd')
    const end = format(endOfMonth(month), 'yyyy-MM-dd')
    const counts = new Map<InstrumentId, number>()

    lessons
      .filter(lesson => lesson.status !== 'cancelled' && lesson.date >= start && lesson.date <= end)
      .forEach(lesson => counts.set(lesson.instrument, (counts.get(lesson.instrument) ?? 0) + 1))

    return counts
  }, [lessons, month])

  const instrumentsByDay = useMemo(() => {
    const map = new Map<string, InstrumentId[]>()

    visibleLessons
      .filter(lesson => lesson.status !== 'cancelled')
      .forEach(lesson => {
        const current = map.get(lesson.date) ?? []

        if (!current.includes(lesson.instrument)) map.set(lesson.date, [...current, lesson.instrument])
      })

    return map
  }, [visibleLessons])

  const stats = useMemo(() => {
    const active = lessons.filter(lesson => lesson.date === selectedKey && lesson.status !== 'cancelled')
    const minutes = active.reduce((total, lesson) => total + lesson.duration, 0)

    return {
      count: active.length,
      hours: Math.round((minutes / 60) * 10) / 10,
      utilization: Math.min(100, Math.round((minutes / (Math.max(rooms.length, 1) * OPEN_MINUTES)) * 100))
    }
  }, [lessons, selectedKey, rooms.length])

  const selectedLesson = sheet.lessonId ? (lessons.find(lesson => lesson.id === sheet.lessonId) ?? null) : null

  const rangeLabel =
    view === 'day'
      ? format(selectedDate, 'EEEE, MMMM d')
      : `${format(weekDays[0], 'MMM d')} - ${format(weekDays[6], isSameMonth(weekDays[0], weekDays[6]) ? 'd' : 'MMM d')}`

  const statPills = [
    { label: 'lessons', value: String(stats.count) },
    { label: 'teaching', value: `${stats.hours}h` },
    { label: 'room use', value: `${stats.utilization}%` }
  ]

  const goToDate = (date: Date) => {
    setSelectedDate(startOfDay(date))
    setMonth(startOfDay(date))
  }

  const shiftDate = (direction: 1 | -1) => goToDate(addDays(selectedDate, direction * (view === 'day' ? 1 : 7)))

  const openLesson = (lesson: Lesson) => {
    setSheet(current => ({ key: current.key + 1, lessonId: lesson.id }))
    setSheetOpen(true)
  }

  const openNewLesson = (startTime?: string) => {
    setSheet(current => ({ key: current.key + 1, lessonId: null, startTime }))
    setSheetOpen(true)
  }

  const saveLessons = (saved: Lesson[]) => {
    const ids = new Set(saved.map(lesson => lesson.id))

    setLessons(current =>
      current.some(lesson => ids.has(lesson.id))
        ? current.map(lesson => saved.find(item => item.id === lesson.id) ?? lesson)
        : [...current, ...saved]
    )

    if (saved[0]) goToDate(parseISO(saved[0].date))
  }

  const moveLesson = (lessonId: string, startTime: string) =>
    setLessons(current => current.map(lesson => (lesson.id === lessonId ? { ...lesson, startTime } : lesson)))

  const toggleInstrument = (instrument: InstrumentId) =>
    setActiveInstruments(current =>
      current.includes(instrument) ? current.filter(item => item !== instrument) : [...current, instrument]
    )

  const reviewFirstConflict = () => {
    if (!totalPairs[0]) return

    setView('day')
    goToDate(parseISO(totalPairs[0].moving.date))
  }

  return (
    <section
      className={cn(
        'bg-card text-card-foreground w-full max-w-6xl overflow-hidden rounded-xl border shadow-sm',
        className
      )}
    >
      <header className='flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4'>
        <div className='flex items-center gap-3'>
          <span className='bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-lg'>
            <IconPlaceholder
              lucide='MusicIcon'
              tabler='IconMusic'
              hugeicons='MusicNote03Icon'
              phosphor='MusicNotesSimpleIcon'
              remixicon='RiMusic2Line'
              className='size-4.5'
            />
          </span>
          <div>
            <h2 className='text-base leading-tight font-semibold'>{academyName}</h2>
            <p className='text-muted-foreground text-xs'>Lesson schedule</p>
          </div>
        </div>

        <div className='flex flex-wrap items-center gap-2'>
          <div className='relative'>
            <IconPlaceholder
              lucide='SearchIcon'
              tabler='IconSearch'
              hugeicons='SearchIcon'
              phosphor='MagnifyingGlassIcon'
              remixicon='RiSearchLine'
              className='text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2'
            />
            <Input
              aria-label='Search students'
              placeholder='Search students'
              value={query}
              onChange={event => setQuery(event.target.value)}
              className='bg-muted/50 w-44 pl-8'
            />
          </div>

          <div className='bg-muted inline-flex rounded-lg p-0.5' role='group' aria-label='Schedule view'>
            {(['day', 'week'] as const).map(option => (
              <Button
                key={option}
                type='button'
                size='sm'
                variant='ghost'
                aria-pressed={view === option}
                onClick={() => setView(option)}
                className={cn(
                  'text-muted-foreground dark:hover:text-muted-foreground capitalize hover:bg-transparent dark:hover:bg-transparent',
                  view === option &&
                    'bg-background text-foreground hover:bg-background! hover:text-foreground! dark:bg-background! dark:hover:bg-background! dark:text-foreground! dark:hover:text-foreground! shadow-xs'
                )}
              >
                {option}
              </Button>
            ))}
          </div>

          <Button onClick={() => openNewLesson()}>
            <IconPlaceholder
              lucide='PlusIcon'
              tabler='IconPlus'
              hugeicons='PlusSignIcon'
              phosphor='PlusIcon'
              remixicon='RiAddLine'
              className='size-4'
            />
            New lesson
          </Button>
        </div>
      </header>

      <div className='grid lg:grid-cols-[17.5rem_minmax(0,1fr)]'>
        <aside className='bg-muted/40 grid border-b md:grid-cols-2 lg:flex lg:flex-col lg:border-r lg:border-b-0'>
          <div className='border-b p-3 md:col-start-1 md:row-span-2 md:row-start-1 md:border-r md:border-b-0 lg:border-r-0 lg:border-b'>
            <Calendar
              mode='single'
              className='w-full bg-transparent p-0 [--cell-size:--spacing(8)]'
              classNames={{
                root: 'w-full',
                month: 'flex w-full flex-col gap-1.5',
                weekdays: 'flex w-full',
                weekday: 'flex-1 min-w-0 text-center text-xs font-normal text-muted-foreground select-none',
                week: 'mt-0.5 flex w-full',
                day: 'group/day relative flex min-w-0 flex-1 basis-0 flex-col p-0 text-center select-none',
                today: 'rounded-lg bg-primary/15'
              }}
              selected={selectedDate}
              onSelect={date => date && goToDate(date)}
              month={month}
              onMonthChange={setMonth}
              components={{
                DayButton: props => <LessonDayButton {...props} instrumentsByDay={instrumentsByDay} />
              }}
            />
          </div>

          <div className='flex flex-col gap-1.5 border-b p-4 md:col-start-2 md:row-start-1 md:grid md:grid-cols-2 lg:flex lg:flex-col'>
            <div className='flex items-center justify-between px-1 md:col-span-2'>
              <span className='text-muted-foreground text-xs font-semibold tracking-wide uppercase'>Instruments</span>
              {activeInstruments.length > 0 && (
                <Button
                  variant='link'
                  size='sm'
                  className='h-auto p-0 text-xs'
                  onClick={() => setActiveInstruments([])}
                >
                  Clear
                </Button>
              )}
            </div>
            {INSTRUMENTS.map(option => {
              const isSelected = activeInstruments.includes(option.value)
              const isDimmed = activeInstruments.length > 0 && !isSelected

              return (
                <button
                  key={option.value}
                  type='button'
                  aria-pressed={isSelected}
                  onClick={() => toggleInstrument(option.value)}
                  className={cn(
                    'flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm transition-colors',
                    isSelected
                      ? 'bg-background text-foreground font-medium shadow-xs'
                      : 'text-muted-foreground hover:bg-foreground/10 hover:text-foreground dark:hover:bg-foreground/20',
                    isDimmed && 'opacity-60'
                  )}
                >
                  <span className={cn('size-2 shrink-0 rounded-full', option.dotClass, isDimmed && 'opacity-40')} />
                  <span className='flex-1 text-left'>{option.label}</span>
                  <span className='text-muted-foreground text-xs tabular-nums'>
                    {monthCounts.get(option.value) ?? 0}
                  </span>
                </button>
              )
            })}
          </div>
          <div className='flex flex-col gap-1.5 p-4 md:col-start-2 md:row-start-2 md:grid md:grid-cols-2 md:content-start lg:flex lg:flex-col'>
            <div className='flex items-center justify-between px-1 md:col-span-2'>
              <span className='text-muted-foreground text-xs font-semibold tracking-wide uppercase'>Teachers</span>
              {teacherFilter !== 'all' && (
                <Button variant='link' size='sm' className='h-auto p-0 text-xs' onClick={() => setTeacherFilter('all')}>
                  Clear
                </Button>
              )}
            </div>
            {teachers.map(teacher => {
              const isSelected = teacherFilter === teacher.id

              const count = lessons.filter(
                lesson =>
                  lesson.date === selectedKey && lesson.teacherId === teacher.id && lesson.status !== 'cancelled'
              ).length

              return (
                <button
                  key={teacher.id}
                  type='button'
                  aria-pressed={isSelected}
                  onClick={() => setTeacherFilter(isSelected ? 'all' : teacher.id)}
                  className={cn(
                    'flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left transition-colors',
                    isSelected
                      ? 'bg-background text-foreground font-medium shadow-xs'
                      : 'text-muted-foreground hover:bg-foreground/10 hover:text-foreground dark:hover:bg-foreground/20'
                  )}
                >
                  <Avatar size='sm'>
                    <AvatarImage src={`${teacher.avatar}?width=32&format=auto`} alt={teacher.name} loading='lazy' />
                    <AvatarFallback>{teacher.initials}</AvatarFallback>
                  </Avatar>
                  <span className='min-w-0 flex-1 leading-tight'>
                    <span className='block truncate text-sm font-medium'>{teacher.name}</span>
                    <span className='text-muted-foreground block truncate text-xs'>{teacher.role}</span>
                  </span>
                  <span
                    className={cn(
                      'rounded-full px-2 py-0.5 text-xs font-medium tabular-nums',
                      count > 0 ? 'bg-primary/10 text-primary' : 'text-muted-foreground'
                    )}
                  >
                    {count}
                  </span>
                </button>
              )
            })}
          </div>
        </aside>

        <div className='flex min-w-0 flex-col gap-4 p-4'>
          <div className='flex flex-wrap items-center justify-between gap-2'>
            <div className='flex items-center gap-1.5'>
              <Button variant='outline' size='icon-sm' aria-label='Previous' onClick={() => shiftDate(-1)}>
                <IconPlaceholder
                  lucide='ChevronLeftIcon'
                  tabler='IconChevronLeft'
                  hugeicons='ArrowLeft01Icon'
                  phosphor='CaretLeftIcon'
                  remixicon='RiArrowLeftSLine'
                  className='size-4'
                />
              </Button>
              <Button variant='outline' size='icon-sm' aria-label='Next' onClick={() => shiftDate(1)}>
                <IconPlaceholder
                  lucide='ChevronRightIcon'
                  tabler='IconChevronRight'
                  hugeicons='ArrowRight01Icon'
                  phosphor='CaretRightIcon'
                  remixicon='RiArrowRightSLine'
                  className='size-4'
                />
              </Button>
              <Button variant='outline' size='sm' onClick={() => goToDate(new Date())}>
                Today
              </Button>
              <h3 className='ml-1 text-sm font-semibold'>{rangeLabel}</h3>
            </div>

            <div className='flex w-full flex-wrap items-center justify-between gap-2 sm:w-auto sm:justify-start sm:gap-x-5'>
              <dl className='bg-muted flex w-full items-center justify-between divide-x rounded-lg p-2 sm:w-auto sm:justify-start sm:px-3'>
                {statPills.map(pill => (
                  <div
                    key={pill.label}
                    className='flex flex-1 items-baseline justify-center gap-1 px-2 first:pl-0.5 last:pr-0.5 sm:flex-initial sm:justify-start sm:gap-1.5 sm:px-4 sm:first:pl-0 sm:last:pr-0'
                  >
                    <dd className='text-sm font-semibold tabular-nums'>{pill.value}</dd>
                    <dt className='text-muted-foreground text-xs whitespace-nowrap'>{pill.label}</dt>
                  </div>
                ))}
              </dl>
              {totalPairs.length > 0 ? (
                <button
                  type='button'
                  onClick={reviewFirstConflict}
                  className='text-destructive inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium hover:underline'
                >
                  <span className='bg-destructive size-1.5 rounded-full' />
                  {totalPairs.length} {totalPairs.length === 1 ? 'conflict' : 'conflicts'}
                </button>
              ) : (
                <span className='text-muted-foreground inline-flex items-center gap-1.5 text-xs'>
                  <span className='size-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400' />
                  No conflicts
                </span>
              )}
            </div>
          </div>

          {view === 'day' && dayPairs.length > 0 && (
            <ul className='border-destructive/30 bg-destructive/5 flex flex-col divide-y rounded-lg border'>
              {dayPairs.map(({ moving, staying }) => {
                const sameTeacher = moving.teacherId === staying.teacherId

                const resource = sameTeacher
                  ? teachers.find(teacher => teacher.id === moving.teacherId)?.name
                  : rooms.find(room => room.id === moving.roomId)?.name

                const freeSlot = findFreeSlot(moving, lessons)

                return (
                  <li
                    key={`${moving.id}-${staying.id}`}
                    className='flex flex-wrap items-center justify-between gap-2 px-4 py-2.5'
                  >
                    <p className='flex min-w-0 items-center gap-2 text-sm'>
                      <IconPlaceholder
                        lucide='TriangleAlertIcon'
                        tabler='IconAlertTriangle'
                        hugeicons='AlertIcon'
                        phosphor='WarningIcon'
                        remixicon='RiAlertLine'
                        className='text-destructive size-4 shrink-0'
                      />
                      <span className='truncate'>
                        <span className='font-medium'>
                          {moving.student} &amp; {staying.student}
                        </span>{' '}
                        <span className='text-muted-foreground'>
                          · {resource} double-booked at {formatTime(moving.startTime)}
                        </span>
                      </span>
                    </p>
                    <div className='flex shrink-0 items-center gap-1.5'>
                      <Button
                        variant='ghost'
                        size='sm'
                        className='text-destructive hover:bg-destructive/10 hover:text-destructive dark:hover:bg-destructive/20 transition-colors'
                        onClick={() => openLesson(moving)}
                      >
                        Review
                      </Button>
                      <Button
                        size='sm'
                        variant='outline'
                        disabled={!freeSlot}
                        className='border-destructive/30 bg-background text-foreground hover:border-destructive/50 hover:bg-destructive/10 hover:text-destructive dark:hover:bg-destructive/20 transition-colors'
                        onClick={() => freeSlot && moveLesson(moving.id, freeSlot)}
                      >
                        {freeSlot ? `Move to ${formatTime(freeSlot)}` : 'No free slot'}
                      </Button>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}

          <div className='bg-card relative flex min-h-[32rem] flex-1 flex-col overflow-hidden rounded-xl border'>
            {view === 'day' ? (
              <DayList
                date={selectedDate}
                lessons={dayLessons}
                teachers={teachers}
                rooms={rooms}
                conflictIds={conflictIds}
                onSelectLesson={openLesson}
              />
            ) : (
              <WeekBoard
                days={weekDays}
                selectedDate={selectedDate}
                lessons={visibleLessons}
                conflictIds={conflictIds}
                onSelectDay={day => {
                  goToDate(day)
                  setView('day')
                }}
                onSelectLesson={openLesson}
              />
            )}
          </div>
        </div>
      </div>

      <LessonSheet
        key={sheet.key}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        lesson={selectedLesson}
        defaults={{
          date: selectedKey,
          startTime: sheet.startTime,
          teacherId: teacherFilter === 'all' ? undefined : teacherFilter
        }}
        teachers={teachers}
        rooms={rooms}
        lessons={lessons}
        onSave={saveLessons}
        onDelete={lessonId => setLessons(current => current.filter(lesson => lesson.id !== lessonId))}
      />
    </section>
  )
}

export default UserSchedule05
