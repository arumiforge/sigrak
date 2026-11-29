import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'

import SidebarAppNav from '@/components/shadcn-studio/blocks/sidebar-app-nav'
import SearchDialog from '@/components/shadcn-studio/blocks/dialog-search'
import ActivityDialog from '@/components/shadcn-studio/blocks/dialog-activity'
import NotificationDropdown from '@/components/shadcn-studio/blocks/dropdown-notification'
import ProfileDropdown from '@/components/shadcn-studio/blocks/dropdown-profile'
import FloorPlanTables from '@/components/shadcn-studio/blocks/widget-floor-plan-tables'

import FacebookIcon from '@/assets/svg/facebook-icon'
import InstagramIcon from '@/assets/svg/instagram-icon'
import LinkedinIcon from '@/assets/svg/linkedin-icon'
import TwitterIcon from '@/assets/svg/twitter-icon'

const DashboardShell = () => {
  return (
    <SidebarProvider>
      <div className='flex h-dvh w-full overflow-hidden'>
        <SidebarAppNav />
        <div className='flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden'>
          <header className='bg-card sticky top-0 z-50 border-b'>
            <div className='mx-auto flex items-center justify-between gap-6 px-4 py-2 sm:px-6'>
              <div className='flex items-center gap-4'>
                <SidebarTrigger className='[&_svg]:size-5!' />
                <SearchDialog
                  className='w-full max-w-72'
                  trigger={
                    <>
                      <Button
                        variant='ghost'
                        className='text-muted-foreground! w-full justify-start bg-transparent! px-1 py-0 font-normal active:not-aria-[haspopup]:translate-y-0 max-lg:hidden'
                      >
                        <IconPlaceholder
                          lucide='SearchIcon'
                          tabler='IconSearch'
                          hugeicons='SearchIcon'
                          phosphor='MagnifyingGlassIcon'
                          remixicon='RiSearchLine'
                          className='size-4'
                        />
                        <span>Type to search...</span>
                      </Button>
                      <Button variant='ghost' size='icon-lg' className='lg:hidden'>
                        <IconPlaceholder
                          lucide='SearchIcon'
                          tabler='IconSearch'
                          hugeicons='SearchIcon'
                          phosphor='MagnifyingGlassIcon'
                          remixicon='RiSearchLine'
                        />
                        <span className='sr-only'>Search</span>
                      </Button>
                    </>
                  }
                />
              </div>
              <div className='flex items-center gap-1.5'>
                <ActivityDialog
                  trigger={
                    <Button variant='ghost' size='icon-lg'>
                      <IconPlaceholder
                        lucide='ActivityIcon'
                        tabler='IconActivity'
                        hugeicons='WaveTriangleIcon'
                        phosphor='Pulse'
                        remixicon='RiPulseLine'
                      />
                    </Button>
                  }
                />
                <NotificationDropdown
                  trigger={
                    <Button variant='ghost' size='icon-lg' className='relative'>
                      <IconPlaceholder
                        lucide='BellIcon'
                        tabler='IconBell'
                        hugeicons='Notification01Icon'
                        phosphor='BellIcon'
                        remixicon='RiNotificationLine'
                      />
                      <span className='bg-destructive absolute top-[14%] right-[23%] size-2 rounded-full' />
                    </Button>
                  }
                />
                <ProfileDropdown
                  trigger={
                    <Button
                      variant='ghost'
                      size='icon'
                      className='relative size-9 rounded-full border-0 p-0! hover:bg-transparent focus:bg-transparent focus-visible:ring-0 aria-expanded:bg-transparent'
                    >
                      <Avatar className='after:rounded-[inherit]'>
                        <AvatarImage src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-1.png' />
                        <AvatarFallback>JD</AvatarFallback>
                      </Avatar>
                      <span className='border-card absolute right-0 bottom-0 block size-2.5 rounded-full border-2 bg-green-600' />
                    </Button>
                  }
                />
              </div>
            </div>
          </header>
          <div className='flex-1 overflow-y-auto'>
            <main className='mx-auto w-full max-w-7xl px-4 py-6 sm:px-6'>
              <FloorPlanTables />
            </main>
            <footer>
              <div className='text-muted-foreground mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 max-sm:flex-col sm:gap-6 sm:px-6'>
                <p className='text-sm text-balance max-sm:text-center'>
                  {`©${new Date().getFullYear()}`}{' '}
                  <a href='#' className='text-primary'>
                    shadcn/studio
                  </a>
                  , Made for better web design
                </p>
                <div className='text-muted-foreground *:hover:text-primary flex items-center gap-5'>
                  <a href='#'>
                    <FacebookIcon className='size-4' />
                  </a>
                  <a href='#'>
                    <InstagramIcon className='size-4' />
                  </a>
                  <a href='#'>
                    <LinkedinIcon className='size-4' />
                  </a>
                  <a href='#'>
                    <TwitterIcon className='size-4' />
                  </a>
                </div>
              </div>
            </footer>
          </div>
        </div>
      </div>
    </SidebarProvider>
  )
}

export default DashboardShell
