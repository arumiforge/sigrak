'use client'

// React Imports
import { useEffect, useRef, useState, type ReactNode } from 'react'

// Third-party Imports
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

// Component Imports
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import { PhoneFrame, StatTiles, Trend } from '@/components/shadcn-studio/illustrations/miscellaneous/phone-frame'

// Util Imports
import { cn } from '@/lib/utils'

type IllustrationSize = '1x1' | '2x1' | '3x1' | '1x2' | '2x2' | '3x2'

const STATS = [
  { label: 'Monthly', value: '$320' },
  { label: 'Time left', value: '4 months' }
]

const RADIUS = 56
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

type SavingsGoalProps = {
  name?: string
  saved?: number
  goal?: number
  stats?: { label: string; value: string }[]
}

// Rendered on its own at 1x1 and as the centre piece of every other size, where `saved` and `stats` come from the
// live deposits below
const SavingsGoalPhone = ({ name = 'Japan trip', saved = 2840, goal = 4000, stats = STATS }: SavingsGoalProps) => {
  const progress = Math.min(saved / goal, 1)

  return (
    <PhoneFrame>
      <p className='mb-4 text-sm font-medium'>{name}</p>

      <div className='text-muted-foreground flex items-center gap-1.5 text-xs'>
        Saved <Trend value={`${Math.round(progress * 100)}%`} />
      </div>

      <div className='relative mx-auto mt-4 size-32.5'>
        <svg viewBox='0 0 132 132' className='size-full -rotate-90'>
          <circle cx='66' cy='66' r={RADIUS} fill='none' strokeWidth='12' className='stroke-muted' />
          <circle
            cx='66'
            cy='66'
            r={RADIUS}
            fill='none'
            strokeWidth='12'
            strokeLinecap='round'
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={CIRCUMFERENCE * (1 - progress)}
            className='stroke-emerald-500 transition-[stroke-dashoffset] duration-700'
          />
        </svg>
        <div className='absolute inset-0 flex flex-col items-center justify-center'>
          <span className='text-2xl font-bold tracking-tight tabular-nums'>${saved.toLocaleString()}</span>
          <span className='text-muted-foreground text-xs'>of ${goal.toLocaleString()}</span>
        </div>
      </div>

      <StatTiles items={stats} />
    </PhoneFrame>
  )
}

// The live savings story the side cards tell. Every DEPOSIT_MS a new deposit lands; after the last one (which takes
// the goal past 75%) it holds for a moment and starts over.
const MONTHLY = 320
const DEPOSIT_MS = 3200
const RESET_HOLD_MS = 4000

type Deposit = { id: number; label: string; date: string; amount: number }

const HISTORY: Deposit[] = [
  { id: 1, label: 'Auto-save', date: 'Oct 1', amount: 320 },
  { id: 2, label: 'Round-ups', date: 'Sep 27', amount: 22 },
  { id: 3, label: 'Auto-save', date: 'Sep 1', amount: 320 },
  { id: 4, label: 'Cashback', date: 'Aug 19', amount: 35 }
]

const INCOMING: Deposit[] = [
  { id: 11, label: 'Round-ups', date: 'Oct 24', amount: 18 },
  { id: 12, label: 'Weekly transfer', date: 'Oct 25', amount: 80 },
  { id: 13, label: 'Round-ups', date: 'Oct 27', amount: 24 },
  { id: 14, label: 'Cashback', date: 'Oct 28', amount: 38 },
  { id: 15, label: 'Weekly transfer', date: 'Oct 30', amount: 80 }
]

// Deposits per month (May to October); October grows with the incoming deposits
const MONTHS = ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct']
const PAST_MONTHS = [300, 340, 320, 355, 342]

const MILESTONES = [
  { share: 0.25, reached: 'Jun 12' },
  { share: 0.5, reached: 'Aug 30' },
  { share: 0.75 },
  { share: 1 }
]

const money = (value: number) => `$${value.toLocaleString()}`

const monthsLeft = (saved: number, goal: number) => Math.max(0, Math.ceil((goal - saved) / MONTHLY))

// Month the goal is reached at the monthly pace, counted from October 2026
const finishLabel = (saved: number, goal: number) =>
  new Date(2026, 9 + monthsLeft(saved, goal), 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })

type Savings = { saved: number; goal: number; deposits: Deposit[]; landed: number }

// Runs the deposit loop. `landed` is how many of INCOMING have arrived. Off when `live` is false (1x1, reduced motion).
const useLiveSavings = (startSaved: number, goal: number, live: boolean): Savings => {
  const [landed, setLanded] = useState(0)

  useEffect(() => {
    if (!live) {
      setLanded(0)

      return
    }

    const done = landed >= INCOMING.length
    const timer = setTimeout(() => setLanded(done ? 0 : landed + 1), done ? RESET_HOLD_MS : DEPOSIT_MS)

    return () => clearTimeout(timer)
  }, [landed, live])

  const arrived = INCOMING.slice(0, landed)

  return {
    saved: startSaved + arrived.reduce((sum, deposit) => sum + deposit.amount, 0),
    goal,
    deposits: [...arrived].reverse().concat(HISTORY),
    landed
  }
}

type PanelProps = { title: string; aside?: ReactNode; className?: string; children: ReactNode }

const Panel = ({ title, aside, className, children }: PanelProps) => (
  <div
    className={cn(
      'bg-card border-border/60 hover:border-primary/30 flex min-w-0 flex-col gap-2.5 rounded-xl border p-3 text-xs transition-colors',
      className
    )}
  >
    <div className='text-muted-foreground flex shrink-0 items-center justify-between gap-2 text-[11px] font-medium tracking-wide uppercase'>
      <span>{title}</span>
      {aside}
    </div>
    {children}
  </div>
)

const CheckIcon = ({ className }: { className?: string }) => (
  <svg viewBox='0 0 16 16' fill='none' className={className} aria-hidden='true'>
    <path
      d='m4 8.5 2.5 2.5L12 5.5'
      stroke='currentColor'
      strokeWidth='2'
      strokeLinecap='round'
      strokeLinejoin='round'
    />
  </svg>
)

// The four milestones: reached ones are ticked with their date, the next shows what is left, the last its finish month
const MilestonesCard = ({ savings, className }: { savings: Savings; className?: string }) => {
  const { saved, goal } = savings
  const nextIndex = MILESTONES.findIndex(milestone => saved < milestone.share * goal)

  return (
    <Panel
      title='Milestones'
      aside={
        <span className='font-mono tracking-normal tabular-nums'>{Math.round(Math.min(saved / goal, 1) * 100)}%</span>
      }
      className={className}
    >
      <ul className='relative flex flex-col gap-1.5'>
        <span className='bg-border absolute top-3.5 bottom-3.5 left-2.5 w-px' aria-hidden='true' />
        {MILESTONES.map((milestone, index) => {
          const target = milestone.share * goal
          const reached = saved >= target
          const next = index === nextIndex

          return (
            <li key={milestone.share} className='relative flex h-7 items-center gap-2.5'>
              <span
                className={cn(
                  'ring-card flex size-5 shrink-0 items-center justify-center rounded-full ring-4 transition-colors duration-500',
                  reached ? 'bg-emerald-500 text-white' : next ? 'bg-card border-2 border-emerald-500' : 'bg-muted'
                )}
              >
                <AnimatePresence>
                  {reached && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 22 }}
                    >
                      <CheckIcon className='size-3' />
                    </motion.span>
                  )}
                </AnimatePresence>
              </span>
              <span
                className={cn(
                  'min-w-0 flex-1 truncate',
                  reached || next ? 'text-foreground font-medium' : 'text-muted-foreground'
                )}
              >
                {milestone.share * 100}% · {money(target)}
              </span>
              <span className='text-muted-foreground shrink-0 font-mono tabular-nums'>
                {reached
                  ? (milestone.reached ?? 'Just now')
                  : next
                    ? `${money(target - saved)} to go`
                    : finishLabel(saved, goal)}
              </span>
            </li>
          )
        })}
      </ul>
    </Panel>
  )
}

// Six months of bars (this month grows live) and the latest deposits, the newest sliding in on top
const DepositsCard = ({ savings, rows = 2, className }: { savings: Savings; rows?: number; className?: string }) => {
  const reduceMotion = useReducedMotion()
  const october = MONTHLY + INCOMING.slice(0, savings.landed).reduce((sum, deposit) => sum + deposit.amount, 0)
  const months = [...PAST_MONTHS, october]
  const max = Math.max(...months) * 1.1

  return (
    <Panel
      title='Deposits'
      aside={
        <span className='font-mono tracking-normal text-emerald-600 normal-case tabular-nums dark:text-emerald-400'>
          +{money(october)} Oct
        </span>
      }
      className={className}
    >
      <div className='flex h-14 shrink-0 items-stretch gap-1.5'>
        {months.map((value, index) => {
          const current = index === months.length - 1

          return (
            <div key={MONTHS[index]} className='flex min-w-0 flex-1 flex-col gap-1'>
              <div className='relative min-h-0 flex-1'>
                <div
                  className={cn(
                    'absolute bottom-0 left-1/2 w-4 -translate-x-1/2 rounded-t-[3px] transition-[height] duration-700',
                    current ? 'bg-emerald-500' : 'bg-emerald-500/25'
                  )}
                  style={{ height: `${(value / max) * 100}%` }}
                />
              </div>
              <span className='text-muted-foreground text-center text-[10px] leading-none'>{MONTHS[index]}</span>
            </div>
          )
        })}
      </div>
      <ul className='flex flex-col'>
        <AnimatePresence initial={false}>
          {savings.deposits.slice(0, rows).map(deposit => (
            <motion.li
              key={deposit.id}
              layout={!reduceMotion}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className='flex h-7 items-center gap-2.5'
            >
              <span className='min-w-0 flex-1 truncate'>
                <span className='text-foreground font-medium'>{deposit.label}</span>
                <span className='text-muted-foreground'> · {deposit.date}</span>
              </span>
              <span className='shrink-0 font-mono font-medium text-emerald-600 tabular-nums dark:text-emerald-400'>
                +{money(deposit.amount)}
              </span>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </Panel>
  )
}

// A slim strip under the full phone (1x2): progress from the last milestone to the next one
const NextMilestoneStrip = ({ savings }: { savings: Savings }) => {
  const { saved, goal } = savings
  const nextIndex = MILESTONES.findIndex(milestone => saved < milestone.share * goal)
  const next = MILESTONES[nextIndex === -1 ? MILESTONES.length - 1 : nextIndex]
  const from = nextIndex > 0 ? MILESTONES[nextIndex - 1].share * goal : 0
  const to = next.share * goal
  const share = nextIndex === -1 ? 1 : (saved - from) / (to - from)

  return (
    <div className='bg-card border-border/60 flex w-70 flex-col gap-2 rounded-xl border p-3 text-xs'>
      <div className='flex items-center justify-between gap-2'>
        <span className='text-muted-foreground'>
          Next milestone <span className='text-foreground font-medium'>{next.share * 100}%</span>
        </span>
        <span className='text-foreground font-mono tabular-nums'>
          {nextIndex === -1 ? 'Reached' : `${money(to - saved)} to go`}
        </span>
      </div>
      <div className='bg-muted h-1.5 overflow-hidden rounded-full'>
        <div
          className='h-full rounded-full bg-emerald-500 transition-[width] duration-700'
          style={{ width: `${share * 100}%` }}
        />
      </div>
    </div>
  )
}

// Minimum slot sizes (measured in the browser) for each layout. The phone is 280px wide and 372px tall; in the
// one-row slots it is cropped at the bottom.
// Where the progress ring ends inside the phone; the 1x1 slot is shorter, so the phone is scaled down until the whole
// ring shows
const RING_BOTTOM = 272

const MIN_SIZE = {
  twoCol: 580,
  threeCol: 830,
  tall: 400,
  tallNarrow: 470
} as const

const pickSize = (width: number, height: number): IllustrationSize => {
  const columns = width >= MIN_SIZE.threeCol ? 3 : width >= MIN_SIZE.twoCol ? 2 : 1
  const tall = height >= (columns === 1 ? MIN_SIZE.tallNarrow : MIN_SIZE.tall)

  return `${columns}x${tall ? 2 : 1}` as IllustrationSize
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

  return { ref, size: pickSize(slot.width, slot.height), height: slot.height }
}

type CompositionProps = { phone: ReactNode; savings: Savings }

const SIDE_CARD = 'w-60 shrink-0'

// One composition per grid size, with at most one card on each side so the phone stays the focus
const compositions: Record<Exclude<IllustrationSize, '1x1'>, (props: CompositionProps) => ReactNode> = {
  '2x1': ({ phone, savings }) => (
    <div className='flex h-full w-full items-start justify-evenly gap-8'>
      {phone}
      <DepositsCard savings={savings} className={cn(SIDE_CARD, 'self-center')} />
    </div>
  ),

  '3x1': ({ phone, savings }) => (
    <div className='flex h-full w-full items-start justify-between gap-8'>
      <MilestonesCard savings={savings} className={cn(SIDE_CARD, 'self-center')} />
      {phone}
      <DepositsCard savings={savings} className={cn(SIDE_CARD, 'self-center')} />
    </div>
  ),

  '1x2': ({ phone, savings }) => (
    <div className='flex w-full flex-col items-center gap-4'>
      {phone}
      <NextMilestoneStrip savings={savings} />
    </div>
  ),

  '2x2': ({ phone, savings }) => (
    <div className='flex w-full items-center justify-evenly gap-8'>
      {phone}
      <DepositsCard savings={savings} rows={4} className={SIDE_CARD} />
    </div>
  ),

  '3x2': ({ phone, savings }) => (
    <div className='flex w-full items-center justify-between gap-8'>
      <MilestonesCard savings={savings} className={SIDE_CARD} />
      {phone}
      <DepositsCard savings={savings} rows={4} className={SIDE_CARD} />
    </div>
  )
}

const SavingsGoalIllustration = ({ name = 'Japan trip', saved = 2840, goal = 4000, stats }: SavingsGoalProps) => {
  const { ref, size, height } = useSlotSize()
  const reduceMotion = useReducedMotion()
  const savings = useLiveSavings(saved, goal, size !== '1x1' && !reduceMotion)

  // The phone follows the live total; "Time left" is recounted from it
  const liveStats = stats ?? [
    { label: 'Monthly', value: money(MONTHLY) },
    { label: 'Time left', value: `${monthsLeft(savings.saved, goal)} months` }
  ]

  const phone = (
    <div className='shrink-0'>
      <SavingsGoalPhone name={name} saved={savings.saved} goal={goal} stats={liveStats} />
    </div>
  )

  return (
    <div
      ref={ref}
      data-size={size}
      className={cn(
        'relative size-full',
        size !== '1x1' && 'flex justify-center',
        (size === '2x2' || size === '3x2' || size === '1x2') && 'items-center'
      )}
    >
      {size === '1x1' ? (
        <div style={{ scale: height ? Math.min(1, height / RING_BOTTOM) : 1, transformOrigin: 'top center' }}>
          <SavingsGoalPhone name={name} saved={saved} goal={goal} stats={stats} />
        </div>
      ) : (
        compositions[size]({ phone, savings })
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
      <SavingsGoalIllustration />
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
