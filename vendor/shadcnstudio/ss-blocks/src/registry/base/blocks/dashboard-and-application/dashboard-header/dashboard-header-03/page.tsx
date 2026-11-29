import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Sidebar, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'

import SearchDialog from '@/components/shadcn-studio/blocks/dialog-search'
import ShareDropdown from '@/components/shadcn-studio/blocks/dropdown-share'
import LanguageDropdown from '@/components/shadcn-studio/blocks/dropdown-language'
import ActivityDialog from '@/components/shadcn-studio/blocks/dialog-activity'
import NotificationDropdown from '@/components/shadcn-studio/blocks/dropdown-notification'
import ProfileDropdown from '@/components/shadcn-studio/blocks/dropdown-profile'

const shareData = [
  {
    img: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-1.png',
    name: 'John Garrett',
    email: 'john@example.com',
    role: 'admin'
  },
  {
    img: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-2.png',
    name: 'Laura Perez',
    email: 'laura@example.com',
    role: 'can-view'
  },
  {
    img: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-3.png',
    name: 'Shane Adkins',
    email: 'shane@example.com',
    role: 'admin'
  },
  {
    img: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-6.png',
    name: 'Clara Brady',
    email: 'clara@example.com',
    role: 'can-edit'
  }
]

const morePeople = [
  {
    img: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-8.png',
    name: 'Daisy Mitchell'
  },
  {
    img: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-9.png',
    name: 'Stephen Adams'
  }
]

const Header = () => {
  return (
    <div className='bg-muted flex min-h-dvh w-full'>
      <SidebarProvider>
        <Sidebar collapsible='icon' className='**:data-[slot=sidebar-inner]:bg-muted border-r-0!'>
          <div className='border-foreground/10 m-6 h-full rounded-md border bg-[repeating-linear-gradient(45deg,color-mix(in_oklab,var(--foreground)10%,transparent),color-mix(in_oklab,var(--foreground)10%,transparent)_1px,var(--muted)_2px,var(--muted)_15px)]' />
        </Sidebar>
        <div className='flex flex-1 flex-col'>
          <header className='bg-muted sticky top-0 z-50 flex items-center justify-between gap-6 px-4 py-2 sm:px-6'>
            <SidebarTrigger className='[&_svg]:size-5!' />
            <SearchDialog
              className='hidden w-fit lg:block'
              trigger={
                <Button
                  variant='ghost'
                  className='text-muted-foreground! w-full justify-start bg-transparent! font-normal active:not-aria-[haspopup]:translate-y-0'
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
                className='lg:hidden'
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
              <ShareDropdown
                data={shareData}
                morePeople={morePeople}
                trigger={
                  <Button variant='ghost' size='icon-lg'>
                    <IconPlaceholder
                      lucide='Share2Icon'
                      tabler='IconShare'
                      hugeicons='Share08Icon'
                      phosphor='ShareNetworkIcon'
                      remixicon='RiShare2Line'
                    />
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
                  <Button variant='ghost' size='icon-lg'>
                    <Avatar className='size-[inherit] rounded-[inherit] after:rounded-[inherit]'>
                      <AvatarImage
                        src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-1.png'
                        className='rounded-[inherit]'
                      />
                      <AvatarFallback className='rounded-[inherit]'>JD</AvatarFallback>
                    </Avatar>
                  </Button>
                }
              />
            </div>
          </header>
          <main className='size-full flex-1 px-4 py-6 sm:px-6'>
            <Card className='h-250'>
              <CardContent className='h-full'>
                <div className='border-card-foreground/10 h-full rounded-md border bg-[repeating-linear-gradient(45deg,color-mix(in_oklab,var(--card-foreground)10%,transparent),color-mix(in_oklab,var(--card-foreground)10%,transparent)_1px,var(--card)_2px,var(--card)_15px)]' />
              </CardContent>
            </Card>
          </main>
          <footer className='bg-muted h-10 px-4 sm:px-6'>
            <div className='border-foreground/10 h-full bg-[repeating-linear-gradient(45deg,color-mix(in_oklab,var(--foreground)10%,transparent),color-mix(in_oklab,var(--foreground)10%,transparent)_1px,var(--muted)_2px,var(--muted)_15px)]' />
          </footer>
        </div>
      </SidebarProvider>
    </div>
  )
}

export default Header
