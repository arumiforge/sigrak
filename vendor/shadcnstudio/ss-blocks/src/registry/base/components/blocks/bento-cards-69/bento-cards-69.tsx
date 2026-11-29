'use client'

// React Imports
import { memo, useEffect, useRef, useState, type CSSProperties, type ReactNode, type Ref } from 'react'

// Third-party Imports
import { useReducedMotion } from 'motion/react'

// Component Imports
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'

// Util Imports
import { cn } from '@/lib/utils'

/* "Design once, fit every screen": a page frame on a design canvas that cycles Desktop → Tablet → Phone. The
   frame narrows, the page reflows (3 → 2 → 1 columns, the nav turns into a menu) and a cursor clicks the
   breakpoint chips. Bigger slots add the Page inspector, the Breakpoints panel beside it, or the panel
   underneath (tall, narrow slots). */

type IconName = 'monitor' | 'tablet' | 'phone' | 'menu' | 'frame' | 'arrow'

const ICONS: Record<IconName, ReactNode> = {
  monitor: (
    <>
      <rect width='20' height='14' x='2' y='3' rx='2' />
      <path d='M8 21h8M12 17v4' />
    </>
  ),
  tablet: (
    <>
      <rect width='16' height='20' x='4' y='2' rx='2' />
      <path d='M12 18h.01' />
    </>
  ),
  phone: (
    <>
      <rect width='14' height='20' x='5' y='2' rx='2' ry='2' />
      <path d='M12 18h.01' />
    </>
  ),
  menu: <path d='M4 6h16M4 12h16M4 18h16' />,
  frame: <path d='M22 6H2M22 18H2M6 2v20M18 2v20' />,
  arrow: <path d='M5 12h14M12 5l7 7-7 7' />
}

type IconProps = { name: IconName; size?: number; stroke?: number; className?: string }

const Icon = ({ name, size = 16, stroke = 2, className }: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    strokeWidth={stroke}
    strokeLinecap='round'
    strokeLinejoin='round'
    className={cn('shrink-0', className)}
    aria-hidden='true'
  >
    {ICONS[name]}
  </svg>
)

type Breakpoint = { name: string; width: number; icon: IconName; nav: string; heading: string }

const BREAKPOINTS: Breakpoint[] = [
  { name: 'Desktop', width: 1200, icon: 'monitor', nav: 'Links', heading: 'Large' },
  { name: 'Tablet', width: 810, icon: 'tablet', nav: 'Links', heading: 'Medium' },
  { name: 'Phone', width: 390, icon: 'phone', nav: 'Menu', heading: 'Small' }
]

// What the page uses at 1 / 2 / 3 columns (also shown in the inspector)
const COLUMN_STYLE = {
  1: { gap: 16, padding: 20, heading: 30 },
  2: { gap: 20, padding: 32, heading: 38 },
  3: { gap: 24, padding: 48, heading: 46 }
} as const

type Columns = keyof typeof COLUMN_STYLE

const CARD_IMAGES = [
  'linear-gradient(135deg,#f472b6,#8b5cf6)',
  'linear-gradient(135deg,#38bdf8,#22d3ee)',
  'linear-gradient(135deg,#fbbf24,#f472b6)',
  'linear-gradient(135deg,#34d399,#3b82f6)',
  'linear-gradient(135deg,#a78bfa,#f472b6)',
  'linear-gradient(135deg,#fb923c,#facc15)'
]

// The canvas's dot grid
const DOT_GRID = 'radial-gradient(color-mix(in srgb, var(--foreground) 7%, transparent) 1px, transparent 1.2px)'

// Framer-style selection blue and the collaborator's cursor colour
const SELECTION = '#0d99ff'
const CURSOR = '#e5399c'

/* ---- timeline (seconds in a 12 s loop) ---- */

const CYCLE = 12
const SWITCH = [3.0, 6.4, 9.8] // when the frame starts moving to Tablet, Phone and back to Desktop
const FADE_OUT = 11.2 // the scene fades out at the end of the loop and back in at its start

// The cursor glides to a chip (start, end, chip) and clicks it; it leaves after CURSOR_END
const CURSOR_PATH: [number, number, number][] = [
  [2.0, 2.8, 1],
  [5.4, 6.2, 2],
  [8.8, 9.6, 0]
]

const CURSOR_PRESS = [2.85, 6.25, 9.65]
const CURSOR_END = 10.6

const ease = (x: number) => {
  const k = Math.max(0, Math.min(1, x))

  return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2
}

const progress = (x: number, from: number, to: number) => Math.max(0, Math.min(1, (x - from) / (to - from)))
const lerp = (a: number, b: number, k: number) => a + (b - a) * k

const indexAt = (u: number) => (u < SWITCH[0] ? 0 : u < SWITCH[1] ? 1 : u < SWITCH[2] ? 2 : 0)

const widthAt = (u: number) =>
  u < SWITCH[0]
    ? 1200
    : u < SWITCH[1]
      ? lerp(1200, 810, ease(progress(u, SWITCH[0], SWITCH[0] + 0.9)))
      : u < SWITCH[2]
        ? lerp(810, 390, ease(progress(u, SWITCH[1], SWITCH[1] + 0.9)))
        : lerp(390, 1200, ease(progress(u, SWITCH[2], SWITCH[2] + 1)))

const columnsAt = (width: number): Columns => (width >= 900 ? 3 : width >= 600 ? 2 : 1)

/* ---- layout (measured in the browser) ---- */

const WIDE_MIN_WIDTH = 620 // the inspector joins the canvas
const SIDE_MIN_WIDTH = 880 // the Breakpoints panel sits beside it
const TALL_MIN_HEIGHT = 430 // narrow and tall: the Breakpoints panel goes underneath
const INSPECTOR_WIDTH = 220
const SIDE_WIDTH = 260
const PANEL_GAP = 12
const CANVAS_TOP = 60 // room above the frame for the chips (to 40 px) and, under them, the frame's name tag
const CANVAS_BOTTOM = 26 // room for the width badge under it
const DETAIL_MIN_HEIGHT = 330 // the inspector shows Heading and Padding, the panel its two boxes

const getLayout = (slotWidth: number, slotHeight: number) => {
  const wide = slotWidth >= WIDE_MIN_WIDTH
  const tall = slotHeight >= TALL_MIN_HEIGHT
  const side = wide && slotWidth >= SIDE_MIN_WIDTH
  const stacked = !wide && tall

  const width = Math.max(0, Math.min(slotWidth - 4, wide ? 940 : 400))
  const height = Math.max(0, Math.min(slotHeight - 10, wide ? (tall ? 380 : 260) : tall ? 500 : 236))
  const mainWidth = side ? width - SIDE_WIDTH - PANEL_GAP : width
  const mainHeight = stacked ? Math.round(height * 0.68) : height

  const inspector = wide ? INSPECTOR_WIDTH : 0
  const canvasWidth = mainWidth - inspector - (inspector ? 1 : 0)
  const canvasHeight = mainHeight - 2

  // The page is laid out at its real width (1200 / 810 / 390) and drawn at `zoom` to fit the canvas
  const room = canvasHeight - CANVAS_TOP - CANVAS_BOTTOM
  const zoom = Math.max(0.2, Math.min((canvasWidth - 28) / 1200, room / 540))
  const pageHeight = Math.max(300, Math.min(760, Math.round(room / zoom)))

  return {
    wide,
    side,
    stacked,
    width,
    height,
    mainWidth,
    mainHeight,
    inspector,
    canvasWidth,
    canvasHeight,
    zoom,
    pageHeight
  }
}

type Layout = ReturnType<typeof getLayout>

/* ---- the page inside the frame (drawn at its real width, then zoomed) ---- */

const Bar = ({ className, style }: { className?: string; style?: CSSProperties }) => (
  <span className={cn('block h-2.25 rounded-full', className)} style={style} />
)

const Page = memo(function Page({ columns }: { columns: Columns }) {
  const { gap, padding, heading } = COLUMN_STYLE[columns]
  const phone = columns === 1

  return (
    <>
      <div className='flex h-16 items-center border-b' style={{ gap: columns === 2 ? 12 : 14, paddingInline: padding }}>
        <span className='size-6.5 shrink-0 rounded-lg bg-linear-135 from-[#0d99ff] to-[#8b5cf6]' />
        <b className='text-lg font-bold tracking-tight'>Acme</b>
        {!phone && (
          <>
            <Bar className='bg-muted-foreground/40 ml-4.5 w-13 shrink-0' />
            <Bar className='bg-muted-foreground/40 w-13 shrink-0' />
            <Bar className='bg-muted-foreground/40 w-13 shrink-0' />
            <span className='ml-auto h-8 w-24 shrink-0 rounded-[9px]' style={{ background: SELECTION }} />
          </>
        )}
        {phone && <Icon name='menu' size={24} className='ml-auto' />}
      </div>

      <div style={{ padding: `${phone ? 24 : 36}px ${padding}px 26px` }}>
        <p className='m-0 leading-[1.08] font-extrabold tracking-[-0.03em]' style={{ fontSize: heading }}>
          Build sites that
          <br />
          fit every screen
        </p>
        <div className='mt-3.5 flex flex-col gap-1.75'>
          <Bar className='bg-muted-foreground/30' style={{ width: '68%' }} />
          <Bar className='bg-muted-foreground/30' style={{ width: '46%' }} />
        </div>
        <div className='mt-5 flex gap-2.5'>
          <span className={cn('bg-foreground h-9 rounded-[10px]', phone ? 'w-23' : 'w-26')} />
          <span className={cn('h-9 rounded-[10px] border', phone ? 'w-23' : 'w-26')} />
        </div>
      </div>

      <div
        className='grid'
        style={{ gap, paddingInline: padding, gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      >
        {CARD_IMAGES.map(image => (
          <div key={image} className='bg-card flex flex-col gap-2.25 rounded-[14px] border p-3'>
            <span className='block h-28 rounded-[9px]' style={{ background: image }} />
            <Bar className='bg-muted-foreground/40' />
            <Bar className='bg-muted-foreground/25 w-[62%]' />
          </div>
        ))}
      </div>
    </>
  )
})

/* ---- panels ---- */

const PanelHeader = ({ title, note }: { title: string; note: string }) => (
  <div className='text-muted-foreground flex h-4.5 shrink-0 items-center justify-between text-[11px] font-semibold tracking-[0.05em] whitespace-nowrap uppercase'>
    {title}
    <span className='text-[10.5px] font-medium tracking-normal normal-case'>{note}</span>
  </div>
)

const BreakpointRows = ({ active }: { active: number }) => (
  <>
    {BREAKPOINTS.map((breakpoint, index) => (
      <div
        key={breakpoint.name}
        className='-mx-1.75 flex min-h-0 flex-1 items-center gap-2.25 rounded-lg px-1.75 text-xs whitespace-nowrap transition-colors duration-300'
        style={index === active ? { background: `color-mix(in srgb, ${SELECTION} 11%, transparent)` } : undefined}
      >
        <span
          className={index === active ? undefined : 'text-muted-foreground'}
          style={index === active ? { color: SELECTION } : undefined}
        >
          <Icon name={breakpoint.icon} size={14} />
        </span>
        <b className='min-w-0 flex-1 truncate font-semibold'>{breakpoint.name}</b>
        <em className='text-muted-foreground shrink-0 text-[10.5px] not-italic tabular-nums'>{breakpoint.width}</em>
      </div>
    ))}
  </>
)

const InspectorRow = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className='text-muted-foreground flex h-8.5 items-center justify-between gap-2 border-t text-xs whitespace-nowrap first:border-t-0'>
    {label}
    {children}
  </div>
)

const Value = ({ children, valueRef }: { children?: ReactNode; valueRef?: Ref<HTMLSpanElement> }) => (
  <span
    ref={valueRef}
    className='bg-muted text-foreground min-w-11.5 rounded-md px-2 py-0.75 text-center text-xs font-semibold whitespace-nowrap tabular-nums'
  >
    {children}
  </span>
)

/* ---- the illustration ---- */

const CursorArrow = () => (
  <svg width='16' height='18' viewBox='0 0 16 18' fill={CURSOR} stroke='#fff' strokeWidth='1.2' strokeLinejoin='round'>
    <path d='M1.5 1.2 13.8 8.6 8 10.2 5.3 15.8z' />
  </svg>
)

const Breakpoints = ({ layout }: { layout: Layout }) => {
  const reduceMotion = useReducedMotion()
  const [phase, setPhase] = useState<{ index: number; columns: Columns }>({ index: 0, columns: 3 })

  const wrapRef = useRef<HTMLDivElement>(null)
  const mainRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const pageRef = useRef<HTMLDivElement>(null)
  const handleRef = useRef<HTMLSpanElement>(null)
  const tagRef = useRef<HTMLSpanElement>(null)
  const badgeRef = useRef<HTMLSpanElement>(null)
  const widthValueRef = useRef<HTMLSpanElement>(null)
  const cursorRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)
  const chipRefs = useRef<(HTMLElement | null)[]>([])
  const layoutRef = useRef(layout)

  useEffect(() => {
    layoutRef.current = layout
  }, [layout])

  // The continuous parts (frame width and position, width badge, cursor) are written straight to the DOM every
  // frame; React only re-renders when the breakpoint or the column count changes.
  useEffect(() => {
    const start = performance.now()
    let frame = 0

    const tick = (now: number) => {
      const L = layoutRef.current
      const u = reduceMotion ? 1 : ((now - start) / 1000) % CYCLE
      const fading = u >= FADE_OUT
      const t = fading ? FADE_OUT - 0.01 : u

      if (wrapRef.current) {
        wrapRef.current.style.opacity = String(fading ? Math.max(0, 1 - (u - FADE_OUT) / 0.4) : Math.min(1, u / 0.3))
      }

      const index = indexAt(t)
      const pageWidth = widthAt(t)
      const columns = columnsAt(pageWidth)
      const frameWidth = pageWidth * L.zoom
      const frameHeight = L.pageHeight * L.zoom
      const left = (L.canvasWidth - frameWidth) / 2
      const top = CANVAS_TOP + (L.canvasHeight - CANVAS_TOP - CANVAS_BOTTOM - frameHeight) / 2

      setPhase(prev => (prev.index === index && prev.columns === columns ? prev : { index, columns }))

      const place = (element: HTMLElement | null, style: Record<string, number>) => {
        if (element) for (const key in style) element.style.setProperty(key, `${style[key]}px`)
      }

      place(frameRef.current, { left, top, width: frameWidth, height: frameHeight })
      place(handleRef.current, { left: frameWidth + 0.5, top: frameHeight / 2 })
      place(badgeRef.current, { left: left + frameWidth / 2, top: top + frameHeight + 8 })
      place(tagRef.current, { left, top: top - 16 })
      if (pageRef.current) pageRef.current.style.width = `${pageWidth}px`
      if (badgeRef.current) badgeRef.current.textContent = String(Math.round(pageWidth))
      if (widthValueRef.current) widthValueRef.current.textContent = `${Math.round(pageWidth)} px`

      // The cursor glides from chip to chip (with a small arc) and presses each one
      const cursor = cursorRef.current
      const main = mainRef.current

      if (cursor && main) {
        const box = main.getBoundingClientRect()
        let position = [L.mainWidth * 0.82, L.mainHeight * 0.92]

        for (const [from, to, chip] of CURSOR_PATH) {
          const target = chipRefs.current[chip]?.getBoundingClientRect()

          if (!target || t < from) break

          const k = ease(progress(t, from, to))
          const goal = [target.left - box.left + target.width / 2, target.top - box.top + target.height / 2]

          position = [lerp(position[0], goal[0], k), lerp(position[1], goal[1], k) - Math.sin(k * Math.PI) * 8]
        }

        const visible = reduceMotion
          ? 0
          : progress(t, CURSOR_PATH[0][0] - 0.3, CURSOR_PATH[0][0]) *
            (t < CURSOR_END ? 1 : Math.max(0, 1 - (t - CURSOR_END) / 0.3))

        const press = CURSOR_PRESS.some(at => t >= at && t < at + 0.18) ? 0.86 : 1

        cursor.style.opacity = String(visible)
        cursor.style.transform = `translate(${position[0].toFixed(1)}px, ${position[1].toFixed(1)}px) scale(${press})`

        // Near the right edge the name tag flips to the cursor's left
        if (labelRef.current) {
          const flip = position[0] > box.width - 70

          labelRef.current.style.left = flip ? 'auto' : '12px'
          labelRef.current.style.right = flip ? '10px' : 'auto'
        }
      }

      if (!reduceMotion) frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)

    return () => cancelAnimationFrame(frame)
  }, [reduceMotion])

  const breakpoint = BREAKPOINTS[phase.index]
  const style = COLUMN_STYLE[phase.columns]
  const detailed = layout.mainHeight >= DETAIL_MIN_HEIGHT

  return (
    <div ref={wrapRef} className='relative leading-[1.3]' style={{ width: layout.width, height: layout.height }}>
      {/* the editor window: canvas (+ inspector) */}
      <div
        ref={mainRef}
        className='bg-card absolute top-0 left-0 overflow-hidden rounded-xl border shadow-xs'
        style={{ width: layout.mainWidth, height: layout.mainHeight }}
      >
        <div
          className='absolute inset-y-0 left-0 overflow-hidden bg-[#f5f5f6] dark:bg-[#1b1b1d]'
          style={{
            width: layout.canvasWidth,
            backgroundImage: DOT_GRID,
            backgroundSize: '14px 14px'
          }}
        >
          {/* breakpoint chips */}
          <div className='bg-card absolute top-2.5 left-1/2 z-6 flex -translate-x-1/2 gap-0.5 rounded-full border p-0.5 shadow-xs'>
            {BREAKPOINTS.map((item, index) => (
              <i
                key={item.name}
                ref={element => {
                  chipRefs.current[index] = element
                }}
                className={cn(
                  'flex h-6 items-center gap-1.25 rounded-full px-2.5 text-[11px] font-semibold whitespace-nowrap not-italic transition-colors duration-300',
                  index !== phase.index && 'text-muted-foreground'
                )}
                style={
                  index === phase.index
                    ? { background: `color-mix(in srgb, ${SELECTION} 14%, transparent)`, color: SELECTION }
                    : undefined
                }
              >
                <Icon name={item.icon} size={12} />
                {item.name}
              </i>
            ))}
          </div>

          {/* the frame with the page in it, its resize handle, name tag and width badge */}
          <div ref={frameRef} className='bg-card absolute shadow-xs' style={{ outline: `1px solid ${SELECTION}` }}>
            <div className='absolute inset-0 overflow-hidden'>
              <div
                ref={pageRef}
                className='bg-card text-foreground absolute top-0 left-0 origin-top-left font-[Inter,ui-sans-serif,system-ui,sans-serif]'
                style={{ height: layout.pageHeight, scale: layout.zoom }}
              >
                <Page columns={phase.columns} />
              </div>
            </div>
            <span
              ref={handleRef}
              className='absolute z-3 -mt-3.25 -ml-0.75 h-6.5 w-1.5 rounded-[3px] border-[1.5px] bg-white'
              style={{ borderColor: SELECTION }}
            />
          </div>
          <span
            ref={tagRef}
            className='text-muted-foreground absolute z-3 flex items-center gap-1.25 text-[10px] font-semibold whitespace-nowrap'
          >
            <Icon name='frame' size={10} />
            {breakpoint.name}
          </span>
          <span
            ref={badgeRef}
            className='absolute z-3 -translate-x-1/2 rounded-[5px] px-1.75 py-0.5 text-[10px] font-semibold whitespace-nowrap text-white tabular-nums'
            style={{ background: SELECTION }}
          />
        </div>

        {/* inspector */}
        {layout.inspector > 0 && (
          <div
            className='bg-card absolute inset-y-0 right-0 flex flex-col overflow-hidden border-l'
            style={{ width: layout.inspector }}
          >
            <div className='flex h-10 shrink-0 items-center gap-2 border-b px-3.5 text-xs font-semibold whitespace-nowrap'>
              <Icon name='frame' size={13} stroke={1.8} className='text-muted-foreground' />
              Page
              <span className='text-muted-foreground ml-auto text-[10.5px] font-medium'>{breakpoint.name}</span>
            </div>
            <div className='flex min-h-0 flex-1 flex-col justify-between px-3.5 pt-1.5 pb-2.5'>
              <InspectorRow label='Width'>
                <Value valueRef={widthValueRef} />
              </InspectorRow>
              <InspectorRow label='Columns'>
                <Value>{phase.columns}</Value>
              </InspectorRow>
              <InspectorRow label='Gap'>
                <Value>{style.gap}</Value>
              </InspectorRow>
              <InspectorRow label='Navigation'>
                <Value>{breakpoint.nav}</Value>
              </InspectorRow>
              {detailed && (
                <>
                  <InspectorRow label='Heading'>
                    <Value>{style.heading} px</Value>
                  </InspectorRow>
                  <InspectorRow label='Padding'>
                    <Value>{style.padding}</Value>
                  </InspectorRow>
                </>
              )}
            </div>
          </div>
        )}

        {/* the collaborator's cursor */}
        <div ref={cursorRef} className='pointer-events-none absolute top-0 left-0 z-20 opacity-0 will-change-transform'>
          <span className='block drop-shadow-[0_1px_1px_rgba(0,0,0,0.25)]'>
            <CursorArrow />
          </span>
          <span
            ref={labelRef}
            className='absolute top-3.75 left-3 rounded-[6px_6px_6px_2px] px-1.75 py-0.5 text-[10px] font-semibold whitespace-nowrap text-white'
            style={{ background: CURSOR }}
          >
            Ava
          </span>
        </div>
      </div>

      {/* Breakpoints panel beside the window (very wide slots) */}
      {layout.side && (
        <div
          className='bg-card absolute top-0 flex flex-col gap-2.5 overflow-hidden rounded-xl border p-3.5 shadow-xs'
          style={{ left: layout.mainWidth + PANEL_GAP, width: SIDE_WIDTH, height: layout.height }}
        >
          <PanelHeader title='Breakpoints' note='3 variants' />
          <div className='flex min-h-0 flex-1 flex-col gap-0.5'>
            <BreakpointRows active={phase.index} />
            <div className='bg-border my-0.5 h-px shrink-0' />
            {[
              ['Navigation', breakpoint.nav === 'Menu' ? 'Links → Menu' : 'Links'],
              ['Grid', `${phase.columns} ${phase.columns > 1 ? 'columns' : 'column'}`],
              ['Heading', breakpoint.heading]
            ].map(([label, value]) => (
              <div
                key={label}
                className='text-muted-foreground flex min-h-0 flex-1 items-center gap-2 text-xs whitespace-nowrap'
              >
                <span style={{ color: SELECTION }}>
                  <Icon name='arrow' size={13} />
                </span>
                <b className='text-foreground min-w-0 flex-1 truncate font-semibold'>{label}</b>
                <em className='shrink-0 text-[10.5px] not-italic'>{value}</em>
              </div>
            ))}
          </div>
          {layout.height >= DETAIL_MIN_HEIGHT && (
            <div className='flex shrink-0 gap-2'>
              {[
                ['Breakpoints', 3],
                ['Overrides', 5]
              ].map(([label, value]) => (
                <div
                  key={label}
                  className='bg-muted text-muted-foreground flex min-w-0 flex-1 flex-col rounded-[9px] px-2.5 py-1.75 text-[10.5px] whitespace-nowrap'
                >
                  {label}
                  <b className='text-foreground text-sm tabular-nums'>{value}</b>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Breakpoints panel under the window (tall, narrow slots) */}
      {layout.stacked && (
        <div
          className='bg-card absolute left-0 flex flex-col gap-2.5 overflow-hidden rounded-xl border px-3.5 py-3 shadow-xs'
          style={{
            top: layout.mainHeight + PANEL_GAP,
            width: layout.width,
            height: layout.height - layout.mainHeight - PANEL_GAP
          }}
        >
          <PanelHeader title='Breakpoints' note={breakpoint.name} />
          <div className='flex min-h-0 flex-1 flex-col gap-0.5'>
            <BreakpointRows active={phase.index} />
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

const BreakpointsIllustration = () => {
  const { ref, slot } = useSlotSize()

  return (
    <div ref={ref} aria-hidden='true' className='relative flex size-full items-center justify-center overflow-hidden'>
      {slot.width > 0 && <Breakpoints layout={getLayout(slot.width, slot.height)} />}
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
      <BreakpointsIllustration />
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
