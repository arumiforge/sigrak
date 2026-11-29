import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/registry/base/ui/badge'
import { Button } from '@/registry/base/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/registry/base/ui/tooltip'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/registry/base/ui/input-group'
import { Avatar, AvatarFallback, AvatarImage } from '@/registry/base/ui/avatar'

import { BackgroundRippleEffect } from '@/registry/base/ui/background-ripple-effect'

import Logo from '@/components/layout/logo'

import FacebookIcon from '@/assets/svg/facebook-icon'
import InstagramIcon from '@/assets/svg/instagram-icon'
import TwitchIcon from '@/assets/svg/twitch-icon'

type AvatarProps = {
  src: string
  name: string
  fallback: string
}

const Waitlist = ({ avatars }: { avatars: AvatarProps[] }) => {
  return (
    <section className='relative flex flex-col overflow-hidden'>
      {/* Header */}
      <header className='relative border-b sm:px-6 lg:px-8'>
        <div className='pointer-events-none absolute inset-0'>
          <svg className='text-border absolute inset-0 h-full w-full' viewBox='0 0 1440 120' preserveAspectRatio='none'>
            <defs>
              <pattern id='waitlist-04-tilt-lines' width='18' height='18' patternUnits='userSpaceOnUse'>
                <line x1='0' y1='0' x2='18' y2='18' stroke='currentColor' strokeOpacity='1' strokeWidth='1' />
              </pattern>
            </defs>

            <rect x='0' y='0' width='1440' height='120' fill='url(#waitlist-04-tilt-lines)' />
          </svg>
        </div>
        <div className='bg-background relative z-1 mx-auto flex max-w-7xl items-center justify-center gap-8 border-x py-7 max-sm:px-4'>
          <a href='#'>
            <Logo className='gap-3' />
          </a>
        </div>
      </header>

      {/* Main content */}
      <div className='border-b sm:px-6 lg:px-8'>
        <div className='relative mx-auto flex min-h-[calc(100dvh-12.5rem)] max-w-7xl items-center justify-center border-x py-8 max-sm:px-4 sm:min-h-[calc(100dvh-11.4rem)] sm:py-16 lg:py-24'>
          <BackgroundRippleEffect cellSize={50} rows={8} />
          <div className='z-3 flex flex-col items-center gap-6 text-center'>
            <Badge variant='secondary' className='relative h-auto gap-1 px-3 py-1'>
              <IconPlaceholder
                lucide='UsersIcon'
                tabler='IconUsers'
                hugeicons='UserMultiple03Icon'
                phosphor='UsersIcon'
                remixicon='RiGroupLine'
                className='size-3'
              />
              2K+ happy users
            </Badge>

            <div className='flex flex-col items-center gap-4'>
              <h1 className='text-2xl font-semibold sm:text-3xl lg:text-5xl'>
                Get early access to the Studio community
              </h1>
              <p className='text-muted-foreground max-w-xs text-xl md:max-w-xl lg:max-w-3xl'>
                Connect with designers, builders, and makers. We’re opening invites in batches to keep quality high and
                conversations meaningful.
              </p>
            </div>

            <div className='space-y-1.5'>
              <div className='flex gap-2.5 max-sm:flex-col'>
                <InputGroup className='input-lg sm:w-72'>
                  <InputGroupAddon align='inline-start' className='pl-2.5'>
                    <IconPlaceholder
                      lucide='MailIcon'
                      tabler='IconMail'
                      hugeicons='MailIcon'
                      phosphor='EnvelopeIcon'
                      remixicon='RiMailLine'
                      className='size-4'
                    />
                    <span className='sr-only'>Email</span>
                  </InputGroupAddon>
                  <InputGroupInput
                    id='email'
                    type='email'
                    placeholder='Enter your email address'
                    className='input-lg'
                    required
                  />
                </InputGroup>
                <Button size='lg'>
                  Join Waitlist
                  <IconPlaceholder
                    lucide='ArrowRightIcon'
                    tabler='IconArrowRight'
                    hugeicons='ArrowRight02Icon'
                    phosphor='ArrowRightIcon'
                    remixicon='RiArrowRightLine'
                  />
                </Button>
              </div>
              <p className='text-muted-foreground text-sm'>No spam - just one email when your invite is ready.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className='relative sm:px-6 lg:px-8'>
        <div className='pointer-events-none absolute inset-0'>
          <svg className='text-border absolute inset-0 h-full w-full' viewBox='0 0 1440 120' preserveAspectRatio='none'>
            <defs>
              <pattern id='waitlist-04-tilt-lines' width='18' height='18' patternUnits='userSpaceOnUse'>
                <line x1='0' y1='0' x2='18' y2='18' stroke='currentColor' strokeOpacity='1' strokeWidth='1' />
              </pattern>
            </defs>

            <rect x='0' y='0' width='1440' height='120' fill='url(#waitlist-04-tilt-lines)' />
          </svg>
        </div>
        <div className='bg-muted relative z-1 mx-auto flex max-w-7xl items-center justify-between gap-3 border-x py-4 max-md:flex-col max-sm:px-4 sm:py-6 md:gap-6 md:px-6 md:py-6.25 lg:px-7'>
          <div className='flex items-center gap-2'>
            <div className='flex -space-x-3'>
              {avatars.map((avatar, i) => (
                <Tooltip key={i}>
                  <TooltipTrigger
                    render={
                      <Avatar className='ring-background ring-2 transition-all duration-300 ease-in-out hover:z-1 hover:-translate-y-1 hover:shadow-md' />
                    }
                  >
                    <AvatarImage src={avatar.src} alt={avatar.name} />
                    <AvatarFallback className='text-xs'>{avatar.fallback}</AvatarFallback>
                  </TooltipTrigger>
                  <TooltipContent>{avatar.name}</TooltipContent>
                </Tooltip>
              ))}
            </div>
            <p className='text-muted-foreground max-w-55 text-sm'>
              Over <span className='text-foreground font-medium'>25,125</span> people joined us and you can be next to
            </p>
          </div>

          <div className='flex items-center gap-4'>
            <p className='text-base'>Follow us on</p>
            <div className='text-muted-foreground *:hover:text-foreground flex items-center gap-4 *:transition-colors *:duration-300'>
              <a href='#'>
                <TwitchIcon className='size-5' />
              </a>
              <a href='#'>
                <FacebookIcon className='size-5' />
              </a>
              <a href='#'>
                <InstagramIcon className='size-5' />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </section>
  )
}

export default Waitlist
