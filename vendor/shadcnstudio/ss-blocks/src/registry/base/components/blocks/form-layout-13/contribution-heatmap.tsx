'use client'

// React Imports
import { useId, useRef, useState, type KeyboardEvent } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

// Util Imports
import { cn } from '@/lib/utils'

// Data Imports
import {
  activityLabels,
  activityTypes,
  formatDay,
  heatmapYears,
  shiftDay,
  type ActivityType,
  type HeatmapData,
  type HeatmapDay,
  type HeatmapYear
} from './profile-data'

type Props = {
  data: HeatmapData
  year: HeatmapYear
  type: ActivityType
  includePrivate: boolean
  showOverview: boolean
  onYearChange: (year: HeatmapYear) => void
  onTypeChange: (type: ActivityType) => void
}

const levelClasses = ['bg-muted', 'bg-primary/25', 'bg-primary/50', 'bg-primary/75', 'bg-primary']
const yearItems = heatmapYears.map(option => ({ value: option, label: option }))
const weekdayLabels = ['', 'Mon', '', 'Wed', '', 'Fri', '']

const stats = (data: HeatmapData) => [
  {
    label: 'Total',
    value: data.total.toLocaleString('en-US'),
    hint: data.noun,
    icon: (
      <IconPlaceholder
        lucide='ActivityIcon'
        tabler='IconActivity'
        hugeicons='Activity03Icon'
        phosphor='PulseIcon'
        remixicon='RiPulseLine'
        className='size-4'
      />
    )
  },
  {
    label: 'Active days',
    value: String(data.activeDays),
    hint: 'with activity',
    icon: (
      <IconPlaceholder
        lucide='CalendarIcon'
        tabler='IconCalendar'
        hugeicons='Calendar04Icon'
        phosphor='CalendarBlankIcon'
        remixicon='RiCalendarLine'
        className='size-4'
      />
    )
  },
  {
    label: 'Current streak',
    value: `${data.currentStreak}d`,
    hint: 'in a row',
    icon: (
      <IconPlaceholder
        lucide='ZapIcon'
        tabler='IconBolt'
        hugeicons='FlashIcon'
        phosphor='LightningIcon'
        remixicon='RiFlashlightLine'
        className='size-4'
      />
    )
  },
  {
    label: 'Longest streak',
    value: `${data.longestStreak}d`,
    hint: 'this year',
    icon: (
      <IconPlaceholder
        lucide='AwardIcon'
        tabler='IconAward'
        hugeicons='StarAward02Icon'
        phosphor='MedalIcon'
        remixicon='RiAwardLine'
        className='size-4'
      />
    )
  }
]

const ContributionHeatmap = ({ data, year, type, includePrivate, showOverview, onYearChange, onTypeChange }: Props) => {
  const id = useId()
  const container = useRef<HTMLDivElement>(null)
  const [activeKey, setActiveKey] = useState<string | null>(null)
  const [hovered, setHovered] = useState<{ day: HeatmapDay; left: number; top: number; edge: number } | null>(null)

  const days = data.cells.filter((cell): cell is HeatmapDay => cell !== null && !cell.future)
  const lastKey = days[days.length - 1]?.key
  const focusKey = activeKey && days.some(day => day.key === activeKey) ? activeKey : lastKey

  const showTooltip = (day: HeatmapDay, element: HTMLElement) => {
    const box = container.current?.getBoundingClientRect()
    const rect = element.getBoundingClientRect()

    if (!box) return
    const left = rect.left - box.left + rect.width / 2

    setHovered({ day, left, top: rect.top - box.top - 6, edge: Math.min(Math.max(left / box.width, 0), 1) })
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const offsets: Record<string, number> = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 }
    const current = (event.target as HTMLElement).dataset.day
    const offset = offsets[event.key]

    if (!current || offset === undefined) return

    event.preventDefault()
    const next = shiftDay(current, offset)

    if (!days.some(day => day.key === next)) return
    setActiveKey(next)
    document.getElementById(`${id}-${next}`)?.focus()
  }

  return (
    <Card className='bg-muted/50 gap-0 py-0'>
      <CardHeader className='flex flex-wrap items-start justify-between gap-3 px-4 pt-4 pb-3'>
        <div className='space-y-1'>
          <CardTitle className='flex items-center gap-2 text-base font-semibold'>
            <IconPlaceholder
              lucide='ActivityIcon'
              tabler='IconActivity'
              hugeicons='Activity03Icon'
              phosphor='PulseIcon'
              remixicon='RiPulseLine'
              className='text-muted-foreground size-4'
            />
            Contribution Activity
          </CardTitle>
          <CardDescription>
            {data.total.toLocaleString('en-US')} {data.noun} in {year}
            {!includePrivate && ' · private work hidden'}
          </CardDescription>
        </div>
        <div className='flex flex-wrap items-center gap-2'>
          <Tabs value={type} onValueChange={value => onTypeChange(String(value) as ActivityType)}>
            <TabsList aria-label='Activity type' className='h-9! border'>
              {activityTypes.map(option => (
                <TabsTrigger
                  key={option}
                  value={option}
                  className='h-auto flex-none px-3 text-sm font-medium data-active:shadow-sm'
                >
                  {activityLabels[option]}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <Select
            items={yearItems}
            value={year}
            onValueChange={value => {
              if (value) onYearChange(value as HeatmapYear)
            }}
          >
            <SelectTrigger aria-label='Year' className='h-9! w-24 px-3 data-[size=default]:h-9'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent className='border-input border ring-0'>
              <SelectGroup className='p-1'>
                {heatmapYears.map(option => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent className='gap-0 space-y-4! px-3 pb-3'>
        {showOverview && (
          <dl className='grid grid-cols-2 gap-2 sm:grid-cols-4'>
            {stats(data).map(item => (
              <div
                key={item.label}
                className='bg-background flex items-center gap-2.5 rounded-lg border px-2.5 py-2.5 sm:gap-3 sm:px-3'
              >
                <span className='bg-primary/10 text-primary flex size-8 shrink-0 items-center justify-center rounded-lg'>
                  {item.icon}
                </span>
                <div className='min-w-0'>
                  <dt className='text-muted-foreground truncate text-xs'>{item.label}</dt>
                  <dd className='text-base leading-tight font-semibold'>
                    {item.value}{' '}
                    <span className='text-muted-foreground block text-xs font-normal sm:inline'>{item.hint}</span>
                  </dd>
                </div>
              </div>
            ))}
          </dl>
        )}

        <div ref={container} className='bg-background relative rounded-lg border p-4'>
          <div className='overflow-x-auto pb-2'>
            <div
              role='group'
              aria-label={`${activityLabels[type]} in ${year}`}
              onKeyDown={handleKeyDown}
              onMouseLeave={() => setHovered(null)}
              className='grid w-full gap-x-[3px] gap-y-1'
              style={{ gridTemplateColumns: `auto repeat(${data.weekCount}, minmax(0.75rem, 1fr))` }}
            >
              {weekdayLabels.map(
                (label, index) =>
                  label && (
                    <span
                      key={label}
                      aria-hidden='true'
                      className='text-muted-foreground flex items-center pr-2 text-xs leading-none'
                      style={{ gridColumn: 1, gridRow: index + 2 }}
                    >
                      {label}
                    </span>
                  )
              )}
              {data.monthLabels.map(month => (
                <span
                  key={`${month.label}-${month.week}`}
                  aria-hidden='true'
                  className='text-muted-foreground pb-1 text-xs leading-none whitespace-nowrap'
                  style={{ gridColumn: `${month.week + 2} / span 3`, gridRow: 1 }}
                >
                  {month.label}
                </span>
              ))}
              {data.cells.map((cell, index) => {
                if (!cell) return null

                const placement = { gridColumn: Math.floor(index / 7) + 2, gridRow: (index % 7) + 2 }

                return cell.future ? (
                  <span
                    key={cell.key}
                    aria-hidden='true'
                    className={cn('size-3 justify-self-center rounded-[3px]', levelClasses[0])}
                    style={placement}
                  />
                ) : (
                  <button
                    key={cell.key}
                    id={`${id}-${cell.key}`}
                    type='button'
                    data-day={cell.key}
                    tabIndex={cell.key === focusKey ? 0 : -1}
                    aria-label={`${cell.count} ${data.noun} on ${formatDay(cell.date)}`}
                    onMouseEnter={event => showTooltip(cell, event.currentTarget)}
                    onFocus={event => showTooltip(cell, event.currentTarget)}
                    onBlur={() => setHovered(null)}
                    className={cn(
                      'focus-visible:outline-ring size-3 justify-self-center rounded-[3px] outline-offset-2 focus-visible:outline-2',
                      levelClasses[cell.level]
                    )}
                    style={placement}
                  />
                )
              })}
            </div>
          </div>
          {hovered && (
            <div
              role='tooltip'
              className='bg-foreground text-background pointer-events-none absolute z-10 rounded-md px-3 py-1.5 text-xs whitespace-nowrap shadow-md'
              style={{ left: hovered.left, top: hovered.top, transform: `translate(-${hovered.edge * 100}%, -100%)` }}
            >
              <span className='font-semibold'>
                {hovered.day.count} {data.noun}
              </span>{' '}
              on {formatDay(hovered.day.date)}
            </div>
          )}

          <div className='mt-3 flex flex-wrap items-center justify-between gap-3'>
            <p role='status' aria-live='polite' className='text-muted-foreground text-sm'>
              {data.busiest ? (
                <>
                  Busiest day:{' '}
                  <span className='text-foreground font-medium'>
                    {data.busiest.count} {data.noun}
                  </span>{' '}
                  on {formatDay(data.busiest.date)}
                </>
              ) : (
                'No activity recorded for this period.'
              )}
            </p>
            <div className='flex items-center gap-1.5' aria-hidden='true'>
              <span className='text-muted-foreground text-xs'>Less</span>
              {levelClasses.map(level => (
                <span key={level} className={cn('size-3 rounded-[3px]', level)} />
              ))}
              <span className='text-muted-foreground text-xs'>More</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default ContributionHeatmap
