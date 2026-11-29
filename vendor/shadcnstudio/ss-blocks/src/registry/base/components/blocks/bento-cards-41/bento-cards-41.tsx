'use client'

import { useEffect, useRef, useState, type RefObject } from 'react'

import { motion, useInView, useReducedMotion } from 'motion/react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'

import { cn } from '@/lib/utils'

type Tag = 'Docs' | 'Code' | 'QA' | 'Feature' | 'Infra' | 'Research' | 'Bug'
type Person = 'LA' | 'HR' | 'DR' | 'EB' | 'OS'
type Step = 0 | 1 | 2 | 3
type Status = 0 | 1 | 2

interface Task {
  title: string
  tag: Tag
  person: Person
}

interface Column {
  name: string
  dot: string
  taskIds: string[]
}

interface Frame {
  typed: number
  press: boolean
  step: Step
  instant: boolean
  board: boolean
}

const WIDE_WIDTH = 620
const DEFAULT_WIDTH = 336
const DEFAULT_HEIGHT = 232
const COMPOSER_HEIGHT = 46
const COMPOSER_GAP = 14
const HEADER_HEIGHT = 24
const ITEM_HEIGHT = 44
const PITCH = 52
const COLUMN_GAP = 14
const ROWS_SPACE = 10
const ITEMS_TOP = COMPOSER_HEIGHT + COMPOSER_GAP + HEADER_HEIGHT
const NARROW_BOARD = 400
const WIDE_BOARD = 900
const NEW_ID = 'N'
const NEW_TEXT = 'Fix checkout bug'
const NEW_OFFSET = 10
const CHIP_AFTER_CHARS = 6
const TYPING_START_MS = 600
const CHARS_PER_SECOND = 11
const MOVE_SECONDS = 0.6
const ITEM_FADE_SECONDS = 0.4
const BOARD_FADE_IN_SECONDS = 0.3
const BOARD_FADE_OUT_SECONDS = 0.2
const LOOP_MS = 10000
const EASE = [0.4, 0, 0.2, 1] as const

const clamp = (min: number, max: number, value: number) => Math.max(min, Math.min(max, value))

const TASKS: Record<string, Task> = {
  a: { title: 'Write release notes', tag: 'Docs', person: 'LA' },
  b: { title: 'Review PR #214', tag: 'Code', person: 'HR' },
  c: { title: 'Update onboarding copy', tag: 'Docs', person: 'DR' },
  d: { title: 'Audit accessibility', tag: 'QA', person: 'EB' },
  e: { title: 'Build pricing table', tag: 'Feature', person: 'EB' },
  f: { title: 'Refactor auth module', tag: 'Code', person: 'OS' },
  g: { title: 'Set up CI pipeline', tag: 'Infra', person: 'LA' },
  h: { title: 'Ship dark mode', tag: 'Feature', person: 'OS' },
  i: { title: 'Customer interviews', tag: 'Research', person: 'LA' },
  [NEW_ID]: { title: NEW_TEXT, tag: 'Bug', person: 'OS' }
}

const TAG_STYLES: Record<Tag, { chip: string; dot: string }> = {
  Docs: {
    chip: 'bg-sky-600/12 text-sky-700 dark:bg-sky-400/15 dark:text-sky-300',
    dot: 'bg-sky-600 dark:bg-sky-400'
  },
  Code: {
    chip: 'bg-indigo-600/12 text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300',
    dot: 'bg-indigo-600 dark:bg-indigo-400'
  },
  QA: {
    chip: 'bg-fuchsia-600/12 text-fuchsia-700 dark:bg-fuchsia-400/15 dark:text-fuchsia-300',
    dot: 'bg-fuchsia-600 dark:bg-fuchsia-400'
  },
  Feature: {
    chip: 'bg-green-600/12 text-green-700 dark:bg-green-400/15 dark:text-green-300',
    dot: 'bg-green-600 dark:bg-green-400'
  },
  Infra: {
    chip: 'bg-orange-600/12 text-orange-700 dark:bg-orange-400/15 dark:text-orange-300',
    dot: 'bg-orange-600 dark:bg-orange-400'
  },
  Research: {
    chip: 'bg-teal-600/12 text-teal-700 dark:bg-teal-400/15 dark:text-teal-300',
    dot: 'bg-teal-600 dark:bg-teal-400'
  },
  Bug: {
    chip: 'bg-rose-600/12 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300',
    dot: 'bg-rose-600 dark:bg-rose-400'
  }
}

const AVATAR_BASE = 'https://cdn.shadcnstudio.com/ss-assets/avatar'

const PEOPLE: Record<Person, { name: string; src: string }> = {
  LA: { name: 'Liam Archer', src: `${AVATAR_BASE}/avatar-78.png?width=40&format=auto` },
  HR: { name: 'Hannah Rhodes', src: `${AVATAR_BASE}/avatar-93.png?width=40&format=auto` },
  DR: { name: 'Dana Reyes', src: `${AVATAR_BASE}/avatar-73.png?width=40&format=auto` },
  EB: { name: 'Ethan Brooks', src: `${AVATAR_BASE}/avatar-88.png?width=40&format=auto` },
  OS: { name: 'Olivia Stone', src: `${AVATAR_BASE}/avatar-83.png?width=40&format=auto` }
}

const BACKLOG: Column = { name: 'Backlog', dot: 'bg-slate-400', taskIds: ['a', 'b', 'c', 'd'] }
const DOING: Column = { name: 'Doing', dot: 'bg-amber-500', taskIds: ['e', 'f', 'i'] }
const DONE: Column = { name: 'Done', dot: 'bg-green-500', taskIds: ['g', 'h'] }
const TODAY: Column = { name: 'Today', dot: 'bg-slate-400', taskIds: BACKLOG.taskIds }

const NARROW_COLUMNS = [TODAY]
const WIDE_COLUMNS = [BACKLOG, DOING, DONE]

const INITIAL_FRAME: Frame = { typed: 0, press: false, step: 0, instant: true, board: true }
const STATIC_FRAME: Frame = { ...INITIAL_FRAME, step: 3 }

const TYPING_TIMELINE: [number, Partial<Frame>][] = Array.from({ length: NEW_TEXT.length }, (_, index) => [
  TYPING_START_MS + Math.round(((index + 1) * 1000) / CHARS_PER_SECOND),
  { typed: index + 1 }
])

const TIMELINE: [number, Partial<Frame>][] = [
  [0, INITIAL_FRAME],
  [100, { instant: false }],
  ...TYPING_TIMELINE,
  [2200, { press: true }],
  [2400, { press: false, typed: 0 }],
  [2500, { step: 1 }],
  [5000, { step: 2 }],
  [7000, { step: 3 }],
  [9300, { board: false }],
  [9500, { step: 0, typed: 0, press: false, instant: true }]
]

const usePageVisible = () => {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const onChange = () => setVisible(!document.hidden)

    document.addEventListener('visibilitychange', onChange)

    return () => document.removeEventListener('visibilitychange', onChange)
  }, [])

  return visible
}

const useBoardFrame = (active: boolean) => {
  const [frame, setFrame] = useState<Frame>(INITIAL_FRAME)

  useEffect(() => {
    if (!active) return

    const timers: number[] = []

    const run = () => {
      timers.length = 0
      TIMELINE.forEach(([at, patch]) => {
        timers.push(window.setTimeout(() => setFrame(prev => ({ ...prev, ...patch })), at))
      })
      timers.push(window.setTimeout(run, LOOP_MS))
    }

    run()

    return () => timers.forEach(timer => window.clearTimeout(timer))
  }, [active])

  return frame
}

const useSlotSize = (slotRef: RefObject<HTMLElement | null>, contentRef: RefObject<HTMLElement | null>) => {
  const [size, setSize] = useState({ w: 0, h: 0, contentH: 0 })

  useEffect(() => {
    const slot = slotRef.current
    const content = contentRef.current

    if (!slot) return

    const measure = () => {
      const next = { w: slot.clientWidth, h: slot.clientHeight, contentH: content?.offsetHeight ?? 0 }

      setSize(prev => (prev.w === next.w && prev.h === next.h && prev.contentH === next.contentH ? prev : next))
    }

    const observer = new ResizeObserver(measure)

    observer.observe(slot)
    if (content) observer.observe(content)
    measure()

    return () => observer.disconnect()
  }, [slotRef, contentRef])

  const { w, h, contentH } = size
  const width = w || DEFAULT_WIDTH
  const height = h || DEFAULT_HEIGHT
  const wide = width >= WIDE_WIDTH
  const columns = wide ? WIDE_COLUMNS : NARROW_COLUMNS
  const rows = clamp(2, wide ? 5 : 6, Math.floor((height - ITEMS_TOP - ROWS_SPACE) / PITCH))
  const boardWidth = Math.max(0, Math.min(width - 4, wide ? WIDE_BOARD : NARROW_BOARD))
  const columnWidth = (boardWidth - COLUMN_GAP * (columns.length - 1)) / columns.length

  return {
    columns,
    rows,
    boardWidth,
    columnWidth,
    boardHeight: ITEMS_TOP + rows * PITCH,
    clipped: contentH > h + 1
  }
}

type BoardLayout = ReturnType<typeof useSlotSize>

const columnLeft = (index: number, columnWidth: number) => index * (columnWidth + COLUMN_GAP)

const statusOf = (id: string, column: number, step: Step, single: boolean): Status => {
  if (id === NEW_ID) return step >= 3 ? 2 : step === 2 ? 1 : 0

  return single ? 0 : (column as Status)
}

const placeTasks = (layout: BoardLayout, step: Step) => {
  const single = layout.columns.length === 1
  const lists = layout.columns.map(column => column.taskIds.slice(0, layout.rows))
  const newColumn = single ? 0 : step >= 3 ? 2 : step === 2 ? 1 : 0

  if (step >= 1) lists[newColumn] = [NEW_ID, ...lists[newColumn]]

  const positions: Record<string, { column: number; index: number }> = {}

  lists.forEach((ids, column) => {
    ids.forEach((id, index) => {
      positions[id] = { column, index }
    })
  })

  if (step === 0) positions[NEW_ID] = { column: 0, index: 0 }

  return { positions, counts: lists.map(ids => ids.length), single }
}

const StatusIcon = ({ status }: { status: Status }) => (
  <svg viewBox='0 0 16 16' className='size-4 shrink-0'>
    {status === 0 && (
      <circle cx='8' cy='8' r='6.5' fill='none' strokeWidth='1.5' className='stroke-muted-foreground/50' />
    )}
    {status === 1 && (
      <>
        <circle cx='8' cy='8' r='6.5' fill='none' strokeWidth='1.5' className='stroke-amber-500' />
        <path d='M8 4.5a3.5 3.5 0 0 1 0 7z' className='fill-amber-500' />
      </>
    )}
    {status === 2 && (
      <>
        <circle cx='8' cy='8' r='7' className='fill-green-500' />
        <path
          d='m5 8.2 2 2 4-4.2'
          fill='none'
          stroke='white'
          strokeWidth='1.6'
          strokeLinecap='round'
          strokeLinejoin='round'
        />
      </>
    )}
  </svg>
)

const Composer = ({ frame }: { frame: Frame }) => {
  const typedText = NEW_TEXT.slice(0, frame.typed)

  return (
    <div
      style={{ height: COMPOSER_HEIGHT }}
      className='bg-card absolute inset-x-0 top-0 flex items-center gap-2.5 rounded-2xl border pr-2 pl-2.5 shadow-sm'
    >
      <span className='bg-secondary flex size-6.5 shrink-0 items-center justify-center rounded-lg'>
        <IconPlaceholder
          lucide='PlusIcon'
          tabler='IconPlus'
          hugeicons='Add01Icon'
          phosphor='PlusIcon'
          remixicon='RiAddLine'
          className='size-3.5'
        />
      </span>
      <span className={cn('min-w-0 flex-1 truncate text-sm', !typedText && 'text-muted-foreground')}>
        {typedText || 'Add a task…'}
        {typedText && (
          <motion.span
            animate={{ opacity: [1, 1, 0, 0] }}
            transition={{ duration: 1, repeat: Infinity, times: [0, 0.5, 0.5, 1], ease: 'linear' }}
            className='bg-foreground ml-px inline-block h-3.75 w-px align-[-3px]'
          />
        )}
      </span>
      <span
        className={cn(
          'flex shrink-0 items-center gap-1.25 rounded-full px-2 py-0.5 text-[10.5px] font-medium transition-opacity duration-250',
          TAG_STYLES.Bug.chip,
          frame.typed >= CHIP_AFTER_CHARS ? 'opacity-100' : 'opacity-0'
        )}
      >
        <span className={cn('size-1.5 rounded-full', TAG_STYLES.Bug.dot)} />
        Bug
      </span>
      <span
        className={cn(
          'bg-foreground text-card flex h-7.5 shrink-0 items-center gap-1.5 rounded-lg px-2.75 text-xs font-semibold transition-transform duration-150',
          frame.press && 'scale-92'
        )}
      >
        Add <span className='text-[11px] opacity-70'>↵</span>
      </span>
    </div>
  )
}

const TaskItem = ({ id, status }: { id: string; status: Status }) => {
  const task = TASKS[id]
  const person = PEOPLE[task.person]

  return (
    <>
      <StatusIcon status={status} />
      <span
        className={cn(
          'min-w-0 flex-1 truncate text-xs font-medium transition-colors duration-300',
          status === 2 && 'text-muted-foreground line-through'
        )}
      >
        {task.title}
      </span>
      <span className={cn('size-1.75 shrink-0 rounded-full', TAG_STYLES[task.tag].dot)} />
      <Avatar className='size-5 shrink-0'>
        <AvatarImage src={person.src} alt={person.name} />
        <AvatarFallback className='text-[8px] font-semibold'>{task.person}</AvatarFallback>
      </Avatar>
    </>
  )
}

const QuickAddBoard = ({ layout, frame }: { layout: BoardLayout; frame: Frame }) => {
  const { columns, columnWidth, boardWidth, boardHeight, rows } = layout
  const { positions, counts, single } = placeTasks(layout, frame.step)
  const hiddenNew = frame.step === 0

  return (
    <motion.div
      initial={false}
      animate={{ opacity: frame.board ? 1 : 0 }}
      transition={{ duration: frame.board ? BOARD_FADE_IN_SECONDS : BOARD_FADE_OUT_SECONDS, ease: 'linear' }}
      style={{ width: boardWidth, height: boardHeight }}
      className='relative'
    >
      <Composer frame={frame} />
      {columns.map((column, index) => (
        <div
          key={column.name}
          style={{
            left: columnLeft(index, columnWidth) + 4,
            top: COMPOSER_HEIGHT + COMPOSER_GAP,
            height: HEADER_HEIGHT
          }}
          className='absolute flex items-center gap-1.5 text-xs font-semibold'
        >
          <span className={cn('size-2 rounded-full', column.dot)} />
          {column.name}
          <span className='bg-secondary text-muted-foreground rounded-full px-1.5 text-[11px] leading-4.5 font-medium tabular-nums'>
            {counts[index]}
          </span>
        </div>
      ))}
      {Object.entries(positions).map(([id, { column, index }]) => {
        const isNew = id === NEW_ID
        const hidden = index >= rows || (isNew && hiddenNew)
        const status = statusOf(id, column, frame.step, single)

        return (
          <motion.div
            key={`${id}-${Math.round(columnWidth)}-${rows}`}
            initial={false}
            animate={{
              x: columnLeft(column, columnWidth),
              y: ITEMS_TOP + index * PITCH - (isNew && hiddenNew ? NEW_OFFSET : 0),
              opacity: hidden ? 0 : 1
            }}
            transition={{
              x: { duration: frame.instant ? 0 : MOVE_SECONDS, ease: EASE },
              y: { duration: frame.instant ? 0 : MOVE_SECONDS, ease: EASE },
              opacity: { duration: frame.instant ? 0 : ITEM_FADE_SECONDS }
            }}
            style={{ width: columnWidth, height: ITEM_HEIGHT }}
            className={cn(
              'bg-card absolute top-0 left-0 flex items-center gap-2.5 rounded-xl border px-3 shadow-xs transition-[box-shadow,border-color] duration-600',
              isNew &&
                frame.step >= 1 &&
                frame.step < 2 &&
                'border-violet-500 shadow-md ring-3 ring-violet-500/20 dark:border-violet-400 dark:ring-violet-400/25'
            )}
          >
            <TaskItem id={id} status={status} />
          </motion.div>
        )
      })}
    </motion.div>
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
  const contentRef = useRef<HTMLDivElement>(null)
  const layout = useSlotSize(slotRef, contentRef)
  const inView = useInView(slotRef)
  const pageVisible = usePageVisible()
  const reducedMotion = useReducedMotion()
  const timelineFrame = useBoardFrame(inView && pageVisible && !reducedMotion)
  const frame = reducedMotion ? STATIC_FRAME : timelineFrame

  const illustrationSlot = (
    <div
      ref={slotRef}
      aria-hidden='true'
      className='relative flex min-h-0 flex-1 items-center justify-center overflow-hidden'
    >
      <div ref={contentRef} className='my-auto flex w-full justify-center'>
        <QuickAddBoard layout={layout} frame={frame} />
      </div>
      <div
        className={cn(
          'from-card pointer-events-none absolute inset-x-0 bottom-0 z-10 h-18 bg-linear-to-t to-transparent transition-opacity duration-200',
          layout.clipped ? 'opacity-100' : 'opacity-0'
        )}
      />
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
