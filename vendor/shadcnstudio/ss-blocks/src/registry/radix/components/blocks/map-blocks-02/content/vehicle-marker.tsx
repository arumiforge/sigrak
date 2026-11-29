'use client'

// Type Imports
import type { Vehicle } from '@/components/shadcn-studio/blocks/map-blocks-02/content/fleet-data'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { MapMarker, MarkerContent } from '@/components/shadcn-studio/blocks/map-blocks-02/content/map-view'

// Util Imports
import { STATUS_COLORS } from '@/components/shadcn-studio/blocks/map-blocks-02/content/fleet-data'
import { cn } from '@/lib/utils'

type Props = {
  vehicle: Vehicle
  active: boolean
  onClick: () => void
}

const VehicleMarker = ({ vehicle, active, onClick }: Props) => {
  const color = STATUS_COLORS[vehicle.trackingStatus]

  if (vehicle.trackingStatus === 'idle') {
    const size = active ? 22 : 16

    return (
      <MapMarker longitude={vehicle.lng} latitude={vehicle.lat} onClick={onClick}>
        <MarkerContent>
          <div
            className='cursor-pointer rounded-full border-2 border-white'
            style={{
              width: size,
              height: size,
              background: color,
              boxShadow: active ? `0 0 0 4px ${color}40` : '0 1px 3px rgba(0,0,0,.3)'
            }}
          />
        </MarkerContent>
      </MapMarker>
    )
  }

  const size = active ? 40 : 30

  return (
    <MapMarker longitude={vehicle.lng} latitude={vehicle.lat} onClick={onClick}>
      <MarkerContent>
        <div
          className='relative grid cursor-pointer place-items-center rounded-full border-2 border-white text-white transition-transform hover:scale-110'
          style={{
            width: size,
            height: size,
            background: color,
            boxShadow: active ? `0 0 0 4px ${color}40, 0 6px 14px rgba(0,0,0,.3)` : '0 1px 4px rgba(0,0,0,.3)'
          }}
        >
          {vehicle.type === 'motorcycle' ? (
            <IconPlaceholder
              lucide='BikeIcon'
              tabler='IconMotorbike'
              hugeicons='MotorbikeIcon'
              phosphor='MotorcycleIcon'
              remixicon='RiMotorbikeLine'
              size={size * 0.46}
              strokeWidth={2.25}
              className='text-white'
            />
          ) : (
            <IconPlaceholder
              lucide='TruckIcon'
              tabler='IconTruck'
              hugeicons='TruckIcon'
              phosphor='TruckIcon'
              remixicon='RiTruckLine'
              size={size * 0.46}
              strokeWidth={2.25}
              className='text-white'
            />
          )}
          {vehicle.trackingStatus === 'delayed' && vehicle.delayMinutes && (
            <span
              className={cn(
                'absolute -top-2.5 -right-4 rounded-full border border-white px-1.5 py-0.5 text-xs leading-none font-semibold whitespace-nowrap text-white'
              )}
              style={{ background: STATUS_COLORS.delayed, boxShadow: '0 1px 3px rgba(0,0,0,.3)' }}
            >
              +{vehicle.delayMinutes}m
            </span>
          )}
        </div>
      </MarkerContent>
    </MapMarker>
  )
}

export default VehicleMarker
