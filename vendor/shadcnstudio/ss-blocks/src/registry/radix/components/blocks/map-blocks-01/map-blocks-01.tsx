'use client'

// React Imports
import { useMemo, useRef, useState } from 'react'

// Type Imports
import type { MapProperty } from '@/components/shadcn-studio/blocks/map-blocks-01/content/map-data'
import type { MapStyleId } from '@/components/shadcn-studio/blocks/map-blocks-01/content/map-view-styles'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import FilterSidebar from '@/components/shadcn-studio/blocks/map-blocks-01/content/filter-sidebar'
import {
  Map,
  MapControls,
  type MapRef,
  type MapViewport
} from '@/components/shadcn-studio/blocks/map-blocks-01/content/map-view'
import MapStyle from '@/components/shadcn-studio/blocks/map-blocks-01/content/map-style'
import PropertyDetailSheet from '@/components/shadcn-studio/blocks/map-blocks-01/content/property-detail-sheet'
import PropertyMarker from '@/components/shadcn-studio/blocks/map-blocks-01/content/property-marker'

// Util Imports
import {
  TYPE_LABELS,
  formatRent,
  getPropertyImage
} from '@/components/shadcn-studio/blocks/map-blocks-01/content/map-data'
import { getMapStyles } from '@/components/shadcn-studio/blocks/map-blocks-01/content/map-view-styles'
import { cn } from '@/lib/utils'

export type { PropertyType, MapProperty } from '@/components/shadcn-studio/blocks/map-blocks-01/content/map-data'

type Props = {
  properties: MapProperty[]
}

const Map01 = ({ properties }: Props) => {
  // States
  const [searchQuery, setSearchQuery] = useState('')
  const [activeId, setActiveId] = useState<string | null>(null)
  const [favourites, setFavourites] = useState<Set<string>>(new Set())
  const [mapStyleId, setMapStyleId] = useState<MapStyleId>('default')
  const [mapViewport, setMapViewport] = useState<Partial<MapViewport>>({ center: [30, 20], zoom: 1.5 })
  const [listingPanelOpen, setListingPanelOpen] = useState(false)
  const [detailOpen, setDetailOpen] = useState(false)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [showFavouritesOnly, setShowFavouritesOnly] = useState(false)
  const [filterSidebarOpen, setFilterSidebarOpen] = useState(false)

  // Refs
  const mapRef = useRef<MapRef | null>(null)

  // Vars
  const mapStyles = useMemo(() => getMapStyles(mapStyleId), [mapStyleId])
  const activeProperty = properties.find(property => property.id === activeId) ?? null

  const filtered = properties.filter(property => {
    if (showFavouritesOnly && !favourites.has(property.id)) return false
    if (!searchQuery.trim()) return true
    const query = searchQuery.toLowerCase()

    return (
      property.name.toLowerCase().includes(query) ||
      property.address.toLowerCase().includes(query) ||
      property.type.toLowerCase().includes(query)
    )
  })

  const focusPropertyOnMap = (property: MapProperty) => {
    const nextViewport = { center: [property.lng, property.lat] as [number, number], zoom: 14 }

    setMapViewport(nextViewport)
    mapRef.current?.flyTo({ ...nextViewport, essential: true })
  }

  const handleSelect = (id: string) => {
    setActiveId(id)
    setListingPanelOpen(false)

    const property = properties.find(p => p.id === id)

    if (property) focusPropertyOnMap(property)
  }

  const handleMarkerClick = (id: string) => {
    handleSelect(id)
    setDetailOpen(true)
  }

  const toggleFavourite = (id: string) => {
    setFavourites(current => {
      const next = new Set(current)

      if (next.has(id)) next.delete(id)
      else next.add(id)

      return next
    })
  }

  return (
    <section className='relative h-dvh w-full overflow-hidden'>
      <Map ref={mapRef} className='absolute inset-0' styles={mapStyles} viewport={mapViewport}>
        <MapStyle value={mapStyleId} onValueChange={setMapStyleId} />
        <MapControls position='top-right' showZoom showCompass showLocate className='top-12 mt-1.5' />

        {filtered.map(property => (
          <PropertyMarker
            key={property.id}
            property={property}
            active={activeId === property.id}
            onClick={() => handleMarkerClick(property.id)}
          />
        ))}
      </Map>

      {/* Mobile backdrop */}
      {listingPanelOpen && (
        <button
          type='button'
          aria-label='Close listing panel'
          className='absolute inset-0 z-10 cursor-default md:hidden'
          onClick={() => setListingPanelOpen(false)}
        />
      )}

      {/* Floating listing panel */}
      <div
        className={cn(
          'absolute z-20 flex flex-col shadow-xl',
          'top-4 bottom-4 w-80 sm:w-90 md:left-4 md:shadow-none',
          'transition-transform duration-300 ease-in-out',
          listingPanelOpen ? 'translate-x-4' : '-translate-x-full md:translate-x-0'
        )}
      >
        <Card className='flex h-full flex-col gap-0 overflow-hidden py-0'>
          <div className='flex items-center justify-between border-b p-4'>
            <div>
              <p className='font-semibold'>All Properties</p>
              <p className='text-muted-foreground text-xs'>{filtered.length} properties</p>
            </div>
            <div className='flex items-center gap-2'>
              <div className='inline-flex'>
                <Button
                  variant='outline'
                  size='icon-sm'
                  aria-label='Grid view'
                  className={cn('rounded-r-none', viewMode === 'grid' && 'bg-muted')}
                  onClick={() => setViewMode('grid')}
                >
                  <IconPlaceholder
                    lucide='LayoutGridIcon'
                    tabler='IconLayoutGrid'
                    hugeicons='GridViewIcon'
                    phosphor='SquaresFourIcon'
                    remixicon='RiFunctionLine'
                  />
                </Button>
                <Button
                  variant='outline'
                  size='icon-sm'
                  aria-label='List view'
                  className={cn('rounded-l-none border-l-0', viewMode === 'list' && 'bg-muted')}
                  onClick={() => setViewMode('list')}
                >
                  <IconPlaceholder
                    lucide='LayoutListIcon'
                    tabler='IconListDetails'
                    hugeicons='ParagraphBulletsPoint01Icon'
                    phosphor='ListBulletsIcon'
                    remixicon='RiListCheck2'
                  />
                </Button>
              </div>
              <Button
                variant='outline'
                size='icon-sm'
                aria-label='Show favourites'
                className={cn(showFavouritesOnly && 'bg-muted')}
                onClick={() => setShowFavouritesOnly(current => !current)}
              >
                <IconPlaceholder
                  lucide='HeartIcon'
                  tabler='IconHeart'
                  hugeicons='FavouriteIcon'
                  phosphor='HeartIcon'
                  remixicon='RiHeartLine'
                  className={cn(showFavouritesOnly && 'fill-destructive text-destructive')}
                />
              </Button>
              <Button
                variant='outline'
                size='icon-sm'
                aria-label='Open filters'
                onClick={() => setFilterSidebarOpen(true)}
              >
                <IconPlaceholder
                  lucide='SlidersHorizontalIcon'
                  tabler='IconAdjustmentsHorizontal'
                  hugeicons='PreferenceHorizontalIcon'
                  phosphor='SlidersHorizontalIcon'
                  remixicon='RiEqualizerLine'
                />
              </Button>
              <Button
                variant='ghost'
                size='icon-sm'
                className='md:hidden'
                onClick={() => setListingPanelOpen(false)}
                aria-label='Close panel'
              >
                <IconPlaceholder
                  lucide='XIcon'
                  tabler='IconX'
                  hugeicons='Cancel01Icon'
                  phosphor='XIcon'
                  remixicon='RiCloseLine'
                />
              </Button>
            </div>
          </div>

          <div className='border-b px-4 py-3'>
            <Input
              placeholder='Search by name, city, type…'
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>

          <div className='flex-1 space-y-3 overflow-y-auto p-3'>
            {filtered.length === 0 ? (
              <div className='text-muted-foreground flex h-40 flex-col items-center justify-center gap-2 text-center text-sm'>
                <IconPlaceholder
                  lucide='SearchIcon'
                  tabler='IconSearch'
                  hugeicons='SearchIcon'
                  phosphor='MagnifyingGlassIcon'
                  remixicon='RiSearchLine'
                  className='size-8 opacity-40'
                />
                No properties match your search
              </div>
            ) : (
              filtered.map((property, index) => (
                <div
                  key={property.id}
                  onClick={() => handleSelect(property.id)}
                  className={cn(
                    'group bg-card flex w-full cursor-pointer overflow-hidden rounded-xl border text-left transition-all hover:shadow-md',
                    viewMode === 'list' ? 'flex-row' : 'flex-col',
                    activeId === property.id ? 'border-primary shadow-md' : 'hover:border-primary/50'
                  )}
                >
                  <div
                    className={cn(
                      'bg-muted relative shrink-0 overflow-hidden',
                      viewMode === 'list' ? 'h-auto w-28' : 'h-32 w-full'
                    )}
                  >
                    <img
                      src={getPropertyImage(property.image, 400)}
                      alt={property.name}
                      className='h-full w-full object-cover'
                      {...(index === 0 ? { fetchPriority: 'high' as const } : { loading: 'lazy' as const })}
                    />
                    <Badge
                      variant='default'
                      className={cn(
                        'absolute bottom-2 left-2 h-auto capitalize',
                        viewMode === 'list' && 'max-sm:hidden',
                        property.availableFrom ? '' : 'bg-destructive text-white'
                      )}
                    >
                      {property.availableFrom ? 'Available' : 'Renting Soon'}
                    </Badge>
                    <Button
                      type='button'
                      className='bg-background/80 hover:bg-background absolute top-2 right-2 flex size-7 items-center justify-center rounded-full backdrop-blur-sm transition-colors'
                      onClick={e => {
                        e.stopPropagation()
                        toggleFavourite(property.id)
                      }}
                      aria-label='Save to favourites'
                    >
                      <IconPlaceholder
                        lucide='HeartIcon'
                        tabler='IconHeart'
                        hugeicons='FavouriteIcon'
                        phosphor='HeartIcon'
                        remixicon='RiHeartLine'
                        className={cn(
                          'size-3.5 transition-colors',
                          favourites.has(property.id) ? 'fill-destructive text-destructive' : 'text-muted-foreground'
                        )}
                      />
                    </Button>
                  </div>

                  <div className='flex min-w-0 flex-1 flex-col justify-between gap-3 p-4'>
                    <div className='space-y-2'>
                      <div className='flex items-start gap-3'>
                        <div className='min-w-0 flex-1'>
                          <h3 className='truncate text-base leading-tight font-bold'>{property.name}</h3>
                          <p className='text-muted-foreground mt-1 flex items-center gap-1 text-xs'>
                            <IconPlaceholder
                              lucide='MapPinIcon'
                              tabler='IconMapPin'
                              hugeicons='Location01Icon'
                              phosphor='MapPinIcon'
                              remixicon='RiMapPinLine'
                              className='size-3.5 shrink-0'
                            />
                            <span className='truncate'>{property.address}</span>
                          </p>
                        </div>
                        <span className='flex shrink-0 items-center gap-0.5 text-sm font-semibold text-amber-600 dark:text-amber-400'>
                          <IconPlaceholder
                            lucide='StarIcon'
                            tabler='IconStar'
                            hugeicons='StarIcon'
                            phosphor='StarIcon'
                            remixicon='RiStarFill'
                            className='size-3.5 fill-amber-600 dark:fill-amber-400'
                          />
                          {property.rating.toFixed(1)}
                        </span>
                      </div>

                      <p className={cn('text-muted-foreground text-xs font-medium', viewMode === 'list' && 'truncate')}>
                        {TYPE_LABELS[property.type]}
                        {' • '}
                        {[
                          property.bedrooms && `${property.bedrooms} Bed`,
                          `${property.bathrooms} Bath`,
                          `${property.sqft} sqft`
                        ]
                          .filter(Boolean)
                          .join(' • ')}
                      </p>
                    </div>

                    <p className='text-lg leading-none font-bold'>
                      {formatRent(property.monthlyRent)}
                      <span className='text-muted-foreground text-xs font-medium'> /month</span>
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* Mobile listing toggle */}
      {!listingPanelOpen && (
        <Button className='absolute bottom-4 left-4 z-10 md:hidden' onClick={() => setListingPanelOpen(true)}>
          <IconPlaceholder
            lucide='MenuIcon'
            tabler='IconMenu2'
            hugeicons='Menu01Icon'
            phosphor='ListIcon'
            remixicon='RiMenuLine'
          />
          Properties
        </Button>
      )}

      <PropertyDetailSheet
        property={activeProperty}
        open={detailOpen}
        onOpenChange={setDetailOpen}
        favourited={activeProperty ? favourites.has(activeProperty.id) : false}
        onToggleFavourite={() => activeProperty && toggleFavourite(activeProperty.id)}
      />

      <FilterSidebar open={filterSidebarOpen} onOpenChange={setFilterSidebarOpen} />
    </section>
  )
}

export default Map01
