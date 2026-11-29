import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/base/ui/button'
import { ButtonGroup } from '@/registry/base/ui/button-group'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/registry/base/ui/tooltip'

const ButtonGroupRoundedDemo = () => {
  return (
    <ButtonGroup className='*:border-primary *:not-last:border-r-primary-foreground/30 *:bg-clip-border'>
      <Tooltip>
        <TooltipTrigger render={<Button />}>
          <IconPlaceholder
            lucide='SkipBackIcon'
            tabler='IconPlayerSkipBack'
            hugeicons='SkipBack'
            phosphor='SkipBackIcon'
            remixicon='RiSkipBackLine'
          />
          <span className='sr-only'>Skip Back</span>
        </TooltipTrigger>
        <TooltipContent className='px-2 py-1 text-xs'>Skip Back</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger render={<Button />}>
          <IconPlaceholder
            lucide='PlayIcon'
            tabler='IconPlayerPlay'
            hugeicons='PlayIcon'
            phosphor='PlayIcon'
            remixicon='RiPlayLine'
          />
          <span className='sr-only'>Play</span>
        </TooltipTrigger>
        <TooltipContent className='px-2 py-1 text-xs'>Play</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger render={<Button />}>
          <IconPlaceholder
            lucide='PauseIcon'
            tabler='IconPlayerPause'
            hugeicons='PauseIcon'
            phosphor='PauseIcon'
            remixicon='RiPauseLine'
          />
          <span className='sr-only'>Pause</span>
        </TooltipTrigger>
        <TooltipContent className='px-2 py-1 text-xs'>Pause</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger render={<Button />}>
          <IconPlaceholder
            lucide='SkipForwardIcon'
            tabler='IconPlayerSkipForward'
            hugeicons='SkipForward'
            phosphor='SkipForwardIcon'
            remixicon='RiSkipForwardLine'
          />
          <span className='sr-only'>Skip Forward</span>
        </TooltipTrigger>
        <TooltipContent className='px-2 py-1 text-xs'>Skip Forward</TooltipContent>
      </Tooltip>
    </ButtonGroup>
  )
}

export default ButtonGroupRoundedDemo
