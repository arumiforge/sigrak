import { useId } from 'react'

import { Label } from '@/registry/radix/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/registry/radix/ui/select'

const SelectStatusDemo = () => {
  const id = useId()

  return (
    <div className='w-full max-w-xs space-y-2'>
      <Label htmlFor={id}>Status select</Label>
      <Select defaultValue='1'>
        <SelectTrigger id={id} className='w-full'>
          <SelectValue placeholder='Select status' />
        </SelectTrigger>
        <SelectContent className='p-1'>
          <SelectItem value='1'>
            <span className='flex items-center gap-1.5'>
              <span className='block size-2 rounded-full bg-violet-500'></span>
              <span className='truncate'>In Progress</span>
            </span>
          </SelectItem>
          <SelectItem value='2'>
            <span className='flex items-center gap-1.5'>
              <span className='block size-2 rounded-full bg-amber-500'></span>
              <span className='truncate'>Pending</span>
            </span>
          </SelectItem>
          <SelectItem value='3'>
            <span className='flex items-center gap-1.5'>
              <span className='block size-2 rounded-full bg-emerald-500'></span>
              <span className='truncate'>Completed</span>
            </span>
          </SelectItem>
          <SelectItem value='4'>
            <span className='flex items-center gap-1.5'>
              <span className='block size-2 rounded-full bg-gray-500'></span>
              <span className='truncate'>Cancelled</span>
            </span>
          </SelectItem>
          <SelectItem value='5'>
            <span className='flex items-center gap-1.5'>
              <span className='block size-2 rounded-full bg-red-500'></span>
              <span className='truncate'>Rejected</span>
            </span>
          </SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}

export default SelectStatusDemo
