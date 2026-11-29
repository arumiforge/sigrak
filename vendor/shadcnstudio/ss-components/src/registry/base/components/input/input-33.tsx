import { useId } from 'react'

import { Button } from '@/registry/base/ui/button'
import { ButtonGroup } from '@/registry/base/ui/button-group'
import { Input } from '@/registry/base/ui/input'
import { Label } from '@/registry/base/ui/label'

const InputEndButtonDemo = () => {
  const id = useId()

  return (
    <div className='w-full max-w-xs space-y-2'>
      <Label htmlFor={id}>Input with end button</Label>
      <ButtonGroup className='w-full'>
        <Input id={id} type='email' placeholder='Email address' />
        <Button>Subscribe</Button>
      </ButtonGroup>
    </div>
  )
}

export default InputEndButtonDemo
