// Type Imports
import type { BlockedSlot } from '@/components/shadcn-studio/blocks/event-calendar-04/event-calendar-04'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

// Util Imports
import { getSlotStyle } from '@/components/shadcn-studio/blocks/event-calendar-04/event-calendar-04'

interface BlockedSlotCardProps {
  slot: BlockedSlot
}

const BlockedSlotCard = ({ slot }: BlockedSlotCardProps) => {
  return (
    <div
      style={getSlotStyle(slot.startMinutes, slot.durationMinutes)}
      className='bg-muted text-muted-foreground absolute inset-x-0.5 z-0 flex items-center justify-center gap-1.5 overflow-hidden rounded-lg px-2'
    >
      <IconPlaceholder
        lucide='ClockIcon'
        tabler='IconClock'
        hugeicons='Clock01Icon'
        phosphor='ClockIcon'
        remixicon='RiTimeLine'
        className='size-3.5 shrink-0'
      />
      <span className='truncate text-xs font-medium'>{slot.label}</span>
    </div>
  )
}

export default BlockedSlotCard
