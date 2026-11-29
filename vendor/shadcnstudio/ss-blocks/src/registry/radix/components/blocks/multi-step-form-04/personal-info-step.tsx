'use client'

import { useState } from 'react'

import { format } from 'date-fns'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'
import type { StepperType } from '@/components/shadcn-studio/blocks/multi-step-form-04/multi-step-form'

const countries = [
  { value: null, label: 'Select Country' },
  { value: 'us', label: 'United States' },
  { value: 'uk', label: 'United Kingdom' },
  { value: 'in', label: 'India' },
  { value: 'ca', label: 'Canada' }
]

const languages = [
  { value: null, label: 'Select Language' },
  { value: 'en', label: 'English' },
  { value: 'es', label: 'Spanish' },
  { value: 'fr', label: 'French' }
]

const PersonalInfoStep = ({ stepper }: { stepper: StepperType }) => {
  const [birthDate, setBirthDate] = useState<Date>()
  const [isBirthDateOpen, setIsBirthDateOpen] = useState(false)

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-col items-start gap-1'>
        <h2 className='text-base font-semibold'>Personal Info</h2>
        <p className='text-muted-foreground text-sm'>Enter Your Personal Information.</p>
      </div>
      <div className='grid grid-cols-1 gap-6 sm:grid-cols-2'>
        <div className='flex flex-col items-start gap-2'>
          <Label htmlFor='multi-step-4-personal-first-name'>First Name</Label>
          <Input id='multi-step-4-personal-first-name' placeholder='John' />
        </div>
        <div className='flex flex-col items-start gap-2'>
          <Label htmlFor='multi-step-4-personal-last-name'>Last Name</Label>
          <Input id='multi-step-4-personal-last-name' placeholder='Doe' />
        </div>
        <div className='flex flex-col items-start gap-2'>
          <Label htmlFor='multi-step-4-personal-country'>Country</Label>
          <Select>
            <SelectTrigger id='multi-step-4-personal-country' className='w-full'>
              <SelectValue placeholder='Select Country' />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {countries
                  .filter(country => country.value)
                  .map(country => (
                    <SelectItem key={country.value} value={country.value as string}>
                      {country.label}
                    </SelectItem>
                  ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
        <div className='flex flex-col items-start gap-2'>
          <Label htmlFor='multi-step-4-personal-phone'>Phone No.</Label>
          <Input id='multi-step-4-personal-phone' type='tel' placeholder='+1 123 456 7890' />
        </div>
        <div className='flex flex-col items-start gap-2'>
          <Label htmlFor='multi-step-4-personal-birth-date'>Birth Date</Label>
          <Popover open={isBirthDateOpen} onOpenChange={setIsBirthDateOpen}>
            <PopoverTrigger asChild>
              <Button
                id='multi-step-4-personal-birth-date'
                variant='outline'
                className={cn('w-full justify-start font-normal', !birthDate && 'text-muted-foreground')}
              >
                <IconPlaceholder
                  lucide='CalendarIcon'
                  tabler='IconCalendar'
                  hugeicons='Calendar04Icon'
                  phosphor='CalendarBlankIcon'
                  remixicon='RiCalendarLine'
                  className='mr-2 size-4'
                />
                {birthDate ? format(birthDate, 'PPP') : 'Select Birth Date'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className='w-auto p-0' align='start'>
              <Calendar
                mode='single'
                selected={birthDate}
                onSelect={date => {
                  setBirthDate(date)
                  setIsBirthDateOpen(false)
                }}
                captionLayout='dropdown'
                defaultMonth={birthDate}
              />
            </PopoverContent>
          </Popover>
        </div>
        <div className='flex flex-col items-start gap-2'>
          <Label htmlFor='multi-step-4-personal-language'>Language</Label>
          <Select>
            <SelectTrigger id='multi-step-4-personal-language' className='w-full'>
              <SelectValue placeholder='Select Language' />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {languages
                  .filter(language => language.value)
                  .map(language => (
                    <SelectItem key={language.value} value={language.value as string}>
                      {language.label}
                    </SelectItem>
                  ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className='flex justify-between gap-4'>
        <Button variant='secondary' onClick={() => stepper.navigation.prev()}>
          <IconPlaceholder
            lucide='ArrowLeftIcon'
            tabler='IconArrowLeft'
            hugeicons='ArrowLeft02Icon'
            phosphor='ArrowLeftIcon'
            remixicon='RiArrowLeftLine'
          />
          Previous
        </Button>
        <Button onClick={() => stepper.navigation.next()}>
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
    </div>
  )
}

export default PersonalInfoStep
