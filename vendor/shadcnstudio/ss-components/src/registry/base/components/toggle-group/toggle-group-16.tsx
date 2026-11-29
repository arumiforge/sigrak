'use client'

import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { ToggleGroup, ToggleGroupItem } from '@/registry/base/ui/motion-toggle-group'

const ToggleGroupTheme = () => {
  const [mode, setMode] = useState<'light' | 'dark' | 'system'>('light')

  return (
    <ToggleGroup
      type='single'
      defaultValue={[mode]}
      className='bg-primary/10 overflow-hidden rounded-full p-0.5'
      spacing={0}
    >
      <ToggleGroupItem
        value='light'
        aria-label='Toggle light'
        className='h-6 min-w-8 group-data-[spacing=0]/toggle-group:px-0.5'
        motionProps={{
          className:
            '[&_[data-slot=active-toggle-group-item]]:bg-background text-foreground [&_[data-slot=active-toggle-group-item]]:!rounded-full'
        }}
        onClick={() => setMode('light')}
      >
        <IconPlaceholder
          lucide='SunMediumIcon'
          tabler='IconSunLow'
          hugeicons='Sun01Icon'
          phosphor='SunDimIcon'
          remixicon='RiSunLine'
          className='text-primary size-4'
        />
      </ToggleGroupItem>
      <ToggleGroupItem
        value='dark'
        aria-label='Toggle dark'
        className='h-6 min-w-8 group-data-[spacing=0]/toggle-group:px-0.5'
        motionProps={{
          className:
            '[&_[data-slot=active-toggle-group-item]]:bg-background text-foreground [&_[data-slot=active-toggle-group-item]]:!rounded-full'
        }}
        onClick={() => setMode('dark')}
      >
        <IconPlaceholder
          lucide='MoonIcon'
          tabler='IconMoon'
          hugeicons='Moon02Icon'
          phosphor='MoonIcon'
          remixicon='RiMoonLine'
          className='text-primary size-4'
        />
      </ToggleGroupItem>
      <ToggleGroupItem
        value='system'
        aria-label='Toggle system'
        className='h-6 min-w-8 group-data-[spacing=0]/toggle-group:px-0.5'
        motionProps={{
          className:
            '[&_[data-slot=active-toggle-group-item]]:bg-background text-foreground [&_[data-slot=active-toggle-group-item]]:!rounded-full'
        }}
        onClick={() => setMode('system')}
      >
        <IconPlaceholder
          lucide='LaptopMinimalIcon'
          tabler='IconDeviceLaptop'
          hugeicons='LaptopIcon'
          phosphor='LaptopIcon'
          remixicon='RiMacbookLine'
          className='text-primary size-4'
        />
      </ToggleGroupItem>
    </ToggleGroup>
  )
}

export default ToggleGroupTheme
