import { useId } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/registry/radix/ui/input-group'
import { Label } from '@/registry/radix/ui/label'

const InputEndIconDemo = () => {
  const id = useId()

  return (
    <div className='w-full max-w-xs space-y-2'>
      <Label htmlFor={id}>Input with end icon</Label>
      <InputGroup>
        <InputGroupInput id={id} placeholder='Email address' />
        <InputGroupAddon align='inline-end'>
          <IconPlaceholder
            lucide='MailIcon'
            tabler='IconMail'
            hugeicons='MailIcon'
            phosphor='EnvelopeIcon'
            remixicon='RiMailLine'
            className='size-4'
          />
        </InputGroupAddon>
      </InputGroup>
    </div>
  )
}

export default InputEndIconDemo
