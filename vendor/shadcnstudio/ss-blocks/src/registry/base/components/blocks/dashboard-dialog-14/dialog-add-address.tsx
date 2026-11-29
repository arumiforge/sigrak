'use client'

import { useState, type ReactElement } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'

import { cn } from '@/lib/utils'

type Props = {
  trigger: ReactElement
  defaultOpen?: boolean
  className?: string
}

const countries = [
  {
    value: null,
    label: 'Select country'
  },
  {
    value: 'india',
    label: (
      <>
        <span className='flex items-center gap-2'>
          <img
            src='https://cdn.shadcnstudio.com/ss-assets/flags/india.png'
            alt={`India flag`}
            className='h-4 w-5 shrink-0'
          />
          <span className='truncate'>India</span>
        </span>
      </>
    )
  },
  {
    value: 'china',
    label: (
      <>
        <span className='flex items-center gap-2'>
          <img
            src='https://cdn.shadcnstudio.com/ss-assets/flags/china.png'
            alt={`China flag`}
            className='h-4 w-5 shrink-0'
          />
          <span className='truncate'>China</span>
        </span>
      </>
    )
  },
  {
    value: 'monaco',
    label: (
      <>
        <span className='flex items-center gap-2'>
          <img
            src='https://cdn.shadcnstudio.com/ss-assets/flags/monaco.png'
            alt={`Monaco flag`}
            className='h-4 w-5 shrink-0'
          />
          <span className='truncate'>Monaco</span>
        </span>
      </>
    )
  },
  {
    value: 'serbia',
    label: (
      <>
        <span className='flex items-center gap-2'>
          <img
            src='https://cdn.shadcnstudio.com/ss-assets/flags/serbia.png'
            alt={`Serbia flag`}
            className='h-4 w-5 shrink-0'
          />
          <span className='truncate'>Serbia</span>
        </span>
      </>
    )
  },
  {
    value: 'romania',
    label: (
      <>
        <span className='flex items-center gap-2'>
          <img
            src='https://cdn.shadcnstudio.com/ss-assets/flags/romania.png'
            alt={`Romania flag`}
            className='h-4 w-5 shrink-0'
          />
          <span className='truncate'>Romania</span>
        </span>
      </>
    )
  },
  {
    value: 'mayotte',
    label: (
      <>
        <span className='flex items-center gap-2'>
          <img
            src='https://cdn.shadcnstudio.com/ss-assets/flags/mayotte.png'
            alt={`Mayotte flag`}
            className='h-4 w-5 shrink-0'
          />
          <span className='truncate'>Mayotte</span>
        </span>
      </>
    )
  },
  {
    value: 'iraq',
    label: (
      <>
        <span className='flex items-center gap-2'>
          <img
            src='https://cdn.shadcnstudio.com/ss-assets/flags/iraq.png'
            alt={`Iraq flag`}
            className='h-4 w-5 shrink-0'
          />
          <span className='truncate'>Iraq</span>
        </span>
      </>
    )
  },
  {
    value: 'syria',
    label: (
      <>
        <span className='flex items-center gap-2'>
          <img
            src='https://cdn.shadcnstudio.com/ss-assets/flags/syria.png'
            alt={`Syria flag`}
            className='h-4 w-5 shrink-0'
          />
          <span className='truncate'>Syria</span>
        </span>
      </>
    )
  },
  {
    value: 'korea',
    label: (
      <>
        <span className='flex items-center gap-2'>
          <img
            src='https://cdn.shadcnstudio.com/ss-assets/flags/korea.png'
            alt={`Korea flag`}
            className='h-4 w-5 shrink-0'
          />
          <span className='truncate'>Korea</span>
        </span>
      </>
    )
  },
  {
    value: 'zimbabwe',
    label: (
      <>
        <span className='flex items-center gap-2'>
          <img
            src='https://cdn.shadcnstudio.com/ss-assets/flags/zimbabwe.png'
            alt={`Zimbabwe flag`}
            className='h-4 w-5 shrink-0'
          />
          <span className='truncate'>Zimbabwe</span>
        </span>
      </>
    )
  }
]

const AddAddressDialog = ({ defaultOpen = false, trigger, className }: Props) => {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger} onClick={() => setOpen(true)} />
      <DialogContent
        className={cn(
          'flex flex-col gap-0 p-0 max-sm:max-h-[min(650px,80vh)] sm:max-w-145 [&>[data-slot=dialog-close]>svg]:size-5',
          className
        )}
      >
        <ScrollArea className='flex max-h-full flex-col overflow-hidden'>
          <div className='flex flex-col gap-4 p-6'>
            <DialogHeader className='items-center'>
              <DialogTitle className='text-lg leading-7 font-semibold'>Add New Address</DialogTitle>
              <DialogDescription>Add new address for express delivery</DialogDescription>
            </DialogHeader>

            <div className='grid gap-x-6 gap-y-4 md:grid-cols-2'>
              <RadioGroup className='gap-6 sm:grid-cols-2 md:col-span-2' defaultValue='home'>
                <div className='border-input has-data-checked:border-primary/50 relative flex w-full flex-col items-center gap-4 rounded-md border p-3 outline-none'>
                  <RadioGroupItem value='home' id='home-address' className='order-1' aria-label='plan-radio-basic' />
                  <IconPlaceholder
                    lucide='HouseIcon'
                    tabler='IconHome'
                    hugeicons='Home03Icon'
                    phosphor='HouseIcon'
                    remixicon='RiHome4Line'
                    className='size-8 stroke-1'
                  />
                  <div className='flex grow flex-col items-center gap-2 text-center'>
                    <Label htmlFor='home-address' className='text-base after:absolute after:inset-0'>
                      Home
                    </Label>
                    <p className='text-muted-foreground text-sm'>Delivery time (9am - 9pm)</p>
                  </div>
                </div>
                <div className='border-input has-data-checked:border-primary/50 relative flex w-full flex-col items-center gap-4 rounded-md border p-3 outline-none'>
                  <RadioGroupItem value='2' id='office-address' className='order-1' aria-label='plan-radio-premium' />
                  <IconPlaceholder
                    lucide='BuildingIcon'
                    tabler='IconBuilding'
                    hugeicons='Building02Icon'
                    phosphor='BuildingIcon'
                    remixicon='RiBuilding4Line'
                    className='size-8 stroke-1'
                  />
                  <div className='flex grow flex-col items-center gap-2 text-center'>
                    <Label htmlFor='office-address' className='text-base after:absolute after:inset-0'>
                      Office
                    </Label>
                    <p className='text-muted-foreground text-sm'>Delivery time (9am - 9pm)</p>
                  </div>
                </div>
              </RadioGroup>

              <div className='space-y-2'>
                <Label htmlFor='first-name'>First Name</Label>
                <Input id='first-name' type='text' placeholder='John' />
              </div>

              <div className='space-y-2'>
                <Label htmlFor='last-name'>Last Name</Label>
                <Input id='last-name' type='text' placeholder='Doe' />
              </div>

              <div className='flex flex-col gap-2 md:col-span-2'>
                <Label htmlFor='country'>Country</Label>
                <Select items={countries}>
                  <SelectTrigger id='country' className='w-full'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className='max-h-100 p-1'>
                    {countries.slice(1).map(country => (
                      <SelectItem key={country.value} value={country.value} className='*:items-center'>
                        {country.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className='space-y-2 md:col-span-2'>
                <Label htmlFor='address-line-1'>Address Line 1</Label>
                <Input id='address-line-1' type='text' placeholder='123 Main St' />
              </div>

              <div className='space-y-2 md:col-span-2'>
                <Label htmlFor='address-line-2'>Address Line 2</Label>
                <Input id='address-line-2' type='text' placeholder='Apt 4B' />
              </div>

              <div className='space-y-2'>
                <Label htmlFor='landmark'>Landmark</Label>
                <Input id='landmark' type='text' placeholder='Near Central Park' />
              </div>

              <div className='space-y-2'>
                <Label htmlFor='city'>City</Label>
                <Input id='city' type='text' placeholder='Los Angeles' />
              </div>

              <div className='space-y-2'>
                <Label htmlFor='state'>State</Label>
                <Input id='state' type='text' placeholder='California' />
              </div>

              <div className='space-y-2'>
                <Label htmlFor='zip-code'>Zip Code</Label>
                <Input id='zip-code' type='number' placeholder='90001' />
              </div>

              <div className='flex items-center gap-2'>
                <Switch id='billing-address' />
                <Label htmlFor='billing-address'>Use as a billing address?</Label>
              </div>
            </div>

            <div className='flex justify-end gap-4 sm:flex-row'>
              <Button size='lg'>Submit</Button>
              <DialogClose render={<Button size='lg' className='bg-primary/10 text-primary hover:bg-primary/20' />}>
                Cancel
              </DialogClose>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}

export default AddAddressDialog
