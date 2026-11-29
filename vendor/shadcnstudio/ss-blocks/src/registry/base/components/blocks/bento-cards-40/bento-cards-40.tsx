'use client'

import { useEffect, useRef, useState, type RefObject } from 'react'

import { motion, useInView, useReducedMotion } from 'motion/react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'

import { cn } from '@/lib/utils'

type Tag = 'Design' | 'Docs' | 'Bug' | 'Feature' | 'Code' | 'Infra' | 'QA' | 'Plan' | 'Research'
type Person = 'DR' | 'LA' | 'OS' | 'EB' | 'HR'
type Step = 0 | 1 | 2

interface Task {
  title: string
  tag: Tag
  person: Person
  comments: number
}

interface Column {
  name: string
  dot: string
  taskIds: string[]
}

interface Frame {
  step: Step
  grabbed: boolean
  cursor: boolean
  away: boolean
  instant: boolean
  board: boolean
}

const WIDE_WIDTH = 620
const DEFAULT_WIDTH = 336
const DEFAULT_HEIGHT = 232
const GAP = 16
const HEADER_HEIGHT = 30
const COLUMN_PADDING_Y = 8
const CARD_TOP = 44
const CARD_HEIGHT = 84
const PITCH = 96
const COLUMN_PADDING = 8
const PLUS_MIN_COLUMN = 150
const COMMENTS_MIN_CARD = 120
const NARROW_BOARD = 400
const WIDE_BOARD = 1200
const MOVE_SECONDS = 0.7
const BOARD_FADE_IN_SECONDS = 0.3
const BOARD_FADE_OUT_SECONDS = 0.2
const CURSOR_FADE_SECONDS = 0.25
const LOOP_MS = 10000
const DRAGGED_ID = 'D'
const CURSOR_AWAY_X = 60
const CURSOR_AWAY_Y = 70
const CURSOR_CARD_RATIO = 0.55
const CURSOR_SIZE = 20
const EASE = [0.4, 0, 0.2, 1] as const

const clamp = (min: number, max: number, value: number) => Math.max(min, Math.min(max, value))

const TASKS: Record<string, Task> = {
  D: { title: 'Design landing page', tag: 'Design', person: 'DR', comments: 4 },
  a: { title: 'Write release notes', tag: 'Docs', person: 'LA', comments: 2 },
  b: { title: 'Fix login redirect', tag: 'Bug', person: 'OS', comments: 5 },
  c: { title: 'Build pricing table', tag: 'Feature', person: 'EB', comments: 3 },
  d: { title: 'Review PR #214', tag: 'Code', person: 'HR', comments: 6 },
  e: { title: 'Update onboarding copy', tag: 'Docs', person: 'DR', comments: 2 },
  f: { title: 'Set up CI pipeline', tag: 'Infra', person: 'LA', comments: 3 },
  g: { title: 'Ship dark mode', tag: 'Feature', person: 'OS', comments: 4 },
  h: { title: 'Audit accessibility', tag: 'QA', person: 'EB', comments: 5 },
  i: { title: 'Plan Q4 roadmap', tag: 'Plan', person: 'HR', comments: 3 },
  j: { title: 'Refactor auth module', tag: 'Code', person: 'OS', comments: 2 },
  k: { title: 'Customer interviews', tag: 'Research', person: 'LA', comments: 6 }
}

const TAG_STYLES: Record<Tag, { chip: string; dot: string }> = {
  Design: {
    chip: 'bg-violet-600/12 text-violet-700 dark:bg-violet-400/15 dark:text-violet-300',
    dot: 'bg-violet-600 dark:bg-violet-400'
  },
  Docs: {
    chip: 'bg-sky-600/12 text-sky-700 dark:bg-sky-400/15 dark:text-sky-300',
    dot: 'bg-sky-600 dark:bg-sky-400'
  },
  Bug: {
    chip: 'bg-rose-600/12 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300',
    dot: 'bg-rose-600 dark:bg-rose-400'
  },
  Feature: {
    chip: 'bg-green-600/12 text-green-700 dark:bg-green-400/15 dark:text-green-300',
    dot: 'bg-green-600 dark:bg-green-400'
  },
  Code: {
    chip: 'bg-indigo-600/12 text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300',
    dot: 'bg-indigo-600 dark:bg-indigo-400'
  },
  Infra: {
    chip: 'bg-orange-600/12 text-orange-700 dark:bg-orange-400/15 dark:text-orange-300',
    dot: 'bg-orange-600 dark:bg-orange-400'
  },
  QA: {
    chip: 'bg-fuchsia-600/12 text-fuchsia-700 dark:bg-fuchsia-400/15 dark:text-fuchsia-300',
    dot: 'bg-fuchsia-600 dark:bg-fuchsia-400'
  },
  Plan: {
    chip: 'bg-amber-600/12 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300',
    dot: 'bg-amber-600 dark:bg-amber-400'
  },
  Research: {
    chip: 'bg-teal-600/12 text-teal-700 dark:bg-teal-400/15 dark:text-teal-300',
    dot: 'bg-teal-600 dark:bg-teal-400'
  }
}

const AVATAR_BASE = 'https://cdn.shadcnstudio.com/ss-assets/avatar'

const PEOPLE: Record<Person, { name: string; src: string }> = {
  DR: { name: 'Dana Reyes', src: `${AVATAR_BASE}/avatar-73.png?width=36&format=auto` },
  LA: { name: 'Liam Archer', src: `${AVATAR_BASE}/avatar-78.png?width=36&format=auto` },
  OS: { name: 'Olivia Stone', src: `${AVATAR_BASE}/avatar-83.png?width=36&format=auto` },
  EB: { name: 'Ethan Brooks', src: `${AVATAR_BASE}/avatar-88.png?width=36&format=auto` },
  HR: { name: 'Hannah Rhodes', src: `${AVATAR_BASE}/avatar-93.png?width=36&format=auto` }
}

const TODO: Column = { name: 'To do', dot: 'bg-slate-400', taskIds: ['a', 'b', 'h', 'i'] }
const IN_PROGRESS: Column = { name: 'In progress', dot: 'bg-amber-500', taskIds: ['c', 'd', 'j'] }
const REVIEW: Column = { name: 'Review', dot: 'bg-violet-500', taskIds: ['e', 'k'] }
const DONE: Column = { name: 'Done', dot: 'bg-green-500', taskIds: ['f', 'g'] }

const NARROW_COLUMNS = [TODO, DONE]
const WIDE_COLUMNS = [TODO, IN_PROGRESS, REVIEW, DONE]

const INITIAL_FRAME: Frame = { step: 0, grabbed: false, cursor: false, away: true, instant: true, board: true }
const STATIC_FRAME: Frame = { ...INITIAL_FRAME, step: 2 }

const TIMELINE: [number, Partial<Frame>][] = [
  [0, INITIAL_FRAME],
  [100, { instant: false }],
  [300, { cursor: true, away: false }],
  [1300, { grabbed: true }],
  [1600, { step: 1 }],
  [4200, { step: 2 }],
  [5100, { grabbed: false }],
  [6400, { cursor: false, away: true }],
  [9300, { board: false }],
  [9500, { step: 0, instant: true }]
]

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
  const rows = clamp(2, 5, Math.floor((height - 40) / PITCH))
  const boardWidth = Math.max(0, Math.min(width - 4, wide ? WIDE_BOARD : NARROW_BOARD))
  const columnWidth = (boardWidth - GAP * (columns.length - 1)) / columns.length

  return {
    columns,
    rows,
    boardWidth,
    columnWidth,
    boardHeight: CARD_TOP + (rows - 1) * PITCH + CARD_HEIGHT + COLUMN_PADDING_Y,
    clipped: contentH > h + 1
  }
}

type BoardLayout = ReturnType<typeof useSlotSize>

const columnLeft = (index: number, columnWidth: number) => index * (columnWidth + GAP)

const TaskCard = ({
  task,
  width,
  lifted,
  showComments
}: {
  task: Task
  width: number
  lifted: boolean
  showComments: boolean
}) => {
  const tag = TAG_STYLES[task.tag]

  return (
    <div
      style={{ width, height: CARD_HEIGHT }}
      className={cn(
        'bg-card flex flex-col justify-between rounded-xl border px-3.5 py-3 shadow-xs transition-[box-shadow,border-color] duration-300',
        lifted && 'border-violet-500 shadow-lg ring-3 ring-violet-500/20 dark:border-violet-400 dark:ring-violet-400/25'
      )}
    >
      <span className='line-clamp-2 text-sm leading-snug font-medium'>{task.title}</span>
      <div className='flex items-center justify-between gap-1.5'>
        <span
          className={cn('flex min-w-0 items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium', tag.chip)}
        >
          <span className={cn('size-1.5 shrink-0 rounded-full', tag.dot)} />
          <span className='truncate'>{task.tag}</span>
        </span>
        <span className='text-muted-foreground flex shrink-0 items-center gap-1.5 text-[10.5px]'>
          {showComments && (
            <span className='flex items-center gap-1'>
              <IconPlaceholder
                lucide='MessageSquareIcon'
                tabler='IconMessage'
                hugeicons='MessageIcon'
                phosphor='ChatTextIcon'
                remixicon='RiMessage2Line'
                className='size-3'
              />
              {task.comments}
            </span>
          )}
          <Avatar className='size-4.5'>
            <AvatarImage src={PEOPLE[task.person].src} alt={PEOPLE[task.person].name} />
            <AvatarFallback className='text-[8px] font-semibold'>{task.person}</AvatarFallback>
          </Avatar>
        </span>
      </div>
    </div>
  )
}

const positionsFor = (layout: BoardLayout, step: Step) => {
  const lastColumn = layout.columns.length - 1
  const draggedColumn = [0, Math.min(1, lastColumn), lastColumn][step]
  const positions: Record<string, { column: number; index: number }> = {}
  const counts: number[] = []

  layout.columns.forEach((column, columnIndex) => {
    const base = column.taskIds.slice(0, layout.rows - 1)
    const ids = columnIndex === draggedColumn ? [DRAGGED_ID, ...base] : base

    counts.push(ids.length)
    ids.forEach((id, index) => {
      positions[id] = { column: columnIndex, index }
    })
  })

  return { positions, counts, draggedColumn }
}

const KanbanBoard = ({ layout, frame }: { layout: BoardLayout; frame: Frame }) => {
  const { columns, columnWidth, boardWidth, boardHeight } = layout
  const { positions, counts, draggedColumn } = positionsFor(layout, frame.step)
  const cardWidth = columnWidth - COLUMN_PADDING * 2
  const transition = { duration: frame.instant ? 0 : MOVE_SECONDS, ease: EASE }

  const cursorX = clamp(
    0,
    boardWidth - CURSOR_SIZE,
    columnLeft(draggedColumn, columnWidth) + COLUMN_PADDING + cardWidth * CURSOR_CARD_RATIO
  )

  const cursorY = CARD_TOP + 2

  return (
    <motion.div
      initial={false}
      animate={{ opacity: frame.board ? 1 : 0 }}
      transition={{ duration: frame.board ? BOARD_FADE_IN_SECONDS : BOARD_FADE_OUT_SECONDS, ease: 'linear' }}
      style={{ width: boardWidth, height: boardHeight }}
      className='relative'
    >
      {columns.map((column, index) => {
        const left = columnLeft(index, columnWidth)

        return (
          <div key={column.name}>
            <div
              style={{ left, width: columnWidth, top: CARD_TOP - COLUMN_PADDING_Y }}
              className='bg-secondary/55 absolute bottom-0 rounded-xl'
            />
            <div
              style={{ left: left + COLUMN_PADDING, width: cardWidth, height: HEADER_HEIGHT }}
              className='absolute top-0 flex items-center gap-1.5 overflow-hidden px-1 text-xs font-semibold whitespace-nowrap'
            >
              <span className={cn('size-2 shrink-0 rounded-full', column.dot)} />
              <span className='truncate'>{column.name}</span>
              <span className='bg-secondary text-muted-foreground rounded-full px-1.5 text-[11px] leading-4.5 font-medium tabular-nums'>
                {counts[index]}
              </span>
              {columnWidth >= PLUS_MIN_COLUMN && (
                <span className='text-muted-foreground ml-auto flex size-4.5 shrink-0 items-center justify-center rounded-md'>
                  <IconPlaceholder
                    lucide='PlusIcon'
                    tabler='IconPlus'
                    hugeicons='Add01Icon'
                    phosphor='PlusIcon'
                    remixicon='RiAddLine'
                    className='size-3'
                  />
                </span>
              )}
            </div>
          </div>
        )
      })}
      {Object.entries(positions).map(([id, { column, index }]) => (
        <motion.div
          key={`${id}-${Math.round(columnWidth)}-${layout.rows}`}
          initial={false}
          animate={{
            x: columnLeft(column, columnWidth) + COLUMN_PADDING,
            y: CARD_TOP + index * PITCH
          }}
          transition={transition}
          className={cn('absolute top-0 left-0', id === DRAGGED_ID && frame.grabbed && 'z-10')}
        >
          <TaskCard
            task={TASKS[id]}
            width={cardWidth}
            lifted={id === DRAGGED_ID && frame.grabbed}
            showComments={cardWidth >= COMMENTS_MIN_CARD}
          />
        </motion.div>
      ))}
      <motion.div
        initial={false}
        animate={{
          x: cursorX + (frame.away ? CURSOR_AWAY_X : 0),
          y: cursorY + (frame.away ? CURSOR_AWAY_Y : 0),
          opacity: frame.cursor ? 1 : 0
        }}
        transition={{ ...transition, opacity: { duration: frame.instant ? 0 : CURSOR_FADE_SECONDS } }}
        className='pointer-events-none absolute top-0 left-0 z-20'
      >
        {frame.grabbed ? (
          <IconPlaceholder
            lucide='HandGrabIcon'
            tabler='IconHandGrab'
            hugeicons='HandGrabIcon'
            phosphor='HandGrabbingIcon'
            remixicon='RiHand'
            className='fill-card stroke-foreground size-5.5'
            strokeWidth={1.7}
          />
        ) : (
          <IconPlaceholder
            lucide='HandIcon'
            tabler='IconHandStop'
            hugeicons='HandGrabIcon'
            phosphor='HandIcon'
            remixicon='RiHand'
            className='fill-card stroke-foreground size-5.5'
            strokeWidth={1.7}
          />
        )}
        <span className='absolute top-6.5 left-2.5 rounded-md bg-violet-600 px-1.5 py-0.5 text-[10px] leading-3 font-semibold whitespace-nowrap text-white'>
          Divya
        </span>
      </motion.div>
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
  const reducedMotion = useReducedMotion()
  const timelineFrame = useBoardFrame(inView && !reducedMotion)
  const frame = reducedMotion ? STATIC_FRAME : timelineFrame

  const illustrationSlot = (
    <div
      ref={slotRef}
      aria-hidden='true'
      className='relative flex min-h-0 flex-1 items-center justify-center overflow-hidden'
    >
      <div ref={contentRef} className='my-auto flex w-full justify-center'>
        <KanbanBoard layout={layout} frame={frame} />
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
