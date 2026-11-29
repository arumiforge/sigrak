import { useId } from 'react'

import { Label } from '@/registry/radix/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/registry/radix/ui/select'

const SelectInvalidState = () => {
  const id = useId()

  return (
    <div className='w-full max-w-xs space-y-2'>
      <Label htmlFor={id}>Select with error</Label>
      <Select defaultValue='1'>
        <SelectTrigger id={id} aria-invalid className='w-full'>
          <SelectValue />
        </SelectTrigger>
        <SelectContent className='p-1'>
          <SelectItem value='1'>Tesla</SelectItem>
          <SelectItem value='2'>BMW</SelectItem>
          <SelectItem value='3'>Audi</SelectItem>
          <SelectItem value='4'>Mercedes-Benz</SelectItem>
        </SelectContent>
      </Select>
      <p className='text-destructive mt-2 text-xs' role='alert' aria-live='polite'>
        Selected option is invalid
      </p>
    </div>
  )
}

export default SelectInvalidState
