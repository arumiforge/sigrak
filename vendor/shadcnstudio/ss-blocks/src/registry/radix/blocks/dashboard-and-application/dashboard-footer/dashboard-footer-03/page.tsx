import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Sidebar, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'

import LanguageDropdown from '@/components/shadcn-studio/blocks/dropdown-language'

const Footer = () => {
  return (
    <div className='flex min-h-dvh w-full'>
      <SidebarProvider>
        <Sidebar collapsible='icon'>
          <div className='border-sidebar-foreground/10 m-6 h-full rounded-md border bg-[repeating-linear-gradient(45deg,color-mix(in_oklab,var(--sidebar-foreground)10%,transparent),color-mix(in_oklab,var(--sidebar-foreground)10%,transparent)_1px,var(--sidebar)_2px,var(--sidebar)_15px)]' />
        </Sidebar>
        <div className='flex flex-1 flex-col'>
          <header className='bg-card sticky top-0 z-50 flex h-13.75 items-center justify-between gap-6 border-b px-4 py-2 sm:px-6'>
            <SidebarTrigger className='[&_svg]:size-5!' />
          </header>
          <main className='size-full flex-1 px-4 py-6 sm:px-6'>
            <Card className='h-250'>
              <CardContent className='h-full'>
                <div className='border-card-foreground/10 h-full rounded-md border bg-[repeating-linear-gradient(45deg,color-mix(in_oklab,var(--card-foreground)10%,transparent),color-mix(in_oklab,var(--card-foreground)10%,transparent)_1px,var(--card)_2px,var(--card)_15px)]' />
              </CardContent>
            </Card>
          </main>
          <footer className='flex items-center justify-between gap-3 px-4 py-3 max-sm:flex-col sm:gap-6 sm:px-6'>
            <p className='text-muted-foreground text-sm text-balance max-sm:text-center'>
              {`©${new Date().getFullYear()}`}{' '}
              <a href='#' className='text-primary'>
                shadcn/studio
              </a>
              , Made for better web design
            </p>
            <div className='flex items-center gap-5'>
              <LanguageDropdown
                align='center'
                trigger={
                  <Button variant='ghost' size='sm' className='data-[state=open]:[&>svg]:-rotate-180'>
                    Language
                    <IconPlaceholder
                      lucide='ChevronUpIcon'
                      tabler='IconChevronUp'
                      hugeicons='ArrowUp01Icon'
                      phosphor='CaretUpIcon'
                      remixicon='RiArrowUpSLine'
                      className='transition-transform duration-200 ease-in-out'
                    />
                  </Button>
                }
              />
              <a href='#' className='text-muted-foreground'>
                <IconPlaceholder
                  lucide='SettingsIcon'
                  tabler='IconSettings'
                  hugeicons='SettingsIcon'
                  phosphor='GearIcon'
                  remixicon='RiSettings3Line'
                  className='size-4'
                />
              </a>
              <a href='#' className='text-muted-foreground'>
                <IconPlaceholder
                  lucide='SlidersVerticalIcon'
                  tabler='IconAdjustments'
                  hugeicons='SlidersVerticalIcon'
                  phosphor='FadersIcon'
                  remixicon='RiSoundModuleLine'
                  className='size-4'
                />
              </a>
            </div>
          </footer>
        </div>
      </SidebarProvider>
    </div>
  )
}

export default Footer
