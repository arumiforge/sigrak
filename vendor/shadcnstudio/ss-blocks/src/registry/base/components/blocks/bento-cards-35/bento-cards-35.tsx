'use client'

// React Imports
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

// Third-party Imports
import { AnimatePresence, motion } from 'motion/react'

// Component Imports
import {
  BeamConnection,
  ConnectionBeam
} from '@/components/shadcn-studio/illustrations/beam-illustrations/beam-connection'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

// SVG Imports
import Figma from '@/assets/svg/figma'

// Util Imports
import { cn } from '@/lib/utils'

export type IllustrationMode = 'horizontal' | 'vertical' | 'compact'

const RELAY_DURATION = 3
const RELAY_SPEED = 150

const stacks = [
  {
    title: 'Frontend',
    subtitle: 'React • Next.js',
    beamColor: '#6366f1',
    iconClassName: 'bg-indigo-600/20 text-indigo-600 dark:bg-indigo-400/20 dark:text-indigo-400',
    icon: (
      <IconPlaceholder
        lucide='LayoutTemplateIcon'
        tabler='IconLayout'
        hugeicons='LayoutIcon'
        phosphor='LayoutIcon'
        remixicon='RiLayoutLine'
        className='size-3.5'
      />
    )
  },
  {
    title: 'Backend',
    subtitle: 'Node • Python',
    beamColor: '#10b981',
    iconClassName: 'bg-emerald-600/20 text-emerald-600 dark:bg-emerald-400/20 dark:text-emerald-400',
    icon: (
      <IconPlaceholder
        lucide='ServerIcon'
        tabler='IconServer'
        hugeicons='ServerStack01Icon'
        phosphor='HardDrivesIcon'
        remixicon='RiServerLine'
        className='size-3.5'
      />
    )
  }
]

type NodeCardProps = { title: string; subtitle: string; iconClassName: string; icon: ReactNode }

const NodeCard = ({ title, subtitle, iconClassName, icon }: NodeCardProps) => (
  <div className='bg-background flex h-13 w-full items-center gap-2 rounded-xl border p-2'>
    <span className={cn('flex size-8 shrink-0 items-center justify-center rounded-lg', iconClassName)}>{icon}</span>
    <span className='flex min-w-0 flex-col'>
      <span className='truncate text-xs font-semibold'>{title}</span>
      <span className='text-muted-foreground truncate text-xs'>{subtitle}</span>
    </span>
  </div>
)

const BlurText = ({ text, className }: { text: string; className?: string }) => (
  <span className={cn('inline-flex', className)}>
    {text.split('').map((letter, index) => (
      <motion.span
        key={index}
        initial={{ opacity: 0, filter: 'blur(8px)' }}
        animate={{ opacity: 1, filter: 'blur(0px)' }}
        transition={{ delay: index * 0.03, duration: 0.3 }}
        className='whitespace-pre'
      >
        {letter}
      </motion.span>
    ))}
  </span>
)

const FlipNode = ({ stack }: { stack: (typeof stacks)[number] }) => (
  <div className='bg-background flex h-13 w-full items-center gap-2 overflow-hidden rounded-xl border p-2'>
    <AnimatePresence mode='wait' initial={false}>
      <motion.span
        key={stack.title}
        initial={{ opacity: 0, y: 12, filter: 'blur(6px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        exit={{ opacity: 0, y: -12, filter: 'blur(6px)' }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className={cn('flex size-8 shrink-0 items-center justify-center rounded-lg', stack.iconClassName)}
      >
        {stack.icon}
      </motion.span>
    </AnimatePresence>
    <AnimatePresence mode='wait' initial={false}>
      <motion.span
        key={stack.title}
        exit={{ opacity: 0, y: -12, filter: 'blur(6px)' }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className='flex min-w-0 flex-col'
      >
        <BlurText text={stack.title} className='text-xs font-semibold' />
        <BlurText text={stack.subtitle} className='text-muted-foreground text-xs' />
      </motion.span>
    </AnimatePresence>
  </div>
)

type OutputNodeProps = { label: string; iconClassName: string; icon: ReactNode; mode?: IllustrationMode }

const OutputNode = ({ label, iconClassName, icon, mode }: OutputNodeProps) => (
  <div
    className={cn(
      'bg-background flex items-center border p-1.5',
      !mode && 'flex-col gap-1 rounded-2xl sm:flex-row sm:gap-2 sm:rounded-full sm:pr-3',
      mode === 'vertical' && 'flex-col gap-1 rounded-2xl px-0.5',
      mode === 'horizontal' && 'gap-2 rounded-full pr-3',
      mode === 'compact' && 'gap-2 rounded-full pr-2.5'
    )}
  >
    <span className={cn('flex size-6 shrink-0 items-center justify-center rounded-full', iconClassName)}>{icon}</span>
    <span className={cn('text-xs font-medium', mode === 'vertical' && 'text-[10px]')}>{label}</span>
  </div>
)

const BeamIllustrations40 = ({ mode }: { mode?: IllustrationMode }) => {
  // Vars
  const designRef = useRef<HTMLSpanElement>(null)
  const stackRef = useRef<HTMLSpanElement>(null)
  const claudeRef = useRef<HTMLSpanElement>(null)
  const deployRef = useRef<HTMLSpanElement>(null)
  const databaseRef = useRef<HTMLSpanElement>(null)
  const apiRef = useRef<HTMLSpanElement>(null)
  const docsRef = useRef<HTMLSpanElement>(null)

  // States
  const [stackIndex, setStackIndex] = useState(0)
  const [isVertical, setIsVertical] = useState(false)
  const [designTravelRatio, setDesignTravelRatio] = useState(0.3)
  const [stackTravelRatio, setStackTravelRatio] = useState(0.3)

  const handleDesignMeasure = useCallback(
    ({ travelRatio }: { pathLength: number; duration: number; travelRatio: number }) =>
      setDesignTravelRatio(travelRatio),
    []
  )

  const handleStackMeasure = useCallback(
    ({ travelRatio }: { pathLength: number; duration: number; travelRatio: number }) =>
      setStackTravelRatio(travelRatio),
    []
  )

  useEffect(() => {
    const interval = setInterval(() => setStackIndex(prev => (prev + 1) % stacks.length), RELAY_DURATION * 1000)

    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const query = window.matchMedia('(max-width: 639px)')
    const update = () => setIsVertical(query.matches)

    update()
    query.addEventListener('change', update)

    return () => query.removeEventListener('change', update)
  }, [])

  // ADDED: a `mode` from the bento card wins over the viewport query
  const vertical = mode ? mode === 'vertical' : isVertical
  const compact = mode === 'compact'

  const outputCurves: [number, number][] = vertical
    ? [
        [-100, 100],
        [-100, 100],
        [-100, 100],
        [-100, 100]
      ]
    : [
        [-46, 46],
        [-16, 16],
        [16, -16],
        [46, -46]
      ]

  const outputBendAt = vertical ? 0 : 0.5

  const stack = stacks[stackIndex]
  const stackDelay = designTravelRatio * RELAY_DURATION
  const outputDelay = compact ? 0 : (designTravelRatio + stackTravelRatio) * RELAY_DURATION

  const beamProps = {
    className: 'text-primary -z-1',
    beamType: 'dash',
    beamSize: 22,
    duration: RELAY_DURATION,
    speed: RELAY_SPEED
  } as const

  return (
    <BeamConnection
      className={cn(
        'z-1 flex w-full max-w-190 items-center justify-between',
        !mode && 'flex-col gap-10 sm:flex-row sm:gap-6',
        mode === 'vertical' && 'flex-col gap-10',
        mode === 'horizontal' && 'flex-row gap-6',
        compact && 'mx-auto max-w-70 flex-row gap-6'
      )}
    >
      {({ containerRef, active }) => (
        <>
          {!compact && (
            <>
              <span ref={designRef} className='w-28 shrink-0'>
                <NodeCard
                  title='Design'
                  subtitle='Figma'
                  iconClassName='bg-muted'
                  icon={<Figma className='size-4' aria-hidden />}
                />
              </span>

              <span ref={stackRef} className='w-38 shrink-0'>
                <FlipNode stack={stack} />
              </span>
            </>
          )}

          <span ref={claudeRef} className='shrink-0'>
            <div
              className={cn(
                'bg-card ring-primary/10 flex items-center justify-center rounded-full border',
                compact ? 'size-11' : 'size-14'
              )}
            >
              <img
                src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/claude-icon.png?width=112&format=auto'
                alt='Claude'
                loading='lazy'
                className={compact ? 'size-7' : 'size-9'}
              />
            </div>
          </span>

          <div
            className={cn(
              !mode && 'mt-8 grid grid-cols-4 gap-2 sm:mt-0 sm:flex sm:flex-col sm:gap-3',
              mode === 'vertical' && 'mt-8 grid w-full grid-cols-4 gap-2',
              mode === 'horizontal' && 'flex flex-col gap-3',
              compact && 'flex flex-col gap-2'
            )}
          >
            <span ref={deployRef} className='shrink-0'>
              <OutputNode
                label='Deploy'
                mode={mode}
                iconClassName='bg-sky-600/20 text-sky-600 dark:bg-sky-400/20 dark:text-sky-400'
                icon={
                  <IconPlaceholder
                    lucide='RocketIcon'
                    tabler='IconRocket'
                    hugeicons='RocketIcon'
                    phosphor='RocketLaunchIcon'
                    remixicon='RiRocketLine'
                    className='size-3.5'
                  />
                }
              />
            </span>
            <span ref={databaseRef} className='shrink-0'>
              <OutputNode
                label='Database'
                mode={mode}
                iconClassName='bg-purple-600/20 text-purple-600 dark:bg-purple-400/20 dark:text-purple-400'
                icon={
                  <IconPlaceholder
                    lucide='DatabaseIcon'
                    tabler='IconDatabase'
                    hugeicons='DatabaseIcon'
                    phosphor='DatabaseIcon'
                    remixicon='RiDatabase2Line'
                    className='size-3.5'
                  />
                }
              />
            </span>
            <span ref={apiRef} className='shrink-0'>
              <OutputNode
                label='API'
                mode={mode}
                iconClassName='bg-emerald-600/20 text-emerald-600 dark:bg-emerald-400/20 dark:text-emerald-400'
                icon={
                  <IconPlaceholder
                    lucide='PlugIcon'
                    tabler='IconPlug'
                    hugeicons='Plug01Icon'
                    phosphor='PlugIcon'
                    remixicon='RiPlug3Line'
                    className='size-3.5'
                  />
                }
              />
            </span>
            <span ref={docsRef} className='shrink-0'>
              <OutputNode
                label='Docs'
                mode={mode}
                iconClassName='bg-orange-600/20 text-orange-600 dark:bg-orange-400/20 dark:text-orange-400'
                icon={
                  <IconPlaceholder
                    lucide='FileTextIcon'
                    tabler='IconFileText'
                    hugeicons='File02Icon'
                    phosphor='FileTextIcon'
                    remixicon='RiFileTextLine'
                    className='size-3.5'
                  />
                }
              />
            </span>
          </div>

          {!compact && (
            <>
              <ConnectionBeam
                {...beamProps}
                containerRef={containerRef}
                fromRef={designRef}
                toRef={stackRef}
                beamColor={stack.beamColor}
                active={active}
                onMeasure={handleDesignMeasure}
              />
              <ConnectionBeam
                {...beamProps}
                containerRef={containerRef}
                fromRef={stackRef}
                toRef={claudeRef}
                beamColor={stack.beamColor}
                active={active}
                delay={stackDelay}
                onMeasure={handleStackMeasure}
              />
            </>
          )}
          <ConnectionBeam
            {...beamProps}
            containerRef={containerRef}
            fromRef={claudeRef}
            toRef={deployRef}
            beamColor='#38bdf8'
            active={active}
            bendAt={outputBendAt}
            curvature={outputCurves[0]}
            delay={outputDelay}
          />
          <ConnectionBeam
            {...beamProps}
            containerRef={containerRef}
            fromRef={claudeRef}
            toRef={databaseRef}
            beamColor='#c084fc'
            active={active}
            bendAt={outputBendAt}
            curvature={outputCurves[1]}
            delay={outputDelay}
          />
          <ConnectionBeam
            {...beamProps}
            containerRef={containerRef}
            fromRef={claudeRef}
            toRef={apiRef}
            beamColor='#34d399'
            active={active}
            bendAt={outputBendAt}
            curvature={outputCurves[2]}
            delay={outputDelay}
          />
          <ConnectionBeam
            {...beamProps}
            containerRef={containerRef}
            fromRef={claudeRef}
            toRef={docsRef}
            beamColor='#fb923c'
            active={active}
            bendAt={outputBendAt}
            curvature={outputCurves[3]}
            delay={outputDelay}
          />
        </>
      )}
    </BeamConnection>
  )
}

const CYCLE = 6
const STAGE = 1.5

const RunDetails = () => {
  const startRef = useRef(0)
  const [t, setT] = useState(0)

  useEffect(() => {
    startRef.current = performance.now()

    const id = setInterval(() => setT((performance.now() - startRef.current) / 1000), 100)

    return () => clearInterval(id)
  }, [])

  const phase = t % CYCLE
  const run = 158 + Math.floor(t / CYCLE)
  const stack = stacks[Math.floor(t / CYCLE) % stacks.length]
  const done = phase >= STAGE * 3

  const steps = [
    ['Design imported', 'Figma / Landing page'],
    [`${stack.title} built`, stack.subtitle],
    ['Shipped to 4 targets', 'Deploy · Database · API · Docs']
  ]

  return (
    <div className='mx-auto flex w-full max-w-190 shrink-0 flex-col gap-2.5'>
      <div className='text-muted-foreground flex items-center gap-2 text-xs'>
        <span className={cn('size-1.5 rounded-full', done ? 'bg-green-500' : 'bg-primary animate-pulse')} />
        {done ? `Run ${run} completed · ${STAGE * 3} s` : `Run ${run} running…`}
        <button
          type='button'
          tabIndex={-1}
          onClick={() => {
            startRef.current = performance.now()
            setT(0)
          }}
          className='hover:text-foreground ml-auto inline-flex cursor-pointer items-center gap-1.5'
        >
          <IconPlaceholder
            lucide='RotateCcwIcon'
            tabler='IconRotate'
            hugeicons='ReloadIcon'
            phosphor='ArrowCounterClockwiseIcon'
            remixicon='RiRestartLine'
            className='size-3.5'
          />
          Replay
        </button>
      </div>

      <div className='bg-card rounded-2xl border px-4 py-3.5'>
        <div className='mb-3 flex justify-between text-xs'>
          <span className='font-semibold'>Run details</span>
          <span className='text-muted-foreground'>#0{run}</span>
        </div>
        <div className='grid gap-3 @2xl:grid-cols-3 @2xl:gap-5'>
          {steps.map(([title, sub], i) => {
            const state = phase >= STAGE * (i + 1) ? 'done' : phase >= STAGE * i ? 'active' : 'pending'

            return (
              <div key={i} className={cn('flex items-start gap-2.5', state === 'pending' && 'opacity-45')}>
                <span
                  className={cn(
                    'mt-px flex size-5 shrink-0 items-center justify-center rounded-full border-[1.5px] text-white transition-colors',
                    state === 'done' && 'border-green-600 bg-green-600',
                    state === 'active' && 'border-primary animate-spin border-t-transparent'
                  )}
                >
                  {state === 'done' && (
                    <IconPlaceholder
                      lucide='CheckIcon'
                      tabler='IconCheck'
                      hugeicons='Tick02Icon'
                      phosphor='CheckIcon'
                      remixicon='RiCheckLine'
                      className='size-3'
                    />
                  )}
                </span>
                <div className='min-w-0 flex-1 text-xs'>
                  <div className='flex justify-between gap-2'>
                    <span className='font-semibold whitespace-nowrap'>{title}</span>
                    <span className='text-muted-foreground'>
                      {state === 'done' ? `${(STAGE * (i + 1)).toFixed(1)} s` : state === 'active' ? '…' : '–'}
                    </span>
                  </div>
                  <div className='text-muted-foreground mt-0.5 truncate'>{sub}</div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

const useSlotMode = () => {
  const ref = useRef<HTMLDivElement>(null)

  const [state, setState] = useState<{ mode: IllustrationMode; showRuns: boolean }>({
    mode: 'horizontal',
    showRuns: false
  })

  useEffect(() => {
    const el = ref.current

    if (!el) return

    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect

      setState({
        mode: width >= 500 ? 'horizontal' : height >= 400 ? 'vertical' : 'compact',
        showRuns: width >= 500 && height >= 380
      })
    })

    observer.observe(el)

    return () => observer.disconnect()
  }, [])

  return { ref, ...state }
}

export type BentoCardProps = {
  title: string
  description: string
  illustrationPosition?: 'top' | 'bottom'
  className?: string
}

const BentoCard = ({ title, description, illustrationPosition = 'top', className }: BentoCardProps) => {
  const { ref, mode, showRuns } = useSlotMode()

  const illustrationSlot = (
    <div
      ref={ref}
      aria-hidden='true'
      className='flex min-h-0 flex-1 flex-col justify-center gap-6 overflow-hidden @2xl:gap-10'
    >
      <div className='flex w-full justify-center'>
        {/* key remounts the beams when the layout changes so they re-measure */}
        <BeamIllustrations40 key={mode} mode={mode} />
      </div>

      {showRuns && <RunDetails />}
    </div>
  )

  return (
    <Card className={cn('@container size-full min-h-0 overflow-hidden', className)}>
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
