'use client'

import { useState, useId } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/registry/radix/ui/badge'
import { Checkbox } from '@/registry/radix/ui/checkbox'

const BadgeSelectableDemo = () => {
  const [selected, setSelected] = useState(false)

  const id = useId()

  return (
    <Badge
      variant={selected ? 'secondary' : 'outline'}
      className='has-focus-visible:border-ring/50 has-focus-visible:ring-ring/50 relative cursor-pointer rounded-sm outline-none has-focus-visible:ring-2'
    >
      <Checkbox
        id={id}
        className='peer sr-only absolute after:absolute after:inset-0'
        checked={selected}
        onCheckedChange={checked => setSelected(!!checked)}
      />
      <IconPlaceholder
        lucide='CheckCircleIcon'
        tabler='IconCircleCheck'
        hugeicons='CheckmarkCircle04Icon'
        phosphor='CheckCircleIcon'
        remixicon='RiCheckboxCircleLine'
        className='hidden size-3 text-green-600 peer-data-[state=checked]:block dark:text-green-400'
        aria-hidden='true'
      />
      <label htmlFor={id} className='cursor-pointer select-none after:absolute after:inset-0'>
        {selected ? 'Selected' : 'Selectable'}
      </label>
    </Badge>
  )
}

export default BadgeSelectableDemo
