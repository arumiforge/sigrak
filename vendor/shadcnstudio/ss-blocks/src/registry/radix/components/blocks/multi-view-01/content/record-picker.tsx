'use client'

import { useState, type ReactElement, type ReactNode } from 'react'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList
} from '@/components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

export type RecordPickerOption = { id: string; label: string; avatar?: string; logo?: string }

type RecordPickerProps = {
  options: RecordPickerOption[]
  selectedId?: string
  onSelect: (id: string | undefined) => void
  searchPlaceholder: string
  noneLabel?: string
  children?: ReactNode
  triggerClassName?: string
  render?: ReactElement
}

const RecordPicker = ({
  options,
  selectedId,
  onSelect,
  searchPlaceholder,
  noneLabel = 'None',
  children,
  triggerClassName,
  render
}: RecordPickerProps) => {
  const [open, setOpen] = useState(false)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      {render ? (
        <PopoverTrigger asChild>{render}</PopoverTrigger>
      ) : (
        <PopoverTrigger className={triggerClassName}>{children}</PopoverTrigger>
      )}
      <PopoverContent align='end' className='w-64 overflow-hidden p-0'>
        <Command>
          <CommandInput placeholder={searchPlaceholder} />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            <CommandGroup>
              <CommandItem
                value={noneLabel}
                data-checked={!selectedId}
                onSelect={() => {
                  onSelect(undefined)
                  setOpen(false)
                }}
              >
                {noneLabel}
              </CommandItem>
              {options.map(option => (
                <CommandItem
                  key={option.id}
                  value={option.label}
                  data-checked={selectedId === option.id}
                  onSelect={() => {
                    onSelect(option.id)
                    setOpen(false)
                  }}
                >
                  {option.avatar ? (
                    <Avatar className='size-5'>
                      <AvatarImage src={option.avatar} alt={option.label} />
                      <AvatarFallback className='text-[9px]'>{option.label.slice(0, 2)}</AvatarFallback>
                    </Avatar>
                  ) : option.logo ? (
                    <img src={option.logo} alt={option.label} className='size-5 shrink-0 object-contain' />
                  ) : null}
                  <span className='truncate'>{option.label}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

export default RecordPicker
