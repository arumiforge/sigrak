import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Sidebar, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'

import LanguageDropdown from '@/components/shadcn-studio/blocks/dropdown-language'

import FacebookIcon from '@/assets/svg/facebook-icon'
import GithubIcon from '@/assets/svg/github-icon'
import TwitterIcon from '@/assets/svg/twitter-icon'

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
          <footer>
            <div className='flex items-center justify-between gap-3 px-4 py-2 max-lg:flex-col lg:gap-6 lg:px-6'>
              <div className='flex items-center gap-3 text-sm whitespace-nowrap max-sm:flex-wrap max-sm:justify-center sm:gap-4'>
                <a href='#'>Privacy Policy</a>
                <a href='#'>About</a>
                <a href='#'>Help</a>
                <a href='#'>Terms & Conditions</a>
                <a href='#'>Contact Us</a>
              </div>
              <LanguageDropdown
                trigger={
                  <Button
                    variant='ghost'
                    size='sm'
                    className='hidden sm:inline-flex data-[state=open]:[&>svg]:-rotate-180'
                  >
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
              <LanguageDropdown
                align='center'
                trigger={
                  <Button variant='ghost' size='sm' className='sm:hidden data-[state=open]:[&>svg]:-rotate-180'>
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
            </div>
            <div className='text-muted-foreground flex items-center justify-between gap-3 border-t px-4 py-5 max-sm:flex-col sm:gap-6 sm:px-6'>
              <p className='text-center text-sm text-balance'>
                {`©${new Date().getFullYear()}`}{' '}
                <a href='#' className='text-primary'>
                  shadcn/studio
                </a>
                , Made for better web design
              </p>
              <div className='flex items-center gap-5'>
                <a href='#'>
                  <FacebookIcon className='hover:text-primary size-4' />
                </a>
                <a href='#'>
                  <TwitterIcon className='hover:text-primary size-4' />
                </a>
                <a href='#'>
                  <GithubIcon className='hover:text-primary size-4' />
                </a>
              </div>
            </div>
          </footer>
        </div>
      </SidebarProvider>
    </div>
  )
}

export default Footer
