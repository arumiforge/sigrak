'use client'

import type { ReactNode } from 'react'
import { useMemo, useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

import { cn } from '@/lib/utils'

export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'

export type ReleaseStatus = 'On track' | 'Needs review' | 'Blocked' | 'No activity'

export type DailyReadiness = {
  score: number | null
  label: 'Build' | 'QA' | 'Design' | 'Docs' | 'Launch' | 'Review' | 'Offline'
  status: ReleaseStatus
  note: string
}

export type WeekReadiness = Record<DayKey, DailyReadiness>

export type SquadReadiness = {
  id: string
  squad: string
  owner: string
  track: 'Mobile' | 'Platform' | 'Growth' | 'Data'
  phase: 'Discovery' | 'Build' | 'QA' | 'Launch'
  risk: 'Low' | 'Medium' | 'High'
  days: WeekReadiness
}

const dayKeys: DayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']

const dayNames: Record<DayKey, string> = {
  mon: 'Mon',
  tue: 'Tue',
  wed: 'Wed',
  thu: 'Thu',
  fri: 'Fri',
  sat: 'Sat',
  sun: 'Sun'
}

const idleWeek: WeekReadiness = {
  mon: { score: null, label: 'Offline', status: 'No activity', note: 'No release activity scheduled for this week' },
  tue: { score: null, label: 'Offline', status: 'No activity', note: 'No release activity scheduled for this week' },
  wed: { score: null, label: 'Offline', status: 'No activity', note: 'No release activity scheduled for this week' },
  thu: { score: null, label: 'Offline', status: 'No activity', note: 'No release activity scheduled for this week' },
  fri: { score: null, label: 'Offline', status: 'No activity', note: 'No release activity scheduled for this week' },
  sat: { score: null, label: 'Offline', status: 'No activity', note: 'No release activity scheduled for this week' },
  sun: { score: null, label: 'Offline', status: 'No activity', note: 'No release activity scheduled for this week' }
}

const DEFAULT_SELECTED_DATE = new Date(2026, 9, 13)
const PREVIOUS_WEEK_KEY = '2026-10-05'
const CURRENT_WEEK_KEY = '2026-10-12'
const NEXT_WEEK_KEY = '2026-10-19'
const monthFormatter = new Intl.DateTimeFormat('en-US', { month: 'short' })

const pad = (value: number) => String(value).padStart(2, '0')

const addDays = (date: Date, days: number) => {
  const next = new Date(date)

  next.setDate(next.getDate() + days)

  return next
}

const startOfWeek = (date: Date) => {
  const next = new Date(date)
  const day = next.getDay()
  const offset = day === 0 ? -6 : 1 - day

  next.setHours(0, 0, 0, 0)
  next.setDate(next.getDate() + offset)

  return next
}

const toWeekKey = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

const formatDayLabel = (date: Date, key: DayKey) =>
  `${dayNames[key]}, ${monthFormatter.format(date)} ${pad(date.getDate())}`

const formatRangeLabel = (weekStart: Date) => {
  const weekEnd = addDays(weekStart, 6)
  const startMonth = monthFormatter.format(weekStart)
  const endMonth = monthFormatter.format(weekEnd)

  if (startMonth === endMonth) return `${startMonth} ${pad(weekStart.getDate())} - ${pad(weekEnd.getDate())}`

  return `${startMonth} ${pad(weekStart.getDate())} - ${endMonth} ${pad(weekEnd.getDate())}`
}

const getWeekDays = (weekStart: Date): { key: DayKey; label: string; shortLabel: string }[] =>
  dayKeys.map((key, index) => {
    const date = addDays(weekStart, index)

    return {
      key,
      label: formatDayLabel(date, key),
      shortLabel: dayNames[key]
    }
  })

const getStatusFromScore = (score: number | null, fallback: ReleaseStatus): ReleaseStatus => {
  if (score === null) return 'No activity'
  if (fallback === 'Blocked' && score < 65) return 'Blocked'
  if (score < 58) return 'Blocked'
  if (score < 76) return 'Needs review'

  return 'On track'
}

const adjustWeek = (days: WeekReadiness, adjustment: number, notePrefix: string): WeekReadiness => {
  return dayKeys.reduce((week, key, index) => {
    const day = days[key]

    if (day.score === null) {
      week[key] = day

      return week
    }

    const score = Math.max(38, Math.min(96, day.score + adjustment + ((index % 3) - 1) * 2))

    week[key] = {
      ...day,
      score,
      status: getStatusFromScore(score, day.status),
      note: `${notePrefix}: ${day.note}`
    }

    return week
  }, {} as WeekReadiness)
}

const getWeekData = (squad: SquadReadiness, weekKey: string) => {
  if (weekKey === CURRENT_WEEK_KEY) return squad.days
  if (weekKey === PREVIOUS_WEEK_KEY) return adjustWeek(squad.days, -6, 'Previous week')
  if (weekKey === NEXT_WEEK_KEY) return adjustWeek(squad.days, 4, 'Next week')

  return idleWeek
}

const PAGE_SIZE_ITEMS = [
  { label: '5', value: '5' },
  { label: '7', value: '7' },
  { label: '10', value: '10' }
]

const ALL_TRACKS = 'All tracks'
const ALL_PHASES = 'All phases'
const ALL_RISKS = 'All risks'

const statusTone: Record<ReleaseStatus, { accent: string; label: string }> = {
  'On track': {
    accent: 'bg-emerald-600 dark:bg-emerald-400',
    label: 'Stable'
  },
  'Needs review': {
    accent: 'bg-sky-600 dark:bg-sky-400',
    label: 'Review'
  },
  Blocked: {
    accent: 'bg-amber-600 dark:bg-amber-400',
    label: 'Blocked'
  },
  'No activity': {
    accent: 'bg-muted-foreground/40',
    label: 'Idle'
  }
}

const trackBadge: Record<SquadReadiness['track'], { className: string; icon: ReactNode }> = {
  Mobile: {
    className: 'bg-sky-600/10 text-sky-600 dark:text-sky-400',
    icon: (
      <IconPlaceholder
        lucide='SmartphoneIcon'
        tabler='IconDeviceMobile'
        hugeicons='SmartPhone01Icon'
        phosphor='DeviceMobileIcon'
        remixicon='RiSmartphoneLine'
        className='size-4.5'
      />
    )
  },
  Platform: {
    className: 'bg-violet-600/10 text-violet-600 dark:text-violet-400',
    icon: (
      <IconPlaceholder
        lucide='LayersIcon'
        tabler='IconLayersIntersect'
        hugeicons='Layers01Icon'
        phosphor='StackIcon'
        remixicon='RiStackLine'
        className='size-4.5'
      />
    )
  },
  Growth: {
    className: 'bg-emerald-600/10 text-emerald-600 dark:text-emerald-400',
    icon: (
      <IconPlaceholder
        lucide='TrendingUpIcon'
        tabler='IconTrendingUp'
        hugeicons='TradeUpIcon'
        phosphor='TrendUpIcon'
        remixicon='RiLineChartLine'
        className='size-4.5'
      />
    )
  },
  Data: {
    className: 'bg-amber-600/10 text-amber-600 dark:text-amber-400',
    icon: (
      <IconPlaceholder
        lucide='DatabaseIcon'
        tabler='IconDatabase'
        hugeicons='DatabaseIcon'
        phosphor='DatabaseIcon'
        remixicon='RiDatabase2Line'
        className='size-4.5'
      />
    )
  }
}

const getMetric = (day: DailyReadiness) => {
  if (day.score === null) return 'No activity'

  if (day.status === 'Blocked') return day.score < 55 ? '1 blocker' : '2 risks'
  if (day.label === 'Build') return `${Math.max(4, Math.round(day.score / 7))} PRs`
  if (day.label === 'QA') return `${Math.max(3, Math.round(day.score / 9))} tests`
  if (day.label === 'Design') return `${Math.max(2, Math.round(day.score / 18))} flows`
  if (day.label === 'Docs') return `${Math.max(2, Math.round(day.score / 20))} notes`
  if (day.label === 'Launch') return `${Math.max(3, Math.round(day.score / 12))} checks`

  return `${Math.max(1, Math.round((100 - day.score) / 14))} risks`
}

const getAverageScore = (days: WeekReadiness) => {
  const scores = Object.values(days)
    .map(day => day.score)
    .filter((score): score is number => typeof score === 'number')

  if (!scores.length) return 0

  return Math.round(scores.reduce((total, score) => total + score, 0) / scores.length)
}

const getTrend = (days: WeekReadiness) => {
  const scores = Object.values(days)
    .map(day => day.score)
    .filter((score): score is number => typeof score === 'number')

  if (scores.length < 2) return 0

  return scores[scores.length - 1] - scores[0]
}

const getFocus = (days: WeekReadiness, risk: SquadReadiness['risk']) => {
  const entries = Object.values(days)
  const blocked = entries.filter(day => day.status === 'Blocked').length
  const review = entries.filter(day => day.status === 'Needs review').length
  const active = entries.filter(day => day.score !== null).length

  if (!active) return { label: 'Standby', detail: 'No work planned', tone: 'muted', actionable: false }

  if (blocked) {
    return {
      label: 'Resolve blocker',
      detail: `${blocked} open blocker${blocked > 1 ? 's' : ''}`,
      tone: 'warning',
      actionable: true
    }
  }

  if (risk === 'High')
    return {
      label: 'Resolve blocker',
      detail: 'High risk track',
      tone: 'warning',
      actionable: true
    }
  if (review >= 2)
    return {
      label: 'Needs review',
      detail: `${review} pending days`,
      tone: 'review',
      actionable: true
    }

  return {
    label: 'On track',
    detail: 'Plan is steady',
    tone: 'ready',
    actionable: false
  }
}

const DailyCell = ({
  day,
  dayLabel,
  isWeekend = false
}: {
  day: DailyReadiness
  dayLabel: string
  isWeekend?: boolean
}) => {
  const isIdle = day.score === null
  const tone = statusTone[day.status]

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant='ghost'
            className={cn(
              'focus-visible:ring-ring/50 bg-background hover:bg-muted/40 ring-border relative mx-auto flex h-15 w-full items-center overflow-hidden rounded-md border-0 text-left shadow-none ring transition-colors',
              isWeekend && 'border-muted-foreground/20 text-muted-foreground hover:bg-muted/20 bg-transparent'
            )}
          />
        }
      >
        <span className={cn('absolute inset-y-0 left-0 w-0.75', tone.accent)} />
        {isIdle ? (
          <span className='text-muted-foreground flex w-full items-center justify-center gap-1 pl-1 text-xs font-medium'>
            <div className='bg-primary/40 block size-1.25 rounded-full'></div>
            Idle
          </span>
        ) : (
          <span className='flex w-full min-w-0 flex-col justify-center gap-0.5'>
            <span className='text-[13px] font-semibold tabular-nums'>{getMetric(day)}</span>
            <span className='text-muted-foreground text-[11px] leading-3 whitespace-normal'>
              {day.label} · {tone.label}
            </span>
          </span>
        )}
      </TooltipTrigger>
      <TooltipContent className='px-3 py-2'>
        <div className='grid gap-1'>
          <div className='flex items-center gap-2 text-sm font-medium'>
            <span>{dayLabel}</span>
            <span className='text-background/70'>{getMetric(day)}</span>
          </div>
          <div className='text-background/80 text-xs'>{day.note}</div>
        </div>
      </TooltipContent>
    </Tooltip>
  )
}

const ReleaseReadinessDatatable = ({ data }: { data: SquadReadiness[] }) => {
  const [track, setTrack] = useState(ALL_TRACKS)
  const [phase, setPhase] = useState(ALL_PHASES)
  const [risk, setRisk] = useState(ALL_RISKS)
  const [pageSize, setPageSize] = useState(5)
  const [pageIndex, setPageIndex] = useState(0)
  const [selectedDate, setSelectedDate] = useState(DEFAULT_SELECTED_DATE)
  const [calendarOpen, setCalendarOpen] = useState(false)

  const filteredData = useMemo(() => {
    return data.filter(item => {
      const matchesTrack = track === ALL_TRACKS || item.track === track
      const matchesPhase = phase === ALL_PHASES || item.phase === phase
      const matchesRisk = risk === ALL_RISKS || item.risk === risk

      return matchesTrack && matchesPhase && matchesRisk
    })
  }, [data, phase, risk, track])

  const pageCount = Math.max(1, Math.ceil(filteredData.length / pageSize))
  const safePageIndex = Math.min(pageIndex, pageCount - 1)
  const visibleData = filteredData.slice(safePageIndex * pageSize, safePageIndex * pageSize + pageSize)
  const startRow = filteredData.length ? safePageIndex * pageSize + 1 : 0
  const endRow = Math.min((safePageIndex + 1) * pageSize, filteredData.length)
  const weekStart = startOfWeek(selectedDate)
  const weekKey = toWeekKey(weekStart)
  const dayColumns = getWeekDays(weekStart)
  const rangeLabel = formatRangeLabel(weekStart)

  const updateFilter = (setter: (value: string) => void, value: string | null, fallback: string) => {
    setter(value ?? fallback)
    setPageIndex(0)
  }

  return (
    <TooltipProvider>
      <div className='overflow-hidden rounded-lg'>
        <div className='flex items-start justify-between gap-4 border-b px-4 py-3'>
          <div>
            <h3 className='text-sm font-semibold'>Release readiness</h3>
            <p className='text-muted-foreground text-xs'>Weekly launch health by squad</p>
          </div>
          <Button className='shrink-0 gap-1.5'>
            <IconPlaceholder
              lucide='ClipboardCheckIcon'
              tabler='IconClipboardCheck'
              hugeicons='TaskDone01Icon'
              phosphor='ClipboardTextIcon'
              remixicon='RiTaskLine'
              className='size-3.5'
            />
            Review plan
          </Button>
        </div>

        <div className='flex flex-col gap-3 border-b p-3 lg:flex-row lg:items-center lg:justify-between'>
          <div className='grid gap-2 sm:grid-cols-3 md:flex md:flex-wrap'>
            <Select value={track} onValueChange={(value: string | null) => updateFilter(setTrack, value, ALL_TRACKS)}>
              <SelectTrigger className='w-full sm:w-44'>
                <SelectValue placeholder='Track' />
              </SelectTrigger>
              <SelectContent align='start'>
                <SelectGroup>
                  <SelectItem value={ALL_TRACKS}>All tracks</SelectItem>
                  <SelectItem value='Mobile'>Mobile</SelectItem>
                  <SelectItem value='Platform'>Platform</SelectItem>
                  <SelectItem value='Growth'>Growth</SelectItem>
                  <SelectItem value='Data'>Data</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
            <Select value={phase} onValueChange={(value: string | null) => updateFilter(setPhase, value, ALL_PHASES)}>
              <SelectTrigger className='w-full sm:w-44'>
                <SelectValue placeholder='Phase' />
              </SelectTrigger>
              <SelectContent align='start'>
                <SelectGroup>
                  <SelectItem value={ALL_PHASES}>All phases</SelectItem>
                  <SelectItem value='Discovery'>Discovery</SelectItem>
                  <SelectItem value='Build'>Build</SelectItem>
                  <SelectItem value='QA'>QA</SelectItem>
                  <SelectItem value='Launch'>Launch</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
            <Select value={risk} onValueChange={(value: string | null) => updateFilter(setRisk, value, ALL_RISKS)}>
              <SelectTrigger className='w-full sm:w-44'>
                <SelectValue placeholder='Risk' />
              </SelectTrigger>
              <SelectContent align='start'>
                <SelectGroup>
                  <SelectItem value={ALL_RISKS}>All risks</SelectItem>
                  <SelectItem value='Low'>Low</SelectItem>
                  <SelectItem value='Medium'>Medium</SelectItem>
                  <SelectItem value='High'>High</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className='flex items-center justify-between rounded-md border sm:w-fit md:justify-start'>
            <Button
              variant='ghost'
              size='icon'
              aria-label='Previous week'
              className='size-8 rounded-none border-r'
              onClick={() => setSelectedDate(addDays(weekStart, -7))}
            >
              <IconPlaceholder
                lucide='ChevronLeftIcon'
                tabler='IconChevronLeft'
                hugeicons='ArrowLeft01Icon'
                phosphor='CaretLeftIcon'
                remixicon='RiArrowLeftSLine'
                className='size-4'
              />
            </Button>
            <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
              <PopoverTrigger
                render={
                  <Button
                    variant='ghost'
                    className='h-8 min-w-36 gap-2 rounded-none px-3 font-normal'
                    aria-label='Pick week'
                  />
                }
              >
                <span>{rangeLabel}</span>
                <IconPlaceholder
                  lucide='CalendarDaysIcon'
                  tabler='IconCalendar'
                  hugeicons='Calendar03Icon'
                  phosphor='CalendarBlankIcon'
                  remixicon='RiCalendarLine'
                  className='text-muted-foreground size-4'
                />
              </PopoverTrigger>
              <PopoverContent align='end' className='w-auto p-0'>
                <Calendar
                  mode='single'
                  selected={selectedDate}
                  defaultMonth={selectedDate}
                  onSelect={date => {
                    if (!date) return

                    setSelectedDate(date)
                    setCalendarOpen(false)
                  }}
                />
              </PopoverContent>
            </Popover>
            <Button
              variant='ghost'
              size='icon'
              aria-label='Next week'
              className='size-8 rounded-none border-l'
              onClick={() => setSelectedDate(addDays(weekStart, 7))}
            >
              <IconPlaceholder
                lucide='ChevronRightIcon'
                tabler='IconChevronRight'
                hugeicons='ArrowRight01Icon'
                phosphor='CaretRightIcon'
                remixicon='RiArrowRightSLine'
                className='size-4'
              />
            </Button>
          </div>
        </div>

        <Table className='min-w-285 border-0'>
          <TableHeader>
            <TableRow className='hover:bg-transparent'>
              <TableHead className='bg-background w-64 border-r'>Squad</TableHead>
              <TableHead className='w-42 border-r'>Scope</TableHead>
              {dayColumns.map(day => (
                <TableHead key={day.key} className='w-28 border-r text-center font-normal'>
                  <span className='hidden sm:inline'>{day.label}</span>
                  <span className='sm:hidden'>{day.shortLabel}</span>
                </TableHead>
              ))}
              <TableHead className='w-28 text-right'>Focus</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleData.map(squad => {
              const days = getWeekData(squad, weekKey)
              const average = getAverageScore(days)
              const trend = getTrend(days)
              const activeDays = Object.values(days).filter(day => day.score !== null).length
              const focus = getFocus(days, squad.risk)

              return (
                <TableRow key={squad.id} className='hover:bg-transparent'>
                  <TableCell className='bg-background border-r py-2'>
                    <div className='flex min-w-0 items-center gap-3'>
                      <div
                        className={cn(
                          'flex size-8.5 shrink-0 items-center justify-center rounded-md',
                          trackBadge[squad.track].className
                        )}
                      >
                        {trackBadge[squad.track].icon}
                      </div>
                      <div className='min-w-0 flex-1'>
                        <div className='truncate text-[13px] font-medium'>{squad.squad}</div>
                        <div className='text-muted-foreground truncate text-[11px]'>
                          {squad.owner} · {activeDays} days
                        </div>
                      </div>
                      <div className='shrink-0 text-right'>
                        <div className='text-[13px] font-semibold tabular-nums'>{average}%</div>
                        <div
                          className={cn(
                            'flex items-center justify-end gap-0.5 text-[11px] font-medium tabular-nums',
                            trend < 0 ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'
                          )}
                        >
                          {trend < 0 ? (
                            <IconPlaceholder
                              lucide='TrendingDownIcon'
                              tabler='IconTrendingDown'
                              hugeicons='TradeDownIcon'
                              phosphor='TrendDownIcon'
                              remixicon='RiLineChartLine'
                              className='size-3'
                            />
                          ) : (
                            <IconPlaceholder
                              lucide='TrendingUpIcon'
                              tabler='IconTrendingUp'
                              hugeicons='TradeUpIcon'
                              phosphor='TrendUpIcon'
                              remixicon='RiLineChartLine'
                              className='size-3'
                            />
                          )}
                          {trend > 0 ? '+' : ''}
                          {trend}%
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className='border-r'>
                    <div className='flex min-w-0 flex-col gap-1 text-[13px]'>
                      <div className='truncate font-medium'>
                        {squad.track} <span className='text-muted-foreground font-normal'>›</span> {squad.phase}
                      </div>
                      <div className='text-muted-foreground flex items-center gap-1.5 text-[11px] font-medium'>
                        <span className='flex items-center gap-1'>
                          {[0, 1, 2].map(index => (
                            <span
                              key={index}
                              className={cn(
                                'bg-muted-foreground/25 size-1.5 rounded-full',
                                squad.risk === 'Low' && index < 1 && 'bg-emerald-600 dark:bg-emerald-400',
                                squad.risk === 'Medium' && index < 2 && 'bg-amber-600 dark:bg-amber-400',
                                squad.risk === 'High' && 'bg-destructive'
                              )}
                            />
                          ))}
                        </span>
                        {squad.risk} risk
                      </div>
                    </div>
                  </TableCell>
                  {dayColumns.map(day => (
                    <TableCell
                      key={day.key}
                      className={cn(
                        'border-r p-2 text-center',
                        (day.key === 'sat' || day.key === 'sun') && 'bg-muted/20'
                      )}
                    >
                      <DailyCell
                        day={days[day.key]}
                        dayLabel={day.label}
                        isWeekend={day.key === 'sat' || day.key === 'sun'}
                      />
                    </TableCell>
                  ))}
                  <TableCell className='py-2 text-right'>
                    <div className='ml-auto flex w-fit items-center justify-end gap-1.5 text-[13px] font-medium'>
                      <span
                        className={cn(
                          focus.tone === 'warning' && 'text-amber-600 dark:text-amber-400',
                          focus.tone === 'review' && 'text-sky-600 dark:text-sky-400',
                          focus.tone === 'ready' && 'text-emerald-600 dark:text-emerald-400',
                          focus.tone === 'muted' && 'text-muted-foreground'
                        )}
                      >
                        {focus.label}
                      </span>
                      {focus.tone === 'ready' && (
                        <IconPlaceholder
                          lucide='CheckIcon'
                          tabler='IconCheck'
                          hugeicons='Tick02Icon'
                          phosphor='CheckIcon'
                          remixicon='RiCheckLine'
                          className='size-3.5 text-emerald-600 dark:text-emerald-400'
                          aria-hidden='true'
                        />
                      )}
                    </div>
                    <div className='text-muted-foreground mt-0.5 text-[11px]'>{focus.detail}</div>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>

        <div className='flex flex-col items-center gap-3 border-t px-4 py-3 sm:flex-row sm:justify-between'>
          <div className='flex items-center gap-2 text-sm'>
            <span className='text-muted-foreground'>Rows per page</span>
            <Select
              value={String(pageSize)}
              onValueChange={(value: string | null) => {
                setPageSize(Number(value ?? 7))
                setPageIndex(0)
              }}
            >
              <SelectTrigger className='h-8 w-17.5'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent align='start' className='min-w-17.5'>
                <SelectGroup>
                  {PAGE_SIZE_ITEMS.map(item => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className='flex items-center justify-center gap-4 sm:justify-end'>
            <span className='text-muted-foreground text-sm'>
              {startRow} - {endRow} of {filteredData.length}
            </span>
            <div className='flex items-center gap-1'>
              <Button
                variant='ghost'
                size='icon'
                aria-label='Previous page'
                className='size-8'
                disabled={safePageIndex === 0}
                onClick={() => setPageIndex(index => Math.max(index - 1, 0))}
              >
                <IconPlaceholder
                  lucide='ChevronLeftIcon'
                  tabler='IconChevronLeft'
                  hugeicons='ArrowLeft01Icon'
                  phosphor='CaretLeftIcon'
                  remixicon='RiArrowLeftSLine'
                  className='size-4'
                />
              </Button>
              {Array.from({ length: pageCount }).map((_, index) => (
                <Button
                  key={index}
                  variant={safePageIndex === index ? 'secondary' : 'ghost'}
                  size='icon'
                  className='size-8'
                  onClick={() => setPageIndex(index)}
                >
                  {index + 1}
                </Button>
              ))}
              <Button
                variant='ghost'
                size='icon'
                aria-label='Next page'
                className='size-8'
                disabled={safePageIndex === pageCount - 1}
                onClick={() => setPageIndex(index => Math.min(index + 1, pageCount - 1))}
              >
                <IconPlaceholder
                  lucide='ChevronRightIcon'
                  tabler='IconChevronRight'
                  hugeicons='ArrowRight01Icon'
                  phosphor='CaretRightIcon'
                  remixicon='RiArrowRightSLine'
                  className='size-4'
                />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </TooltipProvider>
  )
}

export default ReleaseReadinessDatatable
