'use client'

// Type Imports
import type {
  GanttDisplayProperty,
  GanttGrouping,
  GanttOrdering
} from '@/components/shadcn-studio/blocks/gantt-chart-01/content/gantt-filters'

// Component Imports
import { Button } from '@/components/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'

// Util Imports
import { cn } from '@/lib/utils'

const DISPLAY_PROPS: { key: GanttDisplayProperty; label: string }[] = [
  { key: 'priority', label: 'Priority' },
  { key: 'status', label: 'Status' },
  { key: 'health', label: 'Health' },
  { key: 'lead', label: 'Lead' },
  { key: 'target-date', label: 'Target date' },
  { key: 'issues', label: 'Issues' }
]

const GROUPING_OPTIONS: { value: GanttGrouping; label: string }[] = [
  { value: 'no-grouping', label: 'No grouping' },
  { value: 'lead', label: 'Lead' },
  { value: 'status', label: 'Status' },
  { value: 'priority', label: 'Priority' },
  { value: 'health', label: 'Health' }
]

const ORDERING_OPTIONS: { value: GanttOrdering; label: string }[] = [
  { value: 'manual', label: 'Manual' },
  { value: 'name', label: 'Name' },
  { value: 'status', label: 'Status' },
  { value: 'priority', label: 'Priority' },
  { value: 'updated', label: 'Updated' },
  { value: 'target-date', label: 'Target date' }
]

type Props = {
  grouping: GanttGrouping
  onGroupingChange: (value: GanttGrouping) => void
  ordering: GanttOrdering
  onOrderingChange: (value: GanttOrdering) => void
  showClosed: boolean
  onShowClosedChange: (value: boolean) => void
  displayProperties: GanttDisplayProperty[]
  onToggleDisplayProperty: (prop: GanttDisplayProperty) => void
}

export function GanttSettingsPopover({
  grouping,
  onGroupingChange,
  ordering,
  onOrderingChange,
  showClosed,
  onShowClosedChange,
  displayProperties,
  onToggleDisplayProperty
}: Props) {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant='outline' className='gap-1.5' />}>
        <IconPlaceholder
          lucide='Settings2Icon'
          tabler='IconAdjustmentsHorizontal'
          hugeicons='PreferenceHorizontalIcon'
          phosphor='SlidersIcon'
          remixicon='RiEqualizerLine'
          className='size-3.5'
        />
        View
      </PopoverTrigger>
      <PopoverContent className='w-72 gap-4 p-3' align='end'>
        <div className='flex items-center gap-2'>
          <Label className='w-20 text-xs'>Grouping</Label>
          <Select value={grouping} onValueChange={value => onGroupingChange(value as GanttGrouping)}>
            <SelectTrigger className='flex-1 text-xs' size='sm'>
              <SelectValue>
                {(value: GanttGrouping) => GROUPING_OPTIONS.find(option => option.value === value)?.label}
              </SelectValue>
            </SelectTrigger>
            <SelectContent align='end' className='p-1'>
              {GROUPING_OPTIONS.map(option => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className='flex items-center gap-2'>
          <Label className='w-20 text-xs'>Ordering</Label>
          <Select value={ordering} onValueChange={value => onOrderingChange(value as GanttOrdering)}>
            <SelectTrigger className='flex-1 text-xs' size='sm'>
              <SelectValue>
                {(value: GanttOrdering) => ORDERING_OPTIONS.find(option => option.value === value)?.label}
              </SelectValue>
            </SelectTrigger>
            <SelectContent align='end' className='p-1'>
              {ORDERING_OPTIONS.map(option => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className='flex items-center justify-between'>
          <Label className='text-xs'>Show closed projects</Label>
          <Switch checked={showClosed} onCheckedChange={onShowClosedChange} />
        </div>

        <div>
          <p className='text-muted-foreground mb-2.5 text-sm font-medium'>Display properties</p>
          <div className='flex flex-wrap gap-1.5'>
            {DISPLAY_PROPS.map(prop => (
              <Button
                key={prop.key}
                size='xs'
                variant='outline'
                onClick={() => onToggleDisplayProperty(prop.key)}
                className={cn(
                  'h-auto rounded-full px-2.5 py-1 text-xs',
                  displayProperties.includes(prop.key)
                    ? 'bg-primary! text-primary-foreground hover:text-primary-foreground border-primary hover:bg-primary'
                    : ''
                )}
              >
                {prop.label}
              </Button>
            ))}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
