'use client'

import { useRef, useState, type ReactNode, type RefObject } from 'react'

import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import {
  BeamConnection,
  ConnectionBeam,
  type BeamPathBuilder
} from '@/components/shadcn-studio/illustrations/beam-illustrations/beam-connection'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { cn } from '@/lib/utils'

const CYCLE_SECONDS = 4
const MERGE_SECONDS = 0.9
const SPREAD_SECONDS = 1.5
const BEAM_SIZE = 15
const PILL_HALF_WIDTH = 17
const HUB_HALF_SIZE = 26
const TILE_HALF_SIZE = 16

const buildCurve: BeamPathBuilder = (start, end) => {
  const half = (end.x - start.x) / 2

  return `M ${start.x},${start.y} C ${start.x + half},${start.y} ${end.x - half},${end.y} ${end.x},${end.y}`
}

const buildLine: BeamPathBuilder = (start, end) => `M ${start.x},${start.y} L ${end.x},${end.y}`

const CDN = 'https://cdn.shadcnstudio.com/ss-assets/brand-logo'

const frameworks: { name: string; logo: string; darkLogo?: string; invertOnDark?: boolean }[] = [
  { name: 'Astro', logo: 'astro-icon.png', darkLogo: 'astro-icon-dark.png' },
  { name: 'Vite', logo: 'vite-logo.png' },
  { name: 'Next.js', logo: 'nextjs-logo.png', darkLogo: 'nextjs-logo-dark.png' },
  { name: 'Nuxt', logo: 'nuxt-logo.png' },
  { name: 'Gatsby', logo: 'gatsby-icon.png' }
]

const outputs: {
  name: string
  offset: number
  colorClassName: string
  tintClassName: string
  borderClassName: string
  icon: ReactNode
}[] = [
  {
    name: 'Media',
    offset: -12,
    colorClassName: 'text-sky-600 dark:text-sky-400',
    tintClassName: 'bg-sky-600/15 dark:bg-sky-400/15',
    borderClassName: 'border-sky-600/20 dark:border-sky-400/20',
    icon: (
      <IconPlaceholder
        lucide='ImageIcon'
        tabler='IconPhoto'
        hugeicons='Image02Icon'
        phosphor='ImageIcon'
        remixicon='RiImageLine'
        className='size-4'
      />
    )
  },
  {
    name: 'Functions',
    offset: -3,
    colorClassName: 'text-red-600 dark:text-red-400',
    tintClassName: 'bg-red-600/15 dark:bg-red-400/15',
    borderClassName: 'border-red-600/20 dark:border-red-400/20',
    icon: (
      <IconPlaceholder
        lucide='ZapIcon'
        tabler='IconBolt'
        hugeicons='FlashIcon'
        phosphor='LightningIcon'
        remixicon='RiFlashlightLine'
        className='size-4'
      />
    )
  },
  {
    name: 'Layers',
    offset: 6,
    colorClassName: 'text-amber-600 dark:text-amber-400',
    tintClassName: 'bg-amber-600/15 dark:bg-amber-400/15',
    borderClassName: 'border-amber-600/20 dark:border-amber-400/20',
    icon: (
      <IconPlaceholder
        lucide='LayersIcon'
        tabler='IconStack2'
        hugeicons='StackIcon'
        phosphor='StackIcon'
        remixicon='RiStackLine'
        className='size-4'
      />
    )
  },
  {
    name: 'Database',
    offset: 14,
    colorClassName: 'text-teal-600 dark:text-teal-400',
    tintClassName: 'bg-teal-600/15 dark:bg-teal-400/15',
    borderClassName: 'border-teal-600/20 dark:border-teal-400/20',
    icon: (
      <IconPlaceholder
        lucide='DatabaseIcon'
        tabler='IconDatabase'
        hugeicons='DatabaseIcon'
        phosphor='DatabaseIcon'
        remixicon='RiDatabase2Line'
        className='size-4'
      />
    )
  }
]

const FrameworkHubIllustration = () => {
  const sourceRef = useRef<HTMLDivElement>(null)
  const hubRef = useRef<HTMLDivElement>(null)
  const outputRefs = useRef<RefObject<HTMLDivElement | null>[]>(outputs.map(() => ({ current: null })))

  const [pathLengths, setPathLengths] = useState<Record<string, number>>({})

  const measure =
    (key: string) =>
    ({ pathLength }: { pathLength: number }) => {
      const rounded = Math.round(pathLength)

      setPathLengths(prev => (prev[key] === rounded ? prev : { ...prev, [key]: rounded }))
    }

  const timings = [
    { key: 'merge', hiddenStart: PILL_HALF_WIDTH, hiddenEnd: HUB_HALF_SIZE, travel: MERGE_SECONDS },
    ...outputs.map((_, index) => ({
      key: `output${index}`,
      hiddenStart: HUB_HALF_SIZE,
      hiddenEnd: TILE_HALF_SIZE,
      travel: SPREAD_SECONDS
    }))
  ].map(({ key, hiddenStart, hiddenEnd, travel }) => {
    const length = pathLengths[key]
    const speed = length ? Math.max(1, length - hiddenStart - hiddenEnd) / travel : undefined

    return { key, speed, leadTime: speed ? hiddenStart / speed : 0 }
  })

  const [mergeTiming, ...outputTimings] = timings
  const mergeArrival = mergeTiming.leadTime + MERGE_SECONDS

  const beams = [
    {
      key: 'merge',
      from: sourceRef,
      to: hubRef,
      colorClassName: 'text-primary',
      builder: buildLine,
      startYOffset: 0,
      speed: mergeTiming.speed,
      delay: 0
    },
    ...outputs.map(({ colorClassName, offset }, index) => ({
      key: `output${index}`,
      from: hubRef,
      to: outputRefs.current[index],
      colorClassName,
      builder: buildCurve,
      startYOffset: offset,
      speed: outputTimings[index].speed,
      delay: Math.max(0, mergeArrival - outputTimings[index].leadTime)
    }))
  ]

  const ready = beams.every(({ speed }) => speed !== undefined)
  const syncKey = beams.map(({ key }) => pathLengths[key]).join('-')

  return (
    <BeamConnection className='z-1 mx-auto w-full max-w-md px-4'>
      {({ containerRef, active, visible }) => (
        <>
          <div className='flex items-center'>
            <div className='bg-card flex shrink-0 flex-col overflow-hidden rounded-full border'>
              {frameworks.map(({ name, logo, darkLogo, invertOnDark }, index) => (
                <div
                  key={name}
                  ref={name === 'Next.js' ? sourceRef : undefined}
                  className={cn('flex items-center justify-center px-1.75 py-2.5', index > 0 && 'border-t')}
                >
                  <img
                    src={`${CDN}/${logo}?width=40&format=auto`}
                    alt={name}
                    loading='lazy'
                    className={cn('size-5 object-contain', darkLogo && 'dark:hidden', invertOnDark && 'dark:invert')}
                  />
                  {darkLogo && (
                    <img
                      src={`${CDN}/${darkLogo}?width=40&format=auto`}
                      alt={name}
                      loading='lazy'
                      className='hidden size-5 object-contain dark:block'
                    />
                  )}
                </div>
              ))}
            </div>

            <span className='min-w-5 flex-1' />

            <div ref={hubRef} className='bg-card flex size-13 shrink-0 items-center justify-center rounded-xl border'>
              <span className='bg-foreground flex size-8 items-center justify-center rounded-full'>
                <svg viewBox='0 0 24 24' className='fill-background size-3' aria-hidden='true'>
                  <path d='M12 4 22 20H2L12 4Z' />
                </svg>
              </span>
            </div>

            <span className='min-w-10 flex-2' />

            <div className='flex shrink-0 flex-col gap-7'>
              {outputs.map(({ name, colorClassName, tintClassName, borderClassName, icon }, index) => (
                <div
                  key={name}
                  ref={outputRefs.current[index]}
                  className={cn(
                    'bg-card relative flex size-8 items-center justify-center rounded-lg border',
                    colorClassName,
                    borderClassName
                  )}
                >
                  <span className={cn('absolute inset-0 rounded-[inherit]', tintClassName)} />
                  <span className='relative flex'>{icon}</span>
                  <span className='sr-only'>{name}</span>
                </div>
              ))}
            </div>
          </div>

          {beams.map(({ key, from, to, colorClassName, builder, speed, delay, startYOffset }) => (
            <ConnectionBeam
              key={key}
              containerRef={containerRef}
              fromRef={from}
              toRef={to}
              className={cn('-z-1', colorClassName)}
              pathColor='var(--foreground)'
              pathBuilder={builder}
              pathOpacity={key === 'merge' ? 0.25 : 0.15}
              beamType='dash'
              beamColor='currentColor'
              beamSize={BEAM_SIZE}
              duration={CYCLE_SECONDS}
              speed={speed}
              restartKey={syncKey}
              delay={delay}
              startYOffset={startYOffset}
              active={active}
              visible={visible && ready}
              onMeasure={measure(key)}
            />
          ))}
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
      <FrameworkHubIllustration />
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
