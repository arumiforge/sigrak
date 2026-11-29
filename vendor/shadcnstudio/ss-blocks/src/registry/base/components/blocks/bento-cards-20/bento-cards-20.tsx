'use client'

import { cn } from '@/lib/utils'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import LogoOrbit from '@/components/shadcn-studio/illustrations/orbit/logo-orbit'
import Logo from '@/assets/svg/logo'

const outerLogos = [
  'https://cdn.shadcnstudio.com/ss-assets/brand-logo/copilot-icon.png',
  'https://cdn.shadcnstudio.com/ss-assets/brand-logo/framer-icon.png',
  'https://cdn.shadcnstudio.com/ss-assets/brand-logo/nextjs-logo.png',
  'https://cdn.shadcnstudio.com/ss-assets/brand-logo/github-icon.png',
  'https://cdn.shadcnstudio.com/ss-assets/brand-logo/mcp-icon.png',
  'https://cdn.shadcnstudio.com/ss-assets/brand-logo/grok-icon.png'
]

const middleLogos = [
  'https://cdn.shadcnstudio.com/ss-assets/brand-logo/copilot-icon.png',
  'https://cdn.shadcnstudio.com/ss-assets/brand-logo/framer-icon.png',
  'https://cdn.shadcnstudio.com/ss-assets/brand-logo/nextjs-logo.png',
  'https://cdn.shadcnstudio.com/ss-assets/brand-logo/github-icon.png'
]

const innerLogos = [
  'https://cdn.shadcnstudio.com/ss-assets/brand-logo/remix-icon.png',
  'https://cdn.shadcnstudio.com/ss-assets/brand-logo/roo-code-icon.png'
]

const Orbit17Illustration = () => {
  return (
    <div className='relative flex max-h-56 items-start justify-center overflow-hidden'>
      <LogoOrbit
        trigger='orbit'
        className='relative'
        orbitData={[
          {
            ringSize: 320,
            duration: 30,
            logos: outerLogos,
            logoSize: 42
          },
          {
            reverse: true,
            ringSize: 220,
            duration: 22,
            logos: middleLogos,
            logoSize: 40
          },
          {
            duration: 18,
            ringSize: 120,
            logoSize: 38,
            logos: innerLogos
          }
        ]}
      >
        <Logo className='z-1 size-12' />
      </LogoOrbit>
      <div className='from-card absolute inset-x-0 bottom-0 h-15 w-full bg-linear-to-t to-transparent' />
      <div className='from-card absolute inset-y-0 left-0 h-full w-8 bg-linear-to-r to-transparent' />
      <div className='from-card absolute inset-y-0 right-0 h-full w-8 bg-linear-to-l to-transparent' />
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
      <Orbit17Illustration />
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
