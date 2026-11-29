'use client'

import { useId, useRef, useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/registry/radix/ui/input-group'
import { Label } from '@/registry/radix/ui/label'

const InputClearDemo = () => {
  const [value, setValue] = useState('Click to clear')

  const inputRef = useRef<HTMLInputElement>(null)

  const id = useId()

  const handleClearInput = () => {
    setValue('')

    if (inputRef.current) {
      inputRef.current.focus()
    }
  }

  return (
    <div className='w-full max-w-xs space-y-2'>
      <Label htmlFor={id}>Input with clear button</Label>
      <InputGroup>
        <InputGroupInput
          ref={inputRef}
          id={id}
          type='text'
          placeholder='Type something...'
          value={value}
          onChange={e => setValue(e.target.value)}
        />
        {value && (
          <InputGroupAddon align='inline-end'>
            <Button
              variant='ghost'
              size='icon'
              onClick={handleClearInput}
              className='text-muted-foreground hover:bg-transparent'
            >
              <IconPlaceholder
                lucide='CircleXIcon'
                tabler='IconCircleX'
                hugeicons='CircleX'
                phosphor='XCircleIcon'
                remixicon='RiCloseCircleLine'
              />
              <span className='sr-only'>Clear input</span>
            </Button>
          </InputGroupAddon>
        )}
      </InputGroup>
    </div>
  )
}

export default InputClearDemo
