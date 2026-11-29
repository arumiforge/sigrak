'use client'

// React Imports
import { Fragment, useCallback, useEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'

// Third-party Imports
import {
  LazyMotion,
  animate,
  domAnimation,
  m,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform
} from 'motion/react'
import type { MotionStyle } from 'motion/react'

// Util Imports
import { cn } from '@/lib/utils'

// Component Imports
import { Button } from '@/components/ui/button'
import FeaturedBook from '@/components/shadcn-studio/blocks/hero-section-50/featured-book'
import HeroNavbar from '@/components/shadcn-studio/blocks/hero-section-50/header'
import { InkCursor, InkFilters, InkSplash } from '@/components/shadcn-studio/blocks/hero-section-50/ink-effects'
import TomorrowLetter from '@/components/shadcn-studio/blocks/hero-section-50/tomorrow-letter'

// Config Imports
import {
  DISPLAY,
  EASE_OUT,
  IMAGES,
  INTRO,
  IntroContext,
  MASK_INSIDE,
  MASK_OUTSIDE,
  MEDIA,
  MOTION,
  NAME,
  OnScreenContext,
  SANS,
  SOCIAL_LINKS,
  reveal,
  useIntroStarted,
  useMediaQuery
} from '@/components/shadcn-studio/blocks/hero-section-50/data'

const FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Figtree:wght@300;400;500;600&family=IBM+Plex+Mono:wght@400&family=Inter:opsz,wght@32,900&display=swap'

const KEYFRAMES = `
@keyframes el-breathe{0%{opacity:.55;transform:scale(1)}70%,100%{opacity:0;transform:scale(3)}}
@keyframes el-caret{50%{opacity:0}}
`

const DEPTH_SPRING = { stiffness: 50, damping: 18, mass: 0.9 }

const SPOT_SPRING = { stiffness: 380, damping: 36, mass: 0.6 }

const WRITTEN = {
  hidden: { opacity: 0, transform: 'translateY(0.45em)', clipPath: 'inset(0% 0% 100% 0%)' },
  shown: { opacity: 1, transform: 'translateY(0em)', clipPath: 'inset(-20% -5% -35% -5%)' }
}

const LAYER =
  'contents lg:[@media(min-aspect-ratio:5/4)]:pointer-events-none lg:[@media(min-aspect-ratio:5/4)]:absolute lg:[@media(min-aspect-ratio:5/4)]:inset-0 lg:[@media(min-aspect-ratio:5/4)]:block'

const NAME_LINE =
  'font-black uppercase [--el-mask-y:0.015em] lg:[@media(min-aspect-ratio:5/4)]:static lg:[@media(min-aspect-ratio:5/4)]:block lg:[@media(min-aspect-ratio:5/4)]:[--el-mask-y:0.115em] lg:[@media(min-aspect-ratio:5/4)]:leading-none relative flex flex-col leading-[0.8]'

const FIRST_LINE =
  'ml-[-0.039em] text-[27.4cqw] tracking-[0.02em] lg:[@media(min-aspect-ratio:5/4)]:absolute lg:[@media(min-aspect-ratio:5/4)]:top-[calc(var(--el-top)_-_0.136em)] lg:[@media(min-aspect-ratio:5/4)]:left-[-0.039em] lg:[@media(min-aspect-ratio:5/4)]:m-0 lg:[@media(min-aspect-ratio:5/4)]:text-[length:calc(302*var(--el-u))] lg:[@media(min-aspect-ratio:5/4)]:whitespace-nowrap'

const LAST_LINE =
  'mr-[-0.05em] self-end text-[22.3cqw] tracking-[0.02em] lg:[@media(min-aspect-ratio:5/4)]:absolute lg:[@media(min-aspect-ratio:5/4)]:top-[calc(var(--el-last-top)_-_0.136em)] lg:[@media(min-aspect-ratio:5/4)]:right-[-0.05em] lg:[@media(min-aspect-ratio:5/4)]:m-0 lg:[@media(min-aspect-ratio:5/4)]:text-[length:calc(225*var(--el-u))] lg:[@media(min-aspect-ratio:5/4)]:whitespace-nowrap'

const PORTRAIT =
  'absolute top-[9cqw] left-[-3cqw] z-1 h-[calc(100%-9cqw)] w-auto max-w-none lg:[@media(min-aspect-ratio:5/4)]:top-[calc(100%_-_var(--el-portrait-h))] lg:[@media(min-aspect-ratio:5/4)]:left-(--el-portrait-left) lg:[@media(min-aspect-ratio:5/4)]:z-2 lg:[@media(min-aspect-ratio:5/4)]:h-(--el-portrait-h)'

// Splitting a word into letters drops the font's kerning between them, so each pair's kerning is measured once the font has loaded and given back as a margin
const measureKerning = (element: HTMLElement, text: string) => {
  const context = document.createElement('canvas').getContext('2d')

  if (!context) return []

  const style = getComputedStyle(element)
  const shown = style.textTransform === 'uppercase' ? text.toUpperCase() : text

  context.font = `${style.fontWeight} 100px ${style.fontFamily}`

  const width = (value: string) => context.measureText(value).width

  return [...shown].map((letter, index) => {
    const next = shown[index + 1]

    return next ? (width(letter + next) - width(letter) - width(next)) / 100 : 0
  })
}

type MaskedWordProps = {
  text: string
  delay: number
  from: 'below' | 'above'
  reverse?: boolean
}

const MaskedWord = ({ text, delay, from, reverse = false }: MaskedWordProps) => {
  const [kerning, setKerning] = useState<number[]>([])

  const wordRef = useRef<HTMLSpanElement>(null)

  const reduceMotion = useReducedMotion()
  const started = useIntroStarted()

  const letters = [...text]
  const offset = from === 'below' ? '105%' : '-105%'

  useEffect(() => {
    let active = true

    document.fonts.ready.then(() => {
      if (active && wordRef.current) setKerning(measureKerning(wordRef.current, text))
    })

    return () => {
      active = false
    }
  }, [text])

  return (
    <span ref={wordRef} aria-hidden className='inline-block whitespace-nowrap'>
      {letters.map((letter, index) => {
        const order = reverse ? letters.length - 1 - index : index

        return (
          <span
            key={`${letter}-${index}`}
            className='inline-block [clip-path:inset(var(--el-mask-y)_-0.25em)]'
            style={kerning[index] ? { marginRight: `${kerning[index]}em` } : undefined}
          >
            <m.span
              className='inline-block'
              initial={{ transform: `translateY(${offset})` }}
              animate={started ? { transform: 'translateY(0%)' } : undefined}
              transition={reveal(reduceMotion, delay + order * MOTION.letterStagger, 1.05)}
            >
              {letter}
            </m.span>
          </span>
        )
      })}
    </span>
  )
}

const AuthorIntro = () => {
  const reduceMotion = useReducedMotion()
  const started = useIntroStarted()

  const start = MOTION.delays.intro

  return (
    <div className='sm:col-[1] sm:row-[2] lg:[@media(min-aspect-ratio:5/4)]:absolute lg:[@media(min-aspect-ratio:5/4)]:top-[calc(var(--el-last-top)_+_44*var(--el-u))] lg:[@media(min-aspect-ratio:5/4)]:left-0 lg:[@media(min-aspect-ratio:5/4)]:z-3 lg:[@media(min-aspect-ratio:5/4)]:w-[calc(250*var(--el-u))]'>
      <m.p
        className='text-foreground mb-3.5 flex flex-wrap gap-[0.75em] text-[11px] font-medium tracking-[0.2em] uppercase lg:[@media(min-aspect-ratio:5/4)]:mb-[calc(18*var(--el-u))] lg:[@media(min-aspect-ratio:5/4)]:gap-[0.4em_0.55em] lg:[@media(min-aspect-ratio:5/4)]:text-[length:max(10px,calc(11*var(--el-u)))] lg:[@media(min-aspect-ratio:5/4)]:tracking-[0.15em]'
        initial={WRITTEN.hidden}
        animate={started ? WRITTEN.shown : undefined}
        transition={reveal(reduceMotion, start, 0.9)}
      >
        {INTRO.roles.map((role, index) => (
          <Fragment key={role}>
            {index > 0 && (
              <span aria-hidden className='text-primary'>
                /
              </span>
            )}
            <span>{role}</span>
          </Fragment>
        ))}
      </m.p>

      <p className='text-foreground mb-[22px] text-[24px] leading-[1.14] font-medium tracking-[-0.01em] lg:[@media(min-aspect-ratio:5/4)]:mb-[calc(26*var(--el-u))] lg:[@media(min-aspect-ratio:5/4)]:text-[length:max(19px,calc(26*var(--el-u)))] lg:[@media(min-aspect-ratio:5/4)]:leading-[1.12]'>
        {INTRO.headline.map((line, index) => (
          <m.span
            key={line}
            className='block'
            initial={WRITTEN.hidden}
            animate={started ? WRITTEN.shown : undefined}
            transition={reveal(reduceMotion, start + 0.1 + index * 0.09, 1)}
          >
            {line}
          </m.span>
        ))}
      </p>

      <m.hr
        className='bg-primary mb-[22px] h-0.5 w-[52px] origin-left border-0 lg:[@media(min-aspect-ratio:5/4)]:mb-[calc(26*var(--el-u))] lg:[@media(min-aspect-ratio:5/4)]:w-[calc(52*var(--el-u))]'
        initial={{ transform: 'scaleX(0)' }}
        animate={started ? { transform: 'scaleX(1)' } : undefined}
        transition={reveal(reduceMotion, start + 0.45, 0.9)}
      />

      <m.p
        className='text-muted-foreground max-w-[260px] text-[15px] leading-[1.55] font-light lg:[@media(min-aspect-ratio:5/4)]:max-w-[calc(240*var(--el-u))] lg:[@media(min-aspect-ratio:5/4)]:text-[length:max(14px,calc(15.5*var(--el-u)))] lg:[@media(min-aspect-ratio:5/4)]:leading-[1.6] lg:[@media(min-aspect-ratio:5/4)]:text-pretty'
        initial={{ opacity: 0, transform: 'translateY(10px)' }}
        animate={started ? { opacity: 1, transform: 'translateY(0px)' } : undefined}
        transition={reveal(reduceMotion, start + 0.55, 0.9)}
      >
        {INTRO.description}
      </m.p>
    </div>
  )
}

const SocialLinks = () => {
  const reduceMotion = useReducedMotion()
  const started = useIntroStarted()

  const enter = (step: number) => reveal(reduceMotion, MOTION.delays.socials + step * 0.07, 0.8)

  return (
    <ul
      aria-label='Social links'
      className='text-foreground flex items-center gap-2.5 text-[14px] sm:col-[1/-1] sm:row-[4] lg:gap-2 lg:text-[13px] lg:[@media(min-aspect-ratio:5/4)]:absolute lg:[@media(min-aspect-ratio:5/4)]:top-[max(var(--el-last-top)_+_44*var(--el-u)_+_max(305*var(--el-u),280px),100%_-_78*var(--el-u)_-_40px)] lg:[@media(min-aspect-ratio:5/4)]:left-0 lg:[@media(min-aspect-ratio:5/4)]:z-3 lg:[@media(min-aspect-ratio:5/4)]:text-[length:max(13px,calc(13*var(--el-u)))]'
    >
      {SOCIAL_LINKS.map((link, index) => (
        <Fragment key={link.label}>
          {index > 0 && (
            <m.li
              aria-hidden
              className='text-primary'
              initial={{ opacity: 0 }}
              animate={started ? { opacity: 1 } : undefined}
              transition={enter(index * 2 - 1)}
            >
              /
            </m.li>
          )}
          <m.li
            initial={{ opacity: 0, transform: 'translateY(8px)' }}
            animate={started ? { opacity: 1, transform: 'translateY(0px)' } : undefined}
            transition={enter(index * 2)}
          >
            <Button
              variant='ghost'
              size='sm'
              nativeButton={false}
              render={<a href={link.href} />}
              className={cn(
                'relative h-auto min-h-10 gap-0 rounded-none border-0 bg-transparent p-0! text-[length:inherit] leading-[1.5] font-normal text-inherit after:absolute after:inset-x-0 after:bottom-[calc(50%-0.95em)] after:h-px after:origin-right after:scale-x-0 after:bg-current after:transition-transform after:duration-450 hover:bg-transparent hover:after:origin-left hover:after:scale-x-100',
                EASE_OUT,
                'after:ease-[cubic-bezier(0.16,1,0.3,1)]'
              )}
            >
              {link.label}
            </Button>
          </m.li>
        </Fragment>
      ))}
    </ul>
  )
}

const HeroSection = () => {
  const [opened, setOpened] = useState(false)
  const [spotReady, setSpotReady] = useState(false)
  const [onScreen, setOnScreen] = useState(true)

  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLDivElement>(null)
  const spotOpenRef = useRef(false)

  const reduceMotion = useReducedMotion()
  const finePointer = useMediaQuery(MEDIA.finePointer)
  const composition = useMediaQuery(MEDIA.composition)
  const prefersReduced = useMediaQuery(MEDIA.reducedMotion)
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const depthX = useSpring(pointerX, DEPTH_SPRING)
  const depthY = useSpring(pointerY, DEPTH_SPRING)
  const firstX = useTransform(depthX, value => value * -MOTION.depth.first)
  const firstY = useTransform(depthY, value => value * -MOTION.depth.first * 0.4)
  const lastX = useTransform(depthX, value => value * -MOTION.depth.last)
  const lastY = useTransform(depthY, value => value * -MOTION.depth.last * 0.3)
  const portraitX = useTransform(depthX, value => value * MOTION.depth.portrait)

  const spotX = useMotionValue(0)
  const spotY = useMotionValue(0)
  const spotRadius = useMotionValue(0)
  const spotCentreX = useSpring(spotX, SPOT_SPRING)
  const spotCentreY = useSpring(spotY, SPOT_SPRING)
  const spotXVar = useMotionTemplate`${spotCentreX}px`
  const spotYVar = useMotionTemplate`${spotCentreY}px`
  const spotRadiusVar = useMotionTemplate`${spotRadius}px`

  const { delays, spotlight } = MOTION
  const depthActive = finePointer && !reduceMotion
  const spotActive = depthActive && composition && spotReady
  const started = opened || prefersReduced
  const cursorActive = finePointer && !prefersReduced

  // CSS variables the layer masks read; Motion writes them without re-rendering, though its types omit them
  const spotStyle = { '--el-spot-x': spotXVar, '--el-spot-y': spotYVar, '--el-spot-r': spotRadiusVar } as MotionStyle

  useEffect(() => {
    if (!started) return

    const timer = window.setTimeout(() => setSpotReady(true), spotlight.readyAfter * 1000)

    return () => window.clearTimeout(timer)
  }, [started, spotlight.readyAfter])

  useEffect(() => {
    const section = sectionRef.current

    if (!section) return

    let visible = true

    const update = () => setOnScreen(visible && !document.hidden)

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    })

    observer.observe(section)
    document.addEventListener('visibilitychange', update)

    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  const handleSplashOpen = useCallback(() => setOpened(true), [])

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    if (!depthActive) return

    pointerX.set((event.clientX / window.innerWidth) * 2 - 1)
    pointerY.set((event.clientY / window.innerHeight) * 2 - 1)

    if (!spotActive || !canvasRef.current) return

    const rect = canvasRef.current.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top

    if (!spotOpenRef.current) {
      spotOpenRef.current = true

      if (spotRadius.get() < 1) {
        spotCentreX.jump(x)
        spotCentreY.jump(y)
      }

      animate(spotRadius, spotlight.radius, { duration: 0.6, ease: MOTION.ease })
    }

    spotX.set(x)
    spotY.set(y)
  }

  const handlePointerLeave = () => {
    pointerX.set(0)
    pointerY.set(0)
    spotOpenRef.current = false
    animate(spotRadius, 0, { duration: 0.45, ease: MOTION.ease })
  }

  return (
    <section
      ref={sectionRef}
      id='top'
      aria-label={`${NAME.first} ${NAME.last}`}
      className={cn(
        'bg-background text-foreground @container relative min-h-svh overflow-clip subpixel-antialiased [--el-gutter:16px] [--el-nav-h:84px] [--el-w:min(100cqw_-_2_*_var(--el-gutter),1440px)] [text-rendering:auto] sm:[--el-gutter:24px] lg:[--el-gutter:40px] lg:[@media(min-aspect-ratio:5/4)]:grid lg:[@media(min-aspect-ratio:5/4)]:grid-rows-[auto_1fr]',
        SANS,
        cursorActive && 'cursor-none **:cursor-none'
      )}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <InkFilters />
      {cursorActive && <InkCursor />}
      {!prefersReduced && <InkSplash onOpen={handleSplashOpen} />}

      <IntroContext.Provider value={started}>
        <HeroNavbar />

        <div className='mx-auto w-(--el-w) pt-3 pb-10 lg:[@media(min-aspect-ratio:5/4)]:relative lg:[@media(min-aspect-ratio:5/4)]:min-h-[calc(var(--el-w)*621/1600+40px)] lg:[@media(min-aspect-ratio:5/4)]:p-0'>
          <m.div
            ref={canvasRef}
            className='grid grid-cols-[minmax(0,1fr)] gap-y-10 sm:grid-cols-2 sm:gap-x-8 lg:[@media(min-aspect-ratio:5/4)]:[container-type:size] lg:[@media(min-aspect-ratio:5/4)]:absolute lg:[@media(min-aspect-ratio:5/4)]:inset-0 lg:[@media(min-aspect-ratio:5/4)]:block lg:[@media(min-aspect-ratio:5/4)]:[--el-head:calc(55*var(--el-u))] lg:[@media(min-aspect-ratio:5/4)]:[--el-last-base:calc(var(--el-top)_+_406*var(--el-u))] lg:[@media(min-aspect-ratio:5/4)]:[--el-last-top:calc(var(--el-top)_+_242*var(--el-u))] lg:[@media(min-aspect-ratio:5/4)]:[--el-portrait-h:min(100cqh_-_var(--el-top)_-_var(--el-head),var(--el-portrait-max))] lg:[@media(min-aspect-ratio:5/4)]:[--el-portrait-left:max(100cqw_-_1070*var(--el-u),221px)] lg:[@media(min-aspect-ratio:5/4)]:[--el-portrait-max:max(738*var(--el-u),640px)] lg:[@media(min-aspect-ratio:5/4)]:[--el-slack:max(0px,100cqh_-_685*var(--el-u))] lg:[@media(min-aspect-ratio:5/4)]:[--el-top:max(10*var(--el-u)_+_var(--el-slack)*0.15,100cqh_-_var(--el-portrait-max)_-_var(--el-head))] lg:[@media(min-aspect-ratio:5/4)]:[--el-u:max(min(100cqw/1280,(100cqh_-_40px)/621),100cqw/1600)]'
            style={spotStyle}
          >
            <div className='[container-type:inline-size] relative after:mt-[3cqw] after:ml-auto after:block after:h-[60cqw] after:w-[64cqw] after:rounded-t-[10px] after:bg-(--el-paper) sm:col-[1/-1] sm:row-[1] sm:after:h-[48cqw] lg:[@media(min-aspect-ratio:5/4)]:contents lg:[@media(min-aspect-ratio:5/4)]:after:hidden'>
              <div className={cn(LAYER, 'z-0', MASK_OUTSIDE)}>
                <h1 className={cn(NAME_LINE, DISPLAY)}>
                  <span className='sr-only'>{`${NAME.first} ${NAME.last}`}</span>

                  <m.span className={cn(FIRST_LINE, 'text-primary')} style={{ x: firstX, y: firstY }}>
                    <MaskedWord text={NAME.first} delay={delays.first} from='below' />
                  </m.span>
                  <m.span className={cn(LAST_LINE, 'text-foreground')} style={{ x: lastX, y: lastY }}>
                    <MaskedWord text={NAME.last} delay={delays.last} from='above' reverse />
                  </m.span>
                </h1>
              </div>

              {spotActive && (
                <div aria-hidden className={cn(LAYER, 'z-0', MASK_INSIDE)}>
                  <div className={cn(NAME_LINE, DISPLAY)}>
                    <m.span
                      className={cn(FIRST_LINE, 'text-primary [filter:url(#el-ink-outline)]')}
                      style={{ x: firstX, y: firstY }}
                    >
                      {NAME.first}
                    </m.span>
                    <m.span
                      className={cn(LAST_LINE, 'text-foreground [filter:url(#el-ink-outline)]')}
                      style={{ x: lastX, y: lastY }}
                    >
                      {NAME.last}
                    </m.span>
                  </div>
                </div>
              )}

              <div className={cn(LAYER, 'lg:[@media(min-aspect-ratio:5/4)]:z-2', MASK_OUTSIDE)}>
                <m.img
                  src={IMAGES.portrait.src}
                  alt={IMAGES.portrait.alt}
                  width={IMAGES.portrait.width}
                  height={IMAGES.portrait.height}
                  fetchPriority='high'
                  decoding='async'
                  className={cn(PORTRAIT, 'origin-bottom')}
                  style={{ x: portraitX }}
                  initial={{ clipPath: 'inset(100% 0% 0% 0%)', scale: 1.06 }}
                  animate={started ? { clipPath: 'inset(0% 0% 0% 0%)', scale: 1 } : undefined}
                  transition={reveal(reduceMotion, delays.portrait, 1.3)}
                />
              </div>

              {spotActive && (
                <div aria-hidden className={cn(LAYER, 'lg:[@media(min-aspect-ratio:5/4)]:z-2', MASK_INSIDE)}>
                  <m.img
                    src={IMAGES.portrait.src}
                    alt=''
                    width={IMAGES.portrait.width}
                    height={IMAGES.portrait.height}
                    decoding='async'
                    className={cn(PORTRAIT, '[filter:url(#el-ink-duotone)]')}
                    style={{ x: portraitX }}
                  />
                </div>
              )}
            </div>

            <AuthorIntro />
            <OnScreenContext.Provider value={onScreen}>
              <TomorrowLetter />
              <FeaturedBook />
            </OnScreenContext.Provider>
            <SocialLinks />
          </m.div>
        </div>
      </IntroContext.Provider>
    </section>
  )
}

const HeroSection50 = () => {
  return (
    <LazyMotion features={domAnimation}>
      <link rel='preconnect' href='https://fonts.googleapis.com' />
      <link rel='preconnect' href='https://fonts.gstatic.com' crossOrigin='anonymous' />
      <link rel='stylesheet' href={FONTS_URL} precedence='default' />
      <style href='hero-section-50-keyframes' precedence='default'>
        {KEYFRAMES}
      </style>
      <HeroSection />
    </LazyMotion>
  )
}

export default HeroSection50
