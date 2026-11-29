import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { Avatar, AvatarFallback, AvatarImage, AvatarGroup } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

import { cn } from '@/lib/utils'

const listItems = ['Share', 'Update', 'Refresh']

const avatars = [
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-3.png',
    fallback: 'OS',
    name: 'Olivia Sparks'
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-6.png',
    fallback: 'HL',
    name: 'Howard Lloyd'
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-5.png',
    fallback: 'HR',
    name: 'Hallie Richards'
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-16.png',
    fallback: 'JW',
    name: 'Jenny Wilson'
  }
]

const AdvertisementCard = ({ className }: { className?: string }) => {
  return (
    <Card className={cn('justify-between py-6', className)}>
      <CardHeader className='flex justify-between px-6'>
        <div className='flex items-center gap-4'>
          <Avatar size='lg'>
            <AvatarImage
              src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-1.png'
              alt='Hallie Richards'
              className='rounded-full'
            />
            <AvatarFallback className='text-xs'>JW</AvatarFallback>
          </Avatar>
          <div className='flex flex-col gap-1'>
            <span className='text-lg font-medium'>Romeo Juliet drama</span>
            <span className='text-muted-foreground text-sm'>12 Dec 2025 at 10:00 PM</span>
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant='ghost' size='icon' className='text-muted-foreground size-6 rounded-full'>
              <IconPlaceholder
                lucide='EllipsisVerticalIcon'
                tabler='IconDotsVertical'
                hugeicons='EllipsisVertical'
                phosphor='DotsThreeVerticalIcon'
                remixicon='RiMore2Line'
              />
              <span className='sr-only'>Menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end'>
            <DropdownMenuGroup>
              {listItems.map((item, index) => (
                <DropdownMenuItem key={index}>{item}</DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <div className='flex flex-col gap-9'>
        <div className='relative'>
          <img
            src='https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero/advertisement.png'
            alt='background image'
          />
          <div className='bg-card absolute -bottom-7 left-5.5 flex flex-col items-center rounded-md px-4 py-2 shadow-xl'>
            <span className='text-lg font-medium'>12</span>
            <span className='text-muted-foreground'>Dec</span>
          </div>
        </div>
        <CardContent className='space-y-4 px-6'>
          <div className='space-y-2'>
            <p className='text-base'>
              Experience the passionate and tragic love story of Romeo & Juliet like never before.
            </p>
            <div className='flex items-center gap-2'>
              <Badge className='bg-primary/10 text-primary rounded-sm'>Romance</Badge>
              <Badge className='bg-primary/10 text-primary rounded-sm'>Drama</Badge>
              <Badge className='bg-primary/10 text-primary rounded-sm'>Funny</Badge>
            </div>
          </div>
          <div className='flex items-center justify-between gap-2'>
            <AvatarGroup className='**:data-[slot=avatar]:ring-background hover:space-x-1 **:data-[slot=avatar]:ring-2'>
              {avatars.map((avatar, index) => (
                <Tooltip key={index}>
                  <TooltipTrigger className='transition-all duration-300 ease-in-out'>
                    <Avatar>
                      <AvatarImage src={avatar.src} alt={avatar.name} />
                      <AvatarFallback className='text-xs'>{avatar.fallback}</AvatarFallback>
                    </Avatar>
                  </TooltipTrigger>
                  <TooltipContent>{avatar.name}</TooltipContent>
                </Tooltip>
              ))}
            </AvatarGroup>
            <Button>Book Now</Button>
          </div>
          <div className='flex items-center gap-4'>
            <div className='flex items-center gap-1'>
              <IconPlaceholder
                lucide='ThumbsUpIcon'
                tabler='IconThumbUp'
                hugeicons='ThumbsUpIcon'
                phosphor='ThumbsUpIcon'
                remixicon='RiThumbUpLine'
                className='size-4'
              />
              <span className='text-sm'>56k</span>
            </div>
            <div className='flex items-center gap-1'>
              <IconPlaceholder
                lucide='MessageSquareIcon'
                tabler='IconMessage'
                hugeicons='Comment02Icon'
                phosphor='Chat'
                remixicon='RiChat4Line'
                className='size-4'
              />
              <span className='text-sm'>2k</span>
            </div>
          </div>
        </CardContent>
      </div>
    </Card>
  )
}

export default AdvertisementCard
