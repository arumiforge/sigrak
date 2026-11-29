'use client'

// React Imports
import { useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties, RefObject } from 'react'

// Third-party Imports
import { animate, MotionConfig } from 'motion/react'

// Util Imports
import { cn } from '@/lib/utils'

// Component Imports
import { Button } from '@/components/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import Header, { SixfoldWordmark } from '@/components/shadcn-studio/blocks/hero-section-49/header'
import type { NavLinkType } from '@/components/shadcn-studio/blocks/hero-section-49/header'
import HeroBackdrop from '@/components/shadcn-studio/blocks/hero-section-49/hero-backdrop'
import WorkflowDemo from '@/components/shadcn-studio/blocks/hero-section-49/workflow-demo'

// Config Imports
import { AGENTS, CUT, DISPLAY, MONO, PRIMARY, SPLASH } from '@/components/shadcn-studio/blocks/hero-section-49/data'

const FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Unbounded:wght@500;700&family=Inter+Tight:wght@400..600&family=Geist+Mono:wght@400;500&display=swap'

// The block's keyframes, hoisted into <head> with the fonts: registry CSS lands in the user's globals.css, and this way
// the block carries its own and installs the same into any React project
const KEYFRAMES = `
@keyframes sf-word-in{from{opacity:0;transform:translateY(.42em);filter:blur(10px)}}
@keyframes sf-fade-up{from{opacity:0;transform:translateY(14px);filter:blur(6px)}}
@keyframes sf-rise-in{from{opacity:0;transform:translateY(16px) scale(.96)}}
@keyframes sf-drop-in{from{opacity:0;transform:translateY(-12px)}}
@keyframes sf-fade-in{from{opacity:0}}
@keyframes sf-sheen{from{translate:-120% 0}to{translate:120% 0}}
@keyframes sf-flow-in{from{opacity:0;translate:0 24px;filter:blur(6px)}}
@keyframes sf-beam-tail{from{stroke-dashoffset:.2}to{stroke-dashoffset:-1}}
@keyframes sf-beam-head{from{stroke-dashoffset:.06}to{stroke-dashoffset:-1.14}}
@keyframes sf-blink{50%{opacity:.35}}
@keyframes sf-flow-ack{0%{opacity:0;scale:.7}35%{opacity:1}100%{opacity:0;scale:1.15}}
@keyframes sf-flow-sync{from{opacity:.9;scale:.9}to{opacity:0;scale:2.2}}
@keyframes sf-flow-done{from{box-shadow:0 0 0 2px color-mix(in srgb,var(--sf-tint) 45%,transparent)}}
@keyframes sf-sc-sweep{from{background-position:100% 0}to{background-position:-50% 0}}
@keyframes sf-sc-pop{from{opacity:0;translate:0 8px;filter:blur(4px)}}
@keyframes sf-sc-generate{0%{filter:blur(18px) saturate(0) brightness(1.5);scale:1.08}60%{filter:blur(4px) saturate(.7) brightness(1.1)}}
@keyframes sf-sc-scan{from{translate:0 -100%}to{translate:0 340%;opacity:0}}
@keyframes sf-sc-footage{to{background-position:100% 100%}}
@keyframes sf-sc-progress{from{scale:0 1}}
@keyframes sf-sc-float{50%{translate:0 -6px}}
@keyframes sf-sc-shimmer{from{background-position:100% 0}to{background-position:-50% 0}}
@keyframes sf-sc-shine{0%{translate:-120% 0}45%,100%{translate:120% 0}}
@keyframes sf-splash-tile{from{opacity:0;scale:.7}}
@keyframes sf-splash-pulse{0%{opacity:0;scale:.8}12%{opacity:1}100%{opacity:0;scale:3.4}}
@keyframes sf-fold-in{from{opacity:0;scale:0 1}}
@keyframes sf-splash-fill{from{scale:0 1}}
`

const FADE_UP = 'animate-[sf-fade-up_0.8s_var(--sf-ease)_var(--sf-delay,0s)_both]'

const TEAM_COLORS = `conic-gradient(from -90deg, ${AGENTS.map(
  (agent, i) => `${agent.tint} ${(i * 360) / AGENTS.length}deg`
).join(', ')}, ${AGENTS[0].tint} 360deg)`

const IRIS_SECONDS = 0.5

type SplashProps = {
  leaving: boolean
  barRef: RefObject<HTMLSpanElement | null>
}

const HeroSplash = ({ leaving, barRef }: SplashProps) => {
  const splashRef = useRef<HTMLDivElement>(null)

  // The iris's radius is a custom property the mask and the ring both read, driven here rather than registered
  useEffect(() => {
    const splash = splashRef.current

    if (!leaving || !splash || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const controls = animate(0, 1.5 * Math.max(window.innerWidth, window.innerHeight), {
      duration: IRIS_SECONDS,
      ease: [0.65, 0, 0.35, 1],
      onUpdate: radius => splash.style.setProperty('--sf-iris', `${radius}px`)
    })

    return () => controls.stop()
  }, [leaving])

  return (
    <div
      ref={splashRef}
      data-leaving={leaving || undefined}
      className='group/splash bg-background pointer-events-none fixed inset-0 z-100 grid place-items-center overflow-hidden [mask-image:radial-gradient(circle_at_50%_50%,transparent_var(--sf-iris),#000_calc(var(--sf-iris)_+_1px))] [--sf-iris:0px] motion-reduce:hidden'
      style={{ '--sf-team-colors': TEAM_COLORS } as CSSProperties}
      aria-hidden
    >
      <div className='absolute inset-0 [background:radial-gradient(34%_30%_at_50%_46%,color-mix(in_srgb,var(--primary)_7%,transparent),transparent_70%),radial-gradient(70%_60%_at_50%_120%,color-mix(in_srgb,var(--primary)_4%,transparent),transparent_70%)]' />

      <div className='relative flex flex-col items-center [transition:opacity_0.28s_ease,scale_0.35s_var(--sf-ease),filter_0.28s_ease] group-data-[leaving]/splash:scale-[1.12] group-data-[leaving]/splash:opacity-0 group-data-[leaving]/splash:[filter:blur(6px)]'>
        <div className='relative'>
          <span className='absolute -inset-x-[25%] -inset-y-[90%] animate-[sf-splash-tile_0.55s_ease-out_0.05s_both] rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--primary)_12%,transparent),transparent)]' />
          <SixfoldWordmark letters className='relative text-[clamp(44px,12vw,68px)]'>
            <span className='absolute inset-0 animate-[sf-splash-pulse_0.6s_cubic-bezier(0.2,0.7,0.3,1)_0.45s_both] rounded-full [mask-image:radial-gradient(closest-side,transparent_calc(100%_-_2px),#000_calc(100%_-_1.5px),transparent)] opacity-0 [background:var(--sf-team-colors)]' />
          </SixfoldWordmark>
        </div>

        <span className='bg-foreground/8 mt-[18px] h-0.5 w-40 overflow-hidden rounded-[2px]'>
          <span
            ref={barRef}
            className='block h-full origin-left animate-[sf-splash-fill_0.9s_cubic-bezier(0.45,0,0.25,1)_0.1s_both] bg-[linear-gradient(to_right,#19c37d,#d97757,#7a9cf5,#b38cfa,#20b8cd,#ffb020)]'
          />
        </span>
      </div>

      <span className='absolute top-1/2 left-1/2 aspect-square w-[calc(var(--sf-iris)_*_2_+_6px)] -translate-x-1/2 -translate-y-1/2 rounded-full [mask-image:radial-gradient(closest-side,transparent_calc(100%_-_3px),#000_calc(100%_-_2.5px),transparent)] opacity-0 transition-opacity duration-200 [background:var(--sf-team-colors)] group-data-[leaving]/splash:opacity-90' />
    </div>
  )
}

type StatCountProps = {
  value: number

  // Seconds after the splash opens before it starts, so it runs as its stat fades in
  delay: number
}

// Seconds the count takes, easing out onto its value
const COUNT_SECONDS = 1.4

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)

const StatCount = ({ value, delay }: StatCountProps) => {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const node = ref.current
    const root = node?.closest('[data-sf-root]')

    if (!node || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const rolls = value < 10
    const steps = rolls ? value + 10 : value
    let frame = 0
    let timer = 0
    let start = 0

    const show = (step: number) => {
      node.textContent = String(rolls ? step % 10 : step)
    }

    const tick = (now: number) => {
      start ||= now

      const t = Math.min(1, (now - start) / (COUNT_SECONDS * 1000))

      show(Math.round(easeOut(t) * steps))

      if (t < 1) frame = requestAnimationFrame(tick)
    }

    const begin = () => {
      timer = window.setTimeout(() => {
        frame = requestAnimationFrame(tick)
      }, delay * 1000)
    }

    show(0)

    // The hero holds still under the splash, so the count starts once the splash has opened
    const observer = new MutationObserver(() => {
      if (root?.hasAttribute('data-splash')) return

      observer.disconnect()
      begin()
    })

    if (root?.hasAttribute('data-splash')) {
      observer.observe(root, { attributes: true, attributeFilter: ['data-splash'] })
    } else {
      begin()
    }

    return () => {
      observer.disconnect()
      window.clearTimeout(timer)
      cancelAnimationFrame(frame)
      show(steps)
    }
  }, [value, delay])

  return <span ref={ref}>{value}</span>
}

type StatType = { value: string; label: string }

type HeroSectionProps = {
  brandHref: string
  navLinks: NavLinkType[]
  navCta: NavLinkType

  headlineLines: string[]
  accentWord: string
  description: string
  primaryCta: { label: string; href: string }

  stats: StatType[]
}

const HeroSection = ({
  brandHref,
  navLinks,
  navCta,
  headlineLines,
  accentWord,
  description,
  primaryCta,
  stats
}: HeroSectionProps) => {
  const [splash, setSplash] = useState<'playing' | 'leaving' | 'done'>('playing')

  const rootRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const page = document.documentElement
    const overflow = page.style.overflow
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (!reduceMotion) page.style.overflow = 'hidden'

    // The splash started playing at first paint, before this ran, so its timers count from how far it has played
    const played = reduceMotion ? 0 : Number(barRef.current?.getAnimations()[0]?.currentTime ?? 0) / 1000
    const at = (seconds: number) => (reduceMotion ? 0 : Math.max(0, seconds - played) * 1000)

    const reveal = window.setTimeout(() => setSplash('leaving'), at(SPLASH.reveal))

    const done = window.setTimeout(() => {
      setSplash('done')
      page.style.overflow = overflow
    }, at(SPLASH.duration))

    return () => {
      window.clearTimeout(reveal)
      window.clearTimeout(done)
      page.style.overflow = overflow
    }
  }, [])

  const handleMeasure = useCallback((height: number) => {
    rootRef.current?.style.setProperty('--sf-nav-space', `${height}px`)
  }, [])

  const wordStart = headlineLines.map((_, i) =>
    headlineLines.slice(0, i).reduce((count, line) => count + line.split(' ').length, 0)
  )

  return (
    <MotionConfig reducedMotion='user'>
      <link rel='preconnect' href='https://fonts.googleapis.com' />
      <link rel='preconnect' href='https://fonts.gstatic.com' crossOrigin='anonymous' />
      <link rel='stylesheet' href={FONTS_URL} precedence='default' />
      <style href='hero-section-49-keyframes' precedence='default'>
        {KEYFRAMES}
      </style>

      {splash !== 'done' && <HeroSplash leaving={splash === 'leaving'} barRef={barRef} />}

      <div
        ref={rootRef}
        data-sf-root
        data-splash={splash === 'playing' || undefined}
        className='bg-background text-foreground relative min-h-dvh font-[family-name:"Inter_Tight",ui-sans-serif,system-ui,sans-serif] antialiased [color-scheme:light] [--sf-ease:cubic-bezier(0.22,1,0.36,1)] [--sf-u:min(1px,100vw/1440,100svh/900)] data-[splash]:**:[animation-play-state:paused]! motion-reduce:**:animate-none! motion-reduce:**:[transition-duration:0.01ms]! data-[splash]:[&_*::after]:[animation-play-state:paused]! motion-reduce:[&_*::after]:animate-none!'
      >
        <HeroBackdrop />
        <Header brandHref={brandHref} navLinks={navLinks} navCta={navCta} onMeasure={handleMeasure} />

        <section
          aria-label='Meet your AI team'
          className='relative flex min-h-[calc(100dvh_-_var(--sf-nav-space,72px))] flex-col overflow-clip lg:justify-center'
        >
          <div className='relative z-10 mx-auto flex w-full max-w-[1280px] flex-1 flex-col px-4 pt-8 pb-14 sm:px-6 lg:h-[min(calc(100svh_-_var(--sf-nav-space,72px)),calc(900px_-_var(--sf-nav-space,72px)))] lg:flex-none lg:px-8 lg:pt-[calc(44*var(--sf-u))] lg:pb-[calc(28*var(--sf-u))]'>
            <div className='flex flex-col items-center gap-[22px] text-center lg:gap-[calc(22*var(--sf-u))]'>
              <h1
                data-clear
                className={cn(
                  'text-[clamp(1.95rem,8.3vw,3rem)] leading-[1.04] tracking-[-0.04em] lg:text-[length:max(30px,calc(60*var(--sf-u)))] lg:leading-[1.02]',
                  DISPLAY
                )}
              >
                {headlineLines.map((line, lineIndex) => (
                  <span key={line} className='block lg:whitespace-nowrap'>
                    {line.split(' ').map((word, i) => (
                      <span key={i}>
                        {i > 0 && ' '}
                        <span
                          className={cn(
                            'inline-block animate-[sf-word-in_0.6s_var(--sf-ease)_calc(0.05s_+_var(--sf-w,0)_*_0.03s)_both]',
                            word === accentWord && 'text-primary'
                          )}
                          style={{ '--sf-w': wordStart[lineIndex] + i } as CSSProperties}
                        >
                          {word}
                        </span>
                      </span>
                    ))}
                  </span>
                ))}
              </h1>

              <div data-clear className='flex flex-col items-center gap-8 lg:gap-[calc(30*var(--sf-u))]'>
                <p
                  className={cn(
                    FADE_UP,
                    'text-muted-foreground max-w-[620px] text-[17px] leading-[1.55] [--sf-delay:0.62s] lg:max-w-[calc(640*var(--sf-u))] lg:text-[length:max(16px,calc(18*var(--sf-u)))]'
                  )}
                >
                  {description}
                </p>

                <div className='flex flex-wrap items-center justify-center gap-x-8 gap-y-6 lg:gap-x-[calc(36*var(--sf-u))]'>
                  <Button
                    variant='ghost'
                    size='sm'
                    asChild
                    style={{ '--sf-delay': '0.78s' } as CSSProperties}
                    className='h-auto animate-[sf-rise-in_0.8s_var(--sf-ease)_var(--sf-delay)_both] gap-0 rounded-none border-0 bg-transparent p-0 text-base leading-[1.5] font-normal [filter:drop-shadow(0_8px_16px_color-mix(in_srgb,var(--primary)_22%,transparent))] transition-[filter] duration-300 ease-[ease] hover:[filter:drop-shadow(0_10px_20px_color-mix(in_srgb,var(--primary)_32%,transparent))] focus-visible:ring-0 active:not-aria-[haspopup]:translate-y-0'
                  >
                    <a href={primaryCta.href}>
                      <span
                        className={cn(
                          CUT,
                          PRIMARY,
                          'inline-flex h-12 items-center gap-3 pr-2 pl-6 text-[15px] leading-[1.5] font-medium after:animate-[sf-sheen_1.1s_var(--sf-ease)_1.5s_1]'
                        )}
                      >
                        {primaryCta.label}
                        <span
                          className={cn(
                            CUT,
                            'grid size-8 place-items-center bg-white/16 transition-transform duration-300 ease-out group-hover/button:translate-x-0.5'
                          )}
                        >
                          <IconPlaceholder
                            lucide='ArrowRightIcon'
                            tabler='IconArrowRight'
                            hugeicons='ArrowRight02Icon'
                            phosphor='ArrowRightIcon'
                            remixicon='RiArrowRightLine'
                            className='size-4'
                            aria-hidden
                          />
                        </span>
                      </span>
                    </a>
                  </Button>

                  <dl className='border-border flex gap-[26px] text-left lg:animate-[sf-fade-in_0.5s_ease_0.86s_both] lg:gap-[calc(28*var(--sf-u))] lg:border-l lg:pl-[calc(32*var(--sf-u))]'>
                    {stats.map((stat, i) => (
                      <div
                        key={stat.label}
                        className={cn(FADE_UP, 'flex flex-col-reverse gap-1.5')}
                        style={{ '--sf-delay': `${0.9 + i * 0.08}s` } as CSSProperties}
                      >
                        <dt
                          className={cn(
                            'text-muted-foreground text-[10px] tracking-[0.08em] whitespace-nowrap uppercase lg:text-[length:max(9px,calc(10*var(--sf-u)))]',
                            MONO
                          )}
                        >
                          {stat.label}
                        </dt>
                        <dd
                          className={cn(
                            'text-[28px] leading-none font-medium tracking-[-0.03em] lg:text-[length:max(22px,calc(28*var(--sf-u)))]',
                            DISPLAY
                          )}
                        >
                          <StatCount value={Number(stat.value)} delay={0.9 + i * 0.08} />
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            </div>

            <div className='relative mt-14 lg:mt-[calc(40*var(--sf-u))] lg:flex lg:min-h-0 lg:flex-1 lg:items-center lg:justify-center'>
              <WorkflowDemo />
            </div>
          </div>
        </section>
      </div>
    </MotionConfig>
  )
}

export default HeroSection
