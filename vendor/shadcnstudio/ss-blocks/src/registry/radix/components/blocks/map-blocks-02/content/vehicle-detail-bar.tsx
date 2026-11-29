'use client'

// React Imports
import type { ReactNode } from 'react'

// Type Imports
import type { Vehicle, VehicleType } from '@/components/shadcn-studio/blocks/map-blocks-02/content/fleet-data'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

// Util Imports
import {
  STATUS_BADGE_CLASSES,
  STATUS_COLORS,
  STATUS_LABELS,
  getVehicleEta
} from '@/components/shadcn-studio/blocks/map-blocks-02/content/fleet-data'

const VEHICLE_TYPE_ICONS: Record<VehicleType, ReactNode> = {
  motorcycle: (
    <IconPlaceholder
      lucide='BikeIcon'
      tabler='IconMotorbike'
      hugeicons='MotorbikeIcon'
      phosphor='MotorcycleIcon'
      remixicon='RiMotorbikeLine'
    />
  ),
  truck: (
    <IconPlaceholder
      lucide='TruckIcon'
      tabler='IconTruck'
      hugeicons='TruckIcon'
      phosphor='TruckIcon'
      remixicon='RiTruckLine'
    />
  )
}

type Props = {
  vehicle: Vehicle
}

const VehicleDetailBar = ({ vehicle }: Props) => {
  const firstLabel = vehicle.trackingStatus === 'idle' ? 'Location' : 'Next stop'

  const firstValue =
    vehicle.trackingStatus === 'idle' ? (vehicle.currentLocationLabel ?? 'Unknown') : (vehicle.nextStopLabel ?? '—')

  const columns = [
    { label: firstLabel, value: firstValue },
    { label: 'ETA', value: getVehicleEta(vehicle) },
    {
      label: 'Distance remaining',
      value: vehicle.distanceRemainingKm !== undefined ? `${vehicle.distanceRemainingKm} km` : '—'
    },
    { label: 'Stops completed', value: `${vehicle.stopsCompleted} of ${vehicle.stopsTotal}` },
    { label: 'Delay alerts', value: vehicle.delayMinutes ? `+${vehicle.delayMinutes} min` : 'None' }
  ]

  const statusColor = STATUS_COLORS[vehicle.trackingStatus]

  return (
    <Card className='flex flex-col gap-4 p-4 xl:flex-row xl:flex-wrap xl:items-center xl:justify-between'>
      <div className='flex flex-wrap items-center justify-between gap-4 xl:contents'>
        <div className='flex items-center gap-3'>
          <span
            className='grid size-11 shrink-0 place-items-center rounded-full'
            style={{ background: `color-mix(in srgb, ${statusColor} 15%, transparent)`, color: statusColor }}
          >
            <span className='[&_svg]:size-5'>{VEHICLE_TYPE_ICONS[vehicle.type]}</span>
          </span>
          <div>
            <div className='flex items-center gap-2'>
              <p className='text-sm font-semibold'>{vehicle.id}</p>
              <Badge className={STATUS_BADGE_CLASSES[vehicle.trackingStatus]}>
                {STATUS_LABELS[vehicle.trackingStatus]}
              </Badge>
            </div>
            <p className='text-muted-foreground mt-0.5 flex items-center gap-1 text-xs'>
              <IconPlaceholder
                lucide='UserIcon'
                tabler='IconUser'
                hugeicons='UserIcon'
                phosphor='UserIcon'
                remixicon='RiUserLine'
                className='size-3'
              />
              {vehicle.driverName}
            </p>
          </div>
        </div>

        {vehicle.trackingStatus !== 'idle' && (
          <Button size='sm' className='gap-2 xl:order-3 xl:border-l xl:pl-4'>
            View Shipment
            <IconPlaceholder
              lucide='ArrowRightIcon'
              tabler='IconArrowRight'
              hugeicons='ArrowRight01Icon'
              phosphor='ArrowRightIcon'
              remixicon='RiArrowRightLine'
              className='size-4'
            />
          </Button>
        )}
      </div>

      <div className='flex flex-1 flex-wrap gap-x-6 gap-y-4 max-sm:flex-col xl:order-2 xl:divide-x'>
        {columns.map(column => (
          <div key={column.label} className='min-w-28 xl:px-4 xl:first:pl-0'>
            <p className='text-muted-foreground text-xs'>{column.label}</p>
            <p className='text-sm font-semibold'>{column.value}</p>
          </div>
        ))}
      </div>
    </Card>
  )
}

export default VehicleDetailBar
