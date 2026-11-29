'use client'

import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react'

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
const ICON_ONLY_WIDTH = 330
const MOCK_WIDTH = 168
const MOCK_HEIGHT = 223

const CYCLE = 10.2
const SEGMENT = 3.4
const SWITCH_AT = 0.62

const THEME_VARS = [
  '[--f-sel:#0d99ff]',
  '[--f-cvs:hsl(240_5%_96%)]',
  '[--f-dot:rgba(9,9,11,0.07)]',
  'dark:[--f-cvs:hsl(240_4%_11%)]',
  'dark:[--f-dot:rgba(255,255,255,0.06)]'
].join(' ')

type ModeKey = 'surface' | 'text' | 'muted' | 'accent' | 'border'

type Mode = {
  name: string
  icon: ReactNode
  radius: number
} & Record<ModeKey, string> & { onAccent: string }

const MODES: Mode[] = [
  {
    name: 'Light',
    icon: (
      <IconPlaceholder
        lucide='SunIcon'
        tabler='IconSun'
        hugeicons='Sun01Icon'
        phosphor='SunIcon'
        remixicon='RiSunLine'
        className='size-[13px] shrink-0'
        strokeWidth={2}
      />
    ),
    surface: '#ffffff',
    text: '#18181b',
    muted: '#71717a',
    accent: '#2563eb',
    onAccent: '#ffffff',
    border: '#e4e4e7',
    radius: 10
  },
  {
    name: 'Dark',
    icon: (
      <IconPlaceholder
        lucide='MoonIcon'
        tabler='IconMoon'
        hugeicons='Moon02Icon'
        phosphor='MoonIcon'
        remixicon='RiMoonLine'
        className='size-[13px] shrink-0'
        strokeWidth={2}
      />
    ),
    surface: '#18181b',
    text: '#fafafa',
    muted: '#a1a1aa',
    accent: '#3b82f6',
    onAccent: '#ffffff',
    border: '#3f3f46',
    radius: 10
  },
  {
    name: 'Sunset',
    icon: (
      <IconPlaceholder
        lucide='PaletteIcon'
        tabler='IconPalette'
        hugeicons='PaintBoardIcon'
        phosphor='PaletteIcon'
        remixicon='RiPaletteLine'
        className='size-[13px] shrink-0'
        strokeWidth={2}
      />
    ),
    surface: '#fff7ed',
    text: '#431407',
    muted: '#9a3412',
    accent: '#ea580c',
    onAccent: '#ffffff',
    border: '#fed7aa',
    radius: 20
  }
]

const COLOR_VARS: { label: string; key: ModeKey }[] = [
  { label: 'surface', key: 'surface' },
  { label: 'text', key: 'text' },
  { label: 'muted', key: 'muted' },
  { label: 'accent', key: 'accent' },
  { label: 'border', key: 'border' }
]

const VARIABLE_COUNT = 8

const COLLECTIONS = [
  {
    label: 'Theme',
    count: '6 vars',
    icon: (
      <IconPlaceholder
        lucide='PaletteIcon'
        tabler='IconPalette'
        hugeicons='PaintBoardIcon'
        phosphor='PaletteIcon'
        remixicon='RiPaletteLine'
        className='text-muted-foreground size-[13px] shrink-0'
        strokeWidth={1.8}
      />
    )
  },
  {
    label: 'Spacing',
    count: '8 vars',
    icon: (
      <IconPlaceholder
        lucide='ArrowLeftRightIcon'
        tabler='IconArrowsLeftRight'
        hugeicons='ArrowLeftRightIcon'
        phosphor='ArrowsLeftRightIcon'
        remixicon='RiArrowLeftRightLine'
        className='text-muted-foreground size-[13px] shrink-0'
        strokeWidth={1.8}
      />
    )
  },
  {
    label: 'Typography',
    count: '5 vars',
    icon: (
      <IconPlaceholder
        lucide='TypeIcon'
        tabler='IconTextSize'
        hugeicons='TextIcon'
        phosphor='TextTIcon'
        remixicon='RiText'
        className='text-muted-foreground size-[13px] shrink-0'
        strokeWidth={1.8}
      />
    )
  }
]

const FEATURES = ['Unlimited projects', 'Team libraries', 'Priority support']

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
  const H = Math.max(0, Math.min(ih - HEIGHT_SPACE, wide ? (tall ? 540 : 260) : tall ? 560 : 236))
  const MW = side ? W - PANEL_WIDTH - BOARD_GAP : W
  const MH = stacked ? Math.round(H * 0.68) : H
  const IW = wide ? INSPECTOR_WIDTH : 0
  const CW = MW - IW - (IW ? 1 : 0)
  const CH = MH - 2
  const zoom = clamp(0.6, wide && tall ? 1.25 : 1.05, Math.min((CH - 68) / MOCK_HEIGHT, (CW - 24) / MOCK_WIDTH))
  const rows = MH >= 330 ? VARIABLE_COUNT : 5
  const rowSpace = MH - 40 - 34 - 14 - 8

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
    mockX: (CW - MOCK_WIDTH * zoom) / 2,
    mockY: 56 + (CH - 56 - MOCK_HEIGHT * zoom) / 2,
    iconOnly: CW < ICON_ONLY_WIDTH,
    rows,
    rowHeight: Math.min(40, rowSpace / rows),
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

const mockVars = (mode: Mode): CSSProperties =>
  ({
    '--bs': mode.surface,
    '--bt': mode.text,
    '--bm': mode.muted,
    '--ba': mode.accent,
    '--bo': mode.onAccent,
    '--bb': mode.border,
    '--br': `${mode.radius}px`
  }) as CSSProperties

const Cursor = ({ color, name, bind }: { color: string; name: string; bind: Bind }) => (
  <div ref={bind('cursor')} className='pointer-events-none absolute top-0 left-0 z-9 will-change-transform'>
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
    <i
      ref={bind('ripple')}
      className='absolute top-0.5 left-0.5 -m-0.75 size-1.5 rounded-full bg-(--f-sel) opacity-0'
    />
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

const PricingMock = ({ mode, layout, bind }: { mode: Mode; layout: Layout; bind: Bind }) => (
  <div
    ref={bind('mock')}
    style={{
      ...mockVars(mode),
      width: MOCK_WIDTH,
      transform: `translate(${layout.mockX}px, ${layout.mockY}px) scale(${layout.zoom})`
    }}
    className='absolute top-0 left-0 flex origin-top-left flex-col rounded-(--br) border border-(--bb) bg-(--bs) px-3.5 py-4 text-(--bt) shadow-[0_1px_2px_rgba(0,0,0,0.08)] will-change-transform [&,&_*]:transition-[background-color,color,border-color,border-radius] [&,&_*]:duration-[550ms]'
  >
    <div className='flex items-center justify-between text-base font-bold'>
      Pro
      <span className='rounded-full bg-[color-mix(in_oklab,var(--ba)_16%,var(--bs))] px-2 py-0.75 text-[9.5px] font-bold text-(--ba)'>
        Popular
      </span>
    </div>
    <div className='mt-2 flex items-baseline gap-0.75'>
      <b className='text-3xl leading-none font-bold tracking-[-0.02em]'>$24</b>
      <span className='text-[11px] text-(--bm)'>/ month</span>
    </div>
    <div className='my-3 h-px bg-(--bb)' />
    <div className='flex flex-col gap-2 text-xs'>
      {FEATURES.map(feature => (
        <div key={feature} className='flex items-center gap-1.75'>
          <IconPlaceholder
            lucide='CheckIcon'
            tabler='IconCheck'
            hugeicons='Tick02Icon'
            phosphor='CheckIcon'
            remixicon='RiCheckLine'
            className='size-[13px] shrink-0 text-(--ba)'
            strokeWidth={2.6}
          />
          {feature}
        </div>
      ))}
    </div>
    <div className='mt-4 flex items-center justify-center rounded-[calc(var(--br)*0.6)] bg-(--ba) px-4 py-2 text-xs font-semibold text-(--bo)'>
      Upgrade
    </div>
  </div>
)

const Switcher = ({ index, iconOnly, bind }: { index: number; iconOnly: boolean; bind: Bind }) => (
  <div
    ref={bind('switch')}
    className='bg-card absolute top-2.5 left-1/2 z-6 flex -translate-x-1/2 gap-0.5 rounded-full border p-0.75 shadow-[0_1px_2px_rgba(0,0,0,0.05)]'
  >
    {MODES.map((mode, i) => (
      <i
        key={mode.name}
        data-chip=''
        className={cn(
          'flex h-6 items-center gap-1.25 overflow-hidden rounded-full text-[11px] font-semibold whitespace-nowrap not-italic transition-colors duration-250',
          iconOnly ? 'px-2' : 'px-2.25',
          i === index ? 'bg-card-foreground text-card' : 'text-muted-foreground'
        )}
      >
        {mode.icon}
        {!iconOnly && mode.name}
      </i>
    ))}
  </div>
)

const VariableRow = ({ mode, prev, row, height }: { mode: Mode; prev: Mode; row: number; height: number }) => {
  const ref = useRef<HTMLDivElement>(null)
  const isColor = row < 5
  const isRadius = row === 5
  const color = isColor ? COLOR_VARS[row].key : null

  const value = color ? mode[color].toUpperCase() : isRadius ? `${mode.radius}px` : row === 6 ? '16' : '14px'
  const before = color ? prev[color].toUpperCase() : isRadius ? `${prev.radius}px` : value

  useEffect(() => {
    if (value === before) return

    ref.current?.animate(
      [{ backgroundColor: 'color-mix(in oklab, #0d99ff 16%, transparent)' }, { backgroundColor: 'transparent' }],
      { duration: 1000, easing: 'ease-out' }
    )
  }, [value, before])

  const label = color ? COLOR_VARS[row].label : isRadius ? 'radius' : row === 6 ? 'spacing/md' : 'size/body'

  return (
    <div
      ref={ref}
      style={{ height }}
      className='text-card-foreground -mx-1.5 flex min-w-0 items-center gap-2.25 rounded-[7px] px-1.5 text-xs whitespace-nowrap'
    >
      {color ? (
        <span
          style={{ backgroundColor: mode[color] }}
          className='size-4 shrink-0 rounded-[5px] shadow-[inset_0_0_0_1px_rgba(128,128,128,0.35)] transition-colors duration-500'
        />
      ) : isRadius ? (
        <span
          style={{ borderRadius: mode.radius > 14 ? 8 : 3 }}
          className='size-4 shrink-0 shadow-[inset_0_0_0_1px_rgba(128,128,128,0.35)] transition-[border-radius] duration-500'
        />
      ) : row === 6 ? (
        <IconPlaceholder
          lucide='ArrowLeftRightIcon'
          tabler='IconArrowsLeftRight'
          hugeicons='ArrowLeftRightIcon'
          phosphor='ArrowsLeftRightIcon'
          remixicon='RiArrowLeftRightLine'
          className='text-muted-foreground size-3.5 shrink-0'
          strokeWidth={1.8}
        />
      ) : (
        <IconPlaceholder
          lucide='TypeIcon'
          tabler='IconTextSize'
          hugeicons='TextIcon'
          phosphor='TextTIcon'
          remixicon='RiText'
          className='text-muted-foreground size-3.5 shrink-0'
          strokeWidth={1.8}
        />
      )}
      <b className='min-w-0 flex-1 truncate font-medium'>{label}</b>
      <em className='text-muted-foreground shrink-0 font-mono text-[10.5px] not-italic'>{value}</em>
    </div>
  )
}

const Inspector = ({ layout, index, prevIndex }: { layout: Layout; index: number; prevIndex: number }) => (
  <div
    style={{ width: layout.IW }}
    className='bg-card absolute top-0 right-0 bottom-0 flex flex-col overflow-hidden border-l'
  >
    <div className='text-card-foreground flex h-10 shrink-0 items-center gap-2 border-b px-3.5 text-xs font-semibold whitespace-nowrap'>
      <IconPlaceholder
        lucide='PaletteIcon'
        tabler='IconPalette'
        hugeicons='PaintBoardIcon'
        phosphor='PaletteIcon'
        remixicon='RiPaletteLine'
        className='text-muted-foreground size-[13px]'
        strokeWidth={1.8}
      />
      Variables
      <span className='text-muted-foreground ml-auto text-[10.5px] font-medium'>Theme</span>
    </div>
    <div className='text-muted-foreground mx-3.5 mt-1.5 mb-0.5 flex h-7 shrink-0 items-center gap-1.5 rounded-lg border px-2.25 text-xs whitespace-nowrap'>
      Mode
      <b className='text-card-foreground ml-auto font-semibold'>{MODES[index].name}</b>
      <IconPlaceholder
        lucide='ArrowDownIcon'
        tabler='IconArrowDown'
        hugeicons='ArrowDown01Icon'
        phosphor='ArrowDownIcon'
        remixicon='RiArrowDownLine'
        className='size-3'
        strokeWidth={2}
      />
    </div>
    <div className='flex min-h-0 flex-1 flex-col px-3.5 pt-0.5 pb-2.5'>
      {Array.from({ length: layout.rows }, (_, row) => (
        <VariableRow key={row} mode={MODES[index]} prev={MODES[prevIndex]} row={row} height={layout.rowHeight} />
      ))}
    </div>
  </div>
)

const ModeRows = ({ index }: { index: number }) => (
  <div className='flex min-h-0 flex-1 flex-col gap-0.5'>
    {MODES.map((mode, i) => (
      <div
        key={mode.name}
        className={cn(
          'text-card-foreground -mx-1.5 flex max-h-10 min-h-0 flex-1 items-center gap-2 rounded-lg px-1.5 text-xs whitespace-nowrap transition-colors duration-250',
          i === index && 'bg-[color-mix(in_oklab,var(--f-sel)_11%,transparent)]'
        )}
      >
        <span className='flex shrink-0 [&>i]:-mr-1 [&>i]:size-3 [&>i]:rounded-[4px] [&>i]:shadow-[inset_0_0_0_1px_rgba(128,128,128,0.4)]'>
          <i style={{ backgroundColor: mode.surface }} />
          <i style={{ backgroundColor: mode.accent }} />
          <i style={{ backgroundColor: mode.text }} />
        </span>
        <b className='flex-1 font-semibold'>{mode.name}</b>
        <IconPlaceholder
          lucide='CheckIcon'
          tabler='IconCheck'
          hugeicons='Tick02Icon'
          phosphor='CheckIcon'
          remixicon='RiCheckLine'
          className={cn(
            'size-3.5 shrink-0 text-(--f-sel) transition-opacity',
            i === index ? 'opacity-100' : 'opacity-0'
          )}
          strokeWidth={2.6}
        />
      </div>
    ))}
  </div>
)

const initialIndex = 0

const VariableIllustration = () => {
  const reducedMotion = Boolean(useReducedMotion())
  const slotRef = useRef<HTMLDivElement>(null)
  const els = useRef<Record<string, El | null>>({})
  const simRef = useRef({ clock: 0 })
  const modeRef = useRef(initialIndex)
  const centers = useRef<number[] | null>(null)

  const { w, h } = useElementSize(slotRef)
  const running = useInView(slotRef)
  const layout = useMemo(() => computeLayout(w || DEFAULT_WIDTH, h || DEFAULT_HEIGHT), [w, h])
  const layoutRef = useRef(layout)
  const [state, setState] = useState({ index: initialIndex, prev: MODES.length - 1 })

  layoutRef.current = layout

  const bind: Bind = key => element => {
    els.current[key] = element
  }

  useEffect(() => {
    centers.current = null
  }, [layout.CW, layout.iconOnly])

  useEffect(() => {
    if (!running) return

    const sim = simRef.current
    let frame = 0
    let last = performance.now()

    const measure = () => {
      const switcher = els.current.switch as HTMLElement | null

      if (!switcher) return null

      const left = (layoutRef.current.CW - switcher.offsetWidth) / 2

      return Array.from(switcher.querySelectorAll<HTMLElement>('[data-chip]')).map(
        chip => left + chip.offsetLeft + chip.offsetWidth / 2
      )
    }

    const frameAt = (now: number) => {
      frame = requestAnimationFrame(frameAt)

      const dt = clamp(0, 0.05, (now - last) / 1000)
      const L = layoutRef.current

      last = now
      sim.clock += reducedMotion ? 0 : dt

      const time = reducedMotion ? 1 : sim.clock
      const u = time % CYCLE
      const index = Math.floor(u / SEGMENT)
      const loc = u - index * SEGMENT
      const prev = (index + 2) % MODES.length
      const active = loc >= SWITCH_AT ? index : prev

      if (modeRef.current !== active) {
        const before = modeRef.current

        modeRef.current = active
        setState({ index: active, prev: before })
      }

      centers.current ??= measure()

      const stops = centers.current

      if (!stops) return

      const k = ease(progress(loc, 0, 0.55))
      const x = lerp(stops[prev], stops[index], k)
      const y = 25 + Math.sin(k * Math.PI) * -10
      const idle = loc > 0.7 ? Math.sin(time * 1.6) * 1.2 : 0
      const press = loc > 0.55 && loc < 0.8 ? 1 - Math.sin(Math.PI * progress(loc, 0.55, 0.8)) * 0.14 : 1
      const flip = x > L.CW - 70

      setStyle(els.current.cursor, {
        transform: `translate(${(x + 4).toFixed(1)}px, ${(y + idle + 4).toFixed(1)}px) scale(${press.toFixed(3)})`
      })

      setStyle(els.current.cursorLabel, { left: flip ? 'auto' : '12px', right: flip ? '10px' : 'auto' })

      const ripple = progress(loc, 0.6, 1.1)

      setStyle(els.current.ripple, {
        opacity: ripple > 0 && ripple < 1 ? (1 - ripple).toFixed(2) : '0',
        transform: `scale(${(1 + ripple * 7).toFixed(2)})`
      })
    }

    frame = requestAnimationFrame(frameAt)

    return () => cancelAnimationFrame(frame)
  }, [running, reducedMotion])

  const mode = MODES[state.index]

  return (
    <div ref={slotRef} className='flex min-h-0 flex-1 items-center justify-center overflow-hidden'>
      <div style={{ width: layout.W, height: layout.H }} className={cn('relative shrink-0 leading-tight', THEME_VARS)}>
        <div
          style={{ width: layout.MW, height: layout.MH }}
          className='bg-card absolute top-0 left-0 overflow-hidden rounded-xl border shadow-[0_1px_2px_rgba(0,0,0,0.05)]'
        >
          <div
            style={{ width: layout.CW }}
            className='absolute top-0 bottom-0 left-0 overflow-hidden bg-(color:--f-cvs) bg-[radial-gradient(var(--f-dot)_1px,transparent_1.2px)] bg-size-[14px_14px]'
          >
            <Switcher index={state.index} iconOnly={layout.iconOnly} bind={bind} />
            <PricingMock mode={mode} layout={layout} bind={bind} />
            <Cursor color='#e5399c' name='Oliver' bind={bind} />
          </div>
          {layout.wide && <Inspector layout={layout} index={state.index} prevIndex={state.prev} />}
        </div>
        {layout.side && (
          <div
            style={{ left: layout.MW + BOARD_GAP, top: 0, width: PANEL_WIDTH, height: layout.H }}
            className='bg-card absolute flex flex-col gap-2.5 overflow-hidden rounded-xl border p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.05)]'
          >
            <PanelTitle title='Collections' aside='3' />
            <div className='flex shrink-0 flex-col gap-0.5'>
              {COLLECTIONS.map((collection, i) => (
                <div
                  key={collection.label}
                  className={cn(
                    'text-card-foreground -mx-1.5 flex h-[30px] items-center gap-2 rounded-lg px-1.5 text-xs whitespace-nowrap',
                    i === 0 && 'bg-[color-mix(in_oklab,var(--f-sel)_12%,transparent)]'
                  )}
                >
                  {collection.icon}
                  <b className='flex-1 font-semibold'>{collection.label}</b>
                  <em className='text-muted-foreground text-[10.5px] not-italic'>{collection.count}</em>
                </div>
              ))}
            </div>
            <PanelTitle title='Modes' aside={mode.name} />
            <ModeRows index={state.index} />
            {layout.stats && (
              <div className='flex shrink-0 gap-2'>
                <Stat label='Variables' value='19' />
                <Stat label='Modes' value='3' />
              </div>
            )}
          </div>
        )}
        {layout.stacked && (
          <div
            style={{ left: 0, top: layout.MH + BOARD_GAP, width: layout.W, height: layout.H - layout.MH - BOARD_GAP }}
            className='bg-card absolute flex flex-col gap-2.5 overflow-hidden rounded-xl border px-3.5 py-3 shadow-[0_1px_2px_rgba(0,0,0,0.05)]'
          >
            <PanelTitle title='Modes' aside='Theme · 6 variables' />
            <ModeRows index={state.index} />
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
  const illustration = <VariableIllustration />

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
