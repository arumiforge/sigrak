'use client'

// Type Imports
import type { VehicleStop } from '@/components/shadcn-studio/blocks/map-blocks-02/content/fleet-data'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { MapMarker, MarkerContent } from '@/components/shadcn-studio/blocks/map-blocks-02/content/map-view'

// Util Imports
import { STATUS_COLORS } from '@/components/shadcn-studio/blocks/map-blocks-02/content/fleet-data'

type Props = {
  stop: VehicleStop
}

const StopMarker = ({ stop }: Props) => {
  return (
    <MapMarker longitude={stop.lng} latitude={stop.lat}>
      <MarkerContent>
        {stop.completed ? (
          <div
            className='grid place-items-center rounded-full border-2 border-white text-white'
            style={{
              width: 16,
              height: 16,
              background: STATUS_COLORS.completed,
              boxShadow: '0 1px 3px rgba(0,0,0,.3)'
            }}
          >
            <IconPlaceholder
              lucide='CheckIcon'
              tabler='IconCheck'
              hugeicons='Tick02Icon'
              phosphor='CheckIcon'
              remixicon='RiCheckLine'
              size={10}
              strokeWidth={3.5}
            />
          </div>
        ) : (
          <div
            className='rounded-full border-2 bg-white'
            style={{
              width: 11,
              height: 11,
              borderColor: STATUS_COLORS.on_route,
              boxShadow: '0 1px 2px rgba(0,0,0,.25)'
            }}
          />
        )}
      </MarkerContent>
    </MapMarker>
  )
}

export default StopMarker
