import { useId } from 'react'

import { Label } from '@/registry/radix/ui/label'
import { NativeSelect, NativeSelectOption } from '@/registry/radix/ui/native-select'

const NativeSelectDemo = () => {
  const id = useId()

  return (
    <div className='w-full max-w-xs space-y-2'>
      <Label htmlFor={id}>Native select default</Label>
      <NativeSelect id={id}>
        <NativeSelectOption value='1'>Male</NativeSelectOption>
        <NativeSelectOption value='2'>Female</NativeSelectOption>
        <NativeSelectOption value='3'>Other</NativeSelectOption>
      </NativeSelect>
    </div>
  )
}

export default NativeSelectDemo
