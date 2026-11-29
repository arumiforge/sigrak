'use client'

// Type Imports
import type { EventType } from '@/components/shadcn-studio/blocks/event-calendar-05/event-calendar-05'

// Data Imports
import { EVENT_TYPE_OPTIONS } from '@/components/shadcn-studio/blocks/event-calendar-05/event-calendar-05'

// Util Imports
import { cn } from '@/lib/utils'

interface TypeFilterChipsProps {
  showAllTypes: boolean
  selectedTypes: EventType[]
  onSetShowAllTypes: (checked: boolean) => void
  onToggleTypeFilter: (type: EventType, checked: boolean) => void
}

const chipBaseClass =
  'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition select-none whitespace-nowrap'

const chipInactiveClass = 'border-border text-muted-foreground/60 hover:text-muted-foreground hover:bg-muted'

const TypeFilterChips = ({
  showAllTypes,
  selectedTypes,
  onSetShowAllTypes,
  onToggleTypeFilter
}: TypeFilterChipsProps) => {
  return (
    <div className='flex items-center gap-1.5 overflow-x-auto'>
      <span className='text-muted-foreground/70 mr-0.5 shrink-0 text-xs font-medium'>Show:</span>
      <button
        type='button'
        aria-pressed={showAllTypes}
        onClick={() => onSetShowAllTypes(!showAllTypes)}
        className={cn(
          chipBaseClass,
          showAllTypes ? 'border-primary/40 bg-primary/10 text-foreground' : chipInactiveClass
        )}
      >
        All
      </button>
      {EVENT_TYPE_OPTIONS.map(option => {
        const isActive = showAllTypes || selectedTypes.includes(option.value)

        return (
          <button
            key={option.value}
            type='button'
            aria-pressed={isActive}
            onClick={() => onToggleTypeFilter(option.value, !isActive)}
            className={cn(chipBaseClass, isActive ? option.chipActiveClass : chipInactiveClass)}
          >
            <span className={cn('size-1.5 shrink-0 rounded-full', option.dotClass)} aria-hidden='true' />
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

export default TypeFilterChips
