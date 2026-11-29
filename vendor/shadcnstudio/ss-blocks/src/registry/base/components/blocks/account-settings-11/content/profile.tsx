'use client'

import { useRef, useState } from 'react'
import type { ChangeEvent } from 'react'

import { toast } from 'sonner'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'

const MAX_LOGO_SIZE_BYTES = 2 * 1024 * 1024

const CUISINE_OPTIONS = [
  { value: 'indian', label: 'Indian' },
  { value: 'chinese', label: 'Chinese' },
  { value: 'italian', label: 'Italian' },
  { value: 'continental', label: 'Continental' },
  { value: 'multi-cuisine', label: 'Multi-cuisine' },
  { value: 'fast-food', label: 'Fast Food' },
  { value: 'bakery-cafe', label: 'Bakery & Café' }
]

const Profile = () => {
  const logoInputRef = useRef<HTMLInputElement>(null)
  const [logo, setLogo] = useState<string | null>(null)
  const [cuisineType, setCuisineType] = useState('italian')

  const handleLogoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]

    if (!file) return

    if (file.size > MAX_LOGO_SIZE_BYTES) {
      toast.error('Logo must be 2MB or smaller')
      e.target.value = ''

      return
    }

    setLogo(URL.createObjectURL(file))
  }

  const removeLogo = () => {
    setLogo(null)
    if (logoInputRef.current) logoInputRef.current.value = ''
  }

  return (
    <div className='flex flex-col gap-10'>
      <div className='grid grid-cols-1 gap-8 lg:grid-cols-3'>
        <div>
          <h3 className='text-base font-semibold'>Restaurant Identity</h3>
          <p className='text-muted-foreground mt-1 text-sm'>
            Basic information about your restaurant that appears on invoices and receipts.
          </p>
        </div>
        <div className='flex flex-col gap-5 lg:col-span-2'>
          <div>
            <Label className='mb-2 block'>Restaurant Logo</Label>
            <div className='flex items-center gap-4'>
              <div className='relative shrink-0'>
                <div className='bg-muted flex h-20 w-20 items-center justify-center overflow-hidden rounded-lg border'>
                  {logo ? (
                    <img src={logo} alt='Restaurant logo' className='h-full w-full object-cover' />
                  ) : (
                    <IconPlaceholder
                      lucide='UtensilsCrossedIcon'
                      tabler='IconToolsKitchen2'
                      hugeicons='RestaurantIcon'
                      phosphor='ForkKnifeIcon'
                      remixicon='RiRestaurantLine'
                      className='text-muted-foreground size-8'
                    />
                  )}
                </div>
                {logo && (
                  <Button
                    type='button'
                    size='icon'
                    aria-label='Remove logo'
                    className='absolute -top-2 -right-2 size-5 rounded-full'
                    onClick={removeLogo}
                  >
                    <IconPlaceholder
                      lucide='XIcon'
                      tabler='IconX'
                      hugeicons='Cancel01Icon'
                      phosphor='XIcon'
                      remixicon='RiCloseLine'
                      className='size-3'
                    />
                  </Button>
                )}
              </div>
              <div className='flex flex-col gap-1'>
                <Button type='button' variant='outline' size='sm' onClick={() => logoInputRef.current?.click()}>
                  <IconPlaceholder
                    lucide='UploadCloudIcon'
                    tabler='IconCloudUpload'
                    hugeicons='CloudUploadIcon'
                    phosphor='CloudArrowUpIcon'
                    remixicon='RiUploadCloud2Line'
                    className='size-4'
                  />
                  Upload Logo
                </Button>
                <p className='text-muted-foreground text-xs'>PNG, JPG up to 2MB. Recommended 200×200px.</p>
              </div>
              <input ref={logoInputRef} type='file' accept='image/*' className='sr-only' onChange={handleLogoChange} />
            </div>
          </div>

          <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
            <div className='flex flex-col gap-1.5'>
              <Label htmlFor='account-settings-11-name'>Restaurant Name</Label>
              <Input id='account-settings-11-name' placeholder='RestroPOS' />
            </div>
            <div className='flex flex-col gap-1.5'>
              <Label htmlFor='account-settings-11-tagline'>Tagline</Label>
              <Input id='account-settings-11-tagline' placeholder='Authentic flavours since 2010' />
            </div>
          </div>

          <div className='flex flex-col gap-1.5'>
            <Label htmlFor='account-settings-11-description'>Description</Label>
            <Textarea
              id='account-settings-11-description'
              rows={3}
              placeholder='A warm, welcoming restaurant offering a curated menu of fresh, seasonal dishes…'
            />
          </div>

          <div className='grid grid-cols-1 gap-4 sm:grid-cols-3'>
            <div className='flex flex-col gap-1.5'>
              <Label htmlFor='account-settings-11-cuisine'>Cuisine Type</Label>
              <Select
                items={CUISINE_OPTIONS}
                value={cuisineType}
                onValueChange={value => value && setCuisineType(value)}
              >
                <SelectTrigger id='account-settings-11-cuisine' className='w-full'>
                  <SelectValue placeholder='Select cuisine' />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Cuisine Type</SelectLabel>
                    {CUISINE_OPTIONS.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            <div className='flex flex-col gap-1.5'>
              <Label htmlFor='account-settings-11-capacity'>Seating Capacity</Label>
              <Input id='account-settings-11-capacity' type='number' min={1} placeholder='80' />
            </div>
            <div className='flex flex-col gap-1.5'>
              <Label htmlFor='account-settings-11-license'>Business License No.</Label>
              <Input id='account-settings-11-license' placeholder='12-345678901234' />
            </div>
          </div>
        </div>
      </div>

      <Separator />

      <div className='grid grid-cols-1 gap-8 lg:grid-cols-3'>
        <div>
          <h3 className='text-base font-semibold'>Contact &amp; Location</h3>
          <p className='text-muted-foreground mt-1 text-sm'>
            Address and contact details displayed on invoices and in delivery settings.
          </p>
        </div>
        <div className='flex flex-col gap-5 lg:col-span-2'>
          <div className='flex flex-col gap-1.5'>
            <Label htmlFor='account-settings-11-address'>Street Address</Label>
            <Input id='account-settings-11-address' placeholder='742 N Main Street' />
          </div>

          <div className='grid grid-cols-2 gap-4 sm:grid-cols-4'>
            <div className='flex flex-col gap-1.5 sm:col-span-2'>
              <Label htmlFor='account-settings-11-city'>City</Label>
              <Input id='account-settings-11-city' placeholder='Austin' />
            </div>
            <div className='flex flex-col gap-1.5'>
              <Label htmlFor='account-settings-11-state'>State</Label>
              <Input id='account-settings-11-state' placeholder='TX' />
            </div>
            <div className='flex flex-col gap-1.5'>
              <Label htmlFor='account-settings-11-zip'>ZIP Code</Label>
              <Input id='account-settings-11-zip' placeholder='78701' />
            </div>
          </div>

          <div className='grid grid-cols-1 gap-4 sm:grid-cols-3'>
            <div className='flex flex-col gap-1.5'>
              <Label htmlFor='account-settings-11-phone'>Phone</Label>
              <Input id='account-settings-11-phone' type='tel' placeholder='+1 (512) 555-4890' />
            </div>
            <div className='flex flex-col gap-1.5'>
              <Label htmlFor='account-settings-11-email'>Email</Label>
              <Input id='account-settings-11-email' type='email' placeholder='info@restropos.com' />
            </div>
            <div className='flex flex-col gap-1.5'>
              <Label htmlFor='account-settings-11-website'>Website</Label>
              <Input id='account-settings-11-website' placeholder='www.restropos.com' />
            </div>
          </div>

          <div className='flex justify-end'>
            <Button type='button' className='min-w-28' onClick={() => toast.success('Profile settings saved')}>
              Save Changes
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile
