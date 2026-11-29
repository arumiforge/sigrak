'use client'

import { cn } from '@/registry/base/lib/utils'
import { Card, CardContent, CardDescription, CardTitle } from '@/registry/base/ui/card'
import LogoOrbit from '@/registry/base/components/illustrations/orbit/logo-orbit'
import Logo from '@/assets/svg/logo'

const outerLogos = [
  'https://cdn.shadcnstudio.com/ss-assets/brand-logo/copilot-icon.png',
  'https://cdn.shadcnstudio.com/ss-assets/brand-logo/framer-icon.png',
  'https://cdn.shadcnstudio.com/ss-assets/brand-logo/nextjs-logo.png',
  'https://cdn.shadcnstudio.com/ss-assets/brand-logo/github-icon.png',
  'https://cdn.shadcnstudio.com/ss-assets/brand-logo/mcp-icon.png',
  'https://cdn.shadcnstudio.com/ss-assets/brand-logo/grok-icon.png'
]

const innerLogos = [
  'https://cdn.shadcnstudio.com/ss-assets/brand-logo/notion-icon.png',
  'https://cdn.shadcnstudio.com/ss-assets/brand-logo/roo-code-icon.png',
  'https://cdn.shadcnstudio.com/ss-assets/brand-logo/remix-icon.png'
]

const Orbit12Illustration = () => {
  return (
    <LogoOrbit
      trigger='orbit'
      className='relative'
      orbitData={[
        {
          dashed: true,
          ringSize: 190,
          logos: outerLogos,
          logoSize: 36
        },
        {
          dashed: true,
          reverse: true,
          duration: 15,
          ringSize: 90,
          logoSize: 32,
          logos: innerLogos
        }
      ]}
    >
      <Logo className='z-1 size-9' />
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
      <Orbit12Illustration />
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
