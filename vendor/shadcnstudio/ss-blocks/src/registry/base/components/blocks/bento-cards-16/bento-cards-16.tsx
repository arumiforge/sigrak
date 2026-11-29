'use client'

import { useRef } from 'react'

import { motion } from 'motion/react'

import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import {
  BeamConnection,
  ConnectionBeam
} from '@/components/shadcn-studio/illustrations/beam-illustrations/beam-connection'

import { cn } from '@/lib/utils'

import Logo from '@/assets/svg/logo'
import RadixUI from '@/assets/svg/radix-ui'
import BaseUI from '@/assets/svg/base-ui'

const PrimitiveFoundationIllustration = () => {
  const div1Ref = useRef<HTMLDivElement>(null)
  const div2Ref = useRef<HTMLDivElement>(null)
  const div3Ref = useRef<HTMLDivElement>(null)
  const span1Ref = useRef<HTMLSpanElement>(null)
  const span2Ref = useRef<HTMLSpanElement>(null)
  const span3Ref = useRef<HTMLSpanElement>(null)

  return (
    <BeamConnection className='z-1 h-48.5 w-full max-w-118 overflow-hidden'>
      {({ containerRef, active }) => (
        <>
          <div
            ref={div1Ref}
            className='text-card-foreground bg-card absolute bottom-11.25 left-1/2 flex size-17 -translate-x-1/2 items-center justify-center rounded-full border'
          >
            <Logo className='size-10' />
            <motion.svg
              height='68'
              width='68'
              xmlns='http://www.w3.org/2000/svg'
              initial='hidden'
              animate='visible'
              className='absolute -top-px rotate-90'
            >
              <motion.circle
                r='33.5'
                cx='34'
                cy='34'
                stroke='var(--primary)'
                strokeWidth='1'
                fill='none'
                variants={{
                  hidden: { pathLength: 0 },
                  visible: {
                    pathLength: [0, 1, 0],
                    transition: {
                      delay: 3,
                      duration: 1.5,
                      repeat: Infinity,
                      repeatDelay: 5.5,
                      times: [0, 1, 1]
                    }
                  }
                }}
              />
            </motion.svg>
          </div>
          <div
            ref={div2Ref}
            className='text-card-foreground bg-card absolute top-0 left-1/4 flex size-17 -translate-x-1/2 items-center justify-center rounded-full border'
          >
            <BaseUI className='size-8' />
            <motion.svg
              height='68'
              width='68'
              xmlns='http://www.w3.org/2000/svg'
              initial='hidden'
              animate='visible'
              className='absolute -top-px rotate-32'
            >
              <motion.circle
                r='33.5'
                cx='34'
                cy='34'
                stroke='var(--primary)'
                strokeWidth='1'
                fill='none'
                variants={{
                  hidden: { pathLength: 0 },
                  visible: {
                    pathLength: [0, 1, 0],
                    transition: { delay: 4.1, duration: 1.5, repeat: Infinity, repeatDelay: 5.5, times: [0, 1, 1] }
                  }
                }}
              />
            </motion.svg>
          </div>
          <div
            ref={div3Ref}
            className='text-card-foreground bg-card absolute top-0 right-1/4 flex size-17 translate-x-1/2 items-center justify-center rounded-full border'
          >
            <RadixUI className='size-8' />
            <motion.svg
              height='68'
              width='68'
              xmlns='http://www.w3.org/2000/svg'
              initial='hidden'
              animate='visible'
              className='absolute -top-px -scale-x-100 -rotate-32'
            >
              <motion.circle
                r='33.5'
                cx='34'
                cy='34'
                stroke='var(--primary)'
                strokeWidth='1'
                fill='none'
                variants={{
                  hidden: { pathLength: 0 },
                  visible: {
                    pathLength: [0, 1, 0],
                    transition: {
                      delay: 4.1,
                      duration: 1.5,
                      repeat: Infinity,
                      repeatDelay: 5.5,
                      times: [0, 1, 1]
                    }
                  }
                }}
              />
            </motion.svg>
          </div>
          <span ref={span1Ref} className='absolute -bottom-px left-1/2 size-0.5 -translate-x-1/2' />
          <span ref={span2Ref} className='absolute top-8.25 left-0 size-0.5' />
          <span ref={span3Ref} className='absolute top-8.25 right-0 size-0.5' />
          <ConnectionBeam
            containerRef={containerRef}
            fromRef={div1Ref}
            toRef={div3Ref}
            startYOffset={-5}
            endYOffset={-5}
            startXOffset={-1.5}
            endXOffset={-1.5}
            delay={0.1}
            className='text-primary -z-1'
            duration={7}
            active={active}
          />
          <ConnectionBeam
            containerRef={containerRef}
            fromRef={div1Ref}
            toRef={div3Ref}
            startYOffset={5}
            endYOffset={5}
            startXOffset={1.5}
            endXOffset={1.5}
            className='text-primary -z-1'
            duration={7}
            active={active}
          />
          <ConnectionBeam
            containerRef={containerRef}
            fromRef={div1Ref}
            toRef={div2Ref}
            reverse
            startYOffset={-5}
            endYOffset={-5}
            startXOffset={1.5}
            endXOffset={1.5}
            delay={0.1}
            className='text-primary -z-1'
            duration={7}
            active={active}
          />
          <ConnectionBeam
            containerRef={containerRef}
            fromRef={div1Ref}
            toRef={div2Ref}
            reverse
            startYOffset={5}
            endYOffset={5}
            startXOffset={-1.5}
            endXOffset={-1.5}
            className='text-primary -z-1'
            duration={7}
            active={active}
          />
          <ConnectionBeam
            containerRef={containerRef}
            fromRef={span1Ref}
            toRef={div1Ref}
            startXOffset={-5}
            endXOffset={-5}
            reverse
            className='text-primary -z-1'
            duration={7}
            active={active}
          />
          <ConnectionBeam
            containerRef={containerRef}
            fromRef={span1Ref}
            toRef={div1Ref}
            startXOffset={5}
            endXOffset={5}
            className='text-primary -z-1'
            duration={7}
            active={active}
          />
          <ConnectionBeam
            containerRef={containerRef}
            fromRef={div2Ref}
            toRef={span2Ref}
            reverse
            startYOffset={-5}
            endYOffset={-5}
            className='text-primary -z-1'
            duration={7}
            active={active}
          />
          <ConnectionBeam
            containerRef={containerRef}
            fromRef={div2Ref}
            toRef={span2Ref}
            reverse
            startYOffset={5}
            endYOffset={5}
            className='text-primary -z-1'
            duration={7}
            active={active}
          />
          <ConnectionBeam
            containerRef={containerRef}
            fromRef={div3Ref}
            toRef={span3Ref}
            startYOffset={-5}
            endYOffset={-5}
            className='text-primary -z-1'
            duration={7}
            active={active}
          />
          <ConnectionBeam
            containerRef={containerRef}
            fromRef={div3Ref}
            toRef={span3Ref}
            startYOffset={5}
            endYOffset={5}
            className='text-primary -z-1'
            duration={7}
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
  const illustrationContent = (
    <CardContent
      aria-hidden='true'
      className={cn(
        'flex min-h-0 flex-1 justify-center overflow-hidden px-0',
        illustrationPosition === 'bottom' ? 'items-end' : 'items-start'
      )}
    >
      <PrimitiveFoundationIllustration />
    </CardContent>
  )

  return (
    <Card
      className={cn('size-full min-h-0 overflow-hidden', illustrationPosition === 'bottom' ? 'pb-0' : '', className)}
    >
      {illustrationPosition === 'top' && illustrationContent}
      <CardContent className='flex shrink-0 flex-col gap-2'>
        <CardTitle className='text-lg font-semibold'>{title}</CardTitle>
        <CardDescription className='text-sm'>{description}</CardDescription>
      </CardContent>
      {illustrationPosition === 'bottom' && illustrationContent}
    </Card>
  )
}

export default BentoCard
