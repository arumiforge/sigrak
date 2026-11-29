'use client'

// Third-party Imports
import { Dialog as SheetPrimitive } from 'radix-ui'

// Type Imports
import type { MapProperty } from '@/components/shadcn-studio/blocks/map-blocks-01/content/map-data'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetClose, SheetTitle } from '@/components/ui/sheet'

// Util Imports
import {
  TYPE_LABELS,
  formatRent,
  getPropertyImage
} from '@/components/shadcn-studio/blocks/map-blocks-01/content/map-data'
import { cn } from '@/lib/utils'

type Props = {
  property: MapProperty | null
  open: boolean
  onOpenChange: (open: boolean) => void
  favourited: boolean
  onToggleFavourite: () => void
}

function getCity(address: string) {
  const parts = address.split(',').map(part => part.trim())

  return parts.length > 1 ? parts[parts.length - 2] : address
}

const PropertyDetailSheet = ({ property, open, onOpenChange, favourited, onToggleFavourite }: Props) => {
  return (
    <Sheet open={open} onOpenChange={onOpenChange} modal={false}>
      <SheetPrimitive.Portal>
        <SheetPrimitive.Content
          data-slot='sheet-content'
          data-side='right'
          aria-describedby={undefined}
          className='cn-sheet-content bg-popover text-popover-foreground data-open:animate-in data-open:fade-in-0 data-open:slide-in-from-right-10 data-closed:animate-out data-closed:fade-out-0 data-closed:slide-out-to-right-10 fixed inset-y-0 right-0 z-50 flex h-full w-3/4 flex-col gap-0 border-l bg-clip-padding p-0 text-sm shadow-xl transition duration-200 ease-in-out outline-none sm:max-w-sm lg:max-w-md'
        >
          {property && (
            <>
              <div className='relative h-56 shrink-0 overflow-hidden'>
                <img
                  src={getPropertyImage(property.image, 480)}
                  alt={property.name}
                  className='h-full w-full object-cover'
                  loading='lazy'
                />
                <div className='absolute bottom-3 left-3 flex gap-1.5'>
                  <Badge className={cn('h-auto capitalize', property.availableFrom ? '' : 'bg-destructive text-white')}>
                    {property.availableFrom ? 'Available' : 'Renting Soon'}
                  </Badge>
                  <Badge variant='outline' className='bg-background/80 h-auto capitalize backdrop-blur-sm'>
                    {TYPE_LABELS[property.type]}
                  </Badge>
                </div>
                <SheetClose asChild>
                  <Button variant='secondary' size='icon-sm' aria-label='Close' className='absolute top-3 right-3'>
                    <IconPlaceholder
                      lucide='XIcon'
                      tabler='IconX'
                      hugeicons='Cancel01Icon'
                      phosphor='XIcon'
                      remixicon='RiCloseLine'
                    />
                  </Button>
                </SheetClose>
              </div>

              <div className='flex-1 overflow-y-auto'>
                <div className='p-5 pb-3'>
                  <SheetTitle className='text-lg leading-snug font-semibold'>{property.name}</SheetTitle>
                  <p className='text-muted-foreground mt-1 flex items-center gap-1.5 text-sm'>
                    <IconPlaceholder
                      lucide='MapPinIcon'
                      tabler='IconMapPin'
                      hugeicons='Location01Icon'
                      phosphor='MapPinIcon'
                      remixicon='RiMapPinLine'
                      className='size-3.5 shrink-0'
                    />
                    {property.address}
                  </p>
                </div>

                <div className='flex flex-wrap gap-1.5 px-5 pb-4'>
                  <Badge variant='outline' className='text-xs capitalize'>
                    {TYPE_LABELS[property.type]}
                  </Badge>
                  {property.bedrooms != null && (
                    <Badge variant='outline' className='text-xs'>
                      {property.bedrooms} BHK
                    </Badge>
                  )}
                  <Badge variant='outline' className='text-xs'>
                    {property.bathrooms} bath
                  </Badge>
                  <Badge variant='outline' className='text-xs'>
                    {property.sqft.toLocaleString()} sq ft
                  </Badge>
                </div>

                <Separator />

                <div className='px-5 py-4'>
                  <span className='text-2xl font-bold'>{formatRent(property.monthlyRent)}</span>
                  <span className='text-muted-foreground text-sm font-normal'> /month</span>
                </div>

                <Separator />

                <div className='grid grid-cols-2 gap-3 px-5 py-4 sm:grid-cols-3'>
                  {property.bedrooms != null && (
                    <div className='bg-muted/50 flex flex-col items-center gap-1 rounded-lg p-3'>
                      <IconPlaceholder
                        lucide='BedIcon'
                        tabler='IconBed'
                        hugeicons='BedIcon'
                        phosphor='BedIcon'
                        remixicon='RiHotelBedLine'
                        className='text-muted-foreground size-5'
                      />
                      <span className='text-sm font-semibold'>{property.bedrooms}</span>
                      <span className='text-muted-foreground text-xs'>Bedrooms</span>
                    </div>
                  )}
                  <div className='bg-muted/50 flex flex-col items-center gap-1 rounded-lg p-3'>
                    <IconPlaceholder
                      lucide='BathIcon'
                      tabler='IconBath'
                      hugeicons='BathtubIcon'
                      phosphor='BathtubIcon'
                      remixicon='RiShowersLine'
                      className='text-muted-foreground size-5'
                    />
                    <span className='text-sm font-semibold'>{property.bathrooms}</span>
                    <span className='text-muted-foreground text-xs'>Bathrooms</span>
                  </div>
                  <div className='bg-muted/50 flex flex-col items-center gap-1 rounded-lg p-3'>
                    <IconPlaceholder
                      lucide='RulerIcon'
                      tabler='IconRulerMeasure'
                      hugeicons='RulerIcon'
                      phosphor='RulerIcon'
                      remixicon='RiRulerLine'
                      className='text-muted-foreground size-5'
                    />
                    <span className='text-sm font-semibold'>{property.sqft.toLocaleString()}</span>
                    <span className='text-muted-foreground text-xs'>Sq ft</span>
                  </div>
                </div>

                {property.amenities.length > 0 && (
                  <>
                    <Separator />
                    <div className='px-5 py-4'>
                      <h3 className='mb-3 text-sm font-semibold'>Amenities</h3>
                      <div className='flex flex-wrap gap-3'>
                        {property.amenities.map(amenity => (
                          <div key={amenity} className='flex items-center gap-1.5'>
                            <IconPlaceholder
                              lucide='CheckIcon'
                              tabler='IconCheck'
                              hugeicons='Tick02Icon'
                              phosphor='CheckIcon'
                              remixicon='RiCheckLine'
                              className='text-muted-foreground size-4'
                            />
                            <span className='text-xs'>{amenity}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                <Separator />

                <div className='px-5 py-4'>
                  <h3 className='mb-2 text-sm font-semibold'>About this property</h3>
                  <p className='text-muted-foreground text-sm leading-relaxed'>{property.description}</p>
                </div>

                <Separator />

                <div className='flex flex-wrap gap-2 px-5 py-4'>
                  <Badge variant='secondary' className='gap-1'>
                    <IconPlaceholder
                      lucide='MapPinIcon'
                      tabler='IconMapPin'
                      hugeicons='Location01Icon'
                      phosphor='MapPinIcon'
                      remixicon='RiMapPinLine'
                      className='size-3'
                    />
                    {getCity(property.address)}
                  </Badge>
                  <Badge variant='secondary' className='gap-1 capitalize'>
                    {property.type}
                  </Badge>
                </div>

                <Separator />

                <div className='px-5 py-4'>
                  <Button variant='outline' className='w-full gap-2' onClick={onToggleFavourite}>
                    <IconPlaceholder
                      lucide='HeartIcon'
                      tabler='IconHeart'
                      hugeicons='FavouriteIcon'
                      phosphor='HeartIcon'
                      remixicon='RiHeartLine'
                      className={cn('size-4 transition-colors', favourited && 'fill-destructive text-destructive')}
                    />
                    {favourited ? 'Saved' : 'Save property'}
                  </Button>
                </div>
              </div>
            </>
          )}
        </SheetPrimitive.Content>
      </SheetPrimitive.Portal>
    </Sheet>
  )
}

export default PropertyDetailSheet
