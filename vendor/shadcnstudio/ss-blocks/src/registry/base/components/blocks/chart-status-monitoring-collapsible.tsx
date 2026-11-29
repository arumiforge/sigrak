'use client'

import { useMedia } from 'react-use'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Tracker, type TrackerBlockProps, type TrackerStatus, STATUS_COLOR_MAP } from '@/components/ui/tracker'

import { cn } from '@/lib/utils'

// Types
export type SiteTrackerEntry = {
  tooltip: string
  status: 'Operational' | 'Degraded' | 'Downtime' | 'Inactive'
  duration?: string
}

type UptimeTrackerProps = {
  className?: string
  trackerData: SiteTrackerEntry[]
}

// Helpers

const STATUS_MAP: Record<SiteTrackerEntry['status'], TrackerStatus> = {
  Operational: 'operational',
  Degraded: 'degraded',
  Downtime: 'downtime',
  Inactive: 'inactive'
}

function deriveOverallStatus(data: SiteTrackerEntry[]): TrackerStatus {
  const recent = data.slice(-1)

  if (recent.some(d => d.status === 'Downtime')) return 'downtime'
  if (recent.some(d => d.status === 'Degraded')) return 'degraded'
  if (recent.some(d => d.status === 'Inactive')) return 'inactive'

  return 'operational'
}

function toTrackerBlocks(data: SiteTrackerEntry[]): TrackerBlockProps[] {
  return data.map((entry, i) => ({
    id: i,
    status: STATUS_MAP[entry.status],
    tooltip: `${entry.tooltip} · ${entry.status}`
  }))
}

function calcUptimePct(data: SiteTrackerEntry[]): string {
  const ok = data.filter(d => d.status === 'Operational').length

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

const SiteUptimeTracker = ({ className, trackerData }: UptimeTrackerProps) => {
  const isCompactScreen = useMedia('(max-width: 767px)', false)

  const displayData = isCompactScreen ? trackerData.slice(Math.ceil(trackerData.length / 2)) : trackerData

  const trackerBlocks = toTrackerBlocks(displayData)
  const overallStatus = deriveOverallStatus(displayData)
  const uptime = calcUptimePct(displayData)

  const incidents = displayData.filter(
    d => d.status === 'Downtime' || d.status === 'Degraded' || d.status === 'Inactive'
  )

  return (
    <Card className={className}>
      <CardHeader className='flex items-center justify-between'>
        <CardTitle className='text-base font-semibold'>acme-store.com</CardTitle>
        <Badge variant='outline' className='flex h-auto items-center gap-1.5 capitalize'>
          {overallStatus}
        </Badge>
      </CardHeader>

      <CardContent className='space-y-3 text-base'>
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
              {incidents.length} incident{incidents.length !== 1 ? 's' : ''}
            </span>
            <span className='text-sm font-semibold'>{uptime}% uptime</span>
          </div>
        </div>

        {/* Tracker bar */}
        <Tracker data={trackerBlocks} hoverEffect />

        {/* Time range labels */}
        <div className='flex items-center justify-between'>
          <span className='text-muted-foreground text-xs'>{trackerBlocks.length} days ago</span>
          <span className='text-muted-foreground text-xs'>Today</span>
        </div>

        {/* Legend */}
        <div className='flex flex-wrap items-center gap-4 *:max-sm:basis-1/3'>
          <LegendDot colorClass={STATUS_COLOR_MAP.operational} label='Operational' />
          <LegendDot colorClass={STATUS_COLOR_MAP.degraded} label='Degraded' />
          <LegendDot colorClass={STATUS_COLOR_MAP.downtime} label='Downtime' />
          <LegendDot colorClass={STATUS_COLOR_MAP.inactive} label='Inactive' />
        </div>

        <Collapsible>
          <div className='flex items-center justify-between py-1'>
            <p>Incident overview ({incidents.length})</p>

            <CollapsibleTrigger render={<Button variant='outline' size='sm' />}>
              <span className='in-data-open:hidden'>Show</span>
              <span className='in-data-closed:hidden'>Hide</span>
              <IconPlaceholder
                lucide='ChevronUpIcon'
                tabler='IconChevronUp'
                hugeicons='ArrowUp01Icon'
                phosphor='CaretUpIcon'
                remixicon='RiArrowUpSLine'
                className='transition-transform in-data-closed:rotate-180'
              />
            </CollapsibleTrigger>
          </div>
          <CollapsibleContent className='flex h-(--collapsible-panel-height) overflow-hidden transition-all duration-300 data-ending-style:h-0 data-starting-style:h-0'>
            <div className='w-full divide-y'>
              {incidents.length === 0 ? (
                <p className='text-muted-foreground py-3 text-sm'>No incidents recorded.</p>
              ) : (
                incidents.map((entry, i) => (
                  <div key={i} className='flex items-center justify-between py-2.5'>
                    <div className='flex items-center gap-2.5'>
                      <span
                        className={cn(
                          'h-5 w-1 shrink-0 rounded-full',
                          STATUS_COLOR_MAP[entry.status.toLowerCase() as TrackerStatus]
                        )}
                      />
                      <span className='text-sm'>{entry.tooltip}</span>
                    </div>
                    <span className='text-muted-foreground text-sm'>{entry.duration ?? entry.status}</span>
                  </div>
                ))
              )}
            </div>
          </CollapsibleContent>
        </Collapsible>
      </CardContent>
    </Card>
  )
}

export default SiteUptimeTracker
