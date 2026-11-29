import { useId } from 'react'

import { Button } from '@/registry/base/ui/button'
import { ButtonGroup } from '@/registry/base/ui/button-group'
import { Input } from '@/registry/base/ui/input'
import { Label } from '@/registry/base/ui/label'

const InputAddOnsDemo = () => {
  const id = useId()

  return (
    <div className='w-full max-w-xs space-y-2'>
      <Label htmlFor={id}>Input with add-ons</Label>
      <ButtonGroup>
        <Button variant='outline'>https://</Button>
        <Input id={id} placeholder='shadcnstudio.com' />
        <Button variant='outline'>.com</Button>
      </ButtonGroup>
    </div>
  )
}

export default InputAddOnsDemo
