'use client'

import {
  Fragment,
  createRef,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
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

type Tier = 'sm' | 'md' | 'lg'

// Shortest slot where the small layout fits completely; anything shorter gets clipped and faded
const FULL_FIT_HEIGHT = 350
const LEFT_PAD = 208
const RIGHT_PAD = 192

const useSlotSize = (ref: RefObject<HTMLElement | null>) => {
  const [size, setSize] = useState({ w: 0, h: 0 })

  useEffect(() => {
    const el = ref.current

    if (!el) return

    const observer = new ResizeObserver(([entry]) => {
      const next = { w: Math.round(entry.contentRect.width), h: Math.round(entry.contentRect.height) }

      setSize(prev => (prev.w === next.w && prev.h === next.h ? prev : next))
    })

    observer.observe(el)

    return () => observer.disconnect()
  }, [ref])

  // Real content heights: nodes are 38px, diamonds 14px, prompt box ~62px, min gap 16px.
  // sm = 346px, md = 400px, lg = 454px, so these thresholds leave a little headroom.
  const tier: Tier = size.h >= 460 ? 'lg' : size.h >= 410 ? 'md' : 'sm'
  const showLeft = size.w >= 520
  const showRight = size.w >= 820
  const colWidth = size.w - (showLeft ? LEFT_PAD : 0) - (showRight ? RIGHT_PAD : 0)

  const clipped = size.h > 0 && size.h < FULL_FIT_HEIGHT

  return { tier, showLeft, showRight, colWidth, width: size.w, clipped }
}

type StepId = 'idea' | 'ai' | 'brief' | 'chat' | 'code' | 'review' | 'deploy' | 'result'

const STEPS: Record<StepId, { label: string; tone: string; note?: string; icon: ReactNode }> = {
  idea: {
    label: 'Hero Section',
    tone: 'bg-amber-600/20 text-amber-600 dark:bg-amber-400/20 dark:text-amber-400',
    icon: (
      <IconPlaceholder
        lucide='LightbulbIcon'
        tabler='IconBulb'
        hugeicons='Idea01Icon'
        phosphor='LightbulbIcon'
        remixicon='RiLightbulbLine'
        className='size-3.5'
      />
    )
  },
  ai: {
    label: 'AI',
    tone: 'bg-purple-600/20 text-purple-600 dark:bg-purple-400/20 dark:text-purple-400',
    icon: (
      <IconPlaceholder
        lucide='BrainIcon'
        tabler='IconBrain'
        hugeicons='AiBrain01Icon'
        phosphor='BrainIcon'
        remixicon='RiBrainLine'
        className='size-3.5'
      />
    )
  },
  brief: {
    label: 'Brief',
    tone: 'bg-pink-600/20 text-pink-600 dark:bg-pink-400/20 dark:text-pink-400',
    icon: (
      <IconPlaceholder
        lucide='FileTextIcon'
        tabler='IconFileText'
        hugeicons='File01Icon'
        phosphor='FileTextIcon'
        remixicon='RiFileTextLine'
        className='size-3.5'
      />
    )
  },
  chat: {
    label: 'Chat',
    tone: 'bg-sky-600/20 text-sky-600 dark:bg-sky-400/20 dark:text-sky-400',
    icon: (
      <IconPlaceholder
        lucide='ClipboardListIcon'
        tabler='IconClipboardList'
        hugeicons='ClipboardIcon'
        phosphor='ClipboardTextIcon'
        remixicon='RiClipboardLine'
        className='size-3.5'
      />
    )
  },
  code: {
    label: 'Code',
    tone: 'bg-emerald-600/20 text-emerald-600 dark:bg-emerald-400/20 dark:text-emerald-400',
    note: 'Generated in 4 s',
    icon: (
      <IconPlaceholder
        lucide='CodeIcon'
        tabler='IconCode'
        hugeicons='CodeIcon'
        phosphor='CodeIcon'
        remixicon='RiCodeLine'
        className='size-3.5'
      />
    )
  },
  review: {
    label: 'Review',
    tone: 'bg-teal-600/20 text-teal-600 dark:bg-teal-400/20 dark:text-teal-400',
    note: '3 checks passed',
    icon: (
      <IconPlaceholder
        lucide='EyeIcon'
        tabler='IconEye'
        hugeicons='ViewIcon'
        phosphor='EyeIcon'
        remixicon='RiEyeLine'
        className='size-3.5'
      />
    )
  },
  deploy: {
    label: 'Deploy',
    tone: 'bg-orange-600/20 text-orange-600 dark:bg-orange-400/20 dark:text-orange-400',
    note: 'Ready to ship',
    icon: (
      <IconPlaceholder
        lucide='RocketIcon'
        tabler='IconRocket'
        hugeicons='Rocket01Icon'
        phosphor='RocketLaunchIcon'
        remixicon='RiRocketLine'
        className='size-3.5'
      />
    )
  },
  result: {
    label: 'Result',
    tone: 'bg-purple-600/20 text-purple-600 dark:bg-purple-400/20 dark:text-purple-400',
    note: 'Live',
    icon: (
      <IconPlaceholder
        lucide='LayoutGridIcon'
        tabler='IconLayoutGrid'
        hugeicons='GridViewIcon'
        phosphor='SquaresFourIcon'
        remixicon='RiLayoutGridLine'
        className='size-3.5'
      />
    )
  }
}

const TAIL: Record<Tier, StepId[]> = {
  sm: ['code', 'result'],
  md: ['code', 'review', 'result'],
  lg: ['code', 'review', 'deploy', 'result']
}

const BEAM_COLOR: Record<StepId | 'split' | 'merge' | 'prompt', string> = {
  idea: '#fbbf24',
  ai: '#c084fc',
  brief: '#f472b6',
  chat: '#7dbbe8',
  code: '#89d2b7',
  review: '#5eead4',
  deploy: '#ef916c',
  result: '#c084fc',
  split: '#c084fc',
  merge: '#c084fc',
  prompt: '#7dbbe8'
}

const IDEAS = [
  { label: 'Hero Section', prompt: 'Design a hero with headline, CTA & preview.' },
  { label: 'Landing Page', prompt: 'Build a landing page with hero, pricing & FAQ.' },
  { label: 'Illustrations', prompt: 'Create animated illustrations for docs.' },
  { label: 'Dashboard', prompt: 'Make an analytics dashboard with charts.' }
]

// A real blink: fully on, then fully off (not a fade)
const Caret = () => (
  <motion.span
    aria-hidden='true'
    className='bg-foreground ml-0.5 inline-block h-3.5 w-0.5 rounded-full align-text-bottom'
    animate={{ opacity: [1, 1, 0, 0] }}
    transition={{ duration: 1, times: [0, 0.5, 0.501, 1], repeat: Infinity, ease: 'linear' }}
  />
)

// One dash travels through the whole flow at this pace (px per second). Lower = slower.
const FLOW_SPEED = 110
const BEAM_SIZE = 26
const TYPE_SECONDS = 2.2
const TYPE_GAP = 0.2
const HOLD_SECONDS = 1.5
const MIN_CYCLE_SECONDS = 8

// The stage that ends at the prompt box. Typing starts when it lands, and the next stage waits for the typing.
const TYPING_STAGE = 3

// Beams run centre to centre, so these draw flowchart-style right angles with sharp corners.
// Fan out: sideways from the diamond, then down into the branch.
const fanOut: BeamPathBuilder = (start, end) =>
  Math.abs(end.x - start.x) < 2 ? `M ${start.x},${start.y} V ${end.y}` : `M ${start.x},${start.y} H ${end.x} V ${end.y}`

// Fan in: down out of the branch, then sideways into the merge diamond.
const fanIn: BeamPathBuilder = (start, end) =>
  Math.abs(end.x - start.x) < 2 ? `M ${start.x},${start.y} V ${end.y}` : `M ${start.x},${start.y} V ${end.y} H ${end.x}`

const FlowNode = ({ step, showNote, labelNode }: { step: StepId; showNote?: boolean; labelNode?: ReactNode }) => {
  const { label, tone, icon, note } = STEPS[step]

  return (
    <div className='bg-background relative flex items-center gap-2 rounded-full border p-1.5 pr-3'>
      <span className={cn('flex size-6 shrink-0 items-center justify-center rounded-full', tone)}>{icon}</span>
      <span className='flex items-center text-xs font-medium'>{labelNode ?? label}</span>
      {showNote && note && (
        <span className='text-muted-foreground absolute top-1/2 left-full ml-2.5 -translate-y-1/2 rounded-full border px-2.5 py-0.5 text-xs whitespace-nowrap'>
          {note}
        </span>
      )}
    </div>
  )
}

const Diamond = () => <div className='bg-background relative size-3.5 rotate-45 rounded-[3px] border' />

// The label changes each lap: the pill resizes smoothly and the letters blur in one by one
const FlipText = ({ text }: { text: string }) => {
  const [width, setWidth] = useState<number>()

  const textRef = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    if (textRef.current) setWidth(textRef.current.offsetWidth)
  }, [text])

  return (
    <motion.span
      initial={false}
      animate={{ width }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className='flex items-center overflow-hidden leading-4 whitespace-nowrap'
    >
      <span ref={textRef} key={text} className='flex shrink-0 items-center'>
        <style>{`@keyframes bento-cards-02-flip-in{from{opacity:0;filter:blur(8px)}to{opacity:1;filter:blur(0px)}}`}</style>
        {Array.from(text).map((letter, index) => (
          <span
            key={`${text}-${index}`}
            style={{
              animation: 'bento-cards-02-flip-in 0.3s ease-out both',
              animationDelay: `${index * 0.04}s`
            }}
            className='inline-block whitespace-pre'
          >
            {letter}
          </span>
        ))}
      </span>
    </motion.span>
  )
}

// Types the prompt word by word once the beam reaches the box (startDelay = seconds into the lap)
const TypingPrompt = ({ text, startDelay }: { text: string; startDelay: number }) => {
  const words = text.split(' ')
  const step = TYPE_SECONDS / Array.from(text).length

  const wordStarts = words.map((_, index) =>
    words.slice(0, index).reduce((sum, word) => sum + Array.from(word).length + 1, 0)
  )

  return (
    <p className='text-muted-foreground text-center text-xs leading-relaxed text-pretty'>
      <style>{`@keyframes bento-cards-02-type-in{from{opacity:0;filter:blur(4px)}to{opacity:1;filter:blur(0px)}}`}</style>
      <span className='sr-only'>{text}</span>
      <span aria-hidden='true'>
        {words.map((word, wordIndex) => {
          const start = wordStarts[wordIndex]

          return (
            <Fragment key={wordIndex}>
              <span className='inline-block whitespace-nowrap'>
                {Array.from(word).map((letter, index) => (
                  <span
                    key={index}
                    style={{
                      animation: 'bento-cards-02-type-in 0.15s ease-out both',
                      animationDelay: `${startDelay + (start + index) * step}s`
                    }}
                  >
                    {letter}
                  </span>
                ))}
              </span>
              {wordIndex < words.length - 1 && ' '}
            </Fragment>
          )
        })}
      </span>
    </p>
  )
}

// Left panel on wide cards: shows the current idea's prompt
const PromptPanel = ({ prompt }: { prompt: string }) => (
  <div className='bg-background absolute top-1/2 left-0 flex w-[188px] -translate-y-1/2 flex-col gap-2.5 rounded-xl border p-3.5'>
    <div className='flex items-center gap-1.5 text-xs font-semibold'>
      <span className='size-2 rounded-full bg-emerald-600 dark:bg-emerald-400' />
      Your prompt
    </div>
    <p className='text-muted-foreground text-xs leading-relaxed'>
      {prompt.slice(0, prompt.lastIndexOf(' ') + 1)}
      {/* last word and caret stay together so the caret never wraps onto its own line */}
      <span className='whitespace-nowrap'>
        {prompt.slice(prompt.lastIndexOf(' ') + 1)}
        <Caret />
      </span>
    </p>
    <div className='flex flex-wrap gap-1.5'>
      {['Bold tone', 'Split'].map(t => (
        <span key={t} className='text-muted-foreground rounded-full border px-2.5 py-0.5 text-xs'>
          {t}
        </span>
      ))}
    </div>
  </div>
)

// Right panel on very wide cards
const PreviewPanel = () => (
  <div className='bg-background absolute top-1/2 right-0 flex w-[176px] -translate-y-1/2 flex-col gap-2.5 rounded-xl border p-3.5'>
    <div className='flex items-center justify-between text-xs font-semibold'>
      <span className='flex items-center gap-1.5'>
        <span className='size-2 rounded-full bg-emerald-600 dark:bg-emerald-400' />
        Live preview
      </span>
      <span className='text-muted-foreground font-normal'>4 s</span>
    </div>
    <div className='bg-muted/50 flex flex-col gap-1.5 rounded-lg p-2.5'>
      <span className='bg-foreground/25 h-2 w-[70%] rounded-sm' />
      <span className='bg-foreground/10 h-1.5 w-[92%] rounded-sm' />
      <span className='bg-foreground/10 h-1.5 w-[60%] rounded-sm' />
      <span className='my-1.5 h-3.5 w-[40%] rounded-full bg-purple-600/30 dark:bg-purple-400/30' />
      <span className='bg-foreground/10 h-9 w-full rounded-sm' />
    </div>
  </div>
)

type FlowRefs = Record<string, RefObject<HTMLSpanElement | null>>

type BeamDef = {
  key: string
  from: string
  to: string
  stage: number
  color: string
  pathBuilder?: BeamPathBuilder
}

const IdeaToResultIllustration = ({
  tier,
  showLeft,
  showRight,
  colWidth,
  width
}: {
  tier: Tier
  showLeft: boolean
  showRight: boolean
  colWidth: number
  width: number
}) => {
  // One stable ref per node so the beams can always find their anchors
  const refs = useMemo<FlowRefs>(
    () =>
      Object.fromEntries(
        ['top', 'split', 'merge', 'prompt', 'ai', 'brief', 'chat', 'code', 'review', 'deploy', 'result'].map(id => [
          id,
          createRef<HTMLSpanElement>()
        ])
      ),
    []
  )

  // Three branches only when the column is wide enough, otherwise the pills overlap
  const branches = useMemo<StepId[]>(
    () => (tier !== 'sm' && colWidth >= 280 ? ['ai', 'brief', 'chat'] : ['ai', 'chat']),
    [tier, colWidth]
  )

  const tail = TAIL[tier]
  const showNotes = width >= 400 && tier !== 'sm'

  const [cycle, setCycle] = useState(0)
  const cycleRef = useRef(0)
  const [lengths, setLengths] = useState<Record<string, number>>({})

  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '')

  const report = useCallback((key: string, length: number) => {
    setLengths(prev => (Math.abs((prev[key] ?? 0) - length) < 0.5 ? prev : { ...prev, [key]: length }))
  }, [])

  const defs = useMemo<BeamDef[]>(
    () => [
      { key: 'top-split', from: 'top', to: 'split', stage: 0, color: BEAM_COLOR.idea },
      ...branches.map(branch => ({
        key: `split-${branch}`,
        from: 'split',
        to: branch,
        stage: 1,
        color: BEAM_COLOR[branch],
        pathBuilder: fanOut
      })),
      ...branches.map(branch => ({
        key: `${branch}-merge`,
        from: branch,
        to: 'merge',
        stage: 2,
        color: BEAM_COLOR[branch],
        pathBuilder: fanIn
      })),
      { key: 'merge-prompt', from: 'merge', to: 'prompt', stage: 3, color: BEAM_COLOR.merge },
      { key: `prompt-${tail[0]}`, from: 'prompt', to: tail[0], stage: 4, color: BEAM_COLOR.prompt },
      ...tail.slice(0, -1).map((step, index) => ({
        key: `${step}-${tail[index + 1]}`,
        from: step,
        to: tail[index + 1],
        stage: 5 + index,
        color: BEAM_COLOR[tail[index + 1]]
      }))
    ],
    [branches, tail]
  )

  // No dashes (and no clock) until every beam has reported its length
  const ready = defs.every(d => (lengths[d.key] ?? 0) > 0)

  // Timeline: each stage starts when the previous stage's longest beam has landed. After the beam reaches the
  // prompt box, the next stage waits while the prompt types out.
  const stageCount = Math.max(...defs.map(d => d.stage)) + 1

  const stageDurations = Array.from({ length: stageCount }, (_, stage) =>
    Math.max(0, ...defs.filter(d => d.stage === stage).map(d => (lengths[d.key] ?? 0) / FLOW_SPEED))
  )

  const stageStarts: number[] = []

  let elapsed = 0

  stageDurations.forEach((duration, stage) => {
    if (stage === TYPING_STAGE + 1) elapsed += TYPE_SECONDS + TYPE_GAP

    stageStarts.push(elapsed)
    elapsed += duration
  })

  const promptStart = stageStarts[TYPING_STAGE] + stageDurations[TYPING_STAGE]
  const cycleSeconds = Math.max(MIN_CYCLE_SECONDS, elapsed + HOLD_SECONDS)

  // Beams are CSS loops that start when they mount, so when the layout changes every beam remounts with this key
  // and the lap clock below restarts with them. That keeps the beams, the label and the typing in step.
  const syncKey = `${tier}-${defs.map(d => Math.round(lengths[d.key] ?? 0)).join('-')}`

  useEffect(() => {
    if (!ready) return

    const base = cycleRef.current
    const startedAt = performance.now()
    let timer: ReturnType<typeof setTimeout>

    const tick = () => {
      const current = Math.floor((performance.now() - startedAt) / (cycleSeconds * 1000))

      cycleRef.current = base + current
      setCycle(base + current)
      timer = setTimeout(tick, startedAt + (current + 1) * cycleSeconds * 1000 - performance.now())
    }

    timer = setTimeout(tick, cycleSeconds * 1000)

    return () => clearTimeout(timer)
  }, [ready, syncKey, cycleSeconds])

  const idea = IDEAS[cycle % IDEAS.length]

  const fadeName = (key: string) => `${id}-${key}-${syncKey}`

  // Each beam is only visible during its own travel window, starting at its stage start
  const fadeStyles = defs
    .map(d => {
      if (!ready) return `.${fadeName(d.key)}>g{opacity:0}`

      const travel = ((lengths[d.key] ?? 0) / FLOW_SPEED / cycleSeconds) * 100

      return `@keyframes ${fadeName(d.key)}{0%{opacity:1}${travel.toFixed(3)}%{opacity:1}${(travel + 0.001).toFixed(3)}%{opacity:0}100%{opacity:0}}.${fadeName(d.key)}>g{opacity:0;animation:${fadeName(d.key)} ${cycleSeconds.toFixed(3)}s linear ${stageStarts[d.stage].toFixed(3)}s infinite}`
    })
    .join('')

  return (
    <BeamConnection
      key={`${tier}-${branches.length}-${showLeft}-${showRight}`}
      className={cn(
        'z-1 flex h-full w-full flex-col items-center justify-between gap-4 py-1',
        showLeft && showRight && 'pr-[192px] pl-[208px]',
        showLeft && !showRight && 'pl-[208px]',
        !showLeft && showRight && 'pr-[192px]'
      )}
    >
      {({ containerRef, active }) => (
        <>
          <style>{fadeStyles}</style>

          {showLeft && <PromptPanel prompt={idea.prompt} />}
          {showRight && <PreviewPanel />}

          <span ref={refs.top} className='shrink-0'>
            <FlowNode step='idea' labelNode={<FlipText text={idea.label} />} />
          </span>

          <span ref={refs.split} className='shrink-0'>
            <Diamond />
          </span>

          {/* Equal-width tracks with every pill centred in its own track. The outer pills sit the same distance
              either side of the diamond whatever their label widths are, so the left and right lines match. */}
          <div
            className={cn(
              'grid items-center',
              branches.length === 2 ? 'grid-cols-2 gap-x-10' : 'grid-cols-[1fr_auto_1fr] gap-x-3'
            )}
          >
            {branches.map(branch => (
              <span key={branch} ref={refs[branch]} className='shrink-0 justify-self-center'>
                <FlowNode step={branch} />
              </span>
            ))}
          </div>

          <span ref={refs.merge} className='shrink-0'>
            <Diamond />
          </span>

          <span ref={refs.prompt} className='shrink-0'>
            <div className='bg-muted relative flex min-h-[62px] w-56 max-w-full items-center justify-center rounded-2xl border px-4 py-2.5'>
              <TypingPrompt key={`${cycle}-${syncKey}`} text={idea.prompt} startDelay={promptStart} />
            </div>
          </span>

          {tail.map((step, index) => (
            <span key={step} ref={refs[step]} className='shrink-0'>
              <FlowNode step={step} showNote={showNotes && !(showRight && index === tail.length - 1)} />
            </span>
          ))}

          {defs.map(d => (
            <ConnectionBeam
              key={d.key}
              containerRef={containerRef}
              fromRef={refs[d.from]}
              toRef={refs[d.to]}
              className={`text-primary -z-1 ${fadeName(d.key)}`}
              beamType='dash'
              beamColor={d.color}
              beamSize={BEAM_SIZE}
              seamless
              duration={cycleSeconds}
              speed={FLOW_SPEED}
              delay={stageStarts[d.stage]}
              restartKey={syncKey}
              pathBuilder={d.pathBuilder}
              active={active}
              visible={ready}
              onMeasure={({ pathLength }) => report(d.key, pathLength)}
            />
          ))}
        </>
      )}
    </BeamConnection>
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
  const { tier, showLeft, showRight, colWidth, width, clipped } = useSlotSize(slotRef)

  const illustrationSlot = (
    <div
      ref={slotRef}
      aria-hidden='true'
      className='relative flex min-h-0 flex-1 items-center justify-center overflow-hidden'
    >
      <IdeaToResultIllustration
        tier={tier}
        showLeft={showLeft}
        showRight={showRight}
        colWidth={colWidth}
        width={width}
      />
      {/* Fade for short cards: the flow is cut off at the bottom of the slot, so blend it into the card */}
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
