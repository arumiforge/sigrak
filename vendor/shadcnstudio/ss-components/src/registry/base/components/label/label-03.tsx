import { useId } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Input } from '@/registry/base/ui/input'
import { Label } from '@/registry/base/ui/label'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/registry/base/ui/tooltip'

const TooltipWithLabel = () => {
  const id = useId()

  return (
    <div className='w-full max-w-xs space-y-2'>
      <Label htmlFor={id}>
        Client ID{' '}
        <Tooltip>
          <TooltipTrigger
            render={
              <IconPlaceholder
                lucide='InfoIcon'
                tabler='IconInfoCircle'
                hugeicons='InformationCircleIcon'
                phosphor='InfoIcon'
                remixicon='RiInformationLine'
                className='size-4'
              />
            }
          />
          <TooltipContent>
            <p>Public identifier for your application.</p>
          </TooltipContent>
        </Tooltip>
      </Label>
      <Input id={id} type='text' placeholder='client_12**56' />
    </div>
  )
}

export default TooltipWithLabel
