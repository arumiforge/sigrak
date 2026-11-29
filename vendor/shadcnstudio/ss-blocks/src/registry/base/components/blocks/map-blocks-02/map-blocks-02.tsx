'use client'

// React Imports
import { Fragment, useEffect, useRef, useState } from 'react'

// Type Imports
import type { Vehicle } from '@/components/shadcn-studio/blocks/map-blocks-02/content/fleet-data'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Map, MapControls, type MapRef } from '@/components/shadcn-studio/blocks/map-blocks-02/content/map-view'
import FleetList from '@/components/shadcn-studio/blocks/map-blocks-02/content/fleet-list'
import StopMarker from '@/components/shadcn-studio/blocks/map-blocks-02/content/stop-marker'
import VehicleDetailBar from '@/components/shadcn-studio/blocks/map-blocks-02/content/vehicle-detail-bar'
import VehicleMarker from '@/components/shadcn-studio/blocks/map-blocks-02/content/vehicle-marker'
import VehicleRouteLayer from '@/components/shadcn-studio/blocks/map-blocks-02/content/vehicle-route-layer'

export type {
  Vehicle,
  VehicleStop,
  VehicleTrackingStatus,
  VehicleType
} from '@/components/shadcn-studio/blocks/map-blocks-02/content/fleet-data'

const LEGEND_ITEMS: { label: string; className: string }[] = [
  { label: 'On route', className: 'bg-sky-600 dark:bg-sky-400' },
  { label: 'Delayed', className: 'bg-amber-600 dark:bg-amber-400' },
  { label: 'Completed', className: 'bg-emerald-600 dark:bg-emerald-400' },
  { label: 'Idle / Standby', className: 'bg-gray-600 dark:bg-gray-400' }
]

function getFleetBounds(vehicles: Vehicle[]): [[number, number], [number, number]] | null {
  if (vehicles.length === 0) return null

  const lngs = vehicles.map(v => v.lng)
  const lats = vehicles.map(v => v.lat)

  return [
    [Math.min(...lngs), Math.min(...lats)],
    [Math.max(...lngs), Math.max(...lats)]
  ]
}

type Props = {
  vehicles: Vehicle[]
}

const Map02 = ({ vehicles }: Props) => {
  // States
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | undefined>(vehicles[0]?.id)

  // Refs
  const mapRef = useRef<MapRef | null>(null)
  const fitted = useRef(false)

  // Vars
  const selectedVehicle = vehicles.find(v => v.id === selectedVehicleId)

  const ordered = [...vehicles].sort((a, b) => Number(a.id === selectedVehicleId) - Number(b.id === selectedVehicleId))

  const handleSelect = (id: string) => {
    setSelectedVehicleId(id)
  }

  // Fit the map to the whole fleet once, on first load
  useEffect(() => {
    if (!mapRef.current || fitted.current) return

    const bounds = getFleetBounds(vehicles)

    if (!bounds) return
    mapRef.current.fitBounds(bounds, { padding: 64 })
    fitted.current = true
  }, [vehicles])

  // Fly to / fit the selected vehicle whenever selection changes
  useEffect(() => {
    if (!mapRef.current || !selectedVehicle) return

    const points: [number, number][] = [
      [selectedVehicle.lng, selectedVehicle.lat],
      ...selectedVehicle.path.map(([lat, lng]) => [lng, lat] as [number, number]),
      ...selectedVehicle.stops.map(stop => [stop.lng, stop.lat] as [number, number])
    ]

    const lngs = points.map(point => point[0])
    const lats = points.map(point => point[1])
    const southWest: [number, number] = [Math.min(...lngs), Math.min(...lats)]
    const northEast: [number, number] = [Math.max(...lngs), Math.max(...lats)]
    const isSinglePoint = southWest[0] === northEast[0] && southWest[1] === northEast[1]

    if (isSinglePoint) {
      mapRef.current.flyTo({ center: [selectedVehicle.lng, selectedVehicle.lat], zoom: 13.5, duration: 900 })
    } else {
      mapRef.current.fitBounds([southWest, northEast], { padding: 80, maxZoom: 14, duration: 900 })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedVehicleId])

  const handleRecenter = () => {
    const bounds = getFleetBounds(vehicles)

    if (!mapRef.current || !bounds) return
    mapRef.current.fitBounds(bounds, { padding: 64, duration: 700 })
  }

  const initialCenter: [number, number] = vehicles.length > 0 ? [vehicles[0].lng, vehicles[0].lat] : [-73.9857, 40.7484]

  return (
    <section className='flex h-full flex-col gap-4 overflow-y-auto p-3 md:h-dvh'>
      {selectedVehicle && <VehicleDetailBar vehicle={selectedVehicle} />}

      <div className='grid min-h-0 flex-1 gap-4 max-md:auto-rows-[480px] md:grid-cols-[340px_minmax(0,1fr)] md:overflow-visible'>
        <div className='relative min-h-0'>
          <FleetList vehicles={vehicles} selectedVehicleId={selectedVehicleId} onSelectVehicle={handleSelect} />
        </div>

        <div className='relative min-h-0 overflow-hidden rounded-2xl border'>
          <Map ref={mapRef} className='absolute inset-0' center={initialCenter} zoom={12}>
            {ordered.map(vehicle => {
              const isSelected = vehicle.id === selectedVehicleId

              if (vehicle.trackingStatus === 'completed' && !isSelected) return null

              return (
                <Fragment key={vehicle.id}>
                  {vehicle.trackingStatus !== 'idle' && vehicle.path.length > 1 && (
                    <VehicleRouteLayer
                      vehicle={vehicle}
                      active={isSelected}
                      dimmed={Boolean(selectedVehicleId) && !isSelected}
                    />
                  )}
                  <VehicleMarker vehicle={vehicle} active={isSelected} onClick={() => handleSelect(vehicle.id)} />
                </Fragment>
              )
            })}

            {selectedVehicle?.stops.map(stop => (
              <StopMarker key={stop.id} stop={stop} />
            ))}

            <MapControls position='bottom-right' showZoom />
          </Map>

          <div className='absolute top-4 right-4 z-10'>
            <Button
              type='button'
              variant='outline'
              size='icon'
              className='bg-background shadow'
              onClick={handleRecenter}
              aria-label='Recenter map'
            >
              <IconPlaceholder
                lucide='CrosshairIcon'
                tabler='IconCrosshair'
                hugeicons='Target01Icon'
                phosphor='CrosshairSimpleIcon'
                remixicon='RiCrosshairLine'
                className='size-4'
              />
            </Button>
          </div>

          <div className='bg-background absolute bottom-4 left-4 z-10 space-y-2 rounded-lg border p-3 text-xs shadow'>
            {LEGEND_ITEMS.map(item => (
              <div key={item.label} className='flex items-center gap-2'>
                <span className={`h-0.5 w-4 rounded-full ${item.className}`} />
                <span className='text-muted-foreground'>{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default Map02
