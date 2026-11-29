'use client'

import { useId, useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Switch } from '@/registry/radix/ui/switch'

const SwitchDualIconLabelDemo = () => {
  const id = useId()
  const [checked, setChecked] = useState(true)

  const toggleSwitch = () => setChecked(prev => !prev)

  return (
    <div className='group inline-flex items-center gap-2' data-state={checked ? 'checked' : 'unchecked'}>
      <span
        id={`${id}-light`}
        className='group-data-checked:text-muted-foreground/70 cursor-pointer text-left text-sm font-medium'
        aria-controls={id}
        onClick={() => setChecked(false)}
      >
        <IconPlaceholder
          lucide='SunIcon'
          tabler='IconSun'
          hugeicons='Sun03Icon'
          phosphor='SunIcon'
          remixicon='RiSunLine'
          className='size-4'
          aria-hidden='true'
        />
      </span>
      <Switch
        id={id}
        checked={checked}
        onCheckedChange={toggleSwitch}
        aria-labelledby={`${id}-dark ${id}-light`}
        aria-label='Toggle between dark and light mode'
      />
      <span
        id={`${id}-dark`}
        className='group-data-unchecked:text-muted-foreground/70 cursor-pointer text-right text-sm font-medium'
        aria-controls={id}
        onClick={() => setChecked(true)}
      >
        <IconPlaceholder
          lucide='MoonIcon'
          tabler='IconMoon'
          hugeicons='Moon02Icon'
          phosphor='MoonIcon'
          remixicon='RiMoonLine'
          className='size-4'
          aria-hidden='true'
        />
      </span>
    </div>
  )
}

export default SwitchDualIconLabelDemo
