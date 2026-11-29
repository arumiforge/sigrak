'use client'

// React Imports
import type { PointerEvent, ReactNode } from 'react'

// Third-party Imports
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from 'motion/react'

// Component Imports
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

import Logo from '@/components/shadcn-studio/logo'
import LoginForm from '@/components/shadcn-studio/blocks/login-page-09/login-form'

const avatars = [74, 79, 85]

const reviewers = [82, 88, 93]

const providers = [
  {
    name: 'Google',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/google-icon.png?width=64&format=auto'
  },
  {
    name: 'GitHub',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/github-icon.png?width=64&format=auto'
  },
  {
    name: 'Microsoft',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/microsoft-icon.png?width=64&format=auto'
  }
]

const companies = [
  {
    name: 'Instagram',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/instagram-icon.png?width=64&format=auto'
  },
  {
    name: 'Reddit',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/reddit-icon.png?width=64&format=auto'
  },
  {
    name: 'Webflow',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/webflow-icon-circle.png?width=64&format=auto'
  }
]

const FloatingCard = ({ className, delay, children }: { className: string; delay: number; children: ReactNode }) => (
  <div aria-hidden className={className}>
    <motion.div
      initial={{ transform: 'translateY(-8px)' }}
      animate={{ transform: ['translateY(-8px)', 'translateY(8px)', 'translateY(-8px)'] }}
      transition={{ duration: 7, delay, repeat: Infinity, ease: 'easeInOut' }}
      className='bg-card text-card-foreground ring-foreground/5 dark:ring-foreground/10 flex items-center gap-2 rounded-xl p-2 pr-3 whitespace-nowrap antialiased shadow-lg ring-1 xl:gap-3 xl:rounded-2xl xl:p-3 xl:pr-5'
    >
      {children}
    </motion.div>
  </div>
)

const Login = () => {
  const prefersReducedMotion = useReducedMotion()

  const spotX = useMotionValue(0)
  const spotY = useMotionValue(0)
  const glow = useSpring(0, { stiffness: 120, damping: 24 })

  const dotsMask = useMotionTemplate`radial-gradient(240px circle at ${spotX}px ${spotY}px, black, transparent)`

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || event.pointerType !== 'mouse') return

    const { left, top } = event.currentTarget.getBoundingClientRect()

    spotX.set(event.clientX - left)
    spotY.set(event.clientY - top)
    glow.set(1)
  }

  const handlePointerLeave = () => {
    glow.set(0)
  }

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className='relative isolate flex min-h-screen flex-col overflow-hidden px-4 py-8 sm:px-6 lg:px-12'
    >
      {/* Decorative background */}
      <div aria-hidden className='pointer-events-none absolute inset-0 -z-1'>
        <div className='absolute inset-0 bg-linear-to-b from-sky-950/60 via-transparent to-emerald-950/60 opacity-0 dark:opacity-100' />
        <div className='absolute -top-40 left-1/2 h-120 w-3/4 -translate-x-1/2 rounded-full bg-sky-300/60 blur-3xl dark:bg-sky-500/40' />
        <div className='absolute -bottom-40 -left-32 size-150 rounded-full bg-emerald-300/60 blur-3xl dark:bg-emerald-500/35' />
        <div className='absolute -right-32 -bottom-48 size-160 rounded-full bg-lime-300/60 blur-3xl dark:bg-lime-500/25' />
        <div className='absolute inset-0 bg-[radial-gradient(var(--color-foreground)_1px,transparent_1px)] mask-[radial-gradient(ellipse_at_center,black_30%,transparent_75%)] bg-size-[24px_24px] opacity-10' />
        <motion.div
          className='absolute inset-0'
          style={{ opacity: glow, maskImage: dotsMask, WebkitMaskImage: dotsMask }}
        >
          <div className='absolute inset-0 bg-[radial-gradient(circle,var(--color-foreground)_1px,transparent_1.7px)] bg-size-[24px_24px] opacity-40' />
        </motion.div>
      </div>

      {/* Top bar */}
      <div className='relative z-1 flex flex-col items-center gap-3 text-center sm:flex-row sm:justify-between sm:text-left'>
        <a href='#'>
          <Logo />
        </a>
        <p className='text-muted-foreground text-sm'>
          New to Shadcn Studio?{' '}
          <a href='#' className='text-foreground font-semibold hover:underline'>
            Create an account
          </a>
        </p>
      </div>

      <div className='relative mx-auto flex w-full max-w-7xl flex-1 flex-col items-center justify-center gap-8 py-10'>
        {/* Heading */}
        <h1 className='relative z-1 text-center text-4xl font-bold tracking-tighter text-balance sm:text-5xl lg:text-6xl'>
          Good to see you{' '}
          <span className='relative inline-block'>
            again
            <motion.svg
              aria-hidden
              viewBox='0 0 200 14'
              preserveAspectRatio='none'
              className='absolute -bottom-3 left-0 h-3 w-full'
              fill='none'
              initial={{ clipPath: 'inset(0 100% 0 0)' }}
              animate={{ clipPath: 'inset(0 0% 0 0)' }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
            >
              <path
                d='M3 9 C 45 3, 95 3, 140 6 S 185 9, 197 4'
                className='stroke-emerald-600 dark:stroke-emerald-400'
                strokeWidth='4'
                strokeLinecap='round'
                vectorEffect='non-scaling-stroke'
              />
            </motion.svg>
          </span>
        </h1>

        {/* Form card */}
        <div className='relative w-full max-w-md xl:static xl:contents'>
          <Card className='relative z-1 w-full max-w-md gap-6 py-6 shadow-xl'>
            <CardHeader className='justify-center gap-6 px-6 text-center'>
              <a href='#' className='mx-auto'>
                <Logo className='justify-center gap-3' />
              </a>

              <div>
                <CardTitle className='mb-2 text-2xl font-semibold'>Sign in to your account</CardTitle>
                <CardDescription className='text-base'>Welcome back! Enter your details to continue.</CardDescription>
              </div>
            </CardHeader>

            <CardContent className='gap-0 px-6'>
              {/* Social Login */}
              <div className='mb-6 grid grid-cols-2 gap-3'>
                <Button
                  variant='outline'
                  nativeButton={false}
                  render={
                    <a href='#'>
                      <img
                        src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/google-icon.png'
                        alt=''
                        aria-hidden
                        className='size-4'
                      />
                      Google
                    </a>
                  }
                />
                <Button
                  variant='outline'
                  nativeButton={false}
                  render={
                    <a href='#'>
                      <img
                        src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/github-icon.png'
                        alt=''
                        aria-hidden
                        className='size-4 dark:invert'
                      />
                      GitHub
                    </a>
                  }
                />
              </div>

              <div className='mb-6 flex items-center gap-3'>
                <Separator className='flex-1' />
                <span className='text-muted-foreground shrink-0 text-xs'>Or continue with</span>
                <Separator className='flex-1' />
              </div>

              <LoginForm />

              <p className='text-muted-foreground mt-6 text-center text-sm'>
                Don&apos;t have an account?{' '}
                <a href='#' className='text-foreground font-semibold hover:underline'>
                  Sign up
                </a>
              </p>
            </CardContent>
          </Card>

          {/* Floating accents */}
          <FloatingCard
            delay={0}
            className='hidden lg:absolute lg:top-10 lg:right-full lg:z-2 lg:mr-8 lg:block lg:w-max xl:top-[24%] xl:right-auto xl:left-[5%] xl:z-0 xl:mr-0'
          >
            <span className='flex shrink-0 -space-x-2'>
              {providers.map(provider => (
                <span
                  key={provider.name}
                  className='bg-card border-card flex size-6 items-center justify-center rounded-full border-2 p-1 xl:size-8'
                >
                  <img
                    src={provider.logo}
                    alt=''
                    aria-hidden
                    width={32}
                    height={32}
                    loading='lazy'
                    className='size-full object-contain dark:[[src*=github]]:invert'
                  />
                </span>
              ))}
            </span>
            <span>
              <span className='block text-xs font-semibold lg:text-sm'>Secure sign-in</span>
              <span className='text-muted-foreground block text-xs max-xl:hidden'>256-bit encryption</span>
            </span>
          </FloatingCard>
          <FloatingCard
            delay={0.8}
            className='hidden lg:absolute lg:top-28 lg:left-full lg:z-2 lg:ml-8 lg:block lg:w-max xl:top-[30%] xl:right-[4%] xl:left-auto xl:z-0 xl:ml-0'
          >
            <span className='flex shrink-0 -space-x-2'>
              {reviewers.map(id => (
                <img
                  key={id}
                  src={`https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-${id}.png`}
                  alt=''
                  aria-hidden
                  width={32}
                  height={32}
                  loading='lazy'
                  className='border-card size-6 rounded-full border-2 object-cover xl:size-8'
                />
              ))}
            </span>
            <span>
              <span className='block text-xs font-semibold lg:text-sm'>4.8 rating</span>
              <span className='text-muted-foreground block text-xs max-xl:hidden'>From 2,400+ reviews</span>
            </span>
          </FloatingCard>
          <FloatingCard
            delay={1.6}
            className='hidden lg:absolute lg:right-full lg:bottom-28 lg:z-2 lg:mr-8 lg:block lg:w-max xl:right-auto xl:bottom-[18%] xl:left-[8%] xl:z-0 xl:mr-0'
          >
            <span className='flex shrink-0 -space-x-2'>
              {companies.map(company => (
                <img
                  key={company.name}
                  src={company.logo}
                  alt=''
                  aria-hidden
                  width={32}
                  height={32}
                  loading='lazy'
                  className='border-card bg-card size-6 rounded-full border-2 object-cover xl:size-8'
                />
              ))}
            </span>
            <span>
              <span className='block text-xs font-semibold lg:text-sm'>500+ companies</span>
              <span className='text-muted-foreground block text-xs max-xl:hidden'>Trust us every day</span>
            </span>
          </FloatingCard>
          <FloatingCard
            delay={2.4}
            className='hidden lg:absolute lg:bottom-10 lg:left-full lg:z-2 lg:ml-8 lg:block lg:w-max xl:right-[6%] xl:bottom-[24%] xl:left-auto xl:z-0 xl:ml-0'
          >
            <span className='flex shrink-0 -space-x-2'>
              {avatars.map(id => (
                <img
                  key={id}
                  src={`https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-${id}.png`}
                  alt=''
                  aria-hidden
                  width={32}
                  height={32}
                  loading='lazy'
                  className='border-card size-6 rounded-full border-2 object-cover xl:size-8'
                />
              ))}
            </span>
            <span>
              <span className='block text-xs font-semibold lg:text-sm'>12k+ members</span>
              <span className='text-muted-foreground block text-xs max-xl:hidden'>Trusted worldwide</span>
            </span>
          </FloatingCard>
        </div>
      </div>
    </div>
  )
}

export default Login
