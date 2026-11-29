'use client'

import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react'

import { useInView, useReducedMotion } from 'motion/react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

import { cn } from '@/lib/utils'

const WIDE_WIDTH = 620
const TALL_HEIGHT = 430
const DEFAULT_WIDTH = 336
const DEFAULT_HEIGHT = 232
const NARROW_MAX = 400
const WIDE_MAX = 940
const WIDTH_SPACE = 4
const HEIGHT_SPACE = 10
const PANEL_WIDTH = 260
const BOARD_GAP = 12

const HEADER_HEIGHT = 44
const CODE_CHROME = 15
const ROW_HEIGHT = 22
const CODE_PADDING = 6
const POPOVER_HEIGHT = 96
const POPOVER_FLIP_HEIGHT = 100
const ROW_PREFIX_FULL = 127
const ROW_PREFIX_COMPACT = 92
const CODE_CHAR_WIDTH = 6.9
const TIER_FULL_CHARS = 38
const TIER_COMPACT_CHARS = 31

const CYCLE = 13
const FADE_OUT = 0.8
const FADE_OUT_SECONDS = 0.25
const FADE_IN = 0.3
const SCAN_START = 0.8
const SCAN_STEP = 0.78
const FILTER_DELAY = 0.3
const FILTER_END_GAP = 1.4
const FILTER_MIN = 2
const START_TIME = 0.3
const STATIC_TIME = 3

const FOCUS_AUTHOR = 'Maya'
const BAR_SCALE = 1.7

const THEME_VARS = [
  '[--bl-keyword:#0000ff]',
  '[--bl-control:#af00db]',
  '[--bl-string:#a31515]',
  '[--bl-function:#795e26]',
  '[--bl-number:#098658]',
  '[--bl-variable:#001080]',
  '[--bl-ok:#16a34a]',
  'dark:[--bl-keyword:#569cd6]',
  'dark:[--bl-control:#c586c0]',
  'dark:[--bl-string:#ce9178]',
  'dark:[--bl-function:#dcdcaa]',
  'dark:[--bl-number:#b5cea8]',
  'dark:[--bl-variable:#9cdcfe]',
  'dark:[--bl-ok:#4ade80]'
].join(' ')

type CommitId = 'c1' | 'c2' | 'c3' | 'c4'

const COMMITS: Record<
  CommitId,
  { author: string; message: string; hash: string; age: string; ago: string; added: string; removed: string }
> = {
  c1: {
    author: 'Alex',
    message: 'Initial commit',
    hash: 'a1f3c2d',
    age: '8mo',
    ago: '8 months ago',
    added: '+32',
    removed: '−0'
  },
  c2: {
    author: 'Maya',
    message: 'Debounce search input',
    hash: '7d2e9b0',
    age: '3d',
    ago: '3 days ago',
    added: '+6',
    removed: '−2'
  },
  c3: {
    author: 'Sofia',
    message: 'Handle empty queries',
    hash: 'e41c88a',
    age: '2w',
    ago: '2 weeks ago',
    added: '+2',
    removed: '−0'
  },
  c4: {
    author: 'Alex',
    message: 'Add loading state',
    hash: '3b9f0c5',
    age: '1mo',
    ago: '1 month ago',
    added: '+3',
    removed: '−1'
  }
}

const AUTHORS = ['Alex', 'Maya', 'Sofia']

const hueOf = (name: string) => [...name].reduce((sum, char) => sum + char.charCodeAt(0) * 7, 0) % 360

const AUTHOR_COLOR: Record<string, string> = Object.fromEntries(
  AUTHORS.map(name => [name, `hsl(${hueOf(name)} 55% 48%)`])
)

const Token = ({
  tone,
  children
}: {
  tone: 'keyword' | 'control' | 'string' | 'function' | 'number' | 'variable'
  children: ReactNode
}) => (
  <span
    className={cn(
      tone === 'keyword' && 'text-(--bl-keyword)',
      tone === 'control' && 'text-(--bl-control)',
      tone === 'string' && 'text-(--bl-string)',
      tone === 'function' && 'text-(--bl-function)',
      tone === 'number' && 'text-(--bl-number)',
      tone === 'variable' && 'text-(--bl-variable)'
    )}
  >
    {children}
  </span>
)

const SOURCE: { commit: CommitId; content: ReactNode }[] = [
  {
    commit: 'c1',
    content: (
      <>
        <Token tone='control'>import</Token> {'{ useState }'} <Token tone='control'>from</Token>{' '}
        <Token tone='string'>&apos;react&apos;</Token>
      </>
    )
  },
  { commit: 'c1', content: null },
  {
    commit: 'c2',
    content: (
      <>
        <Token tone='control'>export</Token> <Token tone='keyword'>function</Token>{' '}
        <Token tone='function'>useSearch</Token>
        {'(q) {'}
      </>
    )
  },
  {
    commit: 'c4',
    content: (
      <>
        {'  '}
        <Token tone='keyword'>const</Token> {'[rows, setRows] = '}
        <Token tone='function'>useState</Token>
        {'([])'}
      </>
    )
  },
  {
    commit: 'c2',
    content: (
      <>
        {'  '}
        <Token tone='keyword'>const</Token> {'dq = '}
        <Token tone='function'>useDebounce</Token>
        {'(q, '}
        <Token tone='number'>300</Token>
        {')'}
      </>
    )
  },
  {
    commit: 'c3',
    content: (
      <>
        {'  '}
        <Token tone='control'>if</Token> {'(!dq) '}
        <Token tone='control'>return</Token> {'[]'}
      </>
    )
  },
  {
    commit: 'c2',
    content: (
      <>
        {'  '}
        <Token tone='keyword'>const</Token> {'data = '}
        <Token tone='function'>fetchRows</Token>
        {'(dq)'}
      </>
    )
  },
  {
    commit: 'c4',
    content: (
      <>
        {'  '}
        <Token tone='function'>setRows</Token>
        {'(data)'}
      </>
    )
  },
  {
    commit: 'c3',
    content: (
      <>
        {'  '}
        <Token tone='control'>return</Token> {'rows'}
      </>
    )
  },
  { commit: 'c1', content: '}' },
  { commit: 'c1', content: null },
  {
    commit: 'c3',
    content: (
      <>
        <Token tone='control'>export</Token> <Token tone='keyword'>const</Token> {'MIN_LEN = '}
        <Token tone='number'>2</Token>
      </>
    )
  },
  {
    commit: 'c4',
    content: (
      <>
        <Token tone='control'>export</Token> <Token tone='keyword'>const</Token> {'LIMIT = '}
        <Token tone='number'>20</Token>
      </>
    )
  },
  {
    commit: 'c2',
    content: (
      <>
        <Token tone='control'>export</Token> <Token tone='keyword'>type</Token> {'Row = { id: '}
        <Token tone='variable'>string</Token>
        {' }'}
      </>
    )
  }
]

const withContent = (contents: ReactNode[]) =>
  SOURCE.map((line, index) => ({ commit: line.commit, content: contents[index] }))

const TYPE_ROW = (
  <>
    <Token tone='keyword'>type</Token> {'Row = { id: '}
    <Token tone='variable'>string</Token>
    {' }'}
  </>
)

const COMPACT_SOURCE = withContent([
  SOURCE[0].content,
  null,
  <>
    <Token tone='control'>export</Token> <Token tone='keyword'>function</Token> <Token tone='function'>useSearch</Token>
    {'(q) {'}
  </>,
  <>
    {'  '}
    <Token tone='keyword'>const</Token> {'[rows] = '}
    <Token tone='function'>useState</Token>
    {'([])'}
  </>,
  <>
    {'  '}
    <Token tone='keyword'>const</Token> {'dq = '}
    <Token tone='function'>useDebounce</Token>
    {'(q)'}
  </>,
  SOURCE[5].content,
  SOURCE[6].content,
  SOURCE[7].content,
  SOURCE[8].content,
  SOURCE[9].content,
  null,
  SOURCE[11].content,
  SOURCE[12].content,
  TYPE_ROW
])

const TINY_SOURCE = withContent([
  <>
    <Token tone='control'>import</Token> ky <Token tone='control'>from</Token>{' '}
    <Token tone='string'>&apos;ky&apos;</Token>
  </>,
  null,
  <>
    <Token tone='keyword'>function</Token> <Token tone='function'>useSearch</Token>
    {'(q) {'}
  </>,
  <>
    {'  '}
    <Token tone='keyword'>const</Token> {'rows = '}
    <Token tone='function'>useRows</Token>
    {'()'}
  </>,
  <>
    {'  '}
    <Token tone='keyword'>const</Token> {'dq = '}
    <Token tone='function'>debounce</Token>
    {'(q)'}
  </>,
  SOURCE[5].content,
  <>
    {'  '}
    <Token tone='keyword'>const</Token> {'data = '}
    <Token tone='function'>fetch</Token>
    {'(dq)'}
  </>,
  SOURCE[7].content,
  SOURCE[8].content,
  SOURCE[9].content,
  null,
  <>
    <Token tone='control'>export</Token> <Token tone='keyword'>const</Token> {'MIN = '}
    <Token tone='number'>2</Token>
  </>,
  <>
    <Token tone='control'>export</Token> <Token tone='keyword'>const</Token> {'MAX = '}
    <Token tone='number'>20</Token>
  </>,
  TYPE_ROW
])

const SOURCES = [SOURCE, COMPACT_SOURCE, TINY_SOURCE]

const DROP_ORDER = [7, 8, 1, 5, 4, 3]
const TAIL_LINES = [10, 11, 12, 13]
const BASE_LINE_COUNT = 10
const FULL_ROWS = 14

const visibleLines = (rows: number, tier: number) => {
  const cut = [...DROP_ORDER.slice(0, Math.max(0, BASE_LINE_COUNT - rows)), ...(rows >= FULL_ROWS ? [] : TAIL_LINES)]

  return SOURCES[tier].filter((_, index) => !cut.includes(index))
}

type BlameLineData = (typeof SOURCE)[number]

const clamp = (min: number, max: number, value: number) => Math.max(min, Math.min(max, value))

type View = {
  index: number
  popoverIndex: number
  filtering: boolean
  seen: number
}

const scanStepFor = (count: number) =>
  Math.min(SCAN_STEP, (CYCLE - FILTER_END_GAP - FILTER_DELAY - SCAN_START - FILTER_MIN) / Math.max(1, count))

const viewAt = (time: number, count: number, lastIndex: number): View => {
  const u = time % CYCLE
  const t = u >= CYCLE - FADE_OUT ? 0 : u
  const step = scanStepFor(count)
  const scanEnd = SCAN_START + count * step
  const scanning = t >= SCAN_START && t < scanEnd
  const index = scanning ? Math.floor((t - SCAN_START) / step) : -1

  return {
    index,
    popoverIndex: index >= 0 ? index : lastIndex,
    filtering: t >= scanEnd + FILTER_DELAY && t < CYCLE - FILTER_END_GAP,
    seen: t < SCAN_START ? 0 : Math.min(count, Math.floor((t - SCAN_START) / step) + 1)
  }
}

const viewKey = (view: View) => `${view.index}|${view.filtering}|${view.seen}`

const opacityAt = (time: number) => {
  const u = time % CYCLE

  if (u >= CYCLE - FADE_OUT) return Math.max(0, 1 - (u - (CYCLE - FADE_OUT)) / FADE_OUT_SECONDS)

  return Math.min(1, u / FADE_IN)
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
  const stacked = !wide && tall
  const boardWidth = Math.max(0, Math.min(width - WIDTH_SPACE, wide ? WIDE_MAX : NARROW_MAX))
  const boardHeight = Math.max(0, Math.min(height - HEIGHT_SPACE, wide ? (tall ? 380 : 260) : tall ? 500 : 236))
  const editorWidth = boardWidth - (wide ? PANEL_WIDTH + BOARD_GAP : 0)
  const editorHeight = stacked ? Math.round(boardHeight * 0.7) : boardHeight
  const rows = Math.floor((editorHeight - HEADER_HEIGHT - CODE_CHROME) / ROW_HEIGHT)

  const fullChars = (editorWidth - 2 - ROW_PREFIX_FULL) / CODE_CHAR_WIDTH
  const compactChars = (editorWidth - 2 - ROW_PREFIX_COMPACT) / CODE_CHAR_WIDTH
  const codeTier = fullChars >= TIER_FULL_CHARS ? 0 : compactChars >= TIER_COMPACT_CHARS ? 1 : 2

  return { wide, stacked, boardWidth, boardHeight, editorWidth, editorHeight, rows, codeTier }
}

type SlotLayout = ReturnType<typeof useSlotSize>

const AVATAR_SRC: Record<string, string> = {
  Maya: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-76.png',
  Alex: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-78.png',
  Sofia: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-80.png',
  Omar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-90.png'
}

const PersonAvatar = ({ name, className }: { name: string; className?: string }) => (
  <Avatar className={cn('overflow-hidden rounded-full', className)}>
    <AvatarImage src={AVATAR_SRC[name]} alt={name} />
    <AvatarFallback
      style={{ backgroundColor: AUTHOR_COLOR[name] }}
      className='text-[length:inherit] font-bold text-white'
    >
      {name[0]}
    </AvatarFallback>
  </Avatar>
)

const BlameLine = ({
  line,
  number,
  first,
  state,
  tier
}: {
  line: BlameLineData
  number: number
  first: boolean
  state: 'on' | 'hl' | 'dm' | 'idle'
  tier: number
}) => {
  const commit = COMMITS[line.commit]
  const compact = tier > 0

  return (
    <div
      style={{ '--hc': AUTHOR_COLOR[commit.author] } as CSSProperties}
      data-state={state}
      className={cn(
        'data-[state=on]:bg-muted relative flex h-5.5 items-center font-mono transition-[background-color,opacity] duration-200 data-[state=dm]:opacity-30 data-[state=hl]:bg-[color-mix(in_oklab,var(--hc)_14%,transparent)]',
        tier === 2 ? 'text-[10px]' : 'text-xs'
      )}
    >
      <span
        className={cn('w-0.75 shrink-0 self-stretch rounded-xs bg-(--hc)', compact ? 'mr-1.5 ml-2.5' : 'mr-2.25 ml-3')}
      />
      {first ? (
        <PersonAvatar name={commit.author} className={cn('text-[9.5px]', compact ? 'size-4' : 'size-4.5')} />
      ) : (
        <span className={cn('shrink-0', compact ? 'size-4' : 'size-4.5')} />
      )}
      <span
        className={cn(
          'text-muted-foreground shrink-0 font-sans text-[10.5px] whitespace-nowrap tabular-nums',
          compact ? 'mr-1.5 ml-1.25 w-6.5' : 'mr-2 ml-1.75 w-11'
        )}
      >
        {first ? commit.age : ''}
      </span>
      <span
        className={cn(
          'text-muted-foreground shrink-0 text-right text-[10.5px] opacity-50',
          compact ? 'mr-2 w-3' : 'mr-2.5 w-4'
        )}
      >
        {number}
      </span>
      <span className='min-w-0 overflow-hidden whitespace-pre'>{line.content}</span>
    </div>
  )
}

const CommitPopover = ({ commitId, top, visible }: { commitId: CommitId; top: number; visible: boolean }) => {
  const commit = COMMITS[commitId]

  return (
    <div
      style={{ top }}
      data-on={visible}
      className='bg-card pointer-events-none absolute right-3.5 left-16.5 z-4 flex max-w-66 translate-y-1 flex-col gap-1.5 rounded-lg border px-3 py-2.5 font-sans opacity-0 shadow-[0_6px_16px_-6px_rgba(0,0,0,0.3)] transition-[opacity,transform,top] duration-200 data-[on=true]:translate-y-0 data-[on=true]:opacity-100'
    >
      <div className='flex items-center gap-2 text-xs'>
        <PersonAvatar name={commit.author} className='size-5.5 text-[10.5px]' />
        <b className='font-semibold'>{commit.author}</b>
        <span className='text-muted-foreground text-[11px]'>{commit.ago}</span>
      </div>
      <p className='text-xs leading-4'>{commit.message}</p>
      <div className='text-muted-foreground flex items-center gap-2 text-[10.5px]'>
        <code className='bg-muted text-foreground rounded-md px-1.5 py-px font-mono text-[10.5px]'>{commit.hash}</code>
        <span className='ml-auto font-semibold'>
          <span className='text-(--bl-ok)'>{commit.added}</span>
          <span className='text-destructive ml-1'>{commit.removed}</span>
        </span>
      </div>
    </div>
  )
}

const BlameEditor = ({
  layout,
  lines,
  view,
  focusCount
}: {
  layout: SlotLayout
  lines: BlameLineData[]
  view: View
  focusCount: number
}) => {
  const { editorWidth, editorHeight } = layout
  const codeHeight = editorHeight - HEADER_HEIGHT - 1
  const popoverIndex = Math.min(view.popoverIndex, lines.length - 1)
  const below = CODE_PADDING + (popoverIndex + 1) * ROW_HEIGHT + 4

  const popoverTop =
    below + POPOVER_HEIGHT > codeHeight
      ? Math.max(4, CODE_PADDING + popoverIndex * ROW_HEIGHT - POPOVER_FLIP_HEIGHT)
      : below

  const active = view.index >= 0 || view.filtering

  return (
    <div
      style={{ width: editorWidth, height: editorHeight }}
      className='bg-card relative flex min-w-0 shrink-0 flex-col overflow-hidden rounded-2xl border shadow-[0_1px_2px_rgba(0,0,0,0.05)]'
    >
      <div className='flex h-11 shrink-0 items-center gap-2 border-b px-3.5 text-xs font-semibold'>
        <IconPlaceholder
          lucide='FileTextIcon'
          tabler='IconFileText'
          hugeicons='File02Icon'
          phosphor='FileTextIcon'
          remixicon='RiFileTextLine'
          className='text-muted-foreground size-4'
        />
        useSearch.ts
        <span
          data-on={active}
          className='bg-muted text-muted-foreground data-[on=true]:text-foreground ml-auto flex h-6 items-center gap-1.5 rounded-full px-2.5 text-[11px] font-semibold whitespace-nowrap transition-colors duration-300 data-[on=true]:bg-[color-mix(in_oklab,var(--foreground)_9%,var(--card))]'
        >
          <IconPlaceholder
            lucide='UserIcon'
            tabler='IconUser'
            hugeicons='UserIcon'
            phosphor='UserIcon'
            remixicon='RiUserLine'
            className='size-3'
            strokeWidth={2}
          />
          {view.filtering ? `${focusCount} lines by ${FOCUS_AUTHOR}` : 'Blame'}
        </span>
      </div>
      <div className='relative min-h-0 flex-1 overflow-hidden py-1.5'>
        {lines.map((line, index) => {
          const author = COMMITS[line.commit].author
          const state = index === view.index ? 'on' : view.filtering ? (author === FOCUS_AUTHOR ? 'hl' : 'dm') : 'idle'

          return (
            <BlameLine
              key={`${line.commit}-${index}`}
              line={line}
              number={index + 1}
              first={index === 0 || lines[index - 1].commit !== line.commit}
              state={state}
              tier={layout.codeTier}
            />
          )
        })}
        {lines[popoverIndex] && (
          <CommitPopover commitId={lines[popoverIndex].commit} top={popoverTop} visible={view.index >= 0} />
        )}
      </div>
    </div>
  )
}

const AuthorBars = ({ lines, seen }: { lines: BlameLineData[]; seen: number }) => (
  <div className='flex flex-col gap-2.25'>
    {AUTHORS.map(name => {
      const count = lines.slice(0, seen).filter(line => COMMITS[line.commit].author === name).length
      const width = clamp(0, 100, (count / Math.max(1, lines.length)) * BAR_SCALE * 100)

      return (
        <div key={name} className='flex items-center gap-2 text-xs'>
          <PersonAvatar name={name} className='size-5.5 text-[10.5px]' />
          <span className='w-11 whitespace-nowrap'>{name}</span>
          <div className='bg-muted h-1.75 flex-1 overflow-hidden rounded-full'>
            <i
              style={{ width: `${width}%`, backgroundColor: AUTHOR_COLOR[name] }}
              className='block h-full rounded-full transition-[width] duration-300'
            />
          </div>
          <em className='text-muted-foreground w-6.5 text-right text-[11px] not-italic tabular-nums'>{count}</em>
        </div>
      )
    })}
  </div>
)

const PanelHeading = ({ children, className }: { children: ReactNode; className?: string }) => (
  <h5
    className={cn(
      'text-muted-foreground flex justify-between text-[11px] font-semibold tracking-wide uppercase',
      className
    )}
  >
    {children}
  </h5>
)

const SidePanel = ({ layout, lines, view }: { layout: SlotLayout; lines: BlameLineData[]; view: View }) => (
  <div
    style={{ width: PANEL_WIDTH, height: layout.boardHeight }}
    className='bg-card flex shrink-0 flex-col gap-2.5 overflow-hidden rounded-2xl border p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.05)]'
  >
    <PanelHeading>
      Lines by author
      <span>{lines.length} lines</span>
    </PanelHeading>
    <AuthorBars lines={lines} seen={view.seen} />
    <PanelHeading className='mt-0.5'>Last change</PanelHeading>
    <div className='bg-muted flex flex-col gap-1.5 rounded-xl px-3 py-2.5 text-xs'>
      <div className='flex items-center gap-2'>
        <PersonAvatar name={COMMITS.c2.author} className='size-5.5 text-[10.5px]' />
        <b className='font-semibold'>{COMMITS.c2.author}</b>
        <small className='text-muted-foreground text-[11px]'>{COMMITS.c2.ago}</small>
      </div>
      <p className='leading-4'>{COMMITS.c2.message}</p>
    </div>
    {layout.boardHeight >= 330 && (
      <div className='grid grid-cols-2 gap-2'>
        {[
          { label: 'Commits', value: '4' },
          { label: 'Oldest line', value: '8 mo' }
        ].map(stat => (
          <div
            key={stat.label}
            className='bg-muted text-muted-foreground flex flex-col rounded-lg px-2.5 py-2 text-[10.5px]'
          >
            {stat.label}
            <b className='text-foreground text-base tabular-nums'>{stat.value}</b>
          </div>
        ))}
      </div>
    )}
  </div>
)

const BottomPanel = ({ layout, lines, view }: { layout: SlotLayout; lines: BlameLineData[]; view: View }) => (
  <div
    style={{ width: layout.boardWidth }}
    className='bg-card flex min-h-0 flex-1 flex-col justify-center overflow-hidden rounded-2xl border p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.05)]'
  >
    <AuthorBars lines={lines} seen={view.seen} />
  </div>
)

const BlameIllustration = () => {
  const reducedMotion = Boolean(useReducedMotion())
  const slotRef = useRef<HTMLDivElement>(null)
  const boardRef = useRef<HTMLDivElement>(null)
  const clockRef = useRef<number | null>(null)
  const layout = useSlotSize(slotRef)
  const running = useInView(slotRef)
  const lines = visibleLines(layout.rows, layout.codeTier)
  const count = lines.length
  const [view, setView] = useState<View>(() => viewAt(STATIC_TIME, count, 0))

  useEffect(() => {
    let key = ''
    let shownOpacity = ''
    let lastIndex = 0

    const show = (time: number) => {
      clockRef.current = time

      const next = viewAt(time, count, lastIndex)

      if (next.index >= 0) lastIndex = next.index

      const nextKey = viewKey(next)

      if (nextKey !== key) {
        key = nextKey
        setView(next)
      }

      const opacity = String(opacityAt(time))

      if (opacity !== shownOpacity && boardRef.current) {
        shownOpacity = opacity
        boardRef.current.style.opacity = opacity
      }
    }

    if (reducedMotion) {
      show(STATIC_TIME)

      if (boardRef.current) boardRef.current.style.opacity = '1'

      return
    }

    const start = performance.now() - (clockRef.current ?? START_TIME) * 1000

    if (!running) {
      show(clockRef.current ?? START_TIME)

      return
    }

    let frame = 0

    const tick = (now: number) => {
      show((now - start) / 1000)
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)

    return () => cancelAnimationFrame(frame)
  }, [running, reducedMotion, count])

  const { wide, stacked, boardWidth, boardHeight } = layout
  const focusCount = lines.filter(line => COMMITS[line.commit].author === FOCUS_AUTHOR).length

  return (
    <div ref={slotRef} className='flex min-h-0 flex-1 items-center justify-center overflow-hidden'>
      <div
        ref={boardRef}
        style={{ width: boardWidth, height: boardHeight }}
        className={cn('flex min-w-0 shrink-0 gap-3', stacked && 'flex-col', THEME_VARS)}
      >
        <BlameEditor layout={layout} lines={lines} view={view} focusCount={focusCount} />
        {wide && <SidePanel layout={layout} lines={lines} view={view} />}
        {stacked && <BottomPanel layout={layout} lines={lines} view={view} />}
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
  const illustration = <BlameIllustration />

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
