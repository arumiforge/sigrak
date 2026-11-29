import { useId } from 'react'

import { Input } from '@/registry/base/ui/input'
import { Label } from '@/registry/base/ui/label'

const InputRoundedDemo = () => {
  const id = useId()

  return (
    <div className='w-full max-w-xs space-y-2'>
      <Label htmlFor={id}>Rounded input</Label>
      <Input id={id} type='email' placeholder='Email address' className='rounded-full' />
    </div>
  )
}

export default InputRoundedDemo
