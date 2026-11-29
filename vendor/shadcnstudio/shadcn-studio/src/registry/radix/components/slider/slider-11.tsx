'use client'

import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Slider } from '@/registry/radix/ui/slider'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/registry/radix/ui/tooltip'

const SliderTooltipDemo = () => {
  const [value, setValue] = useState([70])
  const [isHovering, setIsHovering] = useState(false)

  const getVolumeIcon = (v: number) => {
    return (
      <>
        {v === 0 && (
          <IconPlaceholder
            lucide='VolumeXIcon'
            tabler='IconVolume3'
            hugeicons='VolumeMute02Icon'
            phosphor='SpeakerXIcon'
            remixicon='RiVolumeMuteLine'
            className='size-4'
          />
        )}
        {v > 0 && v < 33 && (
          <IconPlaceholder
            lucide='VolumeIcon'
            tabler='IconVolume4'
            hugeicons='VolumeMute01Icon'
            phosphor='SpeakerNoneIcon'
            remixicon='RiVolumeDownLine'
            className='size-4'
          />
        )}
        {v >= 33 && v < 66 && (
          <IconPlaceholder
            lucide='Volume1Icon'
            tabler='IconVolume2'
            hugeicons='VolumeLowIcon'
            phosphor='SpeakerLowIcon'
            remixicon='RiVolumeDownLine'
            className='size-4'
          />
        )}
        {v >= 66 && (
          <IconPlaceholder
            lucide='Volume2Icon'
            tabler='IconVolume'
            hugeicons='VolumeHighIcon'
            phosphor='SpeakerHighIcon'
            remixicon='RiVolumeUpLine'
            className='size-4'
          />
        )}
      </>
    )
  }

  const percentage = value[0]

  return (
    <TooltipProvider>
      <div className='mx-auto flex w-full max-w-xs flex-col gap-3'>
        <div className='flex items-center justify-between px-1'>
          <div className='mb-1 flex items-center gap-2 text-sm font-medium'>
            Volume
            {getVolumeIcon(value[0])}
          </div>
          <div className='text-sm font-medium tabular-nums'>
            {value[0]}
            <span className='text-sm font-medium'>%</span>
          </div>
        </div>

        <div
          className='relative px-0.5'
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
        >
          <Tooltip open={isHovering}>
            <TooltipTrigger asChild>
              <div
                className='pointer-events-none absolute top-[50%] h-px w-px'
                style={{
                  left: `calc(${percentage}% + ${10 - percentage * 0.2}px)`
                }}
              />
            </TooltipTrigger>
            <TooltipContent side='top' className='text-primary-foreground font-medium' sideOffset={10}>
              <div className='flex items-center gap-1'>
                <span className='tabular-nums'>{value[0]}%</span>
              </div>
            </TooltipContent>
          </Tooltip>

          <Slider value={value} onValueChange={setValue} min={0} max={100} step={1} aria-label='Volume slider' />
        </div>

        <div className='text-muted-foreground flex justify-between px-1 text-sm font-medium uppercase'>
          <span>0 (Muted)</span>
          <span>50 (Mid)</span>
          <span>100 (Peak)</span>
        </div>
      </div>
    </TooltipProvider>
  )
}

export default SliderTooltipDemo
