import { useId } from 'react'

import { Avatar, AvatarFallback, AvatarImage } from '@/registry/radix/ui/avatar'
import { Label } from '@/registry/radix/ui/label'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue
} from '@/registry/radix/ui/select'

const users = [
  {
    id: '1',
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-1.png',
    fallback: 'PG',
    name: 'Phillip George'
  },
  {
    id: '2',
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-2.png',
    fallback: 'JD',
    name: 'Jaylon Donin'
  },
  {
    id: '3',
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-3.png',
    fallback: 'TC',
    name: 'Tiana Curtis'
  }
]

const SelectWithAvatarsDemo = () => {
  const id = useId()

  return (
    <div className='w-full max-w-xs space-y-2'>
      <Label htmlFor={id}>Options with avatar</Label>
      <Select defaultValue='1'>
        <SelectTrigger id={id} className='w-full pl-2 *:data-[slot=select-value]:gap-2'>
          <SelectValue placeholder='Select framework' />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel className='pl-1.5'>Impersonate user</SelectLabel>
            {users.map(item => (
              <SelectItem key={item.id} value={item.id}>
                <Avatar className='size-5'>
                  <AvatarImage src={item.src} alt={item.name} className='rounded-full' />
                  <AvatarFallback className='text-xs'>{item.fallback}</AvatarFallback>
                </Avatar>
                <span className='truncate'>{item.name}</span>
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  )
}

export default SelectWithAvatarsDemo
