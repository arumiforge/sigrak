import { useId } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import { ButtonGroup } from '@/registry/radix/ui/button-group'
import { Input } from '@/registry/radix/ui/input'
import { Label } from '@/registry/radix/ui/label'

const InputIconButtonDemo = () => {
  const id = useId()

  return (
    <div className='w-full max-w-xs space-y-2'>
      <Label htmlFor={id}>Input with icon button</Label>
      <ButtonGroup className='w-full'>
        <Input id={id} type='email' placeholder='Email address' />
        <Button variant='outline' size='icon'>
          <IconPlaceholder
            lucide='DownloadIcon'
            tabler='IconDownload'
            hugeicons='Download01Icon'
            phosphor='DownloadSimpleIcon'
            remixicon='RiDownload2Line'
          />
          <span className='sr-only'>Download</span>
        </Button>
      </ButtonGroup>
    </div>
  )
}

export default InputIconButtonDemo
