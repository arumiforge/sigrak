'use client'

// React Imports
import { useEffect, useRef, useState, type ReactNode, type Ref } from 'react'

// Third-party Imports
import { useReducedMotion } from 'motion/react'

// Component Imports
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'

// Util Imports
import { cn } from '@/lib/utils'

/* "Publish in one click": a cursor clicks Publish, the build steps run one by one (with a log and a progress bar),
   then the site goes live: its domain, a Live badge and three score rings filling up. Bigger slots add the Domain
   inspector, the Deployments panel beside it, or the panel underneath (tall, narrow slots). */

type IconName = 'check' | 'rocket' | 'lock' | 'globe'

const ICONS: Record<IconName, ReactNode> = {
  check: <path d='M20 6 9 17l-5-5' />,
  rocket: (
    <>
      <path d='M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z' />
      <path d='m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z' />
      <path d='M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5' />
    </>
  ),
  lock: (
    <>
      <rect width='18' height='11' x='3' y='11' rx='2' />
      <path d='M7 11V7a5 5 0 0 1 10 0v4' />
    </>
  ),
  globe: (
    <>
      <circle cx='12' cy='12' r='10' />
      <path d='M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20' />
    </>
  )
}

type IconProps = { name: IconName; size?: number; stroke?: number; className?: string }

const Icon = ({ name, size = 16, stroke = 2, className }: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    strokeWidth={stroke}
    strokeLinecap='round'
    strokeLinejoin='round'
    className={cn('shrink-0', className)}
    aria-hidden='true'
  >
    {ICONS[name]}
  </svg>
)

// The build steps: label, how long it took, its log line. Short slots show only three of them.
const STEPS = [
  { label: 'Optimizing images', time: '0.9s', log: '24 images → WebP (−68%)' },
  { label: 'Compiling pages', time: '1.1s', log: '12 pages compiled' },
  { label: 'Generating sitemap', time: '0.4s', log: 'sitemap.xml generated' },
  { label: 'Deploying to edge', time: '1.4s', log: 'Deployed to 300+ edge nodes' },
  { label: 'Issuing SSL', time: '0.3s', log: 'SSL certificate issued' }
]

// When each step runs (start, end) in the full list and in the short one (null: hidden)
const STEP_TIMES_FULL: [number, number][] = [
  [1.0, 2.0],
  [2.0, 3.0],
  [3.0, 3.8],
  [3.8, 4.5],
  [4.5, 4.7]
]

const STEP_TIMES_SHORT: ([number, number] | null)[] = [[1.0, 2.3], [2.3, 3.5], null, [3.5, 4.6], null]

const SCORES = [
  { label: 'Performance', value: 98 },
  { label: 'Access.', value: 100 },
  { label: 'SEO', value: 100 }
]

const CHECKS = [
  { label: 'SSL certificate issued', note: 'Auto-renews' },
  { label: 'Edge cache warmed', note: '300+ nodes' },
  { label: 'Sitemap submitted', note: '12 pages' }
]

// Previous deployments (before and after this one goes live)
const DEPLOYS_BEFORE = [
  { when: 'Yesterday', note: 'Hero update' },
  { when: 'Mar 20', note: 'New pricing' },
  { when: 'Mar 14', note: 'Blog launch' },
  { when: 'Mar 09', note: 'Fonts' },
  { when: 'Mar 02', note: 'Pricing' }
]

const DEPLOYS_AFTER = [{ when: 'Just now', note: '3 changes' }, ...DEPLOYS_BEFORE.slice(0, 4)]

// Framer-style selection blue and the collaborator's cursor colour
const SELECTION = '#0d99ff'
const CURSOR = '#e5399c'

// The canvas's dot grid
const DOT_GRID = 'radial-gradient(color-mix(in srgb, var(--foreground) 7%, transparent) 1px, transparent 1.2px)'

/* ---- timeline (seconds in a 12 s loop) ---- */

const CYCLE = 12
const BUILD_START = 1.0 // Publish is clicked just before
const LIVE = 4.8 // the site is live
const BUILD_SECONDS = 3.6 // shown as the build time
const FADE_OUT = CYCLE - 0.8 // the scene fades out at the end of the loop and back in at its start
const RING = 2 * Math.PI * 19

const CURSOR_PATH: [number, number][] = [[0.2, 0.8]] // the cursor glides to the Publish button
const CURSOR_PRESS = [0.85]
const CURSOR_END = 10.4

const ease = (x: number) => {
  const k = Math.max(0, Math.min(1, x))

  return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2
}

const progress = (x: number, from: number, to: number) => Math.max(0, Math.min(1, (x - from) / (to - from)))
const lerp = (a: number, b: number, k: number) => a + (b - a) * k

/* ---- layout (measured in the browser) ---- */

const WIDE_MIN_WIDTH = 620 // the inspector joins the canvas
const SIDE_MIN_WIDTH = 880 // the Deployments panel sits beside it
const TALL_MIN_HEIGHT = 430 // narrow and tall: the Deployments panel goes underneath
const INSPECTOR_WIDTH = 220
const SIDE_WIDTH = 260
const PANEL_GAP = 12
const FULL_MIN_HEIGHT = 300 // canvas tall enough for all five steps, the log and the checks
const DETAIL_MIN_HEIGHT = 330 // the inspector shows Build and Compression, the panel its two boxes

const getLayout = (slotWidth: number, slotHeight: number) => {
  const wide = slotWidth >= WIDE_MIN_WIDTH
  const tall = slotHeight >= TALL_MIN_HEIGHT
  const side = wide && slotWidth >= SIDE_MIN_WIDTH
  const stacked = !wide && tall

  const width = Math.max(0, Math.min(slotWidth - 4, wide ? 940 : 400))
  const height = Math.max(0, Math.min(slotHeight - 10, wide ? (tall ? 380 : 260) : tall ? 500 : 236))
  const mainWidth = side ? width - SIDE_WIDTH - PANEL_GAP : width
  const mainHeight = stacked ? Math.round(height * 0.68) : height

  const inspector = wide ? INSPECTOR_WIDTH : 0
  const canvasWidth = mainWidth - inspector - (inspector ? 1 : 0)
  const full = mainHeight - 2 >= FULL_MIN_HEIGHT

  return { wide, side, stacked, width, height, mainWidth, mainHeight, inspector, canvasWidth, full }
}

type Layout = ReturnType<typeof getLayout>

type StepState = 'waiting' | 'running' | 'done'

type Phase = { button: 'idle' | 'building' | 'live'; steps: StepState[] }

const phaseAt = (t: number, full: boolean): Phase => {
  const live = t >= LIVE
  const times = full ? STEP_TIMES_FULL : STEP_TIMES_SHORT

  return {
    button: t < BUILD_START ? 'idle' : live ? 'live' : 'building',
    steps: times.map(span => (!span ? 'waiting' : t >= span[1] ? 'done' : t >= span[0] ? 'running' : 'waiting'))
  }
}

/* ---- panels ---- */

const PanelHeader = ({ title, note }: { title: string; note: string }) => (
  <div className='text-muted-foreground flex h-4.5 shrink-0 items-center justify-between text-[11px] font-semibold tracking-[0.05em] whitespace-nowrap uppercase'>
    {title}
    <span className='text-[10.5px] font-medium tracking-normal normal-case'>{note}</span>
  </div>
)

const DeployRows = ({ count, live }: { count: number; live: boolean }) => (
  <>
    {(live ? DEPLOYS_AFTER : DEPLOYS_BEFORE).slice(0, count).map((deploy, index) => (
      <div
        key={deploy.when}
        className='-mx-1.75 flex min-h-0 flex-1 items-center gap-2.25 rounded-lg px-1.75 text-xs whitespace-nowrap transition-colors duration-300'
        style={index === 0 ? { background: `color-mix(in srgb, ${SELECTION} 11%, transparent)` } : undefined}
      >
        <span
          className={cn(
            'size-1.75 shrink-0 rounded-full',
            index === 0 ? 'bg-green-600 dark:bg-green-500' : 'bg-muted-foreground'
          )}
        />
        <b className='min-w-0 flex-1 truncate font-semibold'>{deploy.when}</b>
        <em className='text-muted-foreground shrink-0 text-[10.5px] not-italic'>
          {index === 0 ? `Live · ${deploy.note}` : deploy.note}
        </em>
      </div>
    ))}
  </>
)

const InspectorRow = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className='text-muted-foreground flex h-8.5 items-center justify-between gap-2 border-t text-xs whitespace-nowrap first:border-t-0'>
    {label}
    {children}
  </div>
)

const Value = ({ children, valueRef }: { children?: ReactNode; valueRef?: Ref<HTMLSpanElement> }) => (
  <span
    ref={valueRef}
    className='bg-muted text-foreground min-w-11.5 rounded-md px-2 py-0.75 text-center text-xs font-semibold whitespace-nowrap tabular-nums'
  >
    {children}
  </span>
)

const CheckBadge = () => (
  <svg
    width='11'
    height='11'
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    strokeWidth='3.4'
    strokeLinecap='round'
    strokeLinejoin='round'
  >
    <path d='M20 6 9 17l-5-5' />
  </svg>
)

const CursorArrow = () => (
  <svg width='16' height='18' viewBox='0 0 16 18' fill={CURSOR} stroke='#fff' strokeWidth='1.2' strokeLinejoin='round'>
    <path d='M1.5 1.2 13.8 8.6 8 10.2 5.3 15.8z' />
  </svg>
)

/* ---- the illustration ---- */

const Publish = ({ layout }: { layout: Layout }) => {
  const reduceMotion = useReducedMotion()
  const [phase, setPhase] = useState<Phase>(() => phaseAt(0, layout.full))

  const wrapRef = useRef<HTMLDivElement>(null)
  const mainRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLSpanElement>(null)
  const barRef = useRef<HTMLElement>(null)
  const ringRefs = useRef<(SVGCircleElement | null)[]>([])
  const scoreRefs = useRef<(HTMLElement | null)[]>([])
  const buildRef = useRef<HTMLSpanElement>(null)
  const cursorRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)
  const layoutRef = useRef(layout)

  useEffect(() => {
    layoutRef.current = layout
  }, [layout])

  // The continuous parts (progress bar, score rings, build time, cursor) are written straight to the DOM every
  // frame; React only re-renders when the button or a step changes state.
  useEffect(() => {
    const start = performance.now()
    let frame = 0

    const tick = (now: number) => {
      const L = layoutRef.current

      // Reduced motion: hold the finished, live state
      const u = reduceMotion ? 7 : ((now - start) / 1000) % CYCLE
      const fading = u >= FADE_OUT
      const t = fading ? FADE_OUT - 0.01 : u

      if (wrapRef.current) {
        wrapRef.current.style.opacity = String(fading ? Math.max(0, 1 - (u - FADE_OUT) / 0.3) : Math.min(1, u / 0.3))
      }

      const next = phaseAt(t, L.full)

      setPhase(prev => (prev.button === next.button && prev.steps.join() === next.steps.join() ? prev : next))

      const built = progress(t, BUILD_START, L.full ? 4.7 : 4.6)

      if (barRef.current) barRef.current.style.width = `${(built * 100).toFixed(0)}%`

      if (buildRef.current) {
        buildRef.current.textContent =
          t >= LIVE ? `${BUILD_SECONDS}s` : t >= BUILD_START ? `${(built * BUILD_SECONDS).toFixed(1)}s` : '0.0s'
      }

      SCORES.forEach((score, index) => {
        const fill = ease(progress(t, LIVE + 0.3 + index * 0.15, LIVE + 1.7 + index * 0.15))
        const value = Math.round(score.value * fill)
        const ring = ringRefs.current[index]
        const label = scoreRefs.current[index]

        if (ring) ring.style.strokeDashoffset = String(RING * (1 - value / 100))
        if (label) label.textContent = String(value)
      })

      // The cursor glides to Publish (with a small arc), presses it, and leaves later
      const cursor = cursorRef.current
      const main = mainRef.current

      if (cursor && main) {
        const box = main.getBoundingClientRect()
        let position = [L.mainWidth * 0.82, L.mainHeight * 0.92]

        for (const [from, to] of CURSOR_PATH) {
          const target = buttonRef.current?.getBoundingClientRect()

          if (!target || t < from) break

          const k = ease(progress(t, from, to))
          const goal = [target.left - box.left + target.width / 2, target.top - box.top + target.height / 2]

          position = [lerp(position[0], goal[0], k), lerp(position[1], goal[1], k) - Math.sin(k * Math.PI) * 8]
        }

        const visible = reduceMotion
          ? 0
          : progress(t, CURSOR_PATH[0][0] - 0.3, CURSOR_PATH[0][0]) *
            (t < CURSOR_END ? 1 : Math.max(0, 1 - (t - CURSOR_END) / 0.3))

        const press = CURSOR_PRESS.some(at => t >= at && t < at + 0.18) ? 0.86 : 1

        cursor.style.opacity = String(visible)
        cursor.style.transform = `translate(${position[0].toFixed(1)}px, ${position[1].toFixed(1)}px) scale(${press})`

        // Near the right edge the name tag flips to the cursor's left
        if (labelRef.current) {
          const flip = position[0] > box.width - 70

          labelRef.current.style.left = flip ? 'auto' : '12px'
          labelRef.current.style.right = flip ? '10px' : 'auto'
        }
      }

      if (!reduceMotion) frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)

    return () => cancelAnimationFrame(frame)
  }, [reduceMotion])

  const live = phase.button === 'live'
  const building = phase.button === 'building'
  const detailed = layout.mainHeight >= DETAIL_MIN_HEIGHT
  const visibleSteps = (layout.full ? STEP_TIMES_FULL : STEP_TIMES_SHORT).map(Boolean)
  const sideRows = layout.height >= DETAIL_MIN_HEIGHT ? 5 : 4

  return (
    <div ref={wrapRef} className='relative leading-[1.3]' style={{ width: layout.width, height: layout.height }}>
      {/* the editor window: canvas (+ inspector) */}
      <div
        ref={mainRef}
        className='bg-card absolute top-0 left-0 overflow-hidden rounded-xl border shadow-xs'
        style={{ width: layout.mainWidth, height: layout.mainHeight }}
      >
        <div
          className='absolute inset-y-0 left-0 overflow-hidden bg-[#f5f5f6] dark:bg-[#1b1b1d]'
          style={{ width: layout.canvasWidth, backgroundImage: DOT_GRID, backgroundSize: '14px 14px' }}
        >
          <div className='absolute inset-x-3 top-3.5 bottom-3 flex flex-col gap-2.5'>
            {/* the site and its Publish button */}
            <div className='flex h-10.5 shrink-0 items-center gap-2.5'>
              <span className='grid size-8.5 shrink-0 place-items-center rounded-[10px] bg-linear-135 from-[#0d99ff] to-[#8b5cf6] text-base font-extrabold text-white'>
                A
              </span>
              <div className='flex min-w-0 flex-1 flex-col leading-[1.3]'>
                <b className='truncate text-sm font-bold'>Acme Studio</b>
                <span className='text-muted-foreground truncate text-[11px]'>
                  {live ? 'Live · just now' : building ? 'Building your site…' : '3 unpublished changes'}
                </span>
              </div>
              <span
                ref={buttonRef}
                className={cn(
                  'flex h-7.5 shrink-0 items-center gap-1.5 rounded-[9px] px-3 text-xs font-semibold whitespace-nowrap transition-colors duration-300',
                  live ? 'bg-green-600/15 text-green-600 dark:bg-green-500/15 dark:text-green-500' : 'text-white'
                )}
                style={live ? undefined : { background: SELECTION }}
              >
                {phase.button === 'idle' && <Icon name='rocket' size={13} stroke={2.2} />}
                {live && <Icon name='check' size={13} stroke={2.6} />}
                {phase.button === 'idle' ? 'Publish' : building ? 'Publishing…' : 'Published'}
              </span>
            </div>

            <div className='relative min-h-0 flex-1'>
              {/* while it builds: the steps, the log and the progress bar */}
              <div
                className={cn(
                  'absolute inset-0 flex flex-col transition-[opacity,transform] duration-350',
                  live && 'pointer-events-none translate-y-1.5 opacity-0'
                )}
              >
                {STEPS.map(
                  (step, index) =>
                    visibleSteps[index] && (
                      <div
                        key={step.label}
                        className={cn(
                          'flex h-7.5 shrink-0 items-center gap-2.5 text-xs font-medium transition-colors duration-300',
                          phase.steps[index] === 'waiting' ? 'text-muted-foreground' : 'text-foreground'
                        )}
                      >
                        <span
                          className={cn(
                            'grid size-4.5 shrink-0 place-items-center rounded-full border-[1.5px] text-white transition-colors duration-300',
                            phase.steps[index] === 'done' &&
                              'border-green-600 bg-green-600 dark:border-green-500 dark:bg-green-500',
                            phase.steps[index] === 'running' && 'animate-spin'
                          )}
                          style={
                            phase.steps[index] === 'running'
                              ? { borderColor: SELECTION, borderTopColor: 'transparent' }
                              : undefined
                          }
                        >
                          {phase.steps[index] === 'done' && <CheckBadge />}
                        </span>
                        {step.label}
                        <em className='text-muted-foreground ml-auto text-[10.5px] not-italic tabular-nums'>
                          {phase.steps[index] === 'done' ? step.time : ''}
                        </em>
                      </div>
                    )
                )}
                {layout.full && (
                  <div className='bg-muted text-muted-foreground mt-2 flex min-h-0 flex-1 flex-col overflow-hidden rounded-[9px] px-2.75 py-2.25 font-mono text-[11px] leading-[1.55]'>
                    {STEPS.map(
                      (step, index) =>
                        phase.steps[index] === 'done' && (
                          <div key={step.label} className='truncate'>
                            <b className='font-bold text-green-600 dark:text-green-500'>✓</b> {step.log}
                          </div>
                        )
                    )}
                  </div>
                )}
                <div className='bg-muted mt-2 h-1.25 shrink-0 overflow-hidden rounded-[3px]'>
                  <i ref={barRef} className='block h-full w-0 rounded-[3px]' style={{ background: SELECTION }} />
                </div>
              </div>

              {/* live: the domain, the scores and (tall) the checks */}
              <div
                className={cn(
                  'absolute inset-0 flex flex-col transition-[opacity,transform] duration-350',
                  !live && 'pointer-events-none translate-y-1.5 opacity-0'
                )}
              >
                <div className='bg-card flex h-9.5 shrink-0 items-center gap-2.25 rounded-[10px] border px-2.75 text-xs font-semibold whitespace-nowrap'>
                  <Icon name='lock' size={14} stroke={2.2} className='text-green-600 dark:text-green-500' />
                  <span className='min-w-0 flex-1 truncate'>https://acme.studio</span>
                  <span className='flex shrink-0 items-center gap-1.25 rounded-full bg-green-600/15 px-2.25 py-0.75 text-[10.5px] font-bold text-green-600 dark:bg-green-500/15 dark:text-green-500'>
                    <i className='size-1.5 animate-pulse rounded-full bg-current motion-reduce:animate-none' />
                    Live
                  </span>
                </div>
                <div className='mt-1.5 flex min-h-0 flex-1 items-center gap-2'>
                  {SCORES.map((score, index) => (
                    <div
                      key={score.label}
                      className='text-muted-foreground flex flex-1 flex-col items-center gap-1.25 text-[10.5px] font-medium'
                    >
                      <div className='relative size-11.5'>
                        <svg width='46' height='46' viewBox='0 0 46 46' className='absolute inset-0 -rotate-90'>
                          <circle cx='23' cy='23' r='19' fill='none' strokeWidth='4' className='stroke-muted' />
                          <circle
                            ref={element => {
                              ringRefs.current[index] = element
                            }}
                            cx='23'
                            cy='23'
                            r='19'
                            fill='none'
                            strokeWidth='4'
                            strokeLinecap='round'
                            strokeDasharray={RING}
                            strokeDashoffset={RING}
                            className='stroke-green-600 dark:stroke-green-500'
                          />
                        </svg>
                        <b
                          ref={element => {
                            scoreRefs.current[index] = element
                          }}
                          className='text-foreground absolute inset-0 grid place-items-center text-sm tabular-nums'
                        >
                          0
                        </b>
                      </div>
                      {score.label}
                    </div>
                  ))}
                </div>
                {layout.full && (
                  <div className='mt-2.5 flex shrink-0 flex-col'>
                    {CHECKS.map(check => (
                      <div key={check.label} className='flex h-7 items-center gap-2 border-t text-xs'>
                        <Icon name='check' size={13} stroke={2.6} className='text-green-600 dark:text-green-500' />
                        {check.label}
                        <em className='text-muted-foreground ml-auto text-[10.5px] not-italic'>{check.note}</em>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* inspector */}
        {layout.inspector > 0 && (
          <div
            className='bg-card absolute inset-y-0 right-0 flex flex-col overflow-hidden border-l'
            style={{ width: layout.inspector }}
          >
            <div className='flex h-10 shrink-0 items-center gap-2 border-b px-3.5 text-xs font-semibold whitespace-nowrap'>
              <Icon name='globe' size={13} stroke={1.8} className='text-muted-foreground' />
              Domain
              <span className='text-muted-foreground ml-auto text-[10.5px] font-medium'>Production</span>
            </div>
            <div className='flex min-h-0 flex-1 flex-col justify-between px-3.5 pt-1.5 pb-2.5'>
              <InspectorRow label='Domain'>
                <Value>acme.studio</Value>
              </InspectorRow>
              <InspectorRow label='SSL'>
                <Value>{live ? 'Active' : building ? 'Issuing…' : 'Pending'}</Value>
              </InspectorRow>
              <InspectorRow label='Region'>
                <Value>Global edge</Value>
              </InspectorRow>
              <InspectorRow label='Cache'>
                <Value>Instant</Value>
              </InspectorRow>
              {detailed && (
                <>
                  <InspectorRow label='Build'>
                    <Value valueRef={buildRef} />
                  </InspectorRow>
                  <InspectorRow label='Compression'>
                    <Value>Brotli</Value>
                  </InspectorRow>
                </>
              )}
            </div>
          </div>
        )}

        {/* the collaborator's cursor */}
        <div ref={cursorRef} className='pointer-events-none absolute top-0 left-0 z-20 opacity-0 will-change-transform'>
          <span className='block drop-shadow-[0_1px_1px_rgba(0,0,0,0.25)]'>
            <CursorArrow />
          </span>
          <span
            ref={labelRef}
            className='absolute top-3.75 left-3 rounded-[6px_6px_6px_2px] px-1.75 py-0.5 text-[10px] font-semibold whitespace-nowrap text-white'
            style={{ background: CURSOR }}
          >
            Ava
          </span>
        </div>
      </div>

      {/* Deployments panel beside the window (very wide slots) */}
      {layout.side && (
        <div
          className='bg-card absolute top-0 flex flex-col gap-2.5 overflow-hidden rounded-xl border p-3.5 shadow-xs'
          style={{ left: layout.mainWidth + PANEL_GAP, width: SIDE_WIDTH, height: layout.height }}
        >
          <PanelHeader title='Deployments' note='Production' />
          <div className='flex min-h-0 flex-1 flex-col gap-0.5'>
            <DeployRows count={sideRows} live={live} />
          </div>
          {layout.height >= DETAIL_MIN_HEIGHT && (
            <div className='flex shrink-0 gap-2'>
              {[
                ['Build time', live ? `${BUILD_SECONDS}s` : '—'],
                ['Edge nodes', '300+']
              ].map(([label, value]) => (
                <div
                  key={label}
                  className='bg-muted text-muted-foreground flex min-w-0 flex-1 flex-col rounded-[9px] px-2.5 py-1.75 text-[10.5px] whitespace-nowrap'
                >
                  {label}
                  <b className='text-foreground truncate text-sm tabular-nums'>{value}</b>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Deployments panel under the window (tall, narrow slots) */}
      {layout.stacked && (
        <div
          className='bg-card absolute left-0 flex flex-col gap-2.5 overflow-hidden rounded-xl border px-3.5 py-3 shadow-xs'
          style={{
            top: layout.mainHeight + PANEL_GAP,
            width: layout.width,
            height: layout.height - layout.mainHeight - PANEL_GAP
          }}
        >
          <PanelHeader title='Deployments' note='Production' />
          <div className='flex min-h-0 flex-1 flex-col gap-0.5'>
            <DeployRows count={3} live={live} />
          </div>
        </div>
      )}
    </div>
  )
}

const useSlotSize = () => {
  const ref = useRef<HTMLDivElement>(null)
  const [slot, setSlot] = useState({ width: 0, height: 0 })

  useEffect(() => {
    const element = ref.current

    if (!element) return

    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect

      setSlot(prev => (prev.width === width && prev.height === height ? prev : { width, height }))
    })

    observer.observe(element)

    return () => observer.disconnect()
  }, [])

  return { ref, slot }
}

const PublishIllustration = () => {
  const { ref, slot } = useSlotSize()

  return (
    <div ref={ref} aria-hidden='true' className='relative flex size-full items-center justify-center overflow-hidden'>
      {slot.width > 0 && <Publish layout={getLayout(slot.width, slot.height)} />}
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
  const illustrationSlot = (
    <div className='flex min-h-0 flex-1 overflow-hidden'>
      <PublishIllustration />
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
