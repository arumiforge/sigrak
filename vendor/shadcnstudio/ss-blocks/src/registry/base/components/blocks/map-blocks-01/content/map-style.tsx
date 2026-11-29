'use client'

// React Imports
import type { ReactNode } from 'react'

// Type Imports
import type { MapStyleId } from '@/components/shadcn-studio/blocks/map-blocks-01/content/map-view-styles'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

// Util Imports
import { MAP_STYLE_OPTIONS } from '@/components/shadcn-studio/blocks/map-blocks-01/content/map-view-styles'
import { cn } from '@/lib/utils'

const STYLE_ICONS: Record<MapStyleId, ReactNode> = {
  default: (
    <IconPlaceholder
      lucide='MapIcon'
      tabler='IconMap2'
      hugeicons='MapsIcon'
      phosphor='MapTrifoldIcon'
      remixicon='RiMapLine'
    />
  ),
  streets: (
    <IconPlaceholder
      lucide='RouteIcon'
      tabler='IconRoute'
      hugeicons='RouteIcon'
      phosphor='RoadHorizonIcon'
      remixicon='RiRouteLine'
    />
  ),
  outdoors: (
    <IconPlaceholder
      lucide='TreePineIcon'
      tabler='IconChristmasTree'
      hugeicons='TreePine'
      phosphor='TreeEvergreenIcon'
      remixicon='RiTreeLine'
    />
  )
}

type Props = {
  value: MapStyleId
  onValueChange: (value: MapStyleId) => void
}

const MapStyle = ({ value, onValueChange }: Props) => {
  return (
    <div className='absolute top-2 right-2 z-10'>
      <DropdownMenu>
        <Tooltip>
          <TooltipTrigger
            render={
              <DropdownMenuTrigger
                render={
                  <Button size='icon-lg' variant='secondary' aria-label='Map style'>
                    <IconPlaceholder
                      lucide='LayersIcon'
                      tabler='IconStack2'
                      hugeicons='Layers01Icon'
                      phosphor='StackIcon'
                      remixicon='RiStackLine'
                    />
                  </Button>
                }
              />
            }
          />
          <TooltipContent side='left'>Map style</TooltipContent>
        </Tooltip>

        <DropdownMenuContent align='end' className='w-52 space-y-1'>
          {MAP_STYLE_OPTIONS.map(style => (
            <DropdownMenuItem
              key={style.id}
              onClick={() => onValueChange(style.id)}
              className={cn('items-start gap-3 py-2', value === style.id && 'bg-accent text-accent-foreground')}
            >
              <span className='mt-0.5 shrink-0 [&_svg]:size-4'>{STYLE_ICONS[style.id]}</span>
              <div className='flex flex-col gap-0.5'>
                <span className='font-medium'>{style.name}</span>
                <span className={cn('text-muted-foreground text-xs', value === style.id && 'text-accent-foreground')}>
                  {style.description}
                </span>
              </div>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

export default MapStyle
