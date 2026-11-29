import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { ToggleGroup, ToggleGroupItem } from '@/registry/radix/ui/toggle-group'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/registry/radix/ui/tooltip'

const ToggleGroupToolbar = () => {
  return (
    <div className='flex items-center rounded-md border shadow-xs'>
      <ToggleGroup
        defaultValue={['bold', 'underline']}
        type='multiple'
        variant='outline'
        spacing={0}
        className='rounded-l-md rounded-r-none border-0 shadow-none'
      >
        <Tooltip>
          <TooltipTrigger asChild>
            <ToggleGroupItem value='bold' aria-label='Bold' className='rounded-none rounded-l-md border-0!'>
              <IconPlaceholder
                lucide='BoldIcon'
                tabler='IconBold'
                hugeicons='TextBoldIcon'
                phosphor='TextBIcon'
                remixicon='RiBold'
              />
            </ToggleGroupItem>
          </TooltipTrigger>
          <TooltipContent>Bold</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <ToggleGroupItem value='italic' aria-label='Italic' className='rounded-none border-0'>
              <IconPlaceholder
                lucide='ItalicIcon'
                tabler='IconItalic'
                hugeicons='TextItalicIcon'
                phosphor='TextItalicIcon'
                remixicon='RiItalic'
              />
            </ToggleGroupItem>
          </TooltipTrigger>
          <TooltipContent>Italic</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <ToggleGroupItem value='underline' aria-label='Underline' className='rounded-none border-0'>
              <IconPlaceholder
                lucide='UnderlineIcon'
                tabler='IconUnderline'
                hugeicons='TextUnderlineIcon'
                phosphor='TextUnderlineIcon'
                remixicon='RiUnderline'
              />
            </ToggleGroupItem>
          </TooltipTrigger>
          <TooltipContent>Underline</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <ToggleGroupItem value='strikethrough' aria-label='Strikethrough' className='rounded-none border-0'>
              <IconPlaceholder
                lucide='StrikethroughIcon'
                tabler='IconStrikethrough'
                hugeicons='TextStrikethroughIcon'
                phosphor='TextStrikethroughIcon'
                remixicon='RiStrikethrough'
              />
            </ToggleGroupItem>
          </TooltipTrigger>
          <TooltipContent>Strikethrough</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <ToggleGroupItem value='link' aria-label='Link' className='rounded-none border-0'>
              <IconPlaceholder
                lucide='LinkIcon'
                tabler='IconLink'
                hugeicons='Link01Icon'
                phosphor='LinkIcon'
                remixicon='RiLinksLine'
              />
            </ToggleGroupItem>
          </TooltipTrigger>
          <TooltipContent>Link</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <ToggleGroupItem value='heading' aria-label='Heading' className='rounded-none border-0'>
              <IconPlaceholder
                lucide='Heading2Icon'
                tabler='IconH2'
                hugeicons='Heading2'
                phosphor='TextHTwoIcon'
                remixicon='RiH2'
              />
            </ToggleGroupItem>
          </TooltipTrigger>
          <TooltipContent>Heading</TooltipContent>
        </Tooltip>
      </ToggleGroup>

      <ToggleGroup
        type='single'
        defaultValue='center'
        variant='outline'
        spacing={0}
        className='rounded-l-none rounded-r-md border-0 shadow-none'
      >
        <ToggleGroupItem value='left' aria-label='Align left' className='rounded-none border-0'>
          <IconPlaceholder
            lucide='AlignLeftIcon'
            tabler='IconAlignLeft'
            hugeicons='TextAlignLeftIcon'
            phosphor='TextAlignLeftIcon'
            remixicon='RiAlignLeft'
          />
        </ToggleGroupItem>
        <ToggleGroupItem value='center' aria-label='Align center' className='rounded-none border-0'>
          <IconPlaceholder
            lucide='AlignCenterIcon'
            tabler='IconAlignCenter'
            hugeicons='TextAlignCenterIcon'
            phosphor='TextAlignCenterIcon'
            remixicon='RiAlignCenter'
          />
        </ToggleGroupItem>

        <ToggleGroupItem value='right' aria-label='Align right' className='rounded-none rounded-r-md border-0'>
          <IconPlaceholder
            lucide='AlignRightIcon'
            tabler='IconAlignRight'
            hugeicons='TextAlignRightIcon'
            phosphor='TextAlignRightIcon'
            remixicon='RiAlignRight'
          />
        </ToggleGroupItem>
      </ToggleGroup>
    </div>
  )
}

export default ToggleGroupToolbar
