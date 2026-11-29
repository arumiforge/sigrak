'use client'

import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import { RainbowButton } from '@/components/ui/rainbow-button'
import { Marquee } from '@/components/shadcn-studio/illustrations/marquee/marquee'

import { cn } from '@/lib/utils'

type MarqueeColumn = {
  src: string
  darkSrc: string
  alt: string
  width: string
  imageWidth: number
  reverse?: boolean
}

const columns: MarqueeColumn[] = [
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-17.png',
    darkSrc: 'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-17-dark.png',
    alt: 'Statistics cards',
    width: 'w-57.5',
    imageWidth: 460
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-18.png',
    darkSrc: 'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-18-dark.png',
    alt: 'Statistics cards',
    width: 'w-85',
    imageWidth: 680,
    reverse: true
  }
]

const BlurredTokensIllustration = () => {
  const [isPaused, setIsPaused] = useState(false)

  return (
    <div
      className='border-border bg-muted relative flex h-75 w-full max-w-xl min-w-0 items-center justify-center overflow-hidden rounded-xl border'
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className='absolute flex justify-center blur-[1px]'>
        {columns.map(column => (
          <Marquee
            key={column.src}
            vertical
            paused={isPaused}
            reverse={column.reverse}
            gap={1.25}
            className={column.reverse ? 'h-74.5 shrink-0 pl-2' : 'h-74.5 shrink-0 pr-2'}
          >
            <img
              src={`${column.src}?width=${column.imageWidth}&format=auto`}
              alt={column.alt}
              loading='lazy'
              className={`${column.width} opacity-70 dark:hidden`}
            />
            <img
              src={`${column.darkSrc}?width=${column.imageWidth}&format=auto`}
              alt={`${column.alt} dark`}
              loading='lazy'
              className={`${column.width} hidden opacity-70 dark:inline-block`}
            />
          </Marquee>
        ))}
      </div>
      <RainbowButton className='absolute size-19.5 shrink-0 rounded-xl border-4'>
        <IconPlaceholder
          lucide='PaletteIcon'
          tabler='IconPalette'
          hugeicons='PaintBoardIcon'
          phosphor='PaletteIcon'
          remixicon='RiPaletteLine'
          className='size-9.5 stroke-1'
        />
        <span className='sr-only'>Start Customizing</span>
      </RainbowButton>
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
    <div className='flex min-h-0 flex-1 items-center justify-center overflow-hidden'>
      <BlurredTokensIllustration />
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
