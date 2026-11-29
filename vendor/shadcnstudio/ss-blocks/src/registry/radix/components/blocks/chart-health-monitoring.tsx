'use client'

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import type { TooltipContentProps } from 'recharts'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { type ChartConfig, ChartContainer, ChartTooltip } from '@/components/ui/chart'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

const listItems = ['Export', 'Filter', 'Refresh']

type PipelineDataPoint = {
  month: string
  totalRuns: number
  successful: number
  failed: number
  avgDuration: number
}

const pipelineData: PipelineDataPoint[] = [
  { month: 'January', totalRuns: 312, successful: 289, failed: 23, avgDuration: 4.2 },
  { month: 'February', totalRuns: 278, successful: 251, failed: 27, avgDuration: 4.8 },
  { month: 'March', totalRuns: 395, successful: 374, failed: 21, avgDuration: 3.9 },
  { month: 'April', totalRuns: 340, successful: 318, failed: 22, avgDuration: 4.1 },
  { month: 'May', totalRuns: 420, successful: 401, failed: 19, avgDuration: 3.7 },
  { month: 'June', totalRuns: 365, successful: 344, failed: 21, avgDuration: 4.0 },
  { month: 'July', totalRuns: 448, successful: 432, failed: 16, avgDuration: 3.5 },
  { month: 'August', totalRuns: 390, successful: 371, failed: 19, avgDuration: 3.8 },
  { month: 'September', totalRuns: 355, successful: 330, failed: 25, avgDuration: 4.4 },
  { month: 'October', totalRuns: 470, successful: 452, failed: 18, avgDuration: 3.6 },
  { month: 'November', totalRuns: 510, successful: 491, failed: 19, avgDuration: 3.4 },
  { month: 'December', totalRuns: 485, successful: 468, failed: 17, avgDuration: 3.3 }
]

const pipelineConfig = {
  totalRuns: {
    label: 'Total Runs',
    color: 'var(--chart-2)'
  }
} satisfies ChartConfig

const CustomTooltip = ({ active, payload, label }: TooltipContentProps) => {
  if (!active || !payload?.length) return null

  const categoryPayload = payload[0]

  if (!categoryPayload) return null

  const currentIndex = pipelineData.findIndex(e => e.month === label)
  const currentEntry = pipelineData[currentIndex]
  const previousEntry = currentIndex > 0 ? pipelineData[currentIndex - 1] : undefined
  const prev = previousEntry?.totalRuns
  const current = categoryPayload.value as number
  const percentage = prev !== undefined && prev !== 0 ? ((current - prev) / prev) * 100 : undefined

  const successRate =
    currentEntry !== undefined && currentEntry.totalRuns > 0
      ? ((currentEntry.successful / currentEntry.totalRuns) * 100).toFixed(1)
      : null

  return (
    <div className='bg-background border-border rounded-xl border p-2.5 shadow-lg'>
      <div className='flex gap-2.5'>
        <span
          className='w-1.5 shrink-0 rounded-full'
          style={{ backgroundColor: categoryPayload.color ?? 'var(--chart-2)' }}
        />
        <div>
          <p className='text-muted-foreground text-sm'>{label}</p>
          <p className='text-foreground mt-2 text-sm font-semibold'>{current.toLocaleString()} pipeline runs</p>
          {successRate !== null && (
            <p className='text-muted-foreground mt-0.5 text-xs'>
              {successRate}% success &middot; {currentEntry?.failed} failed &middot; avg {currentEntry?.avgDuration}m
            </p>
          )}
          <div className='mt-1.5 flex items-center gap-1'>
            {percentage !== undefined ? (
              <Badge
                className={[
                  'rounded-sm',
                  percentage > 0
                    ? 'bg-green-600/20 text-green-600 dark:bg-green-400/20 dark:text-green-400'
                    : 'bg-destructive/20 text-destructive'
                ].join(' ')}
              >
                {percentage > 0 ? '+' : null}
                {percentage.toFixed(1)}%
              </Badge>
            ) : (
              <span className='bg-muted text-muted-foreground inline-flex rounded px-1.5 py-0.5 text-xs font-medium'>
                --
              </span>
            )}
            <span className='text-muted-foreground text-xs'>from prev. month</span>
          </div>
        </div>
      </div>
    </div>
  )
}

const HealthMonitoringCard = ({ className }: { className?: string }) => {
  return (
    <Card className={className}>
      <CardHeader className='flex justify-between border-b'>
        <div className='flex flex-col gap-1'>
          <span className='text-lg font-semibold'>CI/CD Pipeline Performance</span>
          <span className='text-muted-foreground text-sm'>Monthly Build & Deployment Runs</span>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant='ghost' size='icon' className='text-muted-foreground size-6 rounded-full'>
              <IconPlaceholder
                lucide='EllipsisVerticalIcon'
                tabler='IconDotsVertical'
                hugeicons='EllipsisVertical'
                phosphor='DotsThreeVerticalIcon'
                remixicon='RiMore2Line'
              />
              <span className='sr-only'>Menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end'>
            <DropdownMenuGroup>
              {listItems.map((item, index) => (
                <DropdownMenuItem key={index}>{item}</DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent className='flex flex-1'>
        <ChartContainer config={pipelineConfig} className='max-h-85 min-h-60 w-full'>
          <BarChart accessibilityLayer data={pipelineData} margin={{ top: 20, left: -20 }}>
            <CartesianGrid vertical={false} strokeDasharray='4' stroke='var(--border)' />
            <XAxis
              dataKey='month'
              tickLine={false}
              tickMargin={10}
              minTickGap={20}
              axisLine={false}
              tickFormatter={value => value.slice(0, 3)}
              tick={{ fill: 'var(--muted-foreground)' }}
            />
            <YAxis
              domain={[0, 600]}
              ticks={[0, 150, 300, 450, 600]}
              tickFormatter={value => `${value}`}
              tickLine={false}
              tickMargin={8}
              axisLine={false}
              tick={{ fill: 'var(--muted-foreground)' }}
            />
            <ChartTooltip defaultIndex={2} cursor={false} content={props => <CustomTooltip {...props} />} />
            <Bar dataKey='totalRuns' fill='var(--color-totalRuns)' radius={[4, 4, 0, 0]} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

export default HealthMonitoringCard
