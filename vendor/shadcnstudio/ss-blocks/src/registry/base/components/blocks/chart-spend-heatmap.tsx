'use client'

// Third-party Imports
import { format, getDay } from 'date-fns'

// Component Imports
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

export interface SpendHeatmapDay {
  date: Date
  amount: number
}

export interface SpendHeatmapChartProps {
  title?: string
  description?: string
  data: SpendHeatmapDay[]
  className?: string
}

const WEEKDAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

const currencyFormatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

// Quantile-based buckets so intensity reflects where a day falls in the actual
// spread of the data, rather than a linear ratio that a single outlier day would wash out
const getIntensityClassName = (amount: number, sortedNonZeroAmounts: number[]) => {
  if (amount === 0) return 'bg-muted'

  const rank = sortedNonZeroAmounts.findIndex(value => value >= amount) / sortedNonZeroAmounts.length

  if (rank >= 0.75) return 'bg-chart-1'
  if (rank >= 0.5) return 'bg-chart-1/75'
  if (rank >= 0.25) return 'bg-chart-1/50'

  return 'bg-chart-1/25'
}

const SpendHeatmapChart = ({ title = 'Daily Spend', description, data, className }: SpendHeatmapChartProps) => {
  const sortedNonZeroAmounts = data
    .map(day => day.amount)
    .filter(amount => amount > 0)
    .sort((a, b) => a - b)

  // Place each day at its real (week, weekday) position so columns line up like a calendar
  const firstWeekday = getDay(data[0]?.date ?? new Date())
  const weekCount = Math.ceil((firstWeekday + data.length) / 7)

  const weeks: (typeof data)[number][][] = Array.from({ length: weekCount }, () => [])

  data.forEach((day, index) => {
    const position = firstWeekday + index
    const week = Math.floor(position / 7)

    weeks[week][getDay(day.date)] = day
  })

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>
          {description ?? `Last ${data.length} days — darker cells mean more spent that day`}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <TooltipProvider delay={0}>
          <div className='flex gap-2 overflow-x-auto pb-1'>
            <div className='flex flex-col gap-3.5'>
              {WEEKDAY_LABELS.map((label, index) => (
                <span
                  key={index}
                  className='text-muted-foreground flex size-3.75 items-center justify-center text-xs leading-none'
                >
                  {label}
                </span>
              ))}
            </div>
            {weeks.map((week, weekIndex) => (
              <div key={weekIndex} className='flex flex-col gap-3.5'>
                {WEEKDAY_LABELS.map((_, weekdayIndex) => {
                  const day = week[weekdayIndex]

                  if (!day) return <div key={weekdayIndex} className='size-3.75' />

                  return (
                    <Tooltip key={day.date.toISOString()}>
                      <TooltipTrigger
                        render={
                          <div
                            className={`size-3.75 rounded-sm ${getIntensityClassName(day.amount, sortedNonZeroAmounts)}`}
                          />
                        }
                      />
                      <TooltipContent>
                        {format(day.date, 'MMM d, yyyy')} — {currencyFormatter.format(day.amount)}
                      </TooltipContent>
                    </Tooltip>
                  )
                })}
              </div>
            ))}
          </div>
        </TooltipProvider>
      </CardContent>
    </Card>
  )
}

export default SpendHeatmapChart
