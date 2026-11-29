'use client'

import { useRef, type CSSProperties, type PointerEvent } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

import Logo from '@/components/shadcn-studio/logo'

const VerifyEmail = () => {
  const rootRef = useRef<HTMLDivElement>(null)

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const root = rootRef.current

    if (!root) return

    const rect = root.getBoundingClientRect()

    root.style.setProperty('--spot-x', `${event.clientX - rect.left}px`)
    root.style.setProperty('--spot-y', `${event.clientY - rect.top}px`)
  }

  const offScreen = { '--spot-x': '-100vw', '--spot-y': '-100vh' } as CSSProperties

  return (
    <div
      ref={rootRef}
      onPointerMove={handlePointerMove}
      style={offScreen}
      className='group/backdrop bg-background relative isolate flex h-screen flex-col overflow-hidden'
    >
      {/* Blurred background */}
      <div aria-hidden className='pointer-events-none absolute inset-0 -z-30 scale-105'>
        <img
          src='https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/auth/image-2.png'
          alt='Shadcn Studio verify email page background'
          fetchPriority='high'
          className='size-full object-cover opacity-90 blur-[7px] saturate-[0.3] dark:hidden'
        />
        <img
          src='https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/auth/image-2-dark.png'
          alt='Shadcn Studio verify email page background'
          fetchPriority='high'
          className='hidden size-full object-cover opacity-90 blur-[7px] saturate-[0.3] dark:block'
        />
      </div>
      <div aria-hidden className='bg-muted/75 dark:bg-background/80 pointer-events-none absolute inset-0 -z-20' />
      {/* Cursor spotlight reveal */}
      <div
        aria-hidden
        className='pointer-events-none absolute inset-0 -z-10 scale-105 opacity-0 transition-opacity duration-500 group-hover/backdrop:opacity-100 motion-reduce:hidden'
        style={{
          maskImage: 'radial-gradient(circle 300px at var(--spot-x) var(--spot-y), black 0%, transparent 70%)',
          WebkitMaskImage: 'radial-gradient(circle 300px at var(--spot-x) var(--spot-y), black 0%, transparent 70%)'
        }}
      >
        <img
          src='https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/auth/image-2.png'
          alt='Shadcn Studio verify email page background'
          loading='lazy'
          className='size-full object-cover dark:hidden'
        />
        <img
          src='https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/auth/image-2-dark.png'
          alt='Shadcn Studio verify email page background'
          loading='lazy'
          className='hidden size-full object-cover dark:block'
        />
      </div>

      <div className='relative z-10 flex items-center gap-2.5 px-6 py-4 sm:px-8'>
        <a href='#'>
          <Logo className='gap-3' />
        </a>
      </div>

      <div className='relative z-10 flex flex-1 items-center justify-center px-4 pt-2 pb-14 sm:px-6'>
        <Card className='bg-card/95 supports-backdrop-filter:bg-card/85 dark:bg-popover/95 dark:supports-backdrop-filter:bg-popover/85 w-full max-w-md gap-0 p-6 shadow-2xl backdrop-blur-2xl sm:p-8'>
          <div className='flex flex-col gap-6'>
            <div className='bg-muted flex size-12 items-center justify-center rounded-full'>
              <IconPlaceholder
                lucide='MailIcon'
                tabler='IconMail'
                hugeicons='MailIcon'
                phosphor='EnvelopeIcon'
                remixicon='RiMailLine'
                className='size-5'
              />
            </div>

            <div className='flex flex-col gap-2'>
              <h1 className='text-2xl font-semibold tracking-tight'>Check your email</h1>
              <p className='text-muted-foreground text-sm text-pretty'>
                We sent a verification link to your inbox. Open it to finish setting up your account.
              </p>
            </div>

            <div className='flex flex-col gap-3'>
              <Button className='w-full' type='button'>
                Resend email
              </Button>

              <Button
                variant='outline'
                className='w-full'
                nativeButton={false}
                render={<a href='#'>Back to sign in</a>}
              />
            </div>

            <p className='text-muted-foreground text-center text-sm'>
              Wrong address?{' '}
              <a href='#' className='text-foreground hover:underline'>
                Sign up again
              </a>
            </p>
          </div>
        </Card>
      </div>
    </div>
  )
}

export default VerifyEmail
