'use client'

// React Imports
import { useEffect, useRef } from 'react'

// Config Imports
import { BACKDROP } from '@/components/shadcn-studio/blocks/hero-section-49/data'

const withAlpha = (hex: string, alpha: number) => {
  const n = parseInt(hex.slice(1), 16)

  return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${alpha.toFixed(3)})`
}

// Any CSS colour a token can hold (oklch included) painted onto one pixel and read back as hex
const toHex = (probe: CanvasRenderingContext2D, value: string, fallback: string) => {
  probe.clearRect(0, 0, 1, 1)
  probe.fillStyle = fallback
  probe.fillStyle = value
  probe.fillRect(0, 0, 1, 1)

  const [r, g, b] = probe.getImageData(0, 0, 1, 1).data

  return `#${[r, g, b].map(channel => channel.toString(16).padStart(2, '0')).join('')}`
}

const LEVELS = 6

const GRAIN =
  'bg-[url(data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%27%20width%3D%27160%27%20height%3D%27160%27%3E%3Cfilter%20id%3D%27n%27%3E%3CfeTurbulence%20type%3D%27fractalNoise%27%20baseFrequency%3D%270.9%27%20numOctaves%3D%272%27%20stitchTiles%3D%27stitch%27%2F%3E%3C%2Ffilter%3E%3Crect%20width%3D%27100%25%27%20height%3D%27100%25%27%20filter%3D%27url%28%23n%29%27%2F%3E%3C%2Fsvg%3E)]'

const HeroBackdrop = () => {
  const rootRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const root = rootRef.current
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true })

    if (!root || !canvas || !context || !probe) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches

    const pointer = { x: 0, y: 0, inside: false, ex: 0, ey: 0, presence: 0 }
    let width = 0
    let height = 0
    let frame = 0
    let last = 0
    let isVisible = true

    let ink = '#16130F'
    let brand = '#E8492B'

    // The navbar, the copy and the demo as boxes, a little padded: no mark is drawn inside one, so none sits behind text
    let clear: { left: number; top: number; right: number; bottom: number }[] = []

    const measureClear = () => {
      const base = canvas.getBoundingClientRect()
      const parts = root.parentElement?.querySelectorAll('[data-clear]') ?? []

      clear = Array.from(parts).map(part => {
        const box = part.getBoundingClientRect()

        return {
          left: box.left - base.left - 14,
          top: box.top - base.top - 14,
          right: box.right - base.left + 14,
          bottom: box.bottom - base.top + 14
        }
      })
    }

    const isClear = (x: number, y: number) =>
      clear.some(box => x > box.left && x < box.right && y > box.top && y < box.bottom)

    const resize = () => {
      const styles = getComputedStyle(root)

      ink = toHex(probe, styles.getPropertyValue('--foreground').trim(), ink)
      brand = toHex(probe, styles.getPropertyValue('--primary').trim(), brand)

      const ratio = Math.min(window.devicePixelRatio || 1, 2)

      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      measureClear()
    }

    const markFade = (x: number, y: number) => {
      const d = Math.hypot((x - width / 2) / (width * 0.75), (y - height * 0.3) / (height * 0.7))

      return Math.max(0, Math.min(1, 1 - (d - 0.35) / 0.65))
    }

    const draw = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0
      const ease = 1 - Math.exp(-dt * 6)
      const { gap, size, reach, strength } = BACKDROP.marks
      const startX = (width / 2) % gap
      const levels: { x: number; y: number }[][] = Array.from({ length: LEVELS }, () => [])
      const warm: { x: number; y: number; near: number }[] = []

      last = now
      pointer.ex += (pointer.x - pointer.ex) * ease
      pointer.ey += (pointer.y - pointer.ey) * ease
      pointer.presence += ((pointer.inside ? 1 : 0) - pointer.presence) * ease
      context.clearRect(0, 0, width, height)

      for (let x = startX; x < width; x += gap) {
        for (let y = gap / 2; y < height; y += gap) {
          if (isClear(x, y)) continue

          const near = Math.max(0, 1 - Math.hypot(x - pointer.ex, y - pointer.ey) / reach) * pointer.presence

          if (near > 0.02) {
            warm.push({ x, y, near })
            continue
          }

          levels[Math.round(markFade(x, y) * (LEVELS - 1))].push({ x, y })
        }
      }

      context.lineWidth = 1

      levels.forEach((marks, level) => {
        if (!marks.length) return

        context.strokeStyle = withAlpha(ink, strength * (0.5 + (0.5 * level) / (LEVELS - 1)))
        context.beginPath()

        marks.forEach(({ x, y }) => {
          context.moveTo(x - size, y + 0.5)
          context.lineTo(x + size, y + 0.5)
          context.moveTo(x + 0.5, y - size)
          context.lineTo(x + 0.5, y + size)
        })

        context.stroke()
      })

      warm.forEach(({ x, y, near }) => {
        const arm = size + near * 2

        context.strokeStyle = withAlpha(brand, 0.25 + near * 0.65)
        context.lineWidth = 1 + near * 0.4
        context.beginPath()
        context.moveTo(x - arm, y + 0.5)
        context.lineTo(x + arm, y + 0.5)
        context.moveTo(x + 0.5, y - arm)
        context.lineTo(x + 0.5, y + arm)
        context.stroke()
      })
    }

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop)

      if (!isVisible || document.hidden) {
        last = 0

        return
      }

      draw(now)
    }

    const handleMove = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect()

      pointer.x = event.clientX - box.left
      pointer.y = event.clientY - box.top
      pointer.inside = pointer.y >= 0 && pointer.y <= box.height
    }

    const handleLeave = () => {
      pointer.inside = false
    }

    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting
    })

    resize()
    window.addEventListener('resize', resize)

    const settle = window.setTimeout(() => {
      measureClear()

      if (reduceMotion) draw(0)
    }, 1200)

    if (reduceMotion) {
      draw(0)
    } else {
      observer.observe(canvas)
      frame = requestAnimationFrame(loop)
    }

    if (finePointer && !reduceMotion) {
      window.addEventListener('pointermove', handleMove, { passive: true })
      document.documentElement.addEventListener('pointerleave', handleLeave)
    }

    return () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(settle)
      observer.disconnect()
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', handleMove)
      document.documentElement.removeEventListener('pointerleave', handleLeave)
    }
  }, [])

  return (
    <div
      ref={rootRef}
      aria-hidden
      className='pointer-events-none absolute inset-0 animate-[sf-fade-in_1.4s_ease_both] overflow-hidden'
    >
      <div className='absolute inset-0 [background:radial-gradient(70%_55%_at_50%_-8%,color-mix(in_srgb,var(--primary)_9%,transparent),transparent_70%),var(--background)]' />
      <div className={`absolute inset-0 opacity-[0.06] mix-blend-multiply ${GRAIN}`} />

      <canvas
        ref={canvasRef}
        className='absolute inset-0 size-full animate-[sf-fade-in_2.2s_ease_0.5s_both] [mask-image:radial-gradient(ellipse_95%_95%_at_50%_50%,#000_60%,transparent_100%)]'
      />
    </div>
  )
}

export default HeroBackdrop
