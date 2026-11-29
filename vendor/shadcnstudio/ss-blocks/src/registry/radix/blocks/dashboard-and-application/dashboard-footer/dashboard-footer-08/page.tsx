import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Sidebar, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'

import FacebookIcon from '@/assets/svg/facebook-icon'
import GithubIcon from '@/assets/svg/github-icon'
import InstagramIcon from '@/assets/svg/instagram-icon'
import TwitterIcon from '@/assets/svg/twitter-icon'

const Footer = () => {
  return (
    <div className='flex min-h-dvh w-full flex-col'>
      <SidebarProvider>
        <Sidebar collapsible='icon' className='h-[calc(100svh-6.625rem)]'>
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
        </div>
      </SidebarProvider>
      <footer className='bg-card sticky bottom-0 z-50 border-t'>
        <div className='flex items-center justify-between gap-3 px-4 py-3 max-md:flex-col sm:px-6 md:gap-6 md:py-2.5'>
          <div className='text-muted-foreground flex items-center gap-5'>
            <a href='#'>
              <FacebookIcon className='hover:text-primary size-4' />
            </a>
            <a href='#'>
              <InstagramIcon className='hover:text-primary size-4' />
            </a>
            <a href='#'>
              <GithubIcon className='hover:text-primary size-4' />
            </a>
            <a href='#'>
              <TwitterIcon className='hover:text-primary size-4' />
            </a>
          </div>
          <div className='flex items-center gap-3 text-sm whitespace-nowrap max-sm:flex-wrap max-sm:justify-center sm:gap-4'>
            <a href='#'>Privacy Policy</a>
            <a href='#'>About</a>
            <a href='#'>Contact Us</a>
            <Button size='sm'>
              Export
              <IconPlaceholder
                lucide='UploadIcon'
                tabler='IconUpload'
                hugeicons='Upload01Icon'
                phosphor='UploadSimpleIcon'
                remixicon='RiUpload2Line'
              />
            </Button>
          </div>
        </div>
        <div className='flex items-center justify-center gap-3 border-t px-4 py-4 max-md:flex-col sm:px-6 md:gap-6'>
          <p className='text-muted-foreground text-center text-sm text-balance'>
            {`©${new Date().getFullYear()}`}{' '}
            <a href='#' className='text-primary'>
              shadcn/studio
            </a>
            , Made for better web design
          </p>
        </div>
      </footer>
    </div>
  )
}

export default Footer
