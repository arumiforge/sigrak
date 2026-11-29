import { Button } from '@/registry/base/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/registry/base/ui/tooltip'

const TooltipRoundedDemo = () => {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button variant='outline' size='sm'>
            Rounded
          </Button>
        }
      />
      <TooltipContent className='rounded-full'>
        <p>This tooltip is rounded</p>
      </TooltipContent>
    </Tooltip>
  )
}

export default TooltipRoundedDemo
