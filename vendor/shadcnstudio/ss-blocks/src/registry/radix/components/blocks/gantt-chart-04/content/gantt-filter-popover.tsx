'use client'

// Type Imports
import type { GanttOwner } from '@/components/shadcn-studio/blocks/gantt-chart-04/gantt-chart-04'
import type { GanttStatus } from '@/components/shadcn-studio/blocks/gantt-chart-04/content/gantt-configs'

// Component Imports
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Separator } from '@/components/ui/separator'
import { STATUS_OPTIONS } from '@/components/shadcn-studio/blocks/gantt-chart-04/content/gantt-configs'

// Util Imports
import { cn } from '@/lib/utils'

// Props
type Props = {
  owners: GanttOwner[]
  statusCounts: Record<GanttStatus, number>
  ownerCounts: Record<string, number>
  selectedStatuses: Set<GanttStatus>
  selectedOwners: Set<string>
  onToggleStatus: (status: GanttStatus) => void
  onToggleOwner: (ownerId: string) => void
  onClear: () => void
}

export function GanttFilterPopover({
  owners,
  statusCounts,
  ownerCounts,
  selectedStatuses,
  selectedOwners,
  onToggleStatus,
  onToggleOwner,
  onClear
}: Props) {
  // Vars
  const hiddenCount = STATUS_OPTIONS.length - selectedStatuses.size + owners.length - selectedOwners.size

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
          <span>Filter</span>
          {hiddenCount > 0 && (
            <Badge variant='secondary' className='h-5 min-w-5 rounded-full px-1.5 text-xs font-medium tabular-nums'>
              {hiddenCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent align='end' className='w-48 gap-0 p-1.5'>
        <div className='text-muted-foreground px-2 py-1 text-xs font-medium'>Status</div>
        <div className='flex flex-col gap-0.5'>
          {STATUS_OPTIONS.map(option => (
            <Label
              key={option.value}
              className='hover:bg-accent flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1 text-xs font-normal transition-colors select-none'
            >
              <Checkbox
                checked={selectedStatuses.has(option.value)}
                onCheckedChange={() => onToggleStatus(option.value)}
              />
              <span className={cn('size-1.5 shrink-0 rounded-full', option.dotClass)} />
              <span className='flex-1 truncate'>{option.label}</span>
              <span className='text-muted-foreground text-xs tabular-nums'>{statusCounts[option.value] ?? 0}</span>
            </Label>
          ))}
        </div>

        <Separator className='my-1' />

        <div className='text-muted-foreground px-2 py-1 text-xs font-medium'>Owner</div>
        <div className='flex flex-col gap-0.5'>
          {owners.map(owner => (
            <Label
              key={owner.id}
              className='hover:bg-accent flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1 text-xs font-normal transition-colors select-none'
            >
              <Checkbox checked={selectedOwners.has(owner.id)} onCheckedChange={() => onToggleOwner(owner.id)} />
              <Avatar className='size-6 shrink-0'>
                {owner.avatar && <AvatarImage src={owner.avatar} alt={owner.name} />}
                <AvatarFallback className='text-xs'>{owner.initials}</AvatarFallback>
              </Avatar>
              <span className='flex-1 truncate'>{owner.name}</span>
              <span className='text-muted-foreground text-xs tabular-nums'>{ownerCounts[owner.id] ?? 0}</span>
            </Label>
          ))}
        </div>

        {hiddenCount > 0 && (
          <>
            <Separator className='my-1' />
            <Button
              variant='ghost'
              size='sm'
              onClick={onClear}
              className='text-muted-foreground hover:text-foreground h-7 w-full justify-center text-xs font-normal'
            >
              Reset filters
            </Button>
          </>
        )}
      </PopoverContent>
    </Popover>
  )
}
