'use client'

// React Imports
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { ReactNode } from 'react'

// Third-party Imports
import {
  AnimatePresence,
  LazyMotion,
  MotionConfig,
  animate,
  domMax,
  m,
  useMotionValue,
  useMotionValueEvent
} from 'motion/react'

// Util Imports
import { cn } from '@/lib/utils'

// Component Imports
import { Button } from '@/components/ui/button'
import CityStage from '@/components/shadcn-studio/blocks/hero-section-52/city-stage'
import { CtaButton } from '@/components/shadcn-studio/blocks/hero-section-52/header'
import {
  CarFrontGlyph,
  GorideAppleIcon,
  GorideLogoMark,
  GoridePlayIcon,
  StarGlyph,
  VehicleIcon
} from '@/components/shadcn-studio/blocks/hero-section-52/graphics'

// Config Imports
import {
  CONTAINER,
  COPY,
  DISPLAY,
  EASE,
  EASE_OUT,
  FOCUS,
  INSET,
  INTRO_AT,
  LIVE,
  SPLASH,
  useMediaQuery
} from '@/components/shadcn-studio/blocks/hero-section-52/data'

const FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Inter+Tight:wght@600;700&family=Inter:wght@400..600&display=swap'

const KEYFRAMES = `
@keyframes gr-drive{from{left:0}to{left:100%}}
@keyframes gr-ping{from{transform:scale(1);opacity:.8}to{transform:scale(2.8);opacity:0}}
`

const MotionProvider = ({ children }: { children: ReactNode }) => {
  return (
    <LazyMotion features={domMax}>
      <MotionConfig reducedMotion='user'>{children}</MotionConfig>
    </LazyMotion>
  )
}

// The app's splash over the whole screen, then it closes down onto the phone's screen as a rounded clip and fades
const IntroSplash = () => {
  const [done, setDone] = useState(false)

  const layerRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)

  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const small = useMediaQuery(SPLASH.skip)

  const skip = reduceMotion || small

  useEffect(() => {
    const layer = layerRef.current
    const content = contentRef.current

    if (!layer || !content || skip) return

    let cancelled = false
    let current: { stop: () => void } | null = null

    const play = async () => {
      await new Promise(resolve => setTimeout(resolve, SPLASH.hold * 1000))

      if (cancelled) return

      const screen = layer.parentElement?.querySelector('[data-gr-screen]')?.getBoundingClientRect()
      const width = window.innerWidth
      const height = window.innerHeight

      // If the phone's screen is out of view, the splash simply fades instead
      if (screen && screen.bottom < height + 20) {
        const inset = [screen.top, width - screen.right, height - screen.bottom, screen.left]
        const target = `inset(${inset.map(value => `${Math.round(value)}px`).join(' ')} round ${Math.round(screen.width * 0.13)}px)`

        animate(
          content,
          { transform: ['scale(1)', 'scale(0.42)'], opacity: 0 },
          { duration: SPLASH.shrink * 0.7, ease: EASE_OUT }
        )
        current = animate(
          layer,
          { clipPath: ['inset(0px 0px 0px 0px round 0px)', target] },
          { duration: SPLASH.shrink, ease: [0.76, 0, 0.24, 1] }
        )
        await current
      }

      if (cancelled) return

      current = animate(layer, { opacity: 0 }, { duration: SPLASH.fade, ease: 'easeOut' })
      await current

      if (!cancelled) setDone(true)
    }

    play()

    return () => {
      cancelled = true
      current?.stop()
    }
  }, [skip])

  if (done || skip) return null

  return (
    <div
      ref={layerRef}
      aria-hidden
      className='text-foreground fixed inset-0 z-70 grid place-items-center [background:radial-gradient(70%_45%_at_50%_42%,rgba(255,255,255,0.35),transparent_70%),var(--primary)] max-md:hidden'
    >
      <div ref={contentRef} className='flex flex-col items-center'>
        <m.span
          initial={{ opacity: 0, transform: 'scale(0.6) rotate(-12deg)' }}
          animate={{ opacity: 1, transform: 'scale(1) rotate(0deg)' }}
          transition={{ type: 'spring', stiffness: 240, damping: 16, delay: 0.1 }}
          className='bg-card grid size-24 place-items-center rounded-[28px] shadow-[0_18px_30px_-14px_rgba(120,80,0,0.45)] [&_svg_rect]:fill-transparent'
        >
          <GorideLogoMark className='size-[72px]' />
        </m.span>
        <m.span
          initial={{ opacity: 0, transform: 'translateY(14px)' }}
          animate={{ opacity: 1, transform: 'translateY(0px)' }}
          transition={{ duration: 0.6, delay: 0.3, ease: EASE_OUT }}
          className={cn('mt-6 text-[44px] font-bold tracking-[-0.05em]', DISPLAY, 'leading-none')}
        >
          GoRide
        </m.span>
        <m.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.7 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className='mt-2 text-[15px] font-medium'
        >
          {SPLASH.tagline}
        </m.span>
        <span className='relative mt-12 h-0 w-48 border-t-2 border-dashed border-[color-mix(in_srgb,var(--foreground)_35%,transparent)]'>
          <span className='absolute top-0 left-0 animate-[gr-drive_1.6s_cubic-bezier(0.65,0,0.35,1)_0.2s_both] motion-reduce:animate-none'>
            <VehicleIcon kind='car' length={30} className='block max-w-none' />
          </span>
        </span>
      </div>
    </div>
  )
}

// Starts at 1% rather than 0, so the text is painted (under the splash) on first load and counts for LCP then
const HIDDEN = { opacity: 0.01, transform: 'translateY(16px)' }

const rise = (delay: number, ready: boolean) => ({
  initial: HIDDEN,
  animate: ready ? { opacity: 1, transform: 'translateY(0px)' } : HIDDEN,
  transition: { duration: 0.7, delay, ease: EASE_OUT }
})

const count = new Intl.NumberFormat('en-US')

const subscribeNever = () => () => {}

// Calls `run` every `every` ms, counting only while `target` is on screen and the tab is visible
const repeatWhileShown = (target: Element, every: number, first: number, run: () => void) => {
  let timer: ReturnType<typeof setTimeout> | undefined
  let onScreen = true
  let due = first
  let since = 0

  const schedule = () => {
    since = performance.now()
    timer = setTimeout(() => {
      run()
      due = every
      schedule()
    }, due)
  }

  const sync = () => {
    const go = onScreen && !document.hidden

    if (go && timer === undefined) {
      schedule()
    } else if (!go && timer !== undefined) {
      clearTimeout(timer)
      timer = undefined
      due = Math.max(0, due - (performance.now() - since))
    }
  }

  const observer = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting
    sync()
  })

  schedule()
  observer.observe(target)
  document.addEventListener('visibilitychange', sync)

  return () => {
    clearTimeout(timer)
    observer.disconnect()
    document.removeEventListener('visibilitychange', sync)
  }
}

const Phrase = ({ text }: { text: string }) => {
  return (
    <span className='inline-flex flex-nowrap gap-x-[0.26em]'>
      {text.split(' ').map((word, index) => (
        <m.span
          key={`${word}-${index}`}
          initial={{ opacity: 0, transform: 'translateY(0.35em)', filter: 'blur(10px)' }}
          animate={{ opacity: 1, transform: 'translateY(0px)', filter: 'blur(0px)' }}
          exit={{
            opacity: 0,
            transform: 'translateY(-0.3em)',
            filter: 'blur(10px)',
            transition: { duration: 0.4, delay: index * 0.05, ease: [0.4, 0, 1, 1] }
          }}
          transition={{ duration: 0.75, delay: 0.15 + index * 0.09, ease: EASE_OUT }}
          className='inline-block'
        >
          {word}
        </m.span>
      ))}
    </span>
  )
}

const Ticker = ({ value }: { value: number }) => {
  const textRef = useRef<HTMLSpanElement>(null)

  const shown = useMotionValue(value)

  useMotionValueEvent(shown, 'change', latest => {
    if (textRef.current) textRef.current.textContent = count.format(Math.round(latest))
  })

  useEffect(() => {
    const run = animate(shown, value, { duration: 0.9, ease: EASE_OUT })

    return () => run.stop()
  }, [shown, value])

  return (
    <span ref={textRef} className='tabular-nums'>
      {count.format(value)}
    </span>
  )
}

type HeroCopyProps = {
  reduceMotion: boolean

  // When the entrance begins: after the splash, or at once where there is none, seconds
  start: number
}

const HeroCopy = ({ reduceMotion, start }: HeroCopyProps) => {
  const [phrase, setPhrase] = useState(0)
  const [city, setCity] = useState(0)
  const [rides, setRides] = useState(LIVE.cities[0].rides)

  const rootRef = useRef<HTMLDivElement>(null)

  // False on the server and while hydrating, true straight after, so the entrance starts once with the right delay
  const ready = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false
  )

  const at = (delay: number) => (reduceMotion ? 0 : start + delay)

  useEffect(() => {
    const root = rootRef.current

    if (reduceMotion || !root) return

    return repeatWhileShown(root, COPY.phraseEvery * 1000, (start + 1.4 + COPY.phraseEvery) * 1000, () =>
      setPhrase(value => (value + 1) % COPY.phrases.length)
    )
  }, [reduceMotion, start])

  useEffect(() => {
    const root = rootRef.current

    if (reduceMotion || !root) return

    let tick = 0

    return repeatWhileShown(root, (LIVE.every / 3) * 1000, (LIVE.every / 3) * 1000, () => {
      tick++

      if (tick % 3 === 0) {
        const next = Math.floor(tick / 3) % LIVE.cities.length

        setCity(next)
        setRides(LIVE.cities[next].rides)
      } else {
        setRides(value => value + Math.round(Math.random() * 14) - 4)
      }
    })
  }, [reduceMotion])

  return (
    <div
      ref={rootRef}
      data-gr-copy
      className='@container pointer-events-auto relative z-10 flex max-w-[540px] flex-col items-start [text-shadow:0_0_18px_var(--gr-panel)] md:max-w-[calc(100%_-_var(--gr-phone)_-_40px)] lg:max-w-[min(560px,100%_-_var(--gr-phone)_-_64px)] 2xl:max-w-[min(640px,100%_-_var(--gr-phone)_-_64px)]'
    >
      <m.p
        {...rise(at(0), ready)}
        className='flex items-center gap-2.5 rounded-[12px] bg-[color-mix(in_srgb,var(--card)_80%,transparent)] py-1.5 pr-3.5 pl-1.5 text-[13px] shadow-[0_0_0_1px_var(--border),0_10px_24px_-18px_rgba(60,45,20,0.5)] [backdrop-filter:blur(10px)]'
      >
        <span className='bg-foreground flex items-center gap-1.5 rounded-[8px] px-2 py-1 text-[10.5px] font-bold tracking-[0.12em] text-white'>
          <span
            aria-hidden
            className='bg-primary after:bg-primary relative size-2 rounded-full after:absolute after:inset-0 after:animate-[gr-ping_1.8s_cubic-bezier(0.22,1,0.36,1)_infinite] after:rounded-full motion-reduce:after:animate-none'
          />
          LIVE
        </span>
        <span className='text-foreground/70'>
          <span className='text-foreground font-semibold'>
            <Ticker value={rides} />
          </span>{' '}
          <span className='hidden sm:inline'>rides on the road in </span>
          <span className='sm:hidden'>rides live in </span>
          <span className='relative inline-grid overflow-hidden align-bottom'>
            {LIVE.cities.map(item => (
              <span key={item.name} aria-hidden className='invisible col-start-1 row-start-1 font-semibold'>
                {item.name}
              </span>
            ))}
            <AnimatePresence mode='popLayout' initial={false}>
              <m.span
                key={LIVE.cities[city].name}
                initial={{ transform: 'translateY(100%)', opacity: 0 }}
                animate={{ transform: 'translateY(0%)', opacity: 1 }}
                exit={{ transform: 'translateY(-100%)', opacity: 0 }}
                transition={{ duration: 0.45, ease: EASE_OUT }}
                className='text-foreground col-start-1 row-start-1 inline-block font-semibold'
              >
                {LIVE.cities[city].name}
              </m.span>
            </AnimatePresence>
          </span>
        </span>
      </m.p>

      <h1
        id='gr-title'
        className={cn(
          'mt-5 text-[length:min(clamp(2.6rem,1.2rem_+_8vw,5rem),calc(100cqi/6.9))] font-semibold tracking-[-0.05em] min-[1800px]:text-[length:min(7.6rem,12dvh,calc(100cqi/6.9))] md:text-[length:min(3.6rem,calc(100cqi/6.9))] lg:text-[length:min(clamp(3.6rem,1.8rem_+_4.4vw,6.8rem),12dvh,calc(100cqi/6.9))]',
          DISPLAY,
          'leading-[0.92]'
        )}
      >
        <span className='block overflow-hidden pb-[0.06em]'>
          <m.span
            initial={{ transform: 'translateY(105%)' }}
            animate={{ transform: ready ? 'translateY(0%)' : 'translateY(105%)' }}
            transition={{ duration: 0.9, delay: at(0.08), ease: EASE_OUT }}
            className='block'
          >
            {COPY.headline}
          </m.span>
        </span>
        <span className='sr-only'>{COPY.phrases[0]}</span>
        <span aria-hidden className='text-primary block min-h-[1em] pb-[0.08em] whitespace-nowrap'>
          <m.span
            initial={{ transform: 'translateY(105%)' }}
            animate={{ transform: ready ? 'translateY(0%)' : 'translateY(105%)' }}
            transition={{ duration: 0.9, delay: at(0.2), ease: EASE_OUT }}
            className='block'
          >
            <AnimatePresence mode='wait' initial={false}>
              <Phrase key={COPY.phrases[phrase]} text={COPY.phrases[phrase]} />
            </AnimatePresence>
          </m.span>
        </span>
      </h1>

      <m.p
        {...rise(at(0.3), ready)}
        className='text-foreground/65 mt-5 max-w-[27rem] text-[16px] leading-[1.6] sm:text-[17px]'
      >
        {COPY.lede}
      </m.p>

      <m.div
        {...rise(at(0.42), ready)}
        className='mt-8 grid w-full gap-2.5 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:gap-3'
      >
        <CtaButton
          href={COPY.primary.href}
          label={COPY.primary.label}
          hoverLabel={COPY.primary.hover}
          className='max-sm:justify-between'
        />
        <Button
          variant='ghost'
          asChild
          className={cn(
            FOCUS,
            'text-foreground [&:hover]:bg-card h-14 gap-[9px] rounded-[14px] border-0 bg-[color-mix(in_srgb,var(--card)_70%,transparent)] pr-5! pl-[18px]! text-[15px] font-semibold whitespace-nowrap shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_14%,transparent)] [backdrop-filter:blur(8px)] transition-[box-shadow,background-color,scale] duration-[250ms,250ms,150ms] active:scale-[0.97] active:not-aria-[haspopup]:translate-y-0 max-sm:justify-center [&_svg]:transition-transform [&_svg]:duration-350 [&:hover]:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_32%,transparent),0_12px_24px_-16px_rgba(60,45,20,0.5)] [&:hover]:[&_svg]:translate-x-0.5',
            EASE,
            'leading-[1.5]'
          )}
        >
          <a href={COPY.secondary.href}>
            <CarFrontGlyph className='size-[18px]' />
            {COPY.secondary.label}
          </a>
        </Button>
      </m.div>

      <m.p {...rise(at(0.48), ready)} className='text-foreground/55 mt-3.5 flex items-center gap-1 pl-0.5 text-[13px]'>
        Available on
        {COPY.stores.map((store, index) => (
          <span key={store.id} className='flex items-center gap-1'>
            {index > 0 && <span aria-hidden>·</span>}
            <Button
              variant='ghost'
              size='sm'
              asChild
              className={cn(
                FOCUS,
                'text-foreground [&:hover]:bg-foreground/5 h-auto items-center gap-1.5 rounded-[7px] border-0 bg-transparent px-1.5! py-1! text-[length:inherit] font-medium transition-colors',
                'leading-[1.5]'
              )}
            >
              <a href={store.href}>
                {store.id === 'android' ? (
                  <GoridePlayIcon className='text-foreground size-[14px]' />
                ) : (
                  <GorideAppleIcon className='text-foreground size-[14px]' />
                )}
                {store.label}
              </a>
            </Button>
          </span>
        ))}
      </m.p>

      <m.div {...rise(at(0.56), ready)} className='mt-6 flex items-center gap-4'>
        <span className='flex'>
          {COPY.riders.map((rider, index) => (
            <img
              key={rider.name}
              src={rider.src}
              alt={rider.name}
              width={112}
              height={112}
              loading='lazy'
              decoding='async'
              style={{ zIndex: COPY.riders.length - index }}
              className='relative -ml-2.5 size-9 rounded-full border-[2.5px] border-(--gr-panel) bg-(--gr-soft) object-cover first:ml-0'
            />
          ))}
        </span>
        <span className='leading-tight'>
          <span className='flex items-center gap-1.5'>
            <span className='flex gap-0.5'>
              {Array.from({ length: 5 }, (_, index) => (
                <m.span
                  key={index}
                  initial={{ transform: 'scale(0.4)', opacity: 0.25 }}
                  animate={ready ? { transform: 'scale(1)', opacity: 1 } : { transform: 'scale(0.4)', opacity: 0.25 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 18, delay: at(0.7 + index * 0.08) }}
                >
                  <StarGlyph className='fill-primary text-primary size-3.5' />
                </m.span>
              ))}
            </span>
            <span className='text-foreground text-[14px] font-bold'>{COPY.rating}</span>
          </span>
          <span className='text-foreground/60 text-[12.5px] whitespace-nowrap'>{COPY.ratingNote}</span>
        </span>
        <span aria-hidden className='bg-foreground/10 hidden h-8 w-px sm:block' />
        <span className='hidden leading-tight whitespace-nowrap sm:block'>
          <span className='text-foreground block text-[15px] font-bold'>{COPY.stat.value}</span>
          <span className='text-foreground/60 text-[12.5px]'>{COPY.stat.label}</span>
        </span>
      </m.div>
    </div>
  )
}

// Full screen, under the floating nav: the whole panel is the city, the copy sits on its quiet left side and the phone stands beside it
const HeroSection = () => {
  const sectionRef = useRef<HTMLElement>(null)
  const copyRef = useRef<HTMLDivElement>(null)

  // Hydration-safe: the first client render matches the server, which always plays the opening
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const small = useMediaQuery(SPLASH.skip)

  // Entrances wait for the splash to land in the phone; where there is no splash they start at once
  const start = reduceMotion || small ? 0 : INTRO_AT

  // On phones the phone sits just under the copy, so the copy's real bottom edge is kept in a variable
  useEffect(() => {
    const section = sectionRef.current
    const copy = copyRef.current

    if (!section || !copy) return

    const measure = () => {
      const bottom = copy.getBoundingClientRect().bottom - section.getBoundingClientRect().top

      section.style.setProperty('--gr-copy-bottom', `${Math.round(bottom)}px`)
    }

    const observer = new ResizeObserver(measure)

    observer.observe(copy)
    observer.observe(section)
    measure()
    document.fonts?.ready.then(measure)

    return () => observer.disconnect()
  }, [])

  return (
    <section
      ref={sectionRef}
      aria-labelledby='gr-title'
      className='relative isolate min-h-[calc(var(--gr-copy-bottom,600px)_+_40px_+_var(--gr-phone)*2.07_+_36px)] overflow-hidden rounded-b-[28px] bg-(--gr-panel) after:pointer-events-none after:absolute after:inset-0 after:z-1 after:bg-[url(data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHdpZHRoPScxNjAnIGhlaWdodD0nMTYwJz48ZmlsdGVyIGlkPSduJz48ZmVUdXJidWxlbmNlIHR5cGU9J2ZyYWN0YWxOb2lzZScgYmFzZUZyZXF1ZW5jeT0nMC45JyBudW1PY3RhdmVzPScyJyBzdGl0Y2hUaWxlcz0nc3RpdGNoJy8+PGZlQ29sb3JNYXRyaXggdmFsdWVzPScwIDAgMCAwIDAuMzUgMCAwIDAgMCAwLjMgMCAwIDAgMCAwLjIyIDAgMCAwIDAuMDkgMCcvPjwvZmlsdGVyPjxyZWN0IHdpZHRoPScxMDAlJyBoZWlnaHQ9JzEwMCUnIGZpbHRlcj0ndXJsKCNuKScvPjwvc3ZnPg==)] md:h-dvh md:min-h-[720px] lg:min-h-[680px] lg:rounded-b-[40px]'
    >
      <CityStage reduceMotion={reduceMotion} start={start} />

      <div className='pointer-events-none relative px-3 pt-[calc(var(--gr-nav)+28px)] sm:px-4 md:flex md:h-full md:items-center md:pt-[calc(var(--gr-nav)*0.6)] lg:px-5'>
        <div className={cn('w-full', INSET)}>
          <div ref={copyRef} className={CONTAINER}>
            <HeroCopy reduceMotion={reduceMotion} start={start} />
          </div>
        </div>
      </div>
    </section>
  )
}

const HeroSection52 = () => {
  return (
    <>
      <link rel='preconnect' href='https://fonts.googleapis.com' />
      <link rel='preconnect' href='https://fonts.gstatic.com' crossOrigin='anonymous' />
      <link rel='stylesheet' href={FONTS_URL} precedence='default' />
      <style href='hero-section-52-keyframes' precedence='default'>
        {KEYFRAMES}
      </style>
      <MotionProvider>
        <IntroSplash />
        <main>
          <HeroSection />
        </main>
      </MotionProvider>
    </>
  )
}

export default HeroSection52
