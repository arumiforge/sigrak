import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import { ButtonGroup } from '@/registry/radix/ui/button-group'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/registry/radix/ui/tooltip'

const ButtonGroupTooltipDemo = () => {
  return (
    <ButtonGroup>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant='outline'>
            <IconPlaceholder
              lucide='MousePointerIcon'
              tabler='IconPointer'
              hugeicons='Cursor01Icon'
              phosphor='CursorIcon'
              remixicon='RiCursorLine'
            />
            <span className='sr-only'>Select</span>
          </Button>
        </TooltipTrigger>
        <TooltipContent className='px-2 py-1 text-xs'>Select</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant='outline'>
            <IconPlaceholder
              lucide='SquareIcon'
              tabler='IconSquare'
              hugeicons='SquareIcon'
              phosphor='SquareIcon'
              remixicon='RiSquareLine'
            />
            <span className='sr-only'>Shapes</span>
          </Button>
        </TooltipTrigger>
        <TooltipContent className='px-2 py-1 text-xs'>Shapes</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant='outline'>
            <IconPlaceholder
              lucide='CropIcon'
              tabler='IconGrid3x3'
              hugeicons='CropIcon'
              phosphor='CropIcon'
              remixicon='RiCropLine'
            />
            <span className='sr-only'>Crop</span>
          </Button>
        </TooltipTrigger>
        <TooltipContent className='px-2 py-1 text-xs'>Crop</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant='outline'>
            <IconPlaceholder
              lucide='CopyIcon'
              tabler='IconCopy'
              hugeicons='CopyIcon'
              phosphor='CopyIcon'
              remixicon='RiFileCopyLine'
            />
            <span className='sr-only'>Duplicate</span>
          </Button>
        </TooltipTrigger>
        <TooltipContent className='px-2 py-1 text-xs'>Duplicate</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant='outline'>
            <IconPlaceholder
              lucide='EllipsisVerticalIcon'
              tabler='IconDotsVertical'
              hugeicons='EllipsisVertical'
              phosphor='DotsThreeVerticalIcon'
              remixicon='RiMore2Line'
            />
            <span className='sr-only'>More</span>
          </Button>
        </TooltipTrigger>
        <TooltipContent className='px-2 py-1 text-xs'>More</TooltipContent>
      </Tooltip>
    </ButtonGroup>
  )
}

export default ButtonGroupTooltipDemo
