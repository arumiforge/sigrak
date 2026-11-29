'use client'

import { useId, useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/registry/radix/ui/input-group'
import { Label } from '@/registry/radix/ui/label'

const InputPasswordDemo = () => {
  const [isVisible, setIsVisible] = useState(false)

  const id = useId()

  return (
    <div className='w-full max-w-xs space-y-2'>
      <Label htmlFor={id}>Password input</Label>
      <InputGroup>
        <InputGroupInput id={id} type={isVisible ? 'text' : 'password'} placeholder='Password' />
        <InputGroupAddon align='inline-end'>
          <Button
            variant='ghost'
            size='icon'
            onClick={() => setIsVisible(prevState => !prevState)}
            className='text-muted-foreground focus-visible:ring-ring/50 rounded-l-none hover:bg-transparent'
          >
            {isVisible ? (
              <IconPlaceholder
                lucide='EyeOffIcon'
                tabler='IconEyeOff'
                hugeicons='ViewOffSlashIcon'
                phosphor='EyeSlashIcon'
                remixicon='RiEyeOffLine'
              />
            ) : (
              <IconPlaceholder
                lucide='EyeIcon'
                tabler='IconEye'
                hugeicons='ViewIcon'
                phosphor='EyeIcon'
                remixicon='RiEyeLine'
              />
            )}
            <span className='sr-only'>{isVisible ? 'Hide password' : 'Show password'}</span>
          </Button>
        </InputGroupAddon>
      </InputGroup>
    </div>
  )
}

export default InputPasswordDemo
