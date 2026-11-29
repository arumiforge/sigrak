'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'
import type { ComponentType, SVGProps } from 'react'

// Third-party Imports
import { motion, MotionConfig } from 'motion/react'

// Type Imports
import type { DoodleType } from '@/components/shadcn-studio/blocks/hero-section-47/data'

// Component Imports
import { Button } from '@/components/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import FormulaBoard from '@/components/shadcn-studio/blocks/hero-section-47/formula-board'

// Config Imports
import { DOODLES } from '@/components/shadcn-studio/blocks/hero-section-47/data'

type LinkType = { label: string; href: string }

type Props = {
  headline: string
  accent: string
  subtext: string
  primaryCta: LinkType
  secondaryCta: LinkType
}

const DoodleCircle = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox='0 0 84 84' fill='none' aria-hidden {...props}>
    <circle cx='42' cy='42' r='30' stroke='currentColor' strokeWidth='1.3' />
    <path d='M4 42 H80 M42 4 V80' stroke='currentColor' strokeWidth='0.8' strokeDasharray='2 4' />
    <path d='M42 42 L63 21' stroke='currentColor' strokeWidth='1.3' strokeLinecap='round' />
    <circle cx='63' cy='21' r='2.4' fill='currentColor' />
    <path d='M54 42 A12 12 0 0 0 50.5 33.5' stroke='currentColor' strokeWidth='1' />
    <text x='56' y='38' fill='currentColor' fontFamily='serif' fontStyle='italic' fontSize='9'>
      θ
    </text>
    <text x='48' y='26' fill='currentColor' fontFamily='serif' fontStyle='italic' fontSize='10'>
      r
    </text>
  </svg>
)

const DoodleParabola = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox='0 0 92 76' fill='none' aria-hidden {...props}>
    <path d='M6 66 H88 M46 72 V4' stroke='currentColor' strokeWidth='0.9' strokeLinecap='round' />
    <path d='M84 63 l4 3 -4 3 M43 8 l3 -4 3 4' stroke='currentColor' strokeWidth='0.9' strokeLinejoin='round' />
    <path d='M14 10 Q46 106 78 10' stroke='currentColor' strokeWidth='1.3' strokeLinecap='round' />
    <circle cx='46' cy='58' r='2.2' fill='currentColor' />
    <text x='80' y='60' fill='currentColor' fontFamily='serif' fontStyle='italic' fontSize='10'>
      x
    </text>
    <text x='50' y='12' fill='currentColor' fontFamily='serif' fontStyle='italic' fontSize='10'>
      y
    </text>
  </svg>
)

const DoodleTriangle = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox='0 0 96 76' fill='none' aria-hidden {...props}>
    <path d='M8 66 H86 V12 Z' stroke='currentColor' strokeWidth='1.3' strokeLinejoin='round' />
    <path d='M78 66 V58 H86' stroke='currentColor' strokeWidth='1' />
    <path d='M30 66 A22 22 0 0 0 26 54' stroke='currentColor' strokeWidth='1' />
    <text x='34' y='62' fill='currentColor' fontFamily='serif' fontStyle='italic' fontSize='10'>
      θ
    </text>
    <text x='44' y='75' fill='currentColor' fontFamily='serif' fontStyle='italic' fontSize='11'>
      a
    </text>
    <text x='90' y='42' fill='currentColor' fontFamily='serif' fontStyle='italic' fontSize='11'>
      b
    </text>
    <text x='38' y='34' fill='currentColor' fontFamily='serif' fontStyle='italic' fontSize='11'>
      c
    </text>
  </svg>
)

const DoodleVectors = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox='0 0 92 70' fill='none' aria-hidden {...props}>
    <path d='M30 12 L84 26 M58 54 L84 26' stroke='currentColor' strokeWidth='0.9' strokeDasharray='2 4' />
    <path d='M4 40 L30 12 M4 40 L58 54 M4 40 L84 26' stroke='currentColor' strokeWidth='1.3' strokeLinecap='round' />
    <path
      d='M24 13 l6 -1 -1 6 M51 50 l7 4 -6 3 M77 24 l7 2 -5 5'
      stroke='currentColor'
      strokeWidth='1.1'
      strokeLinecap='round'
      strokeLinejoin='round'
    />
    <text x='8' y='22' fill='currentColor' fontFamily='serif' fontStyle='italic' fontWeight='600' fontSize='11'>
      u
    </text>
    <text x='26' y='62' fill='currentColor' fontFamily='serif' fontStyle='italic' fontWeight='600' fontSize='11'>
      v
    </text>
  </svg>
)

const WaveLine = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox='0 0 200 20' preserveAspectRatio='none' fill='none' aria-hidden {...props}>
    <path
      d='M0 10 Q12.5 1 25 10 T50 10 T75 10 T100 10 T125 10 T150 10 T175 10 T200 10'
      stroke='currentColor'
      strokeWidth='2.2'
      strokeLinecap='round'
      vectorEffect='non-scaling-stroke'
    />
  </svg>
)

// Loaded with a <link> React hoists into <head>: a CSS @import in globals.css would land after Tailwind's expanded
// rules, where @import is invalid
const FONTS_URL =
  'https://fonts.googleapis.com/css2?family=DM+Mono&family=Rethink+Sans:wght@400;500;600&family=STIX+Two+Text:ital@0;1&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;1,8..60,400&display=swap'

// Times New Roman and Arial resized to Source Serif 4's and Rethink Sans's metrics, so text keeps its size and wrapping
// when the real fonts swap in. A <style> rather than registry CSS, which can't hold several @font-face rules
const FALLBACK_FACES = `
@font-face { font-family: 'Axm Serif Fallback'; src: local('Times New Roman'); font-style: normal; font-weight: 400 700; size-adjust: 101.96%; ascent-override: 102%; descent-override: 33.35%; line-gap-override: 0%; }
@font-face { font-family: 'Axm Serif Fallback'; src: local('Times New Roman Italic'); font-style: italic; font-weight: 400 700; size-adjust: 97.45%; ascent-override: 106.72%; descent-override: 34.89%; line-gap-override: 0%; }
@font-face { font-family: 'Axm Sans Fallback'; src: local('Arial'); font-weight: 400 500; size-adjust: 103.55%; ascent-override: 95.61%; descent-override: 29.94%; line-gap-override: 0%; }
@font-face { font-family: 'Axm Sans Fallback'; src: local('Arial Bold'); font-weight: 600 700; size-adjust: 93.46%; ascent-override: 105.93%; descent-override: 33.17%; line-gap-override: 0%; }
`

const HEADLINE_STYLES = ['normal', 'italic']

// Holds the entrance until the headline's Source Serif 4 faces have loaded, or 1.2s at most, so it rises in its own
// typeface instead of swapping in after. Reads the FontFaceSet rather than fonts.check(), which reports true before
// the Google stylesheet has declared any faces
const useHeadlineFontReady = () => {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const fonts = document.fonts
    let done = false

    const release = () => {
      if (done) return
      done = true
      setReady(true)
    }

    const check = () => {
      const faces = Array.from(fonts as unknown as Iterable<FontFace>)

      const loaded = HEADLINE_STYLES.every(style =>
        faces.some(
          face =>
            face.family.replace(/["']/g, '') === 'Source Serif 4' && face.style === style && face.status === 'loaded'
        )
      )

      if (loaded) release()
    }

    const timer = window.setTimeout(release, 1200)

    if (!fonts) {
      window.setTimeout(release, 0)

      return () => window.clearTimeout(timer)
    }

    fonts.addEventListener('loadingdone', check)
    void Promise.resolve().then(check)

    return () => {
      window.clearTimeout(timer)
      fonts.removeEventListener('loadingdone', check)
    }
  }, [])

  return ready
}

const RISE = [0.16, 1, 0.3, 1] as const
const SLIDE = 'transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]'

const SKETCHES: Record<Exclude<DoodleType['kind'], 'formula'>, ComponentType<SVGProps<SVGSVGElement>>> = {
  triangle: DoodleTriangle,
  circle: DoodleCircle,
  parabola: DoodleParabola,
  vectors: DoodleVectors
}

// Web Animations rather than Motion: the float needs a negative delay so each doodle starts mid-cycle, and both
// animations sit on the document timeline from page load, the same phase a CSS animation would have
const Doodle = ({ doodle, index, ready }: { doodle: DoodleType; index: number; ready: boolean }) => {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = ref.current

    if (!element || !ready || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const fade = element.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 1200,
      delay: (0.8 + index * 0.06) * 1000,
      easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
      fill: 'both'
    })

    const float = element.animate([{ translate: '-50% calc(-50% - 4px)' }, { translate: '-50% calc(-50% + 4px)' }], {
      duration: 7000,
      delay: index * -1300,
      easing: 'ease-in-out',
      iterations: Infinity,
      direction: 'alternate'
    })

    fade.startTime = 0
    float.startTime = 0

    return () => {
      fade.cancel()
      float.cancel()
    }
  }, [index, ready])

  const Sketch = doodle.kind === 'formula' ? null : SKETCHES[doodle.kind]

  return (
    <div
      ref={ref}
      className='absolute -translate-1/2 opacity-0 motion-reduce:opacity-100'
      style={{ left: `${doodle.x}%`, top: `${doodle.y}%`, rotate: `${doodle.tilt}deg` }}
    >
      {Sketch ? (
        <Sketch className='block h-auto' style={{ width: doodle.size }} />
      ) : (
        <span className='text-foreground/30 block font-["STIX_Two_Text","Times_New_Roman",serif] text-[18px] whitespace-nowrap italic'>
          {doodle.text}
        </span>
      )}
    </div>
  )
}

const RISE_FROM = { opacity: 0, y: 22, filter: 'blur(6px)' }

const rise = (delay: number, ready: boolean) => ({
  initial: RISE_FROM,
  animate: ready ? { opacity: 1, y: 0, filter: 'blur(0px)' } : RISE_FROM,
  transition: { duration: 0.8, delay, ease: RISE }
})

const HeroSection = ({ headline, accent, subtext, primaryCta, secondaryCta }: Props) => {
  const [before, after] = headline.split(accent)
  const ready = useHeadlineFontReady()

  return (
    <MotionConfig reducedMotion='user'>
      <link rel='preconnect' href='https://fonts.googleapis.com' />
      <link rel='preconnect' href='https://fonts.gstatic.com' crossOrigin='anonymous' />
      <link rel='stylesheet' href={FONTS_URL} precedence='default' />
      <style href='hero-section-47-fallback-faces' precedence='default'>
        {FALLBACK_FACES}
      </style>
      <section
        aria-labelledby='hero-47-title'
        className='text-foreground relative isolate flex flex-1 flex-col overflow-clip'
      >
        <div className='relative flex flex-col items-center px-6 pt-7 text-center sm:px-10 lg:px-[72px] lg:pt-[clamp(8px,3dvh,36px)] lg:[@media(max-height:780px)]:pt-1'>
          <div
            aria-hidden
            className='text-foreground/24 pointer-events-none absolute inset-0 -z-10 hidden min-[1100px]:block'
          >
            {DOODLES.map((doodle, index) => (
              <Doodle key={index} doodle={doodle} index={index} ready={ready} />
            ))}
          </div>

          <motion.h1
            id='hero-47-title'
            {...rise(0, ready)}
            className='text-foreground font-["Source_Serif_4","Axm_Serif_Fallback",ui-serif,Georgia,serif] text-[length:clamp(3rem,min(1.4rem_+_6vw,11.5dvh),7.25rem)] leading-[0.95] font-normal tracking-[-0.04em] text-balance'
          >
            {before}
            <span className='text-primary relative inline-block pr-[0.06em] italic'>
              {accent}
              <motion.span
                aria-hidden
                initial={{ clipPath: 'inset(0 100% 0 0)' }}
                animate={{ clipPath: ready ? 'inset(0 0% 0 0)' : 'inset(0 100% 0 0)' }}
                transition={{ duration: 1, delay: 0.55, ease: RISE }}
                className='absolute inset-x-0 -bottom-[0.06em] h-[0.16em] overflow-hidden'
              >
                <motion.span
                  animate={{ x: ['0%', '-50%'] }}
                  transition={{ duration: 3.2, ease: 'linear', repeat: Infinity }}
                  className='block h-full w-[200%]'
                >
                  <WaveLine className='block size-full' />
                </motion.span>
              </motion.span>
            </span>
            {after}
          </motion.h1>

          <motion.p
            {...rise(0.1, ready)}
            className='text-muted-foreground mt-5 max-w-[39rem] text-[16px] leading-relaxed text-balance sm:text-[18px]'
          >
            {subtext}
          </motion.p>

          <div className='mt-8 flex flex-wrap items-center justify-center gap-2 sm:gap-3'>
            <motion.div {...rise(0.2, ready)} className='flex'>
              <Button
                size='sm'
                asChild
                className='group text-primary-foreground focus-visible:outline-primary relative isolate h-12 gap-2 overflow-hidden rounded-full border-0 bg-[linear-gradient(180deg,color-mix(in_srgb,var(--primary)_86%,var(--background)),var(--primary))] pr-1 pl-4 text-[14px] leading-[1.5] font-semibold shadow-[inset_0_1px_0_rgb(255_255_255/0.22),inset_0_-1px_0_rgb(0_0_0/0.14),0_1px_2px_color-mix(in_srgb,var(--primary)_45%,transparent),0_14px_32px_-12px_color-mix(in_srgb,var(--primary)_65%,transparent)] transition-shadow duration-300 ease-[ease] before:absolute before:inset-0 before:-z-10 before:-translate-x-[110%] before:bg-[linear-gradient(105deg,transparent_30%,rgb(255_255_255/0.2)_50%,transparent_70%)] before:transition-transform before:duration-800 before:ease-[cubic-bezier(0.22,1,0.36,1)] hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.26),inset_0_-1px_0_rgb(0_0_0/0.14),0_1px_2px_color-mix(in_srgb,var(--primary)_45%,transparent),0_20px_40px_-14px_color-mix(in_srgb,var(--primary)_75%,transparent)] hover:before:translate-x-[110%] focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 active:not-aria-[haspopup]:translate-y-0 sm:h-[52px] sm:gap-3.5 sm:pr-1.5 sm:pl-6 sm:text-[15px]'
              >
                <motion.a href={primaryCta.href} whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
                  {primaryCta.label}
                  <span className='bg-primary-foreground/16 relative grid size-8 place-items-center overflow-hidden rounded-full shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--primary-foreground)_22%,transparent)] sm:size-10'>
                    <IconPlaceholder
                      lucide='ArrowRightIcon'
                      tabler='IconArrowRight'
                      hugeicons='ArrowRight02Icon'
                      phosphor='ArrowRightIcon'
                      remixicon='RiArrowRightLine'
                      className={`size-4 group-hover:translate-x-[220%] ${SLIDE}`}
                    />
                    <IconPlaceholder
                      lucide='ArrowRightIcon'
                      tabler='IconArrowRight'
                      hugeicons='ArrowRight02Icon'
                      phosphor='ArrowRightIcon'
                      remixicon='RiArrowRightLine'
                      className={`absolute size-4 -translate-x-[220%] group-hover:translate-x-0 ${SLIDE}`}
                    />
                  </span>
                </motion.a>
              </Button>
            </motion.div>

            <motion.div {...rise(0.26, ready)} className='flex'>
              <Button
                variant='outline'
                size='sm'
                asChild
                className='group bg-background text-foreground hover:text-foreground focus-visible:outline-primary dark:bg-background h-12 gap-1.5 rounded-full border-0 pr-4 pl-3.5 text-[14px] leading-[1.5] font-semibold shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_13%,transparent),0_1px_2px_rgb(17_20_24/0.05)] transition-[box-shadow,background-color] duration-300 ease-[ease] hover:bg-[color-mix(in_srgb,var(--foreground)_3%,var(--background))] hover:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_24%,transparent),0_8px_20px_-12px_rgb(17_20_24/0.3)] focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 active:not-aria-[haspopup]:translate-y-0 sm:h-[52px] sm:gap-2.5 sm:pr-6 sm:pl-5 sm:text-[15px] dark:hover:bg-[color-mix(in_srgb,var(--foreground)_3%,var(--background))]'
              >
                <motion.a href={secondaryCta.href} whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
                  <IconPlaceholder
                    lucide='SigmaIcon'
                    tabler='IconSum'
                    hugeicons='SummationIcon'
                    phosphor='SigmaIcon'
                    remixicon='RiFunctions'
                    className='group-hover:text-foreground size-4 text-(--axm-grey) transition-[color,rotate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-rotate-12'
                  />
                  {secondaryCta.label}
                </motion.a>
              </Button>
            </motion.div>
          </div>
        </div>

        <FormulaBoard ready={ready} />
      </section>
    </MotionConfig>
  )
}

export default HeroSection
