'use client'

import { useEffect, useState } from 'react'

import { useMedia } from 'react-use'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList
} from '@/components/ui/combobox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'

import { useSliderWithInput } from '@/hooks/use-slider-with-input'

type CategoryFilterProps = {
  className?: string
}

const items = [
  'California',
  'Florida',
  'Montana',
  'New York',
  'Oregon',
  'Washington',
  'Wyoming',
  'Alberta',
  'British Columbia',
  'Manitoba',
  'New Brunswick',
  'Newfoundland and Labrador',
  'Nova Scotia',
  'Ontario',
  'Prince Edward Island',
  'Quebec',
  'Saskatchewan'
]

const yearBuiltMinItems = [
  { label: 'Min', value: null },
  { label: '2018', value: '2018' },
  { label: '2019', value: '2019' },
  { label: '2020', value: '2020' },
  { label: '2021', value: '2021' },
  { label: '2022', value: '2022' },
  { label: '2023', value: '2023' },
  { label: '2024', value: '2024' },
  { label: '2025', value: '2025' }
]

const yearBuiltMaxItems = [
  { label: 'Max', value: null },
  { label: '2018', value: '2018' },
  { label: '2019', value: '2019' },
  { label: '2020', value: '2020' },
  { label: '2021', value: '2021' },
  { label: '2022', value: '2022' },
  { label: '2023', value: '2023' },
  { label: '2024', value: '2024' },
  { label: '2025', value: '2025' }
]

const CategoryFilter = ({ className }: CategoryFilterProps) => {
  const [open, setOpen] = useState(false)

  const isCompactScreen = useMedia('(max-width: 767px)', false)

  useEffect(() => {
    if (!isCompactScreen) {
      setOpen(false)
    }
  }, [isCompactScreen])

  const FilterContent = () => {
    const minPrice = 1000
    const maxPrice = 5000000
    const initialPrice = [500000, 1500000]

    const minSqrFt = 700
    const maxSqrFt = 50000
    const initialSqrFt = [5000, 15000]

    const {
      sliderValue: priceSliderValue,
      inputValues: priceInputValues,
      validateAndUpdateValue: priceValidateAndUpdateValue,
      handleInputChange: handlePriceInputChange,
      handleSliderChange: handlePriceSliderChange
    } = useSliderWithInput({ minValue: minPrice, maxValue: maxPrice, initialValue: initialPrice })

    const {
      sliderValue: sqrFtSliderValue,
      inputValues: sqrFtInputValues,
      validateAndUpdateValue: sqrFtValidateAndUpdateValue,
      handleInputChange: handleSqrFtInputChange,
      handleSliderChange: handleSqrFtSliderChange
    } = useSliderWithInput({ minValue: minSqrFt, maxValue: maxSqrFt, initialValue: initialSqrFt })

    return (
      <>
        {/* Location */}
        <CardContent className='flex flex-col gap-2'>
          <Label htmlFor='location'>Location</Label>
          <Combobox id='location' items={items}>
            <ComboboxInput placeholder='Any city' />
            <ComboboxContent>
              <ComboboxEmpty>No city found.</ComboboxEmpty>
              <ComboboxList>
                {item => (
                  <ComboboxItem key={item} value={item}>
                    {item}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </CardContent>

        {/* Rental Period */}
        <CardContent className='flex flex-col gap-2'>
          <Label htmlFor='rentalPeriod'>Rental Period</Label>
          <div className='relative grid h-8.5 grid-cols-[1fr_1fr] font-medium'>
            <Switch
              id='rentalPeriod'
              className='peer data-checked:bg-input/50 data-unchecked:bg-input/50 [&_span]:bg-background! absolute inset-0 rounded-lg data-[size=default]:h-[inherit] data-[size=default]:w-full [&_span]:ms-px [&_span]:rounded-lg! [&_span]:transition-transform [&_span]:duration-450 [&_span]:ease-[cubic-bezier(0.16,1,0.3,1)] [&_span]:group-data-[size=default]/switch:h-7 [&_span]:group-data-[size=default]/switch:w-1/2 [&_span]:data-checked:translate-x-[99%] [&_span]:data-checked:rtl:-translate-x-[99%]'
              aria-label='Switch with icon indicators'
            />
            <span className='peer-data-checked:text-muted-foreground/70 pointer-events-none relative flex w-full items-center justify-center text-center'>
              Yearly
            </span>
            <span className='peer-data-unchecked:text-muted-foreground/70 pointer-events-none relative flex items-center justify-center text-center'>
              Monthly
            </span>
          </div>
        </CardContent>

        {/* Property Type */}
        <CardContent className='flex flex-col gap-4'>
          <Label>Property type</Label>
          <div className='flex flex-col gap-4'>
            <div className='flex items-center gap-2'>
              <Checkbox id='singleFamily' className='size-6 **:[svg]:size-5!' />
              <Label htmlFor='singleFamily'>Single-Family</Label>
            </div>
            <div className='flex items-center gap-2'>
              <Checkbox id='townHomes' className='size-6 **:[svg]:size-5!' />
              <Label htmlFor='townHomes'>Townhomes</Label>
            </div>
            <div className='flex items-center gap-2'>
              <Checkbox id='multiFamily' className='size-6 **:[svg]:size-5!' />
              <Label htmlFor='multiFamily'>Multi-Family</Label>
            </div>
            <div className='flex items-center gap-2'>
              <Checkbox id='condo' className='size-6 **:[svg]:size-5!' />
              <Label htmlFor='condo'>Condo</Label>
            </div>
          </div>
        </CardContent>

        {/* Furnished Type */}
        <CardContent className='flex flex-col gap-2'>
          <Label htmlFor='furnishedType'>Furnished Type</Label>
          <div className='relative grid h-8.5 grid-cols-[1fr_1fr] font-medium'>
            <Switch
              id='furnishedType'
              className='peer data-checked:bg-input/50 data-unchecked:bg-input/50 [&_span]:bg-background! absolute inset-0 rounded-lg data-[size=default]:h-[inherit] data-[size=default]:w-full [&_span]:ms-px [&_span]:rounded-lg! [&_span]:transition-transform [&_span]:duration-450 [&_span]:ease-[cubic-bezier(0.16,1,0.3,1)] [&_span]:group-data-[size=default]/switch:h-7 [&_span]:group-data-[size=default]/switch:w-1/2 [&_span]:data-checked:translate-x-[99%] [&_span]:data-checked:rtl:-translate-x-[99%]'
              aria-label='Switch with icon indicators'
            />
            <span className='peer-data-checked:text-muted-foreground/70 pointer-events-none relative flex w-full items-center justify-center text-center'>
              Furnished
            </span>
            <span className='peer-data-unchecked:text-muted-foreground/70 pointer-events-none relative flex items-center justify-center text-center'>
              Unfurnished
            </span>
          </div>
        </CardContent>

        {/* Bedrooms */}
        <CardContent className='flex flex-col gap-2'>
          <Label>Bedrooms</Label>
          <div className='flex items-center gap-2'>
            <Badge className='bg-primary/10 [&:has([data-checked])]:bg-primary text-primary [&:has([data-checked])]:text-primary-foreground relative gap-2'>
              <Checkbox id='anyBedrooms' className='sr-only absolute' />
              <label htmlFor='anyBedrooms' className='cursor-pointer select-none after:absolute after:inset-0'>
                Any
              </label>
            </Badge>
            <Badge className='bg-primary/10 [&:has([data-checked])]:bg-primary text-primary [&:has([data-checked])]:text-primary-foreground relative gap-2'>
              <Checkbox id='1Bedroom' className='sr-only absolute' />
              <label htmlFor='1Bedroom' className='cursor-pointer select-none after:absolute after:inset-0'>
                1
              </label>
            </Badge>
            <Badge className='bg-primary/10 [&:has([data-checked])]:bg-primary text-primary [&:has([data-checked])]:text-primary-foreground relative gap-2'>
              <Checkbox id='2Bedrooms' className='sr-only absolute' />
              <label htmlFor='2Bedrooms' className='cursor-pointer select-none after:absolute after:inset-0'>
                2
              </label>
            </Badge>
            <Badge className='bg-primary/10 [&:has([data-checked])]:bg-primary text-primary [&:has([data-checked])]:text-primary-foreground relative gap-2'>
              <Checkbox id='3Bedrooms' className='sr-only absolute' />
              <label htmlFor='3Bedrooms' className='cursor-pointer select-none after:absolute after:inset-0'>
                3
              </label>
            </Badge>
            <Badge className='bg-primary/10 [&:has([data-checked])]:bg-primary text-primary [&:has([data-checked])]:text-primary-foreground relative gap-2'>
              <Checkbox id='4Bedrooms' className='sr-only absolute' />
              <label htmlFor='4Bedrooms' className='cursor-pointer select-none after:absolute after:inset-0'>
                4
              </label>
            </Badge>
            <Badge className='bg-primary/10 [&:has([data-checked])]:bg-primary text-primary [&:has([data-checked])]:text-primary-foreground relative gap-2'>
              <Checkbox id='5+Bedrooms' className='sr-only absolute' />
              <label htmlFor='5+Bedrooms' className='cursor-pointer select-none after:absolute after:inset-0'>
                5+
              </label>
            </Badge>
          </div>
        </CardContent>

        {/* Bathrooms */}
        <CardContent className='flex flex-col gap-2'>
          <Label>Bathrooms</Label>
          <div className='flex items-center gap-2'>
            <Badge className='bg-primary/10 [&:has([data-checked])]:bg-primary text-primary [&:has([data-checked])]:text-primary-foreground relative gap-2'>
              <Checkbox id='anyBathrooms' className='sr-only absolute' />
              <label htmlFor='anyBathrooms' className='cursor-pointer select-none after:absolute after:inset-0'>
                Any
              </label>
            </Badge>
            <Badge className='bg-primary/10 [&:has([data-checked])]:bg-primary text-primary [&:has([data-checked])]:text-primary-foreground relative gap-2'>
              <Checkbox id='1Bathroom' className='sr-only absolute' />
              <label htmlFor='1Bathroom' className='cursor-pointer select-none after:absolute after:inset-0'>
                1
              </label>
            </Badge>
            <Badge className='bg-primary/10 [&:has([data-checked])]:bg-primary text-primary [&:has([data-checked])]:text-primary-foreground relative gap-2'>
              <Checkbox id='2Bathrooms' className='sr-only absolute' />
              <label htmlFor='2Bathrooms' className='cursor-pointer select-none after:absolute after:inset-0'>
                2
              </label>
            </Badge>
            <Badge className='bg-primary/10 [&:has([data-checked])]:bg-primary text-primary [&:has([data-checked])]:text-primary-foreground relative gap-2'>
              <Checkbox id='3Bathrooms' className='sr-only absolute' />
              <label htmlFor='3Bathrooms' className='cursor-pointer select-none after:absolute after:inset-0'>
                3
              </label>
            </Badge>
            <Badge className='bg-primary/10 [&:has([data-checked])]:bg-primary text-primary [&:has([data-checked])]:text-primary-foreground relative gap-2'>
              <Checkbox id='4Bathrooms' className='sr-only absolute' />
              <label htmlFor='4Bathrooms' className='cursor-pointer select-none after:absolute after:inset-0'>
                4
              </label>
            </Badge>
            <Badge className='bg-primary/10 [&:has([data-checked])]:bg-primary text-primary [&:has([data-checked])]:text-primary-foreground relative gap-2'>
              <Checkbox id='5+Bathrooms' className='sr-only absolute' />
              <label htmlFor='5+Bathrooms' className='cursor-pointer select-none after:absolute after:inset-0'>
                5+
              </label>
            </Badge>
          </div>
        </CardContent>

        {/* Price Range */}
        <CardContent className='*:not-first:mt-3'>
          <Label>Price Range</Label>
          <div className='flex flex-col gap-3'>
            <div className='flex items-center gap-2'>
              <Input
                className='flex-1'
                type='text'
                inputMode='decimal'
                value={priceInputValues[0]}
                onChange={e => handlePriceInputChange(e, 0)}
                onBlur={() => priceValidateAndUpdateValue(priceInputValues[0], 0)}
                placeholder='Min'
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    priceValidateAndUpdateValue(priceInputValues[0], 0)
                  }
                }}
                aria-label='Enter minimum value'
              />
              <Input
                className='flex-1'
                type='text'
                inputMode='decimal'
                value={priceInputValues[1]}
                onChange={e => handlePriceInputChange(e, 1)}
                onBlur={() => priceValidateAndUpdateValue(priceInputValues[1], 1)}
                placeholder='Max'
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    priceValidateAndUpdateValue(priceInputValues[1], 1)
                  }
                }}
                aria-label='Enter maximum value'
              />
            </div>
            <Slider
              className='grow'
              value={priceSliderValue}
              onValueChange={value => handlePriceSliderChange(Array.isArray(value) ? value : [value])}
              min={minPrice}
              max={maxPrice}
              aria-label='Dual range slider with input'
            />
            <div className='text-muted-foreground flex items-center justify-between'>
              <span className='text-base'>${minPrice}</span>
              <span className='text-base'>${maxPrice}</span>
            </div>
          </div>
        </CardContent>

        {/* Square Feet */}
        <CardContent className='*:not-first:mt-3'>
          <Label>Price Range</Label>
          <div className='flex flex-col gap-3'>
            <div className='flex items-center gap-2'>
              <Input
                className='flex-1'
                type='text'
                inputMode='decimal'
                value={sqrFtInputValues[0]}
                onChange={e => handleSqrFtInputChange(e, 0)}
                onBlur={() => sqrFtValidateAndUpdateValue(sqrFtInputValues[0], 0)}
                placeholder='Min'
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    sqrFtValidateAndUpdateValue(sqrFtInputValues[0], 0)
                  }
                }}
                aria-label='Enter minimum value'
              />
              <Input
                className='flex-1'
                type='text'
                inputMode='decimal'
                value={sqrFtInputValues[1]}
                onChange={e => handleSqrFtInputChange(e, 1)}
                onBlur={() => sqrFtValidateAndUpdateValue(sqrFtInputValues[1], 1)}
                placeholder='Max'
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    sqrFtValidateAndUpdateValue(sqrFtInputValues[1], 1)
                  }
                }}
                aria-label='Enter maximum value'
              />
            </div>
            <Slider
              className='grow'
              value={sqrFtSliderValue}
              onValueChange={value => handleSqrFtSliderChange(Array.isArray(value) ? value : [value])}
              min={minSqrFt}
              max={maxSqrFt}
              aria-label='Dual range slider with input'
            />
            <div className='text-muted-foreground flex items-center justify-between'>
              <span className='text-base'>{minSqrFt} Sq Ft</span>
              <span className='text-base'>{maxSqrFt} Sq Ft</span>
            </div>
          </div>
        </CardContent>

        {/* Year Built */}
        <CardContent className='flex flex-col gap-3'>
          <Label>Year Built</Label>
          <div className='flex items-center gap-2'>
            <Select items={yearBuiltMinItems}>
              <SelectTrigger className='flex-1'>
                <SelectValue placeholder='Min' />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {yearBuiltMinItems.map(item => (
                    <SelectItem key={item.value ?? 'null'} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
            <Select items={yearBuiltMaxItems}>
              <SelectTrigger className='flex-1'>
                <SelectValue placeholder='Max' />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {yearBuiltMaxItems.map(item => (
                    <SelectItem key={item.value ?? 'null'} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </CardContent>

        {/* Amenities */}
        <CardContent className='flex flex-col gap-2'>
          <Label>Amenities</Label>
          <div className='flex flex-wrap items-center gap-2'>
            <Badge className='bg-primary/10 [&:has([data-checked])]:bg-primary text-primary [&:has([data-checked])]:text-primary-foreground relative h-6 gap-2 px-3 py-1'>
              <Checkbox id='airConditioning' className='sr-only absolute' />
              <label htmlFor='airConditioning' className='cursor-pointer select-none after:absolute after:inset-0'>
                Air Conditioning
              </label>
            </Badge>
            <Badge className='bg-primary/10 [&:has([data-checked])]:bg-primary text-primary [&:has([data-checked])]:text-primary-foreground relative h-6 gap-2 px-3 py-1'>
              <Checkbox id='assistedLeaving' className='sr-only absolute' />
              <label htmlFor='assistedLeaving' className='cursor-pointer select-none after:absolute after:inset-0'>
                Assisted Leaving
              </label>
            </Badge>
            <Badge className='bg-primary/10 [&:has([data-checked])]:bg-primary text-primary [&:has([data-checked])]:text-primary-foreground relative h-6 gap-2 px-3 py-1'>
              <Checkbox id='controlledAccess' className='sr-only absolute' />
              <label htmlFor='controlledAccess' className='cursor-pointer select-none after:absolute after:inset-0'>
                Controlled Access
              </label>
            </Badge>
            <Badge className='bg-primary/10 [&:has([data-checked])]:bg-primary text-primary [&:has([data-checked])]:text-primary-foreground relative h-6 gap-2 px-3 py-1'>
              <Checkbox id='highspeedInternet' className='sr-only absolute' />
              <label htmlFor='highspeedInternet' className='cursor-pointer select-none after:absolute after:inset-0'>
                Highspeed internet
              </label>
            </Badge>
            <Badge className='bg-primary/10 [&:has([data-checked])]:bg-primary text-primary [&:has([data-checked])]:text-primary-foreground relative h-6 gap-2 px-3 py-1'>
              <Checkbox id='extraStorage' className='sr-only absolute' />
              <label htmlFor='extraStorage' className='cursor-pointer select-none after:absolute after:inset-0'>
                Extra Storage
              </label>
            </Badge>
            <Badge className='bg-primary/10 [&:has([data-checked])]:bg-primary text-primary [&:has([data-checked])]:text-primary-foreground relative h-6 gap-2 px-3 py-1'>
              <Checkbox id='petAllowed' className='sr-only absolute' />
              <label htmlFor='petAllowed' className='cursor-pointer select-none after:absolute after:inset-0'>
                Pet allowed
              </label>
            </Badge>
          </div>
        </CardContent>
      </>
    )
  }

  return (
    <section className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        {/* Mobile Filter Trigger */}
        <div className='mb-4 md:hidden'>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              render={
                <Button variant='outline' className='w-full'>
                  <IconPlaceholder
                    lucide='FilterIcon'
                    tabler='IconFilter'
                    hugeicons='FilterIcon'
                    phosphor='Funnel'
                    remixicon='RiFilterLine'
                    className='mr-2'
                  />
                  Filter
                </Button>
              }
            />
            <SheetContent
              side='left'
              className='gap-8 overflow-y-auto pb-6 data-[side=left]:w-75 data-[side=left]:sm:w-100 data-[side=left]:sm:max-w-none'
            >
              <SheetHeader className='p-6 pb-0'>
                <SheetTitle className='text-2xl font-semibold'>Property Filter</SheetTitle>
              </SheetHeader>
              <FilterContent />
            </SheetContent>
          </Sheet>
        </div>

        <div className='grid grid-cols-6 gap-6'>
          {/* Desktop Filter Card */}
          <Card className={cn('col-span-2 hidden gap-8 shadow-none md:inline-flex md:max-lg:col-span-3', className)}>
            <CardHeader className='gap-0'>
              <CardTitle className='text-2xl font-semibold'>Property Filter</CardTitle>
            </CardHeader>
            <FilterContent />
          </Card>
          <Card className='col-span-6 min-h-100 border border-dashed shadow-none ring-0 md:col-span-4 md:max-lg:col-span-3' />
        </div>
      </div>
    </section>
  )
}

export default CategoryFilter
