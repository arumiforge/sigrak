'use client'

// React Imports
import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type ReactNode
} from 'react'

// Next Imports
import { createPortal } from 'react-dom'

// Third-party Imports
import { Map as MLMap, Marker as MLMarker } from 'maplibre-gl'
import type {
  GeoJSONSource as MLGeoJSONSource,
  MapOptions as MLMapOptions,
  MarkerOptions,
  StyleSpecification as MLStyleSpecification
} from 'maplibre-gl'

import 'maplibre-gl/dist/maplibre-gl.css'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'

// Util Imports
import { cn } from '@/lib/utils'

const defaultStyles = {
  dark: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
  light: 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json'
}

type Theme = 'light' | 'dark'

function getDocumentTheme(): Theme | null {
  if (typeof document === 'undefined') return null
  if (document.documentElement.classList.contains('dark')) return 'dark'
  if (document.documentElement.classList.contains('light')) return 'light'

  return null
}

function getSystemTheme(): Theme {
  if (typeof window === 'undefined') return 'light'

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function useResolvedTheme(themeProp?: Theme): Theme {
  const [detectedTheme, setDetectedTheme] = useState<Theme>(() => getDocumentTheme() ?? getSystemTheme())

  useEffect(() => {
    if (themeProp) return

    const observer = new MutationObserver(() => {
      const docTheme = getDocumentTheme()

      if (docTheme) setDetectedTheme(docTheme)
    })

    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')

    const handleSystemChange = (e: MediaQueryListEvent) => {
      if (!getDocumentTheme()) setDetectedTheme(e.matches ? 'dark' : 'light')
    }

    mediaQuery.addEventListener('change', handleSystemChange)

    return () => {
      observer.disconnect()
      mediaQuery.removeEventListener('change', handleSystemChange)
    }
  }, [themeProp])

  return themeProp ?? detectedTheme
}

type MapContextValue = {
  map: MLMap | null
  isLoaded: boolean
}

const MapContext = createContext<MapContextValue | null>(null)

export function useMap() {
  const context = useContext(MapContext)

  if (!context) throw new Error('useMap must be used within a Map component')

  return context
}

export type MapViewport = {
  center: [number, number]
  zoom: number
  bearing: number
  pitch: number
}

type MapStyleOption = string | MLStyleSpecification

export type MapRef = MLMap

type MapProps = {
  children?: ReactNode
  className?: string
  theme?: Theme
  styles?: { light?: MapStyleOption; dark?: MapStyleOption }
  viewport?: Partial<MapViewport>
  onViewportChange?: (viewport: MapViewport) => void
  loading?: boolean
} & Omit<MLMapOptions, 'container' | 'style'>

function DefaultLoader() {
  return (
    <div className='bg-background/50 absolute inset-0 z-10 flex items-center justify-center backdrop-blur-xs'>
      <div className='flex gap-1'>
        <span className='bg-muted-foreground/60 size-1.5 animate-pulse rounded-full' />
        <span className='bg-muted-foreground/60 size-1.5 animate-pulse rounded-full [animation-delay:150ms]' />
        <span className='bg-muted-foreground/60 size-1.5 animate-pulse rounded-full [animation-delay:300ms]' />
      </div>
    </div>
  )
}

function getViewport(map: MLMap): MapViewport {
  const center = map.getCenter()

  return {
    center: [center.lng, center.lat],
    zoom: map.getZoom(),
    bearing: map.getBearing(),
    pitch: map.getPitch()
  }
}

export const Map = forwardRef<MapRef, MapProps>(function Map(
  { children, className, theme: themeProp, styles, viewport, onViewportChange, loading = false, ...props },
  ref
) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [mapInstance, setMapInstance] = useState<MLMap | null>(null)
  const [isLoaded, setIsLoaded] = useState(false)
  const [isStyleLoaded, setIsStyleLoaded] = useState(false)
  const currentStyleRef = useRef<MapStyleOption | null>(null)
  const styleTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const internalUpdateRef = useRef(false)
  const resolvedTheme = useResolvedTheme(themeProp)

  const isControlled = viewport !== undefined && onViewportChange !== undefined

  const onViewportChangeRef = useRef(onViewportChange)

  useEffect(() => {
    onViewportChangeRef.current = onViewportChange
  })

  const mapStyles = useMemo(
    () => ({ dark: styles?.dark ?? defaultStyles.dark, light: styles?.light ?? defaultStyles.light }),
    [styles]
  )

  useImperativeHandle(ref, () => mapInstance as MLMap, [mapInstance])

  const clearStyleTimeout = useCallback(() => {
    if (styleTimeoutRef.current) {
      clearTimeout(styleTimeoutRef.current)
      styleTimeoutRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!containerRef.current) return

    const initialStyle = resolvedTheme === 'dark' ? mapStyles.dark : mapStyles.light

    currentStyleRef.current = initialStyle

    const map = new MLMap({
      container: containerRef.current,
      style: initialStyle,
      renderWorldCopies: false,
      attributionControl: { compact: true },
      ...props,
      ...viewport
    })

    const styleDataHandler = () => {
      clearStyleTimeout()
      styleTimeoutRef.current = setTimeout(() => setIsStyleLoaded(true), 100)
    }

    const loadHandler = () => setIsLoaded(true)

    const handleMove = () => {
      if (internalUpdateRef.current) return
      onViewportChangeRef.current?.(getViewport(map))
    }

    const errorHandler = (e: { error?: Error }) => {
      console.error('[Map] failed to load style or tiles:', e.error ?? e)
    }

    map.on('load', loadHandler)
    map.on('idle', loadHandler)
    map.on('styledata', styleDataHandler)
    map.on('move', handleMove)
    map.on('error', errorHandler)
    setMapInstance(map)

    return () => {
      clearStyleTimeout()
      map.off('load', loadHandler)
      map.off('idle', loadHandler)
      map.off('styledata', styleDataHandler)
      map.off('move', handleMove)
      map.off('error', errorHandler)
      map.remove()
      setIsLoaded(false)
      setIsStyleLoaded(false)
      setMapInstance(null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!mapInstance || !isControlled || !viewport) return
    if (mapInstance.isMoving()) return

    const current = getViewport(mapInstance)

    const next = {
      center: viewport.center ?? current.center,
      zoom: viewport.zoom ?? current.zoom,
      bearing: viewport.bearing ?? current.bearing,
      pitch: viewport.pitch ?? current.pitch
    }

    if (
      next.center[0] === current.center[0] &&
      next.center[1] === current.center[1] &&
      next.zoom === current.zoom &&
      next.bearing === current.bearing &&
      next.pitch === current.pitch
    ) {
      return
    }

    internalUpdateRef.current = true
    mapInstance.jumpTo(next)
    internalUpdateRef.current = false
  }, [mapInstance, isControlled, viewport])

  useEffect(() => {
    if (!mapInstance || !resolvedTheme) return

    const newStyle = resolvedTheme === 'dark' ? mapStyles.dark : mapStyles.light

    if (currentStyleRef.current === newStyle) return

    clearStyleTimeout()
    currentStyleRef.current = newStyle
    setIsStyleLoaded(false)

    mapInstance.setStyle(newStyle, { diff: true })
  }, [mapInstance, resolvedTheme, mapStyles, clearStyleTimeout])

  const contextValue = useMemo(
    () => ({ map: mapInstance, isLoaded: isLoaded && isStyleLoaded }),
    [mapInstance, isLoaded, isStyleLoaded]
  )

  return (
    <MapContext.Provider value={contextValue}>
      <div ref={containerRef} className={cn('relative h-full w-full', className)}>
        {(!isLoaded || loading) && <DefaultLoader />}
        {mapInstance && children}
      </div>
    </MapContext.Provider>
  )
})

type MarkerContextValue = {
  marker: MLMarker
  map: MLMap | null
}

const MarkerContext = createContext<MarkerContextValue | null>(null)

function useMarkerContext() {
  const context = useContext(MarkerContext)

  if (!context) throw new Error('Marker components must be used within MapMarker')

  return context
}

type MapMarkerProps = {
  longitude: number
  latitude: number
  children: ReactNode
  onClick?: (e: MouseEvent) => void
} & Omit<MarkerOptions, 'element'>

export function MapMarker({
  longitude,
  latitude,
  children,
  onClick,
  draggable = false,
  ...markerOptions
}: MapMarkerProps) {
  const { map } = useMap()

  const callbacksRef = useRef({ onClick })

  useEffect(() => {
    callbacksRef.current = { onClick }
  })

  const marker = useMemo(() => {
    return new MLMarker({ ...markerOptions, element: document.createElement('div'), draggable }).setLngLat([
      longitude,
      latitude
    ])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const handleClick = (e: MouseEvent) => callbacksRef.current.onClick?.(e)

    marker.getElement()?.addEventListener('click', handleClick)

    return () => marker.getElement()?.removeEventListener('click', handleClick)
  }, [marker])

  useEffect(() => {
    if (!map) return

    marker.addTo(map)

    return () => {
      marker.remove()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map])

  if (marker.getLngLat().lng !== longitude || marker.getLngLat().lat !== latitude) {
    marker.setLngLat([longitude, latitude])
  }

  return <MarkerContext.Provider value={{ marker, map }}>{children}</MarkerContext.Provider>
}

export function MarkerContent({ children, className }: { children?: ReactNode; className?: string }) {
  const { marker } = useMarkerContext()

  return createPortal(<div className={cn('relative cursor-pointer', className)}>{children}</div>, marker.getElement())
}

type MapControlsProps = {
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
  showZoom?: boolean
  showCompass?: boolean
  showLocate?: boolean
  className?: string
  onLocate?: (coords: { longitude: number; latitude: number }) => void
}

const positionClasses = {
  'top-left': 'top-2 left-2',
  'top-right': 'top-2 right-2',
  'bottom-left': 'bottom-2 left-2',
  'bottom-right': 'bottom-10 right-2'
}

function ControlGroup({ children }: { children: ReactNode }) {
  return <div className='flex flex-col overflow-hidden'>{children}</div>
}

function ControlButton({
  onClick,
  label,
  children,
  disabled = false
}: {
  onClick: () => void
  label: string
  children: ReactNode
  disabled?: boolean
}) {
  return (
    <Button
      onClick={onClick}
      aria-label={label}
      size='icon-lg'
      variant='secondary'
      type='button'
      className='bg-clip-border first:rounded-b-none last:rounded-t-none only:rounded-full'
      disabled={disabled}
    >
      {children}
    </Button>
  )
}

export function MapControls({
  position = 'bottom-right',
  showZoom = true,
  showCompass = false,
  showLocate = false,
  className,
  onLocate
}: MapControlsProps) {
  const { map } = useMap()
  const [waitingForLocation, setWaitingForLocation] = useState(false)
  const compassRef = useRef<SVGSVGElement>(null)

  const handleZoomIn = useCallback(() => {
    map?.zoomTo(map.getZoom() + 1, { duration: 300 })
  }, [map])

  const handleZoomOut = useCallback(() => {
    map?.zoomTo(map.getZoom() - 1, { duration: 300 })
  }, [map])

  const handleResetBearing = useCallback(() => {
    map?.resetNorthPitch({ duration: 300 })
  }, [map])

  const handleLocate = useCallback(() => {
    setWaitingForLocation(true)

    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        pos => {
          const coords = { longitude: pos.coords.longitude, latitude: pos.coords.latitude }

          map?.flyTo({ center: [coords.longitude, coords.latitude], zoom: 14, duration: 1500 })
          onLocate?.(coords)
          setWaitingForLocation(false)
        },
        () => setWaitingForLocation(false)
      )
    }
  }, [map, onLocate])

  useEffect(() => {
    if (!map || !compassRef.current || !showCompass) return

    const compass = compassRef.current

    const updateRotation = () => {
      compass.style.transform = `rotateX(${map.getPitch()}deg) rotateZ(${-map.getBearing()}deg)`
    }

    map.on('rotate', updateRotation)
    map.on('pitch', updateRotation)
    updateRotation()

    return () => {
      map.off('rotate', updateRotation)
      map.off('pitch', updateRotation)
    }
  }, [map, showCompass])

  return (
    <div className={cn('absolute z-10 flex flex-col gap-1.5', positionClasses[position], className)}>
      {showZoom && (
        <ControlGroup>
          <ControlButton onClick={handleZoomIn} label='Zoom in'>
            <IconPlaceholder
              lucide='PlusIcon'
              tabler='IconPlus'
              hugeicons='PlusSignIcon'
              phosphor='PlusIcon'
              remixicon='RiAddLine'
              className='size-4'
            />
          </ControlButton>
          <ControlButton onClick={handleZoomOut} label='Zoom out'>
            <IconPlaceholder
              lucide='MinusIcon'
              tabler='IconMinus'
              hugeicons='MinusSignIcon'
              phosphor='MinusIcon'
              remixicon='RiSubtractLine'
              className='size-4'
            />
          </ControlButton>
        </ControlGroup>
      )}
      {showCompass && (
        <ControlGroup>
          <ControlButton onClick={handleResetBearing} label='Reset bearing to north'>
            <svg
              ref={compassRef}
              viewBox='0 0 24 24'
              className='size-5 transition-transform duration-200'
              style={{ transformStyle: 'preserve-3d' }}
            >
              <path d='M12 2L16 12H12V2Z' className='fill-red-500' />
              <path d='M12 2L8 12H12V2Z' className='fill-red-300' />
              <path d='M12 22L16 12H12V22Z' className='fill-muted-foreground/60' />
              <path d='M12 22L8 12H12V22Z' className='fill-muted-foreground/30' />
            </svg>
          </ControlButton>
        </ControlGroup>
      )}
      {showLocate && (
        <ControlGroup>
          <ControlButton onClick={handleLocate} label='Find my location' disabled={waitingForLocation}>
            <IconPlaceholder
              lucide='Loader2Icon'
              tabler='IconLoader'
              hugeicons='Loading03Icon'
              phosphor='SpinnerIcon'
              remixicon='RiLoaderLine'
              className={cn('size-4', waitingForLocation ? 'animate-spin' : 'hidden')}
            />
            <IconPlaceholder
              lucide='CrosshairIcon'
              tabler='IconCrosshair'
              hugeicons='Target01Icon'
              phosphor='CrosshairSimpleIcon'
              remixicon='RiCrosshairLine'
              className={cn('size-4', waitingForLocation && 'hidden')}
            />
          </ControlButton>
        </ControlGroup>
      )}
    </div>
  )
}

type MapRouteProps = {
  id?: string
  coordinates: [number, number][]
  color?: string
  width?: number
  opacity?: number
  dashArray?: [number, number]
}

export function MapRoute({
  id: propId,
  coordinates,
  color = '#4285F4',
  width = 3,
  opacity = 0.8,
  dashArray
}: MapRouteProps) {
  const { map, isLoaded } = useMap()
  const autoId = useId()
  const id = propId ?? autoId
  const sourceId = `route-source-${id}`
  const layerId = `route-layer-${id}`

  useEffect(() => {
    if (!isLoaded || !map) return

    map.addSource(sourceId, {
      type: 'geojson',
      data: { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [] } }
    })

    map.addLayer({
      id: layerId,
      type: 'line',
      source: sourceId,
      layout: { 'line-join': 'round', 'line-cap': 'round' },
      paint: {
        'line-color': color,
        'line-width': width,
        'line-opacity': opacity,
        ...(dashArray && { 'line-dasharray': dashArray })
      }
    })

    return () => {
      try {
        if (map.getLayer(layerId)) map.removeLayer(layerId)
        if (map.getSource(sourceId)) map.removeSource(sourceId)
      } catch {
        // ignore
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoaded, map])

  useEffect(() => {
    if (!isLoaded || !map || coordinates.length < 2) return

    const source = map.getSource(sourceId) as MLGeoJSONSource

    source?.setData({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates } })
  }, [isLoaded, map, coordinates, sourceId])

  useEffect(() => {
    if (!isLoaded || !map || !map.getLayer(layerId)) return

    map.setPaintProperty(layerId, 'line-color', color)
    map.setPaintProperty(layerId, 'line-width', width)
    map.setPaintProperty(layerId, 'line-opacity', opacity)
    map.setPaintProperty(layerId, 'line-dasharray', dashArray)
  }, [isLoaded, map, layerId, color, width, opacity, dashArray])

  return null
}
