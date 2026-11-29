'use client'

// Component Imports
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

import Logo from '@/components/shadcn-studio/logo'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

const VerifyEmail = () => {
  return (
    <div className='bg-background relative isolate flex min-h-screen flex-col overflow-hidden'>
      {/* Background video */}
      <div aria-hidden className='pointer-events-none absolute inset-0 -z-1'>
        <video
          src='https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/auth/video-1.webm'
          autoPlay
          loop
          muted
          playsInline
          className='size-full object-cover dark:hidden'
        />
        <video
          src='https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/auth/video-1-dark.webm'
          autoPlay
          loop
          muted
          playsInline
          className='hidden size-full object-cover dark:block'
        />
      </div>

      {/* Logo */}
      <a href='#' className='absolute top-6 left-4 z-2 sm:top-8 sm:left-6 lg:left-8'>
        <Logo />
      </a>

      <div className='relative z-1 flex flex-1 items-center justify-center px-4 py-10 sm:px-6'>
        <Card className='border-background/20 bg-background/10 dark:border-foreground/5 relative w-full max-w-md gap-6 overflow-hidden border py-6 shadow-[inset_0_0_20px_0_rgb(255_255_255/0.15),0_20px_50px_-12px_rgb(0_0_0/0.3)] ring-0 backdrop-blur-sm backdrop-saturate-125 dark:shadow-[inset_0_0_20px_0_rgb(255_255_255/0.04),0_24px_60px_-12px_rgb(0_0_0/0.7)]'>
          <div
            aria-hidden
            className='pointer-events-none absolute inset-0 rounded-[inherit] bg-[radial-gradient(ellipse_70%_45%_at_15%_0%,rgb(255_255_255/0.2),transparent_70%)] dark:bg-[radial-gradient(ellipse_70%_45%_at_15%_0%,rgb(255_255_255/0.07),transparent_70%)]'
          />
          <div
            aria-hidden
            className='pointer-events-none absolute inset-0 rounded-[inherit] bg-linear-to-br from-white/90 via-white/10 to-white/60 mask-[linear-gradient(#000,#000),linear-gradient(#000,#000)] mask-exclude [mask-clip:content-box,border-box] p-px dark:from-white/55 dark:via-white/5 dark:to-white/30'
          />
          <CardHeader className='relative justify-center gap-2 px-6 text-center'>
            <div className='border-foreground/10 bg-background/40 dark:border-foreground/15 dark:bg-foreground/10 mx-auto mb-2 flex size-12 items-center justify-center rounded-full border'>
              <IconPlaceholder
                lucide='MailIcon'
                tabler='IconMail'
                hugeicons='MailIcon'
                phosphor='EnvelopeIcon'
                remixicon='RiMailLine'
                className='size-5'
              />
            </div>
            <CardTitle className='text-foreground text-3xl font-bold tracking-tight'>Check your email</CardTitle>
            <CardDescription className='text-muted-foreground text-sm'>
              We sent a verification link to your inbox. Open it to finish setting up your account.
            </CardDescription>
          </CardHeader>

          <CardContent className='relative flex flex-col gap-6 px-6'>
            <div className='flex flex-col gap-3'>
              <Button
                className='w-full dark:bg-neutral-200 dark:text-neutral-900 dark:hover:bg-neutral-300'
                type='button'
              >
                Resend email
              </Button>
              <Button
                variant='outline'
                className='text-foreground border-foreground/10 bg-background/30 hover:bg-background/50 dark:border-foreground/15 dark:hover:bg-foreground/10 w-full dark:bg-transparent'
                asChild
              >
                <a href='#'>Back to sign in</a>
              </Button>
            </div>

            <p className='text-muted-foreground text-center text-sm'>
              Wrong address?{' '}
              <a href='#' className='text-foreground font-semibold hover:underline'>
                Sign up again
              </a>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default VerifyEmail
