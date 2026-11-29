'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'

// Type Imports
import type { EventType, EventTypeOption } from '@/components/shadcn-studio/blocks/event-calendar-03/event-calendar-03'

// Util Imports
import { cn } from '@/lib/utils'

interface EventFiltersProps {
  eventTypeOptions: EventTypeOption[]
  showAllTypes: boolean
  selectedTypes: EventType[]
  onSetShowAllTypes: (checked: boolean) => void
  onToggleTypeFilter: (type: EventType, checked: boolean) => void
  onAddOption: (label: string) => void
  onRemoveOption: (value: string) => void
}

export function EventFilters({
  eventTypeOptions,
  showAllTypes,
  selectedTypes,
  onSetShowAllTypes,
  onToggleTypeFilter,
  onAddOption,
  onRemoveOption
}: EventFiltersProps) {
  const [newLabel, setNewLabel] = useState('')

  const handleAdd = () => {
    if (!newLabel.trim()) return

    onAddOption(newLabel)
    setNewLabel('')
  }

  const hasOptions = eventTypeOptions.length > 0

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          hasOptions ? (
            <Button variant='outline' className='h-9 shrink-0 gap-1 px-2' aria-label='Event filters'>
              <span className='flex items-center -space-x-1.5'>
                <span className='ring-background size-2.5 rounded-full bg-amber-400 ring-2' />
                <span className='ring-background size-2.5 rounded-full bg-violet-400 ring-2' />
                <span className='ring-background size-2.5 rounded-full bg-sky-400 ring-2' />
              </span>
              <IconPlaceholder
                lucide='ChevronDownIcon'
                tabler='IconChevronDown'
                hugeicons='ArrowDown01Icon'
                phosphor='CaretDownIcon'
                remixicon='RiArrowDownSLine'
                className='size-3.5 opacity-60'
              />
            </Button>
          ) : (
            <Button variant='outline' size='icon' className='h-9 shrink-0' aria-label='Add event filter'>
              <IconPlaceholder
                lucide='PlusIcon'
                tabler='IconPlus'
                hugeicons='PlusSignIcon'
                phosphor='PlusIcon'
                remixicon='RiAddLine'
                className='size-4'
              />
            </Button>
          )
        }
      />
      <DropdownMenuContent align='end' className='w-56'>
        <DropdownMenuGroup>
          <DropdownMenuLabel>Event filters</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {hasOptions && (
            <>
              <DropdownMenuCheckboxItem
                checked={showAllTypes}
                onCheckedChange={checked => onSetShowAllTypes(checked === true)}
              >
                All
              </DropdownMenuCheckboxItem>
              {eventTypeOptions.map(option => {
                const isChecked = showAllTypes || selectedTypes.includes(option.value)

                return (
                  <DropdownMenuCheckboxItem
                    key={option.value}
                    checked={isChecked}
                    onCheckedChange={checked => onToggleTypeFilter(option.value, checked === true)}
                    className='group/item pr-8'
                  >
                    <span className={cn('size-2 shrink-0 rounded-full', option.dotClass)} />
                    <span className='truncate'>{option.label}</span>
                    <span
                      role='button'
                      tabIndex={-1}
                      aria-label={`Remove ${option.label} filter`}
                      onPointerDown={e => e.stopPropagation()}
                      onClick={e => {
                        e.stopPropagation()
                        onRemoveOption(option.value)
                      }}
                      className='text-muted-foreground hover:text-destructive absolute right-8 opacity-0 transition-opacity group-hover/item:opacity-100'
                    >
                      <IconPlaceholder
                        lucide='Trash2Icon'
                        tabler='IconTrash'
                        hugeicons='Delete02Icon'
                        phosphor='TrashIcon'
                        remixicon='RiDeleteBinLine'
                        className='size-3.5'
                      />
                    </span>
                  </DropdownMenuCheckboxItem>
                )
              })}
            </>
          )}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <div className='flex items-center gap-1 p-2'>
          <Input
            value={newLabel}
            onChange={e => setNewLabel(e.target.value)}
            onClick={e => e.stopPropagation()}
            onPointerDown={e => e.stopPropagation()}
            onKeyDown={e => {
              e.stopPropagation()

              if (e.key === 'Enter') {
                e.preventDefault()
                handleAdd()
              }
            }}
            placeholder='New filter name'
            className='h-8'
          />
          <Button
            size='icon-sm'
            variant='outline'
            className='shrink-0'
            onClick={handleAdd}
            disabled={!newLabel.trim()}
            aria-label='Add filter'
          >
            <IconPlaceholder
              lucide='PlusIcon'
              tabler='IconPlus'
              hugeicons='PlusSignIcon'
              phosphor='PlusIcon'
              remixicon='RiAddLine'
              className='size-4'
            />
          </Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
