import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tracker, STATUS_COLOR_MAP, type TrackerStatus } from '@/components/ui/tracker'

import { cn } from '@/lib/utils'

// Types
export interface DayData {
  id: number
  date: string
  responseMs: number
  percentage: number
}

export interface ServiceConfig {
  name: string
  days: DayData[]
}

// Helpers

function percentageToStatus(pct: number): TrackerStatus {
  if (pct === 0) return 'inactive'
  if (pct === 100) return 'operational'
  if (pct >= 95) return 'degraded'

  return 'downtime'
}

// Tooltip

const STATUS_LABEL: Record<TrackerStatus, string> = {
  operational: 'Operational',
  degraded: 'Degraded',
  downtime: 'Outage',
  inactive: 'Maintenance'
}

function DayTooltip({ day }: { day: DayData }) {
  const status = percentageToStatus(day.percentage)

  return (
    <div className='w-44'>
      <div className='border-b px-3 py-2'>
        <p className='text-muted-foreground text-xs font-medium'>{day.date}</p>
      </div>
      <div className='flex flex-col gap-1.5 px-3 py-2.5'>
        <div className='flex items-center justify-between'>
          <div className='flex items-center gap-1.5'>
            <span className={`inline-block size-2 rounded-full ${STATUS_COLOR_MAP[status]}`} />
            <span className='text-xs font-medium'>{STATUS_LABEL[status]}</span>
          </div>

          {day.percentage > 0 ? (
            <span className='text-xs font-semibold tabular-nums'>{day.percentage}%</span>
          ) : (
            <span className='text-muted-foreground text-xs'>No Record</span>
          )}
        </div>
        {day.responseMs > 0 && <p className='text-muted-foreground text-xs'>{day.responseMs} ms avg response</p>}
      </div>
    </div>
  )
}

//  Status badge

const BADGE_CLASS: Record<TrackerStatus, string> = {
  operational: 'border-green-600/20 bg-green-600/10 text-green-600 dark:text-green-400 ',
  degraded: 'border-amber-600/20 bg-amber-600/10 text-amber-600 dark:text-amber-400 ',
  downtime: 'border-destructive/20 bg-destructive/10 text-destructive ',
  inactive: 'border-border bg-muted text-muted-foreground '
}

// Service Row

function calcUptime(days: DayData[]): string {
  const counted = days.filter(d => d.percentage > 0)

  if (counted.length === 0) return '—'

  const avg = counted.reduce((sum, d) => sum + d.percentage, 0) / counted.length

  return `${avg % 1 === 0 ? avg.toFixed(0) : avg.toFixed(2)}%`
}

function ServiceRow({ service }: { service: ServiceConfig }) {
  const uptime = calcUptime(service.days)
  const lastDay = service.days[service.days.length - 1]
  const currentStatus = lastDay ? percentageToStatus(lastDay.percentage) : 'operational'

  const trackerData = service.days.map(day => ({
    id: day.id,
    percentage: day.percentage,
    hoverCard: <DayTooltip day={day} />
  }))

  return (
    <div className='space-y-2'>
      <div className='flex items-center justify-between'>
        <div className='flex items-center gap-2'>
          <span className={`inline-block size-2 rounded-full ${STATUS_COLOR_MAP[currentStatus]}`} />
          <span className='text-foreground text-sm font-medium'>{service.name}</span>
        </div>
        <div className='flex items-center gap-3'>
          <span className='text-muted-foreground text-xs'>{uptime} uptime</span>
          <Badge variant='outline' className={cn('h-auto', BADGE_CLASS[currentStatus])}>
            {STATUS_LABEL[currentStatus]}
          </Badge>
        </div>
      </div>
      <Tracker data={trackerData} />
    </div>
  )
}

//  Main Component

const ServiceTracker = ({ services, className }: { services: ServiceConfig[]; className?: string }) => {
  return (
    <Card className={cn(className)}>
      <CardHeader className='flex flex-wrap items-center justify-between'>
        <CardTitle className='text-lg font-semibold'>System Status</CardTitle>
        <div className='flex items-center gap-1.5'>
          <span className='size-2 shrink-0 rounded-full bg-green-600' />
          <span className='text-muted-foreground text-sm'>All systems operational</span>
        </div>
      </CardHeader>
      <CardContent className='space-y-5'>
        {services.map((service, i) => (
          <div key={service.name}>
            <ServiceRow service={service} />
            {i < services.length - 1 && <div className='bg-border mt-5 h-px' />}
          </div>
        ))}
        <div className='flex items-center justify-center'>
          <div className='flex flex-wrap items-center justify-center gap-3'>
            {(['operational', 'degraded', 'downtime', 'inactive'] as TrackerStatus[]).map(s => (
              <div key={s} className='flex items-center gap-1'>
                <span className={cn('size-2 shrink-0 rounded-full', STATUS_COLOR_MAP[s])} />
                <span className='text-muted-foreground text-sm'>{STATUS_LABEL[s]}</span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default ServiceTracker
