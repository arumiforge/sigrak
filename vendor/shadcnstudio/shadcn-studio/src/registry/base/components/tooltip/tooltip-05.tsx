import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/base/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/registry/base/ui/tooltip'

const TooltipIconDemo = () => {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button variant='outline' size='sm'>
            Icon
          </Button>
        }
      />
      <TooltipContent className='max-w-64 text-pretty'>
        <div className='flex items-center gap-1.5'>
          <IconPlaceholder
            lucide='InfoIcon'
            tabler='IconInfoCircle'
            hugeicons='InformationCircleIcon'
            phosphor='InfoIcon'
            remixicon='RiInformationLine'
            className='size-5'
          />
          <p>This tooltip has an icon</p>
        </div>
      </TooltipContent>
    </Tooltip>
  )
}

export default TooltipIconDemo
