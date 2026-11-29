import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/registry/radix/ui/tooltip'
import { Button } from '@/registry/radix/ui/button'

const IconButtonTooltipDemo = () => {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant='outline' size='icon' className='rounded-full'>
          <IconPlaceholder
            lucide='PlusIcon'
            tabler='IconPlus'
            hugeicons='PlusSignIcon'
            phosphor='PlusIcon'
            remixicon='RiAddLine'
          />
          <span className='sr-only'>Add new item</span>
        </Button>
      </TooltipTrigger>
      <TooltipContent className='px-2 py-1 text-xs'>Add new item</TooltipContent>
    </Tooltip>
  )
}

export default IconButtonTooltipDemo
