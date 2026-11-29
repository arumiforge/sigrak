import { useId } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/registry/radix/ui/input-group'
import { Label } from '@/registry/radix/ui/label'

const InputStartIconDemo = () => {
  const id = useId()

  return (
    <div className='w-full max-w-xs space-y-2'>
      <Label htmlFor={id}>Input with start icon</Label>
      <InputGroup className='max-w-xs'>
        <InputGroupAddon>
          <IconPlaceholder
            lucide='UserIcon'
            tabler='IconUser'
            hugeicons='User02Icon'
            phosphor='UserIcon'
            remixicon='RiUserLine'
            className='size-4'
          />
        </InputGroupAddon>
        <InputGroupInput id={id} placeholder='Username' />
      </InputGroup>
    </div>
  )
}

export default InputStartIconDemo
