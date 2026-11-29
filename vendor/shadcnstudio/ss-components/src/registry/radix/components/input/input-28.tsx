import { useId } from 'react'

import { ButtonGroup } from '@/registry/radix/ui/button-group'
import { Input } from '@/registry/radix/ui/input'
import { Label } from '@/registry/radix/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/registry/radix/ui/select'

const InputStartSelectDemo = () => {
  const id = useId()

  return (
    <div className='w-full max-w-xs space-y-2'>
      <Label htmlFor={id}>Input with start select</Label>
      <ButtonGroup className='w-full'>
        <Select defaultValue='https://'>
          <SelectTrigger id={id}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='https://' className='pr-2 [&_svg]:hidden'>
              https://
            </SelectItem>
            <SelectItem value='http://' className='pr-2 [&_svg]:hidden'>
              http://
            </SelectItem>
            <SelectItem value='ftp://' className='pr-2 [&_svg]:hidden'>
              ftp://
            </SelectItem>
            <SelectItem value='sftp://' className='pr-2 [&_svg]:hidden'>
              sftp://
            </SelectItem>
            <SelectItem value='ws://' className='pr-2 [&_svg]:hidden'>
              ws://
            </SelectItem>
            <SelectItem value='wss://' className='pr-2 [&_svg]:hidden'>
              wss://
            </SelectItem>
          </SelectContent>
        </Select>
        <Input id={id} type='text' placeholder='shadcnstudio.com' />
      </ButtonGroup>
    </div>
  )
}

export default InputStartSelectDemo
