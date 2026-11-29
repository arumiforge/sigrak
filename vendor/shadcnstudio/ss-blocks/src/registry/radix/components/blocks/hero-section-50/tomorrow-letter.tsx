'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'

// Third-party Imports
import { AnimatePresence, m, useReducedMotion } from 'motion/react'

// Util Imports
import { cn } from '@/lib/utils'

// Config Imports
import {
  DISPLAY,
  MONO,
  MOTION,
  reveal,
  TOMORROW_LETTER,
  useHeroOnScreen,
  useIntroStarted
} from '@/components/shadcn-studio/blocks/hero-section-50/data'

type Stage = 'typing' | 'pressing' | 'sealing'

const LETTER = TOMORROW_LETTER

const EYEBROW =
  'pr-16 text-[11px] font-semibold tracking-[0.24em] text-muted-foreground uppercase lg:[@media(min-aspect-ratio:5/4)]:text-[length:max(10px,calc(11*var(--el-u)))]'

const tomorrowLabel = () => {
  const date = new Date()

  date.setDate(date.getDate() + 1)

  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

const pad = (value: number) => String(value).padStart(2, '0')

type EnvelopeProps = { date: string }

const Envelope = ({ date }: EnvelopeProps) => {
  const reduceMotion = useReducedMotion()

  const timing = (delay: number, duration: number) =>
    reduceMotion ? { duration: 0 } : { delay, duration, ease: MOTION.ease }

  return (
    <span
      aria-hidden
      className='[container-type:inline-size] relative block aspect-[1.62] w-[min(100%,320px)] rounded-[6px] bg-[#e6dccb] shadow-[0_22px_40px_-22px_rgb(23_20_18/0.55),0_2px_6px_-2px_rgb(23_20_18/0.18)] [perspective:900px] lg:[@media(min-aspect-ratio:5/4)]:w-[min(100%,calc(330*var(--el-u)))]'
    >
      <m.span
        className='absolute inset-x-[7%] top-[6%] h-[86%] rounded-[3px] shadow-[0_2px_6px_rgb(23_20_18/0.15)] [background:repeating-linear-gradient(to_bottom,transparent_0_9cqw,rgb(23_20_18/0.22)_9cqw_9.6cqw)_12%_22%/62%_40%_no-repeat,#fbf9f5]'
        initial={{ transform: 'translateY(-78%)' }}
        animate={{ transform: 'translateY(6%)' }}
        transition={timing(0.2, 1.05)}
      />
      <span className='absolute inset-0 rounded-[6px] bg-[#ece3d4] [clip-path:polygon(0_0,52%_56%,0_100%)]' />
      <span className='absolute inset-0 rounded-[6px] bg-[#ece3d4] [clip-path:polygon(100%_0,48%_56%,100%_100%)]' />
      <span className='absolute inset-0 rounded-[6px] bg-[#f4eee4] [clip-path:polygon(0_100%,50%_47%,100%_100%)]' />
      <m.span
        className='absolute inset-x-0 top-0 h-[60%] origin-top [filter:drop-shadow(0_3px_3px_rgb(23_20_18/0.18))]'
        initial={{ transform: 'rotateX(180deg)', opacity: 0 }}
        animate={{ transform: 'rotateX(0deg)', opacity: 1 }}
        transition={timing(1.2, 0.95)}
      >
        <span className='absolute inset-0 rounded-[6px_6px_0_0] bg-[linear-gradient(to_bottom,#ddd0bb,#e3d7c4)] [clip-path:polygon(0_0,100%_0,50%_100%)]' />
      </m.span>
      <m.span
        className={cn(
          'absolute top-[60%] left-1/2 -mt-[8.5cqw] -ml-[8.5cqw] grid aspect-square w-[17cqw] place-items-center rounded-full text-[length:7.5cqw] font-black text-[rgb(246_244_240/0.9)] shadow-[0_3px_6px_rgb(23_20_18/0.3),inset_0_0_0_0.9cqw_rgb(255_255_255/0.16)] [background:radial-gradient(circle_at_35%_30%,#ff7457,var(--primary)_55%,#c9361c)]',
          DISPLAY,
          'leading-none'
        )}
        initial={{ transform: 'scale(2.2)', opacity: 0 }}
        animate={{ transform: 'scale(1)', opacity: 1 }}
        transition={timing(2.25, 0.55)}
      >
        {LETTER.seal}
      </m.span>
      <m.span
        className='border-primary text-primary absolute right-[7%] bottom-[9%] grid aspect-square w-[23cqw] place-content-center place-items-center rounded-full border-[0.5cqw] text-[length:2.6cqw] leading-[1.35] font-bold tracking-[0.16em] uppercase opacity-[0.88] before:absolute before:inset-[7%] before:rounded-full before:border-[0.25cqw] before:border-current after:absolute after:top-[30%] after:right-full after:h-[40%] after:w-[26cqw] after:bg-[repeating-linear-gradient(to_bottom,currentColor_0_0.4cqw,transparent_0.4cqw_2.2cqw)] after:opacity-70'
        initial={{ transform: 'scale(1.7) rotate(-34deg)', opacity: 0 }}
        animate={{ transform: 'scale(1) rotate(-12deg)', opacity: 1 }}
        transition={timing(2.75, 0.55)}
      >
        <span>{LETTER.postmark}</span>
        <span className={cn('font-normal tracking-[0.04em]', MONO)}>{date}</span>
      </m.span>
    </span>
  )
}

const TomorrowLetter = () => {
  const [index, setIndex] = useState(0)
  const [typed, setTyped] = useState(0)
  const [stage, setStage] = useState<Stage>('typing')
  const [mounted, setMounted] = useState(false)

  const waitedRef = useRef({ step: '', ms: 0 })

  const prefersReduced = useReducedMotion()
  const started = useIntroStarted()
  const onScreen = useHeroOnScreen()

  // The server cannot know the visitor's motion preference, so the first client render matches the server's
  const reduceMotion = mounted && prefersReduced

  const timing = MOTION.letter
  const message = LETTER.messages[index]
  const shown = reduceMotion ? message : message.slice(0, typed)
  const finished = shown.length === message.length
  const swap = reduceMotion ? { duration: 0 } : { duration: 0.75, ease: MOTION.ease }

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!started || reduceMotion || !onScreen) return

    let delay: number
    let step: () => void

    if (stage === 'typing' && typed < message.length) {
      const previous = message[typed - 1] ?? ''

      delay = timing.perCharacter + (/[,.]/.test(previous) ? timing.pauseAfterPunctuation : 0)
      step = () => setTyped(count => count + 1)
    } else if (stage === 'typing') {
      delay = timing.beforeSeal
      step = () => setStage('pressing')
    } else if (stage === 'pressing') {
      delay = timing.press
      step = () => setStage('sealing')
    } else {
      delay = timing.sealHold

      step = () => {
        setIndex(current => (current + 1) % LETTER.messages.length)
        setTyped(0)
        setStage('typing')
      }
    }

    const key = `${index}:${stage}:${typed}`
    const waited = waitedRef.current.step === key ? waitedRef.current.ms : 0
    const begun = performance.now() - waited
    const timer = window.setTimeout(step, Math.max(0, delay * 1000 - waited))

    return () => {
      waitedRef.current = { step: key, ms: performance.now() - begun }
      window.clearTimeout(timer)
    }
  }, [started, reduceMotion, onScreen, index, stage, typed, message, timing])

  return (
    <m.section
      aria-label={LETTER.eyebrow}
      className='relative sm:col-[1/-1] sm:row-[3] lg:[@media(min-aspect-ratio:5/4)]:absolute lg:[@media(min-aspect-ratio:5/4)]:top-[calc(var(--el-last-base)+16*var(--el-u))] lg:[@media(min-aspect-ratio:5/4)]:left-[calc(620*var(--el-u))] lg:[@media(min-aspect-ratio:5/4)]:z-1 lg:[@media(min-aspect-ratio:5/4)]:h-[calc(100%-var(--el-last-base)-16*var(--el-u))] lg:[@media(min-aspect-ratio:5/4)]:w-[calc(100%-620*var(--el-u))]'
      initial={{ clipPath: 'inset(0% 0% 0% 100%)' }}
      animate={started ? { clipPath: 'inset(-10% -10% 0% -10%)' } : undefined}
      transition={reveal(reduceMotion, MOTION.delays.pad, 1.15)}
    >
      <p className='sr-only'>{`${LETTER.greeting} ${LETTER.messages[0]}`}</p>

      <div
        aria-hidden
        className='flex h-full min-h-[380px] flex-col lg:[@media(min-aspect-ratio:5/4)]:min-h-0 lg:[@media(min-aspect-ratio:5/4)]:pt-[calc(14*var(--el-u))] lg:[@media(min-aspect-ratio:5/4)]:pr-[calc(18*var(--el-u))] lg:[@media(min-aspect-ratio:5/4)]:pb-0 lg:[@media(min-aspect-ratio:5/4)]:pl-[max(120*var(--el-u),var(--el-portrait-left)_+_var(--el-portrait-h)*1072/1336_-_620*var(--el-u)_+_14px_+_24*var(--el-u))]'
      >
        <AnimatePresence mode='wait' initial={false}>
          {stage !== 'sealing' ? (
            <m.div
              key={`sheet-${index}`}
              className='relative flex flex-1 flex-col rounded-[4px] bg-[#fbf9f5] px-[22px] pt-6 pb-[18px] shadow-[0_18px_40px_-18px_rgb(23_20_18/0.45)] lg:[@media(min-aspect-ratio:5/4)]:rounded-[4px_4px_0_0] lg:[@media(min-aspect-ratio:5/4)]:px-[calc(26*var(--el-u))] lg:[@media(min-aspect-ratio:5/4)]:pt-[calc(24*var(--el-u))] lg:[@media(min-aspect-ratio:5/4)]:pb-[calc(18*var(--el-u))]'
              initial={{ opacity: 0, transform: 'translateY(28px) rotate(-1.4deg)' }}
              animate={{ opacity: 1, transform: 'translateY(0px) rotate(-1.4deg)' }}
              exit={{ opacity: 0, transform: 'translateY(40px) scale(0.94) rotate(-1.4deg)' }}
              transition={swap}
            >
              <p className={EYEBROW}>{LETTER.eyebrow}</p>
              <span
                className={cn(
                  'border-primary text-primary absolute top-3.5 right-3.5 grid size-[76px] [transform:rotate(12deg)] place-items-center rounded-full border-2 pl-[0.16em] text-center text-[10.5px] leading-[1.3] font-bold tracking-[0.16em] uppercase opacity-35 [transition:transform_0.45s_cubic-bezier(0.16,1,0.3,1),background-color_0.3s,color_0.3s,opacity_0.4s] lg:[@media(min-aspect-ratio:5/4)]:top-[calc(16*var(--el-u))] lg:[@media(min-aspect-ratio:5/4)]:right-[calc(18*var(--el-u))] lg:[@media(min-aspect-ratio:5/4)]:size-[max(64px,calc(78*var(--el-u)))] lg:[@media(min-aspect-ratio:5/4)]:text-[length:max(9px,calc(10.5*var(--el-u)))]',
                  finished && 'opacity-100',
                  stage === 'pressing' && 'bg-primary text-background [transform:rotate(0deg)_scale(0.86)]'
                )}
              >
                {LETTER.stamp}
              </span>
              <p
                className={cn(
                  'text-foreground mt-5 block text-[17px] lg:[@media(min-aspect-ratio:5/4)]:mt-[calc(22*var(--el-u))] lg:[@media(min-aspect-ratio:5/4)]:text-[length:max(14px,calc(18*var(--el-u)))]',
                  MONO
                )}
              >
                {LETTER.greeting}
              </p>
              <p
                className={cn(
                  'text-foreground mt-1 min-h-[84px] w-full flex-1 p-0 text-[17px] whitespace-pre-wrap lg:[@media(min-aspect-ratio:5/4)]:min-h-0 lg:[@media(min-aspect-ratio:5/4)]:text-[length:max(14px,calc(18*var(--el-u)))]',
                  MONO,
                  'leading-[1.65]'
                )}
              >
                {shown}
                {stage === 'typing' && !reduceMotion && (
                  <span className='bg-primary ml-0.5 inline-block h-[1.1em] w-[0.55em] animate-[el-caret_1s_steps(2,jump-none)_infinite] align-[-0.2em]' />
                )}
              </p>
              <p className='text-muted-foreground mt-auto text-[11px] font-medium tracking-[0.18em] uppercase lg:[@media(min-aspect-ratio:5/4)]:text-[length:max(10px,calc(11*var(--el-u)))]'>
                {LETTER.counter} {pad(index + 1)} / {pad(LETTER.messages.length)}
              </p>
            </m.div>
          ) : (
            <m.div
              key={`envelope-${index}`}
              className='relative flex flex-1 flex-col items-center justify-center gap-[18px] text-center'
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, x: '70%', rotate: 8 }}
              transition={reduceMotion ? { duration: 0 } : { duration: 0.9, ease: [0.6, 0, 0.35, 1] }}
            >
              <p className={cn(EYEBROW, 'pr-0')}>
                {LETTER.sealing} · {tomorrowLabel()}
              </p>
              <Envelope date={tomorrowLabel()} />
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </m.section>
  )
}

export default TomorrowLetter
