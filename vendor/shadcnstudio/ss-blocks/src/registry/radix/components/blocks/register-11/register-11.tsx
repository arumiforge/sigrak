// Third-party Imports
import { BadgeCheckIcon, QuoteIcon, StarIcon } from 'lucide-react'

// Component Imports
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'

import Logo from '@/components/shadcn-studio/logo'
import RegisterForm from '@/components/shadcn-studio/blocks/register-11/register-form'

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

const gridNodes = [
  'top-0 left-0',
  'top-0 left-full',
  'top-full left-0',
  'top-full left-full',
  'top-0 left-1/2 max-lg:hidden',
  'top-full left-1/2 max-lg:hidden'
]

const Rating = ({ className }: { className?: string }) => (
  <div className={cn('flex items-center gap-1.5', className)} role='img' aria-label='Rated 5.0 out of 5'>
    <div className='flex gap-0.5'>
      {Array.from({ length: 5 }, (_, index) => (
        <StarIcon
          key={index}
          aria-hidden
          className='size-3.5 fill-amber-600 stroke-amber-600 dark:fill-amber-400 dark:stroke-amber-400'
        />
      ))}
    </div>
    <span className='text-sm font-semibold'>5.0</span>
  </div>
)

const Register = () => {
  return (
    <div className='bg-muted relative isolate overflow-hidden'>
      <div
        aria-hidden
        className='pointer-events-none absolute inset-0 -z-1 bg-[radial-gradient(color-mix(in_oklab,var(--foreground)_22%,transparent)_1px,transparent_1px)] bg-size-[16px_16px]'
      />

      <main className='flex min-h-dvh items-center justify-center px-4 py-12 sm:px-12'>
        <div className='relative w-full max-w-lg lg:max-w-5xl'>
          <div aria-hidden className='pointer-events-none absolute inset-0 z-1'>
            <span className='bg-foreground/15 absolute top-0 left-1/2 h-px w-screen -translate-x-1/2' />
            <span className='bg-foreground/15 absolute bottom-0 left-1/2 h-px w-screen -translate-x-1/2' />
            <span className='bg-foreground/15 absolute -top-[100vh] left-0 h-[200vh] w-px' />
            <span className='bg-foreground/15 absolute -top-[100vh] right-0 h-[200vh] w-px' />
            <span className='bg-foreground/15 absolute -top-[100vh] left-1/2 h-[200vh] w-px max-lg:hidden' />
            {gridNodes.map(position => (
              <span
                key={position}
                className={cn(
                  'bg-background border-foreground/30 absolute flex size-4 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border shadow-xs',
                  position
                )}
              >
                <span className='bg-foreground/70 size-1.5 rounded-full' />
              </span>
            ))}
          </div>

          <div className='bg-card grid shadow-lg lg:grid-cols-2'>
            <div className='flex flex-col justify-center gap-6 p-6 sm:p-10'>
              <a href='#' className='mx-auto w-fit'>
                <Logo />
              </a>

              <div className='space-y-2 text-center'>
                <h1 className='text-2xl font-semibold tracking-tight'>Create your account</h1>
                <p className='text-muted-foreground'>Join thousands of teams building with Shadcn Studio.</p>
              </div>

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

              <RegisterForm />

              <p className='text-muted-foreground text-center text-sm'>
                Already have an account?{' '}
                <a href='#' className='text-foreground font-semibold hover:underline'>
                  Sign in
                </a>
              </p>
            </div>

            <div className='flex flex-col justify-center gap-6 p-6 max-lg:border-t sm:p-10'>
              <figure className='relative flex flex-col gap-5 rounded-xl border p-6 shadow-xs'>
                <span className='bg-primary text-primary-foreground absolute -top-3.5 left-6 flex size-7 items-center justify-center rounded-md'>
                  <QuoteIcon aria-hidden className='size-3.5 fill-current' />
                </span>
                <blockquote className='text-base/relaxed font-medium text-pretty'>
                  &ldquo;Shadcn Studio cut our UI build time in half. The blocks drop straight into our codebase and
                  look polished from day one.&rdquo;
                </blockquote>
                <figcaption className='flex items-center gap-3 border-t pt-5'>
                  <Avatar className='size-10'>
                    <AvatarImage
                      src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-74.png'
                      alt='Hallie Richards'
                    />
                    <AvatarFallback>HR</AvatarFallback>
                  </Avatar>
                  <div className='flex-1'>
                    <p className='flex items-center gap-1 text-sm font-semibold'>
                      Hallie Richards
                      <BadgeCheckIcon
                        aria-label='Verified customer'
                        className='size-4 text-sky-600 dark:text-sky-400'
                      />
                    </p>
                    <p className='text-muted-foreground text-xs'>Head of Design, Acme Inc.</p>
                  </div>
                  <Rating className='max-sm:hidden' />
                </figcaption>
              </figure>

              <div className='flex flex-col gap-6'>
                <div className='flex items-center gap-4'>
                  <span className='to-border h-px flex-1 bg-linear-to-r from-transparent' />
                  <p className='text-muted-foreground shrink-0 text-xs font-medium tracking-wider uppercase'>
                    Shipping with teams at
                  </p>
                  <span className='to-border h-px flex-1 bg-linear-to-l from-transparent' />
                </div>
                <ul className='grid grid-cols-2 items-center gap-x-6 gap-y-5 sm:grid-cols-4'>
                  {logos.map(({ src, alt }) => (
                    <li key={alt} className='flex justify-center'>
                      <img
                        src={src}
                        alt={alt}
                        loading='lazy'
                        className='h-5 w-auto object-contain opacity-60 dark:invert'
                      />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default Register
