import { useEffect, useRef } from 'react'
import createGlobe, { type Globe } from 'cobe'
import type { ClientOnlyBlockProps } from '~/components/client_only'

/**
 * The 3D globe of the home hero (cobe, D-503), loaded only through
 * `ClientOnly`: it turns slowly towards Indonesia, stops on a still
 * frame under reduced motion, can be dragged on purpose, draws only
 * while on screen, caps the pixel ratio at 2 and is destroyed on
 * unmount. Purely decorative (the caption next to it carries the words).
 */

type Rgb = [number, number, number]

/** A CSS colour (tokens are OKLCH) as cobe's 0–1 RGB, read back from a 1 px canvas. */
function cssColor(variable: string, fallback: Rgb): Rgb {
  try {
    const value = getComputedStyle(document.documentElement).getPropertyValue(variable).trim()
    const canvas = document.createElement('canvas')
    canvas.width = 1
    canvas.height = 1
    const context = canvas.getContext('2d', { willReadFrequently: true })
    if (!value || !context) return fallback
    context.fillStyle = value
    context.fillRect(0, 0, 1, 1)
    const [r, g, b] = context.getImageData(0, 0, 1, 1).data
    return [r / 255, g / 255, b / 255]
  } catch {
    return fallback
  }
}

/** Indonesia (about 118° E, 2° S) facing the viewer: phi = π − (longitude − π/2). */
const FOCUS_PHI = 2.65
const THETA = 0.08
const MARKERS = [
  { location: [-6.2, 106.8] as [number, number], size: 0.05 },
  { location: [-7.3, 112.7] as [number, number], size: 0.04 },
  { location: [3.6, 98.7] as [number, number], size: 0.04 },
  { location: [-5.1, 119.4] as [number, number], size: 0.04 },
  { location: [-8.6, 115.2] as [number, number], size: 0.03 },
  { location: [-0.9, 131.3] as [number, number], size: 0.03 },
  { location: [-3.3, 114.6] as [number, number], size: 0.03 },
]

export default function HeroGlobe({ reducedMotion, active, onFail }: ClientOnlyBlockProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const globeRef = useRef<Globe | null>(null)
  const phi = useRef(FOCUS_PHI - 0.6)
  const drag = useRef<{ x: number; phi: number } | null>(null)
  // Read inside the frame loop, so a change never rebuilds the globe.
  const state = useRef({ reducedMotion, active, onFail })
  useEffect(() => {
    state.current = { reducedMotion, active, onFail }
  })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const dark = matchMedia('(prefers-color-scheme: dark)').matches
      ? !document.documentElement.classList.contains('light')
      : document.documentElement.classList.contains('dark')
    const size = canvas.offsetWidth || 480
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    let globe: Globe
    try {
      globe = createGlobe(canvas, {
        width: size * ratio,
        height: size * ratio,
        devicePixelRatio: ratio,
        phi: reducedMotion ? FOCUS_PHI : phi.current,
        theta: THETA,
        dark: dark ? 1 : 0,
        diffuse: 1.2,
        mapSamples: 16000,
        mapBrightness: dark ? 5 : 8,
        mapBaseBrightness: dark ? 0.05 : 0,
        baseColor: dark ? [0.25, 0.27, 0.33] : [1, 1, 1],
        markerColor: cssColor('--primary', [0, 0.41, 0.86]),
        glowColor: dark ? [0.12, 0.16, 0.28] : [0.86, 0.9, 1],
        markers: MARKERS,
        opacity: 0.95,
      })
    } catch {
      state.current.onFail()
      return
    }
    globeRef.current = globe
    if (reducedMotion) phi.current = FOCUS_PHI

    const onLost = (event: Event) => {
      event.preventDefault()
      state.current.onFail()
    }
    canvas.addEventListener('webglcontextlost', onLost)

    let frame = 0
    const tick = () => {
      const { reducedMotion: still, active: running } = state.current
      if (running) {
        if (!still && !drag.current) {
          // Ease towards Indonesia, then keep turning slowly.
          phi.current += phi.current < FOCUS_PHI ? 0.006 : 0.0015
        }
        globe.update({ phi: phi.current })
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(frame)
      canvas.removeEventListener('webglcontextlost', onLost)
      globe.destroy()
      globeRef.current = null
    }
  }, [reducedMotion])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="size-full cursor-grab touch-pan-y active:cursor-grabbing"
      onPointerDown={(event) => {
        drag.current = { x: event.clientX, phi: phi.current }
        event.currentTarget.setPointerCapture(event.pointerId)
      }}
      onPointerMove={(event) => {
        if (!drag.current) return
        phi.current = drag.current.phi + (event.clientX - drag.current.x) / 160
        globeRef.current?.update({ phi: phi.current })
      }}
      onPointerUp={() => {
        drag.current = null
      }}
      onPointerCancel={() => {
        drag.current = null
      }}
    />
  )
}
