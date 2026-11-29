'use client'

import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Toggle } from '@/registry/radix/ui/toggle'

const ToggleIcon = () => {
  const [isPlay, setIsPlay] = useState(false)
  const [isWifi, setIsWifi] = useState(false)
  const [isSpeak, setIsSpeak] = useState(false)
  const [isMenu, setIsMenu] = useState(false)

  return (
    <div className='flex flex-wrap items-center justify-center gap-2'>
      <Toggle variant='outline' aria-label='microphone toggle' onClick={() => setIsSpeak(!isSpeak)}>
        {isSpeak ? (
          <IconPlaceholder
            lucide='DiamondIcon'
            tabler='IconSquare'
            hugeicons='DiamondIcon'
            phosphor='DiamondIcon'
            remixicon='RiSquareFill'
            className='fill-primary animate-spin'
          />
        ) : (
          <IconPlaceholder
            lucide='MicIcon'
            tabler='IconMicrophone'
            hugeicons='Mic02Icon'
            phosphor='MicrophoneIcon'
            remixicon='RiMicLine'
          />
        )}
      </Toggle>
      <Toggle variant='outline' aria-label='power toggle' onClick={() => setIsPlay(!isPlay)}>
        {isPlay ? (
          <IconPlaceholder
            lucide='PauseIcon'
            tabler='IconPlayerPause'
            hugeicons='PauseIcon'
            phosphor='PauseIcon'
            remixicon='RiPauseLine'
          />
        ) : (
          <IconPlaceholder
            lucide='PlayIcon'
            tabler='IconPlayerPlay'
            hugeicons='PlayIcon'
            phosphor='PlayIcon'
            remixicon='RiPlayLine'
          />
        )}
      </Toggle>
      <Toggle variant='outline' aria-label='wifi toggle' onClick={() => setIsWifi(!isWifi)}>
        {isWifi ? (
          <IconPlaceholder
            lucide='WifiOffIcon'
            tabler='IconWifiOff'
            hugeicons='WifiOff01Icon'
            phosphor='WifiSlashIcon'
            remixicon='RiWifiOffLine'
          />
        ) : (
          <IconPlaceholder
            lucide='WifiIcon'
            tabler='IconWifi'
            hugeicons='Wifi01Icon'
            phosphor='WifiHighIcon'
            remixicon='RiWifiLine'
          />
        )}
      </Toggle>
      <Toggle variant='outline' aria-label='menu toggle' onClick={() => setIsMenu(!isMenu)}>
        {isMenu ? (
          <IconPlaceholder
            lucide='XIcon'
            tabler='IconX'
            hugeicons='Cancel01Icon'
            phosphor='XIcon'
            remixicon='RiCloseLine'
          />
        ) : (
          <IconPlaceholder
            lucide='MenuIcon'
            tabler='IconMenu2'
            hugeicons='Menu01Icon'
            phosphor='ListIcon'
            remixicon='RiMenuLine'
          />
        )}
      </Toggle>
    </div>
  )
}

export default ToggleIcon
