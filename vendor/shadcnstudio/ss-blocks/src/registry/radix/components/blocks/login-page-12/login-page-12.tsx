'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'

// Component Imports
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

import Logo from '@/components/shadcn-studio/logo'
import GridSquares from '@/components/shadcn-studio/blocks/login-page-12/grid-squares'
import LoginForm from '@/components/shadcn-studio/blocks/login-page-12/login-form'

// Util Imports
import { cn } from '@/lib/utils'

const logos = [
  { src: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/amazon-logo-bw.png', alt: 'Amazon' },
  { src: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/google-logo-bw.png', alt: 'Google' },
  { src: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/microsoft-logo-bw.png', alt: 'Microsoft' },
  { src: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/hubspot-logo-bw.png', alt: 'HubSpot' },
  { src: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/walmart-logo-bw.png', alt: 'Walmart' },
  { src: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/paypal-logo-bw.png', alt: 'PayPal' },
  { src: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/shopify-logo-bw.png', alt: 'Shopify' },
  { src: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/airbnb-logo-bw.png', alt: 'Airbnb' }
]

const corners = [
  'top-0 left-0 rounded-tl-md border-t-2 border-l-2',
  'top-0 right-0 rounded-tr-md border-t-2 border-r-2',
  'bottom-0 left-0 rounded-bl-md border-b-2 border-l-2',
  'right-0 bottom-0 rounded-br-md border-r-2 border-b-2'
]

type LogoType = { src: string; alt: string }

const SLOT_COUNT = 5
const FADE_DURATION = 600
const SWAP_INTERVAL = 2000

const LogoCloud = ({ logos }: { logos: LogoType[] }) => {
  const slotCount = Math.min(SLOT_COUNT, logos.length)
  const [slots, setSlots] = useState(() => Array.from({ length: slotCount }, (_, index) => index))
  const [hiddenSlot, setHiddenSlot] = useState<number | null>(null)
  const slotsRef = useRef(slots)

  useEffect(() => {
    if (logos.length <= slotCount || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let swapTimeout: ReturnType<typeof setTimeout> | undefined

    const interval = setInterval(() => {
      const slot = Math.floor(Math.random() * slotCount)

      setHiddenSlot(slot)

      swapTimeout = setTimeout(() => {
        const unusedLogos = logos.map((_, index) => index).filter(index => !slotsRef.current.includes(index))
        const nextSlots = [...slotsRef.current]

        nextSlots[slot] = unusedLogos[Math.floor(Math.random() * unusedLogos.length)]
        slotsRef.current = nextSlots

        setSlots(nextSlots)
        setHiddenSlot(null)
      }, FADE_DURATION)
    }, SWAP_INTERVAL)

    return () => {
      clearInterval(interval)
      clearTimeout(swapTimeout)
    }
  }, [logos, slotCount])

  return (
    <div className='@container'>
      <ul className='grid grid-cols-3 items-center gap-y-2 @md:grid-cols-5'>
        {slots.map((logoIndex, slot) => {
          const { src, alt } = logos[logoIndex]

          return (
            <li
              key={slot}
              className={cn(
                'flex h-10 w-full items-center justify-start transition-opacity duration-600 ease-in-out',
                hiddenSlot === slot ? 'opacity-0' : 'opacity-100'
              )}
            >
              <img src={src} alt={alt} className='max-h-6 w-auto max-w-4/5 object-contain opacity-80 dark:invert' />
            </li>
          )
        })}
      </ul>
    </div>
  )
}

const Login = () => {
  return (
    <div className='bg-background grid min-h-dvh overflow-hidden lg:h-dvh lg:grid-cols-[1.15fr_1fr] xl:grid-cols-[1.4fr_1fr] 2xl:grid-cols-[1.8fr_1fr]'>
      <section className='flex min-h-0 flex-col px-4 py-6 sm:px-8 lg:overflow-y-auto lg:px-12'>
        <div className='flex flex-1 items-center justify-center'>
          <div className='relative w-full max-w-md p-4 sm:p-5'>
            {corners.map(position => (
              <span
                key={position}
                aria-hidden
                className={cn('border-foreground pointer-events-none absolute size-7', position)}
              />
            ))}

            <Card className='gap-6 rounded-none py-6 shadow-none'>
              <CardHeader className='px-6'>
                <CardTitle className='text-center text-2xl font-bold tracking-tight'>Continue</CardTitle>
              </CardHeader>

              <CardContent className='flex flex-col gap-6 px-6'>
                <div className='grid grid-cols-2 gap-3'>
                  <Button variant='outline' type='button'>
                    <img
                      src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/google-icon.png'
                      alt=''
                      aria-hidden
                      className='size-4'
                    />
                    Google
                  </Button>
                  <Button variant='outline' type='button'>
                    <img
                      src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/github-icon.png'
                      alt=''
                      aria-hidden
                      className='size-4 dark:invert'
                    />
                    GitHub
                  </Button>
                </div>

                <div className='flex items-center gap-3'>
                  <Separator className='flex-1' />
                  <span className='text-muted-foreground shrink-0 text-xs'>Or continue with</span>
                  <Separator className='flex-1' />
                </div>

                <LoginForm />
              </CardContent>

              <CardFooter className='justify-center px-6'>
                <p className='text-muted-foreground text-center text-sm'>
                  Don&apos;t have an account?{' '}
                  <a href='#' className='text-foreground font-semibold underline underline-offset-4'>
                    Sign up
                  </a>{' '}
                  or{' '}
                  <a href='#' className='text-foreground font-semibold underline underline-offset-4'>
                    learn more
                  </a>
                </p>
              </CardFooter>
            </Card>
          </div>
        </div>
      </section>

      <section className='relative isolate hidden min-h-0 flex-col justify-between gap-8 overflow-hidden border-l px-12 py-6 lg:flex'>
        <GridSquares />
        <div
          aria-hidden
          className='pointer-events-none absolute inset-0 -z-1 bg-[linear-gradient(to_right,color-mix(in_oklab,var(--border)_55%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_oklab,var(--border)_55%,transparent)_1px,transparent_1px)] bg-size-[4rem_4rem] bg-bottom-left'
        />

        <a href='#' className='w-fit'>
          <Logo />
        </a>

        <div className='@container flex flex-1 flex-col justify-center gap-4'>
          <Badge
            variant='ghost'
            className='text-muted-foreground px-0 font-mono text-xs tracking-widest uppercase hover:bg-transparent'
          >
            Account &mdash; Log in
          </Badge>
          <h1 className='text-[clamp(2.25rem,22cqw,7rem)] leading-none font-bold tracking-tighter'>
            Log in to
            <br />
            your
            <br />
            <span className='text-background inline-block tracking-tight [-webkit-text-stroke:3px_var(--foreground)] [paint-order:stroke_fill]'>
              studio.
            </span>
          </h1>
          <p className='text-muted-foreground max-w-md text-lg xl:text-xl'>
            Pick the method that suits you &mdash; passkeys, SSO or a one-time code are all supported.
          </p>
        </div>

        <div className='flex flex-col gap-3 pb-8'>
          <p className='bg-background text-muted-foreground w-fit pr-2 font-mono text-xs font-medium tracking-widest uppercase'>
            Trusted by
          </p>
          <LogoCloud logos={logos} />
        </div>
      </section>
    </div>
  )
}

export default Login
