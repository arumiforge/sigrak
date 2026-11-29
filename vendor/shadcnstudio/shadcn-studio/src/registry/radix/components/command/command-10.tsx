'use client'

import * as React from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator
} from '@/registry/radix/ui/command'
import { Button } from '@/registry/radix/ui/button'
import { Kbd } from '@/registry/radix/ui/kbd'

const CommandSearch = () => {
  const [open, setOpen] = React.useState(false)

  React.useEffect(() => {
    const down = (event: KeyboardEvent) => {
      if (event.key === 'j' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        setOpen(open => !open)
      }
    }

    document.addEventListener('keydown', down)

    return () => document.removeEventListener('keydown', down)
  }, [])

  return (
    <div className='flex flex-col gap-4'>
      <Button onClick={() => setOpen(true)} variant='outline' className='w-52'>
        <IconPlaceholder
          lucide='SearchIcon'
          tabler='IconSearch'
          hugeicons='SearchIcon'
          phosphor='MagnifyingGlassIcon'
          remixicon='RiSearchLine'
          className='size-4'
        />
        Search files...
        <Kbd className='ml-auto'>⌘J</Kbd>
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen} className='w-full max-w-lg!'>
        <Command>
          <CommandInput placeholder='Type a command or search...' />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            <CommandGroup heading='Suggestions'>
              <CommandItem>
                <IconPlaceholder
                  lucide='SparkleIcon'
                  tabler='IconSparkles2'
                  hugeicons='SparklesIcon'
                  phosphor='StarFourIcon'
                  remixicon='RiShining2Line'
                />
                <span>Introduction</span>
              </CommandItem>
              <CommandItem>
                <IconPlaceholder
                  lucide='ComponentIcon'
                  tabler='IconComponents'
                  hugeicons='ComponentIcon'
                  phosphor='DiamondsFourIcon'
                  remixicon='RiFunctionLine'
                />
                <span>Components</span>
              </CommandItem>
              <CommandItem>
                <IconPlaceholder
                  lucide='BlocksIcon'
                  tabler='IconBlocks'
                  hugeicons='BlockGameIcon'
                  phosphor='SquaresFourIcon'
                  remixicon='RiGalleryView2'
                />
                <span>Blocks</span>
              </CommandItem>
              <CommandItem>
                <IconPlaceholder
                  lucide='LayoutTemplateIcon'
                  tabler='IconLayout'
                  hugeicons='LayoutTemplate'
                  phosphor='LayoutIcon'
                  remixicon='RiLayoutLine'
                />
                <span>Templates</span>
              </CommandItem>
              <CommandItem>
                <IconPlaceholder
                  lucide='PaletteIcon'
                  tabler='IconPalette'
                  hugeicons='PaintBoardIcon'
                  phosphor='PaletteIcon'
                  remixicon='RiPaletteLine'
                />
                <span>Theme Generator</span>
              </CommandItem>
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup heading='Recent'>
              <CommandItem>
                <IconPlaceholder
                  lucide='ClockIcon'
                  tabler='IconClock'
                  hugeicons='Clock01Icon'
                  phosphor='ClockIcon'
                  remixicon='RiTimeLine'
                  className='text-muted-foreground'
                />
                <span>Dashboard Analytics</span>
                <div className='ml-auto' data-slot='command-shortcut'>
                  <span>2m ago</span>
                </div>
              </CommandItem>
              <CommandItem>
                <IconPlaceholder
                  lucide='ClockIcon'
                  tabler='IconClock'
                  hugeicons='Clock01Icon'
                  phosphor='ClockIcon'
                  remixicon='RiTimeLine'
                  className='text-muted-foreground'
                />
                <span>User Settings</span>
                <div className='ml-auto' data-slot='command-shortcut'>
                  <span>15m ago</span>
                </div>
              </CommandItem>
              <CommandItem>
                <IconPlaceholder
                  lucide='ClockIcon'
                  tabler='IconClock'
                  hugeicons='Clock01Icon'
                  phosphor='ClockIcon'
                  remixicon='RiTimeLine'
                  className='text-muted-foreground'
                />
                <div className='flex flex-1 items-center justify-between'>
                  <span>Team Members</span>
                  <div className='ml-auto' data-slot='command-shortcut'>
                    <span>1h ago</span>
                  </div>
                </div>
              </CommandItem>
              <CommandItem>
                <IconPlaceholder
                  lucide='ClockIcon'
                  tabler='IconClock'
                  hugeicons='Clock01Icon'
                  phosphor='ClockIcon'
                  remixicon='RiTimeLine'
                  className='text-muted-foreground'
                />
                <span>Billing & Plans</span>
                <div className='ml-auto' data-slot='command-shortcut'>
                  <span>2h ago</span>
                </div>
              </CommandItem>
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup heading='Quick Links'>
              <CommandItem>
                <IconPlaceholder
                  lucide='BookOpenIcon'
                  tabler='IconBook'
                  hugeicons='BookOpen01Icon'
                  phosphor='BookOpenIcon'
                  remixicon='RiBookOpenLine'
                />
                <span>Documentation</span>
              </CommandItem>
              <CommandItem>
                <IconPlaceholder
                  lucide='LifeBuoyIcon'
                  tabler='IconLifebuoy'
                  hugeicons='PieChart07Icon'
                  phosphor='LifebuoyIcon'
                  remixicon='RiLifebuoyLine'
                />
                <span>Help & Support</span>
              </CommandItem>
              <CommandItem>
                <IconPlaceholder
                  lucide='MessageSquareIcon'
                  tabler='IconMessage'
                  hugeicons='Comment02Icon'
                  phosphor='Chat'
                  remixicon='RiChat4Line'
                />
                <span>Contact Us</span>
              </CommandItem>
            </CommandGroup>
          </CommandList>
          <CommandSeparator />
          <div className='text-muted-foreground flex flex-wrap items-center gap-4 p-4'>
            <div className='flex flex-1 items-center gap-2'>
              <kbd className='rounded border px-1 text-sm'>esc</kbd>
              <span>To close</span>
            </div>
            <div className='flex items-center gap-2'>
              <div className='flex size-5 items-center justify-center rounded border'>
                <IconPlaceholder
                  lucide='Undo2Icon'
                  tabler='IconArrowBackUp'
                  hugeicons='Undo03Icon'
                  phosphor='ArrowUUpLeftIcon'
                  remixicon='RiArrowGoBackLine'
                  className='size-4'
                />
              </div>
              <span>To Select</span>
            </div>
            <div className='flex items-center gap-2'>
              <div className='flex size-5 items-center justify-center rounded border'>
                <IconPlaceholder
                  lucide='ArrowUpIcon'
                  tabler='IconArrowUp'
                  hugeicons='ArrowUp02Icon'
                  phosphor='ArrowUpIcon'
                  remixicon='RiArrowUpLine'
                  className='size-4'
                />
              </div>
              <div className='flex size-5 items-center justify-center rounded border'>
                <IconPlaceholder
                  lucide='ArrowDownIcon'
                  tabler='IconArrowDown'
                  hugeicons='ArrowDown02Icon'
                  phosphor='ArrowDownIcon'
                  remixicon='RiArrowDownLine'
                  className='size-4'
                />
              </div>
              <span>To Navigate</span>
            </div>
          </div>
        </Command>
      </CommandDialog>
    </div>
  )
}

export default CommandSearch
