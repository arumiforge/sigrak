'use client'

import { createRef, useEffect, useMemo, useRef, useState, type RefObject } from 'react'

import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import {
  BeamConnection,
  ConnectionBeam
} from '@/components/shadcn-studio/illustrations/beam-illustrations/beam-connection'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { cn } from '@/lib/utils'

import LogoVector from '@/assets/svg/logo-vector'

type Tier = 'sm' | 'md' | 'lg'

// Real content heights: head 112px, pills 34px, dashboard block 232px, 20px minimum gaps
const FULL_FIT_HEIGHT = 176
const MD_HEIGHT = 236
const LG_HEIGHT = 436
const LEFT_PAD = 200
const RIGHT_PAD = 188

const useSlotSize = (ref: RefObject<HTMLElement | null>) => {
  const [size, setSize] = useState({ w: 0, h: 0 })

  useEffect(() => {
    const el = ref.current

    if (!el) return

    const observer = new ResizeObserver(([entry]) => {
      const next = { w: Math.round(entry.contentRect.width), h: Math.round(entry.contentRect.height) }

      setSize(prev => (prev.w === next.w && prev.h === next.h ? prev : next))
    })

    observer.observe(el)

    return () => observer.disconnect()
  }, [ref])

  const tier: Tier = size.h >= LG_HEIGHT ? 'lg' : size.h >= MD_HEIGHT ? 'md' : 'sm'
  const showLeft = size.w >= 560
  const showRight = size.w >= 860
  const colWidth = size.w - (showLeft ? LEFT_PAD : 0) - (showRight ? RIGHT_PAD : 0)
  const clipped = size.h > 0 && size.h < FULL_FIT_HEIGHT

  return { tier, showLeft, showRight, colWidth, clipped }
}

const STACK = [
  {
    label: 'Shadcn',
    alt: 'shadcn',
    src: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/shadcn-logo.png',
    className: 'dark:invert'
  },
  {
    label: 'React',
    alt: 'react',
    src: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/react-logo.png',
    className: ''
  },
  {
    label: 'Next js',
    alt: 'nextjs',
    src: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/nextjs-logo.png',
    className: 'dark:invert'
  },
  {
    label: 'Claude',
    alt: 'claude',
    src: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/claude-icon.png',
    className: ''
  }
]

const OUTPUT_FILES = ['sidebar.tsx', 'topbar.tsx', 'widgets.tsx']

const PROMPT = 'Create a dashboard layout with a sidebar, top bar, and three widgets.'

// Mini generated dashboard shown inside the frame on large cards.
// Soft tints only: 600 in light mode, 400 in dark mode, at low opacity so nothing shouts.
const DashboardMock = () => (
  <div className='grid h-full w-full grid-cols-[34px_1fr] grid-rows-[16px_1fr] gap-2'>
    <div className='row-span-2 flex flex-col items-center gap-1.5'>
      <span className='bg-foreground/15 mb-1 size-4.5 rounded-[5px]' />
      <span className='h-2.5 w-full rounded bg-purple-600/20 dark:bg-purple-400/20' />
      {[0, 1, 2].map(i => (
        <span key={i} className='bg-border h-2.5 w-full rounded' />
      ))}
    </div>

    <div className='flex items-center gap-2'>
      <span className='bg-muted h-4 flex-1 rounded-full' />
      <span className='size-4 rounded-full bg-orange-600/25 dark:bg-orange-400/25' />
    </div>

    <div className='grid min-h-0 grid-cols-3 gap-2'>
      <div className='bg-muted/50 flex min-h-0 min-w-0 flex-col gap-1 rounded-lg border p-1.5 text-[11px] leading-tight'>
        <span className='font-semibold'>12.4k</span>
        <div className='flex min-h-0 flex-1 items-end gap-[3px]'>
          {[40, 62, 48, 82, 70].map((h, i) => (
            <span
              key={i}
              style={{ height: `${h}%` }}
              className={cn(
                'flex-1 rounded-t-[2px]',
                i === 4 ? 'bg-purple-600/45 dark:bg-purple-400/45' : 'bg-purple-600/20 dark:bg-purple-400/20'
              )}
            />
          ))}
        </div>
      </div>

      <div className='bg-muted/50 flex min-h-0 min-w-0 flex-col gap-1 rounded-lg border p-1.5 text-[11px] leading-tight'>
        <span className='font-semibold'>+8%</span>
        <svg
          viewBox='0 0 70 36'
          preserveAspectRatio='none'
          className='min-h-0 w-full flex-1 text-sky-600 dark:text-sky-400'
        >
          <path d='M0 28C10 26 14 12 26 16S44 28 52 12 64 6 70 4V36H0Z' fill='currentColor' fillOpacity='0.12' />
          <path
            d='M0 28C10 26 14 12 26 16S44 28 52 12 64 6 70 4'
            fill='none'
            stroke='currentColor'
            strokeOpacity='0.6'
            strokeWidth='2'
            strokeLinecap='round'
            vectorEffect='non-scaling-stroke'
          />
        </svg>
      </div>

      <div className='bg-muted/50 flex min-h-0 min-w-0 flex-col gap-1 rounded-lg border p-1.5 text-[11px] leading-tight'>
        <span className='font-semibold'>72%</span>
        <svg viewBox='0 0 40 40' className='min-h-0 w-full flex-1'>
          <circle cx='20' cy='20' r='14' fill='none' strokeWidth='6' className='stroke-border' />
          <circle
            cx='20'
            cy='20'
            r='14'
            fill='none'
            strokeWidth='6'
            strokeLinecap='round'
            strokeDasharray='63 88'
            transform='rotate(-90 20 20)'
            className='stroke-emerald-600/55 dark:stroke-emerald-400/55'
          />
        </svg>
      </div>
    </div>
  </div>
)

// Left panel on wide cards
const StackPanel = () => (
  <div className='bg-background absolute top-1/2 left-0 flex w-[184px] -translate-y-1/2 flex-col gap-2 rounded-xl border p-3.5'>
    <div className='flex items-center gap-1.5 text-xs font-semibold'>
      <span className='size-2 rounded-full bg-emerald-600 dark:bg-emerald-400' />
      Your stack
    </div>
    {STACK.map(item => (
      <div key={item.alt} className='flex items-center justify-between gap-2 text-xs'>
        <span className='font-medium'>{item.label}</span>
        <span className='text-muted-foreground'>Connected</span>
      </div>
    ))}
  </div>
)

// Right panel on very wide cards
const OutputPanel = () => (
  <div className='bg-background absolute top-1/2 right-0 flex w-[172px] -translate-y-1/2 flex-col gap-2 rounded-xl border p-3.5'>
    <div className='flex items-center justify-between text-xs font-semibold'>
      <span className='flex items-center gap-1.5'>
        <span className='size-2 rounded-full bg-emerald-600 dark:bg-emerald-400' />
        Output
      </span>
      <span className='text-muted-foreground font-normal'>6 s</span>
    </div>
    {OUTPUT_FILES.map(file => (
      <div key={file} className='flex items-center gap-1.5 text-xs font-medium'>
        <IconPlaceholder
          lucide='CheckIcon'
          tabler='IconCheck'
          hugeicons='Tick02Icon'
          phosphor='CheckIcon'
          remixicon='RiCheckLine'
          className='size-3.5 text-emerald-600 dark:text-emerald-400'
        />
        {file}
      </div>
    ))}
  </div>
)

const PluginIntegrationIllustration = ({
  tier,
  showLeft,
  showRight,
  colWidth
}: {
  tier: Tier
  showLeft: boolean
  showRight: boolean
  colWidth: number
}) => {
  const chipRefs = useMemo(() => STACK.map(() => createRef<HTMLDivElement>()), [])
  const spanRefs = useMemo(() => STACK.map(() => createRef<HTMLSpanElement>()), [])
  const span5Ref = useRef<HTMLSpanElement>(null)
  const pluginRef = useRef<HTMLDivElement>(null)
  const promptRef = useRef<HTMLDivElement>(null)
  const div5Ref = useRef<HTMLDivElement>(null)

  // Four labelled chips need ~380px. Below that, show the logos only.
  const compact = Math.min(472, colWidth) < 380

  const studio = (
    <div
      ref={div5Ref}
      className='bg-primary text-primary-foreground flex w-fit items-center gap-1 rounded-full border p-1.5'
    >
      <LogoVector className='size-5 shrink-0' />
      <span className='text-sm font-medium'>shadcn/studio</span>
    </div>
  )

  return (
    <div className={cn('flex h-full w-full justify-center', showLeft && 'pl-[200px]', showRight && 'pr-[188px]')}>
      <BeamConnection
        key={`${tier}-${compact}-${showLeft}-${showRight}`}
        className='z-1 flex h-full w-full max-w-[410px] flex-col items-center justify-between gap-5 py-1'
      >
        {({ containerRef, active }) => (
          <>
            <div className='flex w-full flex-col items-center gap-10'>
              <div className='grid w-full grid-cols-4 place-items-center gap-4'>
                {STACK.map((item, i) => (
                  <div
                    key={item.alt}
                    ref={chipRefs[i]}
                    className='bg-card flex w-fit items-center gap-1.5 rounded-full border p-1 shadow-md lg:px-1.5 lg:py-1'
                  >
                    <img src={item.src} alt={item.alt} className={cn('size-4.5 rounded-full', item.className)} />
                    {!compact && <span className='text-card-foreground text-xs'>{item.label}</span>}
                  </div>
                ))}
              </div>

              <div className='grid w-full grid-cols-4 place-items-center gap-4 text-center'>
                {STACK.map((item, i) => (
                  <span key={item.alt} ref={spanRefs[i]} className='size-0.5' />
                ))}
              </div>

              <div className='flex justify-center'>
                <span ref={span5Ref} className='size-0.5' />
              </div>
            </div>

            {tier !== 'sm' && (
              <div className='flex justify-center'>
                <div
                  ref={pluginRef}
                  className='bg-primary text-primary-foreground flex w-fit items-center gap-1.5 rounded-full border p-1.5 pr-3 shadow-md'
                >
                  <IconPlaceholder
                    lucide='PlugIcon'
                    tabler='IconPlug'
                    hugeicons='PlugSocketIcon'
                    phosphor='PlugIcon'
                    remixicon='RiPlugLine'
                    className='size-4 shrink-0'
                  />
                  <span className='text-xs font-medium'>Plugin</span>
                </div>
              </div>
            )}

            {tier === 'lg' ? (
              <div className='relative h-[232px] w-full max-w-90 shrink-0'>
                <div className='bg-card absolute top-[27px] left-1/2 h-[186px] w-[calc(100%-2.5rem)] -translate-x-1/2 rounded-2xl border px-3 pt-[34px] pb-[26px]'>
                  <DashboardMock />
                </div>
                <div
                  ref={promptRef}
                  className='bg-card absolute top-0 z-10 flex h-[54px] w-full items-center gap-2.5 rounded-xl border px-3.5 text-xs leading-snug shadow-md'
                >
                  <IconPlaceholder
                    lucide='SparklesIcon'
                    tabler='IconSparkles'
                    hugeicons='AiMagicIcon'
                    phosphor='SparkleIcon'
                    remixicon='RiSparklingLine'
                    className='size-5 shrink-0'
                  />
                  <span>{PROMPT}</span>
                </div>
                <div className='absolute bottom-0 left-1/2 z-10 -translate-x-1/2'>{studio}</div>
              </div>
            ) : (
              <div className='flex justify-center'>{studio}</div>
            )}

            {/* Chip -> point under it, then point -> shared merge point (same gradient beams as before) */}
            {STACK.map((item, i) => (
              <ConnectionBeam
                key={`chip-${item.alt}`}
                containerRef={containerRef}
                fromRef={chipRefs[i]}
                toRef={spanRefs[i]}
                reverse={i >= 2}
                className='text-primary -z-1'
                duration={4}
                active={active}
              />
            ))}
            {STACK.map((item, i) => (
              <ConnectionBeam
                key={`merge-${item.alt}`}
                containerRef={containerRef}
                fromRef={spanRefs[i]}
                toRef={span5Ref}
                reverse={i >= 2}
                className='text-primary -z-1'
                duration={4}
                active={active}
              />
            ))}

            {tier === 'sm' && (
              <ConnectionBeam
                containerRef={containerRef}
                fromRef={span5Ref}
                toRef={div5Ref}
                className='text-primary -z-1'
                duration={4}
                active={active}
              />
            )}

            {tier !== 'sm' && (
              <ConnectionBeam
                containerRef={containerRef}
                fromRef={span5Ref}
                toRef={pluginRef}
                className='text-primary -z-1'
                duration={4}
                active={active}
              />
            )}

            {tier === 'md' && (
              <ConnectionBeam
                containerRef={containerRef}
                fromRef={pluginRef}
                toRef={div5Ref}
                className='text-primary -z-1'
                duration={4}
                active={active}
              />
            )}

            {tier === 'lg' && (
              <ConnectionBeam
                containerRef={containerRef}
                fromRef={pluginRef}
                toRef={promptRef}
                className='text-primary -z-1'
                duration={4}
                active={active}
              />
            )}
          </>
        )}
      </BeamConnection>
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
  const slotRef = useRef<HTMLDivElement>(null)
  const { tier, showLeft, showRight, colWidth, clipped } = useSlotSize(slotRef)

  const illustrationSlot = (
    <div
      ref={slotRef}
      aria-hidden='true'
      className='relative flex min-h-0 flex-1 items-center justify-center overflow-hidden'
    >
      {showLeft && <StackPanel />}
      <PluginIntegrationIllustration tier={tier} showLeft={showLeft} showRight={showRight} colWidth={colWidth} />
      {showRight && <OutputPanel />}
      {/* Fade for short cards: the content is cut off at the bottom of the slot, so blend it into the card */}
      <div
        className={cn(
          'from-card pointer-events-none absolute inset-x-0 bottom-0 z-10 h-20 bg-linear-to-t to-transparent transition-opacity duration-200',
          clipped ? 'opacity-100' : 'opacity-0'
        )}
      />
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
