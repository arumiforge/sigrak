import type { CSSProperties } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Sidebar, SidebarProvider } from '@/components/ui/sidebar'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

import MenuTrigger from '@/components/shadcn-studio/blocks/menu-trigger'
import SearchDialog from '@/components/shadcn-studio/blocks/dialog-search'
import LanguageDropdown from '@/components/shadcn-studio/blocks/dropdown-language'
import ActivityDialog from '@/components/shadcn-studio/blocks/dialog-activity'
import NotificationDropdown from '@/components/shadcn-studio/blocks/dropdown-notification'
import ProfileDropdown from '@/components/shadcn-studio/blocks/dropdown-profile'

const Header = () => {
  return (
    <div className='bg-muted before:bg-primary relative flex min-h-dvh w-full before:fixed before:inset-x-0 before:top-0 before:h-105'>
      <SidebarProvider
        style={
          {
            '--sidebar': 'var(--card)',
            '--sidebar-width': '17.5rem'
          } as CSSProperties
        }
      >
        <Sidebar
          variant='floating'
          className='py-6 pr-0 pl-6 *:data-[slot=sidebar-inner]:group-data-[variant=floating]:rounded-xl'
        >
          <div className='border-sidebar-foreground/10 m-6 h-full rounded-md border bg-[repeating-linear-gradient(45deg,color-mix(in_oklab,var(--sidebar-foreground)10%,transparent),color-mix(in_oklab,var(--sidebar-foreground)10%,transparent)_1px,var(--sidebar)_2px,var(--sidebar)_15px)]' />
        </Sidebar>
        <div className='z-1 flex flex-1 flex-col px-4 py-6 sm:px-6'>
          <header className='text-primary-foreground mb-6 flex items-center justify-between gap-6'>
            <div className='flex items-center gap-4'>
              <MenuTrigger
                variant='outline'
                className='bg-primary-foreground! border-primary-foreground! text-primary! shadow-none'
              />
              <div className='hidden sm:flex sm:flex-col sm:items-start'>
                <p className='text-lg font-semibold'>Hey, John</p>
                <p className='text-primary-foreground/50 md:max-lg:hidden'>Welcome back to dashboard</p>
              </div>
            </div>
            <SearchDialog
              className='hidden w-full max-w-72 xl:block'
              trigger={
                <Button className='bg-secondary/20 text-muted hover:bg-secondary/20 aria-expanded:bg-secondary aria-expanded:text-muted w-full justify-start font-normal active:not-aria-[haspopup]:translate-y-0'>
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
          <main className='mb-6 size-full flex-1'>
            <div className='mb-6 grid grid-cols-1 gap-6 md:grid-cols-3'>
              <Card className='h-32'>
                <CardContent className='h-full'>
                  <div className='border-card-foreground/10 h-full rounded-md border bg-[repeating-linear-gradient(45deg,color-mix(in_oklab,var(--card-foreground)10%,transparent),color-mix(in_oklab,var(--card-foreground)10%,transparent)_1px,var(--card)_2px,var(--card)_15px)]' />
                </CardContent>
              </Card>
              <Card className='h-32'>
                <CardContent className='h-full'>
                  <div className='border-card-foreground/10 h-full rounded-md border bg-[repeating-linear-gradient(45deg,color-mix(in_oklab,var(--card-foreground)10%,transparent),color-mix(in_oklab,var(--card-foreground)10%,transparent)_1px,var(--card)_2px,var(--card)_15px)]' />
                </CardContent>
              </Card>
              <Card className='h-32'>
                <CardContent className='h-full'>
                  <div className='border-card-foreground/10 h-full rounded-md border bg-[repeating-linear-gradient(45deg,color-mix(in_oklab,var(--card-foreground)10%,transparent),color-mix(in_oklab,var(--card-foreground)10%,transparent)_1px,var(--card)_2px,var(--card)_15px)]' />
                </CardContent>
              </Card>
            </div>
            <Card className='h-250'>
              <CardContent className='h-full'>
                <div className='border-card-foreground/10 h-full rounded-md border bg-[repeating-linear-gradient(45deg,color-mix(in_oklab,var(--card-foreground)10%,transparent),color-mix(in_oklab,var(--card-foreground)10%,transparent)_1px,var(--card)_2px,var(--card)_15px)]' />
              </CardContent>
            </Card>
          </main>
          <footer className='bg-card h-20 rounded-xl p-6 shadow-sm'>
            <div className='border-card-foreground/10 h-full rounded-md border bg-[repeating-linear-gradient(45deg,color-mix(in_oklab,var(--card-foreground)10%,transparent),color-mix(in_oklab,var(--card-foreground)10%,transparent)_1px,var(--card)_2px,var(--card)_15px)]' />
          </footer>
        </div>
      </SidebarProvider>
    </div>
  )
}

export default Header
