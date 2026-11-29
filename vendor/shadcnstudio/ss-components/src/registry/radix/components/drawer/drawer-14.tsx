import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/registry/radix/ui/avatar'
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from '@/registry/radix/ui/drawer'
import { Separator } from '@/registry/radix/ui/separator'

const DrawerProfile = () => {
  return (
    <Drawer direction='right'>
      <DrawerTrigger asChild>
        <Button variant='outline'>
          <IconPlaceholder
            lucide='UserIcon'
            tabler='IconUser'
            hugeicons='User02Icon'
            phosphor='UserIcon'
            remixicon='RiUserLine'
          />{' '}
          Profile
        </Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Contact Details</DrawerTitle>
        </DrawerHeader>
        <div className='no-scrollbar h-full overflow-y-auto'>
          <div>
            <div className='bg-muted p-2'>
              <p className='text-muted-foreground ml-4 uppercase'>Contact</p>
            </div>
            <div className='flex flex-col items-center justify-center gap-4 p-6'>
              <div className='relative w-fit'>
                <Avatar className='size-14'>
                  <AvatarImage src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-1.png' alt='Hallie Richards' />
                  <AvatarFallback>HR</AvatarFallback>
                </Avatar>
                <span className='absolute -top-1.5 -right-1.5'>
                  <span className='sr-only'>Verified</span>
                  <IconPlaceholder
                    lucide='BadgeCheckIcon'
                    tabler='IconRosetteDiscountCheck'
                    hugeicons='CheckmarkBadge02Icon'
                    phosphor='SealCheckIcon'
                    remixicon='RiVerifiedBadgeLine'
                    className='text-background size-6 fill-sky-500'
                  />
                </span>
              </div>
              <div className='space-y-2 text-center'>
                <h4 className='text-lg font-medium'>Matthew Johnson</h4>
                <p>A-8486214</p>
              </div>
            </div>
            <div className='bg-muted p-2'>
              <p className='text-muted-foreground ml-4 uppercase'>Information</p>
            </div>
            <div className='space-y-3 p-4'>
              <div className='space-y-1'>
                <div className='text-muted-foreground uppercase'>Full Name</div>
                <div className='text-sm'>Matthew Johnson</div>
              </div>
              <Separator />
              <div className='space-y-1'>
                <div className='text-muted-foreground uppercase'>Country</div>
                <div className='text-sm'>USA</div>
              </div>
              <Separator />
              <div className='space-y-1'>
                <div className='text-muted-foreground uppercase'>Role</div>
                <div className='text-sm'>Developer</div>
              </div>
              <Separator />
              <div className='space-y-1'>
                <div className='text-muted-foreground uppercase'>Email</div>
                <div className='text-sm'>matthew@shadcnstudio.com</div>
              </div>
              <Separator />
              <div className='space-y-1'>
                <div className='text-muted-foreground uppercase'>Phone number</div>
                <div className='text-sm'>+1 548 564 62 28</div>
              </div>
            </div>
            <div className='bg-muted p-2'>
              <p className='text-muted-foreground ml-4 uppercase'>Teams</p>
            </div>
            <div className='space-y-3 p-4'>
              <div className='space-y-1'>
                <div className='text-muted-foreground uppercase'>Backend Developer</div>
                <div className='text-sm'>126 Members</div>
              </div>
              <Separator />
              <div className='space-y-1'>
                <div className='text-muted-foreground uppercase'>React Developer</div>
                <div className='text-sm'>98 Members</div>
              </div>
            </div>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  )
}

export default DrawerProfile
