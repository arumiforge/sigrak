'use client'

import { useState } from 'react'

import { formatDateRange } from 'little-date'

import { type DateRange } from 'react-day-picker'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import { Calendar } from '@/registry/radix/ui/calendar'
import { Label } from '@/registry/radix/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/registry/radix/ui/popover'

const DatePickerWithShortDateDisplayDemo = () => {
  const [range, setRange] = useState<DateRange | undefined>({
    from: new Date(2025, 10, 20),
    to: new Date(2025, 10, 24)
  })

  return (
    <div className='flex w-full max-w-xs flex-col gap-2'>
      <Label htmlFor='dates' className='px-1'>
        Date picker with short date
      </Label>
      <Popover>
        <PopoverTrigger asChild>
          <Button variant='outline' id='dates' className='w-full justify-between font-normal'>
            {range?.from && range?.to
              ? formatDateRange(range.from, range.to, {
                  includeTime: false
                })
              : 'Pick a date'}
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
            mode='range'
            selected={range}
            onSelect={range => {
              setRange(range)
            }}
          />
        </PopoverContent>
      </Popover>
    </div>
  )
}

export default DatePickerWithShortDateDisplayDemo
