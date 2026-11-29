'use client'

import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'

import { cn } from '@/lib/utils'

const skinConcernItems = [
  { label: 'Acne', value: 'Acne' },
  { label: 'Pigmentation', value: 'Pigmentation' },
  { label: 'Dark Spots', value: 'Dark Spots' },
  { label: 'Dull Skin', value: 'Dull Skin' },
  { label: 'Aging Signs', value: 'Aging Signs' },
  { label: 'Sensitive Skin', value: 'Sensitive Skin' },
  { label: 'Acne Scars', value: 'Acne Scars' },
  { label: 'Uneven Skin Tone', value: 'Uneven Skin Tone' }
]

const preferredTreatmentItems = [
  { label: 'Acne Treatment', value: 'Acne Treatment' },
  { label: 'Pigmentation Care', value: 'Pigmentation Care' },
  { label: 'Skin Glow Therapy', value: 'Skin Glow Therapy' },
  { label: 'Anti-Aging Care', value: 'Anti-Aging Care' },
  { label: 'Laser Skin Treatment', value: 'Laser Skin Treatment' },
  { label: 'Hydration Facial', value: 'Hydration Facial' },
  { label: 'Dark Spots Treatment', value: 'Dark Spots Treatment' },
  { label: 'Skin Analysis Consultation', value: 'Skin Analysis Consultation' }
]

const ContactForm = () => {
  const [skinConcern, setSkinConcern] = useState('')
  const [preferredTreatment, setPreferredTreatment] = useState('')
  const [open, setOpen] = useState(false)
  const [date, setDate] = useState<Date | undefined>(undefined)

  return (
    <Card className='h-full shadow-none ring-0'>
      <CardContent>
        <form className='grid gap-6 sm:grid-cols-1 lg:grid-cols-2' onSubmit={e => e.preventDefault()}>
          <div className='space-y-2.5'>
            <Label htmlFor='name' className='text-muted-foreground'>
              Full Name
            </Label>
            <Input
              type='text'
              id='name'
              className='input-lg bg-background/40 dark:border-primary/20 border-border dark:bg-muted/20'
              placeholder='Full Name'
            />
          </div>

          <div className='space-y-2.5'>
            <Label htmlFor='email' className='text-muted-foreground'>
              Email Address
            </Label>
            <Input
              type='email'
              id='email'
              className='input-lg bg-background/40 border-border dark:border-primary/20 dark:bg-muted/20'
              placeholder='Email Address'
            />
          </div>
          <div className='space-y-2.5'>
            <Label htmlFor='phone' className='text-muted-foreground'>
              Phone Number
            </Label>
            <Input
              type='number'
              id='phone'
              className='input-lg bg-background/40 border-border dark:border-primary/20 dark:bg-muted/20'
              placeholder='Phone Number'
            />
          </div>
          <div className='space-y-2.5'>
            <Label htmlFor='date' className='text-muted-foreground'>
              Preferred Date
            </Label>
            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger
                render={
                  <Button
                    size='lg'
                    variant='outline'
                    id='date'
                    className={cn(
                      'bg-background/40! hover:bg-background/40! dark:border-primary/20! dark:bg-muted/20! mb-0 w-full justify-between border',
                      date
                        ? 'text-foreground hover:text-foreground'
                        : 'text-muted-foreground hover:text-muted-foreground'
                    )}
                  />
                }
              >
                {date ? date.toLocaleDateString() : 'dd/mm/yyyy'}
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
                  mode='single'
                  selected={date}
                  onSelect={date => {
                    setDate(date)
                    setOpen(false)
                  }}
                  className='**:[td]:rounded-full!'
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className='space-y-2.5'>
            <Label htmlFor='skin-concern' className='text-muted-foreground'>
              Skin Concern
            </Label>
            <Select value={skinConcern} onValueChange={value => setSkinConcern(value ?? '')}>
              <SelectTrigger
                id='skin-concern'
                className='input-lg bg-background/40 border-border focus-visible:border-border dark:border-primary/20 dark:bg-muted/20 w-full'
              >
                <SelectValue placeholder='Select Your Skin Concern' />
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                <SelectGroup>
                  {skinConcernItems.map(item => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className='space-y-2.5'>
            <Label htmlFor='preferred-treatment' className='text-muted-foreground'>
              Preferred Treatment
            </Label>
            <Select value={preferredTreatment} onValueChange={value => setPreferredTreatment(value ?? '')}>
              <SelectTrigger
                id='preferred-treatment'
                className='input-lg bg-background/40 border-border focus-visible:border-border dark:border-primary/20 dark:bg-muted/20 w-full'
              >
                <SelectValue placeholder='Select Treatment' />
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                <SelectGroup>
                  {preferredTreatmentItems.map(item => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className='col-span-full w-full space-y-2.5'>
            <Label htmlFor='message' className='text-muted-foreground'>
              Tell us about your Skin concern
            </Label>
            <Textarea
              id='message'
              className='bg-background/40 border-border/40 focus-visible:border-border dark:border-primary/20 dark:bg-muted/20 h-36 resize-none'
              placeholder='Share your concern so we can guide you better'
            />
          </div>

          <Button
            type='submit'
            size='lg'
            className='relative col-span-full self-start overflow-hidden before:absolute before:inset-0 before:rounded-[inherit] before:bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.5)_50%,transparent_75%,transparent_100%)] before:bg-size-[250%_250%,100%_100%] before:bg-position-[200%_0,0_0] before:bg-no-repeat before:transition-[background-position_0s_ease] before:duration-1000 hover:before:bg-position-[-100%_0,0_0] dark:before:bg-[linear-gradient(45deg,transparent_25%,rgba(0,0,0,0.2)_50%,transparent_75%,transparent_100%)]'
          >
            Submit
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

export default ContactForm
