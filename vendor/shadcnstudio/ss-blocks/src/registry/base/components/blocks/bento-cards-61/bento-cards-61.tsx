'use client'

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject
} from 'react'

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

const ART_WIDTH = 240
const ART_HEIGHT = 150
const HANDLE_LIMIT = 70
const EDGE = 6

const THEME_VARS = [
  '[--f-sel:#0d99ff]',
  '[--f-cvs:hsl(240_5%_96%)]',
  '[--f-dot:rgba(9,9,11,0.07)]',
  'dark:[--f-cvs:hsl(240_4%_11%)]',
  'dark:[--f-dot:rgba(255,255,255,0.06)]'
].join(' ')

type Point = { x: number; y: number; hx: number; hy: number }

type Drag = { index: number; type: 'anchor' | 'out' | 'in' }

const RADIUS = [1, 0.94, 1.05, 0.9, 1.02]

const makePoints = (): Point[] => {
  const cx = 120
  const cy = 76
  const rx = 94
  const ry = 56

  return RADIUS.map((r, i) => {
    const th = -Math.PI / 2 + (i * 2 * Math.PI) / RADIUS.length

    return {
      x: cx + rx * r * Math.cos(th),
      y: cy + ry * r * Math.sin(th),
      hx: 0.433 * (-rx * r * Math.sin(th)),
      hy: 0.433 * (ry * r * Math.cos(th))
    }
  })
}

const clamp = (min: number, max: number, value: number) => Math.max(min, Math.min(max, value))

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
  const top = 66
  const bottom = IW ? 24 : 30
  const zoom = clamp(0.8, 1.8, Math.min((CW - 28) / ART_WIDTH, (CH - top - bottom) / ART_HEIGHT))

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
    zoom,
    ox: (CW - ART_WIDTH * zoom) / 2,
    oy: top + (CH - top - bottom - ART_HEIGHT * zoom) / 2,
    stats: H >= 330
  }
}

type Layout = ReturnType<typeof computeLayout>

const pathData = (points: Point[], hs: number) => {
  const n = points.length
  let d = `M${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`

  for (let i = 0; i < n; i++) {
    const a = points[i]
    const b = points[(i + 1) % n]

    d += ` C${(a.x + a.hx * hs).toFixed(1)} ${(a.y + a.hy * hs).toFixed(1)} ${(b.x - b.hx * hs).toFixed(1)} ${(b.y - b.hy * hs).toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`
  }

  return `${d}Z`
}

const PanelTitle = ({ title, aside }: { title: string; aside?: string }) => (
  <h5 className='text-muted-foreground m-0 flex h-[18px] shrink-0 items-center justify-between text-[11px] font-semibold tracking-[.05em] whitespace-nowrap uppercase'>
    {title}
    {aside && <span className='text-[10.5px] font-medium tracking-normal normal-case'>{aside}</span>}
  </h5>
)

const Stat = ({ label, value }: { label: string; value: string }) => (
  <div className='bg-muted text-muted-foreground flex min-w-0 flex-1 flex-col rounded-[9px] px-2.5 py-1.75 text-[10.5px] whitespace-nowrap'>
    {label}
    <b className='text-card-foreground truncate text-sm tabular-nums'>{value}</b>
  </div>
)

const Switch = ({ on, small, onToggle }: { on: boolean; small?: boolean; onToggle: () => void }) => (
  <button
    type='button'
    role='switch'
    aria-checked={on}
    aria-label='Smooth'
    onClick={onToggle}
    className={cn(
      'relative shrink-0 cursor-pointer rounded-full border-0 p-0 transition-colors duration-200',
      small ? 'h-4 w-[26px]' : 'h-[18px] w-[30px]',
      on ? 'bg-(--f-sel)' : 'bg-[color-mix(in_oklab,var(--muted-foreground)_35%,transparent)]'
    )}
  >
    <span
      className={cn(
        'absolute top-0.5 left-0.5 rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.25)] transition-transform duration-200',
        small ? 'size-3' : 'size-3.5',
        on && (small ? 'translate-x-2.5' : 'translate-x-3')
      )}
    />
  </button>
)

const SquareGlyph = ({ className }: { className: string }) => (
  <IconPlaceholder
    lucide='SquareIcon'
    tabler='IconSquare'
    hugeicons='SquareIcon'
    phosphor='SquareIcon'
    remixicon='RiSquareLine'
    className={className}
    strokeWidth={2}
  />
)

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className='text-muted-foreground flex min-h-[30px] flex-1 items-center justify-between gap-2 border-t text-xs whitespace-nowrap first:border-t-0'>
    {label}
    {children}
  </div>
)

const Value = ({ children }: { children: ReactNode }) => (
  <span className='bg-muted text-card-foreground min-w-[46px] rounded-md px-2 py-0.75 text-center text-xs font-semibold whitespace-nowrap tabular-nums'>
    {children}
  </span>
)

const Inspector = ({ layout, selected }: { layout: Layout; selected: Point }) => (
  <div
    style={{ width: layout.IW }}
    className='bg-card absolute top-0 right-0 bottom-0 flex flex-col overflow-hidden border-l'
  >
    <div className='text-card-foreground flex h-10 shrink-0 items-center gap-2 border-b px-3.5 text-xs font-semibold whitespace-nowrap'>
      <SquareGlyph className='text-muted-foreground size-[13px]' />
      Vector
      <span className='text-muted-foreground ml-auto text-[10.5px] font-medium'>Path</span>
    </div>
    <div className='flex min-h-0 flex-1 flex-col px-3.5 pt-1 pb-1.5'>
      <Row label='Points'>
        <Value>{RADIUS.length}</Value>
      </Row>
      <Row label='X'>
        <Value>{Math.round(selected.x)}</Value>
      </Row>
      <Row label='Y'>
        <Value>{Math.round(selected.y)}</Value>
      </Row>
      <Row label='Fill'>
        <span className='flex items-center'>
          <i className='mr-1.5 inline-block size-4 rounded-[5px] bg-[linear-gradient(135deg,#f472b6,#8b5cf6)] shadow-[inset_0_0_0_1px_rgba(128,128,128,0.3)]' />
          <span className='text-card-foreground font-semibold'>Gradient</span>
        </span>
      </Row>
      {layout.stats && (
        <Row label='Stroke'>
          <Value>1.5</Value>
        </Row>
      )}
    </div>
  </div>
)

const PenIllustration = () => {
  const slotRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const gradientId = useId()

  const { w, h } = useElementSize(slotRef)
  const layout = useMemo(() => computeLayout(w || DEFAULT_WIDTH, h || DEFAULT_HEIGHT), [w, h])
  const layoutRef = useRef(layout)

  layoutRef.current = layout

  const [points, setPoints] = useState<Point[]>(makePoints)
  const [selected, setSelected] = useState(0)
  const [smooth, setSmooth] = useState(true)
  const [touched, setTouched] = useState(false)
  const [dragging, setDragging] = useState<Drag | null>(null)
  const [handleScale, setHandleScale] = useState(1)
  const dragRef = useRef<Drag | null>(null)
  const scaleRef = useRef(1)

  useEffect(() => {
    const target = smooth ? 1 : 0
    let frame = 0
    let last = performance.now()

    const step = (now: number) => {
      const dt = clamp(0, 0.05, (now - last) / 1000)

      last = now

      const next = scaleRef.current + (target - scaleRef.current) * (1 - Math.exp(-dt * 12))
      const done = Math.abs(target - next) < 0.002

      scaleRef.current = done ? target : next
      setHandleScale(scaleRef.current)

      if (!done) frame = requestAnimationFrame(step)
    }

    frame = requestAnimationFrame(step)

    return () => cancelAnimationFrame(frame)
  }, [smooth])

  const toggleSmooth = () => {
    setSmooth(value => !value)
    setTouched(true)
  }

  const select = (index: number) => {
    setSelected(index)
    setTouched(true)
  }

  const reset = () => {
    setPoints(makePoints())
    setSelected(0)
    setTouched(false)
  }

  const start = (index: number, type: Drag['type']) => (event: ReactPointerEvent<HTMLElement>) => {
    event.preventDefault()
    event.stopPropagation()

    const drag = { index, type }

    dragRef.current = drag
    setDragging(drag)
    setSelected(index)
    setTouched(true)
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const move = (event: ReactPointerEvent<HTMLElement>) => {
    const drag = dragRef.current
    const svg = svgRef.current

    if (!drag || !svg) return

    const box = svg.getBoundingClientRect()
    const x = ((event.clientX - box.left) / box.width) * ART_WIDTH
    const y = ((event.clientY - box.top) / box.height) * ART_HEIGHT

    setPoints(prev =>
      prev.map((p, i) => {
        if (i !== drag.index) return p

        if (drag.type === 'anchor')
          return { ...p, x: clamp(EDGE, ART_WIDTH - EDGE, x), y: clamp(EDGE, ART_HEIGHT - EDGE, y) }

        const sign = drag.type === 'out' ? 1 : -1

        return {
          ...p,
          hx: clamp(-HANDLE_LIMIT, HANDLE_LIMIT, sign * (x - p.x)),
          hy: clamp(-HANDLE_LIMIT, HANDLE_LIMIT, sign * (y - p.y))
        }
      })
    )

    if (drag.type !== 'anchor' && !smooth) setSmooth(true)
  }

  const end = (event: ReactPointerEvent<HTMLElement>) => {
    dragRef.current = null
    setDragging(null)

    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId)
  }

  const L = layout
  const sel = points[selected]
  const showHandles = handleScale > 0.05
  const d = pathData(points, handleScale)

  const dragProps = (index: number, type: Drag['type']) => ({
    onPointerDown: start(index, type),
    onPointerMove: move,
    onPointerUp: end,
    onPointerCancel: end
  })

  return (
    <div ref={slotRef} className='flex min-h-0 flex-1 items-center justify-center overflow-hidden'>
      <div style={{ width: L.W, height: L.H }} className={cn('relative shrink-0 leading-tight', THEME_VARS)}>
        <div
          style={{ width: L.MW, height: L.MH }}
          className='bg-card absolute top-0 left-0 overflow-hidden rounded-xl border shadow-[0_1px_2px_rgba(0,0,0,0.05)]'
        >
          <div
            style={{ width: L.CW }}
            className='absolute top-0 bottom-0 left-0 overflow-hidden bg-(color:--f-cvs) bg-[radial-gradient(var(--f-dot)_1px,transparent_1.2px)] bg-size-[14px_14px]'
          >
            <div
              style={{ left: L.ox, top: L.oy - 17 }}
              className='text-muted-foreground absolute z-3 flex items-center gap-1.25 text-[10.5px] font-semibold whitespace-nowrap'
            >
              <SquareGlyph className='size-[11px]' />
              Vector 1
            </div>
            <svg
              ref={svgRef}
              viewBox={`0 0 ${ART_WIDTH} ${ART_HEIGHT}`}
              style={{ left: L.ox, top: L.oy, width: ART_WIDTH * L.zoom, height: ART_HEIGHT * L.zoom }}
              className='pointer-events-none absolute overflow-visible'
            >
              <defs>
                <linearGradient id={gradientId} x1='0' y1='0' x2='1' y2='1'>
                  <stop offset='0' stopColor='#f472b6' />
                  <stop offset='1' stopColor='#8b5cf6' />
                </linearGradient>
              </defs>
              <path
                d={d}
                fill={`url(#${gradientId})`}
                fillOpacity={0.9}
                stroke='var(--f-sel)'
                strokeWidth={1.5}
                strokeLinejoin='round'
                vectorEffect='non-scaling-stroke'
              />
              {showHandles && (
                <g stroke='var(--f-sel)' strokeWidth={1} vectorEffect='non-scaling-stroke'>
                  <line
                    x1={sel.x}
                    y1={sel.y}
                    x2={sel.x + sel.hx * handleScale}
                    y2={sel.y + sel.hy * handleScale}
                    vectorEffect='non-scaling-stroke'
                  />
                  <line
                    x1={sel.x}
                    y1={sel.y}
                    x2={sel.x - sel.hx * handleScale}
                    y2={sel.y - sel.hy * handleScale}
                    vectorEffect='non-scaling-stroke'
                  />
                </g>
              )}
            </svg>
            {points.map((p, i) => {
              const on = i === selected
              const X = L.ox + p.x * L.zoom
              const Y = L.oy + p.y * L.zoom

              return (
                <div key={i}>
                  <div
                    {...dragProps(i, 'anchor')}
                    style={{ transform: `translate(${X.toFixed(1)}px, ${Y.toFixed(1)}px)` }}
                    className={cn(
                      "-mt-1.125 -ml-1.125 absolute top-0 left-0 z-5 size-[9px] touch-none rounded-[2px] border-[1.5px] border-(--f-sel) transition-[background-color,box-shadow] duration-150 will-change-transform after:absolute after:-inset-2.5 after:content-['']",
                      dragging?.index === i && dragging.type === 'anchor' ? 'cursor-grabbing' : 'cursor-grab',
                      on
                        ? 'bg-(--f-sel) shadow-[0_0_0_3px_color-mix(in_oklab,var(--f-sel)_25%,transparent)]'
                        : 'bg-white'
                    )}
                  />
                  {(['out', 'in'] as const).map(type => {
                    const sign = type === 'out' ? 1 : -1
                    const visible = on && showHandles

                    return (
                      <div
                        key={type}
                        {...dragProps(i, type)}
                        style={{
                          transform: `translate(${(X + sign * p.hx * handleScale * L.zoom).toFixed(1)}px, ${(Y + sign * p.hy * handleScale * L.zoom).toFixed(1)}px)`
                        }}
                        className={cn(
                          "-mt-0.875 -ml-0.875 absolute top-0 left-0 z-5 size-[7px] touch-none rounded-full border-[1.5px] border-(--f-sel) bg-white transition-opacity duration-200 will-change-transform after:absolute after:-inset-2.5 after:content-['']",
                          visible ? 'opacity-100' : 'pointer-events-none opacity-0',
                          dragging?.index === i && dragging.type === type ? 'cursor-grabbing' : 'cursor-grab'
                        )}
                      />
                    )
                  })}
                </div>
              )
            })}
            <button
              type='button'
              disabled={!touched}
              onClick={reset}
              className={cn(
                'bg-card text-muted-foreground absolute top-2.5 right-2.5 z-6 flex h-6 items-center gap-1.5 rounded-full border px-2.5 text-[11px] whitespace-nowrap shadow-[0_1px_2px_rgba(0,0,0,0.05)]',
                touched ? 'hover:text-card-foreground cursor-pointer' : 'cursor-default'
              )}
            >
              {!touched && (
                <IconPlaceholder
                  lucide='MousePointerIcon'
                  tabler='IconPointer'
                  hugeicons='Cursor01Icon'
                  phosphor='CursorIcon'
                  remixicon='RiCursorLine'
                  className='size-3'
                  strokeWidth={2}
                />
              )}
              {touched ? 'Reset' : 'Drag a point'}
            </button>
            <div className='bg-card text-muted-foreground absolute top-2.5 left-2.5 z-6 flex h-6 items-center gap-1.5 rounded-full border px-2.5 text-[11px] whitespace-nowrap shadow-[0_1px_2px_rgba(0,0,0,0.05)]'>
              Smooth
              <Switch small on={smooth} onToggle={toggleSmooth} />
            </div>
          </div>
          {L.wide && <Inspector layout={L} selected={sel} />}
        </div>
        {L.side && (
          <div
            style={{ left: L.MW + BOARD_GAP, top: 0, width: PANEL_WIDTH, height: L.H }}
            className='bg-card absolute flex flex-col gap-2.5 overflow-hidden rounded-xl border p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.05)]'
          >
            <PanelTitle title='Points' aside='Vector 1' />
            <div className='flex min-h-0 flex-1 flex-col gap-0.5'>
              {points.map((p, i) => (
                <button
                  key={i}
                  type='button'
                  onClick={() => select(i)}
                  className={cn(
                    'text-card-foreground hover:bg-muted -mx-1.75 flex min-h-0 min-w-0 flex-1 cursor-pointer items-center gap-2.25 rounded-lg px-1.75 text-left text-xs whitespace-nowrap transition-colors duration-250',
                    i === selected && 'bg-[color-mix(in_oklab,var(--f-sel)_11%,transparent)]'
                  )}
                >
                  <span
                    className={cn(
                      'grid size-5 shrink-0 place-items-center rounded-md text-[10.5px] font-bold transition-colors duration-250',
                      i === selected ? 'bg-(--f-sel) text-white' : 'bg-muted text-muted-foreground'
                    )}
                  >
                    {i + 1}
                  </span>
                  <b className='min-w-0 flex-1 truncate font-semibold'>Anchor {i + 1}</b>
                  <em className='text-muted-foreground shrink-0 text-[10.5px] not-italic tabular-nums'>
                    {Math.round(p.x)}, {Math.round(p.y)}
                  </em>
                </button>
              ))}
            </div>
            {L.stats && (
              <div className='flex shrink-0 gap-2'>
                <Stat label='Points' value={String(points.length)} />
                <Stat label='Path' value='Closed' />
              </div>
            )}
          </div>
        )}
        {L.stacked && (
          <div
            style={{ left: 0, top: L.MH + BOARD_GAP, width: L.W, height: L.H - L.MH - BOARD_GAP }}
            className='bg-card absolute flex flex-col gap-2.5 overflow-hidden rounded-xl border px-3.5 py-3 shadow-[0_1px_2px_rgba(0,0,0,0.05)]'
          >
            <PanelTitle title='Points' aside={`Anchor ${selected + 1}`} />
            <div className='flex shrink-0 gap-1.5'>
              {points.map((_, i) => (
                <button
                  key={i}
                  type='button'
                  onClick={() => select(i)}
                  className={cn(
                    'h-[26px] flex-1 cursor-pointer rounded-[7px] text-[11px] font-bold transition-colors duration-200',
                    i === selected ? 'bg-(--f-sel) text-white' : 'bg-muted text-muted-foreground'
                  )}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <div className='flex shrink-0 gap-2'>
              <Stat label='X' value={String(Math.round(sel.x))} />
              <Stat label='Y' value={String(Math.round(sel.y))} />
            </div>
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
  const illustration = <PenIllustration />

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
