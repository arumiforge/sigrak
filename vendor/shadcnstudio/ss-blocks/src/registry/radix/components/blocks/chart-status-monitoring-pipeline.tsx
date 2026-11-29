import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Tracker, type TrackerStatus, STATUS_COLOR_MAP } from '@/components/ui/tracker'

import { cn } from '@/lib/utils'

// Types

export type PipelineTrackerEntry = {
  tooltip: string
  status: TrackerStatus
}

export type PipelineTrackerCardProps = {
  name: string
  region: string
  syncStatus: 'Synced' | 'Out of sync' | 'Pending'
  lastRun: string
  data: PipelineTrackerEntry[]
  className?: string
}

// Constants

const OVERALL_STATUS: Record<TrackerStatus, { text: string; label: string }> = {
  operational: { text: 'text-green-600 dark:text-green-400', label: 'Operational' },
  degraded: { text: 'text-amber-600 dark:text-amber-400', label: 'Degraded' },
  downtime: { text: 'text-destructive', label: 'Outage' },
  inactive: { text: 'text-muted-foreground', label: 'Inactive' }
}

// Helpers

function deriveStatus(data: PipelineTrackerEntry[]): TrackerStatus {
  const last = data[data.length - 1]?.status

  if (last === 'downtime') return 'downtime'
  if (last === 'degraded') return 'degraded'

  return 'operational'
}

// Component

const PipelineTrackerCard = ({ name, region, syncStatus, lastRun, data, className }: PipelineTrackerCardProps) => {
  const overallStatus = deriveStatus(data)
  const { text, label } = OVERALL_STATUS[overallStatus]

  const trackerBlocks = data.map((entry, i) => ({
    id: i,
    status: entry.status,
    tooltip: `${entry.tooltip} · ${entry.status}`
  }))

  return (
    <Card className={cn('w-full', className)}>
      <CardContent className='space-y-3'>
        <div className='flex items-center justify-between gap-2'>
          {/* Pipeline name */}
          <h3 className='text-lg font-semibold'>{name}</h3>

          <div className={cn('flex items-center gap-1.5 text-sm font-medium', text)}>
            <span className={cn('h-5 w-1 rounded-sm', STATUS_COLOR_MAP[overallStatus])} />
            {label}
          </div>
        </div>

        {/* Badges */}
        <div className='flex flex-wrap items-center gap-2'>
          <Badge variant='secondary'>
            <IconPlaceholder
              lucide='MapPinIcon'
              tabler='IconMapPin'
              hugeicons='Location01Icon'
              phosphor='MapPinIcon'
              remixicon='RiMapPinLine'
              className='size-3'
            />
            {region}
          </Badge>
          <Badge variant='secondary'>
            <IconPlaceholder
              lucide='CloudIcon'
              tabler='IconCloud'
              hugeicons='CloudIcon'
              phosphor='CloudIcon'
              remixicon='RiCloudLine'
              className='size-3'
            />
            {syncStatus}
          </Badge>
          <Badge variant='secondary'>
            <IconPlaceholder
              lucide='ClockIcon'
              tabler='IconClock'
              hugeicons='Clock01Icon'
              phosphor='ClockIcon'
              remixicon='RiTimeLine'
              className='size-3'
            />
            {`Last run: ${lastRun}`}
          </Badge>
        </div>

        {/* Tracker bar */}
        <Tracker data={trackerBlocks} hoverEffect className='h-9' />

        <div className='flex items-center justify-between'>
          <span className='text-muted-foreground text-xs'>{trackerBlocks.length} days ago</span>
          <span className='text-muted-foreground text-xs'>Today</span>
        </div>
      </CardContent>
    </Card>
  )
}

export default PipelineTrackerCard
