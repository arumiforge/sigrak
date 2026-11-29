'use client'

// React Imports
import type { ReactNode } from 'react'

// Type Imports
import type { MapProperty, PropertyType } from '@/components/shadcn-studio/blocks/map-blocks-01/content/map-data'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { MapMarker, MarkerContent } from '@/components/shadcn-studio/blocks/map-blocks-01/content/map-view'

// Util Imports
import { TYPE_PIN_COLORS } from '@/components/shadcn-studio/blocks/map-blocks-01/content/map-data'
import { cn } from '@/lib/utils'

const TYPE_ICONS: Record<PropertyType, ReactNode> = {
  apartment: (
    <IconPlaceholder
      lucide='BuildingIcon'
      tabler='IconBuilding'
      hugeicons='Building02Icon'
      phosphor='BuildingIcon'
      remixicon='RiBuilding4Line'
    />
  ),
  villa: (
    <IconPlaceholder
      lucide='HomeIcon'
      tabler='IconHome'
      hugeicons='Home03Icon'
      phosphor='HouseIcon'
      remixicon='RiHome4Line'
    />
  ),
  studio: (
    <IconPlaceholder
      lucide='Building2Icon'
      tabler='IconBuilding'
      hugeicons='Building02Icon'
      phosphor='BuildingOfficeIcon'
      remixicon='RiBuilding2Line'
    />
  ),
  commercial: (
    <IconPlaceholder
      lucide='StoreIcon'
      tabler='IconBuildingStore'
      hugeicons='Store01Icon'
      phosphor='StorefrontIcon'
      remixicon='RiStore2Line'
    />
  )
}

type Props = {
  property: MapProperty
  active: boolean
  onClick: () => void
}

const PropertyMarker = ({ property, active, onClick }: Props) => {
  return (
    <MapMarker longitude={property.lng} latitude={property.lat} onClick={onClick}>
      <MarkerContent>
        <div className='relative cursor-pointer'>
          {active && (
            <span
              className={cn('absolute inset-0 animate-ping rounded-full opacity-50', TYPE_PIN_COLORS[property.type])}
            />
          )}
          <div
            className={cn(
              'relative flex size-8 items-center justify-center rounded-full border-2 border-white shadow-lg transition-transform hover:scale-110',
              TYPE_PIN_COLORS[property.type],
              active && 'scale-110 ring-2 ring-white ring-offset-1'
            )}
          >
            <span className='text-white [&_svg]:size-4'>{TYPE_ICONS[property.type]}</span>
          </div>
          {property.availableFrom && (
            <span className='absolute -top-0.5 -right-0.5 size-2.5 rounded-full border-2 border-white bg-emerald-600 dark:bg-emerald-400' />
          )}
        </div>
      </MarkerContent>
    </MapMarker>
  )
}

export default PropertyMarker
