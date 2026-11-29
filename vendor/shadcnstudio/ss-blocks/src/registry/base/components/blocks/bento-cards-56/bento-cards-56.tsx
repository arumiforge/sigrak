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
const INSPECTOR_WIDTH = 212
const ROW_HEIGHT = 30

const CYCLE = 10
const ITEM = 60
const GAP = 8
const PAD = 12
const MIN_WIDTH = 2 * PAD + ITEM + 20
const WRAP_MIN = 2 * PAD + 2 * ITEM + GAP
const ROW_MIN = 2 * PAD + 3 * ITEM + 2 * GAP
const SELECT = '#0d99ff'

const THEME_VARS = [
  '[--f-sel:#0d99ff]',
  '[--f-sp:#e5399c]',
  '[--f-cvs:hsl(240_5%_96%)]',
  '[--f-dot:rgba(9,9,11,0.07)]',
  'dark:[--f-cvs:hsl(240_4%_11%)]',
  'dark:[--f-dot:rgba(255,255,255,0.06)]'
].join(' ')

type Mode = 'row' | 'wrap' | 'col'

type Member = { name: string; role: string; image: string }

const MEMBERS: Member[] = [
  { name: 'Emma Wilson', role: 'Designer', image: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-76.png' },
  { name: 'Lucas Brown', role: 'Engineer', image: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-78.png' },
  { name: 'Chloe Adams', role: 'Product', image: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-80.png' }
]

const MODE_INFO: Record<Mode, { label: string; index: number }> = {
  row: { label: 'Horizontal', index: 0 },
  wrap: { label: 'Wrap', index: 1 },
  col: { label: 'Vertical', index: 2 }
}

const MODE_ICON: Record<Mode, ReactNode> = {
  row: (
    <IconPlaceholder
      lucide='ArrowRightIcon'
      tabler='IconArrowRight'
      hugeicons='ArrowRight01Icon'
      phosphor='ArrowRightIcon'
      remixicon='RiArrowRightLine'
      className='size-3'
      strokeWidth={2}
    />
  ),
  wrap: (
    <IconPlaceholder
      lucide='AlignJustifyIcon'
      tabler='IconAlignJustified'
      hugeicons='TextAlignJustifyCenterIcon'
      phosphor='TextAlignJustifyIcon'
      remixicon='RiAlignJustify'
      className='size-3'
      strokeWidth={2}
    />
  ),
  col: (
    <IconPlaceholder
      lucide='ArrowDownIcon'
      tabler='IconArrowDown'
      hugeicons='ArrowDown01Icon'
      phosphor='ArrowDownIcon'
      remixicon='RiArrowDownLine'
      className='size-3'
      strokeWidth={2}
    />
  )
}

const KEYFRAMES: [number, number][] = [
  [0, 0],
  [1.2, 0],
  [2.8, 1],
  [5.2, 1],
  [6.8, -1],
  [8.2, -1],
  [9.4, 0],
  [10, 0]
]

const clamp = (min: number, max: number, value: number) => Math.max(min, Math.min(max, value))

const lerp = (from: number, to: number, k: number) => from + (to - from) * k

const ease = (x: number) => {
  const v = clamp(0, 1, x)

  return v < 0.5 ? 2 * v * v : 1 - Math.pow(-2 * v + 2, 2) / 2
}

const hueOf = (name: string) => [...name].reduce((sum, char) => sum + char.charCodeAt(0) * 7, 0) % 360

const avatarColor = (name: string) => `hsl(${hueOf(name)} 55% 48%)`

const firstName = (name: string) => name.split(' ')[0]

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
  const zoom = clamp(1, 1.5, (CH - 86) / 170)
  const maxWidth = Math.min(380, CW / zoom - 48)
  const midWidth = clamp(0.2, 0.8, ((WRAP_MIN + ROW_MIN) / 2 - MIN_WIDTH) / (maxWidth - MIN_WIDTH))

  const sideRows = clamp(2, 8, Math.floor((H - 28 - 18 - 10 - (H >= 330 ? 58 : 0)) / ROW_HEIGHT))
  const sideHeight = (H - 28 - 18 - 10 - (H >= 330 ? 58 : 0)) / sideRows
  const bottomSpace = H - MH - BOARD_GAP - 24 - 18 - 10
  const bottomRows = clamp(2, 8, Math.floor(bottomSpace / 28))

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
    maxWidth,
    midWidth,
    big: MH >= 330,
    stats: H >= 330,
    sideRows,
    sideHeight,
    bottomRows,
    bottomHeight: bottomSpace / bottomRows
  }
}

type Layout = ReturnType<typeof computeLayout>

type Ui = { mode: Mode; compact: boolean }

type Item = { x: number; y: number; w: number; h: number }

type Sim = {
  clock: number
  frameW: number
  frameH: number
  items: Item[]
  settled: boolean
  calm: number
}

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

const setText = (element: El | null | undefined, value: string) => {
  if (!element || !remember(element, 'text', value)) return

  element.textContent = value
}

const setStyle = (element: El | null | undefined, values: Record<string, string>) => {
  if (!element) return

  for (const key in values) {
    if (remember(element, key, values[key])) element.style.setProperty(key, values[key])
  }
}

const px = (value: number) => `${value.toFixed(2)}px`

const keyed = (frames: [number, number][], time: number) => {
  for (let index = 0; index < frames.length - 1; index++) {
    const [at, value] = frames[index]
    const [nextAt, nextValue] = frames[index + 1]

    if (time <= nextAt) return lerp(value, nextValue, ease((time - at) / (nextAt - at)))
  }

  return frames[frames.length - 1][1]
}

const Avatar = ({ person, className }: { person: Pick<Member, 'name' | 'image'>; className?: string }) => {
  const [failed, setFailed] = useState(false)

  if (!failed) {
    return (
      <img
        src={person.image}
        alt={person.name}
        draggable={false}
        loading='lazy'
        onError={() => setFailed(true)}
        className={cn('shrink-0 rounded-full object-cover', className)}
      />
    )
  }

  return (
    <span
      style={{ backgroundColor: avatarColor(person.name) }}
      className={cn('grid shrink-0 place-items-center rounded-full text-[10px] font-bold text-white', className)}
    >
      {person.name[0]}
    </span>
  )
}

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

const Value = ({ children, valueRef }: { children?: ReactNode; valueRef?: (el: El | null) => void }) => (
  <span
    ref={valueRef}
    className='bg-muted text-card-foreground min-w-[46px] rounded-md px-2 py-0.75 text-center text-xs font-semibold whitespace-nowrap tabular-nums'
  >
    {children}
  </span>
)

const InspectorRow = ({ label, children, className }: { label: string; children: ReactNode; className?: string }) => (
  <div
    className={cn(
      'text-muted-foreground flex h-[34px] items-center justify-between gap-2 text-xs whitespace-nowrap [&+&]:border-t',
      className
    )}
  >
    {label}
    {children}
  </div>
)

const Segmented = ({ mode }: { mode: Mode }) => (
  <span className='bg-muted flex gap-px rounded-[7px] p-0.5'>
    {(['row', 'wrap', 'col'] as Mode[]).map(key => (
      <i
        key={key}
        className={cn(
          'text-muted-foreground grid h-[22px] w-6 place-items-center rounded-[5px] transition-colors duration-200',
          mode === key && 'bg-card text-card-foreground shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
        )}
      >
        {MODE_ICON[key]}
      </i>
    ))}
  </span>
)

const Inspector = ({ layout, ui, bind }: { layout: Layout; ui: Ui; bind: Bind }) => (
  <div
    style={{ width: layout.IW }}
    className='bg-card absolute top-0 right-0 bottom-0 flex flex-col overflow-hidden border-l'
  >
    <div className='text-card-foreground flex h-10 shrink-0 items-center gap-2 border-b px-3.5 text-xs font-semibold whitespace-nowrap'>
      <IconPlaceholder
        lucide='FrameIcon'
        tabler='IconFrame'
        hugeicons='VectorSquareIcon'
        phosphor='FrameCornersIcon'
        remixicon='RiArtboard2Line'
        className='text-muted-foreground size-[13px]'
        strokeWidth={1.8}
      />
      Auto layout
      <span className='text-muted-foreground ml-auto text-[10.5px] font-medium'>Frame</span>
    </div>
    <div className='flex min-h-0 flex-1 flex-col justify-between px-3.5 pt-1.5 pb-2.5'>
      <InspectorRow label='Direction'>
        <Segmented mode={ui.mode} />
      </InspectorRow>
      <InspectorRow label='Gap'>
        <Value>{GAP}</Value>
      </InspectorRow>
      <InspectorRow label='Padding'>
        <Value>{PAD}</Value>
      </InspectorRow>
      <InspectorRow label='Width'>
        <Value valueRef={bind('inspectorWidth')} />
      </InspectorRow>
      <InspectorRow label='Height'>
        <Value>Hug</Value>
      </InspectorRow>
      {layout.big && (
        <>
          <InspectorRow label='Alignment' className='h-[46px]'>
            <span className='bg-muted grid grid-cols-[repeat(3,9px)] gap-1.25 rounded-[7px] p-1.5'>
              {Array.from({ length: 9 }, (_, index) => (
                <i
                  key={index}
                  className={cn(
                    'size-[9px] rounded-full bg-[color-mix(in_oklab,var(--muted-foreground)_40%,transparent)]',
                    index === 3 && 'bg-(--f-sel)'
                  )}
                />
              ))}
            </span>
          </InspectorRow>
          <InspectorRow label='Children'>
            <Value>Fill</Value>
          </InspectorRow>
        </>
      )}
    </div>
  </div>
)

const LayerRow = ({
  label,
  kind,
  height,
  aside
}: {
  label: string
  kind: 'frame' | 'member' | 'image' | 'type' | 'square'
  height: number
  aside?: string
}) => {
  const icons = {
    frame: (
      <IconPlaceholder
        lucide='FrameIcon'
        tabler='IconFrame'
        hugeicons='VectorSquareIcon'
        phosphor='FrameCornersIcon'
        remixicon='RiArtboard2Line'
        className='text-muted-foreground size-[13px] shrink-0'
        strokeWidth={1.8}
      />
    ),
    image: (
      <IconPlaceholder
        lucide='ImageIcon'
        tabler='IconPhoto'
        hugeicons='Image02Icon'
        phosphor='ImageIcon'
        remixicon='RiImageLine'
        className='text-muted-foreground size-[13px] shrink-0'
        strokeWidth={1.8}
      />
    ),
    type: (
      <IconPlaceholder
        lucide='TypeIcon'
        tabler='IconTextSize'
        hugeicons='TextIcon'
        phosphor='TextTIcon'
        remixicon='RiText'
        className='text-muted-foreground size-[13px] shrink-0'
        strokeWidth={1.8}
      />
    ),
    square: (
      <IconPlaceholder
        lucide='SquareIcon'
        tabler='IconSquare'
        hugeicons='SquareIcon'
        phosphor='SquareIcon'
        remixicon='RiSquareLine'
        className='text-muted-foreground size-[13px] shrink-0'
        strokeWidth={1.8}
      />
    ),
    member: (
      <IconPlaceholder
        lucide='UserIcon'
        tabler='IconUser'
        hugeicons='UserIcon'
        phosphor='UserIcon'
        remixicon='RiUserLine'
        className='text-muted-foreground size-[13px] shrink-0'
        strokeWidth={1.8}
      />
    )
  }

  return (
    <div
      style={{ height }}
      className={cn(
        'text-card-foreground -mx-1.5 flex min-w-0 items-center gap-2 rounded-lg px-1.5 text-xs whitespace-nowrap',
        kind === 'frame' && label === 'Team members' && 'bg-[color-mix(in_oklab,var(--f-sel)_12%,transparent)]',
        kind === 'member' && 'pl-5'
      )}
    >
      {icons[kind]}
      <b className='min-w-0 flex-1 truncate font-semibold'>{label}</b>
      {aside && <em className='text-muted-foreground shrink-0 text-[10.5px] not-italic'>{aside}</em>}
    </div>
  )
}

const LayerList = ({ rows, height, mode }: { rows: number; height: number; mode: Mode }) => {
  const list = [
    { label: 'Team members', kind: 'frame' as const, aside: MODE_INFO[mode].label },
    ...MEMBERS.map(member => ({ label: member.name, kind: 'member' as const })),
    { label: 'Hero image', kind: 'image' as const },
    { label: 'Heading', kind: 'type' as const },
    { label: 'Button', kind: 'square' as const },
    { label: 'Footer', kind: 'frame' as const }
  ].slice(0, rows)

  return (
    <div className='flex min-h-0 flex-1 flex-col justify-between'>
      {list.map((row, index) => (
        <LayerRow
          key={index}
          label={row.label}
          kind={row.kind}
          height={height}
          aside={'aside' in row ? row.aside : undefined}
        />
      ))}
    </div>
  )
}

const MemberTile = ({ member, ui, bind, index }: { member: Member; ui: Ui; bind: Bind; index: number }) => {
  const isRow = ui.mode === 'row'
  const tight = ui.compact
  const avatar = isRow ? 'size-7' : tight ? 'size-5 text-[8.5px]' : 'size-6'

  return (
    <div
      ref={bind(`item${index}`)}
      className={cn(
        'bg-muted absolute flex min-w-0 items-center gap-2 overflow-hidden rounded-lg px-2.25',
        isRow && 'flex-col justify-center gap-1 px-1 text-center',
        tight && !isRow && 'gap-1.25 px-1.5'
      )}
    >
      <Avatar person={member} className={avatar} />
      <div className='flex min-w-0 flex-col'>
        <b className='text-card-foreground truncate text-[10.5px] font-semibold whitespace-nowrap'>
          {tight ? firstName(member.name) : member.name}
        </b>
        {!(tight && ui.mode === 'wrap') && (
          <span className='text-muted-foreground truncate text-[9px] whitespace-nowrap'>{member.role}</span>
        )}
      </div>
    </div>
  )
}

const initialUi = (): Ui => ({ mode: 'col', compact: false })

const uiKey = (ui: Ui) => `${ui.mode}|${ui.compact}`

const AutoLayoutIllustration = () => {
  const reducedMotion = Boolean(useReducedMotion())
  const slotRef = useRef<HTMLDivElement>(null)
  const els = useRef<Record<string, El | null>>({})
  const keyRef = useRef('')

  const simRef = useRef<Sim>({
    clock: 0,
    frameW: 200,
    frameH: 120,
    items: [0, 1, 2].map(() => ({ x: 0, y: 0, w: 60, h: 40 })),
    settled: false,
    calm: 1
  })

  const { w, h } = useElementSize(slotRef)
  const running = useInView(slotRef)
  const layout = useMemo(() => computeLayout(w || DEFAULT_WIDTH, h || DEFAULT_HEIGHT), [w, h])
  const layoutRef = useRef(layout)
  const [ui, setUi] = useState<Ui>(initialUi)

  layoutRef.current = layout

  const bind: Bind = key => element => {
    els.current[key] = element
  }

  useEffect(() => {
    simRef.current.settled = false
  }, [layout])

  useEffect(() => {
    if (!running) return

    const sim = simRef.current
    let frame = 0
    let last = performance.now()

    const frameAt = (now: number) => {
      frame = requestAnimationFrame(frameAt)

      const dt = clamp(0.001, 0.05, (now - last) / 1000)
      const L = layoutRef.current

      last = now
      sim.clock += reducedMotion ? 0 : dt

      const u = (reducedMotion ? 4 : sim.clock) % CYCLE
      const zoom = L.zoom

      const factor = keyed(
        KEYFRAMES.map(([at, value]) => [at, value === -1 ? L.midWidth : value]),
        u
      )

      const frameW = lerp(MIN_WIDTH, L.maxWidth, factor)
      const inner = frameW - 2 * PAD

      const mode: Mode = inner >= 3 * ITEM + 2 * GAP ? 'row' : inner >= 2 * ITEM + GAP ? 'wrap' : 'col'
      let targets: Item[]
      let frameH: number

      if (mode === 'row') {
        const width = (inner - 2 * GAP) / 3

        targets = [0, 1, 2].map(index => ({ x: PAD + index * (width + GAP), y: PAD, w: width, h: 72 }))
        frameH = 2 * PAD + 72
      } else if (mode === 'wrap') {
        const width = (inner - GAP) / 2

        targets = [
          { x: PAD, y: PAD, w: width, h: 40 },
          { x: PAD + width + GAP, y: PAD, w: width, h: 40 },
          { x: PAD, y: PAD + 40 + GAP, w: inner, h: 40 }
        ]
        frameH = 2 * PAD + 88
      } else {
        targets = [0, 1, 2].map(index => ({ x: PAD, y: PAD + index * (36 + GAP), w: inner, h: 36 }))
        frameH = 2 * PAD + 3 * 36 + 2 * GAP
      }

      const k = sim.settled ? 1 - Math.exp(-dt * 13) : 1

      sim.frameH = lerp(sim.frameH, frameH, k)
      sim.settled = true

      const speed = (frameW - sim.frameW) / dt

      sim.frameW = frameW
      sim.calm = lerp(sim.calm, clamp(0, 1, 1 - Math.abs(speed) / 70), 1 - Math.exp(-dt * 10))

      sim.items.forEach((item, index) => {
        const target = targets[index]

        item.x = lerp(item.x, target.x, k)
        item.y = lerp(item.y, target.y, k)
        item.w = lerp(item.w, target.w, k)
        item.h = lerp(item.h, target.h, k)
      })

      const compact = mode !== 'row' && targets[0].w < 130
      const next: Ui = { mode, compact }
      const key = uiKey(next)

      if (key !== keyRef.current) {
        keyRef.current = key
        setUi(next)
      }

      const fx = (L.CW - frameW * zoom) / 2
      const fy = (L.CH - sim.frameH * zoom) / 2 + 3
      const sw = frameW * zoom
      const sh = sim.frameH * zoom
      const calm = sim.calm

      setStyle(els.current.frame, {
        width: px(frameW),
        height: px(sim.frameH),
        transform: `translate(${px(fx)}, ${px(fy)}) scale(${zoom})`
      })

      sim.items.forEach((item, index) => {
        setStyle(els.current[`item${index}`], {
          left: px(item.x),
          top: px(item.y),
          width: px(item.w),
          height: px(item.h)
        })
      })

      setStyle(els.current.select, { left: px(fx), top: px(fy), width: px(sw), height: px(sh) })

      setStyle(els.current.handle, {
        'background-color': calm < 0.6 ? SELECT : '#fff',
        transform: `scale(${calm < 0.6 ? 1.35 : 1})`
      })

      setStyle(els.current.label, { left: px(fx), top: px(fy), opacity: fy < 22 ? '0' : '1' })
      setStyle(els.current.pill, { left: px(fx + sw / 2), top: px(fy + sh + 8) })
      setText(els.current.pill, `${Math.round(frameW)} × ${Math.round(sim.frameH)}`)

      const first = sim.items[0]
      const gapX = mode === 'col' ? fx + sw / 2 : fx + (first.x + first.w + GAP / 2) * zoom
      const gapY = mode === 'col' ? fy + (first.y + first.h + GAP / 2) * zoom : fy + (first.y + first.h / 2) * zoom

      setStyle(els.current.gapBadge, { left: px(gapX), top: px(gapY), opacity: calm.toFixed(2) })
      setText(els.current.gapBadge, String(GAP))
      setStyle(els.current.padBadge, {
        left: px(fx + (PAD / 2) * zoom),
        top: px(fy + sh / 2),
        opacity: calm.toFixed(2)
      })
      setText(els.current.padBadge, String(PAD))

      const cx = fx + sw + 2 + Math.sin(sim.clock * 1.7) * (calm > 0.6 ? 1.5 : 0)
      const cy = fy + sh + 2
      const flip = cx > L.CW - 72

      setStyle(els.current.cursor, {
        transform: `translate(${cx.toFixed(1)}px, ${cy.toFixed(1)}px) scale(${calm < 0.6 ? 0.92 : 1})`
      })
      setStyle(els.current.cursorLabel, { left: flip ? 'auto' : '12px', right: flip ? '10px' : 'auto' })
      setText(els.current.inspectorWidth, String(Math.round(frameW)))
    }

    frame = requestAnimationFrame(frameAt)

    return () => cancelAnimationFrame(frame)
  }, [running, reducedMotion])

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
            <div
              ref={bind('label')}
              className='text-muted-foreground absolute z-3 flex -translate-y-full items-center gap-1.25 pb-1.25 text-[10.5px] font-semibold whitespace-nowrap'
            >
              <IconPlaceholder
                lucide='FrameIcon'
                tabler='IconFrame'
                hugeicons='VectorSquareIcon'
                phosphor='FrameCornersIcon'
                remixicon='RiArtboard2Line'
                className='size-[11px]'
                strokeWidth={2}
              />
              Team members
            </div>
            <div
              ref={bind('frame')}
              className='bg-card absolute top-0 left-0 origin-top-left rounded-[10px] shadow-[0_0_0_1px_var(--border),0_1px_2px_rgba(0,0,0,0.06)] will-change-transform'
            >
              {MEMBERS.map((member, index) => (
                <MemberTile key={member.name} member={member} ui={ui} bind={bind} index={index} />
              ))}
            </div>
            <div ref={bind('select')} className='pointer-events-none absolute top-0 left-0 z-4 border border-(--f-sel)'>
              {[
                ['0', '0'],
                ['100%', '0'],
                ['0', '100%']
              ].map(([left, top]) => (
                <i
                  key={left + top}
                  style={{ left, top }}
                  className='absolute size-[7px] -translate-x-1/2 -translate-y-1/2 rounded-[2px] border border-(--f-sel) bg-white'
                />
              ))}
              <i
                ref={bind('handle')}
                className='absolute top-full left-full size-[7px] -translate-x-1/2 -translate-y-1/2 rounded-[2px] border border-(--f-sel) bg-white transition-[transform,background-color] duration-150'
              />
            </div>
            <div
              ref={bind('pill')}
              className='absolute z-5 -translate-x-1/2 rounded-[5px] bg-(--f-sel) px-1.75 py-0.5 text-[10px] font-semibold whitespace-nowrap text-white tabular-nums'
            />
            {['gapBadge', 'padBadge'].map(key => (
              <div
                key={key}
                ref={bind(key)}
                className='absolute z-5 -translate-x-1/2 -translate-y-1/2 rounded-[4px] bg-(--f-sp) px-1.25 py-0.75 text-[9px] leading-none font-bold text-white tabular-nums'
              />
            ))}
            <Cursor color='#7c3aed' name='Grace' bind={bind} />
            {!layout.wide && (
              <div className='bg-card text-muted-foreground absolute top-2.5 right-2.5 z-6 flex h-6 items-center gap-1.5 rounded-full border px-2.25 text-[11px] whitespace-nowrap shadow-[0_1px_2px_rgba(0,0,0,0.05)]'>
                {MODE_ICON[ui.mode]}
                <b className='text-card-foreground font-semibold'>{MODE_INFO[ui.mode].label}</b> · gap {GAP}
              </div>
            )}
          </div>
          {layout.wide && <Inspector layout={layout} ui={ui} bind={bind} />}
        </div>
        {layout.side && (
          <div
            style={{ left: layout.MW + BOARD_GAP, top: 0, width: PANEL_WIDTH, height: layout.H }}
            className='bg-card absolute flex flex-col gap-2.5 overflow-hidden rounded-xl border p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.05)]'
          >
            <PanelTitle title='Layers' aside='Page 1' />
            <LayerList rows={layout.sideRows} height={layout.sideHeight} mode={ui.mode} />
            {layout.stats && (
              <div className='flex shrink-0 gap-2'>
                <Stat label='Gap' value={String(GAP)} />
                <Stat label='Padding' value={String(PAD)} />
              </div>
            )}
          </div>
        )}
        {layout.stacked && (
          <div
            style={{ left: 0, top: layout.MH + BOARD_GAP, width: layout.W, height: layout.H - layout.MH - BOARD_GAP }}
            className='bg-card absolute flex flex-col gap-2.5 overflow-hidden rounded-xl border px-3.5 py-3 shadow-[0_1px_2px_rgba(0,0,0,0.05)]'
          >
            <PanelTitle title='Layers' aside='Page 1' />
            <LayerList rows={layout.bottomRows} height={layout.bottomHeight} mode={ui.mode} />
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
  const illustration = <AutoLayoutIllustration />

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
