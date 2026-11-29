'use client'

// React Imports
import { useId, useMemo } from 'react'

// Type Imports
import type { GanttStep } from '@/components/shadcn-studio/blocks/gantt-chart-04/gantt-chart-04'
import type { StepLayout } from '@/components/shadcn-studio/blocks/gantt-chart-04/content/gantt-timeline-engine'

// Component Imports
import {
  getStepBounds,
  ROW_HEIGHT_PX
} from '@/components/shadcn-studio/blocks/gantt-chart-04/content/gantt-timeline-engine'

type Point = { x: number; y: number }

type Link = {
  key: string
  fromId: string
  toId: string
  conflict: boolean
  path: string
}

const CORNER_RADIUS = 6
const LEAD_GAP = 12
const MIN_DIRECT_DX = 14
const ARROW_INSET = 1

// Rounds every interior corner of an orthogonal polyline with a quadratic curve so connectors read as
// smooth elbows instead of hard right angles.
function toRoundedPath(points: Point[], radius: number) {
  let d = `M ${points[0].x} ${points[0].y}`

  for (let i = 1; i < points.length - 1; i++) {
    const prev = points[i - 1]
    const corner = points[i]
    const next = points[i + 1]

    const inLength = Math.hypot(corner.x - prev.x, corner.y - prev.y)
    const outLength = Math.hypot(next.x - corner.x, next.y - corner.y)
    const inRadius = Math.min(radius, inLength / 2)
    const outRadius = Math.min(radius, outLength / 2)

    const start = {
      x: corner.x - ((corner.x - prev.x) / inLength) * inRadius,
      y: corner.y - ((corner.y - prev.y) / inLength) * inRadius
    }

    const end = {
      x: corner.x + ((next.x - corner.x) / outLength) * outRadius,
      y: corner.y + ((next.y - corner.y) / outLength) * outRadius
    }

    d += ` L ${start.x} ${start.y} Q ${corner.x} ${corner.y} ${end.x} ${end.y}`
  }

  const last = points[points.length - 1]

  return `${d} L ${last.x} ${last.y}`
}

function buildPoints(from: Point, to: Point): Point[] {
  const dx = to.x - from.x

  if (dx >= MIN_DIRECT_DX) {
    const elbowX = from.x + Math.min(LEAD_GAP, dx / 2)

    return [from, { x: elbowX, y: from.y }, { x: elbowX, y: to.y }, to]
  }

  // Successor starts at/before the predecessor ends: leave the bar, drop into the gap between
  // rows, run back under it, then enter the successor from the left.
  const direction = to.y >= from.y ? 1 : -1
  const channelY = from.y + direction * (ROW_HEIGHT_PX / 2)

  return [
    from,
    { x: from.x + LEAD_GAP, y: from.y },
    { x: from.x + LEAD_GAP, y: channelY },
    { x: to.x - LEAD_GAP, y: channelY },
    { x: to.x - LEAD_GAP, y: to.y },
    to
  ]
}

// Props
type Props = {
  steps: GanttStep[]
  layout: Map<string, StepLayout>
  rowIndexByStep: Map<string, number>
  dayWidthPx: number
  width: number
  height: number
  activeId: string | null
}

export function GanttConnectors({ steps, layout, rowIndexByStep, dayWidthPx, width, height, activeId }: Props) {
  // Vars
  const markerId = useId().replace(/:/g, '')

  const links = useMemo(() => {
    const stepById = new Map(steps.map(step => [step.id, step]))
    const result: Link[] = []

    steps.forEach(step => {
      step.dependsOn.forEach(dependencyId => {
        const predecessor = stepById.get(dependencyId)
        const predecessorLayout = layout.get(dependencyId)
        const stepLayout = layout.get(step.id)
        const predecessorRow = rowIndexByStep.get(dependencyId)
        const stepRow = rowIndexByStep.get(step.id)

        if (!predecessor || !predecessorLayout || !stepLayout || predecessorRow === undefined || stepRow === undefined)
          return

        const from = {
          x: getStepBounds(predecessor.kind, predecessorLayout, dayWidthPx).right,
          y: predecessorRow * ROW_HEIGHT_PX + ROW_HEIGHT_PX / 2
        }

        const to = {
          x: getStepBounds(step.kind, stepLayout, dayWidthPx).left - ARROW_INSET,
          y: stepRow * ROW_HEIGHT_PX + ROW_HEIGHT_PX / 2
        }

        result.push({
          key: `${dependencyId}->${step.id}`,
          fromId: dependencyId,
          toId: step.id,
          conflict: stepLayout.startIndex <= predecessorLayout.endIndex,
          path: toRoundedPath(buildPoints(from, to), CORNER_RADIUS)
        })
      })
    })

    return result
  }, [steps, layout, rowIndexByStep, dayWidthPx])

  const isActive = (link: Link) => activeId !== null && (link.fromId === activeId || link.toId === activeId)
  const ordered = [...links].sort((a, b) => Number(isActive(a)) - Number(isActive(b)))

  return (
    <svg aria-hidden width={width} height={height} className='pointer-events-none absolute inset-0 z-0 overflow-hidden'>
      <defs>
        <marker
          id={`${markerId}-idle`}
          viewBox='0 0 8 8'
          refX='7'
          refY='4'
          markerWidth='7'
          markerHeight='7'
          markerUnits='userSpaceOnUse'
          orient='auto'
        >
          <path d='M0 0.5 L7 4 L0 7.5 Z' className='fill-muted-foreground/60' />
        </marker>
        <marker
          id={`${markerId}-active`}
          viewBox='0 0 8 8'
          refX='7'
          refY='4'
          markerWidth='8'
          markerHeight='8'
          markerUnits='userSpaceOnUse'
          orient='auto'
        >
          <path d='M0 0.5 L7 4 L0 7.5 Z' className='fill-primary' />
        </marker>
        <marker
          id={`${markerId}-conflict`}
          viewBox='0 0 8 8'
          refX='7'
          refY='4'
          markerWidth='7'
          markerHeight='7'
          markerUnits='userSpaceOnUse'
          orient='auto'
        >
          <path d='M0 0.5 L7 4 L0 7.5 Z' className='fill-destructive' />
        </marker>
      </defs>

      {ordered.map(link => {
        const active = activeId !== null && (link.fromId === activeId || link.toId === activeId)
        const variant = link.conflict ? 'conflict' : active ? 'active' : 'idle'

        return (
          <path
            key={link.key}
            d={link.path}
            fill='none'
            strokeWidth={active ? 2 : 1.5}
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeDasharray={link.conflict ? '4 3' : undefined}
            markerEnd={`url(#${markerId}-${variant})`}
            className={link.conflict ? 'stroke-destructive' : active ? 'stroke-primary' : 'stroke-muted-foreground/50'}
          />
        )
      })}
    </svg>
  )
}
