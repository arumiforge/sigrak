'use client'

// React Imports
import type { ReactNode } from 'react'

// Third-party Imports
import { motion } from 'motion/react'

// Component Imports
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card'

type OrbitItem = {
  key: string
  icon: ReactNode
  at: string
  delay: string
  duration: string
}

type NotFoundViewProps = {
  orbit: OrbitItem[]
  icons: {
    home: ReactNode
    back: ReactNode
    metrics: ReactNode
    people: ReactNode
    accounts: ReactNode
    pipeline: ReactNode
  }
}

const destinations = [
  {
    label: 'CRM Overview',
    hint: 'Metrics overview',
    icon: 'metrics'
  },
  {
    label: 'People',
    hint: 'Manage contacts',
    icon: 'people'
  },
  {
    label: 'Companies',
    hint: 'Your accounts',
    icon: 'accounts'
  },
  {
    label: 'Opportunities',
    hint: 'Open pipeline',
    icon: 'pipeline'
  }
] as const

const Error = ({ orbit, icons }: NotFoundViewProps) => {
  return (
    <div className='flex min-h-screen flex-col items-center justify-center gap-10 px-6 py-16'>
      <div className='flex flex-col items-center gap-6'>
        {/* 404 Illustration */}
        <div className='relative'>
          <div
            aria-hidden
            className='bg-muted absolute top-1/2 left-1/2 -z-20 size-72 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl sm:size-96'
          />

          <div
            aria-hidden
            className='absolute -inset-x-20 -inset-y-12 -z-10 mask-[radial-gradient(closest-side,black,transparent)] opacity-25'
            style={{
              backgroundImage: 'radial-gradient(currentColor 1.5px, transparent 1.5px)',
              backgroundSize: '18px 18px',
              color: 'var(--muted-foreground)'
            }}
          />

          <p className='from-primary via-primary to-primary/65 bg-linear-to-br bg-clip-text text-[7rem] leading-none font-bold tracking-tighter text-transparent tabular-nums sm:text-[10rem]'>
            404
          </p>

          {orbit.map(item => (
            <motion.span
              key={item.key}
              aria-hidden
              animate={{ y: [-6, 6, -6] }}
              transition={{
                duration: parseFloat(item.duration),
                delay: parseFloat(item.delay),
                repeat: Infinity,
                ease: 'easeInOut'
              }}
              className={`bg-card absolute hidden items-center justify-center rounded-xl border p-2.5 shadow-sm sm:flex ${item.at}`}
            >
              {item.icon}
            </motion.span>
          ))}
        </div>

        {/* Message */}
        <div className='flex max-w-md flex-col items-center gap-3 text-center'>
          <h1 className='text-3xl font-semibold tracking-tight sm:text-4xl'>Page not found</h1>

          <p className='text-muted-foreground text-pretty'>
            We couldn&rsquo;t find the page you were looking for. It may have been moved or deleted, or the link may be
            incorrect.
          </p>
        </div>

        {/* Actions */}
        <div className='flex flex-col gap-3 sm:flex-row'>
          <Button asChild>
            <a href='#'>
              {icons.home}
              Back to dashboard
            </a>
          </Button>

          <Button variant='outline' asChild>
            <a href='#'>
              {icons.back}
              Go back
            </a>
          </Button>
        </div>
      </div>

      {/* Static Destinations */}
      <Card className='w-full max-w-3xl gap-4'>
        <CardHeader>
          <CardDescription className='font-medium'>Where would you like to go?</CardDescription>
        </CardHeader>

        <CardContent>
          <div className='grid grid-cols-1 sm:grid-cols-4'>
            {destinations.map((destination, index) => (
              <div key={destination.label} className={`min-w-0 ${index > 0 ? 'sm:border-s' : ''}`}>
                <Button
                  variant='ghost'
                  asChild
                  className='hover:bg-accent dark:hover:bg-accent/70 h-auto w-full justify-start gap-3 overflow-hidden rounded-lg px-3 py-2.5'
                >
                  <a href='#'>
                    <span className='bg-muted flex shrink-0 items-center justify-center rounded-lg p-2'>
                      {icons[destination.icon]}
                    </span>

                    <span className='flex min-w-0 flex-col gap-0.5 text-left'>
                      <span className='truncate text-sm font-medium'>{destination.label}</span>

                      <span className='text-muted-foreground truncate text-xs font-normal'>{destination.hint}</span>
                    </span>
                  </a>
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default Error
