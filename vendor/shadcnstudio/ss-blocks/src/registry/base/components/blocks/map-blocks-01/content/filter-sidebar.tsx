'use client'

// React Imports
import { useState, type ReactNode } from 'react'

// Third-party Imports
import { Dialog as SheetPrimitive } from '@base-ui/react/dialog'

// Type Imports
import type { PropertyType } from '@/components/shadcn-studio/blocks/map-blocks-01/content/map-data'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetClose, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

// Util Imports
import { TYPE_LABELS, formatRent } from '@/components/shadcn-studio/blocks/map-blocks-01/content/map-data'
import { cn } from '@/lib/utils'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const TYPE_ICONS_FILTER: Record<PropertyType, ReactNode> = {
  apartment: (
    <IconPlaceholder
      lucide='BuildingIcon'
      tabler='IconBuilding'
      hugeicons='Building02Icon'
      phosphor='BuildingIcon'
      remixicon='RiBuilding4Line'
      className='size-7'
    />
  ),
  villa: (
    <IconPlaceholder
      lucide='HomeIcon'
      tabler='IconHome'
      hugeicons='Home03Icon'
      phosphor='HouseIcon'
      remixicon='RiHome4Line'
      className='size-7'
    />
  ),
  studio: (
    <IconPlaceholder
      lucide='Building2Icon'
      tabler='IconBuilding'
      hugeicons='Building02Icon'
      phosphor='BuildingOfficeIcon'
      remixicon='RiBuilding2Line'
      className='size-7'
    />
  ),
  commercial: (
    <IconPlaceholder
      lucide='StoreIcon'
      tabler='IconBuildingStore'
      hugeicons='Store01Icon'
      phosphor='StorefrontIcon'
      remixicon='RiStore2Line'
      className='size-7'
    />
  )
}

const SORT_ITEMS = [
  { label: 'Recommended', value: 'recommended' },
  { label: 'Price: Low to High', value: 'price-asc' },
  { label: 'Price: High to Low', value: 'price-desc' },
  { label: 'Newest First', value: 'newest' },
  { label: 'Best Rated', value: 'rating' },
  { label: 'Most Reviews', value: 'reviews' }
]

const BEDROOM_OPTIONS = [
  { value: 'any', label: 'Any' },
  { value: '1', label: '1 BHK' },
  { value: '2', label: '2 BHK' },
  { value: '3', label: '3 BHK' },
  { value: '4+', label: '4+' }
]

const BATHROOM_OPTIONS = ['any', '1', '2', '3', '4+']

const FURNISHING_OPTIONS = [
  { value: 'any', label: 'Any' },
  { value: 'furnished', label: 'Furnished' },
  { value: 'semi', label: 'Semi' },
  { value: 'unfurnished', label: 'None' }
]

const RATING_OPTIONS = [
  { value: 'any', label: 'Any' },
  { value: '3', label: '3+ ★' },
  { value: '4', label: '4+ ★' },
  { value: '4.5', label: '4.5+ ★' }
]

const AMENITIES = ['Pool', 'Gym', 'Balcony', 'Elevator', 'Security', 'Air Conditioning', 'Pet Friendly', 'Garden']

const DEFAULTS = {
  sortBy: 'recommended',
  availableNow: false,
  selectedTypes: [] as PropertyType[],
  rentRange: [0, 10000] as [number, number],
  bedrooms: 'any',
  bathrooms: 'any',
  furnishing: 'any',
  parkingAvailable: false,
  minRating: 'any',
  amenities: [] as string[]
}

const FilterSidebar = ({ open, onOpenChange }: Props) => {
  // States
  const [sortBy, setSortBy] = useState(DEFAULTS.sortBy)
  const [availableNow, setAvailableNow] = useState(DEFAULTS.availableNow)
  const [selectedTypes, setSelectedTypes] = useState<PropertyType[]>(DEFAULTS.selectedTypes)
  const [rentRange, setRentRange] = useState<[number, number]>(DEFAULTS.rentRange)
  const [bedrooms, setBedrooms] = useState(DEFAULTS.bedrooms)
  const [bathrooms, setBathrooms] = useState(DEFAULTS.bathrooms)
  const [furnishing, setFurnishing] = useState(DEFAULTS.furnishing)
  const [parkingAvailable, setParkingAvailable] = useState(DEFAULTS.parkingAvailable)
  const [minRating, setMinRating] = useState(DEFAULTS.minRating)
  const [amenities, setAmenities] = useState<string[]>(DEFAULTS.amenities)

  const handleReset = () => {
    setSortBy(DEFAULTS.sortBy)
    setAvailableNow(DEFAULTS.availableNow)
    setSelectedTypes(DEFAULTS.selectedTypes)
    setRentRange(DEFAULTS.rentRange)
    setBedrooms(DEFAULTS.bedrooms)
    setBathrooms(DEFAULTS.bathrooms)
    setFurnishing(DEFAULTS.furnishing)
    setParkingAvailable(DEFAULTS.parkingAvailable)
    setMinRating(DEFAULTS.minRating)
    setAmenities(DEFAULTS.amenities)
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetPrimitive.Portal>
        <SheetPrimitive.Popup
          data-slot='sheet-content'
          data-side='left'
          className='bg-popover text-popover-foreground fixed z-50 flex w-80 flex-col gap-0 bg-clip-padding p-0 text-sm shadow-lg transition duration-200 ease-in-out data-ending-style:opacity-0 data-starting-style:opacity-0 data-[side=left]:inset-y-0 data-[side=left]:left-0 data-[side=left]:h-full data-[side=left]:w-90 data-[side=left]:border-r data-[side=left]:data-ending-style:-translate-x-10 data-[side=left]:data-starting-style:-translate-x-10 data-[side=left]:sm:max-w-sm'
        >
          <SheetHeader className='flex-row items-center justify-between border-b'>
            <SheetTitle>Filters</SheetTitle>
            <SheetClose
              render={
                <Button variant='ghost' size='icon-sm' aria-label='Close'>
                  <IconPlaceholder
                    lucide='XIcon'
                    tabler='IconX'
                    hugeicons='Cancel01Icon'
                    phosphor='XIcon'
                    remixicon='RiCloseLine'
                  />
                </Button>
              }
            />
          </SheetHeader>

          <div className='flex-1 overflow-y-auto'>
            <div className='space-y-3 p-4'>
              <p className='text-sm font-medium'>Sort by</p>
              <Select items={SORT_ITEMS} value={sortBy} onValueChange={val => val && setSortBy(val as string)}>
                <SelectTrigger className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  <SelectGroup>
                    {SORT_ITEMS.map(item => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <Separator />

            <div className='p-4'>
              <div className='flex items-center justify-between'>
                <p className='text-sm font-medium'>Available Now Only</p>
                <Switch checked={availableNow} onCheckedChange={setAvailableNow} />
              </div>
            </div>

            <Separator />

            <div className='space-y-3 p-4'>
              <p className='text-sm font-medium'>Property Type</p>
              <div className='grid grid-cols-2 gap-2'>
                {(Object.keys(TYPE_LABELS) as PropertyType[]).map(type => {
                  const active = selectedTypes.includes(type)

                  return (
                    <button
                      key={type}
                      type='button'
                      onClick={() =>
                        setSelectedTypes(current =>
                          current.includes(type) ? current.filter(t => t !== type) : [...current, type]
                        )
                      }
                      className={cn(
                        'flex flex-col items-center gap-2 rounded-xl border p-4 transition-colors',
                        active
                          ? 'border-primary bg-primary/5 text-primary'
                          : 'border-border text-muted-foreground hover:border-primary/50 hover:bg-primary hover:text-primary-foreground'
                      )}
                    >
                      {TYPE_ICONS_FILTER[type]}
                      <span className='text-xs leading-tight font-medium'>{TYPE_LABELS[type]}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            <Separator />

            <div className='space-y-4 p-4'>
              <div className='flex items-center justify-between'>
                <p className='text-sm font-medium'>Price Range</p>
                <p className='text-muted-foreground text-xs'>
                  {formatRent(rentRange[0])} – {formatRent(rentRange[1])}
                </p>
              </div>
              <Slider
                min={0}
                max={10000}
                step={100}
                value={rentRange}
                onValueChange={val => {
                  const values = Array.isArray(val) ? val : [val as number]
                  const [min = rentRange[0], max = rentRange[1]] = values

                  setRentRange([min, max])
                }}
              />
              <div className='text-muted-foreground flex justify-between text-xs'>
                <span>$0</span>
                <span>$10k</span>
              </div>
            </div>

            <Separator />

            <div className='space-y-3 p-4'>
              <p className='text-sm font-medium'>Bedrooms</p>
              <ToggleGroup
                value={[bedrooms]}
                onValueChange={(val: unknown) => {
                  const v = Array.isArray(val) ? val[0] : val

                  if (v) setBedrooms(v as string)
                }}
                spacing={0}
                variant='outline'
                size='sm'
              >
                {BEDROOM_OPTIONS.map(({ value, label }) => (
                  <ToggleGroupItem
                    key={value}
                    value={value}
                    className='hover:bg-primary hover:text-primary-foreground aria-pressed:bg-primary/5 aria-pressed:text-primary transition-none'
                  >
                    {label}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </div>

            <Separator />

            <div className='space-y-3 p-4'>
              <p className='text-sm font-medium'>Bathrooms</p>
              <ToggleGroup
                value={[bathrooms]}
                onValueChange={(val: unknown) => {
                  const v = Array.isArray(val) ? val[0] : val

                  if (v) setBathrooms(v as string)
                }}
                spacing={0}
                variant='outline'
                size='sm'
              >
                {BATHROOM_OPTIONS.map(val => (
                  <ToggleGroupItem
                    key={val}
                    value={val}
                    className='hover:bg-primary hover:text-primary-foreground aria-pressed:bg-primary/5 aria-pressed:text-primary transition-none'
                  >
                    {val === 'any' ? 'Any' : val}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </div>

            <Separator />

            <div className='space-y-3 p-4'>
              <p className='text-sm font-medium'>Furnishing</p>
              <ToggleGroup
                value={[furnishing]}
                onValueChange={(val: unknown) => {
                  const v = Array.isArray(val) ? val[0] : val

                  if (v) setFurnishing(v as string)
                }}
                spacing={0}
                variant='outline'
                size='sm'
              >
                {FURNISHING_OPTIONS.map(({ value, label }) => (
                  <ToggleGroupItem
                    key={value}
                    value={value}
                    className='hover:bg-primary hover:text-primary-foreground aria-pressed:bg-primary/5 aria-pressed:text-primary transition-none'
                  >
                    {label}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </div>

            <Separator />

            <div className='p-4'>
              <div className='flex items-center justify-between'>
                <p className='text-sm font-medium'>Parking Available</p>
                <Switch checked={parkingAvailable} onCheckedChange={setParkingAvailable} />
              </div>
            </div>

            <Separator />

            <div className='space-y-3 p-4'>
              <p className='text-sm font-medium'>Rating</p>
              <ToggleGroup
                value={[minRating]}
                onValueChange={(val: unknown) => {
                  const v = Array.isArray(val) ? val[0] : val

                  if (v) setMinRating(v as string)
                }}
                spacing={0}
                variant='outline'
                size='sm'
              >
                {RATING_OPTIONS.map(({ value, label }) => (
                  <ToggleGroupItem
                    key={value}
                    value={value}
                    className='hover:bg-primary hover:text-primary-foreground aria-pressed:bg-primary/5 aria-pressed:text-primary transition-none'
                  >
                    {label}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </div>

            <Separator />

            <div className='space-y-3 p-4'>
              <p className='text-sm font-medium'>Amenities</p>
              <div className='flex flex-wrap gap-2'>
                {AMENITIES.map(amenity => {
                  const active = amenities.includes(amenity)

                  return (
                    <button
                      key={amenity}
                      type='button'
                      onClick={() =>
                        setAmenities(current =>
                          current.includes(amenity) ? current.filter(a => a !== amenity) : [...current, amenity]
                        )
                      }
                      className={cn(
                        'rounded-full border px-3 py-1 text-xs transition-colors',
                        active
                          ? 'border-primary bg-primary/5 text-primary'
                          : 'border-border text-foreground hover:border-primary/50 hover:bg-primary hover:text-primary-foreground'
                      )}
                    >
                      {amenity}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          <div className='border-t p-4'>
            <Button variant='outline' className='w-full' onClick={handleReset}>
              Reset filters
            </Button>
          </div>
        </SheetPrimitive.Popup>
      </SheetPrimitive.Portal>
    </Sheet>
  )
}

export default FilterSidebar
