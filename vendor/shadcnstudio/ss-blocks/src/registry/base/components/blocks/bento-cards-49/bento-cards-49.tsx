'use client'

import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'

import { motion, useInView, useReducedMotion } from 'motion/react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'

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
const ACTIONS_HEIGHT = 46
const SPLIT_TOP_PADDING = 10
const COLUMN_HEAD_HEIGHT = 24
const COLUMN_BORDER = 2
const SPLIT_ROW_HEIGHT = 20
const RESULT_PADDING = 6
const RESULT_ROW_HEIGHT = 19
const PANEL_PADDING = 28
const FILE_ROW_HEIGHT = 32
const FILE_ROW_GAP = 5
const SPLIT_CHROME = 34
const COLUMN_CHROME = 24
const CHAR_WIDTH = 6.6
const FULL_CODE_CHARS = 21
const SHORT_CODE_CHARS = 17
const COMPACT_LABELS_WIDTH = 360

const CYCLE = 12.5
const FADE_OUT = 0.9
const FADE_IN = 0.3
const FADE_OUT_SECONDS = 0.25
const START_TIME = 0.3
const STATIC_TIME = 6

const FILES = [
  { name: 'Button.tsx', resolvedAt: 3.6 },
  { name: 'theme.ts', resolvedAt: 4.5 },
  { name: 'index.css', resolvedAt: 5.4 }
]

const THEME_VARS = [
  '[--mc-current:hsl(168_60%_38%)]',
  '[--mc-incoming:hsl(212_80%_52%)]',
  '[--mc-accent:#1a7f37]',
  '[--mc-keyword:#0000ff]',
  '[--mc-control:#af00db]',
  '[--mc-string:#a31515]',
  '[--mc-function:#795e26]',
  '[--mc-number:#098658]',
  'dark:[--mc-current:hsl(168_55%_55%)]',
  'dark:[--mc-incoming:hsl(212_90%_66%)]',
  'dark:[--mc-accent:#3fb950]',
  'dark:[--mc-keyword:#569cd6]',
  'dark:[--mc-control:#c586c0]',
  'dark:[--mc-string:#ce9178]',
  'dark:[--mc-function:#dcdcaa]',
  'dark:[--mc-number:#b5cea8]'
].join(' ')

type View = {
  hovering: boolean
  pressed: boolean
  resolved: boolean
  merged: boolean
  committing: boolean
  files: number
}

const viewAt = (time: number): View => {
  const u = time % CYCLE
  const t = u >= CYCLE - FADE_OUT ? 0 : u

  return {
    hovering: t >= 2 && t < 3.2,
    pressed: t >= 3.2 && t < 3.5,
    resolved: t >= 3.6,
    merged: t >= 7,
    committing: t >= 6.7 && t < 7,
    files: FILES.filter(file => t >= file.resolvedAt).length
  }
}

const viewKey = (view: View) =>
  `${view.hovering}|${view.pressed}|${view.resolved}|${view.merged}|${view.committing}|${view.files}`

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
  const body = editorHeight - HEADER_HEIGHT - ACTIONS_HEIGHT
  const rows = Math.floor((body - SPLIT_TOP_PADDING) / SPLIT_ROW_HEIGHT)
  const splitCapacity = Math.floor((body - SPLIT_TOP_PADDING - COLUMN_HEAD_HEIGHT - COLUMN_BORDER) / SPLIT_ROW_HEIGHT)
  const resultCapacity = Math.floor((body - RESULT_PADDING) / RESULT_ROW_HEIGHT)
  const panelHeight = boardHeight - editorHeight - BOARD_GAP
  const columnWidth = (editorWidth - SPLIT_CHROME) / 2
  const charCapacity = Math.floor((columnWidth - COLUMN_CHROME) / CHAR_WIDTH)
  const codeTier = charCapacity >= FULL_CODE_CHARS ? 0 : charCapacity >= SHORT_CODE_CHARS ? 1 : 2

  return {
    wide,
    stacked,
    boardWidth,
    boardHeight,
    editorWidth,
    editorHeight,
    showBefore: rows >= 9,
    showAfter: rows >= 11,
    splitCapacity,
    resultCapacity,
    panelHeight,
    codeTier,
    compactLabels: editorWidth < COMPACT_LABELS_WIDTH
  }
}

type SlotLayout = ReturnType<typeof useSlotSize>

type Tone = 'keyword' | 'control' | 'string' | 'function' | 'number'

const Token = ({ tone, children }: { tone: Tone; children: ReactNode }) => (
  <span
    className={cn(
      tone === 'keyword' && 'text-(--mc-keyword)',
      tone === 'control' && 'text-(--mc-control)',
      tone === 'string' && 'text-(--mc-string)',
      tone === 'function' && 'text-(--mc-function)',
      tone === 'number' && 'text-(--mc-number)'
    )}
  >
    {children}
  </span>
)

const assignment = (name: string, value: string, tone: 'string' | 'number', tier: number) => (
  <>
    {tier === 0 ? (
      <>
        {'  '}
        <Token tone='keyword'>const</Token>{' '}
      </>
    ) : (
      ' '
    )}
    {name} = <Token tone={tone}>{value}</Token>
  </>
)

type Origin = 'current' | 'incoming'

type CodeLineData = {
  key: string
  content: ReactNode
  origin?: Origin
  tag?: string
}

const buildCode = (tier: number) =>
  ({
    before: [
      {
        key: 'import',
        content: (
          <>
            <Token tone='control'>import</Token> ./theme
          </>
        )
      },
      { key: 'blank-before', content: null }
    ],
    fn: {
      key: 'fn',
      content: (
        <>
          {tier < 2 && <Token tone='keyword'>function </Token>}
          <Token tone='function'>Button</Token>
          {'() {'}
        </>
      )
    },
    ret: {
      key: 'ret',
      content: (
        <>
          <Token tone='control'>return</Token> {tier < 2 ? '<button />' : 'null'}
        </>
      )
    },
    end: { key: 'end', content: '}' },
    after: [
      { key: 'blank-after', content: null },
      {
        key: 'export',
        content: (
          <>
            <Token tone='control'>export default</Token> Button
          </>
        )
      }
    ]
  }) satisfies Record<string, CodeLineData | CodeLineData[]>

const buildCurrent = (tier: number): CodeLineData[] => [
  { key: 'tone', content: assignment('tone', 'solid', 'string', tier), origin: 'current', tag: 'main' },
  { key: 'radius', content: assignment('radius', '8', 'number', tier), origin: 'current', tag: 'main' }
]

const buildIncoming = (tier: number): CodeLineData[] => [
  { key: 'size', content: assignment('size', 'lg', 'string', tier), origin: 'incoming', tag: 'feat' },
  { key: 'icon', content: assignment('icon', 'true', 'number', tier), origin: 'incoming', tag: 'feat' }
]

const buildLines = (middle: CodeLineData[], layout: SlotLayout, capacity: number) => {
  const CODE = buildCode(layout.codeTier)

  const lines = [
    ...(layout.showBefore ? CODE.before : []),
    CODE.fn,
    ...middle,
    CODE.ret,
    CODE.end,
    ...(layout.showAfter ? CODE.after : [])
  ]

  const drop = (key: string) => {
    const index = lines.findIndex(line => line.key === key)

    if (lines.length > capacity && index !== -1) lines.splice(index, 1)
  }

  drop('end')
  drop('ret')

  return lines
}

const originClassName = (origin: Origin) =>
  origin === 'current'
    ? 'bg-[color-mix(in_oklab,var(--mc-current)_15%,transparent)] shadow-[inset_2px_0_var(--mc-current)]'
    : 'bg-[color-mix(in_oklab,var(--mc-incoming)_15%,transparent)] shadow-[inset_2px_0_var(--mc-incoming)]'

const SplitLine = ({ line, number, tier }: { line: CodeLineData; number: number; tier: number }) => (
  <div
    data-conflict={line.origin ? '' : undefined}
    className={cn(
      'flex h-5 items-center overflow-hidden font-mono leading-5 whitespace-pre',
      tier === 2 ? 'text-[10px]' : 'text-[11px]',
      line.origin && originClassName(line.origin)
    )}
  >
    <span className='text-muted-foreground w-5.5 shrink-0 pr-1.75 text-right opacity-55 select-none'>{number}</span>
    <span className='min-w-0 overflow-hidden'>{line.content}</span>
  </div>
)

const SplitColumn = ({
  origin,
  title,
  lines,
  tier
}: {
  origin: Origin
  title: string
  lines: CodeLineData[]
  tier: number
}) => (
  <div className='flex min-w-0 flex-1 flex-col overflow-hidden rounded-lg border'>
    <div
      className={cn(
        'flex h-6 shrink-0 items-center gap-1.5 border-b px-2.25 text-[10.5px] font-semibold tracking-wide whitespace-nowrap',
        origin === 'current' ? 'text-(--mc-current)' : 'text-(--mc-incoming)'
      )}
    >
      <i
        className={cn(
          'size-1.75 shrink-0 rounded-full',
          origin === 'current' ? 'bg-(--mc-current)' : 'bg-(--mc-incoming)'
        )}
      />
      <span className='truncate'>{title}</span>
    </div>
    {lines.map((line, index) => (
      <SplitLine key={line.key} line={line} number={index + 1} tier={tier} />
    ))}
  </div>
)

const ResultLine = ({ line, number, animated }: { line: CodeLineData; number: number; animated: boolean }) => {
  const added = Boolean(line.origin)

  const className = cn(
    'flex h-4.75 items-center overflow-hidden font-mono text-xs leading-5 whitespace-pre',
    added && 'bg-[color-mix(in_oklab,var(--mc-accent)_14%,transparent)] shadow-[inset_2px_0_var(--mc-accent)]'
  )

  const inner = (
    <>
      <span className='text-muted-foreground w-6.5 shrink-0 pr-2.5 text-right opacity-55 select-none'>{number}</span>
      <span className='min-w-0 overflow-hidden'>{line.content}</span>
      {line.tag && (
        <i
          className={cn(
            'ml-auto shrink-0 px-1.75 font-sans text-[9.5px] font-semibold not-italic',
            line.origin === 'current' ? 'text-(--mc-current)' : 'text-(--mc-incoming)'
          )}
        >
          {line.tag}
        </i>
      )}
    </>
  )

  if (!added || !animated) return <div className={className}>{inner}</div>

  return (
    <motion.div
      initial={{ opacity: 0, x: line.origin === 'incoming' ? 14 : -14 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut', delay: number * 0.08 }}
      className={className}
    >
      {inner}
    </motion.div>
  )
}

const ActionButton = ({
  children,
  hovering,
  primary,
  pressed
}: {
  children: ReactNode
  hovering?: boolean
  primary?: boolean
  pressed?: boolean
}) => (
  <span
    className={cn(
      'bg-card flex h-7 max-w-full min-w-0 shrink items-center justify-center gap-1.5 overflow-hidden rounded-md border px-2.5 text-xs font-medium whitespace-nowrap transition-[transform,background-color,color,border-color] duration-150',
      hovering && 'border-foreground',
      primary && 'border-foreground bg-foreground text-card',
      pressed && 'scale-93'
    )}
  >
    {children}
  </span>
)

const StatusChip = ({ view }: { view: View }) => {
  const label = view.merged ? 'Merged' : view.resolved ? 'Resolved' : '1 conflict'

  return (
    <span
      className={cn(
        'ml-auto flex h-6 items-center gap-1.5 rounded-full px-2.5 text-[11px] font-semibold whitespace-nowrap transition-colors duration-300',
        view.resolved
          ? 'bg-[color-mix(in_oklab,var(--mc-accent)_15%,var(--card))] text-(--mc-accent)'
          : 'bg-[hsl(38_95%_52%/0.17)] text-[hsl(32_90%_38%)] dark:text-[hsl(40_95%_62%)]'
      )}
    >
      {view.resolved ? (
        <IconPlaceholder
          lucide='CheckIcon'
          tabler='IconCheck'
          hugeicons='Tick02Icon'
          phosphor='CheckIcon'
          remixicon='RiCheckLine'
          className='size-3'
          strokeWidth={3}
        />
      ) : (
        <IconPlaceholder
          lucide='BellIcon'
          tabler='IconBell'
          hugeicons='BellDotIcon'
          phosphor='BellIcon'
          remixicon='RiNotificationLine'
          className='size-3'
          strokeWidth={2}
        />
      )}
      {label}
    </span>
  )
}

const Editor = ({ layout, view, motionEnabled }: { layout: SlotLayout; view: View; motionEnabled: boolean }) => {
  const editorRef = useRef<HTMLDivElement>(null)
  const { editorWidth, editorHeight, splitCapacity, resultCapacity, codeTier, compactLabels } = layout

  useEffect(() => {
    if (!view.pressed || !motionEnabled) return

    editorRef.current?.querySelectorAll('[data-conflict]').forEach(line => {
      line.animate(
        [
          { transform: 'translateX(0)', filter: 'brightness(1)' },
          { transform: 'translateX(3px)', filter: 'brightness(0.9)', offset: 0.5 },
          { transform: 'translateX(0)', filter: 'brightness(1)' }
        ],
        { duration: 600, easing: 'ease-out' }
      )
    })
  }, [view.pressed, motionEnabled])

  const currentLines = buildLines(buildCurrent(codeTier), layout, splitCapacity)
  const incomingLines = buildLines(buildIncoming(codeTier), layout, splitCapacity)
  const resultLines = buildLines([...buildCurrent(codeTier), ...buildIncoming(codeTier)], layout, resultCapacity)

  return (
    <div
      ref={editorRef}
      style={{ width: editorWidth, height: editorHeight }}
      className='bg-card relative flex min-w-0 shrink-0 flex-col overflow-hidden rounded-2xl border shadow-[0_1px_2px_rgba(0,0,0,0.05)]'
    >
      <div className='flex h-11 shrink-0 items-center gap-2.5 border-b px-3.5 text-xs font-semibold'>
        <span className='flex min-w-0 items-center gap-2'>
          <IconPlaceholder
            lucide='GitPullRequestIcon'
            tabler='IconGitPullRequest'
            hugeicons='GitPullRequestIcon'
            phosphor='GitPullRequestIcon'
            remixicon='RiGitPullRequestLine'
            className='size-4 shrink-0'
          />
          <span className='truncate'>Button.tsx</span>
        </span>
        <StatusChip view={view} />
      </div>
      <div className='relative min-h-0 flex-1 overflow-hidden'>
        <div
          data-hidden={view.resolved}
          className='absolute inset-0 flex flex-col transition-[opacity,transform] duration-350 data-[hidden=true]:pointer-events-none data-[hidden=true]:scale-97 data-[hidden=true]:opacity-0'
        >
          <div className='flex min-h-0 flex-1 gap-2 px-3 pt-2.5'>
            <SplitColumn
              origin='current'
              title={codeTier > 0 ? 'Current' : 'Current · main'}
              lines={currentLines}
              tier={codeTier}
            />
            <SplitColumn
              origin='incoming'
              title={codeTier > 0 ? 'Incoming' : 'Incoming · feat/theme'}
              lines={incomingLines}
              tier={codeTier}
            />
          </div>
          <div className='flex h-11.5 shrink-0 items-center justify-center gap-1.5 px-3'>
            <ActionButton>
              <span className='truncate'>{compactLabels ? 'Current' : 'Accept current'}</span>
            </ActionButton>
            <ActionButton hovering={view.hovering} primary={view.pressed} pressed={view.pressed}>
              <IconPlaceholder
                lucide='PlusIcon'
                tabler='IconPlus'
                hugeicons='Add01Icon'
                phosphor='PlusIcon'
                remixicon='RiAddLine'
                className='size-3 shrink-0'
                strokeWidth={2.4}
              />
              <span className='truncate'>{compactLabels ? 'Both' : 'Accept both'}</span>
            </ActionButton>
            <ActionButton>
              <span className='truncate'>{compactLabels ? 'Incoming' : 'Accept incoming'}</span>
            </ActionButton>
          </div>
        </div>
        <div
          data-on={view.resolved}
          className='absolute inset-0 flex translate-y-2 flex-col opacity-0 transition-[opacity,transform] duration-350 data-[on=true]:translate-y-0 data-[on=true]:opacity-100'
        >
          <div className='min-h-0 flex-1 overflow-hidden px-3 pt-1.5'>
            {view.resolved &&
              resultLines.map((line, index) => (
                <ResultLine key={line.key} line={line} number={index + 1} animated={motionEnabled} />
              ))}
          </div>
          <div className='flex h-11.5 shrink-0 items-center justify-center gap-1.5 px-3'>
            <ActionButton>
              <span className='truncate'>Undo</span>
            </ActionButton>
            <ActionButton primary pressed={view.committing}>
              <IconPlaceholder
                lucide='CheckIcon'
                tabler='IconCheck'
                hugeicons='Tick02Icon'
                phosphor='CheckIcon'
                remixicon='RiCheckLine'
                className='size-3 shrink-0'
                strokeWidth={3}
              />
              <span className='truncate'>Commit merge</span>
            </ActionButton>
          </div>
        </div>
      </div>
    </div>
  )
}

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

const FileRow = ({ name, resolved }: { name: string; resolved: boolean }) => (
  <div data-resolved={resolved} className='group/file bg-muted flex h-8 items-center gap-2 rounded-lg px-2.5 text-xs'>
    <span className='flex size-4 shrink-0 items-center justify-center rounded-full bg-[hsl(38_95%_52%/0.25)] text-[10px] font-bold text-[hsl(32_90%_40%)] transition-colors duration-300 group-data-[resolved=true]/file:bg-(--mc-accent) group-data-[resolved=true]/file:text-white dark:text-[hsl(40_95%_62%)] dark:group-data-[resolved=true]/file:text-white'>
      {resolved ? (
        <IconPlaceholder
          lucide='CheckIcon'
          tabler='IconCheck'
          hugeicons='Tick02Icon'
          phosphor='CheckIcon'
          remixicon='RiCheckLine'
          className='size-2.5'
          strokeWidth={3.4}
        />
      ) : (
        '!'
      )}
    </span>
    <span className='min-w-0 flex-1 truncate font-mono text-xs'>{name}</span>
    <em className='text-muted-foreground shrink-0 text-[10.5px] not-italic'>{resolved ? 'resolved' : 'conflict'}</em>
  </div>
)

const SidePanel = ({ layout, view }: { layout: SlotLayout; view: View }) => (
  <div
    style={{ width: PANEL_WIDTH, height: layout.boardHeight }}
    className='bg-card flex shrink-0 flex-col gap-2.5 overflow-hidden rounded-2xl border p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.05)]'
  >
    <PanelHeading>
      Conflicts
      <span className='tabular-nums'>{FILES.length - view.files}</span>
    </PanelHeading>
    <div className='flex flex-col gap-1.5'>
      {FILES.map((file, index) => (
        <FileRow key={file.name} name={file.name} resolved={index < view.files} />
      ))}
    </div>
    <div className='bg-muted h-1.75 overflow-hidden rounded-full'>
      <div
        style={{ width: `${(view.files / FILES.length) * 100}%` }}
        className='h-full rounded-full bg-(--mc-accent) transition-[width] duration-500'
      />
    </div>
    <div className='text-muted-foreground -mt-1 flex justify-between text-xs'>
      <span>Resolved</span>
      <b className='text-foreground font-semibold tabular-nums'>
        {view.files}/{FILES.length}
      </b>
    </div>
    <div
      className={cn(
        'mt-auto flex h-9 items-center justify-center gap-2 rounded-xl text-xs font-semibold transition-colors duration-300',
        view.merged
          ? 'bg-(--mc-accent) text-white'
          : view.files === FILES.length
            ? 'bg-foreground text-card'
            : 'bg-muted text-muted-foreground'
      )}
    >
      <IconPlaceholder
        lucide='CheckIcon'
        tabler='IconCheck'
        hugeicons='Tick02Icon'
        phosphor='CheckIcon'
        remixicon='RiCheckLine'
        className='size-3.5'
        strokeWidth={2.6}
      />
      {view.merged ? 'Merged into main' : 'Commit merge'}
    </div>
  </div>
)

const BottomPanel = ({ layout, view }: { layout: SlotLayout; view: View }) => {
  const fit = Math.max(
    1,
    Math.min(
      FILES.length,
      Math.floor((layout.panelHeight - PANEL_PADDING + FILE_ROW_GAP) / (FILE_ROW_HEIGHT + FILE_ROW_GAP))
    )
  )

  return (
    <div
      style={{ width: layout.boardWidth }}
      className='bg-card flex min-h-0 flex-1 flex-col justify-center gap-1.25 overflow-hidden rounded-2xl border p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.05)]'
    >
      {FILES.slice(0, fit).map((file, index) => (
        <FileRow key={file.name} name={file.name} resolved={index < view.files} />
      ))}
    </div>
  )
}

const ConflictIllustration = () => {
  const reducedMotion = Boolean(useReducedMotion())
  const slotRef = useRef<HTMLDivElement>(null)
  const boardRef = useRef<HTMLDivElement>(null)
  const clockRef = useRef<number | null>(null)
  const layout = useSlotSize(slotRef)
  const running = useInView(slotRef)
  const [view, setView] = useState<View>(() => viewAt(STATIC_TIME))

  useEffect(() => {
    let key = ''
    let shownOpacity = ''

    const show = (time: number) => {
      clockRef.current = time

      const next = viewAt(time)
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
  }, [running, reducedMotion])

  const { wide, stacked, boardWidth, boardHeight } = layout

  return (
    <div ref={slotRef} className='flex min-h-0 flex-1 items-center justify-center overflow-hidden'>
      <div
        ref={boardRef}
        style={{ width: boardWidth, height: boardHeight }}
        className={cn('flex min-w-0 shrink-0 gap-3', stacked && 'flex-col', THEME_VARS)}
      >
        <Editor layout={layout} view={view} motionEnabled={!reducedMotion} />
        {wide && <SidePanel layout={layout} view={view} />}
        {stacked && <BottomPanel layout={layout} view={view} />}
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
  const illustration = <ConflictIllustration />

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
