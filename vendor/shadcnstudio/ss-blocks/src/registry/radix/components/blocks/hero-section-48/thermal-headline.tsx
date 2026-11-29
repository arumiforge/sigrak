'use client'

// React Imports
import { Fragment, useEffect, useRef } from 'react'

// Third-party Imports
import { motion, useReducedMotion } from 'motion/react'

// Util Imports
import { cn } from '@/lib/utils'

const EASE_OUT = [0.22, 1, 0.36, 1] as const

export type HeadlineSegment = { text: string; pixel?: boolean }

type ThermalHeadlineProps = {
  lines: HeadlineSegment[][]
  ready: boolean
}

const LENS = 0.8

const NEAR = 0.05

const PIXEL_WORD =
  'font-[family-name:"Handjet","Hero48_Handjet_Fallback","Martian_Mono",ui-monospace,SFMono-Regular,Menlo,monospace] text-[1.14em] font-stretch-normal leading-[0.84] font-semibold tracking-[0.02em]'

const InkText = ({ line }: { line: HeadlineSegment[] }) => {
  return (
    <>
      {line.map((segment, i) => (
        <Fragment key={i}>{segment.pixel ? <span className={PIXEL_WORD}>{segment.text}</span> : segment.text}</Fragment>
      ))}
    </>
  )
}

const HeatText = ({ line }: { line: HeadlineSegment[] }) => {
  return (
    <>
      {line.map((segment, i) => (
        <Fragment key={i}>
          {segment.text.split('').map((char, c) =>
            char === ' ' ? (
              ' '
            ) : (
              <span key={c} className='inline-grid items-baseline justify-items-center *:col-start-1 *:row-start-1'>
                <span className={cn('invisible', segment.pixel && PIXEL_WORD)}>{char}</span>
                <span className='flex w-full justify-center font-[family-name:"Instrument_Serif",ui-serif,Georgia,serif] text-[1.12em] font-normal tracking-normal italic font-stretch-normal [contain:inline-size]'>
                  {char}
                </span>
              </span>
            )
          )}
        </Fragment>
      ))}
    </>
  )
}

const ThermalHeadline = ({ lines, ready }: ThermalHeadlineProps) => {
  const titleRef = useRef<HTMLHeadingElement>(null)

  const reduceMotion = useReducedMotion()

  const spoken = lines.map(line => line.map(segment => segment.text).join('')).join(' ')

  useEffect(() => {
    const title = titleRef.current

    if (!title || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const lineElements = Array.from(title.querySelectorAll<HTMLElement>('[data-line]'))
    const lens = { x: -9999, y: 0, r: 0 }
    let rect = title.getBoundingClientRect()
    let fontSize = 100
    let pointerX = -1e4
    let pointerY = -1e4
    let lineTops = lineElements.map(() => 0)
    let raf = 0
    let onScreen = true
    let open = false
    let measuredAt = 0

    const measure = () => {
      measuredAt = performance.now()
      rect = title.getBoundingClientRect()
      fontSize = parseFloat(getComputedStyle(title).fontSize) || 100
      lineTops = lineElements.map(line => line.offsetTop)
    }

    const isNear = () => {
      const margin = fontSize * NEAR

      return (
        pointerX > rect.left - margin &&
        pointerX < rect.right + margin &&
        pointerY > rect.top - margin &&
        pointerY < rect.bottom + margin
      )
    }

    const frame = () => {
      const near = isNear()

      let goalX = lens.x
      let goalY = lens.y
      let goalR = 0

      if (near) {
        goalX = pointerX - rect.left
        goalY = pointerY - rect.top
        goalR = fontSize * LENS
      }

      if (lens.r < 1) {
        lens.x = goalX
        lens.y = goalY
      } else {
        lens.x += (goalX - lens.x) * 0.18
        lens.y += (goalY - lens.y) * 0.18
      }

      lens.r += (goalR - lens.r) * 0.12

      title.style.setProperty('--lx', `${lens.x.toFixed(1)}px`)
      title.style.setProperty('--ly', `${lens.y.toFixed(1)}px`)
      title.style.setProperty('--lr', `${Math.max(0, lens.r).toFixed(1)}px`)
      lineElements.forEach((line, i) => line.style.setProperty('--ly', `${(lens.y - lineTops[i]).toFixed(1)}px`))

      if (lens.r > 0.5 !== open) {
        open = lens.r > 0.5

        if (open) title.dataset.lens = 'open'
        else delete title.dataset.lens
      }

      raf = onScreen && (near || open) ? requestAnimationFrame(frame) : 0
    }

    const wake = () => {
      if (!raf && onScreen && isNear()) raf = requestAnimationFrame(frame)
    }

    const handlePointerMove = (event: PointerEvent) => {
      pointerX = event.clientX
      pointerY = event.clientY

      if (performance.now() - measuredAt > 400) measure()

      wake()
    }

    const handlePointerAway = (event: PointerEvent) => {
      if (event.type === 'pointerout' && event.relatedTarget) return

      if (event.type === 'pointerup' && event.pointerType === 'mouse') return

      pointerX = -1e4
      pointerY = -1e4
    }

    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      wake()
    })

    const resizeObserver = new ResizeObserver(measure)

    measure()
    observer.observe(title)
    resizeObserver.observe(title)
    document.fonts?.ready.then(measure)
    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    window.addEventListener('pointerup', handlePointerAway, { passive: true })
    window.addEventListener('pointercancel', handlePointerAway, { passive: true })
    document.documentElement.addEventListener('pointerout', handlePointerAway, { passive: true })
    window.addEventListener('scroll', measure, { passive: true })
    window.addEventListener('resize', measure)

    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      resizeObserver.disconnect()
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerAway)
      window.removeEventListener('pointercancel', handlePointerAway)
      document.documentElement.removeEventListener('pointerout', handlePointerAway)
      window.removeEventListener('scroll', measure)
      window.removeEventListener('resize', measure)
    }
  }, [])

  useEffect(() => {
    const title = titleRef.current

    if (!title) return

    const fit = () => {
      title.style.setProperty('--fit', '1')

      const available = title.clientWidth

      const widest = Math.max(
        ...Array.from(title.querySelectorAll<HTMLElement>('[data-line]'), line => line.scrollWidth)
      )

      if (widest > available + 0.5)
        title.style.setProperty('--fit', String(Math.floor((available / widest) * 1000) / 1000))
    }

    const observer = new ResizeObserver(fit)

    fit()
    observer.observe(title)
    document.fonts?.addEventListener('loadingdone', fit)
    document.fonts?.ready.then(fit)

    return () => {
      observer.disconnect()
      document.fonts?.removeEventListener('loadingdone', fit)
    }
  }, [])

  return (
    <h1
      ref={titleRef}
      id='hero-48-title'
      className='group/title text-foreground font-[family-name:"Archivo","Hero48_Archivo_Fallback","Host_Grotesk","Hero48_Sans_Fallback",ui-sans-serif,system-ui,sans-serif] [font-size:calc(var(--fit,1)*clamp(1.9rem,min(calc((100cqw_-_2*var(--frame-x)_-_2*var(--inset-x)_-_var(--card-w)_-_var(--card-gap))_/_7.3),17dvh),11rem))] leading-[0.9] font-extrabold tracking-[-0.01em] uppercase font-stretch-[75%] [--lr:0px] [--lx:-9999px] [--ly:0px]'
    >
      <span className='sr-only'>{spoken}</span>

      {lines.map((line, i) => (
        <motion.span
          key={i}
          aria-hidden
          data-line
          initial={reduceMotion ? false : { clipPath: 'inset(-12% 100% -12% 0%)' }}
          animate={{ clipPath: ready || reduceMotion ? 'inset(-12% 0% -12% 0%)' : 'inset(-12% 100% -12% 0%)' }}
          transition={{ duration: 0.9, delay: 0.25 + i * 0.14, ease: EASE_OUT }}
          className={cn(
            'relative block h-[0.9em] whitespace-nowrap',
            line.some(segment => segment.pixel) && 'h-[0.968em]'
          )}
        >
          <span className='block [mask-image:radial-gradient(circle_var(--lr)_at_var(--lx)_var(--ly),transparent_97%,#000_98.5%)] [-webkit-mask-image:radial-gradient(circle_var(--lr)_at_var(--lx)_var(--ly),transparent_97%,#000_98.5%)]'>
            <InkText line={line} />
          </span>
          <span className='pointer-events-none invisible absolute inset-0 [background-image:radial-gradient(circle_var(--lr)_at_var(--lx)_var(--ly),var(--heat-4)_0%,var(--heat-3)_24%,var(--heat-2)_48%,var(--heat-1)_70%,var(--heat-0)_92%,var(--heat-0)_97%,transparent_98.5%)] [mask-image:repeating-linear-gradient(to_bottom,#000_0_2px,rgb(0_0_0/0.6)_2px_3px)] bg-clip-text text-transparent [-webkit-mask-image:repeating-linear-gradient(to_bottom,#000_0_2px,rgb(0_0_0/0.6)_2px_3px)] group-data-[lens=open]/title:visible'>
            <HeatText line={line} />
          </span>
        </motion.span>
      ))}
    </h1>
  )
}

export default ThermalHeadline
