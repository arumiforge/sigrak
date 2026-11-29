'use client'

import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import { ButtonGroup, ButtonGroupText } from '@/registry/radix/ui/button-group'

const ButtonGroupNumberDemo = () => {
  const [value, setValue] = useState(216)

  return (
    <ButtonGroup className='*:border-primary *:not-last:border-r-primary-foreground/30 *:bg-clip-border'>
      <Button
        size='icon'
        onClick={() => {
          setValue(value - 1)
        }}
      >
        <IconPlaceholder
          lucide='MinusIcon'
          tabler='IconMinus'
          hugeicons='MinusSignIcon'
          phosphor='MinusIcon'
          remixicon='RiSubtractLine'
        />
        <span className='sr-only'>Minus</span>
      </Button>
      <ButtonGroupText className='bg-primary text-primary-foreground'>{`${value}px`}</ButtonGroupText>
      <Button
        size='icon'
        onClick={() => {
          setValue(value + 1)
        }}
      >
        <IconPlaceholder
          lucide='PlusIcon'
          tabler='IconPlus'
          hugeicons='PlusSignIcon'
          phosphor='PlusIcon'
          remixicon='RiAddLine'
        />
        <span className='sr-only'>Plus</span>
      </Button>
    </ButtonGroup>
  )
}

export default ButtonGroupNumberDemo
