'use client'

// React Imports
import { useEffect, useRef } from 'react'

// Type Imports
import type { TopicType } from '@/components/shadcn-studio/blocks/hero-section-47/data'

// Config Imports
import { BOARD, clamp, mod, niceStep, TOPICS } from '@/components/shadcn-studio/blocks/hero-section-47/data'

const PALETTE = {
  ink: '#111418',
  board: '#ffffff',
  vars: ['#e8590c', '#2563eb', '#c2255c'],
  serif: '"STIX Two Text", "Times New Roman", serif',
  mono: '"DM Mono", ui-monospace, monospace'
}

type BoxType = { x: number; y: number; w: number; h: number }

type SceneStateType = {
  time: number
  phase: number
  cycles: number
  tickAt: number
  flight: number
  sweep: number
  scale: number
  yMax: number
  still: boolean
  pen: string
}

type SceneType = {
  advance: (state: SceneStateType, values: number[], dt: number, box: BoxType) => void
  draw: (ctx: CanvasRenderingContext2D, box: BoxType, values: number[], state: SceneStateType, em: number[]) => void
  ghost: (ctx: CanvasRenderingContext2D, box: BoxType, values: number[], state: SceneStateType, phase: number) => void
}

const createSceneState = (): SceneStateType => ({
  time: 0,
  phase: 0,
  cycles: 0,
  tickAt: -10,
  flight: 0,
  sweep: 0,
  scale: 0,
  yMax: 0,
  still: false,
  pen: PALETTE.ink
})

const TAU = Math.PI * 2

const tint = (hex: string, alpha: number) => {
  const n = parseInt(hex.slice(1), 16)

  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`
}

const faint = (alpha: number) => tint(PALETTE.ink, alpha)

const segment = (ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number) => {
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(x2, y2)
}

const stroke = (ctx: CanvasRenderingContext2D, color: string, width: number, dash: number[] = []) => {
  ctx.setLineDash(dash)
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.stroke()
  ctx.setLineDash([])
}

const chalk = (ctx: CanvasRenderingContext2D, color: string | CanvasGradient, width: number) => {
  if (BOARD.glow > 0) {
    ctx.save()
    ctx.strokeStyle = color
    ctx.globalAlpha *= 0.05 * BOARD.glow
    ctx.lineWidth = width + 12
    ctx.stroke()
    ctx.globalAlpha *= 2.4
    ctx.lineWidth = width + 4
    ctx.stroke()
    ctx.restore()
  }

  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.stroke()
}

const dot = (ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string, glow = false) => {
  if (glow) {
    ctx.beginPath()
    ctx.arc(x, y, radius * 3.2, 0, TAU)
    ctx.fillStyle = tint(color, 0.08 * BOARD.glow)
    ctx.fill()
  }

  ctx.beginPath()
  ctx.arc(x, y, radius, 0, TAU)
  ctx.fillStyle = color
  ctx.fill()
}

const arrow = (ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, color: string) => {
  const angle = Math.atan2(y2 - y1, x2 - x1)

  segment(ctx, x1, y1, x2, y2)
  stroke(ctx, color, 1.6)
  ctx.beginPath()
  ctx.moveTo(x2 - 7 * Math.cos(angle - 0.45), y2 - 7 * Math.sin(angle - 0.45))
  ctx.lineTo(x2, y2)
  ctx.lineTo(x2 - 7 * Math.cos(angle + 0.45), y2 - 7 * Math.sin(angle + 0.45))
  stroke(ctx, color, 1.6)
}

const dimension = (ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, color: string) => {
  const across = Math.atan2(y2 - y1, x2 - x1) + Math.PI / 2
  const dx = Math.cos(across) * 5
  const dy = Math.sin(across) * 5

  segment(ctx, x1, y1, x2, y2)
  stroke(ctx, color, 1)
  ctx.beginPath()
  ctx.moveTo(x1 - dx, y1 - dy)
  ctx.lineTo(x1 + dx, y1 + dy)
  ctx.moveTo(x2 - dx, y2 - dy)
  ctx.lineTo(x2 + dx, y2 + dy)
  stroke(ctx, color, 1)
}

const symbol = (
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  align: CanvasTextAlign = 'center'
) => {
  ctx.font = `italic 400 19px ${PALETTE.serif}`
  ctx.fillStyle = color
  ctx.textAlign = align
  ctx.textBaseline = 'middle'
  ctx.fillText(text, x, y)
}

const label = (
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  align: CanvasTextAlign = 'left',
  size = 11
) => {
  ctx.font = `400 ${size}px ${PALETTE.mono}`
  ctx.fillStyle = color
  ctx.textAlign = align
  ctx.textBaseline = 'middle'
  ctx.fillText(text, x, y)
}

const withAlpha = (ctx: CanvasRenderingContext2D, alpha: number, paint: () => void) => {
  ctx.save()
  ctx.globalAlpha *= alpha
  paint()
  ctx.restore()
}

const fadeRight = (ctx: CanvasRenderingContext2D, from: number, to: number, color: string) => {
  const gradient = ctx.createLinearGradient(from, 0, to, 0)

  gradient.addColorStop(0, color)
  gradient.addColorStop(0.65, tint(color, 0.7))
  gradient.addColorStop(1, tint(color, 0.12))

  return gradient
}

const riding = (offset: number, span: number, start: number) => {
  const at = start + mod(offset - start, span)
  const progress = (at - start) / span

  return { at, fade: clamp(Math.min(progress, 1 - progress) / 0.14, 0, 1) }
}

const defaultsOf = (id: TopicType['id']) => TOPICS.find(topic => topic.id === id)!.params.map(param => param.value)

const WAVE_SPEED = 1.25

const waveLayout = (box: BoxType) => {
  const unit = Math.min(box.h * 0.25, box.w * 0.095)
  const rMax = unit * 1.6
  const cx = box.x + rMax + 4
  const x0 = cx + rMax + Math.max(36, box.w * 0.05)

  return { unit, rMax, cx, cy: box.y + box.h / 2, x0, x1: box.x + box.w, c: (box.x + box.w - x0) * 0.09 }
}

const wavePath = (ctx: CanvasRenderingContext2D, box: BoxType, values: number[], phase: number) => {
  const [amplitude, omega, phi] = values
  const layout = waveLayout(box)
  const angle = phase + phi * Math.PI
  const radius = amplitude * layout.unit
  const speed = omega * WAVE_SPEED

  ctx.beginPath()

  for (let x = layout.x0; x <= layout.x1 + 1; x += 2) {
    const y = layout.cy - radius * Math.sin(angle - (speed * (x - layout.x0)) / layout.c)

    if (x === layout.x0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
}

const wave: SceneType = {
  advance: (state, values, dt) => {
    state.phase += dt * values[1] * WAVE_SPEED
  },
  draw: (ctx, box, values, state, em) => {
    const [amplitude, omega, phi] = values
    const layout = waveLayout(box)
    const { cx, cy, x0, x1, rMax } = layout
    const radius = amplitude * layout.unit
    const angle = state.phase + phi * Math.PI
    const lambda = (TAU * layout.c) / (omega * WAVE_SPEED)

    segment(ctx, cx - rMax - 4, cy, x1, cy)
    stroke(ctx, faint(0.14), 1)
    segment(ctx, cx, cy - rMax - 4, cx, cy + rMax + 4)
    stroke(ctx, faint(0.1), 1)
    segment(ctx, x0, cy - rMax - 4, x0, cy + rMax + 4)
    stroke(ctx, faint(0.14), 1)

    for (let x = x0 + lambda / 4; x < x1 - 4; x += lambda / 4) {
      segment(ctx, x, cy - 3, x, cy + 3)
      stroke(ctx, faint(0.22), 1)
    }

    label(ctx, 'time →', x1, cy + 16, faint(0.4), 'right')

    ctx.beginPath()
    ctx.arc(cx, cy, rMax, 0, TAU)
    stroke(ctx, faint(0.09), 1, [2, 5])

    withAlpha(ctx, em[0], () => {
      ctx.beginPath()
      ctx.arc(cx, cy, radius, 0, TAU)
      stroke(ctx, tint(PALETTE.vars[0], 0.85), 1.3)
      segment(ctx, x0, cy - radius, x1, cy - radius)
      stroke(ctx, tint(PALETTE.vars[0], 0.3), 1, [3, 6])
      segment(ctx, x0, cy + radius, x1, cy + radius)
      stroke(ctx, tint(PALETTE.vars[0], 0.3), 1, [3, 6])
      dimension(ctx, x1 - 20, cy, x1 - 20, cy - radius, PALETTE.vars[0])
      symbol(ctx, 'A', x1 - 34, cy - radius / 2, PALETTE.vars[0])
    })

    withAlpha(ctx, em[1], () => {
      const crest = mod(angle - Math.PI / 2, TAU) * (layout.c / (omega * WAVE_SPEED))
      const span = riding(crest, lambda, (x1 - x0) * 0.04)
      const left = x0 + span.at
      const right = left + lambda
      const room = clamp((x1 - 40 - right) / 40, 0, 1)
      const y = cy - radius - 18

      withAlpha(ctx, span.fade * room, () => {
        segment(ctx, left, cy - radius, left, y)
        stroke(ctx, tint(PALETTE.vars[1], 0.45), 1, [2, 3])
        segment(ctx, right, cy - radius, right, y)
        stroke(ctx, tint(PALETTE.vars[1], 0.45), 1, [2, 3])
        dimension(ctx, left, y, right, y, PALETTE.vars[1])
        symbol(ctx, 'λ', (left + right) / 2, y - 13, PALETTE.vars[1])
        dot(ctx, left, cy - radius, 3, PALETTE.vars[1])
        dot(ctx, right, cy - radius, 3, PALETTE.vars[1])
      })
    })

    withAlpha(ctx, em[2], () => {
      const start = phi * Math.PI

      segment(ctx, cx, cy, cx + radius * Math.cos(start), cy - radius * Math.sin(start))
      stroke(ctx, tint(PALETTE.vars[2], 0.8), 1.2, [4, 4])
      ctx.beginPath()
      ctx.arc(cx, cy, 22, 0, -start, true)
      stroke(ctx, PALETTE.vars[2], 1.3)
      symbol(
        ctx,
        'φ',
        cx + 38 * Math.cos(Math.max(start / 2, 0.3)),
        cy - 38 * Math.sin(Math.max(start / 2, 0.3)),
        PALETTE.vars[2]
      )
    })

    const px = cx + radius * Math.cos(angle)
    const py = cy - radius * Math.sin(angle)

    segment(ctx, cx, cy, px, py)
    stroke(ctx, faint(0.6), 1.2)
    segment(ctx, px, py, x0, py)
    stroke(ctx, faint(0.4), 1, [3, 4])

    wavePath(ctx, box, values, state.phase)
    chalk(ctx, fadeRight(ctx, x0, x1, state.pen), 2.6)

    dot(ctx, cx, cy, 2.5, faint(0.5))
    dot(ctx, px, py, 5, PALETTE.ink, true)
    dot(ctx, x0, py, 3.5, PALETTE.ink, true)
  },
  ghost: (ctx, box, values, state, phase) => {
    const layout = waveLayout(box)

    wavePath(ctx, box, values, phase)
    stroke(ctx, state.pen, 1)
    ctx.beginPath()
    ctx.arc(layout.cx, layout.cy, values[0] * layout.unit, 0, TAU)
    stroke(ctx, tint(PALETTE.vars[0], 0.6), 1)
  }
}

const flightOf = ([speed, degrees, gravity]: number[]) => {
  const angle = (degrees * Math.PI) / 180

  return {
    angle,
    range: (speed * speed * Math.sin(2 * angle)) / gravity,
    peak: (speed * Math.sin(angle)) ** 2 / (2 * gravity),
    time: (2 * speed * Math.sin(angle)) / gravity
  }
}

const BASE_THROW = flightOf(defaultsOf('projectile'))

const throwLayout = (box: BoxType) => ({
  ox: box.x + 26,
  ground: box.y + box.h - 18,
  width: box.w - 26 - 64,
  height: box.h - 66
})

const heightAt = (values: number[], x: number) => {
  const [speed, degrees, gravity] = values
  const angle = (degrees * Math.PI) / 180

  return x * Math.tan(angle) - (gravity * x * x) / (2 * speed * speed * Math.cos(angle) ** 2)
}

const throwPath = (ctx: CanvasRenderingContext2D, box: BoxType, values: number[], scale: number, upTo = 1) => {
  const layout = throwLayout(box)
  const range = flightOf(values).range

  ctx.beginPath()

  for (let i = 0; i <= 90; i++) {
    const x = (range * upTo * i) / 90
    const px = layout.ox + x * scale
    const py = layout.ground - heightAt(values, x) * scale

    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
}

const projectile: SceneType = {
  advance: (state, values, dt, box) => {
    const flight = flightOf(values)
    const layout = throwLayout(box)

    const fit = Math.min((layout.width * 0.96) / flight.range, (layout.height * 0.92) / flight.peak)
    const target = Math.min((layout.width * 0.6) / BASE_THROW.range, (layout.height * 0.7) / BASE_THROW.peak, fit)

    state.scale = Math.min(state.scale ? state.scale + (target - state.scale) * 0.07 : target, fit)
    state.flight += dt / clamp(flight.time * 0.7, 1.1, 2.8)

    if (state.flight > 1.45) state.flight = 0
  },
  draw: (ctx, box, values, state, em) => {
    const [speed, , gravity] = values
    const flight = flightOf(values)
    const layout = throwLayout(box)
    const { ox, ground } = layout
    const scale = state.scale
    const landX = ox + flight.range * scale
    const step = niceStep(80 / scale)

    segment(ctx, box.x, ground, box.x + box.w, ground)
    stroke(ctx, faint(0.24), 1)

    for (let metres = step; ox + metres * scale < box.x + box.w - 16; metres += step) {
      const x = ox + metres * scale

      segment(ctx, x, ground, x, ground + 4)
      stroke(ctx, faint(0.3), 1)
      label(ctx, `${metres} m`, x, ground + 15, faint(0.38), 'center', 10)
    }

    throwPath(ctx, box, values, scale)
    stroke(ctx, faint(0.22), 1, [2, 5])

    const along = state.still ? 1 : Math.min(state.flight, 1)

    throwPath(ctx, box, values, scale, along)
    chalk(ctx, state.pen, 2.6)

    segment(ctx, ox, ground, landX, ground)
    stroke(ctx, faint(0.7), 2)
    segment(ctx, landX, ground - 6, landX, ground + 6)
    stroke(ctx, PALETTE.ink, 1.4)

    const roomRight = landX < box.x + box.w - 110

    label(
      ctx,
      `R = ${flight.range.toFixed(1)} m`,
      roomRight ? landX + 16 : landX - 22,
      ground - 16,
      PALETTE.ink,
      roomRight ? 'left' : 'right',
      12
    )

    if (!state.still && state.flight > 1) {
      const k = (state.flight - 1) / 0.45

      ctx.beginPath()
      ctx.arc(landX, ground, 4 + k * 22, 0, TAU)
      stroke(ctx, faint(0.55 * (1 - k)), 1.2)
    }

    withAlpha(ctx, em[1], () => {
      ctx.beginPath()
      ctx.arc(ox, ground, 38, 0, -flight.angle, true)
      stroke(ctx, PALETTE.vars[1], 1.3)
      symbol(ctx, 'θ', ox + 54 * Math.cos(flight.angle / 2), ground - 54 * Math.sin(flight.angle / 2), PALETTE.vars[1])
    })

    withAlpha(ctx, em[0], () => {
      const length = 30 + speed * 2.8
      const tipX = ox + length * Math.cos(flight.angle)
      const tipY = ground - length * Math.sin(flight.angle)

      arrow(ctx, ox, ground, tipX, tipY, PALETTE.vars[0])
      symbol(ctx, 'v', tipX - 14 * Math.sin(flight.angle), tipY - 14 * Math.cos(flight.angle), PALETTE.vars[0])
    })

    const at = state.still ? 0.5 : Math.min(state.flight, 1)
    const bx = ox + flight.range * at * scale
    const by = ground - heightAt(values, flight.range * at) * scale

    withAlpha(ctx, em[2], () => {
      const length = 12 + gravity * 1.5

      arrow(ctx, bx, by + 10, bx, by + 10 + length, PALETTE.vars[2])
      symbol(ctx, 'g', bx + 14, by + 10 + length / 2, PALETTE.vars[2], 'left')
    })

    dot(ctx, ox, ground, 3, faint(0.6))
    dot(ctx, bx, by, 5.5, PALETTE.ink, true)
  },
  ghost: (ctx, box, values, state) => {
    throwPath(ctx, box, values, state.scale)
    stroke(ctx, state.pen, 1)
  }
}

const SWING = 0.4
const TRACE_SECONDS = 6
const MAX_LENGTH = TOPICS.find(topic => topic.id === 'pendulum')!.params[0].max

const periodOf = (length: number, gravity: number) => TAU * Math.sqrt(length / gravity)

const swingLayout = (box: BoxType) => {
  const width = clamp(box.w * 0.3, 130, 380)
  const pivotY = box.y + 10
  const reach = box.h - 46

  return {
    width,
    pivotX: box.x + width * 0.55,
    pivotY,
    scale: reach / MAX_LENGTH,
    tx0: box.x + width + 28,
    tx1: box.x + box.w,
    tcy: pivotY + reach * 0.55,
    amp: Math.min(box.h * 0.26, 96)
  }
}

const tracePath = (ctx: CanvasRenderingContext2D, box: BoxType, values: number[], phase: number) => {
  const layout = swingLayout(box)
  const period = periodOf(values[0], values[1])
  const perSecond = (layout.tx1 - layout.tx0) / TRACE_SECONDS

  ctx.beginPath()

  for (let x = layout.tx0; x <= layout.tx1 + 1; x += 2) {
    const ago = (x - layout.tx0) / perSecond
    const y = layout.tcy - Math.cos(phase - (TAU * ago) / period) * layout.amp

    if (x === layout.tx0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
}

const pendulum: SceneType = {
  advance: (state, values, dt) => {
    state.time += dt
    state.phase += (dt * TAU) / periodOf(values[0], values[1])

    const cycles = Math.floor(state.phase / TAU)

    if (cycles !== state.cycles) {
      state.cycles = cycles
      state.tickAt = state.time
    }
  },
  draw: (ctx, box, values, state, em) => {
    const [length, gravity] = values
    const layout = swingLayout(box)
    const { pivotX, pivotY, tx0, tx1, tcy, amp } = layout
    const period = periodOf(length, gravity)
    const swing = SWING * Math.cos(state.phase)
    const rod = length * layout.scale
    const bobX = pivotX + rod * Math.sin(swing)
    const bobY = pivotY + rod * Math.cos(swing)
    const perSecond = (tx1 - tx0) / TRACE_SECONDS

    segment(ctx, pivotX - 34, pivotY, pivotX + 34, pivotY)
    stroke(ctx, faint(0.4), 1)

    for (let i = -3; i <= 4; i++) {
      segment(ctx, pivotX + i * 9, pivotY, pivotX + i * 9 - 6, pivotY - 6)
      stroke(ctx, faint(0.2), 1)
    }

    segment(ctx, pivotX, pivotY, pivotX, pivotY + rod + 20)
    stroke(ctx, faint(0.1), 1, [2, 5])
    ctx.beginPath()
    ctx.arc(pivotX, pivotY, rod, Math.PI / 2 - SWING, Math.PI / 2 + SWING)
    stroke(ctx, faint(0.26), 1, [2, 4])

    withAlpha(ctx, em[0], () => {
      const x = Math.max(box.x + 22, pivotX - rod * Math.sin(SWING) - 30)

      dimension(ctx, x, pivotY, x, pivotY + rod, PALETTE.vars[0])
      symbol(ctx, 'L', x - 14, pivotY + rod / 2, PALETTE.vars[0])
    })

    segment(ctx, pivotX, pivotY, bobX, bobY)
    stroke(ctx, faint(0.8), 1.5)
    dot(ctx, pivotX, pivotY, 3, PALETTE.ink)

    const since = state.time - state.tickAt

    if (!state.still && since < 0.9) {
      ctx.beginPath()
      ctx.arc(bobX, bobY, 10 + since * 34, 0, TAU)
      stroke(ctx, faint(0.5 * (1 - since / 0.9)), 1.2)
    }

    dot(ctx, bobX, bobY, 9.5, PALETTE.ink, true)

    withAlpha(ctx, em[1], () => {
      const pull = 12 + gravity * 1.4

      arrow(ctx, bobX, bobY + 15, bobX, bobY + 15 + pull, PALETTE.vars[2])
      symbol(ctx, 'g', bobX + 13, bobY + 15 + pull / 2, PALETTE.vars[2], 'left')
    })

    segment(ctx, tx0, tcy, tx1, tcy)
    stroke(ctx, faint(0.14), 1)
    segment(ctx, tx0, tcy - amp - 6, tx0, tcy + amp + 6)
    stroke(ctx, faint(0.14), 1)
    label(ctx, 'time →', tx1, tcy + amp + 14, faint(0.4), 'right')

    const traceY = tcy - Math.cos(state.phase) * amp

    segment(ctx, bobX, bobY, tx0, traceY)
    stroke(ctx, faint(0.22), 1, [3, 4])

    tracePath(ctx, box, values, state.phase)
    chalk(ctx, fadeRight(ctx, tx0, tx1, state.pen), 2.6)
    dot(ctx, tx0, traceY, 3.5, PALETTE.ink, true)

    const peak = (mod(state.phase, TAU) / TAU) * period * perSecond
    const span = riding(peak, period * perSecond, (tx1 - tx0) * 0.05)
    const left = tx0 + span.at
    const right = left + period * perSecond
    const room = clamp((tx1 - 30 - right) / 40, 0, 1)
    const y = tcy - amp - 18

    withAlpha(ctx, span.fade * room, () => {
      segment(ctx, left, tcy - amp, left, y)
      stroke(ctx, faint(0.35), 1, [2, 3])
      segment(ctx, right, tcy - amp, right, y)
      stroke(ctx, faint(0.35), 1, [2, 3])
      dimension(ctx, left, y, right, y, faint(0.8))
      label(ctx, `T = ${period.toFixed(2)} s`, (left + right) / 2, y - 12, PALETTE.ink, 'center', 12)
    })
  },
  ghost: (ctx, box, values, state, phase) => {
    tracePath(ctx, box, values, phase)
    stroke(ctx, state.pen, 1)
  }
}

const money = (value: number) => {
  if (value >= 10000) return `$${Math.round(value / 1000)}k`
  if (value >= 1000) return `$${(value / 1000).toFixed(1)}k`

  return `$${Math.round(value)}`
}

const growthLayout = (box: BoxType) => ({
  left: box.x + 52,
  right: box.x + box.w - 6,
  top: box.y + 18,
  bottom: box.y + box.h - 22
})

const growthPath = (ctx: CanvasRenderingContext2D, box: BoxType, values: number[], yMax: number) => {
  const [principal, rate, years] = values
  const layout = growthLayout(box)
  const slot = (layout.right - layout.left) / (years + 1)

  ctx.beginPath()

  for (let i = 0; i <= 120; i++) {
    const k = (years * i) / 120
    const x = layout.left + slot * (k + 0.5)
    const y = layout.bottom - ((principal * (1 + rate / 100) ** k) / yMax) * (layout.bottom - layout.top)

    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
}

const growth: SceneType = {
  advance: (state, values, dt) => {
    const [principal, rate, years] = values
    const target = principal * (1 + rate / 100) ** years * 1.18

    state.yMax = state.yMax ? state.yMax + (target - state.yMax) * 0.08 : target
    state.sweep += dt / 3.6

    if (state.sweep > 1.3) state.sweep = 0
  },
  draw: (ctx, box, values, state, em) => {
    const [principal, rate, years] = values
    const { left, right, top, bottom } = growthLayout(box)
    const yAt = (value: number) => bottom - (value / state.yMax) * (bottom - top)
    const slot = (right - left) / (years + 1)
    const xAt = (k: number) => left + slot * (k + 0.5)
    const barW = Math.min(slot * 0.56, 26)
    const valueAt = (k: number) => principal * (1 + rate / 100) ** k
    const final = valueAt(years)
    const step = niceStep(state.yMax / 4)

    for (let value = step; value < state.yMax; value += step) {
      segment(ctx, left, yAt(value), right, yAt(value))
      stroke(ctx, faint(0.06), 1)
      label(ctx, money(value), left - 12, yAt(value), faint(0.38), 'right', 10)
    }

    segment(ctx, left, bottom, right, bottom)
    stroke(ctx, faint(0.24), 1)

    for (let times = 2; principal * times < state.yMax; times *= 2) {
      segment(ctx, left, yAt(principal * times), right, yAt(principal * times))
      stroke(ctx, faint(0.16), 1, [2, 6])
      label(ctx, `×${times}`, left + 6, yAt(principal * times) - 9, faint(0.45), 'left', 10)
    }

    for (let k = 0; k <= Math.ceil(years - 0.001); k++) {
      const shown = clamp(years - k + 1, 0, 1)
      const x = xAt(k) - barW / 2

      withAlpha(ctx, shown, () => {
        ctx.fillStyle = tint(PALETTE.vars[0], 0.12 + 0.2 * em[0])
        ctx.fillRect(x, yAt(principal), barW, bottom - yAt(principal))
        ctx.fillStyle = tint(PALETTE.vars[1], 0.14 + 0.3 * em[1])
        ctx.fillRect(x, yAt(valueAt(k)), barW, yAt(principal) - yAt(valueAt(k)))
      })
    }

    withAlpha(ctx, em[0], () => {
      segment(ctx, left, yAt(principal), right, yAt(principal))
      stroke(ctx, tint(PALETTE.vars[0], 0.75), 1, [4, 4])
      symbol(ctx, 'P', left + 8, yAt(principal) - 13, PALETTE.vars[0], 'left')
    })

    withAlpha(ctx, em[1], () => {
      const k = Math.max(years * 0.55, 0.5)

      symbol(ctx, 'r', xAt(k) - barW, (yAt(valueAt(k)) + yAt(principal)) / 2, PALETTE.vars[1], 'right')
    })

    withAlpha(ctx, em[2], () => {
      dimension(ctx, xAt(0), bottom + 11, xAt(years), bottom + 11, PALETTE.vars[2])
      ctx.fillStyle = PALETTE.board
      ctx.fillRect((xAt(0) + xAt(years)) / 2 - 10, bottom + 2, 20, 18)
      symbol(ctx, 'n', (xAt(0) + xAt(years)) / 2, bottom + 11, PALETTE.vars[2])
      ctx.strokeStyle = tint(PALETTE.vars[2], 0.9)
      ctx.lineWidth = 1.2
      ctx.strokeRect(xAt(years) - barW / 2 - 2.5, yAt(final) - 2.5, barW + 5, bottom - yAt(final) + 2.5)
    })

    growthPath(ctx, box, values, state.yMax)
    chalk(ctx, state.pen, 2.6)

    const finalX = xAt(years)

    label(
      ctx,
      `$${Math.round(final).toLocaleString('en-US')}`,
      finalX,
      yAt(final) - 16,
      PALETTE.ink,
      finalX > right - 40 ? 'right' : 'center',
      12
    )

    if (!state.still && state.sweep <= 1) {
      const k = state.sweep * years

      segment(ctx, xAt(k), yAt(valueAt(k)), xAt(k), bottom)
      stroke(ctx, faint(0.18), 1)
      dot(ctx, xAt(k), yAt(valueAt(k)), 4.5, PALETTE.ink, true)
    }
  },
  ghost: (ctx, box, values, state) => {
    growthPath(ctx, box, values, state.yMax)
    stroke(ctx, state.pen, 1)
  }
}

const SCENES: Record<TopicType['id'], SceneType> = { wave, projectile, pendulum, growth }

type Props = {
  topic: number
  values: number[]
  active: number | null
  reduceMotion: boolean
}

type GhostType = { values: number[]; phase: number; born: number }

const FADE_OUT = 260
const FOOT = 16

const toRgb = (hex: string) => [16, 8, 0].map(shift => (parseInt(hex.slice(1), 16) >> shift) & 255)

const toHex = (rgb: number[]) => `#${rgb.map(channel => Math.round(channel).toString(16).padStart(2, '0')).join('')}`

// Canvas can't paint oklch() theme tokens through `tint`, so each one is painted once and read back as hex
const readPalette = (element: HTMLElement) => {
  const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  const style = getComputedStyle(element)

  if (!probe) return

  const resolve = (name: string, fallback: string) => {
    const value = style.getPropertyValue(name).trim()

    if (!value) return fallback

    probe.clearRect(0, 0, 1, 1)
    probe.fillStyle = fallback
    probe.fillStyle = value
    probe.fillRect(0, 0, 1, 1)

    return toHex(Array.from(probe.getImageData(0, 0, 1, 1).data.slice(0, 3)))
  }

  PALETTE.ink = resolve('--foreground', PALETTE.ink)
  PALETTE.board = resolve('--background', PALETTE.board)
  PALETTE.vars = ['--chart-1', '--chart-2', '--chart-3'].map((name, i) => resolve(name, PALETTE.vars[i]))
}

const FormulaCanvas = ({ topic, values, active, reduceMotion }: Props) => {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const latestRef = useRef({ topic, values, active, reduceMotion })

  useEffect(() => {
    latestRef.current = { topic, values, active, reduceMotion }
  }, [topic, values, active, reduceMotion])

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')

    if (!wrap || !canvas || !ctx) return

    readPalette(wrap)

    const snapshot = document.createElement('canvas')
    const snapshotCtx = snapshot.getContext('2d')

    let width = 0
    let height = 0
    let padLeft = 0
    let padRight = 0
    let dpr = 1
    let frame = 0
    let last = performance.now()
    let onScreen = true
    let shown = latestRef.current.topic
    let state = createSceneState()
    let smooth = latestRef.current.values.slice()
    let em = smooth.map(() => 1)
    let ghosts: GhostType[] = []
    let lastGhost = { at: 0, values: smooth.slice() }
    let pen = toRgb(PALETTE.ink)
    let switchAt = -Infinity

    const resize = () => {
      const rect = wrap.getBoundingClientRect()
      const style = getComputedStyle(wrap)

      width = rect.width
      height = rect.height
      padLeft = parseFloat(style.getPropertyValue('--draw-left')) || 0
      padRight = parseFloat(style.getPropertyValue('--draw-right')) || 0
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      snapshot.width = canvas.width
      snapshot.height = canvas.height
    }

    const boxOf = () => ({ x: padLeft, y: 14, w: width - padLeft - padRight, h: height - 14 - FOOT })

    const render = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      const props = latestRef.current
      const box = boxOf()

      last = now

      if (props.topic !== shown) {
        snapshotCtx?.clearRect(0, 0, snapshot.width, snapshot.height)
        snapshotCtx?.drawImage(canvas, 0, 0)
        shown = props.topic
        state = createSceneState()
        smooth = props.values.slice()
        em = smooth.map(() => 1)
        ghosts = []
        lastGhost = { at: now, values: smooth.slice() }
        switchAt = props.reduceMotion ? -Infinity : now
      }

      const topicDef = TOPICS[shown]
      const scene = SCENES[topicDef.id]

      smooth = smooth.map((value, i) => value + ((props.values[i] ?? value) - value) * BOARD.follow)
      em = em.map((value, i) => value + ((props.active === null || props.active === i ? 1 : 0.4) - value) * 0.12)

      if (BOARD.trail > 0 && !props.reduceMotion) {
        const moved = topicDef.params.some(
          (param, i) => Math.abs(smooth[i] - lastGhost.values[i]) / (param.max - param.min) > 0.025
        )

        if (moved && now - lastGhost.at > 60) {
          ghosts.push({ values: smooth.slice(), phase: state.phase, born: now })
          ghosts = ghosts.slice(-BOARD.trailCount)
          lastGhost = { at: now, values: smooth.slice() }
        }

        ghosts = ghosts.filter(ghost => now - ghost.born < BOARD.trail)
      }

      const target = toRgb(props.active === null ? PALETTE.ink : PALETTE.vars[props.active])

      pen = pen.map((channel, i) => channel + (target[i] - channel) * 0.12)
      state.pen = toHex(pen)
      state.still = props.reduceMotion
      scene.advance(state, smooth, props.reduceMotion ? 0 : dt, box)

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)

      const since = now - switchAt

      if (since < FADE_OUT) {
        ctx.save()
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        ctx.globalAlpha = since < 0 ? 0 : 1 - since / FADE_OUT
        ctx.drawImage(snapshot, 0, 0)
        ctx.restore()
      } else {
        const progress = Math.min((since - FADE_OUT) / (BOARD.drawOn * 1000), 1)
        const reveal = 1 - (1 - progress) ** 3
        const edge = reveal * width

        ctx.save()

        if (reveal < 1) {
          ctx.beginPath()
          ctx.rect(0, 0, edge, height)
          ctx.clip()
        }

        ghosts.forEach(ghost => {
          ctx.save()
          ctx.globalAlpha = (1 - (now - ghost.born) / BOARD.trail) ** 2 * 0.2
          scene.ghost(ctx, box, ghost.values, state, ghost.phase)
          ctx.restore()
        })

        scene.draw(ctx, box, smooth, state, em)
        ctx.restore()

        if (reveal < 1) {
          const glow = ctx.createLinearGradient(edge - 80, 0, edge, 0)

          glow.addColorStop(0, tint(PALETTE.vars[1], 0))
          glow.addColorStop(1, tint(PALETTE.vars[1], 0.08 * (1 - reveal)))
          ctx.fillStyle = glow
          ctx.fillRect(edge - 80, 0, 80, height)
        }
      }

      frame = onScreen && !document.hidden ? requestAnimationFrame(render) : 0
    }

    const start = () => {
      if (frame || !onScreen || document.hidden) return
      last = performance.now()
      frame = requestAnimationFrame(render)
    }

    const resizeObserver = new ResizeObserver(resize)

    const viewObserver = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      start()
    })

    // Theme and dark-mode switches land as class/style/attribute changes on <html> or <body>
    const themeObserver = new MutationObserver(() => readPalette(wrap))

    resizeObserver.observe(wrap)
    viewObserver.observe(wrap)
    themeObserver.observe(document.documentElement, { attributes: true })
    themeObserver.observe(document.body, { attributes: true })
    document.addEventListener('visibilitychange', start)
    resize()
    start()

    return () => {
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      viewObserver.disconnect()
      themeObserver.disconnect()
      document.removeEventListener('visibilitychange', start)
    }
  }, [])

  return (
    <div ref={wrapRef} className='absolute inset-0'>
      <canvas ref={canvasRef} className='block size-full' aria-hidden />
    </div>
  )
}

export default FormulaCanvas
