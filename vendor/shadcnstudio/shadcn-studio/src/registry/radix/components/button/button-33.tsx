'use client'

import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'

const IconButtonToggleDemo = () => {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <Button variant='ghost' size='icon' onClick={() => setIsOpen(!isOpen)} aria-label='Toggle menu'>
      {isOpen ? (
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
    </Button>
  )
}

export default IconButtonToggleDemo
