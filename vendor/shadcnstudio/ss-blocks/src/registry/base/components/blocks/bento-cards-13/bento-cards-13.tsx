'use client'

import { useRef } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { cn } from '@/lib/utils'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import {
  BeamConnection,
  ConnectionBeam
} from '@/components/shadcn-studio/illustrations/beam-illustrations/beam-connection'

const CopyPromptIllustration = () => {
  const span1Ref = useRef<HTMLSpanElement>(null)
  const span2Ref = useRef<HTMLSpanElement>(null)
  const span3Ref = useRef<HTMLSpanElement>(null)
  const span4Ref = useRef<HTMLSpanElement>(null)
  const span5Ref = useRef<HTMLSpanElement>(null)
  const span6Ref = useRef<HTMLSpanElement>(null)

  return (
    <BeamConnection className='z-1 flex w-full max-w-118 items-center justify-between px-4'>
      {({ containerRef, active }) => (
        <>
          <span
            ref={span1Ref}
            className='bg-background flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-base'
          >
            <IconPlaceholder
              lucide='SparklesIcon'
              tabler='IconSparkles'
              hugeicons='SparklesIcon'
              phosphor='SparkleIcon'
              remixicon='RiSparkling2Line'
              className='size-5'
            />
            <span>Copy Prompt</span>
          </span>
          <div className='absolute left-3/5 flex flex-col gap-42.5'>
            <span ref={span2Ref} className='size-0.5' />
            <span ref={span3Ref} className='size-0.5' />
          </div>
          <div className='flex flex-col gap-9'>
            <span ref={span4Ref} className='bg-primary flex size-12.5 items-center justify-center rounded-xl'>
              <img
                src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/v0-icon.png?width=34&format=auto'
                alt='V0 Icon'
                className='w-8.5 dark:invert'
              />
            </span>
            <span ref={span5Ref} className='bg-primary flex size-12.5 items-center justify-center rounded-xl'>
              <img
                src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/bolt-icon.png?width=34&format=auto'
                alt='Bolt Icon'
                className='w-8.5 dark:invert'
              />
            </span>
            <span ref={span6Ref} className='bg-primary flex size-12.5 items-center justify-center rounded-xl'>
              <img
                src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/lovable-icon.png?width=34&format=auto'
                alt='Lovable Icon'
                className='w-8.5'
              />
            </span>
          </div>
          <ConnectionBeam
            containerRef={containerRef}
            fromRef={span1Ref}
            toRef={span5Ref}
            className='text-primary -z-1'
            duration={4}
            active={active}
          />
          <ConnectionBeam
            containerRef={containerRef}
            fromRef={span2Ref}
            toRef={span3Ref}
            className='text-primary -z-1'
            duration={4}
            active={active}
          />
          <ConnectionBeam
            containerRef={containerRef}
            fromRef={span2Ref}
            toRef={span4Ref}
            className='text-primary -z-1'
            duration={4}
            active={active}
          />
          <ConnectionBeam
            containerRef={containerRef}
            fromRef={span3Ref}
            toRef={span6Ref}
            className='text-primary -z-1'
            duration={4}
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
      <CopyPromptIllustration />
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
