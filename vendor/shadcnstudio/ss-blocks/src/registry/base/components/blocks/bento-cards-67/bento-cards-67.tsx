'use client'

// React Imports
import { memo, useEffect, useRef, useState, type ReactNode } from 'react'

// Third-party Imports
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

// Component Imports
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'

import Funnel from '@/assets/svg/funnel'
import Logo from '@/assets/svg/logo'

// Util Imports
import { cn } from '@/lib/utils'

const avatars = [
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/cta-section/cta-avtar-1.png',
    alt: 'User 1',
    name: 'Olivia Martin',
    fallback: 'U1',
    delay: 0,
    startX: -60,
    startY: -10
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/cta-section/cta-avtar-2.png',
    alt: 'User 2',
    name: 'Jackson Lee',
    fallback: 'U2',
    delay: 0.9,
    startX: 60,
    startY: 0
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/cta-section/cta-avtar-3.png',
    alt: 'User 3',
    name: 'Isabella Nguyen',
    fallback: 'U3',
    delay: 1.8,
    startX: -80,
    startY: 15
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/cta-section/cta-avtar-4.png',
    alt: 'User 4',
    name: 'William Kim',
    fallback: 'U4',
    delay: 2.7,
    startX: 80,
    startY: 10
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/cta-section/cta-avtar-5.png',
    alt: 'User 5',
    name: 'Liam Davis',
    fallback: 'U5',
    delay: 3.6,
    startX: 0,
    startY: 20
  }
]

// The original illustration, unchanged (memoised so the live counters around it never re-render it)
const FunnelScene = memo(function FunnelScene() {
  return (
    <div className='relative flex min-h-97 flex-1 items-end'>
      <Funnel className='absolute top-0 left-1/2 -translate-x-1/2' />
      <Logo className='absolute top-50 left-1/2 z-10 size-16 -translate-x-1/2' />

      {avatars.map((avatar, index) => (
        <motion.div
          key={index}
          className='absolute left-1/2'
          style={{ top: 0 }}
          initial={{ y: avatar.startY, x: avatar.startX, opacity: 0, scale: 0.8 }}
          animate={{
            y: [avatar.startY, 240],
            x: [avatar.startX, -20],
            opacity: [0, 1, 1, 0],
            scale: [0.8, 1, 1, 0.6]
          }}
          transition={{
            duration: 4.5,
            delay: avatar.delay,
            repeat: Infinity,
            repeatDelay: 0,
            ease: 'easeInOut'
          }}
        >
          <Avatar className='size-8'>
            <AvatarImage src={avatar.src} alt={avatar.alt} />
            <AvatarFallback>{avatar.fallback}</AvatarFallback>
          </Avatar>
        </motion.div>
      ))}

      {avatars.map((avatar, index) => (
        <motion.div
          key={`badge-${index}`}
          className='absolute left-1/2'
          style={{ top: 0 }}
          initial={{ y: 240, x: -20, opacity: 0, scale: 0.6 }}
          animate={{
            y: [245, 360],
            x: [-45, avatar.startX - 25],
            opacity: [0, 1, 1, 0],
            scale: [0.6, 1, 1, 0.8]
          }}
          transition={{
            duration: 4.5,
            delay: avatar.delay + 2.25,
            repeat: Infinity,
            repeatDelay: 0,
            ease: 'easeInOut'
          }}
        >
          <Badge
            variant='outline'
            className='bg-background h-auto gap-1.5 rounded-md px-2.5 py-1.25 text-sm font-normal whitespace-nowrap shadow-md'
          >
            <Avatar className='size-5'>
              <AvatarImage src={avatar.src} alt={avatar.alt} />
              <AvatarFallback>{avatar.fallback}</AvatarFallback>
            </Avatar>
            {avatar.name}
          </Badge>
        </motion.div>
      ))}
    </div>
  )
})

/* The bigger sizes show what the funnel does. People drop in at the top, pass the logo and come out as members
   (the badges). Next to the funnel:
   - the three stages with live counts and conversion rates, ticking up exactly as the avatars pass each point (as
     one floating conversion card beside the funnel in the 3-wide sizes; in the card otherwise)
   - a "Just joined" list: every badge that leaves the funnel lands at the top of it
   The funnel itself is the original, drawn at a size that suits the slot. */

// The scene's box: exactly the Funnel svg (390 x 389), which is the whole tinted panel; the logo sits in its tube
// and the badges stay within it
const SCENE = { width: 390, height: 389 }

// Where each stage is on the scene (y of its middle) and when the first avatar reaches it (the original's timing:
// a new avatar every 0.9 s, its badge 2.25 s later)
const BEAT_MS = 900

const STAGES = [
  { label: 'Visitors', base: 2480, y: 24, firstMs: 500 },
  { label: 'Signed up', base: 642, y: 232, firstMs: 2600 },
  { label: 'Members', base: 128, y: 330, firstMs: 3400 }
] as const

// What each person enrolled in (same order as `avatars`)
const COURSES = ['UI Design', 'React Basics', 'Data Science', 'Product 101', 'Motion Design']
const PLANS = ['Pro', 'Free', 'Pro', 'Team', 'Free']

// Layouts (measured in the browser)
const WIDE_MIN_WIDTH = 600 // 2x1 / 3x1 / 2x2 / 3x2: funnel and card side by side
const TALL_MIN_HEIGHT = 440 // 1x2: card under the funnel
const LABELS_MIN_WIDTH = 820 // 3x1 / 3x2: stage labels beside the funnel, the card keeps only the list
const PADDING = 8
const GAP = 24
const LABELS_GAP = 40 // 3x1 / 3x2: the space between the conversion card, the funnel and the card
const MAX_SCALE = 1.2
const LABELS_WIDTH = 170
const STAGE_FLOAT = 3 // how far the conversion card drifts up and down
// The conversion card's heights without the space between the stages (padding 24 + rows 3 x 36, plus the title in
// full, or 3 x 28 one-line rows in line); the roomiest that fits is used
const CONVERSION_HEIGHT = { full: 160, steps: 132, rows: 132, line: 108 }

// The space between two stages: the rate between them in full / steps (it grows with the room, up to the most),
// just a gap in rows; line keeps a fixed 4 px
const STAGE_LINK = { min: 28, max: 48 }
const STAGE_GAP = { min: 6, max: 16 }
const CARD = { width: 270, wideWidth: 300, minHeight: 230 }
const ROW_HEIGHT = 44 // list row 36 + gap 8
const CHART_HEIGHT = 108 // weekly chart: title 16 + gap 8 + bars 64 + gap 4 + day labels 16
const CHART_MIN_ROOM = CHART_HEIGHT + 12 // room left under the list for the chart

// The list starts with the five people who joined just before (so it is full from the start); after that every
// badge that leaves the funnel is added on top. At most one row per person, so nobody shows twice.
const JOIN_HISTORY = avatars.length

// Members per day this week; today's bar grows with every new member
const WEEK = [
  { day: 'M', value: 18 },
  { day: 'T', value: 24 },
  { day: 'W', value: 21 },
  { day: 'T', value: 29 },
  { day: 'F', value: 26 },
  { day: 'S', value: 16 }
]

const TODAY = { day: 'S', base: 9 }

type Layout =
  | { kind: 'original'; scale: number }
  | { kind: 'side' | 'stack'; scale: number; labels: boolean; card: { width: number; height: number } }

const getLayout = (width: number, height: number): Layout => {
  const innerWidth = width - PADDING * 2
  const innerHeight = height - PADDING * 2

  if (width >= WIDE_MIN_WIDTH) {
    const labels = width >= LABELS_MIN_WIDTH
    const cardWidth = labels ? CARD.wideWidth : CARD.width
    const room = labels ? innerWidth - cardWidth - LABELS_WIDTH - LABELS_GAP * 2 : innerWidth - cardWidth - GAP
    const scale = Math.min(MAX_SCALE, innerHeight / SCENE.height, room / SCENE.width)

    return { kind: 'side', scale, labels, card: { width: cardWidth, height: SCENE.height * scale } }
  }

  if (height >= TALL_MIN_HEIGHT) {
    const scale = Math.min(1, innerWidth / SCENE.width, (innerHeight - GAP - CARD.minHeight) / SCENE.height)

    return {
      kind: 'stack',
      scale,
      labels: false,
      card: { width: innerWidth, height: innerHeight - GAP - SCENE.height * scale }
    }
  }

  return { kind: 'original', scale: height ? Math.min(1, height / SCENE.height) : 1 }
}

// Elapsed time since the scene (re)started, in 100 ms steps; the counts are worked out from it
const useElapsed = (running: boolean, resetKey: string) => {
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    setElapsed(0)

    if (!running) return

    const start = performance.now()
    const id = setInterval(() => setElapsed(Math.floor((performance.now() - start) / 100) * 100), 100)

    return () => clearInterval(id)
  }, [running, resetKey])

  return elapsed
}

const passedBy = (elapsed: number, firstMs: number) =>
  elapsed < firstMs ? 0 : Math.floor((elapsed - firstMs) / BEAT_MS) + 1

const format = (value: number) => value.toLocaleString('en-US')

// A number that pops slightly when it changes
const Count = ({ value, className }: { value: number; className?: string }) => (
  <AnimatePresence mode='popLayout' initial={false}>
    <motion.span
      key={value}
      className={cn('inline-block tabular-nums', className)}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
    >
      {format(value)}
    </motion.span>
  </AnimatePresence>
)

// Draws its children at `width` x `height` and scales them (the funnel scene)
const ScaledBox = ({
  width,
  height,
  scale,
  className,
  children
}: {
  width: number
  height: number
  scale: number
  className?: string
  children: ReactNode
}) => (
  <div className={cn('shrink-0', className)} style={{ width: width * scale, height: height * scale }}>
    <div className='flex' style={{ width, height, scale, transformOrigin: 'top left' }}>
      {children}
    </div>
  </div>
)

type StageCount = { label: string; value: number; rate?: number }

const Rate = ({ rate }: { rate?: number }) =>
  rate === undefined ? null : (
    <span className='rounded-sm bg-emerald-500/10 px-1 text-[11px] font-medium text-emerald-600 tabular-nums dark:text-emerald-400'>
      {rate.toFixed(1)}%
    </span>
  )

// What marks each stage on the conversion card (same order as STAGES)
const STAGE_ICONS: ReactNode[] = [
  <>
    <path d='M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z' />
    <circle cx='12' cy='12' r='3' />
  </>,
  <>
    <path d='M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2' />
    <circle cx='9' cy='7' r='4' />
    <path d='M19 8v6M22 11h-6' />
  </>,
  <>
    <path d='M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z' />
    <path d='m9 12 2 2 4-4' />
  </>
]

const STAGE_TONES = [
  'bg-sky-500/15 text-sky-600 dark:text-sky-400',
  'bg-violet-500/15 text-violet-600 dark:text-violet-400',
  'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
]

type ConversionMode = keyof typeof CONVERSION_HEIGHT

// The most the conversion card can show in the funnel's height: full (title, stages and the rates between them),
// steps (no title), rows (the rates beside the counts) or line (one line per stage, for very short slots), and how
// much space goes between two stages
const conversionMode = (scale: number): { mode: ConversionMode; space: number } => {
  const room = Math.floor(SCENE.height * scale) - STAGE_FLOAT * 2 - 2 // and the border

  for (const mode of ['full', 'steps', 'rows'] as const) {
    const { min, max } = mode === 'rows' ? STAGE_GAP : STAGE_LINK
    const space = Math.min(max, Math.floor((room - CONVERSION_HEIGHT[mode]) / 2))

    if (space >= min) return { mode, space }
  }

  return { mode: 'line', space: 4 }
}

const StageIcon = ({ index, small }: { index: number; small: boolean }) => (
  <span className={cn('bg-card relative shrink-0', small ? 'size-6 rounded-md' : 'size-7 rounded-lg')}>
    <span className={cn('grid size-full place-items-center rounded-[inherit]', STAGE_TONES[index])}>
      <svg
        viewBox='0 0 24 24'
        fill='none'
        stroke='currentColor'
        strokeWidth={2}
        strokeLinecap='round'
        strokeLinejoin='round'
        className={small ? 'size-3.5' : 'size-4'}
        aria-hidden='true'
      >
        {STAGE_ICONS[index]}
      </svg>
    </span>
  </span>
)

// 3-wide sizes: one floating card beside the funnel, the funnel's stages as steps joined by a line, with how many
// moved on between each two
const StageLabels = ({ stages, scale, still }: { stages: StageCount[]; scale: number; still: boolean }) => {
  const { mode, space } = conversionMode(scale)
  const line = mode === 'line'
  const steps = mode === 'full' || mode === 'steps'

  return (
    <div className='flex shrink-0 items-center' style={{ width: LABELS_WIDTH, height: SCENE.height * scale }}>
      <motion.div
        initial={{ y: STAGE_FLOAT }}
        animate={still ? { y: 0 } : { y: -STAGE_FLOAT }}
        transition={
          still ? { duration: 0 } : { duration: 2.6, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }
        }
        className='bg-card/95 w-full rounded-xl border p-3 shadow-md will-change-transform'
      >
        {mode === 'full' && (
          <div className='mb-3 flex h-4 items-center justify-between text-xs'>
            <p className='font-medium'>Conversion</p>
            <span className='text-muted-foreground flex items-center gap-1.5 text-[11px]'>
              <span className='relative flex size-1.5'>
                {!still && (
                  <motion.span
                    className='absolute inset-0 rounded-full bg-emerald-500'
                    initial={{ scale: 1, opacity: 0.6 }}
                    animate={{ scale: 2.4, opacity: 0 }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
                  />
                )}
                <span className='relative size-1.5 rounded-full bg-emerald-500' />
              </span>
              Live
            </span>
          </div>
        )}
        {/* the line that joins the steps, behind the icons */}
        <div className='relative flex flex-col' style={steps ? undefined : { gap: space }}>
          <span
            aria-hidden='true'
            className={cn('bg-border absolute w-px', line ? 'inset-y-3 left-3' : 'inset-y-3.5 left-3.5')}
          />
          {stages.map((stage, index) => (
            <div key={stage.label}>
              {steps && index > 0 && (
                <div className='flex items-center gap-2 pl-9 text-[10px]' style={{ height: space }}>
                  <Rate rate={stage.rate} />
                  <span className='text-muted-foreground'>moved on</span>
                </div>
              )}
              {line ? (
                <div className='flex h-7 items-center gap-2'>
                  <StageIcon index={index} small />
                  <div className='relative flex min-w-0 flex-1 items-center justify-between gap-2 text-xs'>
                    <span className='text-muted-foreground truncate'>{stage.label}</span>
                    <Count value={stage.value} className='font-semibold' />
                  </div>
                </div>
              ) : (
                <div className='flex h-9 items-center gap-2'>
                  <StageIcon index={index} small={false} />
                  <div className='min-w-0 flex-1'>
                    <p className='text-muted-foreground truncate text-[11px] leading-4'>{stage.label}</p>
                    {/* relative, so a number sliding out stays inside its row */}
                    <p className='relative flex items-center gap-1.5 text-sm leading-5 font-semibold'>
                      <Count value={stage.value} />
                      {!steps && <Rate rate={stage.rate} />}
                    </p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}

type FunnelCardProps = {
  stages: StageCount[]
  joined: number
  today: number
  showStages: boolean
  width: number
  height: number
}

// The stages (when they are not beside the funnel) and the people who just came out of it
const FunnelCard = ({ stages, joined, today, showStages, width, height }: FunnelCardProps) => {
  // padding 32 + title 20 + gap 12 (+ stages 3 x 32 + gap 12) + list title 16 + gap 8
  const used = 32 + 20 + 12 + (showStages ? 108 : 0) + 24

  // Rows that fit (none in very short cards, which then show just the stages)
  const rows = Math.min(avatars.length, Math.max(0, Math.floor((height - used + 8) / ROW_HEIGHT)))
  const recent = Array.from({ length: Math.min(rows, joined) }, (_, index) => joined - 1 - index)
  const showChart = height - used - rows * ROW_HEIGHT >= CHART_MIN_ROOM
  const days = [...WEEK, { day: TODAY.day, value: today }]
  const peak = Math.max(...days.map(day => day.value))

  return (
    <div
      className='bg-card flex shrink-0 flex-col gap-3 overflow-hidden rounded-xl border p-4 shadow-sm'
      style={{ width, height }}
    >
      <div className='flex shrink-0 items-center justify-between gap-2'>
        <p className='text-sm leading-5 font-semibold'>{showStages ? 'Funnel' : 'New members'}</p>
        <span className='text-muted-foreground text-xs'>This week</span>
      </div>

      {showStages && (
        <div className='flex shrink-0 flex-col gap-2'>
          {stages.map((stage, index) => (
            <div key={stage.label} className='relative flex h-6 items-center gap-2 text-xs'>
              {/* a narrowing bar, like the funnel */}
              <span className='bg-muted relative h-1.5 w-12 shrink-0 overflow-hidden rounded-full'>
                <span
                  className='bg-primary absolute inset-y-0 left-0 rounded-full'
                  style={{ width: `${100 - index * 33}%` }}
                />
              </span>
              <span className='text-muted-foreground flex-1 truncate'>{stage.label}</span>
              <Rate rate={stage.rate} />
              <Count value={stage.value} className='font-semibold' />
            </div>
          ))}
        </div>
      )}

      <div className={cn('flex min-h-0 flex-1 flex-col gap-2', rows === 0 && 'hidden')}>
        <p className='text-muted-foreground flex shrink-0 items-center gap-1.5 text-xs leading-4'>
          <span className='size-1.5 rounded-full bg-emerald-500' />
          Just joined
        </p>
        <ul className='relative flex flex-col gap-2'>
          <AnimatePresence initial={false} mode='popLayout'>
            {recent.map((sequence, index) => {
              const person = sequence % avatars.length
              const avatar = avatars[person]

              return (
                <motion.li
                  key={sequence}
                  layout
                  className='flex h-9 items-center gap-2.5'
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 12 }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                >
                  <Avatar className='size-7'>
                    <AvatarImage src={avatar.src} alt={avatar.alt} />
                    <AvatarFallback>{avatar.fallback}</AvatarFallback>
                  </Avatar>
                  <div className='min-w-0 flex-1'>
                    <p className='truncate text-xs leading-4 font-medium'>{avatar.name}</p>
                    <p className='text-muted-foreground truncate text-[11px] leading-4'>
                      Enrolled in {COURSES[person]}
                    </p>
                  </div>
                  <span
                    className={cn(
                      'shrink-0 rounded-md border px-1.5 text-[11px] leading-5 font-medium',
                      index === 0 && 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                    )}
                  >
                    {index === 0 ? 'New' : PLANS[person]}
                  </span>
                </motion.li>
              )
            })}
          </AnimatePresence>
        </ul>
      </div>

      {/* members per day this week, today's bar growing live */}
      {showChart && (
        <div className='flex shrink-0 flex-col gap-2' style={{ height: CHART_HEIGHT }}>
          <div className='flex items-center justify-between text-xs leading-4'>
            <span className='text-muted-foreground'>Joined per day</span>
            <span className='font-medium tabular-nums'>{today} today</span>
          </div>
          <div className='flex h-16 items-end gap-1.5'>
            {days.map((day, index) => (
              <span
                key={index}
                className={cn(
                  'flex-1 rounded-sm transition-[height] duration-300 ease-out',
                  index === days.length - 1 ? 'bg-primary' : 'bg-muted-foreground/20'
                )}
                style={{ height: `${(day.value / peak) * 100}%` }}
              />
            ))}
          </div>
          <div className='text-muted-foreground flex gap-1.5 text-[11px] leading-4'>
            {days.map((day, index) => (
              <span key={index} className={cn('flex-1 text-center', index === days.length - 1 && 'text-foreground')}>
                {day.day}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

const useSlotSize = () => {
  const ref = useRef<HTMLDivElement>(null)
  const [slot, setSlot] = useState({ width: 0, height: 0 })

  useEffect(() => {
    const element = ref.current

    if (!element) return

    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect

      setSlot(prev => (prev.width === width && prev.height === height ? prev : { width, height }))
    })

    observer.observe(element)

    return () => observer.disconnect()
  }, [])

  return { ref, slot }
}

const SignupFunnelIllustration = () => {
  const { ref, slot } = useSlotSize()
  const reduceMotion = useReducedMotion()
  const layout = getLayout(slot.width, slot.height)

  // The scene restarts when the layout changes (it moves in the tree), so the counts restart with it
  const elapsed = useElapsed(layout.kind !== 'original' && !reduceMotion, layout.kind)

  const counts = STAGES.map(stage => stage.base + passedBy(elapsed, stage.firstMs))

  const stages: StageCount[] = STAGES.map((stage, index) => ({
    label: stage.label,
    value: counts[index],
    rate: index === 0 ? undefined : (counts[index] / counts[index - 1]) * 100
  }))

  const newMembers = passedBy(elapsed, STAGES[2].firstMs)
  const joined = JOIN_HISTORY + newMembers

  // 1x1 keeps the original's full width (scaled down only when the slot is shorter than it)
  const sceneWidth = layout.kind === 'original' && slot.width ? slot.width / layout.scale : SCENE.width

  const scene = (
    <ScaledBox
      width={sceneWidth}
      height={SCENE.height}
      scale={layout.scale}
      className={layout.kind === 'original' ? undefined : 'overflow-hidden rounded-xl border'}
    >
      <FunnelScene />
    </ScaledBox>
  )

  return (
    <div
      ref={ref}
      data-layout={layout.kind}
      className={cn(
        'relative flex size-full items-center justify-center',
        layout.kind === 'stack' && 'flex-col justify-start'
      )}
      style={layout.kind === 'original' ? undefined : { padding: PADDING, gap: layout.labels ? LABELS_GAP : GAP }}
    >
      {layout.kind === 'original' ? (
        scene
      ) : (
        <>
          {layout.labels && <StageLabels stages={stages} scale={layout.scale} still={!!reduceMotion} />}
          {scene}
          <FunnelCard
            stages={stages}
            joined={joined}
            today={TODAY.base + newMembers}
            showStages={!layout.labels}
            width={layout.card.width}
            height={layout.card.height}
          />
        </>
      )}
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
    <div className='flex min-h-0 flex-1 overflow-hidden'>
      <SignupFunnelIllustration />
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
