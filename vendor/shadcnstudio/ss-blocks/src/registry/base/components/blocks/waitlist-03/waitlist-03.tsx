import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'

import Logo from '@/components/shadcn-studio/logo'
import { MotionPreset } from '@/components/ui/motion-preset'

type NavigationItem = {
  title: string
  href: string
}[]

const Waitlist = ({ navigationData }: { navigationData: NavigationItem }) => {
  return (
    <>
      <header className='bg-background sticky top-0 z-50'>
        <div className='mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6'>
          <a href='#'>
            <Logo className='gap-3' />
          </a>

          <div className='text-muted-foreground flex items-center gap-6 font-medium max-md:hidden'>
            {navigationData.map((item, index) => (
              <a key={index} href={item.href} className='hover:text-primary'>
                {item.title}
              </a>
            ))}
          </div>

          <div className='flex items-center gap-4'>
            <Button className='max-md:hidden' size='lg' render={<a href='#' />} nativeButton={false}>
              Early access
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger
                className='md:hidden'
                render={
                  <Button variant='secondary' size='icon'>
                    <IconPlaceholder
                      lucide='MenuIcon'
                      tabler='IconMenu2'
                      hugeicons='Menu01Icon'
                      phosphor='ListIcon'
                      remixicon='RiMenuLine'
                    />
                    <span className='sr-only'>Menu</span>
                  </Button>
                }
              ></DropdownMenuTrigger>
              <DropdownMenuContent align='end' className='w-56'>
                <DropdownMenuGroup>
                  {navigationData.map((item, index) => (
                    <DropdownMenuItem key={index}>
                      <a href={item.href}>{item.title}</a>
                    </DropdownMenuItem>
                  ))}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className='not-data-[variant=destructive]:focus:**:text-primary-foreground bg-transparent!'>
                    <Button className='grow' render={<a href='#' />}>
                      Early access
                    </Button>
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>
      <div className='relative flex min-h-screen flex-col overflow-hidden'>
        <img
          src='https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/waitlist/image-13.png'
          alt='background-image'
          className='absolute inset-0 -z-10 h-full w-full object-cover'
        />

        <MotionPreset
          component='img'
          fade
          blur
          slide={{ direction: 'down' }}
          transition={{ duration: 0.5 }}
          motionProps={{
            src: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/waitlist/image-01.png',
            alt: 'Mobile Phone'
          }}
          className='absolute bottom-0 left-1/2 -translate-x-1/2 max-sm:max-w-xs dark:hidden'
        />

        <MotionPreset
          component='img'
          fade
          blur
          slide={{ direction: 'down' }}
          transition={{ duration: 0.5 }}
          motionProps={{
            src: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/waitlist/image-01-dark.png',
            alt: 'Mobile Phone'
          }}
          className='absolute bottom-0 left-1/2 hidden -translate-x-1/2 max-sm:max-w-xs dark:block'
        />

        <MotionPreset
          component='img'
          fade
          blur
          slide={{ direction: 'right' }}
          delay={1}
          transition={{ duration: 0.5 }}
          motionProps={{
            src: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/waitlist/image-15.png',
            alt: 'Connected accounts panel showing linked personal and business finance accounts'
          }}
          className='absolute top-[25%] -right-[0.5%] -rotate-12 max-xl:hidden dark:hidden'
        />
        <MotionPreset
          component='img'
          fade
          blur
          slide={{ direction: 'right' }}
          delay={1}
          transition={{ duration: 0.5 }}
          motionProps={{
            src: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/waitlist/image-15-dark.png',
            alt: 'Connected accounts panel showing linked personal and business finance accounts'
          }}
          className='absolute top-[25%] -right-[0.5%] hidden -rotate-12 dark:xl:block'
        />
        <MotionPreset
          component='img'
          fade
          blur
          slide
          delay={1}
          transition={{ duration: 0.5 }}
          motionProps={{
            src: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/waitlist/image-16.png',
            alt: 'Transaction history panel displaying credit card charges and bank account activity'
          }}
          className='absolute top-[25%] -left-[0.5%] rotate-12 max-xl:hidden dark:hidden'
        />
        <MotionPreset
          component='img'
          fade
          blur
          slide
          delay={1}
          transition={{ duration: 0.5 }}
          motionProps={{
            src: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/waitlist/image-16-dark.png',
            alt: 'Transaction history panel displaying credit card charges and bank account activity'
          }}
          className='absolute top-[25%] -left-[0.5%] hidden rotate-12 dark:xl:block'
        />
        <MotionPreset
          component='img'
          fade
          blur
          slide
          delay={0.5}
          transition={{ duration: 0.5 }}
          motionProps={{
            src: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/waitlist/image-14.png',
            alt: 'Savings goals tracker displaying progress toward financial targets and purchases'
          }}
          className='absolute -bottom-[2.5%] left-0 rotate-12 max-xl:hidden dark:hidden'
        />
        <MotionPreset
          component='img'
          fade
          blur
          slide
          delay={0.5}
          transition={{ duration: 0.5 }}
          motionProps={{
            src: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/waitlist/image-14-dark.png',
            alt: 'Savings goals tracker displaying progress toward financial targets and purchases'
          }}
          className='absolute -bottom-[2.5%] left-0 hidden rotate-12 dark:xl:block'
        />
        <MotionPreset
          component='img'
          fade
          blur
          slide={{ direction: 'right' }}
          delay={0.5}
          transition={{ duration: 0.5 }}
          motionProps={{
            src: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/waitlist/image-17.png',
            alt: 'Financial insights and smart notification panel with savings recommendations and goal updates'
          }}
          className='absolute right-0 -bottom-[2.5%] -rotate-12 max-xl:hidden dark:hidden'
        />
        <MotionPreset
          component='img'
          fade
          blur
          slide={{ direction: 'right' }}
          delay={0.5}
          transition={{ duration: 0.5 }}
          motionProps={{
            src: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/waitlist/image-17-dark.png',
            alt: 'Financial insights and smart notification panel with savings recommendations and goal updates'
          }}
          className='absolute right-0 -bottom-[2.5%] hidden -rotate-12 dark:xl:block'
        />
        <section className='h-full overflow-hidden py-12 md:py-16 lg:py-20 xl:py-24'>
          <div className='mx-auto max-w-7xl px-4'>
            <div className='mx-auto flex max-w-2xl flex-col items-center justify-center gap-6'>
              <div className='text-center text-2xl md:text-3xl lg:text-5xl'>
                <h1 className='font-semibold'>Join us and Get our</h1>
                <span className='relative font-semibold'>
                  Finance app&apos;s{' '}
                  <svg
                    width='400'
                    height='16'
                    viewBox='0 0 223 16'
                    fill='none'
                    xmlns='http://www.w3.org/2000/svg'
                    className='absolute inset-x-0 -bottom-1 w-full translate-y-1/2 max-sm:hidden'
                  >
                    <path
                      d='M1.11716 10.428C39.7835 4.97282 75.9074 2.70494 114.894 1.98894C143.706 1.45983 175.684 0.313587 204.212 3.31596C209.925 3.60546 215.144 4.59884 221.535 5.74551'
                      stroke='url(#paint0_linear_10365_68643)'
                      strokeWidth='3'
                      strokeLinecap='round'
                    />
                    <defs>
                      <linearGradient
                        id='paint0_linear_10365_68643'
                        x1='18.8541'
                        y1='3.72033'
                        x2='42.6487'
                        y2='66.6308'
                        gradientUnits='userSpaceOnUse'
                      >
                        <stop stopColor='var(--primary)' />
                        <stop offset='1' stopColor='var(--primary)' />
                      </linearGradient>
                    </defs>
                  </svg>
                </span>{' '}
                <span className='font-semibold'>access first</span>
              </div>
              <p className='text-muted-foreground text-center text-xl'>
                Be among the first to experience smarter financial tracking, real-time insights, and better control over
                your money.
              </p>
              <div className='flex items-center justify-center gap-2.5'>
                <InputGroup className='input-lg bg-background'>
                  <InputGroupAddon align='inline-start' className='pl-2.5'>
                    <span className='sr-only'>Email</span>
                  </InputGroupAddon>
                  <InputGroupInput id='email' type='email' placeholder='Enter your email' required />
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
            </div>
          </div>
        </section>
      </div>
    </>
  )
}

export default Waitlist
