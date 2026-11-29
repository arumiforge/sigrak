'use client'

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react'

import { useInView, useReducedMotion } from 'motion/react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'

import { cn } from '@/lib/utils'

const WIDE_WIDTH = 620
const SIDE_PANEL_MIN_WIDTH = 880
const TALL_HEIGHT = 430
const DEFAULT_WIDTH = 336
const DEFAULT_HEIGHT = 232
const NARROW_MAX = 400
const WIDE_MAX = 940
const WIDTH_SPACE = 4
const HEIGHT_SPACE = 10
const PANEL_WIDTH = 260
const BOARD_GAP = 12
const NARROW_CARD_MIN = 100
const NARROW_GAP = 12

const FEED_ROW = 30
const RETURN_AT = 2.9
const RETURN_DONE = 3.9
const RESET_AT = 4.6
const APPROVED_AT = 2.3
const STEP_SPLITS = [0, 0.08, 0.27, 0.76, 1]
const STEP_DONE_AT = [0.25, 0.7, 1.2, 1.85, 2.3]
const NUDGE_PERIOD = 6
const SCAN_LINE_FROM = '14%'
const SCAN_LINE_TO = '80%'

const THEME_VARS = [
  '[--bp-dot:rgba(9,9,11,.07)]',
  '[--bp-accent:#2563eb]',
  '[--bp-term:#27272a]',
  '[--bp-term-border:#3f3f46]',
  '[--bp-pad:#323237]',
  '[--bp-ok:var(--success,#16a34a)]',
  'dark:[--bp-dot:rgba(255,255,255,.05)]',
  'dark:[--bp-accent:#3b82f6]',
  'dark:[--bp-term:#1d1d21]',
  'dark:[--bp-term-border:#34343b]',
  'dark:[--bp-pad:#28282d]',
  'dark:[--bp-ok:var(--success,#22c55e)]'
].join(' ')

type Passenger = {
  name: string
  seat: string
  group: number
  from: string
  to: string
  total: number
}

type FeedItem = {
  id: number
  name: string
  seat: string
  group: number
  time: string
  status: 'ok' | 'blocked'
  fresh?: boolean
}

const FLIGHT = 'SK 656'
const GATE = 'B12'
const AIRLINE = 'Skyline Air'
const CAPACITY = 180

const PASSENGERS: Passenger[] = [
  { name: 'Liam Carter', seat: '14A', group: 2, from: '#2563eb', to: '#1e3a8a', total: 1840 },
  { name: 'Sophie Martin', seat: '7C', group: 1, from: '#0d9488', to: '#134e4a', total: 1620 },
  { name: 'Clara Dubois', seat: '3A', group: 1, from: '#b45309', to: '#78350f', total: 1990 },
  { name: 'Lucas Weber', seat: '22F', group: 3, from: '#475569', to: '#0f172a', total: 1710 },
  { name: 'Mateo Silva', seat: '18D', group: 2, from: '#7c3aed', to: '#4c1d95', total: 1880 }
]

const STEPS = [
  { title: 'Checked in', sub: 'Web check-in verified' },
  { title: 'Security', sub: 'Hand baggage cleared' },
  { title: 'Boarding group', sub: '' },
  { title: 'Gate scan', sub: 'Pass validated' },
  { title: 'Boarded', sub: '' }
]

const COMPACT_STEPS = [
  { label: 'Pass read', after: 0 },
  { label: 'Group called', after: 2 },
  { label: 'Seat confirmed', after: 3 }
]

const SEED_FEED: FeedItem[] = [
  { id: 1, name: 'Sophie Martin', seat: '7C', group: 1, time: '09:40', status: 'ok' },
  { id: 2, name: 'Lucas Weber', seat: '22F', group: 3, time: '09:39', status: 'ok' },
  { id: 3, name: 'Clara Dubois', seat: '3A', group: 1, time: '09:37', status: 'ok' },
  { id: 4, name: 'Mateo Silva', seat: '18D', group: 2, time: '09:36', status: 'blocked' },
  { id: 5, name: 'Grace Bennett', seat: '11B', group: 2, time: '09:34', status: 'ok' },
  { id: 6, name: 'Oliver Hayes', seat: '25A', group: 3, time: '09:33', status: 'ok' },
  { id: 7, name: 'Hannah Fischer', seat: '9F', group: 2, time: '09:31', status: 'ok' },
  { id: 8, name: 'Ethan Walker', seat: '30C', group: 3, time: '09:30', status: 'ok' }
]

const START_CLOCK = 9 * 60 + 41
const START_COUNT = 126
const COUNT_WRAP_AT = 178
const COUNT_WRAP_TO = 120
const FEED_LIMIT = 12
const DEPARTS_START = 1470
const DEPARTS_LOOP = 1800

const clamp = (min: number, max: number, value: number) => Math.max(min, Math.min(max, value))

const progress = (value: number, from: number, to: number) => clamp(0, 1, (value - from) / (to - from))

const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount

const ease = (x: number) => {
  const v = clamp(0, 1, x)

  return v < 0.5 ? 2 * v * v : 1 - Math.pow(-2 * v + 2, 2) / 2
}

const seconds = (value: number) => `${(value / 1000).toFixed(1)} s`

const clockText = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`

const departsText = (time: number) => {
  const left = (((DEPARTS_START - Math.floor(time)) % DEPARTS_LOOP) + DEPARTS_LOOP) % DEPARTS_LOOP

  return `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`
}

const hueOf = (name: string) => {
  let hash = 0

  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) % 360

  return hash
}

const initials = (name: string) =>
  name
    .split(' ')
    .map(part => part[0])
    .join('')

const passengerAt = (index: number) => PASSENGERS[((index % PASSENGERS.length) + PASSENGERS.length) % PASSENGERS.length]

const stepStates = (elapsed: number | null) =>
  STEPS.map((_, index) => {
    if (elapsed === null) return 0
    if (elapsed >= STEP_DONE_AT[index]) return 2
    if (index === 0 || elapsed >= STEP_DONE_AT[index - 1]) return 1

    return 0
  })

const useElementSize = (ref: RefObject<HTMLElement | null>) => {
  const [size, setSize] = useState({ w: 0, h: 0 })

  useEffect(() => {
    const element = ref.current

    if (!element) return

    const measure = () => {
      const next = { w: element.clientWidth, h: element.clientHeight }

      setSize(prev => (prev.w === next.w && prev.h === next.h ? prev : next))
    }

    const observer = new ResizeObserver(measure)

    observer.observe(element)
    measure()

    return () => observer.disconnect()
  }, [ref])

  return size
}

const computeLayout = (iw: number, ih: number) => {
  const wide = iw >= WIDE_WIDTH
  const side = wide && iw >= SIDE_PANEL_MIN_WIDTH
  const tall = ih >= TALL_HEIGHT
  const stacked = !wide && tall
  const W = Math.max(0, Math.min(iw - WIDTH_SPACE, wide ? WIDE_MAX : NARROW_MAX))
  const H = Math.max(0, Math.min(ih - HEIGHT_SPACE, wide ? (tall ? 380 : 260) : tall ? 500 : 236))
  const MW = side ? W - PANEL_WIDTH - BOARD_GAP : W
  const MH = stacked ? Math.round(H * 0.68) : H

  const thMax = Math.max(0, Math.min(MH - 32, wide ? (MH >= 330 ? 250 : 232) : MH >= 330 ? 290 : 250))
  const ratio = wide ? 0.62 : 0.64
  const twMax = wide ? Infinity : Math.max(96, MW - 16 - NARROW_CARD_MIN - NARROW_GAP * 2)
  const tw = Math.round(Math.min(thMax * ratio, twMax))
  const th = wide ? thMax : Math.round(tw / ratio)
  const tx = 16
  const ty = Math.round((MH - th) / 2)
  const fs = tw / 13.2
  const padH = Math.round(th * 0.36)

  const zoneStart = tx + tw
  let zoneEnd = MW
  let cw: number
  let hx: number
  let pipe = false
  let pipeX = 0
  let pipeW = 0
  let chipCentered = false
  let chipX = 0
  let toastLeft: number
  let toastWidth: number

  if (wide) {
    const avail = MW - zoneStart - 14

    cw = Math.round(Math.max(120, Math.min(160, avail * 0.36)))
    pipeW = Math.min(260, avail - (cw + 36))

    if (pipeW >= 150) {
      pipe = true
      pipeX = MW - 14 - pipeW
      zoneEnd = pipeX
    }

    cw = Math.min(cw, zoneEnd - zoneStart - 28)
    hx = Math.round(zoneStart + (zoneEnd - zoneStart - cw) / 2)
    chipCentered = true
    chipX = Math.round(zoneStart + (zoneEnd - zoneStart) / 2)
    toastWidth = Math.min(214, Math.max(150, zoneEnd - zoneStart - 12))
    toastLeft = Math.round(zoneStart + (zoneEnd - zoneStart - toastWidth) / 2)
  } else {
    cw = Math.round(Math.max(96, Math.min(156, MW - zoneStart - 24)))
    hx = Math.round(zoneStart + (MW - zoneStart - cw) / 2)
    toastLeft = zoneStart + 12
    toastWidth = MW - toastLeft - 12
  }

  const ch = Math.round(cw * 0.62)

  const hy = wide
    ? Math.round((MH - ch) / 2 + 18)
    : Math.round(Math.max(64, Math.min(MH - ch - 18, (MH - ch) / 2 + 24)))

  const stats = side && H >= 330
  let feedRows = 0
  let feedHeight = FEED_ROW

  if (side) {
    const available = H - 28 - 56 - (stats ? 62 : 0) - 32 - 4

    feedRows = Math.max(1, Math.floor(available / FEED_ROW))
    feedHeight = available / feedRows
  }

  let bottomRows = 0
  let bottomHeight = FEED_ROW

  if (stacked) {
    const available = H - MH - BOARD_GAP - 24 - 20 - 4

    bottomRows = Math.max(1, Math.floor(available / FEED_ROW))
    bottomHeight = available / bottomRows
  }

  const padCenterX = tx + tw / 2
  const padCenterY = ty + 0.8 * fs + padH / 2

  return {
    wide,
    side,
    stacked,
    W,
    H,
    MW,
    MH,
    th,
    tw,
    tx,
    ty,
    fs,
    padH,
    cw,
    ch,
    hx,
    hy,
    pipe,
    pipeX,
    pipeW,
    pipeBoxes: pipe && MH >= 330,
    stats,
    chipCentered,
    chipX,
    toastLeft,
    toastWidth,
    feedRows,
    feedHeight,
    bottomRows,
    bottomHeight,
    tapX: padCenterX - cw / 2,
    tapY: padCenterY - ch / 2,
    zone: { x0: tx - 6, x1: tx + tw + 6, y0: ty - 6, y1: ty + 0.8 * fs + padH + 14 }
  }
}

type Layout = ReturnType<typeof computeLayout>

type Ui = {
  tc: number
  phase: 'idle' | 'auth' | 'done'
  active: number
  mode: 'idle' | 'drag' | 'seq'
  over: boolean
  face: number
  steps: number[]
}

type Pose = { x: number; y: number; s: number; r: number }

type Sim = {
  clock: number
  init: boolean
  pose: { x: number; y: number; s: number; r: number; rx: number; ry: number }
  drag: boolean
  over: boolean
  offset: { x: number; y: number }
  pointer: { x: number; y: number }
  idleAt: number
  startedAt: number | null
  sequence: number
  approvedSequence: number
  tc: number
  face: number
  flipAt: number
  toastAt: number
  minutes: number
  count: number
  shown: number
  nextId: number
}

type El = HTMLElement | SVGElement

const written = new WeakMap<Element, Map<string, string>>()

const remember = (element: Element, key: string, value: string) => {
  const cache = written.get(element) ?? new Map<string, string>()

  written.set(element, cache)

  if (cache.get(key) === value) return false

  cache.set(key, value)

  return true
}

const setText = (element: El | null | undefined, value: string) => {
  if (!element || !remember(element, 'text', value)) return

  element.textContent = value
}

const setStyle = (element: El | null | undefined, key: 'opacity' | 'transform' | 'height' | 'width', value: string) => {
  if (!element || !remember(element, key, value)) return

  element.style[key] = value
}

const useLooping = (
  ref: RefObject<HTMLElement | null>,
  keyframes: Keyframe[],
  options: KeyframeAnimationOptions,
  enabled: boolean
) => {
  useEffect(() => {
    const element = ref.current

    if (!element || !enabled) return

    const animation = element.animate(keyframes, { ...options, iterations: Infinity })

    return () => animation.cancel()
  }, [ref, keyframes, options, enabled])
}

const BLINK_KEYFRAMES: Keyframe[] = [{ opacity: 1 }, { opacity: 0.35, offset: 0.5 }, { opacity: 1 }]
const BLINK_OPTIONS: KeyframeAnimationOptions = { duration: 1600, easing: 'ease-in-out' }

const SCAN_KEYFRAMES: Keyframe[] = [
  { top: SCAN_LINE_FROM },
  { top: SCAN_LINE_TO, offset: 0.5 },
  { top: SCAN_LINE_FROM }
]

const SCAN_OPTIONS: KeyframeAnimationOptions = { duration: 1000, easing: 'ease-in-out' }

const FLASH_KEYFRAMES: Keyframe[] = [
  { backgroundColor: 'color-mix(in oklab, var(--bp-ok) 16%, transparent)' },
  { backgroundColor: 'transparent' }
]

const FLASH_OPTIONS: KeyframeAnimationOptions = { duration: 1400, easing: 'ease' }

const BlinkDot = ({ className, motionEnabled }: { className: string; motionEnabled: boolean }) => {
  const ref = useRef<HTMLElement>(null)

  useLooping(ref, BLINK_KEYFRAMES, BLINK_OPTIONS, motionEnabled)

  return <i ref={ref} className={className} />
}

const ScanLine = ({ motionEnabled }: { motionEnabled: boolean }) => {
  const ref = useRef<HTMLElement>(null)

  useLooping(ref, SCAN_KEYFRAMES, SCAN_OPTIONS, motionEnabled)

  return (
    <i
      ref={ref}
      style={{ top: SCAN_LINE_FROM }}
      className='absolute inset-x-[10%] h-0.5 rounded-sm bg-blue-600 dark:bg-blue-400'
    />
  )
}

const FeedRow = ({ item, height, motionEnabled }: { item: FeedItem; height: number; motionEnabled: boolean }) => {
  const ref = useRef<HTMLDivElement>(null)
  const boarded = item.status === 'ok'

  useEffect(() => {
    const element = ref.current

    if (!element || !item.fresh || !motionEnabled) return

    const animation = element.animate(FLASH_KEYFRAMES, FLASH_OPTIONS)

    return () => animation.cancel()
  }, [item.fresh, motionEnabled])

  return (
    <div
      ref={ref}
      style={{ height }}
      className='hover:bg-muted -mx-1.5 flex cursor-default items-center gap-2.25 rounded-lg px-1.5 transition-colors'
    >
      <span
        style={{ backgroundColor: `hsl(${hueOf(item.name)} 55% 42%)` }}
        className='grid size-6 shrink-0 place-items-center rounded-md text-[11px] font-bold text-white'
      >
        {initials(item.name)}
      </span>
      <div className='min-w-0 flex-1 leading-tight'>
        <b className='block truncate text-xs font-medium'>{item.name}</b>
        <span className='text-muted-foreground block truncate text-[10.5px]'>
          Seat {item.seat} · Group {item.group}
        </span>
      </div>
      <div className='shrink-0 text-right leading-tight'>
        <b className='block text-xs font-semibold tabular-nums'>{item.time}</b>
        <span className={cn('block text-[10px] font-medium', boarded ? 'text-(--bp-ok)' : 'text-destructive')}>
          {boarded ? 'Boarded' : 'Wrong gate'}
        </span>
      </div>
    </div>
  )
}

const FeedList = ({
  feed,
  rows,
  height,
  motionEnabled
}: {
  feed: FeedItem[]
  rows: number
  height: number
  motionEnabled: boolean
}) => (
  <div className='mt-1 flex flex-col'>
    {feed.slice(0, rows).map(item => (
      <FeedRow key={item.id} item={item} height={height} motionEnabled={motionEnabled} />
    ))}
  </div>
)

type Bind = (key: string) => (element: El | null) => void

const Scanner = ({
  layout,
  ui,
  bind,
  motionEnabled
}: {
  layout: Layout
  ui: Ui
  bind: Bind
  motionEnabled: boolean
}) => {
  const passenger = passengerAt(ui.tc)
  const scanning = ui.phase === 'auth'
  const compactAuth = !layout.wide && scanning

  return (
    <div
      style={{ left: layout.tx, top: layout.ty, width: layout.tw, height: layout.th, fontSize: layout.fs }}
      className='absolute flex flex-col gap-[.6em] rounded-[1.5em] border border-(--bp-term-border) bg-(--bp-term) p-[.8em] shadow-[0_1px_2px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.06)]'
    >
      <div
        style={{ height: layout.padH }}
        data-on={scanning}
        className='relative flex shrink-0 flex-col items-center justify-center gap-[.3em] overflow-hidden rounded-[1em] bg-(--bp-pad) text-[#8b8b94] transition-[box-shadow,color,background-color] duration-300 data-[on=true]:bg-[#1e2a44] data-[on=true]:text-blue-600 data-[on=true]:shadow-[inset_0_0_0_1px_#3b82f6] dark:data-[on=true]:text-blue-400'
      >
        <IconPlaceholder
          lucide='ScanLineIcon'
          tabler='IconLineScan'
          hugeicons='ScanLine'
          phosphor='ScanIcon'
          remixicon='RiQrScanLine'
          className='size-[2.3em]'
          strokeWidth={1.8}
        />
        <span className='text-[.82em] tracking-[.02em]'>Scan pass here</span>
        {scanning && <ScanLine motionEnabled={motionEnabled} />}
      </div>
      <div className='relative min-h-0 flex-1 overflow-hidden rounded-[.9em] bg-zinc-950 text-zinc-50'>
        <div className='flex h-full flex-col px-[.75em] py-[.65em]'>
          <div className='flex items-center justify-between text-[.88em] whitespace-nowrap text-zinc-400'>
            <span>Gate {GATE}</span>
            <IconPlaceholder
              lucide='PlaneIcon'
              tabler='IconPlaneDeparture'
              hugeicons='Airplane01Icon'
              phosphor='AirplaneTiltIcon'
              remixicon='RiPlaneLine'
              className='size-[1.1em]'
            />
          </div>
          <div className='mt-[.1em] text-[2.05em] leading-[1.2] font-semibold tracking-tight whitespace-nowrap tabular-nums'>
            {FLIGHT}
          </div>
          <div className='flex items-center gap-[.45em] text-[.92em] whitespace-nowrap text-zinc-400'>
            {scanning && (
              <i
                className={cn(
                  'size-[.95em] shrink-0 rounded-full border-[1.5px] border-white/20 border-t-blue-400',
                  motionEnabled && 'animate-spin'
                )}
              />
            )}
            <span>{ui.phase === 'idle' ? 'Scan boarding pass' : 'Verifying…'}</span>
          </div>
          {compactAuth ? (
            <div className='mt-auto flex flex-col gap-[.32em]'>
              {COMPACT_STEPS.map((step, index) => {
                const done = ui.active > step.after
                const active = !done && (index === 0 || ui.active > COMPACT_STEPS[index - 1].after)

                return (
                  <div
                    key={step.label}
                    className={cn(
                      'flex items-center gap-[.5em] text-[.88em] whitespace-nowrap',
                      done || active ? 'text-zinc-200' : 'text-zinc-500'
                    )}
                  >
                    <i
                      className={cn(
                        'grid size-[1.1em] shrink-0 place-items-center rounded-full border-[1.5px] border-zinc-700',
                        active && cn('border-t-blue-400', motionEnabled && 'animate-spin'),
                        done && 'border-green-600 bg-green-600 dark:border-green-400 dark:bg-green-400'
                      )}
                    >
                      {done && (
                        <IconPlaceholder
                          lucide='CheckIcon'
                          tabler='IconCheck'
                          hugeicons='Tick02Icon'
                          phosphor='CheckIcon'
                          remixicon='RiCheckLine'
                          className='size-[.72em] text-white'
                          strokeWidth={3.5}
                        />
                      )}
                    </i>
                    {step.label}
                  </div>
                )
              })}
            </div>
          ) : (
            <div className='mt-auto flex justify-between gap-[.5em] border-t border-dashed border-zinc-800 pt-[.45em] text-[.86em] whitespace-nowrap text-zinc-400'>
              <span className='truncate'>{passenger.name}</span>
              <span>Seat {passenger.seat}</span>
            </div>
          )}
        </div>
        <div
          data-show={ui.phase === 'done'}
          className='absolute inset-0 flex flex-col items-center justify-center gap-[.2em] bg-zinc-950 bg-[radial-gradient(circle_at_50%_38%,rgba(34,197,94,0.26),rgba(34,197,94,0)_72%)] text-center opacity-0 transition-opacity duration-150 data-[show=true]:opacity-100'
        >
          <svg viewBox='0 0 40 40' fill='none' className='mb-[.15em] size-[2.7em]'>
            <circle cx='20' cy='20' r='17' stroke='#22c55e' strokeWidth='2.5' opacity='0.35' />
            <path
              ref={bind('check')}
              d='M12.5 20.5l5 5 10-11'
              stroke='#22c55e'
              strokeWidth='3'
              strokeLinecap='round'
              strokeLinejoin='round'
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1}
            />
          </svg>
          <b className='text-[1.08em] font-semibold'>Boarded</b>
          <span className='text-[.84em] whitespace-nowrap text-zinc-400'>
            {passenger.name} · Seat {passenger.seat}
          </span>
        </div>
      </div>
    </div>
  )
}

const BoardingPass = ({ layout, face, bind }: { layout: Layout; face: number; bind: Bind }) => {
  const passenger = passengerAt(face)

  return (
    <div
      ref={bind('card')}
      style={{
        width: layout.cw,
        height: layout.ch,
        fontSize: layout.cw / 15.6,
        transform: `translate(${layout.hx}px, ${layout.hy}px)`
      }}
      className='pointer-events-none absolute top-0 left-0 z-2 origin-center will-change-transform'
    >
      <div className='absolute inset-0 flex flex-col overflow-hidden rounded-[.9em] bg-white text-zinc-900 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.12),0_6px_16px_-6px_rgba(0,0,0,0.35)] backface-hidden'>
        <div
          style={{ background: `linear-gradient(90deg, ${passenger.from}, ${passenger.to})` }}
          className='flex shrink-0 items-center justify-between px-[.9em] py-[.5em] text-[.8em] font-semibold tracking-[.04em] whitespace-nowrap text-white'
        >
          <span>
            {AIRLINE} · {FLIGHT}
          </span>
          <IconPlaceholder
            lucide='PlaneIcon'
            tabler='IconPlaneDeparture'
            hugeicons='Airplane01Icon'
            phosphor='AirplaneTiltIcon'
            remixicon='RiPlaneLine'
            className='size-[1.3em]'
          />
        </div>
        <div className='flex flex-1 items-center justify-between px-[.9em]'>
          <div>
            <b className='block text-[1.75em] leading-none tracking-[.02em]'>LHR</b>
            <span className='mt-[.3em] block text-[.6em] text-zinc-500'>London</span>
          </div>
          <div className='mx-[.6em] flex flex-1 items-center gap-[.3em] text-zinc-400'>
            <i className='h-0 flex-1 border-t-[1.5px] border-dashed border-zinc-300' />
            <IconPlaceholder
              lucide='PlaneIcon'
              tabler='IconPlaneDeparture'
              hugeicons='Airplane01Icon'
              phosphor='AirplaneTiltIcon'
              remixicon='RiPlaneLine'
              className='size-[1.3em] shrink-0'
            />
            <i className='h-0 flex-1 border-t-[1.5px] border-dashed border-zinc-300' />
          </div>
          <div className='text-right'>
            <b className='block text-[1.75em] leading-none tracking-[.02em]'>JFK</b>
            <span className='mt-[.3em] block text-[.6em] text-zinc-500'>New York</span>
          </div>
        </div>
        <div className='flex shrink-0 justify-between border-t-[1.5px] border-dashed border-zinc-200 px-[.9em] pt-[.55em] pb-[.65em]'>
          {[
            ['Seat', passenger.seat],
            ['Gate', GATE],
            ['Group', String(passenger.group)]
          ].map(([label, value]) => (
            <div key={label}>
              <span className='block text-[.58em] tracking-[.06em] text-zinc-500 uppercase'>{label}</span>
              <b className='mt-[.15em] block text-[.95em]'>{value}</b>
            </div>
          ))}
        </div>
        <div
          ref={bind('shine')}
          className='pointer-events-none absolute -inset-x-[40%] -inset-y-[60%] bg-[linear-gradient(115deg,transparent_40%,rgba(0,0,0,0.05)_50%,transparent_60%)]'
        />
      </div>
    </div>
  )
}

const Pipeline = ({ layout, ui, bind }: { layout: Layout; ui: Ui; bind: Bind }) => {
  const passenger = passengerAt(ui.tc)
  const showSub = layout.pipeW >= 210

  return (
    <div
      style={{ left: layout.pipeX, top: 14, width: layout.pipeW, height: layout.MH - 28 }}
      className='absolute flex flex-col'
    >
      <div className='flex h-5.5 shrink-0 items-center justify-between text-xs font-semibold whitespace-nowrap'>
        Journey
        <span ref={bind('headerMs')} className='text-muted-foreground text-[11px] font-medium tabular-nums'>
          Waiting for scan
        </span>
      </div>
      <div ref={bind('rows')} className='relative flex flex-1 flex-col justify-between pt-1.5 pb-0.5'>
        <div ref={bind('line')} className='bg-border absolute left-2 w-[1.5px] -translate-x-1/2' />
        <div ref={bind('fill')} className='absolute left-2 h-0 w-[1.5px] -translate-x-1/2 bg-(--bp-ok)' />
        {STEPS.map((step, index) => {
          const state = ui.steps[index]

          const sub =
            index === 2
              ? `Group ${passenger.group} · called`
              : index === 4
                ? `Seat ${passenger.seat} confirmed`
                : step.sub

          return (
            <div key={step.title} ref={bind(`row${index}`)} className='relative flex items-center gap-2.5'>
              <div
                data-state={state}
                className='bg-card relative z-1 grid size-4.25 shrink-0 place-items-center rounded-full border-[1.5px] data-[state=1]:animate-spin data-[state=1]:border-[color-mix(in_oklab,var(--bp-accent)_22%,transparent)] data-[state=1]:border-t-(--bp-accent) data-[state=2]:border-(--bp-ok) data-[state=2]:bg-(--bp-ok) motion-reduce:data-[state=1]:animate-none'
              >
                {state === 2 && (
                  <IconPlaceholder
                    lucide='CheckIcon'
                    tabler='IconCheck'
                    hugeicons='Tick02Icon'
                    phosphor='CheckIcon'
                    remixicon='RiCheckLine'
                    className='size-2.5 text-white'
                    strokeWidth={3.5}
                  />
                )}
              </div>
              <div className='min-w-0 flex-1'>
                <b
                  className={cn(
                    'block truncate text-xs whitespace-nowrap',
                    state === 0 ? 'text-muted-foreground font-medium' : 'font-medium'
                  )}
                >
                  {step.title}
                </b>
                {showSub && <span className='text-muted-foreground block truncate text-[10.5px]'>{sub}</span>}
              </div>
              <div
                ref={bind(`ms${index}`)}
                className={cn(
                  'shrink-0 text-[11px] tabular-nums',
                  state === 2 ? 'text-foreground' : 'text-muted-foreground'
                )}
              >
                —
              </div>
            </div>
          )
        })}
      </div>
      {layout.pipeBoxes && (
        <div className='mt-2.5 grid shrink-0 grid-cols-2 gap-2'>
          <div className='bg-muted h-12 min-w-0 rounded-lg border px-2.5 py-1.5'>
            <span className='text-muted-foreground block text-[10.5px] whitespace-nowrap'>Gate time</span>
            <b ref={bind('e2e')} className='mt-0.5 block truncate text-sm font-semibold tabular-nums'>
              —
            </b>
          </div>
          <div className='bg-muted h-12 min-w-0 rounded-lg border px-2.5 py-1.5'>
            <span className='text-muted-foreground block text-[10.5px] whitespace-nowrap'>Seat</span>
            <b className='mt-0.5 block truncate text-sm font-semibold tabular-nums'>{passenger.seat}</b>
          </div>
        </div>
      )}
    </div>
  )
}

const SidePanel = ({
  layout,
  feed,
  delta,
  bind,
  motionEnabled
}: {
  layout: Layout
  feed: FeedItem[]
  delta: string
  bind: Bind
  motionEnabled: boolean
}) => (
  <div
    style={{ left: layout.MW + BOARD_GAP, top: 0, width: PANEL_WIDTH, height: layout.H }}
    className='bg-card absolute flex flex-col overflow-hidden rounded-xl border p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.05)]'
  >
    <div className='h-14 shrink-0'>
      <div className='text-muted-foreground text-[11px]'>Boarded · {FLIGHT}</div>
      <div className='mt-0.5 flex items-center gap-2'>
        <b ref={bind('count')} className='text-xl font-semibold tracking-tight tabular-nums'>
          {START_COUNT}
        </b>
        <span className='text-muted-foreground text-xs whitespace-nowrap'>/ {CAPACITY}</span>
        <span
          ref={bind('delta')}
          className='rounded-full bg-[color-mix(in_oklab,var(--bp-ok)_13%,transparent)] px-1.75 py-0.5 text-[11px] font-medium whitespace-nowrap text-(--bp-ok) opacity-0 transition-opacity duration-300'
        >
          {delta}
        </span>
      </div>
      <div className='bg-muted mt-1.75 h-1 overflow-hidden rounded-full'>
        <div
          ref={bind('bar')}
          style={{ width: `${((START_COUNT / CAPACITY) * 100).toFixed(1)}%` }}
          className='h-full rounded-full bg-(--bp-ok)'
        />
      </div>
    </div>
    {layout.stats && (
      <div className='mt-3 grid shrink-0 grid-cols-2 gap-2'>
        <div className='bg-muted h-12 min-w-0 rounded-lg border px-2.5 py-1.5'>
          <span className='text-muted-foreground block text-[10.5px] whitespace-nowrap'>Departs in</span>
          <b ref={bind('departs')} className='mt-0.5 block truncate text-sm font-semibold tabular-nums'>
            {departsText(0)}
          </b>
        </div>
        <div className='bg-muted h-12 min-w-0 rounded-lg border px-2.5 py-1.5'>
          <span className='text-muted-foreground block text-[10.5px] whitespace-nowrap'>Gate status</span>
          <b className='mt-0.5 block truncate text-sm font-semibold tabular-nums'>{GATE} · Open</b>
        </div>
      </div>
    )}
    <div className='mt-3 flex h-5 shrink-0 items-center justify-between text-xs font-semibold'>
      Recent boardings
      <span className='text-muted-foreground flex items-center gap-1.25 text-[10.5px] font-medium'>
        <BlinkDot className='size-1.5 rounded-full bg-(--bp-ok)' motionEnabled={motionEnabled} />
        Live
      </span>
    </div>
    <FeedList feed={feed} rows={layout.feedRows} height={layout.feedHeight} motionEnabled={motionEnabled} />
  </div>
)

const BottomPanel = ({
  layout,
  feed,
  bind,
  motionEnabled
}: {
  layout: Layout
  feed: FeedItem[]
  bind: Bind
  motionEnabled: boolean
}) => (
  <div
    style={{ left: 0, top: layout.MH + BOARD_GAP, width: layout.W, height: layout.H - layout.MH - BOARD_GAP }}
    className='bg-card absolute flex flex-col overflow-hidden rounded-xl border px-3.5 py-3 shadow-[0_1px_2px_rgba(0,0,0,0.05)]'
  >
    <div className='flex h-5 shrink-0 items-center justify-between text-xs font-semibold'>
      Recent boardings
      <span ref={bind('bottomCount')} className='text-muted-foreground text-[10.5px] font-medium tabular-nums'>
        {START_COUNT} / {CAPACITY} boarded
      </span>
    </div>
    <FeedList feed={feed} rows={layout.bottomRows} height={layout.bottomHeight} motionEnabled={motionEnabled} />
  </div>
)

const initialUi = (): Ui => ({
  tc: 0,
  phase: 'idle',
  active: -1,
  mode: 'idle',
  over: false,
  face: 0,
  steps: [0, 0, 0, 0, 0]
})

const uiKey = (ui: Ui) => `${ui.tc}|${ui.phase}|${ui.active}|${ui.mode}|${ui.over}|${ui.face}|${ui.steps.join('')}`

const BoardingPassIllustration = () => {
  const reducedMotion = Boolean(useReducedMotion())
  const slotRef = useRef<HTMLDivElement>(null)
  const mainRef = useRef<HTMLDivElement>(null)
  const els = useRef<Record<string, El | null>>({})
  const layoutRef = useRef<Layout | null>(null)
  const lineGeometry = useRef({ top: 0, height: 0 })
  const keyRef = useRef('')

  const simRef = useRef<Sim>({
    clock: 0,
    init: false,
    pose: { x: 0, y: 0, s: 1, r: 0, rx: 0, ry: 0 },
    drag: false,
    over: false,
    offset: { x: 0, y: 0 },
    pointer: { x: 0, y: 0 },
    idleAt: 0,
    startedAt: null,
    sequence: 0,
    approvedSequence: -1,
    tc: 0,
    face: 0,
    flipAt: -9,
    toastAt: -9,
    minutes: START_CLOCK,
    count: START_COUNT,
    shown: START_COUNT,
    nextId: SEED_FEED.length + 1
  })

  const { w, h } = useElementSize(slotRef)
  const running = useInView(slotRef)
  const layout = useMemo(() => computeLayout(w || DEFAULT_WIDTH, h || DEFAULT_HEIGHT), [w, h])
  const [ui, setUi] = useState<Ui>(initialUi)
  const [feed, setFeed] = useState<FeedItem[]>(SEED_FEED)

  const bind: Bind = key => element => {
    els.current[key] = element
  }

  useEffect(() => {
    layoutRef.current = layout
  }, [layout])

  useLayoutEffect(() => {
    const rows = els.current.rows
    const first = els.current.row0
    const last = els.current.row4

    if (!layout.pipe || !rows || !(first instanceof HTMLElement) || !(last instanceof HTMLElement)) return

    const top = first.offsetTop + first.offsetHeight / 2
    const height = last.offsetTop + last.offsetHeight / 2 - top

    lineGeometry.current = { top, height }

    if (els.current.line) {
      els.current.line.style.top = `${top}px`
      els.current.line.style.height = `${height}px`
    }

    if (els.current.fill) els.current.fill.style.top = `${top}px`
  }, [layout])

  useEffect(() => {
    const sim = simRef.current
    const main = mainRef.current

    if (!main) return

    const pointFrom = (event: PointerEvent) => {
      const rect = main.getBoundingClientRect()

      sim.pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top }
    }

    const onCard = () => {
      const current = layoutRef.current

      if (!current) return false

      return (
        sim.pointer.x > sim.pose.x &&
        sim.pointer.x < sim.pose.x + current.cw &&
        sim.pointer.y > sim.pose.y &&
        sim.pointer.y < sim.pose.y + current.ch
      )
    }

    const down = (event: PointerEvent) => {
      pointFrom(event)

      if (sim.startedAt === null && onCard()) {
        sim.drag = true
        sim.offset = { x: sim.pointer.x - sim.pose.x, y: sim.pointer.y - sim.pose.y }

        try {
          main.setPointerCapture(event.pointerId)
        } catch {
          sim.drag = true
        }

        event.preventDefault()
      }
    }

    const move = (event: PointerEvent) => {
      pointFrom(event)
      sim.over = onCard()
    }

    const up = (event: PointerEvent) => {
      sim.drag = false

      try {
        main.releasePointerCapture(event.pointerId)
      } catch {
        sim.drag = false
      }
    }

    const leave = () => {
      sim.over = false
    }

    main.addEventListener('pointerdown', down)
    main.addEventListener('pointermove', move)
    main.addEventListener('pointerup', up)
    main.addEventListener('pointercancel', up)
    main.addEventListener('pointerleave', leave)

    return () => {
      main.removeEventListener('pointerdown', down)
      main.removeEventListener('pointermove', move)
      main.removeEventListener('pointerup', up)
      main.removeEventListener('pointercancel', up)
      main.removeEventListener('pointerleave', leave)
    }
  }, [])

  useEffect(() => {
    if (!running) return

    const sim = simRef.current
    let frame = 0
    let last = performance.now()

    const frameAt = (now: number) => {
      const L = layoutRef.current

      frame = requestAnimationFrame(frameAt)

      if (!L) return

      const dt = clamp(0, 0.05, (now - last) / 1000)

      last = now
      sim.clock += dt

      const t = sim.clock
      const home: Pose = { x: L.hx, y: L.hy, s: 1, r: 0 }
      const tap: Pose = { x: L.tapX, y: L.tapY, s: 0.8, r: -7 }

      if (!sim.init) {
        sim.pose.x = home.x
        sim.pose.y = home.y
        sim.init = true
      }

      if (sim.startedAt !== null && t - sim.startedAt >= RESET_AT) {
        sim.startedAt = null
        sim.tc += 1
        sim.flipAt = t
        sim.idleAt = t
      }

      const elapsed = sim.startedAt === null ? null : t - sim.startedAt
      let target: Pose
      let follow = false

      if (elapsed !== null) {
        if (elapsed < RETURN_AT) target = tap
        else if (elapsed < RETURN_DONE) {
          const k = ease(elapsed - RETURN_AT)

          target = { x: lerp(tap.x, home.x, k), y: lerp(tap.y, home.y, k), s: lerp(tap.s, 1, k), r: lerp(tap.r, 0, k) }
        } else target = home
      } else if (sim.drag) {
        target = {
          x: clamp(6, Math.max(6, L.MW - L.cw - 6), sim.pointer.x - sim.offset.x),
          y: clamp(6, Math.max(6, L.MH - L.ch - 6), sim.pointer.y - sim.offset.y),
          s: 1.04,
          r: 0
        }
        follow = true

        const cx = target.x + L.cw / 2
        const cy = target.y + L.ch / 2

        if (cx > L.zone.x0 && cx < L.zone.x1 && cy > L.zone.y0 && cy < L.zone.y1) {
          sim.drag = false
          sim.startedAt = t
          sim.sequence += 1
          target = tap
          follow = false
        }
      } else {
        const phase = (t - sim.idleAt) % NUDGE_PERIOD
        const nudge = !reducedMotion && phase > 1.5 && phase < 2.5 ? Math.sin(Math.PI * (phase - 1.5)) : 0

        target = {
          x: home.x - nudge * 16,
          y: home.y + (reducedMotion ? 0 : Math.sin(t * 1.6) * 3),
          s: sim.over ? 1.03 : 1,
          r: reducedMotion ? 0 : Math.sin(t * 1.1) * 1.2 - nudge * 3
        }
      }

      const mode: Ui['mode'] = sim.drag ? 'drag' : sim.startedAt !== null ? 'seq' : 'idle'
      const k = 1 - Math.exp(-dt * (follow ? 18 : 12))
      const nx = lerp(sim.pose.x, target.x, k)
      const ny = lerp(sim.pose.y, target.y, k)
      const vx = dt > 0 ? (nx - sim.pose.x) / dt : 0
      const vy = dt > 0 ? (ny - sim.pose.y) / dt : 0
      const k2 = 1 - Math.exp(-dt * 9)

      sim.pose.x = nx
      sim.pose.y = ny
      sim.pose.s = lerp(sim.pose.s, target.s, k)
      sim.pose.r = lerp(sim.pose.r, target.r, k)
      sim.pose.ry = lerp(sim.pose.ry, reducedMotion ? 0 : clamp(-24, 24, vx * 0.05), k2)
      sim.pose.rx = lerp(sim.pose.rx, reducedMotion ? 0 : clamp(-18, 18, -vy * 0.05), k2)

      if (elapsed !== null && elapsed >= APPROVED_AT && sim.approvedSequence !== sim.sequence) {
        sim.approvedSequence = sim.sequence
        sim.toastAt = t

        const boarded = passengerAt(sim.tc)

        sim.minutes += 1
        sim.count = sim.count >= COUNT_WRAP_AT ? COUNT_WRAP_TO : sim.count + 1

        const item: FeedItem = {
          id: sim.nextId,
          name: boarded.name,
          seat: boarded.seat,
          group: boarded.group,
          time: clockText(sim.minutes),
          status: 'ok',
          fresh: true
        }

        sim.nextId += 1
        setFeed(prev => [item, ...prev.map(row => ({ ...row, fresh: false }))].slice(0, FEED_LIMIT))
      }

      const flip = progress(t - sim.flipAt, 0, 0.5)

      if (sim.face !== sim.tc && flip >= 0.5) sim.face = sim.tc

      const flipAngle = !reducedMotion && flip > 0 && flip < 1 ? Math.sin(Math.PI * flip) * 88 : 0
      const card = els.current.card

      if (card) {
        card.style.transform = `translate(${sim.pose.x.toFixed(1)}px, ${sim.pose.y.toFixed(1)}px) perspective(700px) rotate(${sim.pose.r.toFixed(2)}deg) rotateX(${sim.pose.rx.toFixed(2)}deg) rotateY(${(sim.pose.ry + flipAngle).toFixed(2)}deg) scale(${sim.pose.s.toFixed(3)})`
      }

      const shine = els.current.shine

      if (shine) shine.style.transform = `translateX(${(-sim.pose.ry * 2.2 + (sim.pose.x - L.hx) * 0.12).toFixed(1)}%)`

      setStyle(els.current.slot, 'opacity', Math.hypot(sim.pose.x - L.hx, sim.pose.y - L.hy) > 26 ? '1' : '0')

      const passenger = passengerAt(sim.tc)
      const steps = stepStates(elapsed)
      const phase: Ui['phase'] = elapsed === null ? 'idle' : elapsed < APPROVED_AT ? 'auth' : 'done'
      const active = phase === 'auth' ? STEP_DONE_AT.findIndex(done => (elapsed ?? 0) < done) : -1
      const next: Ui = { tc: sim.tc, phase, active, mode, over: sim.over, face: sim.face, steps }
      const key = uiKey(next)

      if (key !== keyRef.current) {
        keyRef.current = key
        setUi(next)
      }

      const check = els.current.check

      if (check)
        check.style.strokeDashoffset =
          phase === 'done' ? (1 - ease(progress(elapsed ?? 0, APPROVED_AT, APPROVED_AT + 0.45))).toFixed(3) : '1'

      if (L.pipe) {
        const ms = STEP_SPLITS.map(split => Math.round(split * passenger.total))
        const activeStep = steps.indexOf(1)
        let live: number | null = null
        let fraction = 0

        if (elapsed !== null) {
          if (activeStep >= 0) {
            const from = activeStep ? STEP_DONE_AT[activeStep - 1] : 0
            const p = progress(elapsed, from, STEP_DONE_AT[activeStep])

            live = Math.round(lerp(activeStep ? ms[activeStep - 1] : 0, ms[activeStep], p))
            fraction = (activeStep - 1 + p) / 4
          } else fraction = 1
        }

        steps.forEach((state, index) => {
          setText(els.current[`ms${index}`], state === 2 ? seconds(ms[index]) : state === 1 ? seconds(live ?? 0) : '—')
        })

        const geometry = lineGeometry.current

        setStyle(els.current.fill, 'height', `${(geometry.height * Math.max(0, fraction)).toFixed(1)}px`)
        setText(
          els.current.headerMs,
          elapsed === null ? 'Waiting for scan' : seconds(elapsed >= APPROVED_AT ? passenger.total : (live ?? 0))
        )
        setText(els.current.e2e, elapsed === null ? '—' : elapsed >= APPROVED_AT ? seconds(passenger.total) : '…')
      }

      const sinceToast = t - sim.toastAt
      const toastIn = progress(sinceToast, 0, 0.28)
      const toastOut = progress(sinceToast, 2.3, 2.6)
      const toastOpacity = sinceToast < 2.6 ? toastIn * (1 - toastOut) : 0

      setStyle(els.current.toast, 'opacity', toastOpacity.toFixed(3))
      setStyle(els.current.toast, 'transform', `translateY(${((1 - ease(toastIn)) * -8 + toastOut * -6).toFixed(1)}px)`)
      setStyle(els.current.chip, 'opacity', sinceToast < 2.7 ? progress(sinceToast, 2.4, 2.7).toFixed(2) : '1')
      setStyle(els.current.delta, 'opacity', sinceToast < 2.4 ? '1' : '0')

      sim.shown += (sim.count - sim.shown) * Math.min(1, dt * 5)

      if (Math.abs(sim.count - sim.shown) < 0.02) sim.shown = sim.count

      setText(els.current.count, String(Math.round(sim.shown)))
      setText(els.current.bottomCount, `${Math.round(sim.shown)} / ${CAPACITY} boarded`)
      setStyle(els.current.bar, 'width', `${((sim.shown / CAPACITY) * 100).toFixed(1)}%`)
      setText(els.current.departs, departsText(t))
    }

    frame = requestAnimationFrame(frameAt)

    return () => cancelAnimationFrame(frame)
  }, [running, reducedMotion])

  const passenger = passengerAt(ui.tc)
  const motionEnabled = !reducedMotion
  const inactive = ui.mode !== 'seq'

  const compactChip = !layout.chipCentered && layout.MW - layout.tx - layout.tw < 160

  const chipText = compactChip
    ? ui.phase === 'auth'
      ? 'Verifying'
      : ui.mode === 'drag'
        ? 'Hold here'
        : 'Drag pass'
    : ui.phase === 'auth'
      ? 'Verifying pass'
      : ui.mode === 'drag'
        ? 'Hold on the scanner'
        : 'Drag pass to scanner'

  return (
    <div ref={slotRef} className='flex min-h-0 flex-1 items-center justify-center overflow-hidden'>
      <div style={{ width: layout.W, height: layout.H }} className={cn('relative shrink-0 leading-tight', THEME_VARS)}>
        <div
          ref={mainRef}
          style={{ width: layout.MW, height: layout.MH }}
          className={cn(
            'bg-card absolute top-0 left-0 touch-none overflow-hidden rounded-xl border bg-[radial-gradient(var(--bp-dot)_1px,transparent_1.2px)] bg-size-[14px_14px] shadow-[0_1px_2px_rgba(0,0,0,0.05)]',
            ui.mode === 'drag' ? 'cursor-grabbing' : ui.over && ui.mode === 'idle' && 'cursor-grab'
          )}
        >
          {layout.pipe && <Pipeline layout={layout} ui={ui} bind={bind} />}
          <Scanner layout={layout} ui={ui} bind={bind} motionEnabled={motionEnabled} />
          <div
            ref={bind('chip')}
            style={layout.chipCentered ? { left: layout.chipX, top: 12 } : { right: 12, top: 12 }}
            className={cn(
              'bg-card text-muted-foreground absolute flex h-6 items-center gap-1.5 rounded-full border px-2.25 text-[11px] whitespace-nowrap shadow-[0_1px_2px_rgba(0,0,0,0.05)]',
              layout.chipCentered && '-translate-x-1/2'
            )}
          >
            <BlinkDot
              className={cn('size-1.5 rounded-full', inactive ? 'bg-amber-600 dark:bg-amber-400' : 'bg-(--bp-accent)')}
              motionEnabled={motionEnabled}
            />
            <span>{chipText}</span>
          </div>
          <div
            ref={bind('slot')}
            style={{ left: layout.hx, top: layout.hy, width: layout.cw, height: layout.ch }}
            className='text-muted-foreground absolute flex flex-col items-center justify-center gap-1.25 rounded-xl border-[1.5px] border-dashed border-[color-mix(in_oklab,var(--muted-foreground)_45%,transparent)] bg-[color-mix(in_oklab,var(--card)_70%,transparent)] px-2.5 text-[11px] whitespace-nowrap'
          >
            {ui.mode === 'drag' ? (
              <IconPlaceholder
                lucide='MousePointerIcon'
                tabler='IconPointer'
                hugeicons='Cursor01Icon'
                phosphor='CursorIcon'
                remixicon='RiCursorLine'
                className='size-3.75'
              />
            ) : (
              <IconPlaceholder
                lucide='PlaneIcon'
                tabler='IconPlaneDeparture'
                hugeicons='Airplane01Icon'
                phosphor='AirplaneTiltIcon'
                remixicon='RiPlaneLine'
                className='size-3.75'
              />
            )}
            <span className='max-w-full truncate'>
              {ui.mode === 'drag'
                ? layout.cw < 150
                  ? 'Put back'
                  : 'Release to put back'
                : layout.cw < 150
                  ? 'Returns here'
                  : 'Returns after boarding'}
            </span>
          </div>
          <BoardingPass layout={layout} face={ui.face} bind={bind} />
          <div
            ref={bind('toast')}
            style={{ left: layout.toastLeft, top: 10, width: layout.toastWidth }}
            className='bg-card pointer-events-none absolute z-3 flex items-center gap-2.25 rounded-xl border px-2.5 py-2 opacity-0 shadow-[0_6px_16px_-6px_rgba(0,0,0,0.18)]'
          >
            <div className='grid size-6.5 shrink-0 place-items-center rounded-full bg-[color-mix(in_oklab,var(--bp-ok)_14%,transparent)] text-(--bp-ok)'>
              <IconPlaceholder
                lucide='CheckIcon'
                tabler='IconCheck'
                hugeicons='Tick02Icon'
                phosphor='CheckIcon'
                remixicon='RiCheckLine'
                className='size-3.5'
                strokeWidth={2.6}
              />
            </div>
            <div className='min-w-0'>
              <b className='block text-xs font-semibold whitespace-nowrap'>Boarded</b>
              <span className='text-muted-foreground block truncate text-[11px]'>
                {passenger.name} · Seat {passenger.seat} · {seconds(passenger.total)}
              </span>
            </div>
          </div>
        </div>
        {layout.side && <SidePanel layout={layout} feed={feed} delta='+1' bind={bind} motionEnabled={motionEnabled} />}
        {layout.stacked && <BottomPanel layout={layout} feed={feed} bind={bind} motionEnabled={motionEnabled} />}
      </div>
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
  const illustration = <BoardingPassIllustration />

  return (
    <Card className={cn('group size-full min-h-0 overflow-hidden', className)}>
      <CardContent className='flex h-full min-h-0 flex-col gap-6'>
        {illustrationPosition === 'top' && illustration}
        <div className='flex shrink-0 flex-col gap-2'>
          <CardTitle className='text-lg font-semibold'>{title}</CardTitle>
          <CardDescription className='text-sm'>{description}</CardDescription>
        </div>
        {illustrationPosition === 'bottom' && illustration}
      </CardContent>
    </Card>
  )
}

export default BentoCard
