'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'

// Third-party Imports
import { animate, m, useMotionValue } from 'motion/react'

// Util Imports
import { cn } from '@/lib/utils'

// Config Imports
import {
  BRAND,
  COPY,
  LOGO,
  MONO,
  SPLASH,
  useMediaQuery,
  useOpening
} from '@/components/shadcn-studio/blocks/hero-section-51/data'

type Stage = 'dark' | 'forge' | 'handoff' | 'skip' | 'done'

const LETTERS = BRAND.name.split('')

// Strike time of each letter, and the moment its hammer blow lands (a third of the way into the strike)
const STRIKE = 0.42
const strikeAt = (index: number) => SPLASH.firstStrike + index * SPLASH.strikeEvery
const impactAt = (index: number) => strikeAt(index) + STRIKE * 0.35

// The full stop falls after the last letter and lands as the ember
const DOT_DROP = 0.48
const DOT_AT = strikeAt(LETTERS.length) + 0.06
const DOT_IMPACT = DOT_AT + DOT_DROP
const HANDOFF_AT = DOT_IMPACT + SPLASH.hold

// Metal cooling: white-hot, orange, the brand accent, then the ink of the finished logo
const COOLING = ['#FFF6DD', '#FFC285', '#FF814D', '#F5F3EF']

const GLOW = [
  '0 0 34px rgba(255,190,120,0.95)',
  '0 0 22px rgba(255,129,77,0.6)',
  '0 0 8px rgba(255,129,77,0.2)',
  '0 0 0 rgba(255,129,77,0)'
]

// Same sparks on every load: a seeded hash instead of Math.random, which would also break hydration
const rand = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453

  return x - Math.floor(x)
}

const sparksFor = (seed: number, count: number) =>
  Array.from({ length: count }, (_, i) => {
    const angle = -Math.PI * (0.1 + 0.8 * rand(seed * 31 + i))
    const speed = 50 + 90 * rand(seed * 17 + i * 3)

    // Rounded, so the server and the browser print the same inline sizes
    const round = (value: number) => Math.round(value * 10) / 10

    return {
      x: round(Math.cos(angle) * speed),
      y: round(Math.sin(angle) * speed),
      fall: round(30 + 50 * rand(seed * 7 + i * 11)),
      size: round(2 + 2.5 * rand(seed * 5 + i)),
      duration: round(0.55 + 0.35 * rand(seed * 13 + i * 5))
    }
  })

type SparkType = ReturnType<typeof sparksFor>[number]

const Spark = ({ spark, at, go }: { spark: SparkType; at: number; go: boolean }) => {
  // Refs
  const sparkRef = useRef<HTMLSpanElement>(null)
  const animationRef = useRef<Animation | null>(null)

  useEffect(() => {
    const node = sparkRef.current

    if (!go || !node || animationRef.current) return

    const easing = 'ease-out'

    animationRef.current = node.animate(
      [
        { opacity: 0, transform: 'translate(0px, 0px)', offset: 0, easing },
        { opacity: 1, transform: 'translate(0px, 0px)', offset: 0.02, easing },
        { opacity: 1, transform: `translate(${spark.x * 0.6}px, ${spark.y * 0.6}px)`, offset: 0.4, easing },
        { opacity: 0, transform: `translate(${spark.x}px, ${spark.y + spark.fall}px)`, offset: 1 }
      ],
      { duration: spark.duration * 1000, delay: at * 1000, fill: 'both' }
    )
  }, [go, spark, at])

  // Only a real unmount stops it, so a skip leaves the spark to fade with the splash around it
  useEffect(() => {
    return () => {
      animationRef.current?.cancel()
      animationRef.current = null
    }
  }, [])

  return (
    <span
      ref={sparkRef}
      style={{ opacity: 0, width: spark.size, height: spark.size }}
      className='absolute rounded-full bg-[#ffd9a0] shadow-[0_0_6px_1px_rgba(255,170,90,0.9),0_0_14px_2px_rgba(255,129,77,0.45)]'
    />
  )
}

const Sparks = ({ seed, count, at, go }: { seed: number; count: number; at: number; go: boolean }) => {
  return (
    <span aria-hidden className='pointer-events-none absolute bottom-[0.1em] left-1/2 size-0'>
      {sparksFor(seed, count).map((spark, index) => (
        <Spark key={index} spark={spark} at={at} go={go} />
      ))}
    </span>
  )
}

const ForgeSplash = () => {
  // States
  const [stage, setStage] = useState<Stage>('dark')

  // Refs
  const rootRef = useRef<HTMLDivElement>(null)
  const wordRef = useRef<HTMLDivElement>(null)
  const shakeX = useMotionValue(0)
  const openedRef = useRef(false)
  const skipRef = useRef<() => void>(() => {})

  // Hooks
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')

  // The hero opens underneath the moment the wordmark starts its flight
  const { open: openHero } = useOpening()

  // Vars
  const go = stage === 'forge' || stage === 'handoff'

  useEffect(() => {
    const root = rootRef.current?.closest<HTMLElement>('[data-fg-root]')
    const timers: number[] = []
    const later = (seconds: number, run: () => void) => timers.push(window.setTimeout(run, seconds * 1000))

    // Once the hero has been handed over, the splash never starts again, whatever re-runs this effect
    if (openedRef.current) return

    let cancelled = false

    const open = () => {
      if (openedRef.current) return

      openedRef.current = true
      openHero()
    }

    const finish = () => {
      root?.removeAttribute('data-splash')
      setStage('done')
    }

    let seen = false

    try {
      seen = SPLASH.oncePerSession && sessionStorage.getItem(SPLASH.storageKey) === '1'
    } catch {
      seen = false
    }

    const skipped = window.matchMedia(`(max-width: ${SPLASH.skipBelow - 0.02}px)`).matches

    if (reduceMotion || seen || skipped) {
      later(0, () => {
        open()
        finish()
      })

      return () => timers.forEach(timer => window.clearTimeout(timer))
    }

    root?.setAttribute('data-splash', 'on')

    let handed = false

    // The wordmark flies to wherever the nav logo really is, so it lands on it at any screen size
    const handoff = () => {
      if (handed) return

      handed = true
      const word = wordRef.current
      const logo = root?.querySelector<HTMLElement>('[data-fg-logo]')

      setStage('handoff')
      open()

      try {
        sessionStorage.setItem(SPLASH.storageKey, '1')
      } catch {
        // Storage can be blocked; the splash just shows again next time
      }

      if (!word || !logo) {
        later(0.4, finish)

        return
      }

      const from = word.getBoundingClientRect()
      const to = logo.getBoundingClientRect()

      animate(
        word,
        { x: [0, to.left - from.left], y: [0, to.top - from.top], scale: [1, to.height / from.height] },
        { duration: SPLASH.flight, ease: [0.7, 0, 0.2, 1] }
      ).then(finish)
    }

    // A hammer blow jolts the whole frame by a couple of pixels
    const jolt = (strength: number) => {
      animate(shakeX, [0, -strength, strength * 0.6, 0], { duration: 0.16 })
    }

    const begin = () => {
      setStage('forge')
      LETTERS.forEach((_, index) => later(impactAt(index), () => jolt(2)))
      later(DOT_IMPACT, () => jolt(3.5))
      later(HANDOFF_AT, handoff)
    }

    // Wait for the brand font, so the letters are struck in Archivo rather than swapped in mid-strike
    let started = false

    const start = () => {
      if (started) return

      started = true
      begin()
    }

    // The fonts promise outlives this effect, so a stale run must not start a second forge
    document.fonts.ready.then(() => !cancelled && start())
    later(0.7, start)

    // Any key or click skips: the splash simply fades, since a half-struck word should not fly anywhere
    const handleSkip = () => {
      if (handed) return

      handed = true
      started = true
      timers.forEach(timer => window.clearTimeout(timer))
      timers.length = 0
      setStage('skip')
      open()
      later(0.35, finish)
    }

    skipRef.current = handleSkip
    window.addEventListener('keydown', handleSkip, { once: true })

    return () => {
      cancelled = true
      timers.forEach(timer => window.clearTimeout(timer))
      window.removeEventListener('keydown', handleSkip)
      root?.removeAttribute('data-splash')
    }
  }, [reduceMotion, openHero, shakeX])

  if (stage === 'done') return null

  return (
    <div
      ref={rootRef}
      aria-hidden
      onPointerDown={() => skipRef.current()}
      className='fixed inset-0 z-100 grid animate-[fg-splash-failsafe_0.4s_ease_7s_forwards] cursor-pointer place-items-center'
    >
      {/* The dark lifts as the wordmark leaves, uncovering the hero already opening underneath */}
      <m.div
        aria-hidden
        initial={{ opacity: 1 }}
        animate={{ opacity: stage === 'handoff' || stage === 'skip' ? 0 : 1 }}
        transition={{ duration: stage === 'skip' ? 0.3 : SPLASH.flight * 0.85, ease: 'easeInOut' }}
        className='bg-background absolute inset-0'
      />

      {/* Heat that builds with every strike and dies with the hand-off */}
      <m.div
        aria-hidden
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: stage === 'forge' ? 1 : 0, scale: stage === 'forge' ? 1 : 1.2 }}
        transition={{ duration: stage === 'forge' ? HANDOFF_AT : 0.5, ease: 'easeOut' }}
        className='absolute size-[70vmin] rounded-full bg-[radial-gradient(circle,rgba(255,129,77,0.16)_0%,rgba(255,129,77,0.05)_38%,transparent_68%)]'
      />

      <m.div
        style={{ x: shakeX }}
        animate={{ opacity: stage === 'skip' ? 0 : 1 }}
        transition={{ duration: 0.2 }}
        className='relative flex flex-col items-center'
      >
        <div
          ref={wordRef}
          className={cn(
            LOGO,
            'text-foreground relative flex origin-top-left text-[length:clamp(76px,13vw,190px)]',
            'leading-none'
          )}
        >
          {/* The anvil: a faint line the letters are struck against */}
          <m.span
            aria-hidden
            initial={{ opacity: 0, scaleX: 0.4 }}
            animate={{ opacity: stage === 'forge' ? 1 : 0, scaleX: 1 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className='absolute inset-x-[-6%] bottom-[0.02em] h-px bg-white/15'
          />

          {LETTERS.map((letter, index) => (
            <span key={index} className='relative inline-block'>
              <m.span
                initial={{ opacity: 0 }}
                animate={
                  go
                    ? {
                        opacity: 1,
                        y: ['-0.32em', '0em', '0em'],
                        scaleY: [1.1, 0.82, 1],
                        scaleX: [0.94, 1.14, 1],
                        color: COOLING,
                        textShadow: GLOW
                      }
                    : { opacity: 0 }
                }
                transition={{
                  opacity: { duration: 0.05, delay: strikeAt(index) },
                  y: { duration: STRIKE, delay: strikeAt(index), times: [0, 0.35, 1], ease: 'easeOut' },
                  scaleY: { duration: STRIKE, delay: strikeAt(index), times: [0, 0.35, 1] },
                  scaleX: { duration: STRIKE, delay: strikeAt(index), times: [0, 0.35, 1] },
                  color: { duration: 1.3, delay: strikeAt(index) + 0.1, times: [0, 0.2, 0.55, 1] },
                  textShadow: { duration: 1.3, delay: strikeAt(index) + 0.1, times: [0, 0.2, 0.55, 1] }
                }}
                className='inline-block origin-bottom'
              >
                {letter}
              </m.span>

              {/* A flash on the anvil where the blow lands */}
              <m.span
                aria-hidden
                initial={{ opacity: 0 }}
                animate={go ? { opacity: [0, 1, 0] } : { opacity: 0 }}
                transition={{ duration: 0.5, delay: impactAt(index), times: [0, 0.15, 1] }}
                className='absolute inset-x-[-25%] bottom-[-0.08em] h-[0.16em] blur-[2px] [background:radial-gradient(ellipse_at_center,rgba(255,214,160,0.95)_0%,rgba(255,129,77,0.55)_35%,transparent_70%)]'
              />
              <Sparks seed={index + 1} count={SPLASH.sparks} at={impactAt(index)} go={go} />
            </span>
          ))}

          {/* The full stop falls last, molten, and stays lit as the brand's ember */}
          <span className='relative inline-block'>
            <m.span
              initial={{ opacity: 0 }}
              animate={go ? { opacity: 1, y: ['-1.6em', '0em', '-0.06em', '0em'] } : { opacity: 0 }}
              transition={{
                opacity: { duration: 0.05, delay: DOT_AT },
                y: { duration: DOT_DROP + 0.2, delay: DOT_AT, times: [0, 0.7, 0.85, 1], ease: 'easeIn' }
              }}
              className='text-primary inline-block [text-shadow:0_0_10px_rgba(255,129,77,0.45)]'
            >
              .
            </m.span>
            <Sparks seed={99} count={SPLASH.sparks * 2} at={DOT_IMPACT} go={go} />
          </span>
        </div>

        <m.p
          initial={{ opacity: 0, letterSpacing: '0.5em' }}
          animate={{
            opacity: stage === 'forge' ? 1 : 0,
            letterSpacing: stage === 'forge' ? '0.32em' : '0.5em'
          }}
          transition={{ duration: stage === 'forge' ? 0.9 : 0.25, delay: stage === 'forge' ? DOT_IMPACT - 0.1 : 0 }}
          className={cn(
            'text-muted-foreground absolute top-[calc(100%+28px)] text-[11px] whitespace-nowrap uppercase',
            MONO
          )}
        >
          {COPY.eyebrow}
        </m.p>
      </m.div>
    </div>
  )
}

export default ForgeSplash
