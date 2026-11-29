'use client'

// React Imports
import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'

const MARQUEE = {
  speed: 8,
  gap: 18,
  height: 0.5,
  across: 4,
  heat: 0.84,
  outline: 0.16
}

export const HEAT = {
  palette: ['#8593ea', '#a98ae6', '#e88bb3', '#f5a07a', '#f6d08a'],
  thresholds: [0.3, 0.44, 0.6, 0.76, 0.9]
}

export const INTENSITY = {
  levels: [
    { heat: -0.08, speed: 0.6, touch: 0.7 },
    { heat: 0, speed: 1, touch: 1 },
    { heat: 0.09, speed: 1.7, touch: 1.45 }
  ],
  start: 1,
  ease: 0.6
}

export const FIELD = {
  cell: 10,
  gap: 1,
  fps: 30,
  speed: 1,
  blob: 300,
  warmth: 0.42,
  contrast: 0.9,
  cloudCap: 0.72,
  body: 0.1,
  grain: 0.05,
  flicker: 1.2,
  reveal: 1.4
}

const EDGE = {
  gapAboveCopy: 32,
  drip: 160,
  dripPhone: 100,
  dripWidth: 4,
  dripSpeed: 1
}

const FLAMES = {
  count: 2,
  size: 160,
  strength: 0.36,
  speed: 1
}

const CURSOR = {
  size: 96,
  strength: 0.45,
  ghost: 0.24,
  cool: 0.972,
  burstReach: 340,
  burstTime: 1.1,
  idleAfter: 2.5
}

const hash2 = (x: number, y: number, seed: number) => {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453

  return n - Math.floor(n)
}

const smooth = (t: number) => t * t * (3 - 2 * t)

const noise2 = (x: number, y: number, seed: number) => {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const fx = smooth(x - ix)
  const fy = smooth(y - iy)
  const a = hash2(ix, iy, seed)
  const b = hash2(ix + 1, iy, seed)
  const c = hash2(ix, iy + 1, seed)
  const d = hash2(ix + 1, iy + 1, seed)

  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy
}

const heatClouds = (x: number, y: number, t: number, seed: number) => {
  const wx = x + (noise2(x * 0.45 + t * 0.06, y * 0.45, seed + 3) - 0.5) * 1.3
  const wy = y + (noise2(x * 0.45, y * 0.45 - t * 0.05, seed + 7) - 0.5) * 1.3

  const a = noise2(wx + t * 0.11, wy - t * 0.07, seed)
  const b = noise2(wx * 2.1 - t * 0.17, wy * 2.1 + t * 0.09, seed + 11)
  const c = noise2(wx * 4.3 + t * 0.23, wy * 4.3 + t * 0.19, seed + 19)

  return a * 0.58 + b * 0.29 + c * 0.13
}

// '#rrggbb' as one little-endian RGBA word, the layout ImageData's Uint32 view expects
const packColour = (hex: string) => {
  const n = parseInt(hex.slice(1), 16)

  return ((255 << 24) | ((n & 255) << 16) | (((n >> 8) & 255) << 8) | ((n >> 16) & 255)) >>> 0
}

type Props = {
  copyRef: RefObject<HTMLDivElement | null>

  playing: boolean

  intensity: number
  text: string
}

type WaveType = { x: number; y: number; age: number }

type ControlsType = { sync: () => void; draw: () => void; spell: () => void }

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)

const HeatField = ({ copyRef, playing, intensity, text }: Props) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const liveRef = useRef({ playing, intensity, text })
  const controlsRef = useRef<ControlsType | null>(null)

  useEffect(() => {
    liveRef.current.playing = playing
    controlsRef.current?.sync()
  }, [playing])

  useEffect(() => {
    liveRef.current.intensity = intensity
    controlsRef.current?.draw()
  }, [intensity])

  useEffect(() => {
    liveRef.current.text = text
    controlsRef.current?.spell()
  }, [text])

  useEffect(() => {
    const canvas = canvasRef.current
    const panel = canvas?.parentElement
    const ctx = canvas?.getContext('2d')
    const off = document.createElement('canvas')
    const offCtx = off.getContext('2d')

    if (!canvas || !panel || !ctx || !offCtx) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const palette = HEAT.palette.map(packColour)
    const seed = Math.random() * 100
    const cell = FIELD.cell

    let gridX = 0

    let width = 0
    let height = 0
    let cols = 0
    let rows = 0
    let heat = new Float32Array(0)
    let image: ImageData | null = null
    let pixels = new Uint32Array(0)
    let floorPx = 0
    let dripPx = EDGE.drip

    // The word as a cell-sized stencil: 2 = letter, 1 = the ring of squares around it, 0 = clear
    const stencil = document.createElement('canvas')
    const stencilCtx = stencil.getContext('2d', { willReadFrequently: true })
    let mask = new Uint8Array(0)
    let maskW = 0
    let bandTop = 0
    let bandRows = 0

    let shift = 0

    let crawlPos = seed * MARQUEE.speed

    const level = { ...INTENSITY.levels[liveRef.current.intensity] }

    let time = seed
    let revealTime = reduce ? FIELD.reveal : 0
    let last = 0
    let pending = 0
    let raf = 0
    let running = false
    let onScreen = true

    let pointerX = -1
    let pointerY = -1
    let lastMove = -Infinity
    let ghostX = -1
    let ghostY = -1
    const waves: WaveType[] = []

    const spell = () => {
      const text = liveRef.current.text

      if (!stencilCtx || bandRows < 5) {
        maskW = 0

        return
      }

      const size = Math.round(bandRows / 0.72)
      const font = `600 ${size}px ${getComputedStyle(canvas).fontFamily}`

      stencilCtx.font = font
      maskW = Math.ceil(stencilCtx.measureText(text).width) + 2
      stencil.width = maskW
      stencil.height = bandRows
      stencilCtx.font = font
      stencilCtx.textBaseline = 'alphabetic'
      stencilCtx.fillStyle = '#000'
      stencilCtx.fillText(text, 1, bandRows)

      const alpha = stencilCtx.getImageData(0, 0, maskW, bandRows).data

      mask = new Uint8Array(maskW * bandRows)

      for (let i = 0; i < mask.length; i++) if (alpha[i * 4 + 3] > 110) mask[i] = 2

      const ring = Math.max(1, Math.round(bandRows / 14))

      for (let y = 0; y < bandRows; y++) {
        for (let x = 0; x < maskW; x++) {
          const i = y * maskW + x

          if (mask[i] !== 0) continue

          for (let dy = -ring; dy <= ring && mask[i] === 0; dy++) {
            for (let dx = -ring; dx <= ring; dx++) {
              const nx = x + dx
              const ny = y + dy

              if (nx >= 0 && ny >= 0 && nx < maskW && ny < bandRows && mask[ny * maskW + nx] === 2) {
                mask[i] = 1
                break
              }
            }
          }
        }
      }
    }

    const measure = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)

      width = panel.clientWidth
      height = panel.clientHeight
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.imageSmoothingEnabled = false

      const nextCols = Math.ceil(width / cell)
      const nextRows = Math.ceil(height / cell)

      gridX = Math.round((width - nextCols * cell) / 2)
      panel.style.setProperty('--grid-x', `${gridX}px`)

      if (nextCols !== cols || nextRows !== rows) {
        cols = nextCols
        rows = nextRows
        off.width = cols
        off.height = rows
        image = offCtx.createImageData(cols, rows)
        pixels = new Uint32Array(image.data.buffer)
        heat = new Float32Array(cols * rows)
      }

      /**
       * The drips stop above the headline itself, not the taller services card beside it, which sits over the
       * field's lower edge. offsetTop ignores transforms, so the entrance slides can't skew the floor
       */
      const copy = copyRef.current
      const headline = copy?.querySelector('h1')
      const copyTop = copy ? copy.offsetTop + (headline?.offsetTop ?? 0) : height * 0.62

      floorPx = Math.max(cell * 6, copyTop - EDGE.gapAboveCopy)
      dripPx = Math.min(width < 640 ? EDGE.dripPhone : EDGE.drip, floorPx * 0.4)

      const laneRows = Math.floor((floorPx - dripPx) / cell) - 2

      const fitRows = Math.floor(width / cell / (0.86 * MARQUEE.across))

      bandRows = Math.min(Math.floor(laneRows * MARQUEE.height), fitRows)
      bandTop = 1 + Math.floor((laneRows - bandRows) / 2)

      spell()
    }

    const deposit = (x: number, y: number, amount: number, radius: number) => {
      const cx = (x - gridX) / cell
      const cy = y / cell
      const r = radius / cell
      const inv = 1 / (2 * (r * 0.5) * (r * 0.5))
      const c0 = Math.max(0, Math.floor(cx - r))
      const c1 = Math.min(cols - 1, Math.ceil(cx + r))
      const r0 = Math.max(0, Math.floor(cy - r))
      const r1 = Math.min(rows - 1, Math.ceil(cy + r))

      for (let row = r0; row <= r1; row++) {
        for (let col = c0; col <= c1; col++) {
          const dx = col + 0.5 - cx
          const dy = row + 0.5 - cy
          const w = Math.exp(-(dx * dx + dy * dy) * inv)

          if (w < 0.02) continue

          const i = row * cols + col

          heat[i] = Math.max(heat[i], amount * w)
        }
      }
    }

    const stroke = (x0: number, y0: number, x1: number, y1: number, amount: number) => {
      const steps = Math.max(1, Math.min(40, Math.round(Math.hypot(x1 - x0, y1 - y0) / (cell * 0.8))))

      for (let s = 1; s <= steps; s++) {
        const f = s / steps

        deposit(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, amount, CURSOR.size * (0.7 + 0.3 * level.touch))
      }
    }

    const render = () => {
      if (!image) return

      const reveal = easeOut(Math.min(1, revealTime / FIELD.reveal))
      const floor = floorPx * reveal
      const zoneTop = floor - dripPx
      const unit = FIELD.blob / cell
      const speckleBeat = Math.floor(time * FIELD.flicker)
      const edgeBeat = Math.floor(time * FIELD.flicker * 0.5)
      const thresholds = HEAT.thresholds
      const flameR = FLAMES.size / cell
      const flameInv = 1 / (2 * flameR * flameR * 0.25)
      const flames: number[] = []

      for (let f = 0; f < FLAMES.count; f++) {
        const s = FLAMES.speed

        flames.push(
          (width / cell) * (0.5 + 0.42 * Math.sin(time * 0.13 * s * (1 + f * 0.37) + f * 2.1)),
          (floorPx / cell) * (0.36 + 0.24 * Math.sin(time * 0.11 * s * (1 + f * 0.23) + f * 1.3 + 1))
        )
      }

      const fieldRows = Math.max(1, floorPx / cell)
      let sampled = 0

      for (let sy = 0; sy < 8; sy++) {
        for (let sx = 0; sx < 16; sx++) {
          sampled += heatClouds(((sx + 0.5) / 16) * (cols / unit), ((sy + 0.5) / 8) * (fieldRows / unit), time, seed)
        }
      }

      const centre = sampled / 128

      const period = maskW + MARQUEE.gap
      const crawl = Math.floor(crawlPos)

      for (let row = 0; row < rows; row++) {
        const y = (row + 0.5) * cell
        const base = row * cols

        if (y > floor) {
          pixels.fill(0, base, base + cols)
          continue
        }

        const inZone = y > zoneTop
        const depth = inZone ? (y - zoneTop) / dripPx : 0
        const body = FIELD.body * (1 - y / Math.max(floor, 1))
        const stencilRow = maskW > 0 && row >= bandTop && row < bandTop + bandRows ? (row - bandTop) * maskW : -1

        for (let col = 0; col < cols; col++) {
          const i = base + col
          let h = Math.min(
            FIELD.cloudCap,
            (heatClouds(col / unit, row / unit, time, seed) - centre) * FIELD.contrast + FIELD.warmth
          )

          for (let f = 0; f < flames.length; f += 2) {
            const dx = col - flames[f]
            const dy = row - flames[f + 1]

            h += FLAMES.strength * level.touch * Math.exp(-(dx * dx + dy * dy) * flameInv)
          }

          h += body + heat[i] + level.heat + (hash2(col, row, seed + speckleBeat) - 0.5) * FIELD.grain * 2

          if (stencilRow >= 0) {
            const u = (col + crawl + shift) % period
            const mark = u < maskW ? mask[stencilRow + u] : 0

            if (mark === 2) h = Math.min(Math.max(h + 0.1, MARQUEE.heat), thresholds[4] - 0.01)
            else if (mark === 1) h = Math.min(h - MARQUEE.outline, thresholds[2] - 0.02)
          }

          if (inZone) {
            const group = Math.floor(col / EDGE.dripWidth)
            const ooze = noise2(group * 0.9 + seed, time * 0.12 * EDGE.dripSpeed, seed + 31)
            const reach = 0.1 + 0.95 * ooze * ooze + heat[i] * 0.6
            const fray = hash2(col, row, seed + 41 + edgeBeat) * 0.2

            if (depth > reach - fray) {
              pixels[i] = 0
              continue
            }

            h -= depth * 0.12
          }

          if (h < thresholds[0]) {
            pixels[i] = 0
            continue
          }

          let band = thresholds.length - 1

          while (band > 0 && h < thresholds[band]) band--

          pixels[i] = palette[band]
        }
      }

      offCtx.putImageData(image, 0, 0)
      ctx.clearRect(0, 0, width, height)
      ctx.drawImage(off, gridX, 0, cols * cell, rows * cell)

      const gap = FIELD.gap
      const seamDepth = Math.min(height, floor + cell)

      for (let col = 1; col <= cols; col++) ctx.clearRect(gridX + col * cell - gap, 0, gap, seamDepth)

      for (let row = 1; row * cell - gap < seamDepth; row++) ctx.clearRect(0, row * cell - gap, width, gap)
    }

    const step = (dt: number) => {
      const goal = INTENSITY.levels[liveRef.current.intensity]
      const follow = 1 - Math.exp(-dt / (INTENSITY.ease / 3))

      level.heat += (goal.heat - level.heat) * follow
      level.speed += (goal.speed - level.speed) * follow
      level.touch += (goal.touch - level.touch) * follow
      time += dt * FIELD.speed * level.speed
      revealTime += dt

      if (liveRef.current.playing) crawlPos += dt * MARQUEE.speed

      const keep = Math.pow(CURSOR.cool, dt * 60)

      for (let i = 0; i < heat.length; i++) heat[i] *= keep

      const idle = !finePointer || performance.now() - lastMove > CURSOR.idleAfter * 1000

      if (idle) {
        const targetX = width * (0.5 + 0.4 * Math.sin(time * 0.31))
        const targetY = floorPx * (0.42 + 0.3 * Math.sin(time * 0.47 + 1))

        if (ghostX < 0) {
          ghostX = pointerX >= 0 ? pointerX : targetX
          ghostY = pointerY >= 0 ? pointerY : targetY
        }

        const follow = 1 - Math.exp(-dt * 1.2)
        const nextX = ghostX + (targetX - ghostX) * follow
        const nextY = ghostY + (targetY - ghostY) * follow

        stroke(ghostX, ghostY, nextX, nextY, Math.min(0.6, CURSOR.ghost * level.touch))
        ghostX = nextX
        ghostY = nextY
      } else {
        ghostX = -1
      }

      for (let w = waves.length - 1; w >= 0; w--) {
        const wave = waves[w]

        wave.age += dt

        const p = wave.age / CURSOR.burstTime

        if (p >= 1) {
          waves.splice(w, 1)
          continue
        }

        const radius = CURSOR.burstReach * level.touch * easeOut(p)
        const dots = Math.max(8, Math.ceil((2 * Math.PI * radius) / (cell * 1.4)))

        for (let d = 0; d < dots; d++) {
          const a = (d / dots) * Math.PI * 2

          deposit(wave.x + Math.cos(a) * radius, wave.y + Math.sin(a) * radius, 0.5 * (1 - p), cell * 2.2)
        }
      }
    }

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)

      const dt = Math.min(0.1, (now - last) / 1000)

      last = now
      pending += dt

      if (pending < 1 / FIELD.fps) return

      step(Math.min(pending, 0.25))
      pending = 0
      render()
    }

    const start = () => {
      if (running) return

      running = true
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }

    const stop = () => {
      running = false
      cancelAnimationFrame(raf)
    }

    const sync = () => {
      if (onScreen && !document.hidden && (!reduce || liveRef.current.playing)) start()
      else stop()
    }

    const draw = () => {
      if (running) return

      Object.assign(level, INTENSITY.levels[liveRef.current.intensity])
      render()
    }

    const respell = () => {
      spell()

      const period = maskW + MARQUEE.gap

      shift = (period - ((cols + Math.floor(crawlPos)) % period)) % period
      draw()
    }

    controlsRef.current = { sync, draw, spell: respell }

    const handlePointerMove = (event: PointerEvent) => {
      if (!finePointer || !running) return

      const rect = panel.getBoundingClientRect()
      const x = event.clientX - rect.left
      const y = event.clientY - rect.top

      const strength = Math.min(0.7, CURSOR.strength * level.touch)

      if (pointerX >= 0 && performance.now() - lastMove < 120) stroke(pointerX, pointerY, x, y, strength)
      else deposit(x, y, strength, CURSOR.size * (0.7 + 0.3 * level.touch))

      pointerX = x
      pointerY = y
      lastMove = performance.now()
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (!running || (event.target as HTMLElement).closest('a, button')) return

      const rect = panel.getBoundingClientRect()

      waves.push({ x: event.clientX - rect.left, y: event.clientY - rect.top, age: 0 })
    }

    const handleResize = () => {
      measure()
      render()
    }

    const resizeObserver = new ResizeObserver(handleResize)

    const viewObserver = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      sync()
    })

    measure()
    render()
    sync()
    resizeObserver.observe(panel)

    if (copyRef.current) resizeObserver.observe(copyRef.current)

    viewObserver.observe(canvas)
    document.fonts?.ready.then(handleResize)
    panel.addEventListener('pointermove', handlePointerMove, { passive: true })
    panel.addEventListener('pointerdown', handlePointerDown, { passive: true })
    document.addEventListener('visibilitychange', sync)

    return () => {
      stop()
      controlsRef.current = null
      resizeObserver.disconnect()
      viewObserver.disconnect()
      panel.removeEventListener('pointermove', handlePointerMove)
      panel.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [copyRef])

  return <canvas ref={canvasRef} aria-hidden className='pointer-events-none absolute inset-0 size-full' />
}

export default HeatField
