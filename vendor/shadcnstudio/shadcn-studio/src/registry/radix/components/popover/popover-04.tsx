'use client'

import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import { Label } from '@/registry/radix/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/registry/radix/ui/popover'
import { Slider } from '@/registry/radix/ui/slider'

const PopoverVolumeDemo = () => {
  const [value, setValue] = useState([45])

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant='outline' size='icon'>
          <IconPlaceholder
            lucide='Volume2Icon'
            tabler='IconVolume'
            hugeicons='VolumeHighIcon'
            phosphor='SpeakerHighIcon'
            remixicon='RiVolumeUpLine'
          />
          <span className='sr-only'>Volume control</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-80'>
        <div className='space-y-3'>
          <div className='flex items-center justify-between gap-2'>
            <Label className='leading-5'>Volume</Label>
            <output className='text-sm font-medium tabular-nums'>{value[0]}</output>
          </div>
          <div className='flex items-center gap-2'>
            <IconPlaceholder
              lucide='VolumeXIcon'
              tabler='IconVolume3'
              hugeicons='VolumeMute02Icon'
              phosphor='SpeakerXIcon'
              remixicon='RiVolumeMuteLine'
              className='size-4 shrink-0 opacity-60'
            />
            <Slider value={value} onValueChange={setValue} aria-label='Volume slider' />
            <IconPlaceholder
              lucide='Volume2Icon'
              tabler='IconVolume'
              hugeicons='VolumeHighIcon'
              phosphor='SpeakerHighIcon'
              remixicon='RiVolumeUpLine'
              className='size-4 shrink-0 opacity-60'
            />
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

export default PopoverVolumeDemo
