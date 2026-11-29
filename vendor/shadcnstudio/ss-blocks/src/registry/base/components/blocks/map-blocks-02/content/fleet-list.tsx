'use client'

// React Imports
import type { ReactNode } from 'react'
import { useState } from 'react'

// Type Imports
import type {
  Vehicle,
  VehicleTrackingStatus,
  VehicleType
} from '@/components/shadcn-studio/blocks/map-blocks-02/content/fleet-data'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

// Util Imports
import {
  STATUS_BADGE_CLASSES,
  STATUS_LABELS,
  VEHICLE_STATUS_OPTIONS,
  getVehicleEta
} from '@/components/shadcn-studio/blocks/map-blocks-02/content/fleet-data'
import { cn } from '@/lib/utils'

type SortBy = 'status' | 'eta' | 'driver'

const SORT_OPTIONS: { label: string; value: SortBy }[] = [
  { label: 'Status', value: 'status' },
  { label: 'ETA', value: 'eta' },
  { label: 'Driver', value: 'driver' }
]

const STATUS_ORDER: Record<VehicleTrackingStatus, number> = { delayed: 0, on_route: 1, completed: 2, idle: 3 }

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
  vehicles: Vehicle[]
  selectedVehicleId?: string
  onSelectVehicle: (id: string) => void
}

const FleetList = ({ vehicles, selectedVehicleId, onSelectVehicle }: Props) => {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<VehicleTrackingStatus | 'all'>('all')
  const [sortBy, setSortBy] = useState<SortBy>('status')

  const isFiltered = status !== 'all'

  const filtered = vehicles.filter(vehicle => {
    if (status !== 'all' && vehicle.trackingStatus !== status) return false
    if (!search) return true

    const haystack =
      `${vehicle.id} ${vehicle.driverName} ${vehicle.nextStopLabel ?? ''} ${vehicle.currentLocationLabel ?? ''}`.toLowerCase()

    return haystack.includes(search.toLowerCase())
  })

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === 'status') return STATUS_ORDER[a.trackingStatus] - STATUS_ORDER[b.trackingStatus]
    if (sortBy === 'eta') return (a.etaAt ?? '').localeCompare(b.etaAt ?? '')

    return a.driverName.localeCompare(b.driverName)
  })

  return (
    <Card className='h-full gap-0 overflow-hidden py-0'>
      <CardHeader className='space-y-3 border-b p-4 pb-4!'>
        <CardTitle className='font-semibold'>Active fleet</CardTitle>
        <div className='flex items-center gap-2'>
          <Input
            className='flex-1'
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder='Search fleet…'
            aria-label='Search vehicle, driver or stop'
          />
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant={isFiltered ? 'secondary' : 'outline'}
                  size='icon'
                  className='relative shrink-0'
                  aria-label='Filter by status'
                >
                  <IconPlaceholder
                    lucide='FilterIcon'
                    tabler='IconFilter'
                    hugeicons='FilterIcon'
                    phosphor='FunnelIcon'
                    remixicon='RiFilterLine'
                    className='size-4'
                  />
                  {isFiltered && (
                    <span className='bg-primary ring-card absolute -top-0.5 -right-0.5 size-2 rounded-full ring-2' />
                  )}
                </Button>
              }
            />
            <DropdownMenuContent align='end' className='w-fit'>
              <DropdownMenuRadioGroup value={status} onValueChange={value => setStatus(value as typeof status)}>
                {VEHICLE_STATUS_OPTIONS.map(option => (
                  <DropdownMenuRadioItem key={option.value} value={option.value}>
                    {option.label}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className='flex items-center justify-between'>
          <p className='text-muted-foreground text-xs'>
            {sorted.length === vehicles.length
              ? `${vehicles.length} vehicles`
              : `${sorted.length} of ${vehicles.length} vehicles`}
          </p>
          <Select items={SORT_OPTIONS} value={sortBy} onValueChange={value => setSortBy(value as SortBy)}>
            <SelectTrigger size='sm' className='gap-1 border-none px-1.5 text-xs shadow-none'>
              <span className='text-muted-foreground'>Sort:</span>
              <SelectValue />
            </SelectTrigger>
            <SelectContent align='end'>
              <SelectGroup>
                {SORT_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent className='flex min-h-0 flex-1 flex-col p-0'>
        <ScrollArea className='min-h-0 flex-1'>
          <div className='divide-y'>
            {sorted.map(vehicle => {
              const badgeClassName = STATUS_BADGE_CLASSES[vehicle.trackingStatus]

              const secondLine =
                vehicle.trackingStatus === 'idle'
                  ? `Location: ${vehicle.currentLocationLabel ?? 'Unknown'}`
                  : vehicle.trackingStatus === 'completed'
                    ? `Completed ${vehicle.stopsCompleted} stops`
                    : `Next stop: ${vehicle.nextStopLabel ?? '—'}`

              return (
                <button
                  key={vehicle.id}
                  type='button'
                  onClick={() => onSelectVehicle(vehicle.id)}
                  className={cn(
                    'relative block w-full p-4 pl-5 text-left transition-colors',
                    vehicle.id === selectedVehicleId
                      ? 'bg-muted/50 border-primary border-b-border border-l-4'
                      : 'hover:bg-muted/50'
                  )}
                >
                  <div className='flex items-start justify-between gap-3'>
                    <div className='flex items-start gap-3'>
                      <span className='text-muted-foreground mt-0.5 shrink-0 [&_svg]:size-4'>
                        {VEHICLE_TYPE_ICONS[vehicle.type]}
                      </span>
                      <div className='space-y-0.5'>
                        <p className='text-sm font-semibold'>{vehicle.id}</p>
                        <p className='text-muted-foreground text-xs'>{vehicle.driverName}</p>
                        <p className='text-muted-foreground text-xs'>{secondLine}</p>
                      </div>
                    </div>
                    <div className='shrink-0 text-right'>
                      <Badge className={badgeClassName}>{STATUS_LABELS[vehicle.trackingStatus]}</Badge>
                      <p className='mt-1 text-xs font-semibold'>{getVehicleEta(vehicle)}</p>
                      {vehicle.delayMinutes && (
                        <p className='text-destructive text-xs font-semibold'>+{vehicle.delayMinutes} min</p>
                      )}
                    </div>
                  </div>
                </button>
              )
            })}
            {sorted.length === 0 && <p className='text-muted-foreground p-4 text-center text-sm'>No vehicles found.</p>}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}

export default FleetList
