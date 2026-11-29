'use client'

// React Imports
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react'

// Third-party Imports
import { animate, AnimatePresence, motion, useReducedMotion } from 'motion/react'

// Component Imports
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PhoneFrame, StatTiles } from '@/components/shadcn-studio/illustrations/miscellaneous/phone-frame'

// Util Imports
import { cn } from '@/lib/utils'

const ARC = 'M12 90 A73 73 0 0 1 158 90'

const STATS = [
  { label: 'Humidity', value: '48%' },
  { label: 'Energy today', value: '2.4 kWh' }
]

const MIN = 10
const MAX = 30

type Mode = 'away' | 'comfort' | 'eco'

type ThermostatProps = {
  room?: string
  temperature?: number
  stats?: { label: string; value: string }[]

  // Drive the mode tabs and the heating badge from outside. Left out, the phone is the original.
  mode?: Mode
  heating?: boolean

  // Called when a mode tab is clicked (only used together with `mode`)
  onModeChange?: (mode: Mode) => void
}

const Thermostat = ({
  room = 'Living room',
  temperature = 21.5,
  stats = STATS,
  mode,
  heating = true,
  onModeChange
}: ThermostatProps) => {
  const progress = ((temperature - MIN) / (MAX - MIN)) * 100
  const [whole, decimal] = temperature.toFixed(1).split('.')

  return (
    <PhoneFrame>
      {/* the room name fades over when the phone moves to another room */}
      <AnimatePresence mode='wait' initial={false}>
        <motion.p
          key={room}
          className='mb-4 text-sm font-medium'
          initial={{ opacity: 0, y: 3 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -3 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
        >
          {room}
        </motion.p>
      </AnimatePresence>

      <div className='text-muted-foreground flex items-center gap-1.5 text-xs'>
        Heating
        <Badge
          variant='secondary'
          className={cn(
            'h-4 rounded-sm px-1.5 text-xs font-semibold transition-colors',
            heating ? 'bg-orange-500/15 text-orange-600 dark:text-orange-400' : 'bg-muted text-muted-foreground'
          )}
        >
          {heating ? 'On' : 'Idle'}
        </Badge>
      </div>

      <div className='relative mx-auto mt-4 h-24 w-42.5'>
        <svg viewBox='0 0 170 96' className='size-full'>
          <path d={ARC} pathLength={100} fill='none' strokeWidth='12' strokeLinecap='round' className='stroke-muted' />
          <path
            d={ARC}
            pathLength={100}
            fill='none'
            strokeWidth='12'
            strokeLinecap='round'
            strokeDasharray={`${progress} 100`}
            className='stroke-orange-500'
          />
        </svg>
        <p className='absolute inset-x-0 bottom-0 text-center text-3xl leading-tight font-bold tracking-tight tabular-nums'>
          {whole}
          <span className='text-muted-foreground'>.{decimal}°</span>
        </p>
      </div>

      <Tabs
        {...(mode
          ? { value: mode, onValueChange: (value: string) => onModeChange?.(value as Mode) }
          : { defaultValue: 'comfort' })}
        className='mt-3.5'
      >
        <TabsList className='w-full'>
          <TabsTrigger value='away' className='cursor-pointer text-xs'>
            Away
          </TabsTrigger>
          <TabsTrigger value='comfort' className='cursor-pointer text-xs'>
            Comfort
          </TabsTrigger>
          <TabsTrigger value='eco' className='cursor-pointer text-xs'>
            Eco
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <StatTiles items={stats} />
    </PhoneFrame>
  )
}

/* The rooms the phone controls. Every STEP_MS the phone moves on to the next room in TOUR: its name, temperature,
   mode, heating badge and stats change, and that room lights up on the floor plan around the phone.
   The mode tabs on the phone work: clicking one sets that room's mode (the dial moves to the mode's target, the badge,
   stats, the room's target and the savings pill follow), and clicking a room on the plan opens it on the phone. After
   a click the tour waits HOLD_MS before it moves on. */
type RoomId = 'living' | 'bedroom' | 'kitchen' | 'office' | 'bath' | 'kids'

type Room = { name: string; temperature: number; mode: Mode; heating: boolean; humidity: number; energy: number }

const ROOMS: Record<RoomId, Room> = {
  living: { name: 'Living room', temperature: 21.5, mode: 'comfort', heating: true, humidity: 48, energy: 2.4 },
  bedroom: { name: 'Bedroom', temperature: 19, mode: 'eco', heating: false, humidity: 52, energy: 0.9 },
  kitchen: { name: 'Kitchen', temperature: 20.5, mode: 'comfort', heating: true, humidity: 45, energy: 1.6 },
  office: { name: 'Office', temperature: 17.5, mode: 'away', heating: false, humidity: 41, energy: 0.4 },
  bath: { name: 'Bathroom', temperature: 22, mode: 'comfort', heating: true, humidity: 63, energy: 1.1 },
  kids: { name: 'Kids room', temperature: 20, mode: 'comfort', heating: false, humidity: 50, energy: 1.2 }
}

// Each room's comfort target (`temperature` above is what the room measures now)
const COMFORT: Record<RoomId, number> = { living: 21.5, bedroom: 20.5, kitchen: 20.5, office: 21, bath: 22, kids: 20 }

// What a mode means: its target temperature, how much energy it uses and how much it saves (the savings pill)
const MODE_TARGET: Record<Exclude<Mode, 'comfort'>, number> = { away: 16, eco: 18 }
const MODE_ENERGY: Record<Mode, number> = { comfort: 1, eco: 0.7, away: 0.4 }
const MODE_SAVING: Record<Mode, number> = { comfort: 0, eco: 3, away: 5 }
const BASE_SAVING = 12 // percent saved with every room in its default mode

const targetOf = (id: RoomId, mode: Mode, comfort = COMFORT[id]) => (mode === 'comfort' ? comfort : MODE_TARGET[mode])

// A room heats in comfort mode when it is still below its comfort target (or was heating already)
const heatingOf = (id: RoomId, mode: Mode) =>
  mode === 'comfort' && (ROOMS[id].heating || COMFORT[id] > ROOMS[id].temperature)

const useRoomModes = () => {
  const [modes, setModes] = useState<Partial<Record<RoomId, Mode>>>({})
  const modeOf = (id: RoomId) => modes[id] ?? ROOMS[id].mode
  const setMode = (id: RoomId, mode: Mode) => setModes(prev => ({ ...prev, [id]: mode }))

  const saved = Math.max(
    0,
    (Object.keys(ROOMS) as RoomId[]).reduce(
      (total, id) => total + MODE_SAVING[modeOf(id)] - MODE_SAVING[ROOMS[id].mode],
      BASE_SAVING
    )
  )

  return { modeOf, setMode, saved }
}

// Moves a shown number smoothly to a new value (the dial temperature), instantly with reduced motion
const useTween = (value: number, still: boolean) => {
  const [shown, setShown] = useState(value)
  const current = useRef(value)

  useEffect(() => {
    if (still) {
      current.current = value
      setShown(value)

      return
    }

    const controls = animate(current.current, value, {
      duration: 0.6,
      ease: 'easeOut',
      onUpdate: latest => {
        current.current = latest
        setShown(latest)
      }
    })

    return () => controls.stop()
  }, [value, still])

  return shown
}

const TOUR: RoomId[] = ['living', 'bedroom', 'kitchen', 'office']
const STEP_MS = 3400
const HOLD_MS = 5000 // after a click, the tour waits this long (plus one step) before it moves on
const ARRIVAL_START = 12 // minutes, Maya's countdown in the pill
const ARRIVAL_STEP = 2

const useTour = (live: boolean, tour: RoomId[]) => {
  const [step, setStep] = useState(0)
  const [picked, setPicked] = useState<RoomId | null>(null)
  const [hold, setHold] = useState(0) // bumped on every click, which restarts the wait

  useEffect(() => {
    if (!live) {
      setStep(0)

      return
    }

    let timer: ReturnType<typeof setInterval> | undefined

    const run = () => {
      timer = setInterval(() => {
        setPicked(null)
        setStep(prev => prev + 1)
      }, STEP_MS)
    }

    const wait = hold ? setTimeout(run, HOLD_MS) : undefined

    if (!hold) run()

    return () => {
      clearTimeout(wait)
      clearInterval(timer)
    }
  }, [live, hold])

  // Show a room on the phone (a room clicked on the plan, or the room whose mode was just changed)
  const pick = (id: RoomId) => {
    setPicked(id)
    setHold(prev => prev + 1)
  }

  const cycle = step % (ARRIVAL_START / ARRIVAL_STEP + 1)

  return { active: picked ?? tour[step % tour.length], arrival: ARRIVAL_START - cycle * ARRIVAL_STEP, pick }
}

const FlameIcon = ({ className }: { className?: string }) => (
  <svg viewBox='0 0 24 24' fill='currentColor' className={className} aria-hidden='true'>
    <path d='M12 2c.5 3 2.5 4.5 4 6.5 1.6 2.1 2.5 4 2.5 6A6.5 6.5 0 0 1 12 21a6.5 6.5 0 0 1-6.5-6.5c0-1.6.6-3 1.5-4.2.3 1.6 1.3 2.7 2.6 2.7C9 10 9.6 5.5 12 2Z' />
  </svg>
)

const LineIcon = ({ children, className }: { children: ReactNode; className?: string }) => (
  <svg
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    strokeWidth='1.75'
    strokeLinecap='round'
    strokeLinejoin='round'
    className={className}
    aria-hidden='true'
  >
    {children}
  </svg>
)

const ROOM_ICONS: Record<RoomId, ReactNode> = {
  living: (
    <path d='M4 11V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3M3 11a2 2 0 0 1 2 2v2h14v-2a2 2 0 1 1 4 0v4H1v-4a2 2 0 0 1 2-2ZM5 17v2M19 17v2' />
  ),
  bedroom: <path d='M2 4v16M2 8h18a2 2 0 0 1 2 2v10M2 17h20M6 8v9' />,
  kitchen: <path d='M3 2v7c0 1.1.9 2 2 2h2a2 2 0 0 0 2-2V2M6 2v20M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7' />,
  office: <path d='M3 4h18v12H3zM8 20h8M12 16v4' />,
  bath: (
    <path d='M9 6 6.5 3.5a1.5 1.5 0 0 0-1-.5C4.68 3 4 3.68 4 4.5V17a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5H2M7 19v2M17 19v2' />
  ),
  kids: <path d='M4 4h7v7H4zM13 13h7v7h-7zM16.5 3.5l3 5h-6z' />
}

// Each room's temperature over the day (12 readings ending at its current temperature): heating rooms warm up,
// idle rooms drift down, so the little line tells the room's story.
const dayCurve = (room: Room): number[] =>
  Array.from({ length: 12 }, (_, index) => {
    const t = index / 11
    const start = room.heating ? room.temperature - 2.6 : room.temperature + 1.4
    const ease = 1 - Math.pow(1 - t, 2)

    return start + (room.temperature - start) * ease + Math.sin(index * 1.7) * 0.15
  })

// When a room becomes the active one its line is revealed from left to right (a growing clip, which stays smooth on
// the stretched line, unlike a dash-offset draw)
const DayLine = ({ room, active, still }: { room: Room; active: boolean; still: boolean }) => {
  const clipId = useId()
  const values = dayCurve(room)
  const low = Math.min(...values) - 0.3
  const high = Math.max(...values) + 0.3
  const points = values.map((value, index) => `${(index / 11) * 100},${(1 - (value - low) / (high - low)) * 100}`)
  const line = `M${points.join('L')}`

  return (
    <svg viewBox='0 0 100 100' preserveAspectRatio='none' className='size-full overflow-visible' aria-hidden='true'>
      <path
        d={`${line}L100,100L0,100Z`}
        className={cn('transition-colors duration-500', active ? 'fill-orange-500/10' : 'fill-muted-foreground/5')}
      />
      <clipPath id={clipId}>
        <motion.rect
          key={active ? 'active' : 'idle'}
          x={-2}
          y={-10}
          height={120}
          initial={active && !still ? { width: 0 } : false}
          animate={{ width: 104 }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
        />
      </clipPath>
      <path
        d={line}
        fill='none'
        strokeWidth='1.5'
        vectorEffect='non-scaling-stroke'
        strokeLinejoin='round'
        clipPath={`url(#${clipId})`}
        className={cn('transition-colors duration-500', active ? 'stroke-orange-500' : 'stroke-muted-foreground/40')}
      />
    </svg>
  )
}

type Rect = { x: number; y: number; width: number; height: number }

// What a room tile shows depends on its size (measured in the browser)
const DAYLINE_MIN_HEIGHT = 150 // room tall enough for the day line between the header and the footer
const META_MIN_WIDTH = 250 // room wide enough for the footer text next to a pill
const PILL_ROOM_MIN_HEIGHT = 102 // padding 24 + header 38 + gap 8 + pill 32
const FOOTER_MIN_HEIGHT = 86 // padding 24 + header 38 + gap 8 + footer text 16
const HUMIDITY_MIN_WIDTH = 140 // room wide enough for "Target 00.0° · 00%" (narrower rooms show just the target)

type RoomTileProps = {
  id: RoomId
  pillMinWidth?: number
  rect: Rect
  active: boolean
  align: 'start' | 'end'
  still: boolean
  mode: Mode
  heating: boolean
  pill?: ReactNode
  onSelect: () => void
}

// One room on the plan: header (icon, name, temperature), the day line, and a footer with the target and humidity.
// Rooms next to the phone carry a pill in their inner-bottom corner.
const RoomTile = ({
  id,
  rect,
  active,
  align,
  still,
  mode,
  heating,
  pill,
  pillMinWidth = 0,
  onSelect
}: RoomTileProps) => {
  const room = ROOMS[id]
  const warm = heating
  const end = align === 'end'
  const showPill = !!pill && rect.height >= PILL_ROOM_MIN_HEIGHT && rect.width >= pillMinWidth
  const showLine = rect.height >= DAYLINE_MIN_HEIGHT
  const showMeta = rect.height >= FOOTER_MIN_HEIGHT && (!showPill || rect.width >= META_MIN_WIDTH)

  return (
    <div
      role='button'
      tabIndex={0}
      aria-pressed={active}
      aria-label={`Show ${room.name} on the phone`}
      onClick={onSelect}
      onKeyDown={event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onSelect()
        }
      }}
      className={cn(
        'focus-visible:ring-ring/50 absolute flex cursor-pointer flex-col justify-between gap-2 overflow-hidden rounded-xl border p-3 transition-[border-color,background-color,box-shadow] duration-500 outline-none focus-visible:ring-[3px]',
        active
          ? 'border-orange-500/60 bg-orange-500/5 shadow-[0_0_0_4px] shadow-orange-500/10'
          : warm
            ? 'border-border bg-orange-500/3 hover:border-orange-500/30'
            : 'border-border bg-sky-500/3 hover:border-sky-500/30'
      )}
      style={{ left: rect.x, top: rect.y, width: rect.width, height: rect.height }}
    >
      {/* warmth pulsing from the room's outer corner while the active room heats */}
      <AnimatePresence>
        {active && warm && !still && (
          <motion.span
            key='warmth'
            aria-hidden='true'
            className={cn(
              'pointer-events-none absolute -top-20 size-40 rounded-full bg-orange-500/20 blur-2xl will-change-[opacity]',
              end ? '-right-20' : '-left-20'
            )}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.9 }}
            exit={{ opacity: 0, transition: { duration: 0.4 } }}
            transition={{ duration: 1.4, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
          />
        )}
      </AnimatePresence>

      {/* header: name and temperature on the outer side, the room icon on the inner side */}
      <div className={cn('relative flex shrink-0 items-start justify-between gap-2', end && 'flex-row-reverse')}>
        <div className={cn('flex min-w-0 flex-col gap-0.5', end && 'items-end text-right')}>
          <span className='text-muted-foreground flex max-w-full items-center gap-1 text-[11px] leading-4'>
            {warm && <FlameIcon className='size-3 shrink-0 text-orange-500' />}
            <span className='truncate'>{room.name}</span>
          </span>
          <span
            className={cn(
              'text-sm leading-5 font-semibold tabular-nums transition-colors duration-500',
              active ? 'text-orange-600 dark:text-orange-400' : 'text-foreground'
            )}
          >
            {room.temperature.toFixed(1)}°
          </span>
        </div>
        <span
          className={cn(
            'flex size-7 shrink-0 items-center justify-center rounded-lg transition-colors duration-500',
            active ? 'bg-orange-500/15 text-orange-600 dark:text-orange-400' : 'bg-muted text-muted-foreground'
          )}
        >
          <LineIcon className='size-3.5'>{ROOM_ICONS[id]}</LineIcon>
        </span>
      </div>

      {/* the day line fills whatever height is left (without it, the footer is simply pushed to the bottom) */}
      {showLine && (
        <div className='relative min-h-0 flex-1'>
          <DayLine room={room} active={active} still={still} />
        </div>
      )}

      {/* footer: target and humidity on the outer side, the pill in the inner corner */}
      {(showMeta || showPill) && (
        <div className={cn('relative flex shrink-0 items-end justify-between gap-2', end && 'flex-row-reverse')}>
          {showMeta ? (
            <span className='text-muted-foreground truncate text-[11px] leading-4 tabular-nums'>
              Target {targetOf(id, mode).toFixed(1)}°{rect.width >= HUMIDITY_MIN_WIDTH && ` · ${room.humidity}%`}
            </span>
          ) : (
            <span />
          )}
          {showPill && pill}
        </div>
      )}
    </div>
  )
}

/* Compact chips seated in the inner-bottom corner of the four rooms next to the phone. They drift gently (a smooth
   up-and-down that eases at both ends), and their values swap with a short slide when they change. */
type PillId = 'weather' | 'heating' | 'arrival' | 'eco'

const Switch = ({ on }: { on: boolean }) => (
  <span
    className={cn(
      'relative inline-flex h-3.5 w-6 shrink-0 items-center rounded-full transition-colors duration-300',
      on ? 'bg-orange-500' : 'bg-muted-foreground/30'
    )}
  >
    <span
      className={cn(
        'bg-background absolute size-2.5 rounded-full shadow-sm transition-transform duration-300',
        on ? 'translate-x-3' : 'translate-x-0.5'
      )}
    />
  </span>
)

const PILL_ICONS = {
  cloud: <path d='M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z' />,
  leaf: (
    <>
      <path d='M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z' />
      <path d='M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12' />
    </>
  )
}

// A value that slides in when it changes
const Swap = ({ value, children }: { value: string | number; children: ReactNode }) => (
  <AnimatePresence mode='popLayout' initial={false}>
    <motion.span
      key={value}
      className='inline-block'
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
    >
      {children}
    </motion.span>
  </AnimatePresence>
)

type PillProps = { id: PillId; heating: boolean; arrival: number; saved: number; index: number; still: boolean }

const Pill = ({ id, heating, arrival, saved, index, still }: PillProps) => {
  const content: Record<PillId, { icon: ReactNode; tone: string; text: ReactNode; trailing?: ReactNode }> = {
    weather: {
      icon: <LineIcon className='size-3'>{PILL_ICONS.cloud}</LineIcon>,
      tone: 'bg-sky-500/15 text-sky-600 dark:text-sky-400',
      text: (
        <>
          <span className='text-foreground font-medium'>6°</span> Outside
        </>
      )
    },
    heating: {
      icon: <FlameIcon className='size-3' />,
      tone: 'bg-orange-500/15 text-orange-600 dark:text-orange-400',
      text: <span className='text-foreground font-medium'>Heating</span>,
      trailing: <Switch on={heating} />
    },
    eco: {
      icon: <LineIcon className='size-3'>{PILL_ICONS.leaf}</LineIcon>,
      tone: 'bg-green-500/15 text-green-600 dark:text-green-400',
      text: (
        <>
          <Swap value={saved}>
            <span className='text-foreground font-medium'>{saved}%</span>
          </Swap>{' '}
          saved
        </>
      )
    },
    arrival: {
      icon: <span className='text-[9px] font-semibold'>MA</span>,
      tone: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
      text: (
        <span className='inline-block min-w-16'>
          <Swap value={arrival}>
            {arrival > 0 ? (
              <>
                <span className='text-foreground font-medium'>{arrival} min</span> away
              </>
            ) : (
              <span className='text-foreground font-medium'>Home</span>
            )}
          </Swap>
        </span>
      )
    }
  }

  const { icon, tone, text, trailing } = content[id]

  return (
    <motion.div
      initial={{ y: 0 }}
      animate={still ? undefined : { y: -3 }}
      transition={{
        duration: 1.8 + (index % 3) * 0.3,
        delay: index * 0.4,
        repeat: Infinity,
        repeatType: 'mirror',
        ease: 'easeInOut'
      }}
      className='bg-card/95 border-border/60 flex h-8 shrink-0 items-center gap-1.5 overflow-hidden rounded-full border py-1 pr-2.5 pl-1 text-[11px] whitespace-nowrap shadow-md will-change-transform'
    >
      <span className={cn('flex size-6 shrink-0 items-center justify-center rounded-full', tone)}>{icon}</span>
      <span className='text-muted-foreground tabular-nums'>{text}</span>
      {trailing}
    </motion.div>
  )
}

/* The left side of the wide layouts: today's heating schedule for the room shown on the phone. A timeline of four
   blocks (each as tall as it is long, with a minimum), a rail coloured by each block's mode and a pulsing "now" dot.
   The block running now (Daytime, the phone reads 10:20) follows the room's mode, so clicking Away / Comfort / Eco on
   the phone changes it; the other blocks show that room's targets. */
type ScheduleBlock = { name: string; start: string; hours: number; mode?: Mode } // no mode: follows the room's mode

const SCHEDULE: ScheduleBlock[] = [
  { name: 'Wake up', start: '06:30', hours: 2.5, mode: 'comfort' },
  { name: 'Daytime', start: '09:00', hours: 8.5 },
  { name: 'Evening', start: '17:30', hours: 5, mode: 'comfort' },
  { name: 'Night', start: '22:30', hours: 8, mode: 'eco' }
]

const NOW_BLOCK = 1
const NOW_PROGRESS = 80 / 60 / 8.5 // 10:20 is 1 h 20 into the daytime block

const MODE_LABEL: Record<Mode, string> = { away: 'Away', comfort: 'Comfort', eco: 'Eco' }
const MODE_RAIL: Record<Mode, string> = { comfort: 'bg-orange-500', eco: 'bg-green-500', away: 'bg-sky-500' }

// Below this card height each block shows one line (name and target) instead of two (plus start time and mode)
const SCHEDULE_DETAIL_MIN_HEIGHT = 228 // padding 24 + header 16 + gap 8 + 4 blocks x 40 + gaps 12 + room

const ClockIcon = <path d='M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM12 6v6l4 2' />

const ScheduleCard = ({ id, mode, rect }: { id: RoomId; mode: Mode; rect: Rect }) => {
  const detailed = rect.height >= SCHEDULE_DETAIL_MIN_HEIGHT

  return (
    <div
      className='bg-muted/30 absolute flex flex-col gap-2 overflow-hidden rounded-xl border p-3'
      style={{ left: rect.x, top: rect.y, width: rect.width, height: rect.height }}
    >
      <div className='flex shrink-0 items-center justify-between gap-2 text-[11px] leading-4'>
        <span className='text-muted-foreground flex shrink-0 items-center gap-1.5'>
          <LineIcon className='size-3.5'>{ClockIcon}</LineIcon>
          Today
        </span>
        <span className='min-w-0 truncate font-medium'>
          <Swap value={id}>{ROOMS[id].name}</Swap>
        </span>
      </div>

      <div className='flex min-h-0 flex-1 flex-col gap-1'>
        {SCHEDULE.map((block, index) => {
          const blockMode = block.mode ?? mode
          const now = index === NOW_BLOCK

          return (
            <div
              key={block.name}
              className={cn(
                'flex min-h-0 items-stretch gap-2.5 rounded-lg px-2 py-1 transition-[background-color,box-shadow] duration-500',
                now && 'bg-background shadow-sm'
              )}
              style={{ flexGrow: block.hours, flexBasis: 0, minHeight: detailed ? 40 : 26 }}
            >
              {/* rail in the block's mode colour; the block running now carries the "now" dot */}
              <span className='relative w-1 shrink-0'>
                <span
                  className={cn(
                    'absolute inset-0 rounded-full transition-colors duration-500',
                    MODE_RAIL[blockMode],
                    !now && 'opacity-40'
                  )}
                />
                {now && (
                  <span
                    className='absolute left-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2'
                    style={{ top: `${NOW_PROGRESS * 100}%` }}
                  >
                    <span className='bg-foreground/30 absolute inset-0 animate-ping rounded-full motion-reduce:animate-none' />
                    <span className='border-background bg-foreground absolute inset-0 rounded-full border-2' />
                  </span>
                )}
              </span>

              <div className='flex min-w-0 flex-1 flex-col justify-center'>
                <div className='flex items-baseline justify-between gap-2 text-xs leading-4'>
                  <span className={cn('truncate', now ? 'font-semibold' : 'font-medium')}>{block.name}</span>
                  <span className='shrink-0 font-semibold tabular-nums'>
                    <Swap value={`${id}-${blockMode}`}>{targetOf(id, blockMode).toFixed(1)}°</Swap>
                  </span>
                </div>
                {detailed && (
                  <span className='text-muted-foreground truncate text-[11px] leading-4 tabular-nums'>
                    {block.start} · <Swap value={blockMode}>{MODE_LABEL[blockMode]}</Swap>
                  </span>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* The phone is 280 x 372. The rooms fill the space around it with ROOM_GAP between tiles.
   - side  (wide slots): two different things on the two sides, so they never look alike. Left: today's schedule
           (ScheduleCard), one card over the full height. Right: the floor plan, two rows of rooms (RIGHT_ROWS); a side
           wider than SPLIT_WIDTH splits each row into two rooms of equal width. One-row slots keep
           the phone at the top, cropped; two-row slots show the whole phone, centred, with the schedule and the plan
           exactly as tall as it.
   - stack (narrow two-row slots, 1x2): two rooms above the phone and two below it (the whole phone shows between
           them), wide and narrow swapping sides between the rows
   - original (1x1 and anything smaller): the phone alone
   Each room on the plan can carry one pill (PILL_ROOMS) when it is wide enough for it (PILL_MIN_WIDTH). */
const PHONE = { width: 280, height: 372 }
const EDGE = 12
const ROOM_GAP = 8
const PHONE_GAP = 16
const SIDE_MIN_WIDTH = 600
const TALL_MIN_HEIGHT = 440
const STACK_MIN_HEIGHT = 560
const STACK_EDGE = 8 // 1x2: space above the top rooms and below the bottom rooms
const STACK_GAP = 10 // 1x2: space between the rooms and the phone
const SPLIT_WIDTH = 330
const MAIN_SHARE = 0.58 // share of a stack row (1x2) taken by the bigger room

// The rooms on the plan: [main (next to the phone), extra (outer side, only when the side is wide enough)]
const RIGHT_ROWS: [RoomId, RoomId][] = [
  ['living', 'bedroom'],
  ['kitchen', 'office']
]

// In one-row slots (and the original 1x1) the phone is cropped at the bottom of the slot. It must show at least down
// to the mode tabs (272px from its top, measured) plus a little room, so in shorter slots it is scaled down to fit.
const FIT_HEIGHT = 284

const PILL_ROOMS: Partial<Record<RoomId, PillId>> = {
  living: 'heating',
  bedroom: 'weather',
  kitchen: 'eco',
  office: 'arrival'
}

// Room width a pill needs: padding 24 + the pill (measured) + a little room
const PILL_MIN_WIDTH: Record<PillId, number> = { weather: 124, eco: 130, arrival: 138, heating: 148 }

type PlacedRoom = { id: RoomId; rect: Rect; align: 'start' | 'end' }
type Layout = {
  kind: 'original' | 'side' | 'stack'
  phone: { x: number; y: number; scale: number }
  rooms: PlacedRoom[]
  schedule?: Rect
}

// Scale for a cropped phone (1 when the slot is tall enough, or not measured yet)
const fitScale = (height: number) => (height > 0 ? Math.min(1, height / FIT_HEIGHT) : 1)

const getLayout = (width: number, height: number): Layout => {
  if (width >= SIDE_MIN_WIDTH) {
    const tall = height >= TALL_MIN_HEIGHT
    const scale = tall ? 1 : fitScale(height)
    const phoneWidth = PHONE.width * scale
    const phoneX = (width - phoneWidth) / 2

    // Two-row slots: the whole phone, centred, and the plan exactly as tall as the phone (same top and bottom);
    // one-row slots: the phone from the top (cropped), the plan over the slot height
    const phone = { x: phoneX, y: tall ? (height - PHONE.height) / 2 : 0, scale }
    const top = tall ? phone.y : EDGE
    const bottom = tall ? phone.y + PHONE.height : height - EDGE
    const sideWidth = phoneX - PHONE_GAP - EDGE

    const x = phoneX + phoneWidth + PHONE_GAP
    const split = (top + bottom) / 2
    const rowHeight = split - top - ROOM_GAP / 2
    const splitRow = sideWidth >= SPLIT_WIDTH

    // A split row (3x1 / 3x2) has two rooms of equal width
    const main = splitRow ? (sideWidth - ROOM_GAP) / 2 : sideWidth

    // Rooms keep their text on the right (the outer side); the main room sits next to the phone
    const rooms = RIGHT_ROWS.flatMap(([mainId, extraId], row): PlacedRoom[] => {
      const y = row === 0 ? top : split + ROOM_GAP / 2

      return [
        { id: mainId, rect: { x, y, width: main, height: rowHeight }, align: 'end' },
        ...(splitRow
          ? [
              {
                id: extraId,
                rect: { x: x + main + ROOM_GAP, y, width: sideWidth - main - ROOM_GAP, height: rowHeight },
                align: 'end' as const
              }
            ]
          : [])
      ]
    })

    return { kind: 'side', phone, rooms, schedule: { x: EDGE, y: top, width: sideWidth, height: bottom - top } }
  }

  const phoneX = (width - PHONE.width) / 2

  if (height >= STACK_MIN_HEIGHT) {
    // The whole phone between the two rows of rooms (nothing overlaps it), the stack centred in the slot
    const band = Math.min(120, (height - STACK_EDGE * 2 - PHONE.height - STACK_GAP * 2) / 2)
    const top = (height - (band * 2 + PHONE.height + STACK_GAP * 2)) / 2
    const phone = { x: phoneX, y: top + band + STACK_GAP, scale: 1 }
    const lowerTop = phone.y + PHONE.height + STACK_GAP

    // Wide and narrow rooms swap sides between the rows (the narrow rooms show their target instead of a pill)
    const inner = width - EDGE * 2 - ROOM_GAP
    const wide = inner * MAIN_SHARE
    const narrow = inner - wide

    return {
      kind: 'stack',
      phone,
      rooms: [
        { id: 'living', rect: { x: EDGE, y: top, width: wide, height: band }, align: 'start' },
        { id: 'bedroom', rect: { x: EDGE + wide + ROOM_GAP, y: top, width: narrow, height: band }, align: 'end' },
        { id: 'kitchen', rect: { x: EDGE, y: lowerTop, width: narrow, height: band }, align: 'start' },
        { id: 'office', rect: { x: EDGE + narrow + ROOM_GAP, y: lowerTop, width: wide, height: band }, align: 'end' }
      ]
    }
  }

  // The original, centred, scaled down only if the slot is too short to show the mode tabs
  const scale = fitScale(height)

  return { kind: 'original', phone: { x: (width - PHONE.width * scale) / 2, y: 0, scale }, rooms: [] }
}

// The phone at a given scale: the wrapper takes the scaled width, the phone itself keeps its real size inside
const ScaledPhone = ({
  scale,
  className,
  style,
  children
}: {
  scale: number
  className?: string
  style?: CSSProperties
  children: ReactNode
}) => (
  <div className={className} style={{ ...style, width: PHONE.width * scale }}>
    <div style={{ width: PHONE.width, scale, transformOrigin: 'top left' }}>{children}</div>
  </div>
)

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

const ThermostatIllustration = ({
  room = 'Living room',
  temperature = 21.5,
  stats
}: Omit<ThermostatProps, 'mode' | 'heating'>) => {
  const { ref, slot } = useSlotSize()
  const reduceMotion = useReducedMotion()
  const layout = getLayout(slot.width, slot.height)
  const still = !!reduceMotion
  const original = layout.kind === 'original'
  const placed = layout.rooms.filter(room => room.rect.width > 60 && room.rect.height > 40)

  // The tour visits the rooms on the plan (in TOUR order)
  const tour = TOUR.filter(id => placed.some(room => room.id === id))
  const { active, arrival, pick } = useTour(!original && !still, tour.length ? tour : TOUR)
  const { modeOf, setMode, saved } = useRoomModes()
  const current = ROOMS[active]
  const mode = modeOf(active)
  const heating = heatingOf(active, mode)

  // The original keeps its own props (room name, comfort temperature, stats); the phone shows the target of the mode
  const target = original ? targetOf(active, mode, temperature) : targetOf(active, mode)
  const shownTarget = useTween(target, still)

  const energy = (current.energy * MODE_ENERGY[mode]) / MODE_ENERGY[current.mode]

  const roomStats = [
    { label: 'Humidity', value: `${current.humidity}%` },
    { label: 'Energy today', value: `${energy.toFixed(1)} kWh` }
  ]

  const changeMode = (next: Mode) => {
    setMode(active, next)
    pick(active)
  }

  return (
    <div
      ref={ref}
      data-layout={layout.kind}
      className={cn('relative size-full', layout.kind !== 'original' && 'overflow-hidden')}
    >
      {original ? (
        <ScaledPhone scale={layout.phone.scale} className='mx-auto'>
          <Thermostat
            room={room}
            temperature={shownTarget}
            stats={stats ?? roomStats}
            mode={mode}
            heating={heating}
            onModeChange={changeMode}
          />
        </ScaledPhone>
      ) : (
        <>
          {layout.schedule && layout.schedule.width > 100 && (
            <ScheduleCard id={active} mode={mode} rect={layout.schedule} />
          )}
          {placed.map((room, index) => {
            const pillId = PILL_ROOMS[room.id]

            return (
              <RoomTile
                key={room.id}
                id={room.id}
                rect={room.rect}
                align={room.align}
                active={room.id === active}
                still={still}
                mode={modeOf(room.id)}
                heating={heatingOf(room.id, modeOf(room.id))}
                onSelect={() => pick(room.id)}
                pillMinWidth={pillId && PILL_MIN_WIDTH[pillId]}
                pill={
                  pillId && (
                    <Pill id={pillId} heating={heating} arrival={arrival} saved={saved} index={index} still={still} />
                  )
                }
              />
            )
          })}
          <ScaledPhone
            scale={layout.phone.scale}
            className='absolute'
            style={{ left: layout.phone.x, top: layout.phone.y }}
          >
            <Thermostat
              room={current.name}
              temperature={shownTarget}
              stats={roomStats}
              mode={mode}
              heating={heating}
              onModeChange={changeMode}
            />
          </ScaledPhone>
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
      <ThermostatIllustration />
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
