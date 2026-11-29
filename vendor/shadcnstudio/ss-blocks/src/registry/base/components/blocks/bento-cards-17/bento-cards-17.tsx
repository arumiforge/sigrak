'use client'

// no imports needed

import { cn } from '@/lib/utils'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import StepOrbit from '@/components/shadcn-studio/illustrations/orbit/step-orbit'
import Logo from '@/assets/svg/logo'

const leftRingLogos: [string, string, string, string, string, string, string, string] = [
  'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-88.png',
  'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-89.png',
  'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-90.png',
  'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-91.png',
  'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-92.png',
  'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-93.png',
  'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-98.png',
  'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-99.png'
]

const rightRingLogos: [string, string, string, string, string, string, string, string] = [
  'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-93.png',
  'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-98.png',
  'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-99.png',
  'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-88.png',
  'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-89.png',
  'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-90.png',
  'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-91.png',
  'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-92.png'
]

const OrbitIllustration = () => {
  return (
    <div className='relative h-56 w-86 overflow-hidden'>
      <svg
        width='143'
        height='100'
        viewBox='0 0 143 100'
        fill='none'
        xmlns='http://www.w3.org/2000/svg'
        className='absolute top-0 left-1/2 -translate-x-1/2'
      >
        <path
          d='M0.5 42.9458V0.5H142.5V42.9458L71.1411 99.2143L0.5 42.9458Z'
          fill='var(--secondary)'
          fillOpacity='0.2'
          stroke='var(--border)'
        />
      </svg>
      <div className='bg-border absolute top-25 left-1/2 h-30 w-px -translate-x-1/2' />

      <div className='absolute top-15 left-1/2 grid size-20 -translate-x-1/2 place-content-center rounded-md border bg-black shadow-xl dark:bg-white'>
        <Logo className='size-15.5 text-white dark:text-black' />
      </div>

      <StepOrbit
        trigger='orbit'
        className='absolute -top-50 left-1/2 -translate-x-1/2'
        orbitData={[
          { ringSize: 280, duration: 22, offsetX: -200, logos: leftRingLogos },
          { ringSize: 280, duration: 22, offsetX: 200, reverse: true, delay: 1.5, logos: rightRingLogos }
        ]}
      />

      <div className='from-card pointer-events-none absolute inset-x-0 top-0 h-5 bg-linear-to-b to-transparent' />
      <div className='from-card pointer-events-none absolute inset-y-0 right-0 w-3 bg-linear-to-l to-transparent' />
      <div className='from-card pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-linear-to-t to-transparent' />
      <div className='from-card pointer-events-none absolute inset-y-0 left-0 w-3 bg-linear-to-r to-transparent' />
    </div>
  )
}

export type BentoCardProps = {
  title: string
  description: string
  illustrationPosition?: 'top' | 'bottom'
  className?: string
}

const BentoCard = ({ title, description, illustrationPosition = 'top', className }: BentoCardProps) => {
  const illustrationSlot = (
    <div aria-hidden='true' className='flex min-h-0 flex-1 items-center justify-center overflow-hidden'>
      <OrbitIllustration />
    </div>
  )

  return (
    <Card className={cn('size-full min-h-0 overflow-hidden', className)}>
      <CardContent className='flex h-full min-h-0 flex-col gap-6'>
        {illustrationPosition === 'top' && illustrationSlot}
        <div className='flex shrink-0 flex-col gap-2'>
          <CardTitle className='text-lg font-semibold'>{title}</CardTitle>
          <CardDescription className='text-sm'>{description}</CardDescription>
        </div>
        {illustrationPosition === 'bottom' && illustrationSlot}
      </CardContent>
    </Card>
  )
}

export default BentoCard
