'use client'

import { useMedia } from 'react-use'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tracker, type TrackerBlockProps, type TrackerStatus } from '@/components/ui/tracker'

import { cn } from '@/lib/utils'

// Types

export type UptimeSite = {
  name: string
  data: TrackerBlockProps[]
}

type UptimeTrackerProps = {
  sites: UptimeSite[]
  className?: string
}

// Helpers

function deriveOverallStatus(data: TrackerBlockProps[]): TrackerStatus {
  const last = data[data.length - 1]

  if (last?.status === 'downtime') return 'downtime'
  if (last?.status === 'degraded') return 'degraded'
  if (last?.status === 'inactive') return 'inactive'

  return 'operational'
}

function calcUptimePct(data: TrackerBlockProps[]): string {
  const operational = data.filter(d => d.status === 'operational').length

  return ((operational / data.length) * 100).toFixed(1)
}

// Status badge colours

const STATUS_BADGE: Record<TrackerStatus, string> = {
  operational:
    'border-green-600/20 bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:border-green-400/20 dark:text-green-400',
  degraded:
    'border-amber-600/20 bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:border-amber-400/20 dark:text-amber-400',
  downtime: 'border-destructive/20 bg-destructive/10 text-destructive',
  inactive: 'border-border bg-muted text-muted-foreground'
}

const STATUS_LABEL: Record<TrackerStatus, string> = {
  operational: 'Operational',
  degraded: 'Degraded',
  downtime: 'Downtime',
  inactive: 'Inactive'
}

// Main Component

const UptimeTracker = ({ sites, className }: UptimeTrackerProps) => {
  const isCompactScreen = useMedia('(max-width: 767px)', false)

  return (
    <Card className={cn('gap-4', className)}>
      <CardHeader className='grid-rows-none'>
        <CardTitle className='text-base font-semibold'>Monitors</CardTitle>
      </CardHeader>

      <CardContent>
        <Accordion
          type='single'
          collapsible
          className='w-full space-y-2 overflow-visible border-0 [&>*>[data-slot=accordion-content]]:px-0'
          defaultValue={sites[0]?.name}
        >
          {sites.map(({ name, data }) => {
            const displayData = isCompactScreen ? data.slice(Math.ceil(data.length / 2)) : data
            const overallStatus = deriveOverallStatus(displayData)
            const uptime = calcUptimePct(displayData)
            const badgeClass = STATUS_BADGE[overallStatus]
            const statusLabel = STATUS_LABEL[overallStatus]

            return (
              <AccordionItem key={name} value={name} className='rounded-md border! bg-transparent'>
                <AccordionTrigger className='items-center gap-4 px-5 hover:no-underline'>
                  <div className='flex w-full items-center justify-between'>
                    <div className='flex items-center gap-2'>
                      <IconPlaceholder
                        lucide='GlobeIcon'
                        tabler='IconWorld'
                        hugeicons='Globe02Icon'
                        phosphor='GlobeIcon'
                        remixicon='RiGlobalLine'
                        className='text-muted-foreground size-4'
                      />
                      <span className='text-sm font-medium'>{name}</span>
                    </div>
                    <Badge variant='outline' className={cn('flex h-auto items-center gap-1.5', badgeClass)}>
                      {statusLabel}
                    </Badge>
                  </div>
                </AccordionTrigger>

                <AccordionContent className='space-y-2 px-5 pt-4'>
                  {/* Uptime label */}
                  <p className='text-end text-sm font-semibold'>{uptime}% uptime</p>

                  {/* Tracker bar */}
                  <Tracker data={displayData} hoverEffect />

                  {/* Time range + legend */}
                  <div className='flex items-center justify-between'>
                    <span className='text-muted-foreground text-xs'>{displayData.length} days ago</span>
                    <span className='text-muted-foreground text-xs'>Today</span>
                  </div>
                </AccordionContent>
              </AccordionItem>
            )
          })}
        </Accordion>
      </CardContent>
    </Card>
  )
}

export default UptimeTracker
