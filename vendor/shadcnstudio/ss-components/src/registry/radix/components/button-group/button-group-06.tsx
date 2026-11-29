'use client'

import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import { ButtonGroup, ButtonGroupText } from '@/registry/radix/ui/button-group'

const ButtonGroupZoomDemo = () => {
  const [zoom, setZoom] = useState(95)

  const handleZoomIn = () => {
    if (zoom < 100) {
      setZoom(zoom + 5)
    }
  }

  const handleZoomOut = () => {
    if (zoom > 0) {
      setZoom(zoom - 5)
    }
  }

  return (
    <ButtonGroup>
      <Button variant='outline' size='icon' onClick={handleZoomOut} disabled={zoom === 0}>
        <IconPlaceholder
          lucide='ZoomOutIcon'
          tabler='IconZoomOut'
          hugeicons='SearchMinusIcon'
          phosphor='MagnifyingGlassMinusIcon'
          remixicon='RiZoomOutLine'
        />
        <span className='sr-only'>Zoom out</span>
      </Button>
      <ButtonGroupText className='bg-background dark:border-input dark:bg-input/30'>{`${zoom}%`}</ButtonGroupText>
      <Button variant='outline' size='icon' onClick={handleZoomIn} disabled={zoom === 100}>
        <IconPlaceholder
          lucide='ZoomInIcon'
          tabler='IconZoomIn'
          hugeicons='SearchAddIcon'
          phosphor='MagnifyingGlassPlusIcon'
          remixicon='RiZoomInLine'
        />
        <span className='sr-only'>Zoom in</span>
      </Button>
    </ButtonGroup>
  )
}

export default ButtonGroupZoomDemo
