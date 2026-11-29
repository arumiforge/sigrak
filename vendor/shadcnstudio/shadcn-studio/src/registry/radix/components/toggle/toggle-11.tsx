'use client'

import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Toggle } from '@/registry/radix/ui/toggle'

const ToggleIconText = () => {
  const [muted, setMuted] = useState(false)

  return (
    <div className='flex flex-wrap items-center justify-center'>
      <Toggle size='lg' variant='outline' aria-label='Toggle mute' pressed={muted} onPressedChange={setMuted}>
        {muted ? (
          <IconPlaceholder
            lucide='VolumeOffIcon'
            tabler='IconVolumeOff'
            hugeicons='VolumeOffIcon'
            phosphor='SpeakerSlashIcon'
            remixicon='RiVolumeOffVibrateLine'
          />
        ) : (
          <IconPlaceholder
            lucide='Volume2Icon'
            tabler='IconVolume'
            hugeicons='VolumeHighIcon'
            phosphor='SpeakerHighIcon'
            remixicon='RiVolumeUpLine'
          />
        )}
        {muted ? 'Muted' : 'Sound'}
      </Toggle>
    </div>
  )
}

export default ToggleIconText
