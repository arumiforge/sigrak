import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import { ButtonGroup } from '@/registry/radix/ui/button-group'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/registry/radix/ui/tooltip'

const ButtonGroupRoundedDemo = () => {
  return (
    <ButtonGroup className='*:border-primary *:not-last:border-r-primary-foreground/30 *:bg-clip-border'>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button>
            <IconPlaceholder
              lucide='SkipBackIcon'
              tabler='IconPlayerSkipBack'
              hugeicons='SkipBack'
              phosphor='SkipBackIcon'
              remixicon='RiSkipBackLine'
            />
            <span className='sr-only'>Skip Back</span>
          </Button>
        </TooltipTrigger>
        <TooltipContent className='px-2 py-1 text-xs'>Skip Back</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button className='border-primary'>
            <IconPlaceholder
              lucide='PlayIcon'
              tabler='IconPlayerPlay'
              hugeicons='PlayIcon'
              phosphor='PlayIcon'
              remixicon='RiPlayLine'
            />
            <span className='sr-only'>Play</span>
          </Button>
        </TooltipTrigger>
        <TooltipContent className='px-2 py-1 text-xs'>Play</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button className='border-primary'>
            <IconPlaceholder
              lucide='PauseIcon'
              tabler='IconPlayerPause'
              hugeicons='PauseIcon'
              phosphor='PauseIcon'
              remixicon='RiPauseLine'
            />
            <span className='sr-only'>Pause</span>
          </Button>
        </TooltipTrigger>
        <TooltipContent className='px-2 py-1 text-xs'>Pause</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button className='border-primary'>
            <IconPlaceholder
              lucide='SkipForwardIcon'
              tabler='IconPlayerSkipForward'
              hugeicons='SkipForward'
              phosphor='SkipForwardIcon'
              remixicon='RiSkipForwardLine'
            />
            <span className='sr-only'>Skip Forward</span>
          </Button>
        </TooltipTrigger>
        <TooltipContent className='px-2 py-1 text-xs'>Skip Forward</TooltipContent>
      </Tooltip>
    </ButtonGroup>
  )
}

export default ButtonGroupRoundedDemo
