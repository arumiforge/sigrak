'use client'

import { useRef } from 'react'

import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import {
  BeamConnection,
  ConnectionBeam
} from '@/components/shadcn-studio/illustrations/beam-illustrations/beam-connection'

import { cn } from '@/lib/utils'

import Logo from '@/assets/svg/logo'

const DesignWorkflowIllustration = () => {
  const logoRef = useRef<HTMLSpanElement>(null)
  const span1Ref = useRef<HTMLSpanElement>(null)
  const span2Ref = useRef<HTMLSpanElement>(null)
  const span3Ref = useRef<HTMLSpanElement>(null)
  const span4Ref = useRef<HTMLSpanElement>(null)
  const span5Ref = useRef<HTMLSpanElement>(null)
  const span6Ref = useRef<HTMLSpanElement>(null)

  return (
    <BeamConnection background='ripple' className='z-1 flex w-full max-w-87.5 flex-col justify-center gap-9.5'>
      {({ containerRef, active }) => (
        <>
          <div className='mx-9.5 flex items-center justify-between gap-6'>
            <span ref={span1Ref} className='bg-card flex size-8 items-center justify-center rounded-full border'>
              <img
                src='https://cdn.shadcnstudio.com/ss-assets/landing-page/figma/speed-up-workflow-icon-1.png?width=28&format=auto'
                alt='Figma logo'
                className='size-7'
              />
            </span>
            <span ref={span4Ref} className='bg-card flex size-8 items-center justify-center rounded-full border'>
              <img
                src='https://cdn.shadcnstudio.com/ss-assets/landing-page/figma/speed-up-workflow-icon-4.png?width=28&format=auto'
                alt='Figma logo'
                className='size-7'
              />
            </span>
          </div>
          <div className='flex items-center justify-between gap-6'>
            <span ref={span2Ref} className='bg-card flex size-8 items-center justify-center rounded-full border'>
              <img
                src='https://cdn.shadcnstudio.com/ss-assets/landing-page/figma/speed-up-workflow-icon-2.png?width=28&format=auto'
                alt='Figma logo'
                className='size-7'
              />
            </span>
            <span ref={logoRef}>
              <Logo className='size-16' />
            </span>
            <span ref={span5Ref} className='bg-card flex size-8 items-center justify-center rounded-full border'>
              <img
                src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/figma-icon.png?width=20&format=auto'
                alt='Figma logo'
                className='size-5'
              />
            </span>
          </div>
          <div className='mx-9.5 flex items-center justify-between gap-6'>
            <span ref={span3Ref} className='bg-card flex size-8 items-center justify-center rounded-full border'>
              <img
                src='https://cdn.shadcnstudio.com/ss-assets/landing-page/figma/speed-up-workflow-icon-3.png?width=28&format=auto'
                alt='Figma logo'
                className='size-7'
              />
            </span>
            <span ref={span6Ref} className='bg-card flex size-8 items-center justify-center rounded-full border'>
              <img
                src='https://cdn.shadcnstudio.com/ss-assets/landing-page/figma/speed-up-workflow-icon-6.png?width=28&format=auto'
                alt='Figma logo'
                className='size-7'
              />
            </span>
          </div>
          <ConnectionBeam
            containerRef={containerRef}
            fromRef={span1Ref}
            toRef={logoRef}
            className='text-primary -z-1'
            duration={3}
            curvature={42}
            active={active}
          />
          <ConnectionBeam
            containerRef={containerRef}
            fromRef={span2Ref}
            toRef={logoRef}
            className='text-primary -z-1'
            duration={3}
            active={active}
          />
          <ConnectionBeam
            containerRef={containerRef}
            fromRef={span3Ref}
            toRef={logoRef}
            className='text-primary -z-1'
            duration={3}
            curvature={-42}
            active={active}
          />
          <ConnectionBeam
            containerRef={containerRef}
            fromRef={span4Ref}
            toRef={logoRef}
            className='text-primary -z-1'
            duration={3}
            curvature={42}
            reverse
            active={active}
          />
          <ConnectionBeam
            containerRef={containerRef}
            fromRef={span5Ref}
            toRef={logoRef}
            className='text-primary -z-1'
            duration={3}
            reverse
            active={active}
          />
          <ConnectionBeam
            containerRef={containerRef}
            fromRef={span6Ref}
            toRef={logoRef}
            className='text-primary -z-1'
            duration={3}
            curvature={-42}
            reverse
            active={active}
          />
        </>
      )}
    </BeamConnection>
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
      <DesignWorkflowIllustration />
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
