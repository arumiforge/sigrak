import type { ReactNode } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

type Props = {
  trigger: ReactNode
  defaultOpen?: boolean
  align?: 'start' | 'center' | 'end'
}

const BalanceDropdown = ({ defaultOpen, align, trigger }: Props) => {
  return (
    <DropdownMenu defaultOpen={defaultOpen}>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent className='w-81.5 max-sm:w-50' align={align || 'end'}>
        <DropdownMenuGroup className='space-y-0.5'>
          <DropdownMenuItem className='gap-2 px-4 py-2.5 text-base'>
            <IconPlaceholder
              lucide='CornerDownRightIcon'
              tabler='IconCornerDownRight'
              hugeicons='ArrowMoveDownRightIcon'
              phosphor='ArrowElbowDownRightIcon'
              remixicon='RiCornerDownRightLine'
              className='text-popover-foreground size-5'
            />
            <span>Reply</span>
          </DropdownMenuItem>
          <DropdownMenuItem className='gap-2 px-4 py-2.5 text-base'>
            <IconPlaceholder
              lucide='PinIcon'
              tabler='IconPin'
              hugeicons='PinIcon'
              phosphor='PushPinIcon'
              remixicon='RiPushpinLine'
              className='text-popover-foreground size-5'
            />
            Pin
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator className='my-2' />
        <DropdownMenuGroup className='space-y-0.5'>
          <DropdownMenuItem className='gap-2 px-4 py-2.5 text-base'>
            <IconPlaceholder
              lucide='BookmarkIcon'
              tabler='IconBookmark'
              hugeicons='Bookmark02Icon'
              phosphor='BookmarkSimpleIcon'
              remixicon='RiBookmarkLine'
              className='text-popover-foreground size-5'
            />
            <span>Save message</span>
          </DropdownMenuItem>
          <DropdownMenuItem className='gap-2 px-4 py-2.5 text-base'>
            <IconPlaceholder
              lucide='StarIcon'
              tabler='IconStar'
              hugeicons='StarIcon'
              phosphor='StarIcon'
              remixicon='RiStarLine'
              className='text-popover-foreground size-5'
            />
            <span>Mark as unread</span>
          </DropdownMenuItem>
          <DropdownMenuItem className='gap-2 px-4 py-2.5 text-base'>
            <IconPlaceholder
              lucide='MailIcon'
              tabler='IconMail'
              hugeicons='MailIcon'
              phosphor='EnvelopeIcon'
              remixicon='RiMailLine'
              className='text-popover-foreground size-5'
            />
            <span>Share via email</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator className='my-2' />

        <DropdownMenuGroup>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger className='gap-2 px-4 py-2.5 text-base'>More actions</DropdownMenuSubTrigger>
            <DropdownMenuPortal>
              <DropdownMenuSubContent sideOffset={4}>
                <DropdownMenuItem>
                  <IconPlaceholder
                    lucide='CopyIcon'
                    tabler='IconCopy'
                    hugeicons='CopyIcon'
                    phosphor='CopyIcon'
                    remixicon='RiFileCopyLine'
                    className='text-popover-foreground size-4'
                  />
                  <span>Copy</span>
                </DropdownMenuItem>
                <DropdownMenuItem variant='destructive'>
                  <IconPlaceholder
                    lucide='BanIcon'
                    tabler='IconBan'
                    hugeicons='UnavailableIcon'
                    phosphor='ProhibitIcon'
                    remixicon='RiProhibitedLine'
                    className='size-4'
                  />
                  <span>Report</span>
                </DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuPortal>
          </DropdownMenuSub>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default BalanceDropdown
