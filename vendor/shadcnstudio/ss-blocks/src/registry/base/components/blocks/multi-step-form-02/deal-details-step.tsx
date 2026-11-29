'use client'

import { useState } from 'react'

import type { DateRange } from 'react-day-picker'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { CardContent } from '@/components/ui/card'
import { Calendar } from '@/components/ui/calendar'
import { Checkbox } from '@/components/ui/checkbox'
import { Textarea } from '@/components/ui/textarea'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

import type { StepperType } from '@/components/shadcn-studio/blocks/multi-step-form-02/multi-step-form'

const DealDetailsStep = ({ stepper }: { stepper: StepperType }) => {
  const [range, setRange] = useState<DateRange | undefined>(undefined)

  return (
    <CardContent className='col-span-5 flex flex-col gap-6 p-6 md:col-span-3'>
      <div className='grid grid-cols-1 gap-6 sm:grid-cols-2'>
        <div className='flex flex-col items-start gap-2 md:max-lg:col-span-2'>
          <Label htmlFor='multi-step-deal-details-title' className='leading-5'>
            Deal Title
          </Label>
          <Input id='multi-step-deal-details-title' placeholder='Black Friday Sale, 25% Off' className='input-lg' />
        </div>
        <div className='flex flex-col items-start gap-2 md:max-lg:col-span-2'>
          <Label htmlFor='multi-step-deal-details-code' className='leading-5'>
            Deal Code
          </Label>
          <Input id='multi-step-deal-details-code' placeholder='BLACKFRIDAY25' className='input-lg' />
        </div>
        <div className='flex flex-col items-start gap-2 md:max-lg:col-span-2'>
          <Label htmlFor='multi-step-deal-details-description' className='leading-5'>
            Description
          </Label>
          <Textarea
            id='multi-step-deal-details-description'
            rows={4}
            placeholder='Enter deal description here...'
            className='h-full'
          />
        </div>
        <div className='flex flex-col gap-6 md:max-lg:col-span-2'>
          <div className='flex flex-col items-start gap-2'>
            <Label htmlFor='multi-step-deal-details-offered-items' className='leading-5'>
              Offered Items
            </Label>
            <Select>
              <SelectTrigger id='multi-step-deal-details-offered-items' className='w-full data-[size=default]:h-9'>
                <SelectValue placeholder='Select Offered Items' />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='electronics'>Electronics</SelectItem>
                <SelectItem value='clothing'>Clothing</SelectItem>
                <SelectItem value='home-garden'>Home & Garden</SelectItem>
                <SelectItem value='books'>Books</SelectItem>
                <SelectItem value='sports-outdoors'>Sports & Outdoors</SelectItem>
                <SelectItem value='toys-games'>Toys & Games</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className='flex flex-col items-start gap-2'>
            <Label htmlFor='multi-step-deal-details-card-condition' className='leading-5'>
              Card Condition
            </Label>
            <Select>
              <SelectTrigger id='multi-step-deal-details-card-condition' className='w-full data-[size=default]:h-9'>
                <SelectValue placeholder='Select Card Condition' />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='new'>New</SelectItem>
                <SelectItem value='like-new'>Like New</SelectItem>
                <SelectItem value='good'>Good</SelectItem>
                <SelectItem value='fair'>Fair</SelectItem>
                <SelectItem value='poor'>Poor</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className='flex flex-col items-start gap-2 md:max-lg:col-span-2'>
          <Label htmlFor='multi-step-deal-details-duration' className='leading-5'>
            Deal Duration
          </Label>
          <Popover>
            <PopoverTrigger
              render={
                <Button
                  variant='outline'
                  id='multi-step-deal-details-duration'
                  className='w-full justify-between font-normal'
                  size='lg'
                />
              }
            >
              {range?.from && range?.to
                ? `${range.from.toLocaleDateString('en-CA')} to ${range.to.toLocaleDateString('en-CA')}`
                : 'YYYY-MM-DD to YYYY-MM-DD'}
              <IconPlaceholder
                lucide='ChevronDownIcon'
                tabler='IconChevronDown'
                hugeicons='ArrowDown01Icon'
                phosphor='CaretDownIcon'
                remixicon='RiArrowDownSLine'
              />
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
        <div className='flex flex-col items-start gap-2 md:max-lg:col-span-2'>
          <Label className='py-1 text-sm font-medium'>Notify Users</Label>
          <div className='flex size-full flex-wrap items-center gap-x-6 gap-y-2'>
            {['Email', 'SMS', 'Push Notifications'].map(label => (
              <div key={label} className='flex items-center gap-2'>
                <Checkbox id={label} className='size-5' />
                <Label htmlFor={label}>{label}</Label>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className='flex justify-between gap-4'>
        <Button variant='secondary' size='lg' onClick={() => stepper.navigation.prev()}>
          <IconPlaceholder
            lucide='ArrowLeftIcon'
            tabler='IconArrowLeft'
            hugeicons='ArrowLeft02Icon'
            phosphor='ArrowLeftIcon'
            remixicon='RiArrowLeftLine'
          />
          Previous
        </Button>
        <Button size='lg' onClick={() => stepper.navigation.next()}>
          Next
          <IconPlaceholder
            lucide='ArrowRightIcon'
            tabler='IconArrowRight'
            hugeicons='ArrowRight02Icon'
            phosphor='ArrowRightIcon'
            remixicon='RiArrowRightLine'
          />
        </Button>
      </div>
    </CardContent>
  )
}

export default DealDetailsStep
