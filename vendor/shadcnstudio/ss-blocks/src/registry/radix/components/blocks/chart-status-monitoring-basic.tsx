'use client'

import { useMedia } from 'react-use'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

import { cn } from '@/lib/utils'

import { Tracker, type TrackerBlockProps, type TrackerStatus, STATUS_COLOR_MAP } from '@/components/ui/tracker'

// Types

type UptimeTrackerProps = {
  className?: string
  trackerData: TrackerBlockProps[]
}

// Helpers

function deriveOverallStatus(data: TrackerBlockProps[]): TrackerStatus {
  const recent = data.slice(-1)

  if (recent.some(d => d.status === 'downtime')) return 'downtime'
  if (recent.some(d => d.status === 'degraded')) return 'degraded'
  if (recent.some(d => d.status === 'inactive')) return 'inactive'

  return 'operational'
}

function calcUptimePct(data: TrackerBlockProps[]): string {
  const ok = data.filter(d => d.status === 'operational').length

  return ((ok / data.length) * 100).toFixed(1)
}

// Legend item

const LegendDot = ({ colorClass, label }: { colorClass: string; label: string }) => (
  <div className='flex items-center gap-1.5'>
    <span className={cn('size-2 rounded-full', colorClass)} />
    <span className='text-muted-foreground text-sm'>{label}</span>
  </div>
)

// Main Component

const UptimeTracker = ({ className, trackerData }: UptimeTrackerProps) => {
  const overallStatus = deriveOverallStatus(trackerData)
  const uptime = calcUptimePct(trackerData)

  const isCompactScreen = useMedia('(max-width: 767px)', false)

  const displayData = isCompactScreen ? trackerData.slice(Math.ceil(trackerData.length / 2)) : trackerData

  const incidents = displayData.filter(d => d.status === 'downtime' || d.status === 'degraded').length

  return (
    <Card className={cn(className)}>
      <CardHeader className='flex items-center justify-between'>
        <CardTitle className='text-base font-semibold'>acme-store.com</CardTitle>
        <Badge variant='outline' className='flex h-auto items-center gap-1.5 capitalize'>
          {overallStatus}
        </Badge>
      </CardHeader>

      <CardContent className='space-y-3'>
        {/* Service row */}
        <div className='flex items-center justify-between'>
          <div className='flex items-center gap-2'>
            <IconPlaceholder
              lucide='GlobeIcon'
              tabler='IconWorld'
              hugeicons='Globe02Icon'
              phosphor='GlobeIcon'
              remixicon='RiGlobalLine'
              className='size-4 text-green-600 dark:text-green-400'
            />
            <span className='text-sm font-medium'>acme-store.com</span>
          </div>
          <div className='flex items-center gap-3'>
            <span className='text-muted-foreground text-xs'>
              {incidents} incident{incidents !== 1 ? 's' : ''}
            </span>
            <span className='text-sm font-semibold'>{uptime}% uptime</span>
          </div>
        </div>

        {/* Tracker bar */}
        <Tracker data={displayData} hoverEffect />

        {/* Time range labels */}
        <div className='flex items-center justify-between'>
          <span className='text-muted-foreground text-xs'>{displayData.length} days ago</span>
          <span className='text-muted-foreground text-xs'>Today</span>
        </div>

        {/* Legend */}
        <div className='flex flex-wrap items-center gap-4 border-t pt-3 *:max-sm:basis-1/3'>
          <LegendDot colorClass={STATUS_COLOR_MAP.operational} label='Operational' />
          <LegendDot colorClass={STATUS_COLOR_MAP.degraded} label='Degraded' />
          <LegendDot colorClass={STATUS_COLOR_MAP.downtime} label='Downtime' />
          <LegendDot colorClass={STATUS_COLOR_MAP.inactive} label='Inactive' />
        </div>
      </CardContent>
    </Card>
  )
}

export default UptimeTracker
