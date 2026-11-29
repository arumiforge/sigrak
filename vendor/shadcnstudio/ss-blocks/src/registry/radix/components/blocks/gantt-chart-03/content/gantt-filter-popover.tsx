'use client'

// Type Imports
import type { GanttWorkstream } from '@/components/shadcn-studio/blocks/gantt-chart-03/content/gantt-configs'

// Component Imports
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { WORKSTREAM_OPTIONS } from '@/components/shadcn-studio/blocks/gantt-chart-03/content/gantt-configs'

// Util Imports
import { cn } from '@/lib/utils'

type SquadCount = { id: string; name: string; count: number }

type Props = {
  workstreamCounts: Record<GanttWorkstream, number>
  squads: SquadCount[]
  selectedWorkstreams: Set<GanttWorkstream>
  selectedSquads: Set<string>
  onToggleWorkstream: (value: GanttWorkstream) => void
  onToggleSquad: (id: string) => void
  onClear: () => void
}

export function GanttFilterPopover({
  workstreamCounts,
  squads,
  selectedWorkstreams,
  selectedSquads,
  onToggleWorkstream,
  onToggleSquad,
  onClear
}: Props) {
  const activeCount = selectedWorkstreams.size + selectedSquads.size
  const totalCount = WORKSTREAM_OPTIONS.length + squads.length
  const hasActiveFilter = activeCount < totalCount

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant='outline' className='gap-1.5'>
          <IconPlaceholder
            lucide='FunnelIcon'
            tabler='IconFilter'
            hugeicons='FilterIcon'
            phosphor='FunnelIcon'
            remixicon='RiFilterLine'
            className='size-3.5'
          />
          Filter
        </Button>
      </PopoverTrigger>

      <PopoverContent align='end' className='w-64 p-3'>
        <div className='mb-2 flex items-center justify-between'>
          <span className='text-sm font-semibold'>Filters</span>
          {hasActiveFilter && (
            <button type='button' onClick={onClear} className='text-muted-foreground text-xs hover:underline'>
              Clear
            </button>
          )}
        </div>

        <div className='mb-1 text-xs font-medium'>Workstream</div>
        <div className='mb-3 flex flex-col gap-1.5'>
          {WORKSTREAM_OPTIONS.map(option => (
            <Label
              key={option.value}
              className='hover:bg-accent/40 flex cursor-pointer items-center gap-2 rounded-md px-1 py-1 text-sm font-normal'
            >
              <Checkbox
                checked={selectedWorkstreams.has(option.value)}
                onCheckedChange={() => onToggleWorkstream(option.value)}
              />
              <span className={cn('size-2 shrink-0 rounded-full', option.dotClass)} />
              <span className='flex-1'>{option.label}</span>
              <span className='text-muted-foreground text-xs'>{workstreamCounts[option.value] ?? 0}</span>
            </Label>
          ))}
        </div>

        <div className='mb-1 text-xs font-medium'>Squad</div>
        <div className='flex flex-col gap-1.5'>
          {squads.map(squad => (
            <Label
              key={squad.id}
              className='hover:bg-accent/40 flex cursor-pointer items-center gap-2 rounded-md px-1 py-1 text-sm font-normal'
            >
              <Checkbox checked={selectedSquads.has(squad.id)} onCheckedChange={() => onToggleSquad(squad.id)} />
              <span className='flex-1'>{squad.name}</span>
              <span className='text-muted-foreground text-xs'>{squad.count}</span>
            </Label>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  )
}
