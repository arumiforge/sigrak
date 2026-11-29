'use client'

import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'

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
const ACTIVITY_WIDTH = 220
const BOARD_WIDTH = 280
const BOARD_HEIGHT = 176

const CYCLE = 12
const HEADLINE_FROM = 'Ship it now.'
const HEADLINE_TO = 'Design, together.'

const THEME_VARS = [
  '[--f-sel:#0d99ff]',
  '[--f-ok:hsl(150_60%_38%)]',
  'dark:[--f-ok:hsl(150_60%_46%)]',
  '[--f-cvs:hsl(240_5%_96%)]',
  '[--f-dot:rgba(9,9,11,0.07)]',
  'dark:[--f-cvs:hsl(240_4%_11%)]',
  'dark:[--f-dot:rgba(255,255,255,0.06)]'
].join(' ')

type Waypoint = [number, number, number]

type Editor = {
  name: string
  color: string
  image: string
  path: Waypoint[]
  target: string
  from: number
  to: number
  verb: string
}

const EDITORS: Editor[] = [
  {
    name: 'Noah',
    color: '#e5399c',
    image: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-74.png',
    target: 'Hero image',
    verb: 'Moving',
    from: 3.9,
    to: 6.6,
    path: [
      [0, 250, 160],
      [3, 250, 160],
      [3.9, 218, 92],
      [4.3, 218, 92],
      [5.6, 200, 102],
      [6, 200, 102],
      [6.9, 258, 40],
      [9.2, 258, 40],
      [12, 250, 160]
    ]
  },
  {
    name: 'Mia',
    color: '#7c3aed',
    image: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-91.png',
    target: 'Heading',
    verb: 'Editing',
    from: 1.8,
    to: 4.2,
    path: [
      [0, 236, 150],
      [1, 236, 150],
      [1.8, 70, 60],
      [4.2, 70, 60],
      [5, 150, 20],
      [9.4, 150, 20],
      [12, 236, 150]
    ]
  },
  {
    name: 'Jack',
    color: '#16a34a',
    image: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-79.png',
    target: 'Button',
    verb: 'Editing',
    from: 6.3,
    to: 8.4,
    path: [
      [0, 40, 150],
      [5.5, 40, 150],
      [6.3, 52, 126],
      [8.2, 52, 126],
      [9, 110, 150],
      [12, 40, 150]
    ]
  }
]

const EVENTS = [
  { at: 3.6, who: 1, text: 'edited', target: 'Heading' },
  { at: 5.6, who: 0, text: 'moved', target: 'Hero image' },
  { at: 6.9, who: 2, text: 'changed fill of', target: 'Button' }
]

const OLDER = [
  { who: 0, text: 'added', target: 'Hero image', age: '2m' },
  { who: 1, text: 'renamed', target: 'Frame', age: '5m' },
  { who: 2, text: 'resized', target: 'Nav bar', age: '9m' },
  { who: 0, text: 'created', target: 'Page 1', age: '14m' },
  { who: 1, text: 'commented on', target: 'Footer', age: '21m' },
  { who: 2, text: 'moved', target: 'Hero image', age: '30m' },
  { who: 0, text: 'commented on', target: 'Nav bar', age: '41m' },
  { who: 1, text: 'resized', target: 'Footer', age: '1h' }
]

const COMMENTS = [
  { who: 1, text: 'Can we tighten this headline?', target: 'Heading', age: '2m' },
  { who: 2, text: 'Try green on the CTA?', target: 'Button', age: '5m' },
  { who: 0, text: 'Love the new image', target: 'Hero image', age: '8m' }
]

const clamp = (min: number, max: number, value: number) => Math.max(min, Math.min(max, value))

const lerp = (from: number, to: number, k: number) => from + (to - from) * k

const ease = (x: number) => {
  const v = clamp(0, 1, x)

  return v < 0.5 ? 2 * v * v : 1 - Math.pow(-2 * v + 2, 2) / 2
}

const progress = (x: number, from: number, to: number) => clamp(0, 1, (x - from) / (to - from))

const hueOf = (name: string) => [...name].reduce((sum, char) => sum + char.charCodeAt(0) * 7, 0) % 360

const pathAt = (path: Waypoint[], time: number): [number, number] => {
  for (let index = 0; index < path.length - 1; index++) {
    const a = path[index]
    const b = path[index + 1]

    if (time <= b[0]) {
      const k = b[0] === a[0] ? 1 : ease((time - a[0]) / (b[0] - a[0]))

      return [lerp(a[1], b[1], k), lerp(a[2], b[2], k)]
    }
  }

  const end = path[path.length - 1]

  return [end[1], end[2]]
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

const computeLayout = (iw: number, ih: number) => {
  const wide = iw >= WIDE_WIDTH
  const tall = ih >= TALL_HEIGHT
  const side = wide && iw >= SIDE_WIDTH
  const stacked = !wide && tall
  const W = Math.max(0, Math.min(iw - WIDTH_SPACE, wide ? WIDE_MAX : NARROW_MAX))
  const H = Math.max(0, Math.min(ih - HEIGHT_SPACE, wide ? (tall ? 380 : 260) : tall ? 500 : 236))
  const MW = side ? W - PANEL_WIDTH - BOARD_GAP : W
  const MH = stacked ? Math.round(H * 0.68) : H
  const AW = wide ? ACTIVITY_WIDTH : 0
  const CW = MW - AW - (AW ? 1 : 0)
  const CH = MH - 2
  const zoom = clamp(0.6, 1.5, Math.min((CH - 78) / BOARD_HEIGHT, (CW - 24) / BOARD_WIDTH))

  const feedSpace = MH - 40 - 16 - 14
  const feedRows = Math.max(3, Math.floor(feedSpace / 30))
  const bottomSpace = H - MH - BOARD_GAP - 24 - 18 - 6
  const bottomRows = Math.max(2, Math.floor(bottomSpace / 30))
  const stats = H >= 330
  const peopleSpace = H - 30 - 18 - 10 - (stats ? 62 : 0)
  const peopleRows = clamp(4, 6, Math.floor(peopleSpace / 40))

  return {
    wide,
    side,
    stacked,
    W,
    H,
    MW,
    MH,
    AW,
    CW,
    CH,
    zoom,
    boardX: (CW - BOARD_WIDTH * zoom) / 2,
    boardY: 54 + (CH - 54 - 24 - BOARD_HEIGHT * zoom) / 2,
    feedRows,
    feedHeight: Math.min(34, feedSpace / feedRows),
    bottomRows,
    bottomHeight: bottomSpace / bottomRows,
    stats,
    peopleRows,
    peopleHeight: peopleSpace / peopleRows
  }
}

type Layout = ReturnType<typeof computeLayout>

type Ui = { edits: number; active: string }

type Sim = { clock: number }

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

const Avatar = ({ editor, className }: { editor: Editor; className?: string }) => {
  const [failed, setFailed] = useState(false)

  if (!failed) {
    return (
      <img
        src={editor.image}
        alt={editor.name}
        draggable={false}
        loading='lazy'
        onError={() => setFailed(true)}
        className={cn('shrink-0 rounded-full object-cover', className)}
      />
    )
  }

  return (
    <span
      style={{ backgroundColor: `hsl(${hueOf(editor.name)} 55% 48%)` }}
      className={cn('grid shrink-0 place-items-center rounded-full text-[9px] font-bold text-white', className)}
    >
      {editor.name[0]}
    </span>
  )
}

const Cursor = ({ editor, index, bind }: { editor: Editor; index: number; bind: Bind }) => (
  <div ref={bind(`cursor${index}`)} className='pointer-events-none absolute top-0 left-0 z-9 will-change-transform'>
    <svg
      width='16'
      height='18'
      viewBox='0 0 16 18'
      fill={editor.color}
      stroke='#fff'
      strokeWidth='1.2'
      strokeLinejoin='round'
      className='block drop-shadow-[0_1px_1px_rgba(0,0,0,0.25)]'
    >
      <path d='M1.5 1.2 13.8 8.6 8 10.2 5.3 15.8z' />
    </svg>
    <span
      ref={bind(`cursorLabel${index}`)}
      style={{ backgroundColor: editor.color }}
      className='absolute top-[15px] left-3 rounded-[6px_6px_6px_2px] px-1.75 py-0.5 text-[10px] font-semibold whitespace-nowrap text-white'
    >
      {editor.name}
    </span>
  </div>
)

const Selection = ({ editor, index, bind }: { editor: Editor; index: number; bind: Bind }) => (
  <div
    ref={bind(`select${index}`)}
    style={{ borderColor: editor.color }}
    className='pointer-events-none absolute top-0 left-0 z-4 border-[1.5px] opacity-0 transition-opacity duration-200'
  >
    {[
      ['0', '0'],
      ['100%', '0'],
      ['0', '100%'],
      ['100%', '100%']
    ].map(([left, top]) => (
      <i
        key={left + top}
        style={{ left, top, borderColor: editor.color }}
        className='absolute size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-[2px] border bg-white'
      />
    ))}
    <span
      style={{ backgroundColor: editor.color }}
      className='absolute -top-[19px] -left-[1.5px] rounded-[5px_5px_5px_1px] px-1.5 py-0.5 text-[9.5px] font-semibold whitespace-nowrap text-white'
    >
      {editor.target}
    </span>
  </div>
)

const Artboard = ({ bind }: { bind: Bind }) => (
  <div
    ref={bind('board')}
    style={{ width: BOARD_WIDTH, height: BOARD_HEIGHT }}
    className='dark:bg-card dark:text-foreground absolute top-0 left-0 origin-top-left overflow-hidden rounded-lg bg-white text-zinc-900 shadow-[0_0_0_1px_rgba(0,0,0,0.1),0_1px_2px_rgba(0,0,0,0.08)] dark:shadow-[0_0_0_1px_var(--border),0_1px_2px_rgba(0,0,0,0.3)]'
  >
    <div className='dark:border-border absolute inset-x-0 top-0 flex h-[26px] items-center gap-1.5 border-b border-neutral-200 px-3 text-[10.5px] font-bold'>
      <i className='dark:bg-foreground size-2.5 rounded-[3px] bg-zinc-900' />
      Orbit
      <u className='ml-auto flex gap-1.75 no-underline'>
        {[0, 1, 2].map(key => (
          <s key={key} className='dark:bg-accent block h-1 w-[22px] rounded-sm bg-zinc-300' />
        ))}
      </u>
    </div>
    <div className='absolute top-[38px] left-3.5 h-11 w-[152px] text-lg leading-[1.15] font-bold tracking-[-0.02em]'>
      <span ref={bind('headline')}>{HEADLINE_FROM}</span>
      <em
        ref={bind('caret')}
        className='ml-px inline-block h-[15px] w-[1.5px] bg-violet-600 align-[-2px] opacity-0 dark:bg-violet-400'
      />
    </div>
    <div className='absolute top-[88px] left-3.5 flex flex-col gap-1.25'>
      <s className='dark:bg-muted block h-[5px] w-[140px] rounded-[3px] bg-zinc-200' />
      <s className='dark:bg-muted block h-[5px] w-[104px] rounded-[3px] bg-zinc-200' />
    </div>
    <div
      ref={bind('cta')}
      className='absolute top-[112px] left-3.5 flex h-6 w-[74px] items-center justify-center rounded-lg bg-blue-600 text-[9.5px] font-semibold text-white transition-colors duration-300 dark:bg-blue-400'
    >
      Get started
    </div>
    <div
      ref={bind('image')}
      className='absolute top-[38px] left-[170px] h-[110px] w-24 overflow-hidden rounded-[10px] bg-[linear-gradient(160deg,#c7d2fe,#f5d0fe_55%,#fde68a)] dark:bg-[linear-gradient(160deg,#4a4f94,#7a4d93_55%,#94804d)]'
    >
      <i className='absolute top-3.5 right-4 size-[22px] rounded-full bg-white/75 dark:bg-white/55' />
      <i className='absolute -right-2 -bottom-3.5 -left-2 h-14 rounded-[50%_50%_0_0/80%_80%_0_0] bg-indigo-600 opacity-80 dark:bg-indigo-400 dark:opacity-70' />
    </div>
    <div className='absolute top-[150px] left-3.5 flex gap-2'>
      {[0, 1, 2].map(key => (
        <s key={key} className='dark:bg-muted block h-3 w-[30px] rounded bg-zinc-100' />
      ))}
    </div>
  </div>
)

const Presence = ({ editors, className }: { editors: Editor[]; className?: string }) => (
  <span className={cn('flex', className)}>
    {editors.map(editor => (
      <Avatar key={editor.name} editor={editor} className='ring-card -ml-1.25 size-4 ring-[1.5px] first:ml-0' />
    ))}
  </span>
)

const FeedRow = ({
  editor,
  text,
  target,
  age,
  height,
  fresh
}: {
  editor: Editor
  text: string
  target: string
  age: string
  height: number
  fresh?: boolean
}) => {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!fresh) return

    ref.current?.animate(
      [{ backgroundColor: 'color-mix(in oklab, #0d99ff 14%, transparent)' }, { backgroundColor: 'transparent' }],
      { duration: 1400, easing: 'ease-out' }
    )
  }, [fresh])

  return (
    <div
      ref={ref}
      style={{ height }}
      className='text-card-foreground -mx-1.5 flex min-w-0 shrink-0 items-center gap-2 rounded-[7px] px-1.5 text-xs whitespace-nowrap'
    >
      <Avatar editor={editor} className='size-[18px]' />
      <span className='min-w-0 flex-1 truncate'>
        <b className='font-semibold'>{editor.name}</b> {text} {target}
      </span>
      <em className='text-muted-foreground shrink-0 text-[10.5px] not-italic'>{age}</em>
    </div>
  )
}

const Feed = ({ edits, rows, height }: { edits: number; rows: number; height: number }) => {
  const fresh = EVENTS.slice(0, edits)
    .map((event, index) => ({
      key: `e${index}`,
      who: event.who,
      text: event.text,
      target: event.target,
      age: 'now',
      fresh: true
    }))
    .reverse()

  const older = OLDER.map((item, index) => ({ key: `o${index}`, ...item, fresh: false }))

  return (
    <>
      {[...fresh, ...older].slice(0, rows).map(item => (
        <FeedRow
          key={item.key}
          editor={EDITORS[item.who]}
          text={item.text}
          target={item.target}
          age={item.age}
          height={height}
          fresh={item.fresh}
        />
      ))}
    </>
  )
}

const PanelTitle = ({ title, aside, asideClass }: { title: string; aside?: string; asideClass?: string }) => (
  <h5 className='text-muted-foreground m-0 flex h-[18px] shrink-0 items-center justify-between text-[11px] font-semibold tracking-[.05em] whitespace-nowrap uppercase'>
    {title}
    {aside && <span className={cn('text-[10.5px] font-medium tracking-normal normal-case', asideClass)}>{aside}</span>}
  </h5>
)

const Stat = ({ label, value, valueRef }: { label: string; value: string; valueRef?: (el: El | null) => void }) => (
  <div className='bg-muted text-muted-foreground flex min-w-0 flex-1 flex-col rounded-[9px] px-2.5 py-1.75 text-[10.5px] whitespace-nowrap'>
    {label}
    <b ref={valueRef} className='text-card-foreground text-sm tabular-nums'>
      {value}
    </b>
  </div>
)

const PersonRow = ({
  editor,
  title,
  subtitle,
  height,
  online,
  divider
}: {
  editor: Editor
  title: string
  subtitle: string
  height: number
  online?: boolean
  divider?: boolean
}) => (
  <div
    style={{ height }}
    className={cn('flex min-w-0 shrink-0 items-center gap-2.25 text-xs whitespace-nowrap', divider && 'border-t')}
  >
    <span className='relative shrink-0'>
      <Avatar editor={editor} className='size-6' />
      {online && <i className='ring-card absolute -right-px -bottom-px size-2 rounded-full bg-(--f-ok) ring-[1.5px]' />}
    </span>
    <div className='flex min-w-0 flex-1 flex-col leading-tight'>
      <b className='text-card-foreground truncate font-semibold'>{title}</b>
      <span className='text-muted-foreground truncate text-[10.5px]'>{subtitle}</span>
    </div>
  </div>
)

const People = ({ ui, layout, bind }: { ui: Ui; layout: Layout; bind: Bind }) => (
  <>
    <PanelTitle title='In this file' aside='3 online' />
    <div className='flex min-h-0 flex-1 flex-col'>
      {EDITORS.map((editor, index) => {
        const on = ui.active[index] === '1'

        return (
          <PersonRow
            key={editor.name}
            editor={editor}
            title={editor.name}
            subtitle={on ? `${editor.verb} ${editor.target}` : 'Viewing Landing page'}
            height={layout.peopleHeight}
            online
          />
        )
      })}
      {COMMENTS.slice(0, layout.peopleRows - 3).map(comment => (
        <PersonRow
          key={comment.text}
          editor={EDITORS[comment.who]}
          title={comment.text}
          subtitle={`on ${comment.target} · ${comment.age}`}
          height={layout.peopleHeight}
          divider
        />
      ))}
    </div>
    {layout.stats && (
      <div className='flex shrink-0 gap-2'>
        <Stat label='Editors' value='3' />
        <Stat label='Edits today' value='128' valueRef={bind('edits')} />
      </div>
    )}
  </>
)

const initialUi = (): Ui => ({ edits: 0, active: '000' })

const uiKey = (ui: Ui) => `${ui.edits}|${ui.active}`

const LiveIllustration = () => {
  const reducedMotion = Boolean(useReducedMotion())
  const slotRef = useRef<HTMLDivElement>(null)
  const els = useRef<Record<string, El | null>>({})
  const keyRef = useRef('')
  const simRef = useRef<Sim>({ clock: 0 })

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
    if (!running) return

    const sim = simRef.current
    let frame = 0
    let last = performance.now()

    const frameAt = (now: number) => {
      frame = requestAnimationFrame(frameAt)

      const dt = clamp(0, 0.05, (now - last) / 1000)
      const L = layoutRef.current

      last = now
      sim.clock += reducedMotion ? 0 : dt

      const time = reducedMotion ? 7 : sim.clock
      const u = time % CYCLE
      const zoom = L.zoom
      const ax = Math.round(L.boardX)
      const ay = Math.round(L.boardY)

      setStyle(els.current.board, {
        transform: `translate(${ax}px, ${ay}px) scale(${zoom.toFixed(3)})`
      })

      // hero image drag
      let dx = 0
      let dy = 0

      if (u >= 4.3 && u < 5.6) {
        const k = ease(progress(u, 4.3, 5.6))

        dx = -18 * k
        dy = 10 * k
      } else if (u >= 5.6 && u < 9.2) {
        dx = -18
        dy = 10
      } else if (u >= 9.2 && u < 10.4) {
        const k = 1 - ease(progress(u, 9.2, 10.4))

        dx = -18 * k
        dy = 10 * k
      }

      setStyle(els.current.image, { left: px(170 + dx), top: px(38 + dy) })

      // headline typing
      const typing = u >= 2 && u < 9.6
      const count = typing ? Math.floor(progress(u, 2, 3.6) * HEADLINE_TO.length) : 0

      setText(els.current.headline, typing ? HEADLINE_TO.slice(0, count) : HEADLINE_FROM)
      setStyle(els.current.caret, { opacity: u >= 1.8 && u < 4.2 && Math.floor(time * 2.5) % 2 === 0 ? '1' : '0' })

      // button recolor
      const green = u >= 6.8 && u < 9.6

      setStyle(els.current.cta, { 'background-color': green ? '#16a34a' : '#2563eb' })
      setText(els.current.cta, green ? 'Start free' : 'Get started')

      // selections
      const rects = [
        [170 + dx, 38 + dy, 96, 110],
        [14, 36, 152, 48],
        [14, 112, 74, 24]
      ]

      EDITORS.forEach((editor, index) => {
        const [x, y, width, height] = rects[index]
        const on = u >= editor.from && u < editor.to

        setStyle(els.current[`select${index}`], {
          left: px(ax + x * zoom),
          top: px(ay + y * zoom),
          width: px(width * zoom),
          height: px(height * zoom),
          opacity: on ? '1' : '0'
        })
      })

      // cursors
      EDITORS.forEach((editor, index) => {
        const [x, y] = pathAt(editor.path, u)
        const idle = Math.sin(time * 1.4 + index * 2) * 1.4
        const cx = ax + x * zoom
        const cy = ay + y * zoom + idle
        const flip = cx > L.CW - 66

        setStyle(els.current[`cursor${index}`], { transform: `translate(${cx.toFixed(1)}px, ${cy.toFixed(1)}px)` })
        setStyle(els.current[`cursorLabel${index}`], { left: flip ? 'auto' : '12px', right: flip ? '10px' : 'auto' })
      })

      // react state: activity feed and presence only re-render on change
      const edits = EVENTS.filter(event => u >= event.at).length
      const active = EDITORS.map(editor => (u >= editor.from && u < editor.to ? '1' : '0')).join('')
      const next: Ui = { edits, active }
      const key = uiKey(next)

      if (key !== keyRef.current) {
        keyRef.current = key
        setUi(next)
      }

      setText(els.current.edits, String(128 + Math.floor(time / CYCLE) * 3 + edits))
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
              style={{ left: layout.boardX, top: layout.boardY - 18 }}
              className='text-muted-foreground absolute z-3 flex items-center gap-1.25 text-[10.5px] font-semibold whitespace-nowrap'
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
              Landing page
            </div>
            <div className='bg-card text-muted-foreground absolute top-2.5 right-2.5 z-6 flex h-6 items-center gap-1.5 rounded-full border px-2.25 text-[11px] whitespace-nowrap shadow-[0_1px_2px_rgba(0,0,0,0.05)]'>
              <Presence editors={EDITORS} />
              <b className='text-card-foreground font-semibold'>3</b> editing
            </div>
            <Artboard bind={bind} />
            {EDITORS.map((editor, index) => (
              <Selection key={editor.name} editor={editor} index={index} bind={bind} />
            ))}
            {EDITORS.map((editor, index) => (
              <Cursor key={editor.name} editor={editor} index={index} bind={bind} />
            ))}
          </div>
          {layout.wide && (
            <div
              style={{ width: layout.AW }}
              className='bg-card absolute top-0 right-0 bottom-0 flex flex-col overflow-hidden border-l'
            >
              <div className='text-card-foreground flex h-10 shrink-0 items-center gap-2 border-b px-3.5 text-xs font-semibold whitespace-nowrap'>
                <IconPlaceholder
                  lucide='UsersIcon'
                  tabler='IconUsers'
                  hugeicons='UserGroup03Icon'
                  phosphor='UsersIcon'
                  remixicon='RiGroupLine'
                  className='text-muted-foreground size-[13px]'
                  strokeWidth={1.8}
                />
                Activity
                <span className='ml-auto text-[10.5px] font-medium text-(--f-ok)'>● Live</span>
              </div>
              <div className='flex min-h-0 flex-1 flex-col px-3.5 pt-2 pb-2.5'>
                <Feed edits={ui.edits} rows={layout.feedRows} height={layout.feedHeight} />
              </div>
            </div>
          )}
        </div>
        {layout.side && (
          <div
            style={{ left: layout.MW + BOARD_GAP, top: 0, width: PANEL_WIDTH, height: layout.H }}
            className='bg-card absolute flex flex-col gap-2.5 overflow-hidden rounded-xl border p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.05)]'
          >
            <People ui={ui} layout={layout} bind={bind} />
          </div>
        )}
        {layout.stacked && (
          <div
            style={{ left: 0, top: layout.MH + BOARD_GAP, width: layout.W, height: layout.H - layout.MH - BOARD_GAP }}
            className='bg-card absolute flex flex-col gap-1.5 overflow-hidden rounded-xl border px-3.5 py-3 shadow-[0_1px_2px_rgba(0,0,0,0.05)]'
          >
            <PanelTitle title='Activity' aside='● Live' asideClass='text-(--f-ok)' />
            <div className='flex min-h-0 flex-1 flex-col'>
              <Feed edits={ui.edits} rows={layout.bottomRows} height={layout.bottomHeight} />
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
  const illustration = <LiveIllustration />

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
