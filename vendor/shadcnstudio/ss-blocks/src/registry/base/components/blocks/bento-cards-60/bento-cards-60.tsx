'use client'

import { useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'

import { useInView, useReducedMotion } from 'motion/react'

import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { cn } from '@/lib/utils'

const WIDE_WIDTH = 620
const TALL_HEIGHT = 430
const SIDE_WIDTH = 880
const DEFAULT_WIDTH = 336
const DEFAULT_HEIGHT = 232
const NARROW_MAX = 400
const WIDE_MAX = 940
const WIDTH_SPACE = 4
const HEIGHT_SPACE = 10
const PANEL_WIDTH = 260
const BOARD_GAP = 12
const INSPECTOR_WIDTH = 220

const SCREEN_W = 72
const SCREEN_H = 124
const SCREEN_GAP = 26
const BUTTON_Y = SCREEN_H - 18
const SCREENS = ['Welcome', 'Plans', 'Done']
const BUTTONS = ['Get started', 'Continue', 'Open app']
const TOTAL = SCREENS.length
const TRACK_WIDTH = TOTAL * SCREEN_W + (TOTAL - 1) * SCREEN_GAP

const STEP = 1.7
const FLIGHT = 0.7
const CLICK_AT = 0.78
const DOT_TIME = 0.55

const THEME_VARS = [
  '[--f-sel:#0d99ff]',
  '[--f-cvs:hsl(240_5%_96%)]',
  '[--f-dot:rgba(9,9,11,0.07)]',
  'dark:[--f-cvs:hsl(240_4%_11%)]',
  'dark:[--f-dot:rgba(255,255,255,0.06)]'
].join(' ')

const clamp = (min: number, max: number, value: number) => Math.max(min, Math.min(max, value))

const lerp = (from: number, to: number, k: number) => from + (to - from) * k

const ease = (x: number) => {
  const v = clamp(0, 1, x)

  return v < 0.5 ? 2 * v * v : 1 - Math.pow(-2 * v + 2, 2) / 2
}

const progress = (x: number, from: number, to: number) => clamp(0, 1, (x - from) / (to - from))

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
  const tall = ih >= TALL_HEIGHT
  const side = wide && iw >= SIDE_WIDTH
  const stacked = !wide && tall
  const W = Math.max(0, Math.min(iw - WIDTH_SPACE, wide ? WIDE_MAX : NARROW_MAX))
  const H = Math.max(0, Math.min(ih - HEIGHT_SPACE, wide ? (tall ? 380 : 260) : tall ? 500 : 236))
  const MW = side ? W - PANEL_WIDTH - BOARD_GAP : W
  const MH = stacked ? Math.round(H * 0.68) : H
  const IW = wide ? INSPECTOR_WIDTH : 0
  const CW = MW - IW - (IW ? 1 : 0)
  const CH = MH - 2
  const top = wide ? 40 : 52
  const bottom = wide ? 22 : 34
  const zoom = clamp(0.8, 1.7, Math.min((CW - 24) / TRACK_WIDTH, (CH - top - bottom) / (SCREEN_H + 4)))
  const gx = (CW - TRACK_WIDTH * zoom) / 2
  const gy = top + (CH - top - bottom - (SCREEN_H + 4) * zoom) / 2

  return {
    wide,
    side,
    stacked,
    W,
    H,
    MW,
    MH,
    IW,
    CW,
    CH,
    zoom,
    gx,
    gy,
    pillTop: gy + (SCREEN_H + 4) * zoom + 8,
    big: MH >= 330,
    stats: H >= 330
  }
}

type Layout = ReturnType<typeof computeLayout>

type El = HTMLElement | SVGElement

type Bind = (key: string) => (element: El | null) => void

const written = new WeakMap<Element, Map<string, string>>()

const remember = (element: Element, key: string, value: string) => {
  const cache = written.get(element) ?? new Map<string, string>()

  written.set(element, cache)

  if (cache.get(key) === value) return false

  cache.set(key, value)

  return true
}

const setStyle = (element: El | null | undefined, values: Record<string, string>) => {
  if (!element) return

  for (const key in values) {
    if (remember(element, key, values[key])) element.style.setProperty(key, values[key])
  }
}

const connector = (k: number) => {
  const x1 = k * (SCREEN_W + SCREEN_GAP) + SCREEN_W
  const y1 = SCREEN_H - 18
  const x2 = (k + 1) * (SCREEN_W + SCREEN_GAP)
  const y2 = 34

  const xb = x2 - 8

  return { d: `M${x1} ${y1} C${x1 + 9} ${y1} ${xb - 9} ${y2} ${xb} ${y2}`, x2, y2 }
}

const Cursor = ({ color, name, bind }: { color: string; name: string; bind: Bind }) => (
  <div ref={bind('cursor')} className='pointer-events-none absolute top-0 left-0 z-9 opacity-0 will-change-transform'>
    <svg
      width='16'
      height='18'
      viewBox='0 0 16 18'
      fill={color}
      stroke='#fff'
      strokeWidth='1.2'
      strokeLinejoin='round'
      className='block drop-shadow-[0_1px_1px_rgba(0,0,0,0.25)]'
    >
      <path d='M1.5 1.2 13.8 8.6 8 10.2 5.3 15.8z' />
    </svg>
    <span
      ref={bind('cursorLabel')}
      style={{ backgroundColor: color }}
      className='absolute top-[15px] left-3 rounded-[6px_6px_6px_2px] px-1.75 py-0.5 text-[10px] font-semibold whitespace-nowrap text-white'
    >
      {name}
    </span>
  </div>
)

const PanelTitle = ({ title, aside }: { title: string; aside?: string }) => (
  <h5 className='text-muted-foreground m-0 flex h-[18px] shrink-0 items-center justify-between text-[11px] font-semibold tracking-[.05em] whitespace-nowrap uppercase'>
    {title}
    {aside && <span className='text-[10.5px] font-medium tracking-normal normal-case'>{aside}</span>}
  </h5>
)

const Stat = ({ label, value }: { label: string; value: string }) => (
  <div className='bg-muted text-muted-foreground flex min-w-0 flex-1 flex-col rounded-[9px] px-2.5 py-1.75 text-[10.5px] whitespace-nowrap'>
    {label}
    <b className='text-card-foreground text-sm tabular-nums'>{value}</b>
  </div>
)

const Line = ({ width, center }: { width: number; center?: boolean }) => (
  <div style={{ width }} className={cn('dark:bg-muted mt-1.25 h-1 rounded-[2px] bg-zinc-200', center && 'mx-auto')} />
)

const PlanRow = ({ name, price, selected }: { name: string; price: string; selected?: boolean }) => (
  <div
    className={cn(
      'flex justify-between rounded-md border px-1.5 py-1 text-[8px] font-semibold',
      selected
        ? 'border-blue-600 bg-blue-600/10 text-blue-600 dark:border-blue-400 dark:bg-blue-400/10 dark:text-blue-400'
        : 'dark:border-border dark:text-muted-foreground border-zinc-200 text-zinc-600'
    )}
  >
    <span>{name}</span>
    <span>{price}</span>
  </div>
)

const ScreenBody = ({ index }: { index: number }) => {
  if (index === 0) {
    return (
      <>
        <div className='size-[18px] rounded-md bg-[linear-gradient(135deg,#8b5cf6,#ec4899)]' />
        <div className='mt-1.75 text-[11px] font-bold tracking-[-0.01em]'>Welcome</div>
        <Line width={48} />
        <Line width={36} />
      </>
    )
  }

  if (index === 1) {
    return (
      <>
        <div className='text-[11px] font-bold tracking-[-0.01em]'>Your plan</div>
        <div className='mt-2 flex flex-1 flex-col gap-1.25'>
          <PlanRow name='Free' price='$0' />
          <PlanRow name='Pro' price='$12' selected />
        </div>
      </>
    )
  }

  return (
    <>
      <div className='mx-auto mt-1.5 grid size-6 place-items-center rounded-full bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400'>
        <IconPlaceholder
          lucide='CheckIcon'
          tabler='IconCheck'
          hugeicons='Tick02Icon'
          phosphor='CheckIcon'
          remixicon='RiCheckLine'
          className='size-3.5'
          strokeWidth={2.5}
        />
      </div>
      <div className='mt-1.75 text-center text-[11px] font-bold tracking-[-0.01em]'>You&apos;re in</div>
      <Line width={42} center />
    </>
  )
}

const Screen = ({ index, active, reducedMotion }: { index: number; active: boolean; reducedMotion: boolean }) => {
  const highlight = useRef<HTMLElement>(null)

  useEffect(() => {
    const element = highlight.current

    if (!element || !active || reducedMotion) return

    const animation = element.animate(
      [{ opacity: 0.45, easing: 'ease-in-out' }, { opacity: 1, easing: 'ease-in-out' }, { opacity: 0.45 }],
      { duration: 1600, iterations: Infinity }
    )

    return () => animation.cancel()
  }, [active, reducedMotion])

  return (
    <div
      style={{ left: index * (SCREEN_W + SCREEN_GAP), width: SCREEN_W, height: SCREEN_H }}
      className={cn(
        'dark:bg-card dark:text-card-foreground absolute top-0 flex flex-col rounded-[9px] bg-white px-2.25 pt-2.5 pb-2 text-zinc-900 transition-[opacity,transform,box-shadow] duration-[350ms]',
        active
          ? '-translate-y-[3px] shadow-[0_0_0_2px_var(--f-sel),0_6px_14px_-6px_rgba(13,153,255,0.45)]'
          : 'opacity-50 shadow-[0_0_0_1px_rgba(0,0,0,0.1),0_1px_2px_rgba(0,0,0,0.08)] dark:shadow-[0_0_0_1px_var(--border),0_1px_2px_rgba(0,0,0,0.3)]'
      )}
    >
      <div className='text-muted-foreground absolute top-[-15px] left-0 flex items-center gap-1 text-[9.5px] font-semibold whitespace-nowrap'>
        {index === 0 && (
          <IconPlaceholder
            lucide='MousePointerIcon'
            tabler='IconPointer'
            hugeicons='Cursor01Icon'
            phosphor='CursorIcon'
            remixicon='RiCursorLine'
            className='size-[9px]'
            strokeWidth={2.4}
          />
        )}
        {SCREENS[index]}
      </div>
      <ScreenBody index={index} />
      <div className='relative mt-auto flex h-5 items-center justify-center rounded-md bg-blue-600 text-[8.5px] font-semibold text-white dark:bg-blue-400'>
        <i
          ref={highlight}
          style={reducedMotion && active ? { opacity: 0.8 } : undefined}
          className='pointer-events-none absolute -inset-[3px] rounded-lg border border-[rgba(13,153,255,0.55)] bg-[rgba(13,153,255,0.14)] opacity-0 transition-opacity duration-300'
        />
        {BUTTONS[index]}
      </div>
    </div>
  )
}

const Flow = ({
  layout,
  current,
  reducedMotion,
  bind
}: {
  layout: Layout
  current: number
  reducedMotion: boolean
  bind: Bind
}) => (
  <div
    style={{
      width: TRACK_WIDTH,
      height: SCREEN_H,
      transform: `translate(${layout.gx}px, ${layout.gy}px) scale(${layout.zoom})`
    }}
    className='absolute top-0 left-0 origin-top-left will-change-transform'
  >
    <svg width={TRACK_WIDTH} height={SCREEN_H} className='pointer-events-none absolute top-0 left-0 overflow-visible'>
      {Array.from({ length: TOTAL - 1 }, (_, k) => {
        const { d, x2, y2 } = connector(k)
        const on = current > k

        return (
          <g key={k}>
            <path
              ref={bind(`path${k}`)}
              d={d}
              fill='none'
              strokeWidth={1.5}
              strokeLinecap='round'
              className={cn(
                'transition-[stroke] duration-[350ms]',
                on ? 'stroke-(--f-sel)' : 'stroke-muted-foreground/55'
              )}
            />
            <polygon
              points={`${x2 - 0.5},${y2} ${x2 - 8.5},${y2 - 4.5} ${x2 - 8.5},${y2 + 4.5}`}
              className={cn('transition-[fill] duration-[350ms]', on ? 'fill-(--f-sel)' : 'fill-muted-foreground/55')}
            />
          </g>
        )
      })}
      <circle ref={bind('dot')} r={3.5} className='fill-(--f-sel) opacity-0' />
    </svg>
    {SCREENS.map((name, k) => (
      <Screen key={name} index={k} active={k === current} reducedMotion={reducedMotion} />
    ))}
  </div>
)

const PropRow = ({ label, value, first }: { label: string; value: string; first?: boolean }) => (
  <div
    className={cn(
      'text-muted-foreground flex h-[34px] items-center justify-between gap-2 text-xs whitespace-nowrap',
      !first && 'border-t'
    )}
  >
    {label}
    <span className='bg-muted text-card-foreground min-w-[46px] rounded-md px-2 py-0.75 text-center text-xs font-semibold whitespace-nowrap tabular-nums'>
      {value}
    </span>
  </div>
)

const Inspector = ({ layout, current }: { layout: Layout; current: number }) => (
  <div
    style={{ width: layout.IW }}
    className='bg-card absolute top-0 right-0 bottom-0 flex flex-col overflow-hidden border-l'
  >
    <div className='text-card-foreground flex h-10 shrink-0 items-center gap-2 border-b px-3.5 text-xs font-semibold whitespace-nowrap'>
      <IconPlaceholder
        lucide='MousePointerIcon'
        tabler='IconPointer'
        hugeicons='Cursor01Icon'
        phosphor='CursorIcon'
        remixicon='RiCursorLine'
        className='text-muted-foreground size-[13px]'
        strokeWidth={1.8}
      />
      Prototype
      <span className='text-muted-foreground ml-auto text-[10.5px] font-medium'>On click</span>
    </div>
    <div className='flex min-h-0 flex-1 flex-col justify-between px-3.5 pt-1.5 pb-2.5'>
      <PropRow first label='From' value={SCREENS[current]} />
      <PropRow label='Action' value='Navigate to' />
      <PropRow label='Destination' value={SCREENS[(current + 1) % TOTAL]} />
      <PropRow label='Animation' value='Smart animate' />
      <PropRow label='Duration' value='300 ms' />
      {layout.big && (
        <>
          <PropRow label='Easing' value='Ease out' />
          <PropRow label='Preserve scroll' value='Off' />
        </>
      )}
    </div>
  </div>
)

const RowShell = ({ active, className, children }: { active: boolean; className?: string; children: ReactNode }) => (
  <div
    className={cn(
      '-mx-1.75 flex min-h-0 min-w-0 flex-1 items-center gap-2.25 rounded-lg px-1.75 whitespace-nowrap transition-colors duration-250',
      active && 'bg-[color-mix(in_oklab,var(--f-sel)_11%,transparent)]',
      className
    )}
  >
    {children}
  </div>
)

const FlowRows = ({ current, interactions }: { current: number; interactions: boolean }) => (
  <div className='flex min-h-0 flex-1 flex-col gap-0.5'>
    {SCREENS.map((name, k) => (
      <RowShell key={name} active={k === current} className='text-card-foreground text-xs'>
        <span
          className={cn(
            'grid size-5 flex-none place-items-center rounded-md text-[10.5px] font-bold transition-colors duration-250',
            k === current ? 'bg-(--f-sel) text-white' : 'bg-muted text-muted-foreground'
          )}
        >
          {k + 1}
        </span>
        <b className='min-w-0 flex-1 truncate font-semibold'>{name}</b>
        <em className='text-muted-foreground flex-none text-[10.5px] not-italic'>Frame</em>
      </RowShell>
    ))}
    {interactions && (
      <>
        <div className='bg-border my-0.5 h-px flex-none' />
        {BUTTONS.map((button, k) => (
          <RowShell
            key={button}
            active={k === current}
            className={cn('text-xs', k === current ? 'text-card-foreground' : 'text-muted-foreground')}
          >
            <IconPlaceholder
              lucide='ArrowRightIcon'
              tabler='IconArrowRight'
              hugeicons='ArrowRight01Icon'
              phosphor='ArrowRightIcon'
              remixicon='RiArrowRightLine'
              className={cn('size-[13px] flex-none', k === current ? 'text-(--f-sel)' : 'text-muted-foreground')}
              strokeWidth={2}
            />
            <b className='min-w-0 flex-1 truncate font-semibold'>
              {button} → {SCREENS[(k + 1) % TOTAL]}
            </b>
            <em className='text-muted-foreground flex-none text-[10.5px] not-italic'>Click</em>
          </RowShell>
        ))}
      </>
    )}
  </div>
)

const initialScreen = 0

const FlowIllustration = () => {
  const reducedMotion = Boolean(useReducedMotion())
  const slotRef = useRef<HTMLDivElement>(null)
  const els = useRef<Record<string, El | null>>({})

  const simRef = useRef({
    clock: 0,
    fired: -1,
    fade: 0,
    move: null as { from: number; to: number; start: number } | null
  })

  const screenRef = useRef(initialScreen)

  const { w, h } = useElementSize(slotRef)
  const running = useInView(slotRef)
  const layout = useMemo(() => computeLayout(w || DEFAULT_WIDTH, h || DEFAULT_HEIGHT), [w, h])
  const layoutRef = useRef(layout)
  const [current, setCurrent] = useState(initialScreen)

  layoutRef.current = layout

  const bind: Bind = key => element => {
    els.current[key] = element
  }

  useEffect(() => {
    if (!running || reducedMotion) return

    const sim = simRef.current
    let frame = 0
    let last = performance.now()

    const target = (index: number, L: Layout) => ({
      x: L.gx + (index * (SCREEN_W + SCREEN_GAP) + SCREEN_W / 2) * L.zoom,
      y: L.gy + BUTTON_Y * L.zoom
    })

    const frameAt = (now: number) => {
      frame = requestAnimationFrame(frameAt)

      const dt = clamp(0, 0.05, (now - last) / 1000)
      const L = layoutRef.current

      last = now
      sim.clock += dt

      const t = sim.clock
      const k = Math.floor(t / STEP)
      const loc = t - k * STEP
      const index = k % TOTAL
      const prev = (k + TOTAL - 1) % TOTAL
      const from = target(prev, L)
      const to = target(index, L)
      const e = ease(progress(loc, 0, FLIGHT))
      const x = lerp(from.x, to.x, e)
      const y = lerp(from.y, to.y, e) - Math.sin(e * Math.PI) * 9
      const press = loc > 0.72 && loc < 0.95 ? 0.9 : 1
      const flip = x > L.MW - 70

      sim.fade = Math.min(1, sim.fade + 0.08)

      setStyle(els.current.cursor, {
        opacity: sim.fade.toFixed(2),
        transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${press})`
      })

      setStyle(els.current.cursorLabel, { left: flip ? 'auto' : '12px', right: flip ? '10px' : 'auto' })

      if (loc > CLICK_AT && sim.fired !== k) {
        const next = (index + 1) % TOTAL

        sim.fired = k
        sim.move = { from: screenRef.current, to: next, start: t }
        screenRef.current = next
        setCurrent(next)
      }

      const dot = els.current.dot as SVGCircleElement | null
      const move = sim.move

      if (!dot) return

      if (move && move.to === move.from + 1) {
        const p = progress(t - move.start, 0, DOT_TIME)
        const path = els.current[`path${move.from}`] as SVGPathElement | null

        if (path && p < 1) {
          const length = path.getTotalLength()
          const point = path.getPointAtLength(length * ease(p))

          dot.setAttribute('cx', point.x.toFixed(1))
          dot.setAttribute('cy', point.y.toFixed(1))
          setStyle(dot, { opacity: (1 - Math.abs(p * 2 - 1) * 0.4).toFixed(2) })

          return
        }

        sim.move = null
      }

      setStyle(dot, { opacity: '0' })
    }

    frame = requestAnimationFrame(frameAt)

    return () => cancelAnimationFrame(frame)
  }, [running, reducedMotion])

  const destination = SCREENS[(current + 1) % TOTAL]

  return (
    <div ref={slotRef} className='flex min-h-0 flex-1 items-center justify-center overflow-hidden'>
      <div style={{ width: layout.W, height: layout.H }} className={cn('relative shrink-0 leading-tight', THEME_VARS)}>
        <div
          style={{ width: layout.MW, height: layout.MH }}
          className='bg-card pointer-events-none absolute top-0 left-0 overflow-hidden rounded-xl border shadow-[0_1px_2px_rgba(0,0,0,0.05)]'
        >
          <div
            style={{ width: layout.CW }}
            className='absolute top-0 bottom-0 left-0 overflow-hidden bg-(color:--f-cvs) bg-[radial-gradient(var(--f-dot)_1px,transparent_1.2px)] bg-size-[14px_14px]'
          >
            <Flow layout={layout} current={current} reducedMotion={reducedMotion} bind={bind} />
            {!layout.wide && (
              <div
                style={{ left: layout.CW / 2, top: layout.pillTop }}
                className='bg-card text-muted-foreground absolute z-5 -translate-x-1/2 rounded-full border px-2.25 py-0.75 text-[10px] font-semibold whitespace-nowrap shadow-[0_1px_2px_rgba(0,0,0,0.05)]'
              >
                On click → <b className='text-card-foreground font-semibold'>{destination}</b>
              </div>
            )}
            <Cursor color='#e5399c' name='Ava' bind={bind} />
          </div>
          {layout.wide && <Inspector layout={layout} current={current} />}
        </div>
        {layout.side && (
          <div
            style={{ left: layout.MW + BOARD_GAP, top: 0, width: PANEL_WIDTH, height: layout.H }}
            className='bg-card absolute flex flex-col gap-2.5 overflow-hidden rounded-xl border p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.05)]'
          >
            <PanelTitle title='Flow 1' aside='3 screens' />
            <FlowRows current={current} interactions />
            {layout.stats && (
              <div className='flex shrink-0 gap-2'>
                <Stat label='Screens' value='3' />
                <Stat label='Interactions' value='3' />
              </div>
            )}
          </div>
        )}
        {layout.stacked && (
          <div
            style={{ left: 0, top: layout.MH + BOARD_GAP, width: layout.W, height: layout.H - layout.MH - BOARD_GAP }}
            className='bg-card absolute flex flex-col gap-2.5 overflow-hidden rounded-xl border px-3.5 py-3 shadow-[0_1px_2px_rgba(0,0,0,0.05)]'
          >
            <PanelTitle title='Flow 1' aside='Auto flow' />
            <FlowRows current={current} interactions={false} />
          </div>
        )}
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
  const illustration = <FlowIllustration />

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
