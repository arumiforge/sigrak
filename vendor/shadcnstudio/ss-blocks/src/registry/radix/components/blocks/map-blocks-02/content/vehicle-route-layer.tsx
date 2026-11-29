'use client'

// React Imports
import { useEffect, useState } from 'react'

// Type Imports
import type { Vehicle } from '@/components/shadcn-studio/blocks/map-blocks-02/content/fleet-data'

// Component Imports
import { MapRoute } from '@/components/shadcn-studio/blocks/map-blocks-02/content/map-view'

// Util Imports
import { STATUS_COLORS } from '@/components/shadcn-studio/blocks/map-blocks-02/content/fleet-data'

const DELAYED_DASH: [number, number] = [2, 1.5]

interface OsrmResponse {
  routes?: { geometry?: { coordinates?: [number, number][] } }[]
}

function useRoadPath(path: [number, number][]): [number, number][] {
  // Vars
  const straight: [number, number][] = path.map(([lat, lng]) => [lng, lat])
  const pathKey = path.map(([lat, lng]) => `${lat},${lng}`).join(';')

  // States
  const [snapped, setSnapped] = useState<[number, number][] | null>(null)

  useEffect(() => {
    if (path.length < 2) return

    let cancelled = false
    const coords = path.map(([lat, lng]) => `${lng},${lat}`).join(';')
    const url = `https://router.project-osrm.org/route/v1/driving/${coords}?overview=full&geometries=geojson`

    fetch(url)
      .then(res => (res.ok ? (res.json() as Promise<OsrmResponse>) : Promise.reject(new Error('OSRM request failed'))))
      .then(data => {
        if (cancelled) return
        const geometry = data.routes?.[0]?.geometry?.coordinates

        setSnapped(geometry?.length ? geometry : null)
      })
      .catch(() => {
        if (!cancelled) setSnapped(null)
      })

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathKey])

  return snapped ?? straight
}

type Props = {
  vehicle: Vehicle
  active: boolean
  dimmed: boolean
}

const VehicleRouteLayer = ({ vehicle, active, dimmed }: Props) => {
  const coordinates = useRoadPath(vehicle.path)

  return (
    <MapRoute
      id={`${vehicle.id}-path`}
      coordinates={coordinates}
      color={STATUS_COLORS[vehicle.trackingStatus]}
      width={active ? 5 : 3}
      opacity={dimmed ? 0.25 : active ? 0.95 : 0.8}
      dashArray={vehicle.trackingStatus === 'delayed' ? DELAYED_DASH : undefined}
    />
  )
}

export default VehicleRouteLayer
