import { useId } from 'react'

import { Checkbox } from '@/registry/radix/ui/checkbox'
import { Label } from '@/registry/radix/ui/label'

const CheckboxDashedDemo = () => {
  const id = useId()

  return (
    <div className='flex items-center gap-2'>
      <Checkbox id={id} className='border-primary border-dashed' />
      <Label htmlFor={id}>Accept terms and conditions</Label>
    </div>
  )
}

export default CheckboxDashedDemo
