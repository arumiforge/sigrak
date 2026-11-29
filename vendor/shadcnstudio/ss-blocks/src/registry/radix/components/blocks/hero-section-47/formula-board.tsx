'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, FocusEvent, KeyboardEvent, PointerEvent, SVGProps } from 'react'

// Third-party Imports
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react'

// Type Imports
import type { FormulaPartType, ParamType } from '@/components/shadcn-studio/blocks/hero-section-47/data'

// Component Imports
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import FormulaCanvas from '@/components/shadcn-studio/blocks/hero-section-47/formula-canvas'

// Config Imports
import { BOARD, LETTER_COLORS, snapTo, TOPICS } from '@/components/shadcn-studio/blocks/hero-section-47/data'

const Radical = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox='0 0 40 100' preserveAspectRatio='none' fill='none' aria-hidden {...props}>
    <path
      d='M1 62 L9 56 L21 97 L39 2'
      stroke='currentColor'
      strokeWidth='1.6'
      strokeLinejoin='round'
      vectorEffect='non-scaling-stroke'
    />
  </svg>
)

type ScrubOptionsType = {
  param: ParamType
  value: number
  onChange: (value: number) => void
  onGrab: (grabbed: boolean) => void
}

// Measured from where the drag began rather than frame to frame, so releasing and grabbing again never drifts
const useScrub = ({ param, value, onChange, onGrab }: ScrubOptionsType) => {
  const dragRef = useRef<{ x: number; value: number } | null>(null)

  const handlePointerDown = (event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = { x: event.clientX, value }
    onGrab(true)
  }

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    const drag = dragRef.current

    if (!drag) return

    const next = snapTo(drag.value + ((event.clientX - drag.x) / BOARD.dragRange) * (param.max - param.min), param)

    if (next !== value) onChange(next)
  }

  const handlePointerEnd = () => {
    if (!dragRef.current) return
    dragRef.current = null
    onGrab(false)
  }

  return {
    onPointerDown: handlePointerDown,
    onPointerMove: handlePointerMove,
    onPointerUp: handlePointerEnd,
    onPointerCancel: handlePointerEnd
  }
}

type FormulaLineProps = {
  parts: FormulaPartType[]
  params: ParamType[]
  values: number[]
  active: number | null
  onChange: (index: number, value: number) => void
  onGrab: (index: number, grabbed: boolean) => void
  onHover: (index: number | null) => void
}

type FormulaLetterProps = Omit<FormulaLineProps, 'parts' | 'params' | 'values'> & {
  index: number
  param: ParamType
  value: number
}

// Pointer-only and aria-hidden: keyboard and screen readers get the same control as the slider chips
const FormulaLetter = ({ index, param, value, active, onChange, onGrab, onHover }: FormulaLetterProps) => {
  const scrub = useScrub({
    param,
    value,
    onChange: next => onChange(index, next),
    onGrab: grabbed => onGrab(index, grabbed)
  })

  return (
    <span
      {...scrub}
      onPointerEnter={() => onHover(index)}
      onPointerLeave={() => onHover(null)}
      data-active={active === index}
      className='relative inline-block cursor-ew-resize touch-pan-y rounded-[0.14em] px-[0.07em] text-(color:--c) italic underline decoration-(color:--c)/55 decoration-dotted decoration-[length:0.045em] underline-offset-[0.16em] transition-[background-color,text-shadow,scale] duration-250 select-none active:scale-106 data-[active=true]:bg-(color:--c)/12'
      style={{ '--c': LETTER_COLORS[index] } as CSSProperties}
    >
      {param.symbol}
    </span>
  )
}

const FormulaLine = (props: FormulaLineProps) => {
  const renderParts = (parts: FormulaPartType[]) =>
    parts.map((part, i) => {
      if (part.kind === 'sym') {
        return (
          <span key={i} className='italic'>
            {part.text}
          </span>
        )
      }

      if (part.kind === 'op') {
        return (
          <span key={i} className='whitespace-pre'>
            {part.text}
          </span>
        )
      }

      if (part.kind === 'var') {
        return (
          <FormulaLetter
            key={i}
            index={part.index}
            param={props.params[part.index]}
            value={props.values[part.index]}
            active={props.active}
            onChange={props.onChange}
            onGrab={props.onGrab}
            onHover={props.onHover}
          />
        )
      }

      if (part.kind === 'frac') {
        return (
          <span key={i} className='mx-[0.1em] inline-flex flex-col items-center align-middle text-[0.86em]'>
            <span className='border-b-[0.045em] border-current px-[0.18em] pb-[0.1em]'>{renderParts(part.top)}</span>
            <span className='pt-[0.1em]'>{renderParts(part.bottom)}</span>
          </span>
        )
      }

      if (part.kind === 'root') {
        return (
          <span key={i} className='ml-[0.06em] inline-flex items-stretch align-middle'>
            <Radical className='w-[0.5em] shrink-0' />
            <span className='border-t-[0.045em] border-current pt-[0.12em] pr-[0.12em] pl-[0.04em]'>
              {renderParts(part.body)}
            </span>
          </span>
        )
      }

      return (
        <span key={i} className='ml-[0.03em] inline-block align-[0.85em] text-[0.6em]'>
          {renderParts(part.body)}
        </span>
      )
    })

  return (
    <div
      className='text-foreground font-["STIX_Two_Text","Times_New_Roman",serif] leading-none whitespace-nowrap'
      aria-hidden
    >
      {renderParts(props.parts)}
    </div>
  )
}

type VariableChipsProps = {
  params: ParamType[]
  values: number[]
  active: number | null
  onChange: (index: number, value: number) => void
  onGrab: (index: number, grabbed: boolean) => void
  onHover: (index: number | null) => void
}

type VariableChipProps = Omit<VariableChipsProps, 'params' | 'values'> & {
  index: number
  param: ParamType
  value: number
}

const VariableChip = ({ index, param, value, active, onChange, onGrab, onHover }: VariableChipProps) => {
  const scrub = useScrub({
    param,
    value,
    onChange: next => onChange(index, next),
    onGrab: grabbed => onGrab(index, grabbed)
  })

  const nudge = Math.max(param.step, Number(((param.max - param.min) / 50).toFixed(4)))
  const filled = ((value - param.min) / (param.max - param.min)) * 100
  const style = { '--c': LETTER_COLORS[index], '--fill': `${filled}%` } as CSSProperties

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const by = event.shiftKey ? nudge * 5 : nudge

    const next: Record<string, number> = {
      ArrowRight: value + by,
      ArrowUp: value + by,
      ArrowLeft: value - by,
      ArrowDown: value - by,
      PageUp: value + nudge * 5,
      PageDown: value - nudge * 5,
      Home: param.min,
      End: param.max
    }

    if (!(event.key in next)) return
    event.preventDefault()
    onChange(index, snapTo(next[event.key], param))
  }

  return (
    <div
      {...scrub}
      role='slider'
      tabIndex={0}
      aria-label={`${param.name} (${param.symbol})`}
      aria-valuemin={param.min}
      aria-valuemax={param.max}
      aria-valuenow={value}
      aria-valuetext={param.format(value)}
      onKeyDown={handleKeyDown}
      onPointerEnter={() => onHover(index)}
      onPointerLeave={() => onHover(null)}
      onFocus={() => onHover(index)}
      onBlur={() => onHover(null)}
      data-active={active === index}
      className='hover:bg-foreground/4 relative min-w-[6.5rem] flex-[1_1_0] cursor-ew-resize touch-pan-y rounded-[10px] px-2.5 pt-2 pb-4 transition-colors duration-250 select-none after:absolute after:inset-x-2.5 after:bottom-1.5 after:h-0.5 after:rounded-[2px] after:bg-[linear-gradient(to_right,var(--c)_var(--fill),color-mix(in_srgb,var(--foreground)_10%,transparent)_var(--fill))] after:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--c) data-[active=true]:bg-(color:--c)/8'
      style={style}
    >
      <span className='flex items-baseline gap-2'>
        <span className='font-["STIX_Two_Text","Times_New_Roman",serif] text-[19px] leading-none text-(color:--c) italic'>
          {param.symbol}
        </span>
        <span className='text-foreground font-["DM_Mono",ui-monospace,monospace] text-[13px] tabular-nums'>
          {param.format(value)}
        </span>
      </span>
      <span className='mt-1 block font-["DM_Mono",ui-monospace,monospace] text-[10px] tracking-[0.12em] text-(--axm-grey) uppercase'>
        {param.name}
      </span>
    </div>
  )
}

const VariableChips = ({ params, values, ...handlers }: VariableChipsProps) => {
  return (
    <div className='-mx-2.5 flex flex-wrap gap-1 min-[900px]:flex-1 sm:gap-2'>
      {params.map((param, index) => (
        <VariableChip key={param.symbol} index={index} param={param} value={values[index]} {...handlers} />
      ))}
    </div>
  )
}

type TopicStepperProps = {
  value: number
  onPick: (index: number) => void
}

const STEP_BUTTON =
  'text-muted-foreground hover:bg-foreground/6 hover:text-foreground dark:hover:bg-foreground/6 focus-visible:outline-primary size-8 rounded-full border-0 transition-colors focus-visible:ring-0 focus-visible:outline-2 active:not-aria-[haspopup]:translate-y-0 text-base leading-[1.5] font-normal'

const TopicStepper = ({ value, onPick }: TopicStepperProps) => {
  const step = (by: number) => onPick((value + by + TOPICS.length) % TOPICS.length)

  return (
    <div className='ring-foreground/10 inline-flex shrink-0 items-center gap-1 rounded-full p-1 ring-1 ring-inset'>
      <Button
        variant='ghost'
        size='icon-sm'
        onClick={() => step(-1)}
        aria-label='Previous formula'
        className={STEP_BUTTON}
      >
        <IconPlaceholder
          lucide='ChevronLeftIcon'
          tabler='IconChevronLeft'
          hugeicons='ArrowLeft01Icon'
          phosphor='CaretLeftIcon'
          remixicon='RiArrowLeftSLine'
          className='size-4'
          aria-hidden
        />
      </Button>
      <p
        aria-live='polite'
        className='flex min-w-[11.5rem] items-baseline justify-center gap-2 font-["DM_Mono",ui-monospace,monospace] text-[11px] tracking-[0.1em] uppercase'
      >
        <span className='text-foreground'>{TOPICS[value].tab}</span>
        <span className='text-(--axm-grey) tabular-nums'>
          {value + 1}/{TOPICS.length}
        </span>
      </p>
      <Button variant='ghost' size='icon-sm' onClick={() => step(1)} aria-label='Next formula' className={STEP_BUTTON}>
        <IconPlaceholder
          lucide='ChevronRightIcon'
          tabler='IconChevronRight'
          hugeicons='ArrowRight01Icon'
          phosphor='CaretRightIcon'
          remixicon='RiArrowRightSLine'
          className='size-4'
          aria-hidden
        />
      </Button>
    </div>
  )
}

const EASE = [0.22, 1, 0.36, 1] as const
const RISE = [0.16, 1, 0.3, 1] as const

const spoken = (parts: FormulaPartType[], params: ParamType[]): string =>
  parts
    .map(part => {
      if (part.kind === 'sym' || part.kind === 'op') return part.text
      if (part.kind === 'var') return params[part.index].symbol
      if (part.kind === 'frac') return `(${spoken(part.top, params)}) over (${spoken(part.bottom, params)})`
      if (part.kind === 'root') return ` square root of (${spoken(part.body, params)})`

      return ` to the power ${spoken(part.body, params)}`
    })
    .join('')

const setValue = (all: number[][], topic: number, index: number, value: number) =>
  all.map((row, t) => (t === topic ? row.map((current, i) => (i === index ? value : current)) : row))

const FormulaBoard = ({ ready }: { ready: boolean }) => {
  const [topic, setTopic] = useState(0)
  const [values, setValues] = useState(() => TOPICS.map(item => item.params.map(param => param.value)))
  const [hovered, setHovered] = useState<number | null>(null)
  const [grabbed, setGrabbed] = useState<number | null>(null)
  const [demoParam, setDemoParam] = useState<number | null>(null)
  const [auto, setAuto] = useState(true)
  const [held, setHeld] = useState(false)

  const stageRef = useRef<HTMLDivElement>(null)
  const demoRef = useRef({ param: 0, elapsed: 0 })

  const reduceMotion = useReducedMotion() ?? false
  const inView = useInView(stageRef, { amount: 0.25 })

  const current = TOPICS[topic]
  const running = auto && !held && inView && !reduceMotion
  const candidate = grabbed ?? hovered ?? demoParam

  // An index left over from the previous formula can point past the end of this one's letters
  const active = candidate !== null && candidate < current.params.length ? candidate : null
  const insight = active === null ? current.summary : current.params[active].insight(values[topic])
  const insightColor = { '--c': active === null ? 'var(--muted-foreground)' : LETTER_COLORS[active] } as CSSProperties

  useEffect(() => {
    if (!running) return

    const params = TOPICS[topic].params
    let frame = 0
    let last = performance.now()

    const tick = (now: number) => {
      const demo = demoRef.current

      demo.elapsed += Math.min((now - last) / 1000, 0.1)
      last = now

      if (demo.elapsed >= BOARD.demoLetter + BOARD.demoGap) {
        demo.elapsed = 0
        demo.param += 1

        if (demo.param >= params.length) {
          demo.param = 0

          if (BOARD.autoAdvance) {
            setDemoParam(null)
            setTopic((topic + 1) % TOPICS.length)

            return
          }
        }
      }

      const param = params[demo.param]
      const progress = Math.min(demo.elapsed / BOARD.demoLetter, 1)
      const value = snapTo(param.value + (param.demo - param.value) * Math.sin(Math.PI * progress) ** 2, param)

      setDemoParam(demo.param)
      setValues(all => setValue(all, topic, demo.param, value))
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)

    return () => cancelAnimationFrame(frame)
  }, [running, topic])

  const stopDemo = () => {
    setAuto(false)
    setDemoParam(null)
  }

  const handlePick = (index: number) => {
    stopDemo()
    setTopic(index)
  }

  const handleChange = (index: number, value: number) => {
    stopDemo()
    setValues(all => setValue(all, topic, index, value))
  }

  const handleGrab = (index: number, isGrabbed: boolean) => {
    if (isGrabbed) stopDemo()
    setGrabbed(isGrabbed ? index : null)
  }

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setHeld(false)
  }

  const hold = {
    onPointerEnter: () => setHeld(true),
    onPointerLeave: () => setHeld(false),
    onFocus: () => setHeld(true),
    onBlur: handleBlur
  }

  return (
    <div className='mt-12 flex flex-1 flex-col px-6 sm:px-10 lg:mt-[clamp(44px,8dvh,88px)] lg:px-[72px]'>
      <motion.div
        initial={{ opacity: 0, y: 64, filter: 'blur(8px)' }}
        animate={ready ? { opacity: 1, y: 0, filter: 'blur(0px)' } : { opacity: 0, y: 64, filter: 'blur(8px)' }}
        transition={{ duration: 1.1, delay: 0.4, ease: RISE }}
        className='mx-auto flex w-full max-w-[1180px] flex-1 flex-col'
      >
        <Card
          role='group'
          aria-label='Formula explorer'
          className='bg-background text-foreground flex-1 gap-0 overflow-visible rounded-t-[26px] rounded-b-none border border-b-0 py-0 text-base shadow-[0_-1px_2px_rgb(17_20_24/0.03),0_-30px_80px_-48px_rgb(17_20_24/0.32)] ring-0'
        >
          <div
            {...hold}
            className='flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 border-b py-2.5 pr-2.5 pl-5 min-[900px]:pl-8 lg:[@media(max-height:780px)]:py-1.5'
          >
            <AnimatePresence mode='wait' initial={false}>
              <motion.p
                key={current.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.25, ease: EASE }}
                className='text-foreground flex items-baseline gap-2.5 font-["Source_Serif_4","Axm_Serif_Fallback",ui-serif,Georgia,serif] text-[16px] leading-[1.35] italic min-[900px]:text-[17px]'
              >
                <span className='font-["DM_Mono",ui-monospace,monospace] text-[11px] tracking-[0.16em] text-(--axm-grey) not-italic'>
                  Q.
                </span>
                {current.question}
              </motion.p>
            </AnimatePresence>
            <TopicStepper value={topic} onPick={handlePick} />
          </div>

          <div
            ref={stageRef}
            className='relative h-60 border-b bg-[linear-gradient(to_right,color-mix(in_srgb,var(--primary)_6%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_srgb,var(--primary)_6%,transparent)_1px,transparent_1px)] bg-size-[24px_24px] bg-center [--draw-left:20px] [--draw-right:20px] min-[900px]:[--draw-left:32px] min-[900px]:[--draw-right:32px] sm:h-70 lg:h-auto lg:min-h-[150px] lg:flex-[1_1_0] lg:[@media(max-height:780px)]:min-h-[124px]'
          >
            <FormulaCanvas topic={topic} values={values[topic]} active={active} reduceMotion={reduceMotion} />
          </div>

          <div {...hold}>
            <AnimatePresence mode='wait' initial={false}>
              <motion.div
                key={current.id}
                initial={{ opacity: 0, y: 8, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -6, filter: 'blur(6px)' }}
                transition={{ duration: 0.3, ease: EASE }}
                className='flex flex-col gap-3.5 px-5 pt-2.5 pb-4 min-[900px]:flex-row min-[900px]:items-center min-[900px]:gap-7 min-[900px]:py-1 min-[900px]:pr-[18px] min-[900px]:pl-8'
              >
                <p className='sr-only'>Formula: {spoken(current.formula, current.params)}</p>
                <div className='flex h-[2.5em] items-center justify-center text-[length:clamp(1.75rem,min(0.9rem_+_1.6vw,5dvh),2.6rem)]'>
                  <FormulaLine
                    parts={current.formula}
                    params={current.params}
                    values={values[topic]}
                    active={active}
                    onChange={handleChange}
                    onGrab={handleGrab}
                    onHover={setHovered}
                  />
                </div>
                <Separator className='min-[900px]:data-horizontal:my-3 min-[900px]:data-horizontal:h-auto min-[900px]:data-horizontal:w-px min-[900px]:data-horizontal:self-stretch' />
                <VariableChips
                  params={current.params}
                  values={values[topic]}
                  active={active}
                  onChange={handleChange}
                  onGrab={handleGrab}
                  onHover={setHovered}
                />
              </motion.div>
            </AnimatePresence>
          </div>

          <div className='bg-foreground/[0.025] flex min-h-[3.1em] items-start gap-3 border-t px-5 pt-[11px] pb-3 min-[900px]:min-h-0 min-[900px]:pl-8 lg:[@media(max-height:780px)]:pt-2 lg:[@media(max-height:780px)]:pb-[9px]'>
            <span
              className='mt-[0.55em] size-1.5 shrink-0 rounded-full bg-(color:--c) shadow-[0_0_0_4px_color-mix(in_srgb,var(--c)_18%,transparent)] transition-colors duration-300'
              style={insightColor}
            />
            <AnimatePresence mode='wait' initial={false}>
              <motion.p
                key={`${topic}-${active}`}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.22 }}
                className='text-muted-foreground font-["Source_Serif_4","Axm_Serif_Fallback",ui-serif,Georgia,serif] text-[15px] leading-snug text-pretty italic sm:text-[16px]'
              >
                {insight}
              </motion.p>
            </AnimatePresence>
          </div>
        </Card>
      </motion.div>
    </div>
  )
}

export default FormulaBoard
