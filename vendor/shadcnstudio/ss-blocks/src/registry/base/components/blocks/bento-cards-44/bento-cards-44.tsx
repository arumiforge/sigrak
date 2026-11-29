'use client'

import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'

import { motion, useInView, useReducedMotion } from 'motion/react'

import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'

import { cn } from '@/lib/utils'

type Drawer = (t: number) => void

interface Clock {
  time: number
  drawers: Set<Drawer>
}

const WIDE_WIDTH = 620
const TALL_HEIGHT = 430
const DEFAULT_WIDTH = 336
const DEFAULT_HEIGHT = 232
const NARROW_MAX = 400
const WIDE_MAX = 1000
const COMPACT_PANEL = 236
const WIDE_PANEL = 260
const WIDE_TALL_PANEL = 440
const STACKED_PANEL = 560
const STACKED_SHARE = 0.58
const SLOT_SPACE = 10
const SIDE_WIDTH = 300
const PANEL_CHROME = 46
const WATCH_ROW_HEIGHT = 41
const TRADE_ROW_HEIGHT = 24
const AXIS_WIDTH = 46
const MIN_CANDLES = 18
const CANDLE_PX = 9
const LIVE_EDGE = 0.6
const BODY_SHARE = 0.62
const VOLUME_SHARE = 0.2
const PLOT_TOP = 6
const PLOT_BOTTOM = 12
const RANGE_LERP = 0.06
const RANGE_PADDING = 0.6
const CANDLE_SECONDS = 1.15
const PRICE_TICKS_PER_SECOND = 4
const WATCH_TICKS_PER_SECOND = 2
const TRADE_SECONDS = 0.8
const FLASH_MS = 260
const TAG_CLEARANCE = 12
const ROW_FLASH_MS = 420
const SPARK_POINTS = 24
const SPARK_STEP = 0.45
const OPEN_PRICE = 100
const START_TIME = 24
const TRADE_CLOCK_START = 14 * 3600 + 32 * 60

const UP = '#22c55e'
const DOWN = '#ef4444'
const UP_TINT = 'rgba(34,197,94,.15)'
const DOWN_TINT = 'rgba(239,68,68,.15)'
const UP_FLASH = 'rgba(34,197,94,.14)'
const DOWN_FLASH = 'rgba(239,68,68,.14)'

const WATCHLIST = [
  { symbol: 'ACME', name: 'Acme Inc.', phase: 0, base: 100 },
  { symbol: 'NOVA', name: 'Nova Labs', phase: 2.1, base: 48 },
  { symbol: 'ORBT', name: 'Orbit Co.', phase: 4.4, base: 212 },
  { symbol: 'KITE', name: 'Kite Pay', phase: 1.2, base: 27 },
  { symbol: 'PLUM', name: 'Plum Health', phase: 3.3, base: 74 }
]

const RANGES = ['1D', '1W', '1M', '1Y']

const clamp = (min: number, max: number, value: number) => Math.max(min, Math.min(max, value))

const hash = (a: number, b: number) => {
  const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453

  return x - Math.floor(x)
}

const priceFn = (s: number, phase = 0, base = 100, amplitude = 1) =>
  base +
  amplitude *
    (6 * Math.sin(s * 0.11 + phase) +
      3.5 * Math.sin(s * 0.27 + 1 + phase) +
      1.6 * Math.sin(s * 0.61 + 2 + phase * 1.3) +
      0.7 * Math.sin(s * 1.3 + phase * 0.7))

const money = (value: number) => value.toFixed(2)

const percent = (value: number) => `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`

const tone = (up: boolean) => (up ? UP : DOWN)

const candleAt = (j: number, current: number, fraction: number) => {
  const open = priceFn(j)
  const close = j === current ? priceFn(current + fraction) : priceFn(j + 1)
  const growth = j === current ? Math.min(1, fraction * 3) : 1

  return {
    open,
    close,
    high: Math.max(open, close) + (0.25 + hash(j, 3) * 0.9) * growth,
    low: Math.min(open, close) - (0.25 + hash(j, 4) * 0.9) * growth,
    volume:
      (0.25 + hash(j, 5) * 0.6 + Math.abs(close - open) * 0.09) * (j === current ? Math.min(1, 0.3 + fraction) : 1)
  }
}

const sparkAt = (t: number, index: number) => {
  const { phase, base } = WATCHLIST[index]
  const s = t / CANDLE_SECONDS

  const values = Array.from({ length: SPARK_POINTS }, (_, q) =>
    priceFn(s - (SPARK_POINTS - 1 - q) * SPARK_STEP, phase, base, base / 100)
  )

  const low = Math.min(...values)
  const high = Math.max(...values)
  const last = values[SPARK_POINTS - 1]
  const first = priceFn(0, phase, base, base / 100)

  return {
    last,
    change: ((last - first) / first) * 100,
    points: values
      .map((value, q) => `${(q / (SPARK_POINTS - 1)) * 80},${22 - ((value - low) / (high - low || 1)) * 20}`)
      .join(' ')
  }
}

const tradeAt = (tick: number) => {
  const at = (n: number) => priceFn((n * TRADE_SECONDS) / CANDLE_SECONDS) + (hash(n, 8) - 0.5) * 0.14
  const price = at(tick)
  const seconds = TRADE_CLOCK_START + Math.floor(tick * TRADE_SECONDS)

  return {
    price,
    up: price >= at(tick - 1),
    size: Math.floor(hash(tick, 9) * 900 + 60),
    time: [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
      .map(value => String(value).padStart(2, '0'))
      .join(':')
  }
}

const usePageVisible = () => {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const onChange = () => setVisible(!document.hidden)

    document.addEventListener('visibilitychange', onChange)

    return () => document.removeEventListener('visibilitychange', onChange)
  }, [])

  return visible
}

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

const useSlotSize = (slotRef: RefObject<HTMLElement | null>) => {
  const { w, h } = useElementSize(slotRef)
  const width = w || DEFAULT_WIDTH
  const height = h || DEFAULT_HEIGHT
  const wide = width >= WIDE_WIDTH
  const tall = height >= TALL_HEIGHT
  const limit = wide ? (tall ? WIDE_TALL_PANEL : WIDE_PANEL) : tall ? STACKED_PANEL : COMPACT_PANEL
  const boardHeight = Math.max(0, Math.min(height - SLOT_SPACE, limit))

  return {
    wide,
    tall,
    boardWidth: Math.max(0, Math.min(width - 4, wide ? WIDE_MAX : NARROW_MAX)),
    boardHeight,
    mainHeight: !wide && tall ? Math.round(boardHeight * STACKED_SHARE) : boardHeight
  }
}

type SlotLayout = ReturnType<typeof useSlotSize>

const useDrawer = (clock: RefObject<Clock>, draw: Drawer) => {
  useEffect(() => {
    const drawers = clock.current.drawers

    drawers.add(draw)
    draw(clock.current.time)

    return () => {
      drawers.delete(draw)
    }
  }, [clock, draw])
}

const Panel = ({
  className,
  style,
  children
}: {
  className?: string
  style?: { height: number }
  children: ReactNode
}) => (
  <div
    style={style}
    className={cn('bg-card flex min-w-0 flex-col overflow-hidden rounded-2xl border px-3.5 py-3 shadow-sm', className)}
  >
    {children}
  </div>
)

const SectionHeader = ({ left, right }: { left: string; right: string }) => (
  <div className='text-muted-foreground mb-1.5 flex shrink-0 justify-between text-[11px] font-semibold'>
    <span>{left}</span>
    <span>{right}</span>
  </div>
)

const MarketPanel = ({ clock, layout }: { clock: RefObject<Clock>; layout: SlotLayout }) => {
  const chartRef = useRef<HTMLDivElement>(null)
  const wicks = useRef<(SVGLineElement | null)[]>([])
  const bodies = useRef<(SVGRectElement | null)[]>([])
  const volumes = useRef<(SVGRectElement | null)[]>([])
  const gridLines = useRef<(SVGLineElement | null)[]>([])
  const axisLabels = useRef<(HTMLSpanElement | null)[]>([])
  const priceLine = useRef<SVGLineElement>(null)
  const guide = useRef<SVGLineElement>(null)
  const halo = useRef<SVGCircleElement>(null)
  const dot = useRef<SVGCircleElement>(null)
  const tag = useRef<HTMLSpanElement>(null)
  const priceText = useRef<HTMLSpanElement>(null)
  const changeText = useRef<HTMLSpanElement>(null)
  const range = useRef({ low: 0, high: 0, ready: false, last: OPEN_PRICE, tick: -1 })
  const timers = useRef<number[]>([])
  const { w, h } = useElementSize(chartRef)
  const { wide, tall, mainHeight } = layout

  const plotWidth = Math.max(0, w - AXIS_WIDTH)
  const slots = Math.max(MIN_CANDLES, Math.floor(plotWidth / CANDLE_PX))
  const step = plotWidth / slots
  const liveX = plotWidth * LIVE_EDGE
  const count = Math.ceil(liveX / step) + 1
  const barWidth = Math.max(3, step * BODY_SHARE)
  const volumeHeight = h * VOLUME_SHARE
  const plotHeight = h - volumeHeight - PLOT_BOTTOM
  const gridCount = h < 120 ? 3 : 4
  const ready = plotWidth > 0 && h > 0

  const startPrice = priceFn(START_TIME / CANDLE_SECONDS)
  const startChange = ((startPrice - OPEN_PRICE) / OPEN_PRICE) * 100

  const draw = useCallback(
    (t: number) => {
      if (!ready) return

      const s = t / CANDLE_SECONDS
      const current = Math.floor(s)
      const fraction = s - current
      const candles = Array.from({ length: count + 1 }, (_, i) => candleAt(current - count + i, current, fraction))
      const min = Math.min(...candles.map(candle => candle.low))
      const max = Math.max(...candles.map(candle => candle.high))
      const state = range.current

      if (!state.ready) {
        state.low = min - RANGE_PADDING
        state.high = max + RANGE_PADDING
        state.ready = true
      } else {
        state.low += (min - RANGE_PADDING - state.low) * RANGE_LERP
        state.high += (max + RANGE_PADDING - state.high) * RANGE_LERP
      }

      const y = (value: number) => PLOT_TOP + (1 - (value - state.low) / (state.high - state.low)) * plotHeight

      candles.forEach((candle, i) => {
        const color = tone(candle.close >= candle.open)
        const x = liveX + (i - count + 0.5 - fraction) * step
        const top = y(Math.max(candle.open, candle.close))
        const bottom = y(Math.min(candle.open, candle.close))
        const volume = candle.volume * volumeHeight
        const wick = wicks.current[i]
        const body = bodies.current[i]
        const bar = volumes.current[i]

        wick?.setAttribute('x1', String(x))
        wick?.setAttribute('x2', String(x))
        wick?.setAttribute('y1', String(y(candle.high)))
        wick?.setAttribute('y2', String(y(candle.low)))
        wick?.setAttribute('stroke', color)
        body?.setAttribute('x', String(x - barWidth / 2))
        body?.setAttribute('width', String(barWidth))
        body?.setAttribute('y', String(top))
        body?.setAttribute('height', String(Math.max(1.5, bottom - top)))
        body?.setAttribute('fill', color)
        bar?.setAttribute('x', String(x - barWidth / 2))
        bar?.setAttribute('width', String(barWidth))
        bar?.setAttribute('y', String(h - volume))
        bar?.setAttribute('height', String(volume))
        bar?.setAttribute('fill', color)
      })

      for (let k = 0; k < gridCount; k++) {
        const value = state.low + ((state.high - state.low) * (k + 0.5)) / gridCount
        const line = gridLines.current[k]
        const label = axisLabels.current[k]

        line?.setAttribute('y1', String(y(value)))
        line?.setAttribute('y2', String(y(value)))

        if (label) {
          label.style.top = `${y(value)}px`
          label.textContent = money(value)
        }
      }

      const latest = candles[count]

      if (!latest) return

      const price = latest.close
      const color = tone(price >= latest.open)
      const priceY = y(price)
      const dotX = liveX + (0.5 - fraction) * step

      axisLabels.current.forEach(label => {
        if (label)
          label.style.opacity = Math.abs(Number.parseFloat(label.style.top) - priceY) < TAG_CLEARANCE ? '0' : ''
      })

      priceLine.current?.setAttribute('y1', String(priceY))
      priceLine.current?.setAttribute('y2', String(priceY))
      priceLine.current?.setAttribute('stroke', color)
      guide.current?.setAttribute('x1', String(dotX))
      guide.current?.setAttribute('x2', String(dotX))
      ;[halo.current, dot.current].forEach(circle => {
        circle?.setAttribute('cx', String(dotX))
        circle?.setAttribute('cy', String(priceY))
        circle?.setAttribute('fill', color)
      })

      if (tag.current) {
        tag.current.style.top = `${priceY}px`
        tag.current.style.background = color
        tag.current.textContent = money(price)
      }

      const tick = Math.floor(t * PRICE_TICKS_PER_SECOND)

      if (tick !== state.tick) {
        const change = ((price - OPEN_PRICE) / OPEN_PRICE) * 100

        if (priceText.current) {
          priceText.current.textContent = money(price)
          priceText.current.style.color = tone(price >= state.last)
          timers.current.push(
            window.setTimeout(() => {
              if (priceText.current) priceText.current.style.color = ''
            }, FLASH_MS)
          )
        }

        if (changeText.current) {
          changeText.current.textContent = percent(change)
          changeText.current.style.background = change >= 0 ? UP_TINT : DOWN_TINT
          changeText.current.style.color = tone(change >= 0)
        }

        state.last = price
        state.tick = tick
      }
    },
    [ready, count, liveX, step, barWidth, volumeHeight, plotHeight, gridCount, h]
  )

  useDrawer(clock, draw)

  useEffect(() => {
    const pending = timers.current

    return () => pending.forEach(timer => window.clearTimeout(timer))
  }, [])

  return (
    <Panel style={{ height: mainHeight }}>
      <div className='flex shrink-0 items-start justify-between gap-2'>
        <div className='min-w-0'>
          <div className='text-muted-foreground flex items-center gap-1.75 text-xs'>
            <span className='bg-foreground text-card flex size-5 items-center justify-center rounded-md text-[10px] font-bold'>
              A
            </span>
            <span className='text-foreground text-xs font-bold tracking-wide'>ACME</span>
            {(wide || tall) && 'NASDAQ'}
          </div>
          <div className='mt-0.75 flex items-baseline gap-2.25'>
            <span
              ref={priceText}
              className='text-2xl leading-[1.1] font-bold tracking-tight tabular-nums transition-colors duration-250'
            >
              {money(startPrice)}
            </span>
            <span
              ref={changeText}
              style={{ background: startChange >= 0 ? UP_TINT : DOWN_TINT, color: tone(startChange >= 0) }}
              className='rounded-full px-2 py-px text-xs font-semibold tabular-nums'
            >
              {percent(startChange)}
            </span>
          </div>
        </div>
        <div className='flex shrink-0 flex-col items-end gap-1.5'>
          <span className='flex items-center gap-1.5 rounded-full bg-emerald-600/14 px-2.25 py-0.5 text-[10.5px] font-bold tracking-wider text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300'>
            <span className='size-1.5 rounded-full bg-emerald-600 motion-safe:animate-pulse dark:bg-emerald-400' />
            LIVE
          </span>
          {(wide || tall) && (
            <div className='text-muted-foreground flex gap-0.5 text-[10.5px] font-semibold'>
              {RANGES.map((label, index) => (
                <span
                  key={label}
                  className={cn('rounded-[7px] px-1.75 py-0.5', index === 0 && 'bg-secondary text-foreground')}
                >
                  {label}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
      <div ref={chartRef} className='relative mt-1.5 min-h-0 flex-1 overflow-hidden'>
        {ready && (
          <>
            <svg width={w} height={h} className='absolute inset-0 block overflow-hidden'>
              {Array.from({ length: gridCount }, (_, k) => (
                <line
                  key={k}
                  ref={element => {
                    gridLines.current[k] = element
                  }}
                  x1={0}
                  x2={plotWidth}
                  strokeWidth={1}
                  opacity={0.7}
                  className='stroke-border'
                />
              ))}
              {Array.from({ length: count + 1 }, (_, i) => (
                <g key={i}>
                  <rect
                    ref={element => {
                      volumes.current[i] = element
                    }}
                    rx={1.5}
                    opacity={0.28}
                  />
                  <line
                    ref={element => {
                      wicks.current[i] = element
                    }}
                    strokeWidth={1.4}
                  />
                  <rect
                    ref={element => {
                      bodies.current[i] = element
                    }}
                    rx={1.5}
                  />
                </g>
              ))}
              <line ref={priceLine} x1={0} x2={plotWidth} strokeDasharray='3 3' strokeWidth={1} />
              <line ref={guide} y1={0} y2={h} strokeWidth={1} strokeDasharray='2 4' className='stroke-border' />
              <circle ref={halo} r={9} opacity={0.22} />
              <circle ref={dot} r={3.5} strokeWidth={1.5} className='stroke-card' />
            </svg>
            {Array.from({ length: gridCount }, (_, k) => (
              <span
                key={k}
                ref={element => {
                  axisLabels.current[k] = element
                }}
                className='text-muted-foreground absolute right-0.5 -translate-y-1/2 text-[10px] tabular-nums'
              />
            ))}
            <span
              ref={tag}
              className='absolute right-0 -translate-y-1/2 rounded-[5px] px-1.5 py-px text-[10.5px] font-bold text-white tabular-nums transition-[background-color] duration-200'
            />
          </>
        )}
      </div>
    </Panel>
  )
}

const WatchRow = ({ clock, index }: { clock: RefObject<Clock>; index: number }) => {
  const rowRef = useRef<HTMLDivElement>(null)
  const lineRef = useRef<SVGPolylineElement>(null)
  const priceRef = useRef<HTMLElement>(null)
  const changeRef = useRef<HTMLSpanElement>(null)
  const state = useRef({ tick: -1, last: undefined as number | undefined })
  const timers = useRef<number[]>([])
  const item = WATCHLIST[index]
  const initial = sparkAt(START_TIME, index)

  const draw = useCallback(
    (t: number) => {
      const tick = Math.floor(t * WATCH_TICKS_PER_SECOND)

      if (tick === state.current.tick) return

      state.current.tick = tick

      const { last, change, points } = sparkAt(t, index)
      const up = change >= 0
      const previous = state.current.last

      lineRef.current?.setAttribute('points', points)
      lineRef.current?.setAttribute('stroke', tone(up))
      if (priceRef.current) priceRef.current.textContent = money(last)

      if (changeRef.current) {
        changeRef.current.textContent = percent(change)
        changeRef.current.style.color = tone(up)
      }

      if (previous !== undefined && Math.abs(last - previous) > 0.0001 && rowRef.current) {
        rowRef.current.style.background = last >= previous ? UP_FLASH : DOWN_FLASH
        timers.current.push(
          window.setTimeout(() => {
            if (rowRef.current) rowRef.current.style.background = ''
          }, ROW_FLASH_MS)
        )
      }

      state.current.last = last
    },
    [index]
  )

  useDrawer(clock, draw)

  useEffect(() => {
    const pending = timers.current

    return () => pending.forEach(timer => window.clearTimeout(timer))
  }, [])

  return (
    <div
      ref={rowRef}
      className='flex items-center gap-2.5 rounded-[10px] px-2 py-1.5 text-xs transition-colors duration-500'
    >
      <span className='flex w-12 flex-col leading-tight'>
        <b className='text-xs font-bold'>{item.symbol}</b>
        <span className='text-muted-foreground truncate text-[10px]'>{item.name}</span>
      </span>
      <svg viewBox='0 0 80 24' preserveAspectRatio='none' className='h-6 min-w-0 flex-1'>
        <polyline
          ref={lineRef}
          points={initial.points}
          stroke={tone(initial.change >= 0)}
          fill='none'
          strokeWidth={1.6}
          strokeLinejoin='round'
          strokeLinecap='round'
        />
      </svg>
      <span className='min-w-14.5 text-right leading-tight tabular-nums'>
        <b ref={priceRef} className='block text-xs'>
          {money(initial.last)}
        </b>
        <span ref={changeRef} style={{ color: tone(initial.change >= 0) }} className='text-[10.5px] font-semibold'>
          {percent(initial.change)}
        </span>
      </span>
    </div>
  )
}

const TradeTape = ({ clock }: { clock: RefObject<Clock> }) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const { h } = useElementSize(containerRef)
  const [tick, setTick] = useState(Math.floor(START_TIME / TRADE_SECONDS))
  const rows = Math.max(2, Math.floor(h / TRADE_ROW_HEIGHT))

  const draw = useCallback((t: number) => setTick(Math.floor(t / TRADE_SECONDS)), [])

  useDrawer(clock, draw)

  return (
    <div ref={containerRef} className='min-h-0 flex-1 overflow-hidden'>
      {h > 0 &&
        Array.from({ length: rows }, (_, i) => {
          const trade = tradeAt(tick - i)

          return (
            <motion.div
              key={tick - i}
              initial={i === 0 ? { opacity: 0, y: -8 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              style={{ height: TRADE_ROW_HEIGHT }}
              className='grid grid-cols-[62px_1fr_52px] items-center gap-2 border-t text-xs tabular-nums first:border-t-0'
            >
              <span className='text-muted-foreground'>{trade.time}</span>
              <b style={{ color: tone(trade.up) }} className='font-semibold'>
                {money(trade.price)}
              </b>
              <span className='text-muted-foreground text-right'>{trade.size}</span>
            </motion.div>
          )
        })}
    </div>
  )
}

const MarketIllustration = ({ layout, running }: { layout: SlotLayout; running: boolean }) => {
  const reducedMotion = Boolean(useReducedMotion())
  const clock = useRef<Clock>({ time: START_TIME, drawers: new Set() })
  const { wide, tall, boardWidth, boardHeight, mainHeight } = layout

  useEffect(() => {
    if (!running || reducedMotion) return

    let frame = 0
    let last = performance.now()

    const tick = (now: number) => {
      clock.current.time += (now - last) / 1000
      last = now
      clock.current.drawers.forEach(draw => draw(clock.current.time))
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)

    return () => cancelAnimationFrame(frame)
  }, [running, reducedMotion])

  const watchRows = clamp(2, tall ? 5 : 4, Math.floor((boardHeight - PANEL_CHROME) / WATCH_ROW_HEIGHT))

  return (
    <div
      style={{ width: boardWidth, height: boardHeight }}
      className={cn('flex min-w-0', !wide && tall ? 'flex-col' : 'flex-row')}
    >
      <div className='flex min-w-0 flex-1 flex-col'>
        <MarketPanel clock={clock} layout={layout} />
        {!wide && tall && (
          <Panel className='mt-3 min-h-0 flex-1'>
            <SectionHeader left='Recent trades' right='Size' />
            <TradeTape clock={clock} />
          </Panel>
        )}
      </div>
      {wide && (
        <Panel style={{ height: mainHeight }} className='ml-3 shrink-0'>
          <div style={{ width: SIDE_WIDTH - 28 }} className='flex min-h-0 flex-1 flex-col gap-1'>
            <SectionHeader left='Watchlist' right='Last · Chg' />
            {Array.from({ length: watchRows }, (_, index) => (
              <WatchRow key={WATCHLIST[index].symbol} clock={clock} index={index} />
            ))}
            {tall && (
              <>
                <div className='h-2.5 shrink-0' />
                <SectionHeader left='Recent trades' right='Size' />
                <TradeTape clock={clock} />
              </>
            )}
          </div>
        </Panel>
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
  const slotRef = useRef<HTMLDivElement>(null)
  const layout = useSlotSize(slotRef)
  const inView = useInView(slotRef)
  const pageVisible = usePageVisible()

  const illustrationSlot = (
    <div
      ref={slotRef}
      aria-hidden='true'
      className='relative flex min-h-0 flex-1 items-center justify-center overflow-hidden'
    >
      <MarketIllustration layout={layout} running={inView && pageVisible} />
    </div>
  )

  return (
    <Card className={cn('group size-full min-h-0 overflow-hidden', className)}>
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
