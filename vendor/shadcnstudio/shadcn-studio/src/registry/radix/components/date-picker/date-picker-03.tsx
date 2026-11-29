'use client'

import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import { Calendar } from '@/registry/radix/ui/calendar'
import { Label } from '@/registry/radix/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/registry/radix/ui/popover'

const DatePickerWithIconDemo = () => {
  const [open, setOpen] = useState(false)
  const [date, setDate] = useState<Date | undefined>(undefined)

  return (
    <div className='flex w-full max-w-xs flex-col gap-2'>
      <Label htmlFor='date' className='px-1'>
        Date picker with icon
      </Label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button variant='outline' id='date' className='w-full justify-between font-normal'>
            <span className='flex items-center'>
              <IconPlaceholder
                lucide='CalendarIcon'
                tabler='IconCalendar'
                hugeicons='Calendar04Icon'
                phosphor='CalendarBlankIcon'
                remixicon='RiCalendarLine'
                className='mr-2'
              />
              {date ? date.toLocaleDateString() : 'Pick a date'}
            </span>
            <IconPlaceholder
              lucide='ChevronDownIcon'
              tabler='IconChevronDown'
              hugeicons='ArrowDown01Icon'
              phosphor='CaretDownIcon'
              remixicon='RiArrowDownSLine'
            />
          </Button>
        </PopoverTrigger>
        <PopoverContent className='w-auto overflow-hidden p-0' align='start'>
          <Calendar
            mode='single'
            selected={date}
            onSelect={date => {
              setDate(date)
              setOpen(false)
            }}
          />
        </PopoverContent>
      </Popover>
    </div>
  )
}

export default DatePickerWithIconDemo
