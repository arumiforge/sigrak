import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Sidebar, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'

import LogoSvg from '@/assets/svg/logo'
import SearchDialog from '@/components/shadcn-studio/blocks/dialog-search'
import LanguageDropdown from '@/components/shadcn-studio/blocks/dropdown-language'
import ActivityDialog from '@/components/shadcn-studio/blocks/dialog-activity'
import NotificationDropdown from '@/components/shadcn-studio/blocks/dropdown-notification'
import ProfileDropdown from '@/components/shadcn-studio/blocks/dropdown-profile'

const Header = () => {
  return (
    <div className='flex min-h-dvh w-full'>
      <SidebarProvider>
        <Sidebar collapsible='icon'>
          <div className='border-sidebar-foreground/10 m-6 h-full rounded-md border bg-[repeating-linear-gradient(45deg,color-mix(in_oklab,var(--sidebar-foreground)10%,transparent),color-mix(in_oklab,var(--sidebar-foreground)10%,transparent)_1px,var(--sidebar)_2px,var(--sidebar)_15px)]' />
        </Sidebar>
        <div className='flex flex-1 flex-col'>
          <header className='bg-card sticky top-0 z-50 border-b'>
            <div className='mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-2 sm:px-6'>
              <div className='flex items-center gap-4'>
                <SidebarTrigger className='[&_svg]:size-5!' />
                <Separator orientation='vertical' className='hidden h-4! data-vertical:self-center sm:block' />
                <a href='#'>
                  <div className='flex items-center'>
                    <LogoSvg className='size-8.5' />
                    <span className='ml-2.5 hidden text-xl font-semibold sm:block md:max-lg:hidden'>shadcn/studio</span>
                  </div>
                </a>
              </div>
              <SearchDialog
                className='hidden w-full max-w-72 xl:block'
                trigger={
                  <Button
                    variant='outline'
                    className='text-muted-foreground! w-full justify-start font-normal active:not-aria-[haspopup]:translate-y-0'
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
                }
              />
              <div className='flex items-center gap-1.5'>
                <SearchDialog
                  className='block xl:hidden'
                  trigger={
                    <Button variant='ghost' size='icon-lg'>
                      <IconPlaceholder
                        lucide='SearchIcon'
                        tabler='IconSearch'
                        hugeicons='SearchIcon'
                        phosphor='MagnifyingGlassIcon'
                        remixicon='RiSearchLine'
                      />
                      <span className='sr-only'>Search</span>
                    </Button>
                  }
                />
                <LanguageDropdown
                  trigger={
                    <Button variant='ghost' size='icon-lg'>
                      <IconPlaceholder
                        lucide='LanguagesIcon'
                        tabler='IconLanguage'
                        hugeicons='LanguageCircleIcon'
                        phosphor='TranslateIcon'
                        remixicon='RiTranslate2'
                      />
                    </Button>
                  }
                />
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
                      className='h-full gap-2 border-0 p-0! hover:bg-transparent focus:bg-transparent focus-visible:ring-0 aria-expanded:bg-transparent'
                    >
                      <Avatar size='lg' className='rounded-lg after:rounded-[inherit]'>
                        <AvatarImage
                          src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-1.png'
                          className='rounded-[inherit]'
                        />
                        <AvatarFallback className='rounded-[inherit]'>JD</AvatarFallback>
                      </Avatar>
                      <div className='hidden flex-col items-start gap-0.5 sm:flex'>
                        <span className='text-sm font-medium'>John Doe</span>
                        <span className='text-muted-foreground text-xs'>Admin</span>
                      </div>
                    </Button>
                  }
                />
              </div>
            </div>
          </header>
          <main className='mx-auto size-full max-w-7xl flex-1 px-4 py-6 sm:px-6'>
            <Card className='h-250'>
              <CardContent className='h-full'>
                <div className='border-card-foreground/10 h-full rounded-md border bg-[repeating-linear-gradient(45deg,color-mix(in_oklab,var(--card-foreground)10%,transparent),color-mix(in_oklab,var(--card-foreground)10%,transparent)_1px,var(--card)_2px,var(--card)_15px)]' />
              </CardContent>
            </Card>
          </main>
          <footer className='bg-card h-10 border-t'>
            <div className='mx-auto size-full max-w-7xl px-4 sm:px-6'>
              <div className='border-card-foreground/10 h-full bg-[repeating-linear-gradient(45deg,color-mix(in_oklab,var(--card-foreground)10%,transparent),color-mix(in_oklab,var(--card-foreground)10%,transparent)_1px,var(--card)_2px,var(--card)_15px)]' />
            </div>
          </footer>
        </div>
      </SidebarProvider>
    </div>
  )
}

export default Header
