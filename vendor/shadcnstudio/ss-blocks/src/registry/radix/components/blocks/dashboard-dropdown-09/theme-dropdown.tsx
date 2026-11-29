'use client'

import { useState, type ReactNode } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Switch } from '@/components/ui/switch'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

type Props = {
  trigger: ReactNode
  defaultOpen?: boolean
  align?: 'start' | 'center' | 'end'
}

const ThemeDropdown = ({ trigger, defaultOpen, align = 'end' }: Props) => {
  const [fullWidth, setFullWidth] = useState(false)
  const [aiSuggestions, setAiSuggestions] = useState(true)

  return (
    <DropdownMenu defaultOpen={defaultOpen}>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent className='w-81.5 space-y-1 p-2' align={align || 'end'}>
        <ToggleGroup variant='outline' type='single' className='w-full' defaultValue='default'>
          <ToggleGroupItem
            value='default'
            aria-label='Toggle default'
            className='h-full flex-1 flex-col gap-0 px-3.5 py-2.25'
          >
            <span className='text-lg font-medium'>Ag</span>
            <span className='font-normal'>Default</span>
          </ToggleGroupItem>
          <ToggleGroupItem
            value='serif'
            aria-label='Toggle serif'
            className='h-full flex-1 flex-col gap-0 px-3.5 py-2.25'
          >
            <span className='text-lg font-medium'>Ag</span>
            <span className='font-normal'>Serif</span>
          </ToggleGroupItem>
          <ToggleGroupItem
            value='mono'
            aria-label='Toggle mono'
            className='h-full flex-1 flex-col gap-0 px-3.5 py-2.25'
          >
            <span className='text-lg font-medium'>Ag</span>
            <span className='font-normal'>Mono</span>
          </ToggleGroupItem>
        </ToggleGroup>

        <DropdownMenuGroup className='space-y-0.5'>
          <DropdownMenuItem onSelect={event => event.preventDefault()} asChild>
            <label htmlFor='full-width' className='flex justify-between px-3 py-2.5'>
              <div className='flex items-center gap-2'>
                <IconPlaceholder
                  lucide='MaximizeIcon'
                  tabler='IconMaximize'
                  hugeicons='FullscreenIcon'
                  phosphor='CornersOutIcon'
                  remixicon='RiFullscreenLine'
                  className='text-popover-foreground size-5'
                />
                <span className='text-base'>Full width</span>
              </div>
              <Switch id='full-width' checked={fullWidth} onCheckedChange={setFullWidth} />
            </label>
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={event => event.preventDefault()} asChild>
            <label htmlFor='ai-suggestions' className='flex justify-between px-3 py-2.5'>
              <div className='flex items-center gap-2'>
                <IconPlaceholder
                  lucide='SparklesIcon'
                  tabler='IconSparkles'
                  hugeicons='SparklesIcon'
                  phosphor='SparkleIcon'
                  remixicon='RiSparkling2Line'
                  className='text-popover-foreground size-5'
                />
                <span className='text-base'>AI suggestions</span>
                <Badge className='bg-primary/10 text-primary rounded-sm px-1.5 py-px'>Alpha</Badge>
              </div>
              <Switch id='ai-suggestions' checked={aiSuggestions} onCheckedChange={setAiSuggestions} />
            </label>
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator className='-mx-2' />

        <DropdownMenuGroup className='space-y-0.5'>
          <DropdownMenuItem className='gap-2 px-3 py-2.5 text-base'>
            <IconPlaceholder
              lucide='MicIcon'
              tabler='IconMicrophone'
              hugeicons='Mic02Icon'
              phosphor='MicrophoneIcon'
              remixicon='RiMicLine'
              className='text-popover-foreground size-5'
            />
            <span>Dictate</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator className='-mx-2' />

        <DropdownMenuGroup className='space-y-0.5'>
          <DropdownMenuItem className='gap-2 px-3 py-2.5 text-base'>
            <IconPlaceholder
              lucide='CopyIcon'
              tabler='IconCopy'
              hugeicons='CopyIcon'
              phosphor='CopyIcon'
              remixicon='RiFileCopyLine'
              className='text-popover-foreground size-5'
            />
            <span>Copy link</span>
          </DropdownMenuItem>
          <DropdownMenuItem className='gap-2 px-3 py-2.5 text-base'>
            <IconPlaceholder
              lucide='Redo2Icon'
              tabler='IconArrowForwardUp'
              hugeicons='Redo03Icon'
              phosphor='ArrowUUpRightIcon'
              remixicon='RiArrowGoForwardLine'
              className='text-popover-foreground size-5'
            />
            <span>Move to.....</span>
          </DropdownMenuItem>
          <DropdownMenuItem className='gap-2 px-3 py-2.5 text-base'>
            <IconPlaceholder
              lucide='Trash2Icon'
              tabler='IconTrash'
              hugeicons='Delete02Icon'
              phosphor='TrashIcon'
              remixicon='RiDeleteBinLine'
              className='text-popover-foreground size-5'
            />
            <span>Move to trash</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator className='-mx-2' />

        <DropdownMenuGroup className='space-y-0.5'>
          <DropdownMenuItem className='gap-2 px-3 py-2.5 text-base'>
            <IconPlaceholder
              lucide='GlobeIcon'
              tabler='IconWorld'
              hugeicons='Globe02Icon'
              phosphor='GlobeIcon'
              remixicon='RiGlobalLine'
              className='text-popover-foreground size-5'
            />
            <span>Public</span>
          </DropdownMenuItem>
          <DropdownMenuItem className='gap-2 px-3 py-2.5 text-base'>
            <IconPlaceholder
              lucide='PrinterIcon'
              tabler='IconPrinter'
              hugeicons='PrinterIcon'
              phosphor='PrinterIcon'
              remixicon='RiPrinterLine'
              className='text-popover-foreground size-5'
            />
            <span>Print</span>
          </DropdownMenuItem>
          <DropdownMenuItem className='gap-2 px-3 py-2.5 text-base'>
            <IconPlaceholder
              lucide='HistoryIcon'
              tabler='IconHistory'
              hugeicons='Clock02Icon'
              phosphor='ClockCounterClockwiseIcon'
              remixicon='RiHistoryLine'
              className='text-popover-foreground size-5'
            />
            <span>Version history</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default ThemeDropdown
