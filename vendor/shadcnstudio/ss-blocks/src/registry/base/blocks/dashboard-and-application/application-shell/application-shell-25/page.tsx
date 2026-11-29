'use client'

// React Imports
import { cloneElement, useEffect, useMemo, useState } from 'react'
import type { ReactElement } from 'react'

// Third-party Imports
import { addDays, addMonths, addWeeks, format, subMonths, subWeeks } from 'date-fns'
import type { DayButton } from 'react-day-picker'
import { Bar, BarChart, CartesianGrid, Cell, XAxis, YAxis } from 'recharts'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import Logo from '@/components/shadcn-studio/logo'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Calendar, CalendarDayButton } from '@/components/ui/calendar'
import { Card, CardContent } from '@/components/ui/card'
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuShortcut,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Progress } from '@/components/ui/progress'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { cn } from '@/lib/utils'

type EventCategory = 'business' | 'personal' | 'holiday' | 'logistics' | 'general'

type CalendarView = 'month' | 'week' | 'day'

const CATEGORY_DOT_CLASSES: Record<EventCategory, string> = {
  business: 'bg-violet-600 dark:bg-violet-400',
  personal: 'bg-rose-600 dark:bg-rose-400',
  holiday: 'bg-amber-500 dark:bg-amber-400',
  logistics: 'bg-cyan-600 dark:bg-cyan-400',
  general: 'bg-blue-600 dark:bg-blue-400'
}

type MonthEvent = {
  id: string
  title: string
  date: string
  time?: string
  category: EventCategory
}

const DEMO_DATE = new Date(2026, 8, 23)

const MONTH_EVENTS: MonthEvent[] = [
  { id: 'e1', title: 'Weekly Team Sync', date: '2026-09-01', time: '9am', category: 'business' },
  { id: 'e2', title: 'Product Launch', date: '2026-09-03', time: '10am', category: 'general' },
  { id: 'e3', title: 'Car Service Appointment', date: '2026-09-04', time: '1pm', category: 'logistics' },
  { id: 'e4', title: 'Weekly Team Sync', date: '2026-09-08', time: '9am', category: 'business' },
  { id: 'e5', title: 'Marketing Strategy Sync', date: '2026-09-09', time: '11am', category: 'general' },
  { id: 'e6', title: 'Quarterly Budget Review', date: '2026-09-10', time: '2pm', category: 'business' },
  { id: 'e7', title: 'Project Deadline', date: '2026-09-11', category: 'personal' },
  { id: 'e8', title: 'Kids School Sports Day', date: '2026-09-14', category: 'holiday' },
  { id: 'e9', title: 'Weekly Team Sync', date: '2026-09-15', time: '9am', category: 'business' },
  { id: 'e10', title: 'Lunch with Client', date: '2026-09-16', time: '12pm', category: 'general' },
  { id: 'e11', title: 'Annual Planning Meeting', date: '2026-09-17', time: '10am', category: 'business' },
  { id: 'e12', title: 'Sales Conference', date: '2026-09-17', category: 'business' },
  { id: 'e13', title: 'Sales Conference', date: '2026-09-18', category: 'business' },
  { id: 'e14', title: 'Weekly Team Sync', date: '2026-09-22', time: '9am', category: 'business' },
  { id: 'e15', title: 'Product Launch', date: '2026-09-23', time: '2pm', category: 'general' },
  { id: 'e16', title: 'Marketing Strategy Sync', date: '2026-09-23', category: 'general' },
  { id: 'e17', title: 'Project Deadline', date: '2026-09-23', category: 'personal' },
  { id: 'e18', title: 'Car Service Appointment', date: '2026-09-23', time: '4pm', category: 'logistics' },
  { id: 'e19', title: 'Weekly Team Sync', date: '2026-09-29', time: '9am', category: 'business' }
]

const EVENT_DOT_DATES: Record<string, EventCategory[]> = MONTH_EVENTS.reduce<Record<string, EventCategory[]>>(
  (acc, event) => {
    acc[event.date] = [...(acc[event.date] ?? []), event.category]

    return acc
  },
  {}
)

type CalendarUser = { id: string; name: string; avatar: string }

const CALENDAR_USERS: CalendarUser[] = [
  { id: 'u1', name: 'Alex Morgan', avatar: 'avatar-79.png' },
  { id: 'u2', name: 'Priya Patel', avatar: 'avatar-84.png' },
  { id: 'u3', name: 'Sam Rivera', avatar: 'avatar-83.png' }
]

const WEEK_ACTIVITY = [
  { day: 'S', fullDay: 'Sunday', hours: 2 },
  { day: 'M', fullDay: 'Monday', hours: 8 },
  { day: 'T', fullDay: 'Tuesday', hours: 6 },
  { day: 'W', fullDay: 'Wednesday', hours: 7 },
  { day: 'T', fullDay: 'Thursday', hours: 5 },
  { day: 'F', fullDay: 'Friday', hours: 3 },
  { day: 'S', fullDay: 'Saturday', hours: 1 }
]

const weekActivityChartConfig = {
  hours: {
    label: 'Hours',
    color: 'var(--chart-3)'
  }
} satisfies ChartConfig

const FOCUS_GOAL = { current: 18, target: 25 }

const NEXT_RELEASE = { version: 'v2.5' }
const NEXT_RELEASE_COUNTDOWN_SECONDS = 10 * 60 * 60 + 45 * 60 + 28

function getCountdown(target: Date) {
  const diff = Math.max(0, target.getTime() - Date.now())

  return {
    hours: Math.floor(diff / (1000 * 60 * 60)),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60)
  }
}

function MiniCalendarDayButton({ day, modifiers, className, ...props }: React.ComponentProps<typeof DayButton>) {
  const dayKey = format(day.date, 'yyyy-MM-dd')
  const dots = (EVENT_DOT_DATES[dayKey] ?? []).slice(0, 2)
  const overflow = (EVENT_DOT_DATES[dayKey]?.length ?? 0) - dots.length

  return (
    <CalendarDayButton
      day={day}
      modifiers={modifiers}
      className={cn(
        'hover:bg-primary/20 dark:hover:bg-primary/20 size-auto! h-auto! w-full min-w-0 justify-between gap-0.5 rounded-xl px-0 py-2 group-data-[focused=true]/day:ring-0',
        'text-muted-foreground data-[selected-single=true]:text-primary-foreground',
        'data-[selected-single=true] data-[selected-single=true]:bg-primary!',
        '[&>span]:opacity-100',
        className
      )}
      {...props}
    >
      <span className='text-xs leading-none'>{day.date.getDate()}</span>
      <span className='mt-0.5 flex min-h-2 w-full max-w-full items-center justify-center gap-px overflow-hidden'>
        {dots.map((color, index) => (
          <span
            key={`${dayKey}-${color}-${index}`}
            className={cn('size-1 shrink-0 rounded-full', CATEGORY_DOT_CLASSES[color])}
            aria-hidden='true'
          />
        ))}
        {overflow > 0 && <span className='text-muted-foreground text-[8px] leading-none'>+{overflow}</span>}
      </span>
    </CalendarDayButton>
  )
}

interface CalendarSidebarMobileExtras {
  onGoToToday: () => void
}

interface CalendarSidebarContentProps {
  calendarMonth: Date
  onCalendarMonthChange: (month: Date) => void
  onCollapse?: () => void
  mobileExtras?: CalendarSidebarMobileExtras
}

const CalendarSidebarContent = ({
  calendarMonth,
  onCalendarMonthChange,
  onCollapse,
  mobileExtras
}: CalendarSidebarContentProps) => {
  const [activeDayIndex, setActiveDayIndex] = useState(3)
  const [releaseDate] = useState(() => new Date(Date.now() + NEXT_RELEASE_COUNTDOWN_SECONDS * 1000))
  const [countdown, setCountdown] = useState(() => getCountdown(releaseDate))

  const activeDay = WEEK_ACTIVITY[activeDayIndex]
  const focusGoalPercent = Math.round((FOCUS_GOAL.current / FOCUS_GOAL.target) * 100)

  useEffect(() => {
    const timer = setInterval(() => setCountdown(getCountdown(releaseDate)), 1000)

    return () => clearInterval(timer)
  }, [releaseDate])

  return (
    <div className='flex h-full flex-col overflow-y-auto'>
      <div className='flex items-center gap-2 p-4'>
        <Button className='flex-1'>
          <IconPlaceholder
            lucide='PlusIcon'
            tabler='IconPlus'
            hugeicons='PlusSignIcon'
            phosphor='PlusIcon'
            remixicon='RiAddLine'
            className='size-4'
          />
          <span>New event</span>
        </Button>
        {mobileExtras && (
          <Button variant='outline' size='icon' onClick={mobileExtras.onGoToToday} aria-label='Today'>
            <IconPlaceholder
              lucide='CalendarClockIcon'
              tabler='IconCalendarClock'
              hugeicons='Calendar01Icon'
              phosphor='CalendarCheckIcon'
              remixicon='RiCalendarScheduleLine'
              className='size-4'
            />
          </Button>
        )}
        {onCollapse && (
          <Button variant='outline' size='icon' onClick={onCollapse} aria-label='Collapse sidebar'>
            <IconPlaceholder
              lucide='PanelLeftCloseIcon'
              tabler='IconLayoutSidebarLeftCollapse'
              hugeicons='PanelLeftCloseIcon'
              phosphor='SidebarSimpleIcon'
              remixicon='RiSideBarLine'
              className='size-4'
            />
          </Button>
        )}
      </div>

      <div className='border-y'>
        <Calendar
          mode='single'
          today={DEMO_DATE}
          className='w-full bg-transparent p-2 [--cell-size:--spacing(8)]'
          classNames={{
            root: 'w-full',
            month: 'flex w-full flex-col gap-2',
            weekdays: 'flex w-full',
            weekday: 'flex-1 min-w-0 text-center text-[0.8rem] font-normal text-muted-foreground select-none',
            week: 'mt-1 flex w-full',
            day: 'group/day relative flex min-w-0 flex-1 basis-0 flex-col items-stretch p-0 text-center select-none',
            today: 'rounded-xl bg-primary/20'
          }}
          month={calendarMonth}
          onMonthChange={onCalendarMonthChange}
          components={{
            DayButton: props => <MiniCalendarDayButton {...props} />
          }}
        />
      </div>

      <div className='p-4'>
        <Card className='gap-3 p-4'>
          <div className='flex items-center justify-between'>
            <span className='font-semibold'>Weekly Activity</span>
            <IconPlaceholder
              lucide='ChevronRightIcon'
              tabler='IconChevronRight'
              hugeicons='ArrowRight01Icon'
              phosphor='CaretRightIcon'
              remixicon='RiArrowRightSLine'
              className='text-muted-foreground size-4'
            />
          </div>

          <ChartContainer config={weekActivityChartConfig} className='h-28 w-full'>
            <BarChart
              accessibilityLayer
              data={WEEK_ACTIVITY}
              barSize={16}
              margin={{ left: -20, right: -10, bottom: -5 }}
            >
              <CartesianGrid vertical={false} strokeDasharray='4' stroke='var(--border)' />
              <XAxis
                dataKey='day'
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
              />
              <YAxis
                domain={[0, 10]}
                ticks={[0, 5, 10]}
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
              />
              <ChartTooltip cursor={{ fill: 'var(--muted)', radius: 4 }} content={<ChartTooltipContent hideLabel />} />
              <Bar
                dataKey='hours'
                radius={4}
                onClick={(_, index) => setActiveDayIndex(index)}
                className='cursor-pointer'
              >
                {WEEK_ACTIVITY.map((entry, index) => (
                  <Cell
                    key={entry.fullDay}
                    fill='var(--color-hours)'
                    fillOpacity={index === activeDayIndex ? 1 : 0.35}
                  />
                ))}
              </Bar>
            </BarChart>
          </ChartContainer>

          <div className='bg-muted/50 flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs'>
            <span
              className='size-1.5 shrink-0 rounded-full'
              style={{ backgroundColor: 'var(--chart-3)' }}
              aria-hidden='true'
            />
            <span className='text-foreground font-medium'>{activeDay.fullDay}</span>
            <span className='text-muted-foreground ml-auto'>{activeDay.hours}h logged</span>
          </div>
        </Card>
      </div>

      <div className='px-4 pb-4'>
        <Card className='gap-3 p-4'>
          <div className='flex items-center justify-between'>
            <span className='flex items-center gap-1.5 font-semibold'>
              <IconPlaceholder
                lucide='TargetIcon'
                tabler='IconTarget'
                hugeicons='TargetIcon'
                phosphor='TargetIcon'
                remixicon='RiFocus2Line'
                className='text-primary size-4'
              />
              Weekly Goal
            </span>
            <Badge variant='secondary' className='bg-green-600/15 text-green-700 dark:text-green-300'>
              On track
            </Badge>
          </div>

          <Progress value={focusGoalPercent} className='*:data-[slot=progress-track]:h-1.5' />

          <p className='text-muted-foreground text-xs'>
            <span className='text-foreground font-semibold'>{FOCUS_GOAL.current}h</span> of {FOCUS_GOAL.target}h goal ·{' '}
            {FOCUS_GOAL.target - FOCUS_GOAL.current}h to go
          </p>
        </Card>
      </div>

      <div className='px-4 pb-4'>
        <Card className='gap-3 p-4'>
          <div className='flex items-center justify-between'>
            <span className='flex items-center gap-1.5 font-semibold'>
              <IconPlaceholder
                lucide='RocketIcon'
                tabler='IconRocket'
                hugeicons='RocketIcon'
                phosphor='RocketIcon'
                remixicon='RiRocketLine'
                className='text-primary size-4'
              />
              Next Release
            </span>
            <Badge variant='secondary'>{NEXT_RELEASE.version}</Badge>
          </div>

          <div className='grid grid-cols-3 gap-2 text-center'>
            <div className='bg-muted flex flex-col gap-0.5 rounded-lg p-2'>
              <span className='text-lg font-semibold tabular-nums'>{countdown.hours.toString().padStart(2, '0')}</span>
              <span className='text-muted-foreground text-[10px] font-medium tracking-wide uppercase'>Hours</span>
            </div>
            <div className='bg-muted flex flex-col gap-0.5 rounded-lg p-2'>
              <span className='text-lg font-semibold tabular-nums'>
                {countdown.minutes.toString().padStart(2, '0')}
              </span>
              <span className='text-muted-foreground text-[10px] font-medium tracking-wide uppercase'>Mins</span>
            </div>
            <div className='bg-muted flex flex-col gap-0.5 rounded-lg p-2'>
              <span className='text-lg font-semibold tabular-nums'>
                {countdown.seconds.toString().padStart(2, '0')}
              </span>
              <span className='text-muted-foreground text-[10px] font-medium tracking-wide uppercase'>Secs</span>
            </div>
          </div>
        </Card>
      </div>

      {mobileExtras && (
        <div className='flex flex-col gap-3 border-t p-4'>
          <span className='font-semibold'>Apps</span>
          <div className='flex items-center justify-between gap-1.5'>
            {RAIL_ITEMS.map(item => (
              <a
                key={item.label}
                href='#'
                onClick={event => event.preventDefault()}
                aria-label={item.label}
                title={item.label}
                className='hover:bg-accent flex size-9 items-center justify-center rounded-md'
              >
                {cloneElement(item.icon, { className: cn('size-5', item.colorClass) })}
              </a>
            ))}
          </div>
        </div>
      )}

      <div className='mt-auto flex items-center justify-between border-t p-4'>
        <Logo />
        {mobileExtras && (
          <a
            href='#'
            onClick={event => event.preventDefault()}
            aria-label='Log out'
            className='text-muted-foreground hover:bg-accent hover:text-accent-foreground flex size-9 items-center justify-center rounded-md'
          >
            <IconPlaceholder
              lucide='LogOutIcon'
              tabler='IconLogout'
              hugeicons='LogoutIcon'
              phosphor='SignOutIcon'
              remixicon='RiLogoutBoxLine'
              className='size-4'
            />
          </a>
        )}
      </div>
    </div>
  )
}

type RailItem = { label: string; colorClass?: string; icon: ReactElement<{ className?: string }> }

const RAIL_ITEMS: RailItem[] = [
  {
    label: 'Theme',
    colorClass: 'text-amber-500',
    icon: (
      <IconPlaceholder
        lucide='SunIcon'
        tabler='IconSun'
        hugeicons='Sun01Icon'
        phosphor='SunDimIcon'
        remixicon='RiSunLine'
      />
    )
  },
  {
    label: 'Checklist',
    colorClass: 'text-blue-600 dark:text-blue-400',
    icon: (
      <IconPlaceholder
        lucide='ListChecksIcon'
        tabler='IconListCheck'
        hugeicons='ListChecks'
        phosphor='ListChecksIcon'
        remixicon='RiListCheck'
      />
    )
  },
  {
    label: 'Contacts',
    colorClass: 'text-blue-600 dark:text-blue-400',
    icon: (
      <IconPlaceholder
        lucide='ContactIcon'
        tabler='IconAddressBook'
        hugeicons='ContactIcon'
        phosphor='AddressBookIcon'
        remixicon='RiContactsBookLine'
      />
    )
  },
  {
    label: 'Profile',
    colorClass: 'text-violet-600 dark:text-violet-400',
    icon: (
      <IconPlaceholder
        lucide='UserIcon'
        tabler='IconUser'
        hugeicons='User02Icon'
        phosphor='UserIcon'
        remixicon='RiUserLine'
      />
    )
  },
  {
    label: 'Settings',
    colorClass: undefined,
    icon: (
      <IconPlaceholder
        lucide='SettingsIcon'
        tabler='IconSettings'
        hugeicons='SettingsIcon'
        phosphor='GearIcon'
        remixicon='RiSettings3Line'
      />
    )
  },
  {
    label: 'Customize',
    colorClass: undefined,
    icon: (
      <IconPlaceholder
        lucide='PaletteIcon'
        tabler='IconPalette'
        hugeicons='PaintBoardIcon'
        phosphor='PaletteIcon'
        remixicon='RiPaletteLine'
      />
    )
  }
]

const RailNav = () => (
  <nav className='flex flex-col items-center gap-1'>
    {RAIL_ITEMS.map(item => (
      <a
        key={item.label}
        href='#'
        onClick={event => event.preventDefault()}
        aria-label={item.label}
        title={item.label}
        className='text-muted-foreground hover:bg-accent hover:text-accent-foreground flex size-9 items-center justify-center rounded-md'
      >
        {cloneElement(item.icon, { className: cn('size-4', item.colorClass) })}
      </a>
    ))}
  </nav>
)

const ApplicationShell = () => {
  const [view, setView] = useState<CalendarView>('month')
  const [currentDate, setCurrentDate] = useState<Date>(DEMO_DATE)
  const [calendarMonth, setCalendarMonth] = useState<Date>(DEMO_DATE)
  const [selectedUser, setSelectedUser] = useState<string>('')
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)

  const viewTitle = useMemo(() => {
    if (view === 'day') return format(currentDate, 'EEE, MMMM d, yyyy')

    return format(currentDate, 'MMMM yyyy')
  }, [currentDate, view])

  const goToToday = () => {
    setCurrentDate(DEMO_DATE)
    setCalendarMonth(DEMO_DATE)
  }

  const goToPrevious = () => {
    setCurrentDate(current => {
      if (view === 'month') return subMonths(current, 1)
      if (view === 'week') return subWeeks(current, 1)

      return addDays(current, -1)
    })
  }

  const goToNext = () => {
    setCurrentDate(current => {
      if (view === 'month') return addMonths(current, 1)
      if (view === 'week') return addWeeks(current, 1)

      return addDays(current, 1)
    })
  }

  const selectedUserLabel = CALENDAR_USERS.find(user => user.id === selectedUser)?.name ?? 'All'

  return (
    <div className='bg-card flex h-dvh w-full p-2.5'>
      <div className='relative flex min-h-0 flex-1 overflow-hidden rounded-xl border'>
        <aside
          className={cn(
            'bg-sidebar hidden shrink-0 flex-col overflow-hidden border-r transition-[width,border-color] duration-200 ease-linear lg:flex',
            isSidebarOpen ? 'w-[270px]' : 'w-0 border-r-0'
          )}
        >
          <CalendarSidebarContent
            calendarMonth={calendarMonth}
            onCalendarMonthChange={setCalendarMonth}
            onCollapse={() => setIsSidebarOpen(false)}
          />
        </aside>

        <main className='flex min-w-0 flex-1 flex-col'>
          <div className='flex flex-nowrap items-center gap-2 border-b p-2 sm:p-4'>
            <div className='flex min-w-0 items-center gap-1 sm:gap-2'>
              <Sheet>
                <SheetTrigger
                  render={
                    <Button
                      variant='outline'
                      size='icon'
                      className='lg:hidden'
                      aria-label='Open menu'
                      title='Open menu'
                    >
                      <IconPlaceholder
                        lucide='MenuIcon'
                        tabler='IconMenu2'
                        hugeicons='Menu01Icon'
                        phosphor='ListIcon'
                        remixicon='RiMenuLine'
                      />
                    </Button>
                  }
                />
                <SheetContent
                  side='left'
                  className='flex max-w-80! flex-col overflow-hidden p-0'
                  showCloseButton={false}
                >
                  <SheetHeader className='sr-only'>
                    <SheetTitle>Calendar menu</SheetTitle>
                    <SheetDescription>Displays the mobile calendar navigation menu.</SheetDescription>
                  </SheetHeader>
                  <CalendarSidebarContent
                    calendarMonth={calendarMonth}
                    onCalendarMonthChange={setCalendarMonth}
                    mobileExtras={{ onGoToToday: goToToday }}
                  />
                </SheetContent>
              </Sheet>
              {!isSidebarOpen && (
                <Button
                  variant='outline'
                  size='icon'
                  className='hidden lg:inline-flex'
                  onClick={() => setIsSidebarOpen(true)}
                  aria-label='Expand sidebar'
                >
                  <IconPlaceholder
                    lucide='PanelLeftIcon'
                    tabler='IconLayoutSidebar'
                    hugeicons='PanelLeftIcon'
                    phosphor='SidebarSimpleIcon'
                    remixicon='RiSideBarLine'
                    className='size-4'
                  />
                </Button>
              )}
              <Button variant='outline' className='hidden sm:inline-flex' onClick={goToToday}>
                <IconPlaceholder
                  lucide='CalendarClockIcon'
                  tabler='IconCalendarClock'
                  hugeicons='Calendar01Icon'
                  phosphor='CalendarCheckIcon'
                  remixicon='RiCalendarScheduleLine'
                />
                <span className='max-sm:sr-only'>Today</span>
              </Button>
            </div>

            <div className='flex min-w-0 shrink items-center justify-center gap-1'>
              <Button variant='ghost' size='icon-sm' className='shrink-0' onClick={goToPrevious} aria-label='Previous'>
                <IconPlaceholder
                  lucide='ChevronLeftIcon'
                  tabler='IconChevronLeft'
                  hugeicons='ArrowLeft01Icon'
                  phosphor='CaretLeftIcon'
                  remixicon='RiArrowLeftSLine'
                />
              </Button>
              <h1 className='min-w-0 truncate text-center text-sm font-semibold sm:min-w-[150px] sm:text-lg md:text-xl'>
                {viewTitle}
              </h1>
              <Button variant='ghost' size='icon-sm' className='shrink-0' onClick={goToNext} aria-label='Next'>
                <IconPlaceholder
                  lucide='ChevronRightIcon'
                  tabler='IconChevronRight'
                  hugeicons='ArrowRight01Icon'
                  phosphor='CaretRightIcon'
                  remixicon='RiArrowRightSLine'
                />
              </Button>
            </div>

            <div className='flex min-w-0 flex-1 shrink-0 items-center justify-end gap-2'>
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button variant='outline' className='hidden sm:inline-flex'>
                      <div className='flex -space-x-2'>
                        {CALENDAR_USERS.slice(0, 3).map(user => {
                          const isActive = selectedUser === '' || selectedUser === user.id

                          return (
                            <Avatar
                              key={user.id}
                              size='sm'
                              className={cn(
                                'ring-background ring-2 transition-opacity',
                                !isActive ? 'opacity-30' : 'z-1'
                              )}
                            >
                              <AvatarImage src={`https://cdn.shadcnstudio.com/ss-assets/avatar/${user.avatar}`} />
                              <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                          )
                        })}
                      </div>
                      <span className='max-sm:sr-only'>{selectedUserLabel}</span>
                      <IconPlaceholder
                        lucide='ChevronDownIcon'
                        tabler='IconChevronDown'
                        hugeicons='ArrowDown01Icon'
                        phosphor='CaretDownIcon'
                        remixicon='RiArrowDownSLine'
                        className='-me-1 opacity-60'
                      />
                    </Button>
                  }
                />
                <DropdownMenuContent align='end' className='min-w-40'>
                  <DropdownMenuItem onClick={() => setSelectedUser('')}>
                    All
                    {selectedUser === '' && (
                      <IconPlaceholder
                        lucide='CheckIcon'
                        tabler='IconCheck'
                        hugeicons='Tick02Icon'
                        phosphor='CheckIcon'
                        remixicon='RiCheckLine'
                        className='ml-auto size-4'
                      />
                    )}
                  </DropdownMenuItem>
                  {CALENDAR_USERS.map(user => (
                    <DropdownMenuItem key={user.id} onClick={() => setSelectedUser(user.id)}>
                      <Avatar size='sm'>
                        <AvatarImage src={`https://cdn.shadcnstudio.com/ss-assets/avatar/${user.avatar}`} />
                        <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      {user.name}
                      {selectedUser === user.id && (
                        <IconPlaceholder
                          lucide='CheckIcon'
                          tabler='IconCheck'
                          hugeicons='Tick02Icon'
                          phosphor='CheckIcon'
                          remixicon='RiCheckLine'
                          className='ml-auto size-4'
                        />
                      )}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button variant='outline' className='max-sm:h-8!'>
                      <span>{view.charAt(0).toUpperCase() + view.slice(1)}</span>
                      <IconPlaceholder
                        lucide='ChevronDownIcon'
                        tabler='IconChevronDown'
                        hugeicons='ArrowDown01Icon'
                        phosphor='CaretDownIcon'
                        remixicon='RiArrowDownSLine'
                        className='-me-1 opacity-60'
                      />
                    </Button>
                  }
                />
                <DropdownMenuContent align='end' className='min-w-32'>
                  <DropdownMenuItem onClick={() => setView('month')}>
                    Month <DropdownMenuShortcut>M</DropdownMenuShortcut>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setView('week')}>
                    Week <DropdownMenuShortcut>W</DropdownMenuShortcut>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setView('day')}>
                    Day <DropdownMenuShortcut>D</DropdownMenuShortcut>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <div className='flex min-h-0 flex-1 flex-col overflow-y-auto'>
            <div className='flex-1 p-4'>
              <Card className='h-250'>
                <CardContent className='h-full'>
                  <div className='h-full rounded-md border bg-[repeating-linear-gradient(45deg,var(--muted),var(--muted)_1px,var(--card)_2px,var(--card)_15px)]' />
                </CardContent>
              </Card>
            </div>
            <footer className='flex shrink-0 items-center justify-between gap-3 px-4 py-3 max-md:flex-col sm:px-6 md:gap-6'>
              <p className='text-muted-foreground text-sm text-balance max-md:text-center'>
                {`©${new Date().getFullYear()}`}{' '}
                <a href='#' className='text-primary'>
                  shadcn/studio
                </a>
                , Made for better web design
              </p>
              <div className='text-muted-foreground *:hover:text-primary flex flex-wrap items-center gap-3 text-sm whitespace-nowrap min-[450px]:gap-4'>
                <a href='#'>Help Center</a>
                <a href='#'>Integrations</a>
                <a href='#'>Privacy</a>
              </div>
            </footer>
          </div>
        </main>

        <nav className='hidden w-14 shrink-0 flex-col items-center justify-between border-l py-4 lg:flex'>
          <RailNav />
          <a
            href='#'
            onClick={event => event.preventDefault()}
            aria-label='Log out'
            title='Log out'
            className='bg-foreground text-background flex size-9 items-center justify-center rounded-full'
          >
            <IconPlaceholder
              lucide='LogOutIcon'
              tabler='IconLogout'
              hugeicons='LogoutIcon'
              phosphor='SignOutIcon'
              remixicon='RiLogoutBoxLine'
              className='size-4'
            />
          </a>
        </nav>
      </div>
    </div>
  )
}

export default ApplicationShell
