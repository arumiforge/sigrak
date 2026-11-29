'use client'

import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Label } from '@/registry/radix/ui/label'
import { Switch } from '@/registry/radix/ui/switch'

const SwitchIconLabelDemo = () => {
  const [checked, setChecked] = useState<boolean>(true)

  return (
    <div className='inline-flex items-center gap-2'>
      <Switch id='icon-label' checked={checked} onCheckedChange={setChecked} aria-label='Toggle switch' />
      <Label htmlFor='icon-label'>
        <span className='sr-only'>Toggle switch</span>
        {checked ? (
          <IconPlaceholder
            lucide='MoonIcon'
            tabler='IconMoon'
            hugeicons='Moon02Icon'
            phosphor='MoonIcon'
            remixicon='RiMoonLine'
            className='size-4'
            aria-hidden='true'
          />
        ) : (
          <IconPlaceholder
            lucide='SunIcon'
            tabler='IconSun'
            hugeicons='Sun03Icon'
            phosphor='SunIcon'
            remixicon='RiSunLine'
            className='size-4'
            aria-hidden='true'
          />
        )}
      </Label>
    </div>
  )
}

export default SwitchIconLabelDemo
