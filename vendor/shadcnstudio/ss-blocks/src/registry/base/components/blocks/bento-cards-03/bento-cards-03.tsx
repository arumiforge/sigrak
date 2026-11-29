'use client'

import {
  Fragment,
  createRef,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject
} from 'react'

import { motion } from 'motion/react'

import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import {
  BeamConnection,
  ConnectionBeam,
  type BeamPathBuilder
} from '@/components/shadcn-studio/illustrations/beam-illustrations/beam-connection'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { cn } from '@/lib/utils'

const CYCLE_SECONDS = 9
const BEAM_SPEED = 120
const BEAM_SIZE = 28
const DEFAULT_TRAVEL_RATIO = 0.25
const TYPE_SECONDS = 1.6
const THINK_SECONDS = 0.9
const RESET_SECONDS = 0.6

type Tier = 'xs' | 'sm' | 'md' | 'lg'

// Slot heights where each layout fits
const SM_HEIGHT = 316
const MD_HEIGHT = 372
const LG_HEIGHT = 480

const useSlotSize = (ref: RefObject<HTMLElement | null>) => {
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [clipped, setClipped] = useState(false)

  // Real measurement: is the content taller than the slot? Independent of font size, padding or card height.
  const measureClipped = useCallback(() => {
    const el = ref.current

    if (!el) return

    const next = el.scrollHeight - el.clientHeight > 1

    setClipped(prev => (prev === next ? prev : next))
  }, [ref])

  useEffect(() => {
    const el = ref.current

    if (!el) return

    const observer = new ResizeObserver(([entry]) => {
      const next = { w: Math.round(entry.contentRect.width), h: Math.round(entry.contentRect.height) }

      setSize(prev => (prev.w === next.w && prev.h === next.h ? prev : next))
      measureClipped()
    })

    observer.observe(el)

    return () => observer.disconnect()
  }, [ref, measureClipped])

  // Re-check after every render, since a tier change swaps the content
  useEffect(() => {
    measureClipped()
  })

  const tier: Tier = size.h >= LG_HEIGHT ? 'lg' : size.h >= MD_HEIGHT ? 'md' : size.h >= SM_HEIGHT ? 'sm' : 'xs'
  const showLeft = size.w >= 560
  const showRight = size.w >= 860

  return { tier, showLeft, showRight, clipped }
}

const searches = [
  {
    query: 'Summarize this week’s tasks',
    summary: 'Three tasks are due this week, and the sprint notes list two open blockers.',
    results: [
      { title: 'Sprint planning notes', meta: 'Document' },
      { title: 'Weekly task checklist', meta: 'Tasks' },
      { title: 'Team standup notes', meta: 'Notes' }
    ]
  },
  {
    query: 'What changed in the roadmap?',
    summary: 'The roadmap moved the launch to Q4 and added two review actions.',
    results: [
      { title: 'Q4 roadmap draft', meta: 'Document' },
      { title: 'Roadmap review actions', meta: 'Tasks' },
      { title: 'Planning offsite notes', meta: 'Notes' }
    ]
  },
  {
    query: 'Find launch checklist items',
    summary: 'Eight checklist items remain, and two are blocked on design review.',
    results: [
      { title: 'Launch plan overview', meta: 'Document' },
      { title: 'Pre-launch checklist', meta: 'Tasks' },
      { title: 'Launch day notes', meta: 'Notes' }
    ]
  }
]

const sourceIcons: Record<string, { icon: (className: string) => ReactNode; tile: string; soft: string }> = {
  document: {
    tile: 'text-indigo-600 dark:text-indigo-400',
    soft: 'bg-indigo-600/15 text-indigo-600 dark:bg-indigo-400/15 dark:text-indigo-400',
    icon: className => (
      <IconPlaceholder
        lucide='FileTextIcon'
        tabler='IconFileText'
        hugeicons='File02Icon'
        phosphor='FileTextIcon'
        remixicon='RiFileTextLine'
        className={className}
      />
    )
  },
  task: {
    tile: 'text-emerald-600 dark:text-emerald-400',
    soft: 'bg-emerald-600/15 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-400',
    icon: className => (
      <IconPlaceholder
        lucide='SquareCheckBigIcon'
        tabler='IconCheckbox'
        hugeicons='CheckmarkSquare04Icon'
        phosphor='CheckSquareIcon'
        remixicon='RiCheckboxLine'
        className={className}
      />
    )
  },
  notes: {
    tile: 'text-amber-600 dark:text-amber-400',
    soft: 'bg-amber-600/15 text-amber-600 dark:bg-amber-400/15 dark:text-amber-400',
    icon: className => (
      <IconPlaceholder
        lucide='StickyNoteIcon'
        tabler='IconNote'
        hugeicons='StickyNote01Icon'
        phosphor='NoteIcon'
        remixicon='RiStickyNoteLine'
        className={className}
      />
    )
  },
  events: {
    tile: 'text-rose-600 dark:text-rose-400',
    soft: 'bg-rose-600/15 text-rose-600 dark:bg-rose-400/15 dark:text-rose-400',
    icon: className => (
      <IconPlaceholder
        lucide='CalendarIcon'
        tabler='IconCalendar'
        hugeicons='Calendar03Icon'
        phosphor='CalendarBlankIcon'
        remixicon='RiCalendarLine'
        className={className}
      />
    )
  }
}

const SOURCES = [
  { key: 'document', color: '#6366f1', dot: 'bg-indigo-500' },
  { key: 'task', color: '#10b981', dot: 'bg-emerald-500' },
  { key: 'notes', color: '#f59e0b', dot: 'bg-amber-500' },
  { key: 'events', color: '#f43f5e', dot: 'bg-rose-500' }
]

const metaToSource: Record<string, string> = { Document: 'document', Tasks: 'task', Notes: 'notes' }

const SOURCE_COUNT: Record<Tier, number> = { xs: 2, sm: 2, md: 3, lg: 4 }
const RESULT_COUNT: Record<Tier, number> = { xs: 1, sm: 2, md: 3, lg: 3 }

const FILTERS = ['All', 'Docs', 'Tasks', 'Notes', 'Events']

const track = (points: [number, Record<string, number | string>][]) => {
  const keys = Object.keys(points[0][1])

  return {
    initial: Object.fromEntries(keys.map(key => [key, points[0][1][key]])),
    animate: Object.fromEntries(keys.map(key => [key, points.map(([, values]) => values[key])])),
    transition: {
      duration: CYCLE_SECONDS,
      times: points.map(([time]) => time / CYCLE_SECONDS),
      ease: 'linear' as const
    }
  }
}

const CORNER_RADIUS = 12
const JOIN_OFFSET = 28

const buildPath: BeamPathBuilder = (start, end) => {
  const joinY = end.y - JOIN_OFFSET
  const direction = Math.sign(end.x - start.x) || 1
  const radius = Math.max(0, Math.min(CORNER_RADIUS, Math.abs(end.x - start.x), joinY - start.y))

  return [
    `M ${start.x},${start.y}`,
    `V ${joinY - radius}`,
    `Q ${start.x},${joinY} ${start.x + direction * radius},${joinY}`,
    `H ${end.x - direction * radius}`,
    `Q ${end.x},${joinY} ${end.x},${joinY + radius}`,
    `V ${end.y}`
  ].join(' ')
}

// Left panel on wide cards
const IndexedPanel = () => (
  <div className='bg-background absolute top-1/2 left-0 flex w-[188px] -translate-y-1/2 flex-col rounded-xl border p-3.5 shadow-xs'>
    <div className='flex items-center gap-1.5 border-b pb-2.5 text-xs font-semibold'>
      <span className='size-2 rounded-full bg-emerald-500' />
      Indexed sources
    </div>
    {[
      ['Documents', '128'],
      ['Tasks', '54'],
      ['Notes', '31'],
      ['Events', '17']
    ].map(([label, count]) => (
      <div key={label} className='text-muted-foreground mt-2 flex items-center justify-between text-xs'>
        <span className='text-foreground font-medium'>{label}</span>
        <span>{count}</span>
      </div>
    ))}
  </div>
)

// Right panel on very wide cards
const RecentPanel = () => (
  <div className='bg-background absolute top-1/2 right-0 flex w-[176px] -translate-y-1/2 flex-col rounded-xl border p-3.5 shadow-xs'>
    <div className='flex items-center gap-1.5 border-b pb-2.5 text-xs font-semibold'>
      <span className='size-2 rounded-full bg-emerald-500' />
      Recent searches
    </div>
    {searches.map(({ query }, index) => (
      <div key={query} className='text-muted-foreground mt-2 flex items-center justify-between gap-2 text-xs'>
        <span className='text-foreground truncate font-medium'>{query}</span>
        <span className='shrink-0'>{['2m', '1h', '1d'][index]}</span>
      </div>
    ))}
  </div>
)

const SearchMergeIllustration = ({
  tier,
  showLeft,
  showRight
}: {
  tier: Tier
  showLeft: boolean
  showRight: boolean
}) => {
  const dotRefs = useMemo(() => SOURCES.map(() => createRef<HTMLSpanElement>()), [])
  const searchDotRef = useRef<HTMLSpanElement>(null)

  const [cycle, setCycle] = useState(0)
  const cycleRef = useRef(0)
  const [pathLengths, setPathLengths] = useState<Record<string, number>>({})

  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '')

  const measure =
    (key: string) =>
    ({ pathLength }: { pathLength: number }) =>
      setPathLengths(prev => (Math.abs((prev[key] ?? 0) - pathLength) < 0.5 ? prev : { ...prev, [key]: pathLength }))

  const sourceCount = SOURCE_COUNT[tier]
  const rowCount = RESULT_COUNT[tier]
  const hasSummary = tier === 'lg'
  const compact = tier === 'xs'

  const beams = SOURCES.slice(0, sourceCount).map(({ key, color }, index) => ({ key, from: dotRefs[index], color }))

  // Every beam must leave together and land on the search field together, whatever its length.
  // The longest path sets the travel time (at BEAM_SPEED). Shorter paths get a slower speed so they take as long.
  const longest = Math.max(0, ...beams.map(({ key }) => pathLengths[key] ?? 0))
  const travel = longest > 0 ? longest / BEAM_SPEED : DEFAULT_TRAVEL_RATIO * CYCLE_SECONDS
  const travelPercent = (travel / CYCLE_SECONDS) * 100
  const arrive = travel

  // Beams are CSS loops that start when they mount. If one mounts later (a bigger card adds a source) or its
  // timing changes, it would run out of step with the others and with the typing. So whenever the set of beams or
  // their timing changes, every beam is remounted below with the same key, and this clock restarts with them.
  const syncKey = `${sourceCount}-${travel.toFixed(1)}`

  useEffect(() => {
    const base = cycleRef.current
    const startedAt = performance.now()
    let timer: ReturnType<typeof setTimeout>

    const tick = () => {
      const current = Math.floor((performance.now() - startedAt) / (CYCLE_SECONDS * 1000))

      cycleRef.current = base + current
      setCycle(base + current)
      timer = setTimeout(tick, startedAt + (current + 1) * CYCLE_SECONDS * 1000 - performance.now())
    }

    timer = setTimeout(tick, CYCLE_SECONDS * 1000)

    return () => clearTimeout(timer)
  }, [syncKey])
  const typeStart = arrive + 0.2
  const thinkStart = typeStart + TYPE_SECONDS + 0.15
  const resultStart = thinkStart + THINK_SECONDS
  const resetStart = CYCLE_SECONDS - RESET_SECONDS

  const runKey = `${cycle}-${arrive.toFixed(2)}-${syncKey}`

  const { query, summary, results } = searches[cycle % searches.length]
  const step = TYPE_SECONDS / Array.from(query).length

  const fadeStyles = beams
    .map(({ key }) => {
      const fadeIn = Math.min(travelPercent * 0.06, 6)
      const fadeOut = travelPercent * 0.97

      return `@keyframes ${id}-${key}{0%{opacity:0}${fadeIn.toFixed(3)}%{opacity:1}${(fadeOut * 0.85).toFixed(3)}%{opacity:1}${fadeOut.toFixed(3)}%{opacity:0}100%{opacity:0}}.${id}-${key}>g{opacity:0;animation:${id}-${key} ${CYCLE_SECONDS}s linear infinite}`
    })
    .join('')

  const idleTrack = track([
    [0, { opacity: 1 }],
    [typeStart, { opacity: 1 }],
    [typeStart + 0.3, { opacity: 0.5 }],
    [resultStart, { opacity: 0 }],
    [resetStart, { opacity: 0 }],
    [CYCLE_SECONDS, { opacity: 1 }]
  ])

  const appearTrack = (start: number) =>
    track([
      [0, { opacity: 0, y: 6 }],
      [start, { opacity: 0, y: 6 }],
      [start + 0.4, { opacity: 1, y: 0 }],
      [resetStart, { opacity: 1, y: 0 }],
      [CYCLE_SECONDS - 0.1, { opacity: 0, y: 0 }],
      [CYCLE_SECONDS, { opacity: 0, y: 6 }]
    ])

  return (
    <div className={cn('my-auto flex w-full', showLeft && 'pl-[204px]', showRight && 'pr-[192px]')}>
      <BeamConnection className='z-1 mx-auto w-full max-w-md px-4'>
        {({ containerRef, active, visible }) => (
          <>
            <style>{fadeStyles}</style>
            <div
              className={cn('grid', compact ? 'pb-12' : 'pb-17')}
              style={{ gridTemplateColumns: `repeat(${sourceCount}, minmax(0, 1fr))` }}
            >
              {SOURCES.slice(0, sourceCount).map(({ key, dot }, index) => (
                <div key={key} className='flex flex-col items-center gap-2'>
                  <div
                    className={cn(
                      'bg-card flex items-center justify-center border',
                      compact ? 'size-12 rounded-xl' : 'size-14 rounded-2xl'
                    )}
                  >
                    {sourceIcons[key].icon(cn('size-6', sourceIcons[key].tile))}
                  </div>
                  <span ref={dotRefs[index]} className={cn('size-1.5 rounded-full', dot)} />
                </div>
              ))}
            </div>

            <div className='bg-card/50 relative rounded-2xl border p-2'>
              <span
                ref={searchDotRef}
                className='absolute top-0 left-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky-500'
              >
                <motion.span
                  key={`ping-${runKey}`}
                  {...track([
                    [0, { opacity: 0, scale: 1 }],
                    [arrive, { opacity: 0, scale: 1 }],
                    [arrive + 0.05, { opacity: 0.6, scale: 1 }],
                    [arrive + 0.7, { opacity: 0, scale: 5 }],
                    [CYCLE_SECONDS, { opacity: 0, scale: 5 }]
                  ])}
                  className='absolute inset-0 rounded-full bg-sky-500'
                />
              </span>

              <motion.div
                key={`field-${runKey}`}
                {...track([
                  [0, { boxShadow: '0 0 0 0px rgb(14 165 233 / 0)' }],
                  [arrive, { boxShadow: '0 0 0 0px rgb(14 165 233 / 0)' }],
                  [arrive + 0.3, { boxShadow: '0 0 0 3px rgb(14 165 233 / 0.18)' }],
                  [resultStart, { boxShadow: '0 0 0 3px rgb(14 165 233 / 0.18)' }],
                  [resultStart + 0.4, { boxShadow: '0 0 0 0px rgb(14 165 233 / 0)' }],
                  [CYCLE_SECONDS, { boxShadow: '0 0 0 0px rgb(14 165 233 / 0)' }]
                ])}
                className='bg-background flex items-center gap-2.5 rounded-xl border px-3 py-2.5'
              >
                <IconPlaceholder
                  lucide='SearchIcon'
                  tabler='IconSearch'
                  hugeicons='SearchIcon'
                  phosphor='MagnifyingGlassIcon'
                  remixicon='RiSearchLine'
                  className='text-muted-foreground size-4 shrink-0'
                />
                <span className='grid min-w-0 flex-1 text-sm'>
                  <motion.span
                    key={`placeholder-${runKey}`}
                    {...track([
                      [0, { opacity: 1 }],
                      [typeStart - 0.2, { opacity: 1 }],
                      [typeStart - 0.05, { opacity: 0 }],
                      [resetStart, { opacity: 0 }],
                      [CYCLE_SECONDS, { opacity: 1 }]
                    ])}
                    className='text-muted-foreground col-start-1 row-start-1 truncate'
                  >
                    Ask or search...
                  </motion.span>
                  <motion.span
                    key={`query-${runKey}`}
                    {...track([
                      [0, { opacity: 1 }],
                      [resetStart, { opacity: 1 }],
                      [CYCLE_SECONDS - 0.1, { opacity: 0 }],
                      [CYCLE_SECONDS, { opacity: 0 }]
                    ])}
                    className='col-start-1 row-start-1 flex items-center truncate'
                  >
                    <span className='sr-only'>{query}</span>
                    <span aria-hidden='true' className='whitespace-pre'>
                      {Array.from(query).map((letter, index, letters) => {
                        const typedAt = typeStart + index * step
                        const caretEnd = index < letters.length - 1 ? typeStart + (index + 1) * step : resultStart + 0.2

                        return (
                          <Fragment key={index}>
                            <motion.span
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              transition={{ delay: typedAt, duration: 0.08 }}
                            >
                              {letter}
                            </motion.span>
                            <motion.span
                              key={`caret-${runKey}-${index}`}
                              {...track([
                                [0, { opacity: 0 }],
                                [typedAt, { opacity: 0 }],
                                [typedAt + 0.01, { opacity: 1 }],
                                [caretEnd, { opacity: 1 }],
                                [caretEnd + 0.01, { opacity: 0 }],
                                [CYCLE_SECONDS, { opacity: 0 }]
                              ])}
                              className='relative inline-block h-4 w-0 align-middle'
                            >
                              <span className='absolute top-0 left-0.5 h-4 w-px bg-sky-500' />
                            </motion.span>
                          </Fragment>
                        )
                      })}
                    </span>
                  </motion.span>
                </span>
                <span className='text-muted-foreground grid shrink-0'>
                  <motion.span
                    key={`sparkle-${runKey}`}
                    {...track([
                      [0, { opacity: 1 }],
                      [thinkStart - 0.15, { opacity: 1 }],
                      [thinkStart, { opacity: 0 }],
                      [resultStart, { opacity: 0 }],
                      [resultStart + 0.2, { opacity: 1 }],
                      [CYCLE_SECONDS, { opacity: 1 }]
                    ])}
                    className='col-start-1 row-start-1 flex'
                  >
                    <IconPlaceholder
                      lucide='SparklesIcon'
                      tabler='IconSparkles'
                      hugeicons='SparklesIcon'
                      phosphor='SparkleIcon'
                      remixicon='RiSparkling2Line'
                      className='size-4'
                    />
                  </motion.span>
                  <motion.span
                    key={`loader-${runKey}`}
                    {...track([
                      [0, { opacity: 0 }],
                      [thinkStart - 0.15, { opacity: 0 }],
                      [thinkStart, { opacity: 1 }],
                      [resultStart, { opacity: 1 }],
                      [resultStart + 0.2, { opacity: 0 }],
                      [CYCLE_SECONDS, { opacity: 0 }]
                    ])}
                    className='col-start-1 row-start-1 flex'
                  >
                    <IconPlaceholder
                      lucide='LoaderIcon'
                      tabler='IconLoader'
                      hugeicons='Loading03Icon'
                      phosphor='SpinnerIcon'
                      remixicon='RiLoader2Line'
                      className='size-4 animate-spin'
                    />
                  </motion.span>
                </span>
              </motion.div>

              {tier === 'lg' && (
                <div className='mt-2 flex gap-1.5 overflow-hidden'>
                  {FILTERS.map((filter, index) => (
                    <span
                      key={filter}
                      className={cn(
                        'shrink-0 rounded-full border px-2.5 py-0.5 text-xs',
                        index === 0 ? 'bg-foreground text-background border-foreground' : 'text-muted-foreground'
                      )}
                    >
                      {filter}
                    </span>
                  ))}
                </div>
              )}

              {hasSummary && (
                <div className='relative mt-2 h-13.5'>
                  <motion.div
                    key={`summary-idle-${runKey}`}
                    {...idleTrack}
                    className='absolute inset-0 flex flex-col justify-center gap-1.5 px-2.5'
                  >
                    <span className='bg-muted h-2 w-[90%] rounded-full' />
                    <span className='bg-muted h-2 w-[60%] rounded-full' />
                  </motion.div>
                  <motion.div
                    key={`summary-${runKey}`}
                    {...appearTrack(resultStart)}
                    className='bg-background absolute inset-0 flex gap-2 rounded-lg border px-2.5 py-2 text-xs leading-snug'
                  >
                    <IconPlaceholder
                      lucide='SparklesIcon'
                      tabler='IconSparkles'
                      hugeicons='SparklesIcon'
                      phosphor='SparkleIcon'
                      remixicon='RiSparkling2Line'
                      className='mt-0.5 size-3.5 shrink-0 text-sky-500'
                    />
                    <span>{summary}</span>
                  </motion.div>
                </div>
              )}

              <div className='relative mt-2' style={{ height: rowCount * 40 + (rowCount - 1) * 8 }}>
                <motion.div key={`idle-${runKey}`} {...idleTrack} className='absolute inset-0 flex flex-col gap-2'>
                  {Array.from({ length: rowCount }, (_, row) => (
                    <div key={row} className='flex h-10 items-center gap-2.5 rounded-lg px-2'>
                      <span className='bg-muted size-7 shrink-0 rounded-md' />
                      <span className='flex flex-1 flex-col gap-1.5'>
                        <span className='bg-muted h-2 w-2/3 rounded-full' />
                        <span className='bg-muted/60 h-1.5 w-1/3 rounded-full' />
                      </span>
                    </div>
                  ))}
                </motion.div>

                <div className='absolute inset-0 flex flex-col gap-2'>
                  {results.slice(0, rowCount).map(({ title, meta }, row) => {
                    const start = resultStart + row * 0.18 + (hasSummary ? 0.2 : 0)
                    const source = sourceIcons[metaToSource[meta]]

                    return (
                      <motion.div
                        key={`${runKey}-${row}`}
                        {...appearTrack(start)}
                        className='bg-background flex h-10 items-center gap-2.5 rounded-lg border px-2'
                      >
                        <span
                          className={cn('flex size-7 shrink-0 items-center justify-center rounded-md', source.soft)}
                        >
                          {source.icon('size-3.5')}
                        </span>
                        <span className='flex min-w-0 flex-col'>
                          <span className='truncate text-xs leading-4 font-medium'>{title}</span>
                          <span className='text-muted-foreground text-xs leading-4'>{meta}</span>
                        </span>
                      </motion.div>
                    )
                  })}
                </div>
              </div>

              <p className='text-muted-foreground px-1 pt-2 text-right text-xs'>Powered by AI</p>
            </div>

            {beams.map(({ key, from, color }) => (
              <ConnectionBeam
                key={`${key}-${syncKey}`}
                containerRef={containerRef}
                fromRef={from}
                toRef={searchDotRef}
                className={`text-foreground -z-1 ${id}-${key}`}
                pathBuilder={buildPath}
                pathOpacity={0.15}
                beamType='dash'
                beamColor={color}
                beamSize={BEAM_SIZE}
                seamless
                duration={CYCLE_SECONDS}
                restartKey={syncKey}
                speed={pathLengths[key] ? pathLengths[key] / travel : BEAM_SPEED}
                active={active}
                visible={visible}
                onMeasure={measure(key)}
              />
            ))}
          </>
        )}
      </BeamConnection>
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
  const { tier, showLeft, showRight, clipped } = useSlotSize(slotRef)

  const illustrationSlot = (
    <div ref={slotRef} aria-hidden='true' className='relative flex min-h-0 flex-1 overflow-hidden'>
      {showLeft && <IndexedPanel />}
      <SearchMergeIllustration tier={tier} showLeft={showLeft} showRight={showRight} />
      {showRight && <RecentPanel />}
      {/* Shows only when the content is actually taller than the slot, at any font size or card height */}
      <div
        className={cn(
          'from-card pointer-events-none absolute inset-x-0 bottom-0 z-10 h-20 bg-linear-to-t to-transparent transition-opacity duration-200',
          clipped ? 'opacity-100' : 'opacity-0'
        )}
      />
    </div>
  )

  return (
    <Card className={cn('size-full min-h-0 overflow-hidden', className)}>
      <CardContent className='flex h-full min-h-0 flex-col gap-6'>
        {illustrationPosition === 'top' && illustrationSlot}
        <div className='flex shrink-0 flex-col gap-1.5'>
          <CardTitle className='text-lg font-semibold'>{title}</CardTitle>
          <CardDescription className='text-sm'>{description}</CardDescription>
        </div>
        {illustrationPosition === 'bottom' && illustrationSlot}
      </CardContent>
    </Card>
  )
}

export default BentoCard
