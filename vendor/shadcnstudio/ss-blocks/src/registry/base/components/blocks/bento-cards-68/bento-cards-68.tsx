'use client'

// React Imports
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'

// Third-party Imports
import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type MotionValue
} from 'motion/react'

// Component Imports
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import { SparklesCore } from '@/components/shadcn-studio/illustrations/miscellaneous/sparkles-core'

// Util Imports
import { cn } from '@/lib/utils'

type BeamType = {
  top: number
  delay: number
  repeatDelay: number
}

const Beam = ({ beam, width }: { beam: BeamType; width: number }) => {
  const id = useId()
  const shouldReduceMotion = useReducedMotion()
  const { top, delay, repeatDelay } = beam

  return (
    <svg
      width={width}
      height='1'
      viewBox={`0 0 ${width} 1`}
      fill='none'
      xmlns='http://www.w3.org/2000/svg'
      className='absolute inset-x-0 w-full'
      style={{ top }}
    >
      <path d={`M0 0.5H${width}`} stroke={`url(#beam-gradient-${id})`} />
      <defs>
        <motion.linearGradient
          id={`beam-gradient-${id}`}
          gradientUnits='userSpaceOnUse'
          initial={{ x1: '0%', x2: '-10%', y1: 0, y2: 0 }}
          animate={shouldReduceMotion ? undefined : { x1: '110%', x2: '100%', y1: 0, y2: 0 }}
          transition={{ duration: 0.5, ease: 'linear', repeat: Infinity, delay, repeatDelay }}
        >
          <stop stopColor='var(--primary)' stopOpacity='0' />
          <stop stopColor='var(--primary)' />
          <stop offset='1' stopColor='var(--primary)' stopOpacity='0' />
        </motion.linearGradient>
      </defs>
    </svg>
  )
}

// The original illustration, unchanged (shown in 1x1)
const OriginalFlyer = () => {
  const [width, setWidth] = useState(0)
  const [beams, setBeams] = useState<BeamType[]>([])
  const shouldReduceMotion = useReducedMotion()
  const travel = width * 0.7

  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = containerRef.current

    if (!element) return

    const update = () => {
      const { clientWidth, clientHeight } = element
      const count = Math.floor(clientHeight / 10)

      setWidth(clientWidth)
      setBeams(
        Array.from({ length: count }, (_, i) => ({
          top: (i + 1) * (clientHeight / (count + 1)),
          delay: Math.random() * 0.8 + 0.2,
          repeatDelay: Math.random() + 1
        }))
      )
    }

    update()

    const observer = new ResizeObserver(update)

    observer.observe(element)

    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={containerRef}
      className='relative flex size-full max-h-31 max-w-118 items-center justify-center overflow-hidden'
      aria-hidden='true'
    >
      <div className='absolute inset-0 overflow-hidden'>
        <motion.div
          animate={shouldReduceMotion ? undefined : { translateX: ['-50%', '0%'] }}
          transition={{ duration: 10, ease: 'linear', repeat: Infinity }}
          className='flex h-full w-[200%]'
        >
          <SparklesCore minSize={0.4} maxSize={1} particleDensity={500} className='size-full' />
          <SparklesCore minSize={0.4} maxSize={1} particleDensity={500} className='size-full' />
        </motion.div>
      </div>

      {beams.map((beam, i) => (
        <Beam key={i} beam={beam} width={width} />
      ))}

      <motion.div
        initial={{ x: -travel, opacity: 0 }}
        animate={
          shouldReduceMotion
            ? { x: 0, opacity: 1 }
            : { x: [-travel, -travel * 0.08, travel * 0.08, travel], opacity: [0, 1, 1, 0] }
        }
        transition={{
          x: {
            duration: 9,
            times: [0, 0.3, 0.7, 1],
            ease: [[0.22, 0.61, 0.36, 1], 'linear', [0.64, 0, 0.78, 0.39]],
            repeat: Infinity,
            repeatDelay: 1
          },
          opacity: {
            duration: 9,
            times: [0, 0.12, 0.88, 1],
            ease: 'linear',
            repeat: Infinity,
            repeatDelay: 1
          }
        }}
        className='relative z-10'
      >
        <motion.div
          animate={shouldReduceMotion ? undefined : { y: [0, -4, 0, 4, 0] }}
          transition={{ duration: 3, ease: 'easeInOut', repeat: Infinity }}
        >
          <motion.img
            src='https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-97.png?height=154&format=auto'
            alt=''
            loading='lazy'
            animate={shouldReduceMotion ? undefined : { x: [0, -0.75, 0.75, -0.75, 0], y: [0, 0.75, -0.75, 0.75, 0] }}
            transition={{ duration: 0.3, ease: 'easeInOut', repeat: Infinity }}
            className='h-19.25 scale-80'
          />
        </motion.div>
      </motion.div>
    </div>
  )
}

/* The bigger sizes. One centred scene about completing a task:
   - the flight band through the middle: beams and sparkles, exactly as tall as the original (124px), the flyer on it
   - a checkpoint ring in the centre (dashed, slowly turning) that the flyer flies through, with a ripple as it passes
   - two floating cards: the task (its progress bar fills as the flyer comes in) and its status, which flips from
     "In progress" to "Completed" the moment the flyer crosses the ring
   - a dot grid fading out from the centre behind it all
   Each time the flyer comes round again it brings the next task. */

const TASKS = [
  { title: 'Ship v2.4', steps: 5 },
  { title: 'Fix login bug', steps: 3 },
  { title: 'Migrate database', steps: 6 },
  { title: 'Write release notes', steps: 4 },
  { title: 'Onboard new team', steps: 5 },
  { title: 'Refactor billing API', steps: 6 }
]

// When the bigger layout is used and how the scene is sized (measured in the browser)
const WIDE_MIN_WIDTH = 600 // 2x1 / 3x1 / 2x2 / 3x2: the cards left and right of the ring
const TALL_MIN_HEIGHT = 440 // 1x2: the cards above and below the ring
const BAND_HEIGHT = 124 // the original's height (max-h-31): the beams and sparkles stay in this band
const RING_SIZE = 168

const STAGES = {
  side: {
    width: 600,
    height: 260,
    cards: [
      { x: -196, y: -78 },
      { x: 196, y: 78 }
    ]
  },
  stack: {
    width: 300,
    height: 420,
    cards: [
      { x: 0, y: -158 },
      { x: 0, y: 158 }
    ]
  }
} as const

const MAX_SCALE = 1.3
const CARD_HALF = { width: 96, height: 42 } // the cards are 192 x up to 84 (measured)
const FLYER_HALF_HEIGHT = 35 // the flyer (61.6px) plus its bob
const CARD_CLEARANCE = 8 // between a card (including its float) and the flyer's path or the slot edge
const EDGE = 8
const MAX_BEAMS = Math.floor(BAND_HEIGHT / 10) // same count as the original in its 124px
const DURATION_LABEL = '2.7s' // the flyer reaches the ring 2.7 s into its flight

// Dot grid with a soft glow, both fading out from the centre
const DOT_COLOR = 'color-mix(in srgb, var(--foreground) 12%, transparent)'
const GLOW_COLOR = 'color-mix(in srgb, var(--primary) 10%, transparent)'
const BG_FADE = 'radial-gradient(ellipse at center, black 30%, transparent 75%)'

const BG_STYLE = {
  backgroundImage: `radial-gradient(ellipse 40% 45% at 50% 50%, ${GLOW_COLOR}, transparent 100%), radial-gradient(circle, ${DOT_COLOR} 1px, transparent 1.2px)`,
  backgroundSize: '100% 100%, 16px 16px',
  backgroundPosition: 'center',
  maskImage: BG_FADE,
  WebkitMaskImage: BG_FADE
}

const LineIcon = ({ children, className }: { children: ReactNode; className?: string }) => (
  <svg
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    strokeWidth={2}
    strokeLinecap='round'
    strokeLinejoin='round'
    className={className}
    aria-hidden='true'
  >
    {children}
  </svg>
)

const Floating = ({ index, still, children }: { index: number; still: boolean; children: ReactNode }) => (
  <motion.div
    initial={{ y: 0 }}
    animate={still ? undefined : { y: -4 }}
    transition={{
      duration: 2.2 + index * 0.5,
      delay: index * 0.6,
      repeat: Infinity,
      repeatType: 'mirror',
      ease: 'easeInOut'
    }}
    className='will-change-transform'
  >
    {children}
  </motion.div>
)

// A value that slides in when it changes
const Swap = ({ value, children, className }: { value: string | number; children: ReactNode; className?: string }) => (
  <AnimatePresence mode='popLayout' initial={false}>
    <motion.span
      key={value}
      className={cn('inline-block', className)}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
    >
      {children}
    </motion.span>
  </AnimatePresence>
)

type TaskCardProps = { title: string; steps: number; step: number; bar: MotionValue<string> }

const TaskCard = ({ title, steps, step, bar }: TaskCardProps) => (
  <div className='bg-card/95 flex w-48 flex-col gap-2.5 rounded-xl border p-3 shadow-md'>
    <div className='flex items-center gap-2.5'>
      <span className='bg-primary/10 text-primary grid size-8 shrink-0 place-items-center rounded-lg'>
        <LineIcon className='size-4'>
          <path d='M9 6h11M9 12h11M9 18h11M4 6l.8.8L6.5 5M4 12l.8.8 1.7-1.8M4 18h.01' />
        </LineIcon>
      </span>
      <div className='min-w-0 flex-1'>
        <p className='text-muted-foreground text-[11px] leading-4'>Task</p>
        <p className='relative truncate text-sm leading-5 font-medium'>
          <Swap value={title} className='max-w-full truncate align-top'>
            {title}
          </Swap>
        </p>
      </div>
    </div>
    <div className='flex items-center gap-2'>
      <span className='bg-muted h-1.5 flex-1 overflow-hidden rounded-full'>
        <motion.span className='bg-primary block h-full rounded-full' style={{ width: bar }} />
      </span>
      <span className='text-muted-foreground text-[11px] leading-4 tabular-nums'>
        {step}/{steps}
      </span>
    </div>
  </div>
)

const StatusCard = ({ done, still }: { done: boolean; still: boolean }) => (
  <div className='bg-card/95 flex w-48 items-center gap-2.5 rounded-xl border p-3 shadow-md'>
    <span className='relative grid size-8 shrink-0 place-items-center'>
      <AnimatePresence mode='wait' initial={false}>
        {done ? (
          <motion.span
            key='done'
            className='grid size-8 place-items-center rounded-full bg-emerald-500 text-white'
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            transition={{ type: 'spring', stiffness: 500, damping: 22 }}
          >
            <LineIcon className='size-4'>
              <path d='M5 12.5l4.5 4.5L19 7.5' />
            </LineIcon>
          </motion.span>
        ) : (
          <motion.span
            key='pending'
            className={cn(
              'border-muted-foreground/25 border-t-primary size-6 rounded-full border-2',
              !still && 'animate-spin'
            )}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          />
        )}
      </AnimatePresence>
    </span>
    <div className='min-w-0 flex-1'>
      <p className='relative truncate text-sm leading-5 font-medium'>
        <Swap value={done ? 'done' : 'pending'}>{done ? 'Completed' : 'In progress'}</Swap>
      </p>
      <p className='text-muted-foreground truncate text-[11px] leading-4'>
        {done ? `Finished in ${DURATION_LABEL}` : 'Working on it…'}
      </p>
    </div>
  </div>
)

// The checkpoint in the centre: a slowly turning dashed ring, a faint inner ring, and a ripple as the flyer passes
const Checkpoint = ({ done, round, still }: { done: boolean; round: number; still: boolean }) => (
  <div className='pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2'>
    <div className='relative' style={{ width: RING_SIZE, height: RING_SIZE }}>
      <motion.span
        className='border-foreground/20 absolute inset-0 rounded-full border border-dashed'
        animate={still ? undefined : { rotate: 360 }}
        transition={{ duration: 40, ease: 'linear', repeat: Infinity }}
      />
      <span
        className={cn(
          'absolute inset-[18%] rounded-full border transition-colors duration-500',
          done ? 'border-emerald-500/40 bg-emerald-500/5' : 'border-foreground/10 bg-primary/3'
        )}
      />
      <AnimatePresence>
        {done && !still && (
          <motion.span
            key={round}
            className='absolute inset-[18%] rounded-full border-2 border-emerald-500'
            initial={{ scale: 1, opacity: 0.7 }}
            animate={{ scale: 1.9, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
          />
        )}
      </AnimatePresence>
    </div>
  </div>
)

const ExtendedFlyer = ({ width, height }: { width: number; height: number }) => {
  const reduceMotion = useReducedMotion()
  const still = !!reduceMotion
  const stage = width >= WIDE_MIN_WIDTH ? STAGES.side : STAGES.stack

  // The cards' scale: fits the stage, and in short side slots a card must fit between the path and the edge
  const pathRoom = (height / 2 - FLYER_HALF_HEIGHT - CARD_CLEARANCE * 2) / (CARD_HALF.height * 2)

  const scale = Math.min(
    MAX_SCALE,
    (width - EDGE * 2) / stage.width,
    (height - EDGE * 2) / stage.height,
    stage === STAGES.side ? pathRoom : MAX_SCALE
  )

  const travel = width * 0.7

  const [beams, setBeams] = useState<BeamType[]>([])

  useEffect(() => {
    setBeams(
      Array.from({ length: MAX_BEAMS }, (_, i) => ({
        top: (i + 1) * (BAND_HEIGHT / (MAX_BEAMS + 1)),
        delay: Math.random() * 0.8 + 0.2,
        repeatDelay: Math.random() + 1
      }))
    )
  }, [])

  // The flight runs on motion values (same keyframes and timing as the original), so the cards can follow it
  const x = useMotionValue(-travel)
  const opacity = useMotionValue(0)
  const bar = useTransform(x, [-travel, 0], ['4%', '100%'], { clamp: true })
  const [progress, setProgress] = useState({ step: 0, done: false, round: 0 })
  const lastX = useRef(-travel)
  const task = TASKS[progress.round % TASKS.length]

  useEffect(() => {
    if (still) {
      x.set(0)
      opacity.set(1)

      return
    }

    const flight = animate(x, [-travel, -travel * 0.08, travel * 0.08, travel], {
      duration: 9,
      times: [0, 0.3, 0.7, 1],
      ease: [[0.22, 0.61, 0.36, 1], 'linear', [0.64, 0, 0.78, 0.39]],
      repeat: Infinity,
      repeatDelay: 1
    })

    const fade = animate(opacity, [0, 1, 1, 0], {
      duration: 9,
      times: [0, 0.12, 0.88, 1],
      ease: 'linear',
      repeat: Infinity,
      repeatDelay: 1
    })

    return () => {
      flight.stop()
      fade.stop()
    }
  }, [travel, still, x, opacity])

  // Steps fill in as the flyer comes in; it is done once its centre crosses the ring; a new round (the flyer jumps
  // back to the left, while hidden) brings the next task
  useMotionValueEvent(x, 'change', latest => {
    const newRound = latest < lastX.current - travel
    const done = latest >= 0
    const steps = TASKS[(progress.round + (newRound ? 1 : 0)) % TASKS.length].steps
    const step = done ? steps : Math.min(steps - 1, Math.floor(Math.max(0, (latest + travel) / travel) * steps))

    lastX.current = latest
    setProgress(prev =>
      newRound
        ? { step, done, round: prev.round + 1 }
        : prev.step === step && prev.done === done
          ? prev
          : { ...prev, step, done }
    )
  })

  return (
    <div className='relative size-full overflow-hidden' aria-hidden='true'>
      <div className='pointer-events-none absolute inset-0' style={BG_STYLE} />

      <Checkpoint done={progress.done} round={progress.round} still={still} />

      {/* the flight band: the original's height, centred, fading out at the sides */}
      <div
        className='absolute inset-x-0 top-1/2 -translate-y-1/2 overflow-hidden'
        style={{
          height: BAND_HEIGHT,
          maskImage: 'linear-gradient(to right, transparent, black 12%, black 88%, transparent)',
          WebkitMaskImage: 'linear-gradient(to right, transparent, black 12%, black 88%, transparent)'
        }}
      >
        <motion.div
          animate={still ? undefined : { translateX: ['-50%', '0%'] }}
          transition={{ duration: 10, ease: 'linear', repeat: Infinity }}
          className='flex h-full w-[200%]'
        >
          <SparklesCore minSize={0.4} maxSize={1} particleDensity={500} className='size-full' />
          <SparklesCore minSize={0.4} maxSize={1} particleDensity={500} className='size-full' />
        </motion.div>
        {beams.map((beam, i) => (
          <Beam key={i} beam={beam} width={width} />
        ))}
      </div>

      {/* the flyer on the band */}
      <div className='absolute inset-0 z-10 flex items-center justify-center'>
        <motion.div style={{ x, opacity }}>
          <motion.div
            animate={still ? undefined : { y: [0, -4, 0, 4, 0] }}
            transition={{ duration: 3, ease: 'easeInOut', repeat: Infinity }}
          >
            <motion.img
              src='https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-97.png?height=154&format=auto'
              alt=''
              loading='lazy'
              animate={still ? undefined : { x: [0, -0.75, 0.75, -0.75, 0], y: [0, 0.75, -0.75, 0.75, 0] }}
              transition={{ duration: 0.3, ease: 'easeInOut', repeat: Infinity }}
              className='h-19.25 scale-80'
            />
          </motion.div>
        </motion.div>
      </div>

      {/* the two floating cards, placed around the ring (scaled with the scene) */}
      {stage.cards.map((place, index) => {
        // Keep each card clear of the ring (sideways) and of the flyer's path (up and down), however short the slot
        const halfWidth = CARD_HALF.width * scale
        const halfHeight = CARD_HALF.height * scale

        // Rounded to whole pixels, so the cards never sit between pixels (which softens their text)
        const offsetX = Math.round(
          place.x && Math.sign(place.x) * Math.max(Math.abs(place.x) * scale, RING_SIZE / 2 + halfWidth + 12)
        )

        const offsetY = Math.round(
          Math.sign(place.y) *
            Math.min(
              height / 2 - halfHeight - CARD_CLEARANCE,
              Math.max(Math.abs(place.y) * scale, FLYER_HALF_HEIGHT + halfHeight + CARD_CLEARANCE)
            )
        )

        return (
          <div
            key={index}
            className='absolute top-1/2 left-1/2 z-20 flex size-0 items-center justify-center'
            style={{ marginLeft: offsetX, marginTop: offsetY }}
          >
            {/* zoom (not the scale transform) lays the card out at its real size, so its text and borders are
                drawn crisply at that size instead of being stretched. Rounded so the card is a whole number of
                pixels wide, and centred by flex (not a -50% translate), so it rests on whole pixels. */}
            <div className='shrink-0' style={{ zoom: Math.round(CARD_HALF.width * scale) / CARD_HALF.width }}>
              <Floating index={index} still={still}>
                {index === 0 ? (
                  <TaskCard title={task.title} steps={task.steps} step={progress.step} bar={bar} />
                ) : (
                  <StatusCard done={progress.done} still={still} />
                )}
              </Floating>
            </div>
          </div>
        )
      })}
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

const TaskFlyerIllustration = () => {
  const { ref, slot } = useSlotSize()
  const extended = slot.width >= WIDE_MIN_WIDTH || slot.height >= TALL_MIN_HEIGHT

  return (
    <div ref={ref} className='relative flex size-full items-center justify-center'>
      {extended ? <ExtendedFlyer width={slot.width} height={slot.height} /> : <OriginalFlyer />}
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
      <TaskFlyerIllustration />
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
