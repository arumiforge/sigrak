import { useId } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/registry/radix/ui/input-group'
import { Label } from '@/registry/radix/ui/label'

const InputEndInlineButtonDemo = () => {
  const id = useId()

  return (
    <div className='w-full max-w-xs space-y-2'>
      <Label htmlFor={id}>Input with end inline button</Label>
      <InputGroup>
        <InputGroupInput id={id} placeholder='Email address' />
        <InputGroupAddon align='inline-end'>
          <Button
            variant='ghost'
            size='icon'
            className='text-muted-foreground focus-visible:ring-ring/50 rounded-l-none hover:bg-transparent'
          >
            <IconPlaceholder
              lucide='SendHorizonalIcon'
              tabler='IconSend2'
              hugeicons='SentIcon'
              phosphor='PaperPlaneRightIcon'
              remixicon='RiSendPlane2Line'
            />
            <span className='sr-only'>Subscribe</span>
          </Button>
        </InputGroupAddon>
      </InputGroup>
    </div>
  )
}

export default InputEndInlineButtonDemo
