'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'

// Third-party Imports
import { format } from 'date-fns'

// Type Imports
import type { GanttTask, GanttUser } from '@/components/shadcn-studio/blocks/gantt-chart-02/gantt-chart-02'
import type {
  BarPosition,
  TimeUnit
} from '@/components/shadcn-studio/blocks/gantt-chart-02/content/gantt-timeline-engine'

// Component Imports
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { COLOR_CONFIG } from '@/components/shadcn-studio/blocks/gantt-chart-02/content/gantt-task-configs'
import { GanttTaskActionsMenuContent } from '@/components/shadcn-studio/blocks/gantt-chart-02/content/gantt-task-actions-menu'
import {
  clamp,
  unitInclusiveEnd
} from '@/components/shadcn-studio/blocks/gantt-chart-02/content/gantt-timeline-engine'

// Util Imports
import { cn } from '@/lib/utils'

type Props = {
  task: GanttTask
  position: BarPosition
  units: Date[]
  unit: TimeUnit
  users: GanttUser[]
  onEditDetails: (task: GanttTask) => void
  onUpdate: (taskId: string, patch: Partial<GanttTask>) => void
  onDelete: (taskId: string) => void
  onCommit: (taskId: string, startDate: string, dueDate: string) => void
}

type DragKind = 'move' | 'resize-start' | 'resize-end'

export function GanttTaskBar({
  task,
  position,
  units,
  unit,
  users,
  onEditDetails,
  onUpdate,
  onDelete,
  onCommit
}: Props) {
  const [preview, setPreview] = useState<{ left: string; width: string } | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [offscreen, setOffscreen] = useState<'left' | 'right' | null>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const color = COLOR_CONFIG[task.color]

  // Lets the viewer know a task exists off to one side once its bar scrolls out of the
  // visible viewport — otherwise a task outside the current scroll position is just invisible.
  useEffect(() => {
    const bar = barRef.current
    const root = bar?.closest<HTMLElement>('[data-gantt-scroll-root]')

    if (!bar || !root) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting || !entry.rootBounds) {
          setOffscreen(null)

          return
        }

        if (entry.boundingClientRect.right <= entry.rootBounds.left) {
          setOffscreen('left')
        } else if (entry.boundingClientRect.left >= entry.rootBounds.right) {
          setOffscreen('right')
        } else {
          setOffscreen(null)
        }
      },
      { root, threshold: 0 }
    )

    observer.observe(bar)

    return () => observer.disconnect()

    // The observer keeps firing on its own as the bar's layout/scroll position changes —
    // it only needs to be (re)attached when the underlying DOM node itself changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handlePointerDown = (kind: DragKind) => (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return

    event.stopPropagation()

    const track = (event.currentTarget as HTMLElement).closest<HTMLElement>('[data-gantt-track]')

    if (!track) return

    const startClientX = event.clientX
    const initialStart = position.startIndex
    const initialEnd = position.endIndex
    const columnWidth = track.getBoundingClientRect().width / units.length

    let moved = false
    let latestStart = initialStart
    let latestEnd = initialEnd

    const handleMove = (moveEvent: PointerEvent) => {
      const deltaX = moveEvent.clientX - startClientX

      if (Math.abs(deltaX) > 3) moved = true

      const deltaColumns = Math.round(deltaX / columnWidth)

      if (kind === 'move') {
        const span = initialEnd - initialStart

        latestStart = clamp(initialStart + deltaColumns, 0, units.length - 1 - span)
        latestEnd = latestStart + span
      } else if (kind === 'resize-start') {
        latestStart = clamp(initialStart + deltaColumns, 0, initialEnd)
        latestEnd = initialEnd
      } else {
        latestEnd = clamp(initialEnd + deltaColumns, initialStart, units.length - 1)
        latestStart = initialStart
      }

      setPreview({
        left: `${(latestStart / units.length) * 100}%`,
        width: `${((latestEnd - latestStart + 1) / units.length) * 100}%`
      })
    }

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerup', handleUp)
      setPreview(null)

      if (!moved) {
        setMenuOpen(true)

        return
      }

      onCommit(
        task.id,
        format(units[latestStart], 'yyyy-MM-dd'),
        format(unitInclusiveEnd(units[latestEnd], unit), 'yyyy-MM-dd')
      )
    }

    window.addEventListener('pointermove', handleMove)
    window.addEventListener('pointerup', handleUp)
  }

  const displayPosition = preview ?? position

  const scrollIntoView = () => {
    barRef.current?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }

  return (
    <>
      {offscreen === 'left' && (
        <div className='pointer-events-none sticky left-9 z-20 order-first mt-1 w-0 shrink-0 self-start overflow-visible'>
          <button
            type='button'
            onClick={scrollIntoView}
            aria-label={`Scroll to ${task.title}`}
            className='bg-background pointer-events-auto flex size-6 items-center gap-0.5 rounded-full border pr-1.5 pl-0.5 shadow-sm'
          >
            <IconPlaceholder
              lucide='ChevronLeftIcon'
              tabler='IconChevronLeft'
              hugeicons='ArrowLeft01Icon'
              phosphor='CaretLeftIcon'
              remixicon='RiArrowLeftSLine'
              className='size-3 shrink-0'
            />
            <span className={cn('size-2 shrink-0 rounded-full', color.fillClass)} />
          </button>
        </div>
      )}

      <div
        ref={barRef}
        className='group absolute top-1/2 h-7 -translate-y-1/2 touch-none'
        style={{ left: displayPosition.left, width: displayPosition.width }}
      >
        <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
          <DropdownMenuTrigger asChild>
            <div className='pointer-events-none absolute inset-0' />
          </DropdownMenuTrigger>
          <DropdownMenuContent align='start' className='w-56'>
            <GanttTaskActionsMenuContent
              task={task}
              users={users}
              onUpdate={onUpdate}
              onDelete={onDelete}
              onEditDetails={editedTask => {
                setMenuOpen(false)
                onEditDetails(editedTask)
              }}
            />
          </DropdownMenuContent>
        </DropdownMenu>

        <div
          onPointerDown={handlePointerDown('resize-start')}
          className='absolute inset-y-0 left-0 z-20 w-1.5 cursor-ew-resize touch-none rounded-l-sm opacity-0 group-hover:opacity-100 hover:bg-white/40'
        />

        <div
          onPointerDown={handlePointerDown('move')}
          title={task.title}
          className={cn(
            'relative h-full cursor-move touch-none overflow-hidden rounded-sm border transition-shadow',
            color.barClass
          )}
        >
          <div
            className={cn('absolute inset-y-0 left-0 opacity-35', color.fillClass)}
            style={{ width: `${clamp(task.progress, 0, 100)}%` }}
          />
          <span className='relative z-10 flex h-full items-center truncate px-2 text-xs font-medium'>{task.title}</span>
        </div>

        <div
          onPointerDown={handlePointerDown('resize-end')}
          className='absolute inset-y-0 right-0 z-20 w-1.5 cursor-ew-resize touch-none rounded-r-sm opacity-0 group-hover:opacity-100 hover:bg-white/40'
        />
      </div>

      {offscreen === 'right' && (
        <div className='pointer-events-none sticky right-1 z-20 order-last mt-1 ml-auto w-0 shrink-0 self-start overflow-visible'>
          <button
            type='button'
            onClick={scrollIntoView}
            aria-label={`Scroll to ${task.title}`}
            className='bg-background pointer-events-auto flex size-6 -translate-x-full items-center gap-0.5 rounded-full border pr-0.5 pl-1.5 shadow-sm'
          >
            <span className={cn('size-2 shrink-0 rounded-full', color.fillClass)} />
            <IconPlaceholder
              lucide='ChevronRightIcon'
              tabler='IconChevronRight'
              hugeicons='ArrowRight01Icon'
              phosphor='CaretRightIcon'
              remixicon='RiArrowRightSLine'
              className='size-3 shrink-0'
            />
          </button>
        </div>
      )}
    </>
  )
}
