'use client'

import { cn } from '@/registry/base/lib/utils'
import { Card, CardContent, CardDescription, CardTitle } from '@/registry/base/ui/card'
import LogoOrbit from '@/registry/base/components/illustrations/orbit/logo-orbit'
import Logo from '@/assets/svg/logo'

const orbitLogos = [
  'https://cdn.shadcnstudio.com/ss-assets/brand-logo/copilot-icon.png',
  'https://cdn.shadcnstudio.com/ss-assets/brand-logo/framer-icon.png',
  'https://cdn.shadcnstudio.com/ss-assets/brand-logo/nextjs-logo.png',
  'https://cdn.shadcnstudio.com/ss-assets/brand-logo/github-icon.png',
  'https://cdn.shadcnstudio.com/ss-assets/brand-logo/mcp-icon.png',
  'https://cdn.shadcnstudio.com/ss-assets/brand-logo/grok-icon.png'
]

const Orbit06Illustration = () => {
  return (
    <LogoOrbit
      trigger='orbit'
      className='relative'
      orbitData={[
        {
          ringSize: 180,
          logos: orbitLogos,
          logoSize: 40
        }
      ]}
    >
      <Logo className='z-1 size-12' />
    </LogoOrbit>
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
      <Orbit06Illustration />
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
